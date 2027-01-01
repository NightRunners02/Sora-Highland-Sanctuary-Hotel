import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  rooms as baseRooms,
  extras as baseExtras,
  offers as baseOffers,
  guides as baseGuides,
  articles as baseArticles,
} from "../data/data";
import { LANGUAGES, LOCALE_MAP, PACKS } from "../i18n";

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem("sora_lang");
      return saved && PACKS[saved] ? saved : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("sora_lang", lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback(
    (next) => {
      if (!PACKS[next] || next === lang) return;
      const root = document.documentElement;
      root.classList.add("lang-transitioning");
      window.setTimeout(() => {
        setLangState(next);
        requestAnimationFrame(() => {
          window.setTimeout(() => {
            root.classList.remove("lang-transitioning");
          }, 90);
        });
      }, 110);
    },
    [lang],
  );

  const pack = PACKS[lang] || PACKS.en;
  const locale = LOCALE_MAP[lang] || "en-US";

  const localized = useMemo(() => {
    const rooms = baseRooms.map((r) => {
      const ov = pack.rooms?.[r.slug];
      return ov ? { ...r, ...ov } : r;
    });
    const extras = baseExtras.map((e) => {
      const ov = pack.extras?.[e.id];
      return ov ? { ...e, ...ov } : e;
    });
    const offers = baseOffers.map((o) => {
      const ov = pack.offers?.[o.id];
      return ov ? { ...o, ...ov } : o;
    });
    const guides = baseGuides.map((g) => {
      const ov = pack.guides?.[g.slug];
      return ov ? { ...g, ...ov } : g;
    });
    const articles = baseArticles.map((a) => {
      const ov = pack.articles?.[a.slug];
      return ov ? { ...a, ...ov } : a;
    });
    const pages = {
      ...pack.routes,
      ...Object.fromEntries(
        [...rooms, ...guides, ...articles].map((o) => [o.url, o.title || o.name]),
      ),
    };
    return {
      rooms,
      extras,
      offers,
      guides,
      articles,
      pages,
      getRoom: (slug) => rooms.find((r) => r.slug === slug),
      getExtra: (id) => extras.find((e) => e.id === id),
      getOffer: (id) => offers.find((o) => o.id === id),
      getGuide: (slug) => guides.find((g) => g.slug === slug),
      getArticle: (slug) => articles.find((a) => a.slug === slug),
    };
  }, [pack]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      locale,
      pack,
      languages: LANGUAGES,
      routes: pack.routes,
      ...localized,
    }),
    [lang, setLang, locale, pack, localized],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) {
    throw new Error("useLang must be used inside LangProvider");
  }
  return ctx;
}
