import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { FLOW_COOKIE, PENDING_COOKIE, finishLogin, seal, type HubUser } from "@/lib/hub-sso";
import { SYSTEM, failResponse, publicOrigin, secret, setHubCookie, signInResponse } from "@/lib/hub-sso-server";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** New here: a client account whose password is unknown to everyone (login goes through the hub). */
async function createClientUser(hub: HubUser) {
  const password = await bcrypt.hash(crypto.randomBytes(32).toString("base64url"), 10);
  return getPrisma().user.create({
    data: {
      email: hub.email,
      password,
      name: hub.name,
      role: "client",
      phone: hub.phone || null,
      active: true,
      hubSub: hub.sub,
      clientProfile: {
        create: {
          name: hub.name,
          email: hub.email,
          phone: hub.phone || null,
          type: "فرد",
          internalNo: `CL-${Date.now().toString().slice(-8)}`,
          preferredLanguage: "ar",
          profileComplete: false,
          isDemo: false,
          status: "نشط",
          notes: "حساب عميل جديد عبر نايوش هوب",
        },
      },
    },
  });
}

export async function GET(request: NextRequest) {
  const origin = publicOrigin(request);
  try {
    const result = await finishLogin({
      system: SYSTEM,
      origin,
      code: request.nextUrl.searchParams.get("code"),
      state: request.nextUrl.searchParams.get("state"),
      flowCookie: request.cookies.get(FLOW_COOKIE)?.value,
      secret: secret(),
    });
    if (!result) return failResponse(origin, "تعذّر إكمال الدخول عبر نايوش هوب — حاول مرة أخرى");

    const { user: hub, next } = result;
    const prisma = getPrisma();
    const linked = await prisma.user.findUnique({ where: { hubSub: hub.sub } });
    if (linked) {
      return linked.active
        ? await signInResponse(origin, linked, next)
        : failResponse(origin, "هذا الحساب موقوف — تواصل مع الإدارة");
    }

    const existing = await prisma.user.findUnique({ where: { email: hub.email } });
    if (existing) {
      const res = NextResponse.redirect(new URL("/auth/hub/link", origin), 303);
      setHubCookie(res, PENDING_COOKIE, seal({ hub, next }, "pending", secret()));
      setHubCookie(res, FLOW_COOKIE, "");
      return res;
    }

    return await signInResponse(origin, await createClientUser(hub), next || "/portal/profile?onboarding=1");
  } catch (error) {
    console.error("[hub-sso] callback:", error);
    return failResponse(origin, "تعذّر الاتصال بنايوش هوب — حاول مرة أخرى");
  }
}
