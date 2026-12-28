import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@/generated/prisma/client";
import { getJwtSecret, setAuthCookie, signToken } from "@/lib/auth";
import { PORTAL_HOME, STAFF_HOME } from "@/lib/client-portal";
import { FLOW_COOKIE, FLOW_TTL_SEC, PENDING_COOKIE, linkPageHtml, safeNext } from "@/lib/hub-sso";

export const SYSTEM = "LAW";
export const LABEL = "نايوش لو";

export const secret = () => getJwtSecret();

/** Public origin behind Railway's proxy. */
export function publicOrigin(request: NextRequest) {
  const first = (name: string) => request.headers.get(name)?.split(",")[0].trim();
  const host = first("x-forwarded-host") || first("host") || request.nextUrl.host;
  const proto = first("x-forwarded-proto") || request.nextUrl.protocol.replace(":", "");
  return `${proto}://${host}`;
}

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/auth/hub",
};

export function setHubCookie(res: NextResponse, name: string, value: string) {
  res.cookies.set(name, value, { ...cookieBase, maxAge: value ? FLOW_TTL_SEC : 0 });
}

export async function signInResponse(origin: string, user: User, next: string) {
  const token = await signToken({ sub: user.id, email: user.email, name: user.name, role: user.role });
  const wanted = safeNext(next);
  const path =
    user.role === "client"
      ? wanted.startsWith("/portal") ? wanted : PORTAL_HOME
      : wanted.startsWith("/app") ? wanted : STAFF_HOME;
  const res = NextResponse.redirect(new URL(path, origin), 303);
  setAuthCookie(res, token);
  setHubCookie(res, FLOW_COOKIE, "");
  setHubCookie(res, PENDING_COOKIE, "");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export function failResponse(origin: string, reason: string) {
  const url = new URL("/login", origin);
  url.searchParams.set("reason", reason);
  const res = NextResponse.redirect(url, 303);
  setHubCookie(res, FLOW_COOKIE, "");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export function linkPageResponse(email: string, error?: string) {
  return new NextResponse(linkPageHtml({ label: LABEL, email, error }), {
    status: error ? 401 : 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY" },
  });
}
