import { NextResponse } from "next/server";

/** Registration moved to NAIOSH Hub (unified login). */
export async function POST() {
  return NextResponse.json(
    { error: "إنشاء الحسابات صار عبر نايوش هوب", redirect: "/auth/hub/start?mode=register" },
    { status: 410 }
  );
}
