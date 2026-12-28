"use client";

import { useEffect } from "react";

const HUB_REGISTER = "/auth/hub/start?mode=register";

/** Registration happens on NAIOSH Hub. A full page load is needed because the target is another site. */
export default function RegisterPage() {
  useEffect(() => {
    window.location.replace(HUB_REGISTER);
  }, []);

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: "1rem" }}>
      <div>
        <h1>التسجيل عبر نايوش هوب</h1>
        <p>حساب واحد لكل أنظمة نايوش. جاري تحويلك لإنشاء الحساب…</p>
        <a href={HUB_REGISTER}>متابعة إلى نايوش هوب</a>
      </div>
    </main>
  );
}
