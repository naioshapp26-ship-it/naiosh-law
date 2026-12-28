import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import { PENDING_COOKIE, unseal, type HubUser } from "@/lib/hub-sso";
import { failResponse, linkPageResponse, publicOrigin, secret, signInResponse } from "@/lib/hub-sso-server";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const EXPIRED = "انتهت مهلة ربط الحساب — ابدأ الدخول من جديد";

const readPending = (request: NextRequest) =>
  unseal<{ hub: HubUser; next: string }>(request.cookies.get(PENDING_COOKIE)?.value, "pending", secret());

export async function GET(request: NextRequest) {
  const pending = readPending(request);
  return pending ? linkPageResponse(pending.hub.email) : failResponse(publicOrigin(request), EXPIRED);
}

export async function POST(request: NextRequest) {
  const origin = publicOrigin(request);
  const pending = readPending(request);
  if (!pending) return failResponse(origin, EXPIRED);

  const password = String((await request.formData()).get("password") ?? "");
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({ where: { email: pending.hub.email } });
  if (!user || !user.active || !(await bcrypt.compare(password, user.password))) {
    return linkPageResponse(pending.hub.email, "كلمة المرور غير صحيحة");
  }
  const linked = await prisma.user.update({ where: { id: user.id }, data: { hubSub: pending.hub.sub } });
  return signInResponse(origin, linked, pending.next);
}
