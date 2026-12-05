import type { AudioGuideLanguage } from "./types";

const SCRIPTS: Record<string, { ar: string; en: string }> = {
  home: {
    ar: `مرحباً بك في نايوش لو، النظام القانوني المتكامل. منصة احترافية لمكاتب المحاماة تجمع سبع عشرة وحدة تشغيلية: إدارة القضايا، الموكلين، الجلسات، المحاسبة القانونية، المكتبة القانونية، والذكاء الاصطناعي. من القائمة العلوية يمكنك استعراض خدماتنا وفروعنا ومنصاتنا، أو تسجيل الدخول للوحة التحكم. اضغط استأجر نظام الآن أو ابدأ مجاناً لإنشاء مكتبك الرقمي. للمساعدة الإضافية، استخدم هذا الدليل الصوتي وتبديل اللغة أو اللهجة من الإعدادات داخل اللوحة.`,
    en: `Welcome to Naiosh Law, the integrated legal platform. It connects seventeen operating units for cases, clients, hearings, legal accounting, knowledge library, and AI assistance. Use the top menu to explore services, branches, and platforms, or sign in to your dashboard. Choose Rent a system or start free to launch your digital office. Adjust language, dialect, voice, and speed in this audio guide panel anytime.`,
  },
  services: {
    ar: `صفحة خدماتنا تعرض حزم نايوش لو القانونية: استشارات، إدارة قضايا، تحكيم، وتحليل بيانات. اختر الخدمة المناسبة ثم تواصل مع الفريق أو ابدأ من استأجر نظام الآن.`,
    en: `The services page lists Naiosh Law offerings including case management, arbitration, and data analysis. Pick a service, then contact the team or start from Rent a system.`,
  },
  login: {
    ar: `صفحة تسجيل الدخول. أدخل بريدك وكلمة المرور للوصول إلى لوحة التحكم، مهام الفريق، والملفات المحمية. إن لم يكن لديك حساب، أنشئ حساباً من رابط التسجيل.`,
    en: `Sign in with your email and password to access the dashboard, team tasks, and protected files. Use register if you need a new account.`,
  },
  app: {
    ar: `لوحة تحكم نايوش لو. من الشريط الجانبي تنتقل بين القضايا والموكلين والجلسات والمالية والتقارير. استخدم البحث والفلاتر لتسريع عملك، وراجع الصلاحيات مع مدير المكتب عند الحاجة.`,
    en: `Naiosh Law dashboard. Use the sidebar for cases, clients, hearings, finance, and reports. Search and filters speed up your work; ask your office admin about permissions when needed.`,
  },
};

function matchGuideKey(pathname: string): keyof typeof SCRIPTS {
  if (pathname.startsWith("/app")) return "app";
  if (pathname === "/services" || pathname.startsWith("/services/")) return "services";
  if (pathname === "/login" || pathname.startsWith("/login")) return "login";
  return "home";
}

export function getAudioGuideScript(pathname: string, language: AudioGuideLanguage): string {
  const key = matchGuideKey(pathname || "/");
  return SCRIPTS[key][language];
}