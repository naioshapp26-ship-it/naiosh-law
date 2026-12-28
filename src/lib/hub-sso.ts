/**
 * Unified login through NAIOSH Hub (authorization code + PKCE).
 * The hub owns registration and passwords; this system keeps its own session and roles.
 * The hub does not verify email ownership, so an existing local account is linked
 * only after its owner enters that account's password once.
 */
import crypto from "node:crypto";

export const HUB_BASE = (process.env.HUB_SSO_BASE_URL?.trim() || "https://www.naioshhub.com").replace(/\/+$/, "");
export const FLOW_COOKIE = "hub_sso_flow";
export const PENDING_COOKIE = "hub_sso_pending";
export const FLOW_TTL_SEC = 30 * 60;
const CALLBACK_PATH = "/auth/hub/callback";

export type HubUser = { sub: string; email: string; name: string; phone: string };
type Flow = { state: string; verifier: string; next: string };

const mac = (payload: string, purpose: string, secret: string) =>
  crypto.createHmac("sha256", secret).update(`hub-sso:${purpose}:${payload}`).digest("base64url");

export function seal(data: object, purpose: string, secret: string) {
  const payload = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + FLOW_TTL_SEC * 1000 })).toString("base64url");
  return `${payload}.${mac(payload, purpose, secret)}`;
}

export function unseal<T>(value: string | undefined, purpose: string, secret: string): T | null {
  const [payload, sig] = String(value || "").split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(mac(payload, purpose, secret));
  const given = Buffer.from(sig);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.exp > Date.now() ? (data as T) : null;
  } catch {
    return null;
  }
}

/** Same-origin path only — blocks open redirects. */
export function safeNext(raw: string | null | undefined) {
  const next = String(raw || "");
  return /^\/(?![/\\])[^\s\\]*$/.test(next) ? next : "";
}

export function startLogin(opts: { system: string; origin: string; mode: string; next: string; secret: string }) {
  const flow: Flow = {
    state: crypto.randomBytes(24).toString("base64url"),
    verifier: crypto.randomBytes(32).toString("base64url"),
    next: safeNext(opts.next),
  };
  const query = new URLSearchParams({
    system: opts.system,
    redirect_uri: opts.origin + CALLBACK_PATH,
    state: flow.state,
    code_challenge: crypto.createHash("sha256").update(flow.verifier).digest("base64url"),
    mode: opts.mode === "register" ? "register" : "login",
  });
  return { location: `${HUB_BASE}/sso/authorize?${query}`, flowCookie: seal(flow, "flow", opts.secret) };
}

/** Exchange the code server-to-server. Returns null when anything does not match. */
export async function finishLogin(opts: {
  system: string;
  origin: string;
  code: string | null;
  state: string | null;
  flowCookie: string | undefined;
  secret: string;
}): Promise<{ user: HubUser; next: string } | null> {
  const flow = unseal<Flow>(opts.flowCookie, "flow", opts.secret);
  if (!flow || !opts.code || !opts.state || opts.state !== flow.state) return null;
  const res = await fetch(`${HUB_BASE}/api/hub/sso/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      code: opts.code,
      code_verifier: flow.verifier,
      system: opts.system,
      redirect_uri: opts.origin + CALLBACK_PATH,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok || !data.user?.sub || !data.user?.email) return null;
  return {
    user: {
      sub: String(data.user.sub),
      email: String(data.user.email).trim().toLowerCase(),
      name: String(data.user.name || data.user.email).trim(),
      phone: String(data.user.phone || "").trim(),
    },
    next: flow.next,
  };
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** One-time page: confirm the existing account's password, then link it to the hub account. */
export function linkPageHtml(opts: { label: string; email: string; error?: string }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ربط حسابك | ${escapeHtml(opts.label)}</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f4f5;color:#18181b;font-family:Cairo,Tahoma,sans-serif}
main{width:min(26rem,calc(100% - 2rem));box-sizing:border-box;background:#fff;border:1px solid #e4e4e7;border-radius:1rem;padding:2rem}
h1{margin:0 0 .75rem;font-size:1.35rem}p{margin:0 0 1rem;line-height:1.8;color:#3f3f46}
label{display:block;font-weight:700;margin-bottom:.4rem}
input{width:100%;box-sizing:border-box;padding:.8rem;border:1px solid #a1a1aa;border-radius:.6rem;font:inherit}
button{width:100%;margin-top:1rem;padding:.85rem;border:0;border-radius:.6rem;background:#18181b;color:#fff;font:inherit;font-weight:700;cursor:pointer}
.err{background:#fef2f2;color:#b91c1c;border-radius:.6rem;padding:.7rem .9rem}a{color:inherit}
</style></head><body><main>
<h1>عندك حساب سابق في ${escapeHtml(opts.label)}</h1>
<p>البريد <bdi>${escapeHtml(opts.email)}</bdi> مسجّل هنا من قبل. أدخل كلمة مرور حسابك في ${escapeHtml(opts.label)} مرة واحدة لربطه بحساب نايوش هوب، وبعدها تدخل مباشرة.</p>
${opts.error ? `<p class="err" role="alert">${escapeHtml(opts.error)}</p>` : ""}
<form method="post" action="/auth/hub/link">
<label for="password">كلمة المرور في ${escapeHtml(opts.label)}</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">ربط الحساب والدخول</button></form>
<p style="margin:1rem 0 0"><a href="/login">الرجوع لصفحة الدخول</a></p>
</main></body></html>`;
}
