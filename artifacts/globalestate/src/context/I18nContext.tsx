import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Language = "en" | "hi" | "zh" | "fr" | "es" | "ar";

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: "ltr" | "rtl";
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    "nav.home": "Home",
    "nav.listings": "Listings",
    "nav.sell": "Sell",
    "nav.dashboard": "Dashboard",
    "nav.login": "Login",
    "hero.title": "Precision Meets Possibility.",
    "hero.subtitle": "Find affordable PG rooms, secure land plots, or acquire heritage luxury estates.",
    "search.placeholder": "Search city or category...",
    "btn.search": "Search",
  },
  hi: {
    "nav.home": "होम",
    "nav.listings": "सूचियां",
    "nav.sell": "बेचें",
    "nav.dashboard": "डैशबोर्ड",
    "nav.login": "लॉग इन",
    "hero.title": "सटीकता से मिलती है संभावना।",
    "hero.subtitle": "सस्ते पीजी रूम खोजें, जमीन के प्लॉट सुरक्षित करें, या लक्जरी एस्टेट खरीदें।",
    "search.placeholder": "शहर या श्रेणी खोजें...",
    "btn.search": "खोजें",
  },
  zh: {
    "nav.home": "首页",
    "nav.listings": "房源",
    "nav.sell": "出售",
    "nav.dashboard": "仪表板",
    "nav.login": "登录",
    "hero.title": "精确遇见可能性。",
    "hero.subtitle": "寻找实惠的PG房间、安全的土地或购买历史悠久的豪华庄园。",
    "search.placeholder": "搜索城市或类别...",
    "btn.search": "搜索",
  },
  fr: {
    "nav.home": "Accueil",
    "nav.listings": "Annonces",
    "nav.sell": "Vendre",
    "nav.dashboard": "Tableau de bord",
    "nav.login": "Connexion",
    "hero.title": "La précision rencontre la possibilité.",
    "hero.subtitle": "Trouvez des chambres abordables, des terrains sécurisés ou achetez des domaines de luxe.",
    "search.placeholder": "Rechercher une ville ou une catégorie...",
    "btn.search": "Rechercher",
  },
  es: {
    "nav.home": "Inicio",
    "nav.listings": "Listados",
    "nav.sell": "Vender",
    "nav.dashboard": "Panel",
    "nav.login": "Iniciar sesión",
    "hero.title": "La precisión se encuentra con la posibilidad.",
    "hero.subtitle": "Encuentre habitaciones asequibles, asegure terrenos o adquiera propiedades de lujo.",
    "search.placeholder": "Buscar ciudad o categoría...",
    "btn.search": "Buscar",
  },
  ar: {
    "nav.home": "الرئيسية",
    "nav.listings": "القوائم",
    "nav.sell": "بيع",
    "nav.dashboard": "لوحة القيادة",
    "nav.login": "تسجيل الدخول",
    "hero.title": "الدقة تلتقي بالإمكانية.",
    "hero.subtitle": "ابحث عن غرف بأسعار معقولة، أراضٍ آمنة، أو امتلك عقارات فاخرة.",
    "search.placeholder": "البحث عن مدينة أو فئة...",
    "btn.search": "بحث",
  }
};

const rtlLanguages = ["ar"];

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem("ge_lang") as Language) || "en";
  });

  useEffect(() => {
    localStorage.setItem("ge_lang", language);
    document.documentElement.dir = rtlLanguages.includes(language) ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string) => {
    return translations[language]?.[key] || translations["en"]?.[key] || key;
  };

  const dir = rtlLanguages.includes(language) ? "rtl" : "ltr";

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}