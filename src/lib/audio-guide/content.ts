import type { AudioGuideLanguage } from "./types";

type ScriptBundle = Record<AudioGuideLanguage, string>;

const SCRIPTS: Record<string, ScriptBundle> = {
  home: {
    ar: `مرحباً بكم في نايوش لو، المنصة القانونية المتكاملة. تجمع سبع عشرة وحدة تشغيلية لإدارة القضايا والموكلين والجلسات والمحاسبة القانونية والمكتبة القانونية والذكاء الاصطناعي. من الشريط العلوي يمكنكم استعراض الخدمات والفروع والمنصات، أو تسجيل الدخول إلى لوحة التحكم. لبدء مكتبكم الرقمي اختاروا استأجر نظام الآن أو ابدأوا مجاناً. يمكنكم ضبط لغة الدليل بين العربية الفصحى ولهجات الدول العربية، أو الإنجليزية، أو الأوردو، مع التحكم في السرعة والتشغيل والإيقاف المؤقت من هذه اللوحة.`,
    en: `Welcome to Naiosh Law, the integrated legal platform with seventeen connected modules for cases, clients, hearings, legal finance, knowledge library, and AI tools. Use the top menu for services, branches, and platforms, or sign in to your dashboard. Start your digital office via Rent a system or begin free. Choose Arabic Fusha or regional dialects, English, or Urdu, and control voice speed, play, pause, and stop from this audio guide.`,
    ur: `نینوش لو میں خوش آمدید، مکمل قانونی پلیٹ فارم جس میں سترہ آپریشنل یونٹس شامل ہیں: مقدمات، کلائنٹس، عدالتی سیشنز، قانونی اکاؤنٹنگ، لائبریری، اور مصنوعی ذہانت۔ اوپر والے مینو سے خدمات، شاخیں، اور پلیٹ فارمز دیکھیں، یا ڈیش بورڈ کے لیے سائن اِن کریں۔ ڈیجیٹل دفتر کے لیے نظام کرایے پر لیں یا مفت شروع کریں۔ یہ آڈیو گائیڈ میں عربی فصحیٰ، علاقائی لہجے، انگریزی، یا اردو منتخب کریں، اور رفتار، چلانا، وقفہ، اور رکنا کنٹرول کریں۔`,
  },
  services: {
    ar: `صفحة خدماتنا تعرض حزم نايوش لو القانونية من الاستشارات وإدارة القضايا إلى التحكيم وتحليل البيانات. اختاروا الخدمة المناسبة ثم تواصلوا مع الفريق أو ابدأوا من استأجر نظام الآن.`,
    en: `Our services page lists Naiosh Law packages from advisory and case management to arbitration and data analysis. Pick the right service, then contact the team or start from Rent a system.`,
    ur: `ہماری خدمات کا صفحہ نینوش لو کے پیکجز دکھاتا ہے: مشاورت، مقدمات کا انتظام، ثالثی، اور ڈیٹا تجزیہ۔ مناسب سروس منتخب کریں پھر ٹیم سے رابطہ کریں یا نظام کرایے پر لیں سے شروع کریں۔`,
  },
  login: {
    ar: `صفحة تسجيل الدخول. أدخلوا البريد الإلكتروني وكلمة المرور للوصول إلى لوحة التحكم ومهام الفريق والملفات المحمية. إن لم يكن لديكم حساب، أنشئوا حساباً من رابط التسجيل.`,
    en: `Sign-in page. Enter your email and password to access the dashboard, team tasks, and protected files. Use register if you need a new account.`,
    ur: `سائن اِن صفحہ۔ ڈیش بورڈ، ٹیم کے کام، اور محفوظ فائلوں تک رسائی کے لیے ای میل اور پاس ورڈ درج کریں۔ نیا اکاؤنٹ کے لیے رجسٹر کا لنک استعمال کریں۔`,
  },
  app: {
    ar: `لوحة تحكم نايوش لو. من الشريط الجانبي تنتقلون بين القضايا والموكلين والجلسات والمالية والتقارير. استخدموا البحث والفلاتر لتسريع العمل، وراجعوا الصلاحيات مع مدير المكتب عند الحاجة.`,
    en: `Naiosh Law dashboard. Use the sidebar for cases, clients, hearings, finance, and reports. Search and filters speed up your work; ask your office admin about permissions when needed.`,
    ur: `نینوش لو ڈیش بورڈ۔ سائڈبار سے مقدمات، کلائنٹس، سیشنز، مالیات، اور رپورٹس تک جائیں۔ تلاش اور فلٹرز کام تیز کرتے ہیں؛ اجازتوں کے لیے دفتر کے منتظم سے پوچھیں۔`,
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
  const bundle = SCRIPTS[key];
  return bundle[language] ?? bundle.ar;
}