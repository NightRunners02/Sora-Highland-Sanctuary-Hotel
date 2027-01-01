import en from "./en";
import id from "./id";
import ja from "./ja";
import fr from "./fr";
import zh from "./zh";

export const LANGUAGES = [
  { code: "en", label: "English", short: "EN", flag: "GB" },
  { code: "id", label: "Bahasa Indonesia", short: "ID", flag: "ID" },
  { code: "ja", label: "日本語", short: "JA", flag: "JP" },
  { code: "fr", label: "Français", short: "FR", flag: "FR" },
  { code: "zh", label: "中文", short: "ZH", flag: "CN" },
];

export const LOCALE_MAP = {
  en: "en-US",
  id: "id-ID",
  ja: "ja-JP",
  fr: "fr-FR",
  zh: "zh-CN",
};

export const PACKS = { en, id, ja, fr, zh };
