import type { ArabicDialectCode, EnglishDialectCode } from "./types";

export const ARABIC_DIALECT_OPTIONS: { value: ArabicDialectCode; label: string }[] = [
  { value: "ar-EG", label: "مصر" },
  { value: "ar-SA", label: "السعودية / الخليج" },
  { value: "ar-AE", label: "الإمارات" },
  { value: "ar-KW", label: "الكويت" },
  { value: "ar-QA", label: "قطر" },
  { value: "ar-BH", label: "البحرين" },
  { value: "ar-OM", label: "عُمان" },
  { value: "ar-JO", label: "الأردن" },
  { value: "ar-LB", label: "لبنان" },
  { value: "ar-SY", label: "سوريا" },
  { value: "ar-IQ", label: "العراق" },
  { value: "ar-MA", label: "المغرب" },
  { value: "ar-DZ", label: "الجزائر" },
  { value: "ar-TN", label: "تونس" },
  { value: "ar", label: "عربية عامة (فصحى)" },
];

export const ENGLISH_DIALECT_OPTIONS: { value: EnglishDialectCode; label: string }[] = [
  { value: "en-US", label: "الولايات المتحدة" },
  { value: "en-GB", label: "بريطانيا" },
];

export function resolveSpeechLang(
  language: "ar" | "en",
  arabicDialect: ArabicDialectCode,
  englishDialect: EnglishDialectCode,
): string {
  return language === "ar" ? arabicDialect : englishDialect;
}