"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { fetchSiteSettings, type SiteSettings } from "@/lib/catalog";

type SiteSettingsContextValue = {
  settings: SiteSettings | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null);

function normalizeSettings(data: SiteSettings): SiteSettings {
  return {
    ...data,
    promoBanner: {
      enabled: data.promoBanner?.enabled ?? false,
      text: data.promoBanner?.text ?? "",
      href: data.promoBanner?.href,
      cta: data.promoBanner?.cta,
      image: data.promoBanner?.image ?? "",
    },
    homeSections: data.homeSections?.length ? data.homeSections : [],
    infoPages: data.infoPages,
    sections: data.sections,
    heroBanners: data.heroBanners ?? [],
    needCategories: data.needCategories ?? [],
    faqs: data.faqs ?? [],
    contact: data.contact,
  };
}

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchSiteSettings();
      setSettings(normalizeSettings(data));
    } catch {
      setSettings(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, refresh }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error("useSiteSettings must be used within SiteSettingsProvider");
  }
  return ctx;
}
