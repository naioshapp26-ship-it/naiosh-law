"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { DarkModeToggle } from "@/components/color-mode";
import { useSiteTheme } from "@/components/theme-provider";
import { DEFAULT_PUBLIC_LOGO } from "@/lib/site-settings";
import { NAIOSH_OWNERSHIP_PAGE_HREF } from "@/data/naiosh-ownership-menu";
import { useAudioGuide } from "@/components/audio-guide/audio-guide-provider";

type Props = {
  variant?: "dark" | "landing";
};

const LANDING_LINKS = [
  /* ERP header order: logo → data-analysis pill → الرئيسية → rest */
  {
    href: "/data-analysis",
    label: "نايوش لتحليل البيانات",
    className: "nav-data-analysis-link",
  },
  { href: "/", label: "الرئيسية" },
  { href: "/#modules", label: "منتجاتنا" },
  { href: "/services", label: "خدماتنا" },
  { href: "/branches", label: "الفروع" },
  { href: "/platforms", label: "المنصات" },
  { href: "/incubators", label: "الحاضنات" },
  { href: "/ads", label: "الإعلانات" },
  { href: "/login", label: "العضوية" },
  { href: "/#features", label: "المدونة" },
  { href: "/#modules", label: "الأسعار" },
  { href: "/#footer-support", label: "اتصل بنا" },
  { href: "/#footer-support", label: "مركز المعلومات", icon: "fa-info-circle", className: "nav-info-center" },
  { href: "/register", label: "سجل مجانًا", icon: "fa-user-plus", className: "nav-register-with-us" },
  {
    href: NAIOSH_OWNERSHIP_PAGE_HREF,
    label: "ملكية نايوش",
    icon: "fa-copyright",
    className: "nav-ownership-link",
  },
];

/**
 * Landing navbar uses ERP `/newhome` top-nav chrome exactly.
 * Auth pill order matches ERP: أنشئ صفحتك · استأجر نظام الآن · صفحتي · تسجيل الدخول · إنشاء حساب
 */
