import { NextResponse, type NextRequest } from "next/server";
import { FLOW_COOKIE, startLogin } from "@/lib/hub-sso";
import { SYSTEM, publicOrigin, secret, setHubCookie } from "@/lib/hub-sso-server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { location, flowCookie } = startLogin({
    system: SYSTEM,
    origin: publicOrigin(request),
    mode: request.nextUrl.searchParams.get("mode") || "login",
    next: request.nextUrl.searchParams.get("next") || "",
    secret: secret(),
  });
  const res = NextResponse.redirect(location);
  setHubCookie(res, FLOW_COOKIE, flowCookie);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