export function Navbar({ variant = "dark" }: Props) {
  const pathname = usePathname();
  const { open: openAudioGuide } = useAudioGuide();
  const { logoSrc } = useSiteTheme();
  const headerLogoSrc = logoSrc?.trim() || DEFAULT_PUBLIC_LOGO;
  const isLanding = variant === "landing";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sessionName, setSessionName] = useState<string | null>(null);
  const [myPageHref, setMyPageHref] = useState("/my-page");
  const [logoFailed, setLogoFailed] = useState(false);
  const resolvedLogoSrc = logoFailed ? DEFAULT_PUBLIC_LOGO : headerLogoSrc;

  useEffect(() => {
    setLogoFailed(false);
  }, [headerLogoSrc]);

  const isLinkActive = (href: string, label: string) => {
    if (label === "خدماتنا") return pathname === "/services" || pathname.startsWith("/services/");
    if (label === "الفروع") return pathname === "/branches" || pathname.startsWith("/branches/");
    if (label === "المنصات") return pathname === "/platforms" || pathname.startsWith("/platforms/");
    if (label === "الحاضنات") return pathname === "/incubators" || pathname.startsWith("/incubators/");
    if (label === "الإعلانات") return pathname === "/ads" || pathname.startsWith("/ads/");
    if (label === "ملكية نايوش") {
      return pathname === NAIOSH_OWNERSHIP_PAGE_HREF || pathname.startsWith(`${NAIOSH_OWNERSHIP_PAGE_HREF}/`);
    }
    if (label === "نايوش لتحليل البيانات") {
      return pathname === "/data-analysis" || pathname.startsWith("/data-analysis/");
    }
    if (label === "الرئيسية") return pathname === "/";
    return false;
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (cancelled) return;
        const name = data?.user?.name ? String(data.user.name) : null;
        setSessionName(name);
        if (!name) {
          setMyPageHref("/my-page");
          return;
        }
        try {
          const pageRes = await fetch("/api/creator-pages/me", { credentials: "include" });
          if (!pageRes.ok) return;
          const pageData = await pageRes.json();
          const username = pageData?.page?.username;
          if (username) setMyPageHref(`/u/${encodeURIComponent(username)}`);
          else setMyPageHref("/my-page");
        } catch {
          setMyPageHref("/my-page");
        }
      })
      .catch(() => {
        if (!cancelled) setSessionName(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isLanding) return;
    const handler = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [isLanding]);

  const logout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        window.alert("تعذر تسجيل الخروج من الخادم — حاول مرة أخرى");
        return;
      }
    } catch {
      window.alert("تعذر تسجيل الخروج — تحقق من الاتصال وحاول مرة أخرى");
      return;
    }
    window.location.replace("/login");
  };

  const darkNavStyle = useMemo<React.CSSProperties>(
    () => ({
      position: "fixed",
      top: 0,
      insetInline: 0,
      zIndex: 100,
      transition: "all 0.35s cubic-bezier(0.4,0,0.2,1)",
      background: scrolled ? "rgba(10,10,18,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(16px)" : "none",
      WebkitBackdropFilter: scrolled ? "blur(16px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(255,255,255,0.07)" : "1px solid transparent",
      padding: scrolled ? "0.85rem 0" : "1.25rem 0",
    }),
    [scrolled]
  );

  if (isLanding) {
    return (
      <header className={`top-nav${menuOpen ? " is-mobile-nav-open is-mobile-nav-ready" : " is-mobile-nav-ready"}`}>
        <div className="container inner">
          <div className="nav-main">
            <Link className="brand" href="/">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                id="site-logo-header"
                key={resolvedLogoSrc}
                src={resolvedLogoSrc}
                alt="شعار نايوش"
                onError={() => {
                  if (!logoFailed) setLogoFailed(true);
                }}
              />
              <span className="logo-text">NAIOSH Law</span>
            </Link>
            <nav className="nav-links" aria-label="روابط الصفحات">
              <span className="nav-active-indicator" id="nav-active-indicator" aria-hidden="true" />
              {LANDING_LINKS.map((link) => {
                const active = isLinkActive(link.href, link.label);
                const showAudioGuideAfterHome = link.label === "الرئيسية";
                return (
                  <span key={`${link.href}-${link.label}`} className="nav-link-wrap">
                    <Link
                      href={link.href}
                      className={[link.className, active ? "active" : ""].filter(Boolean).join(" ") || undefined}
                      aria-label={link.label}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.icon ? <i className={`fas ${link.icon}`} aria-hidden="true" /> : null}
                      <span>{link.label}</span>
                    </Link>
                    {showAudioGuideAfterHome ? (
                      <button
                        type="button"
                        className="nav-audio-guide-link"
                        aria-label="الدليل الصوتي — فتح الدليل الصوتي للمنصة"
                        title="الدليل الصوتي"
                        onClick={() => {
                          setMenuOpen(false);
                          openAudioGuide();
                        }}
                      >
                        <span className="nav-audio-guide-icon" aria-hidden="true">
                          <i className="fas fa-volume-high" />
                        </span>
                        <span className="nav-audio-guide-label">الدليل الصوتي</span>
                      </button>
                    ) : null}
                  </span>
                );
              })}
            </nav>
          </div>

          <Link href="/login" className="mobile-header-login" aria-label="تسجيل الدخول">
            دخول
          </Link>

          <button
            type="button"
            className="mobile-nav-toggle"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <i className={`fas ${menuOpen ? "fa-xmark" : "fa-bars"}`} aria-hidden="true" />
          </button>

          <div className="auth-actions-shell" aria-label="إجراءات الحساب">
            <div className="auth-actions">
              <DarkModeToggle />
              <Link href="/create-page" className="auth-btn magnetic-btn">
                أنشئ صفحتك
              </Link>
              <Link href="/rent-system" className="auth-btn magnetic-btn auth-btn-primary">
                استأجر نظام الآن
              </Link>
              <Link href={myPageHref} className="auth-btn magnetic-btn" id="my-page-nav-btn">
                صفحتي
              </Link>
              {sessionName ? (
                <>
                  <Link href="/app/dashboard" className="auth-btn magnetic-btn">
                    لوحة التحكم
                  </Link>
                  <button type="button" className="auth-btn magnetic-btn" onClick={logout} style={{ cursor: "pointer", fontFamily: "inherit" }}>
                    تسجيل الخروج
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="auth-btn magnetic-btn">
                    تسجيل الدخول
                  </Link>
                  <Link href="/register" className="auth-btn magnetic-btn">
                    إنشاء حساب
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header style={darkNavStyle}>
      <div
        className="container-max"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <Link href="/" className="brand" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolvedLogoSrc}
            alt="شعار نايوش"
            style={{ height: 72, width: "auto", objectFit: "contain", display: "block" }}
            onError={() => {
              if (!logoFailed) setLogoFailed(true);
            }}
          />
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <DarkModeToggle />
          <Link href="/login" className="btn-primary" style={{ padding: "0.55rem 1.4rem", fontSize: "0.875rem" }}>
            دخول النظام
          </Link>
        </div>
      </div>
    </header>
  );
}
