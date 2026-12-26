"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  defaultPortfolioData,
  mergeWithDefaults,
  type PortfolioData,
} from "@/data/portfolioDefaults";

export { mergeWithDefaults };

const STORAGE_KEY = "harsh_portfolio_data_v1";
const SYNC_EVENT = "harsh_portfolio_sync";

export type SyncMode = "loading" | "kv" | "supabase" | "local-file" | "default";

export interface SaveResult {
  localOk: boolean;
  cloudOk: boolean;
  mode: SyncMode;
  message?: string;
}

interface PortfolioContextType {
  data: PortfolioData;
  hydrated: boolean;
  syncMode: SyncMode;
  updateHero: (heroData: Partial<PortfolioData["hero"]>) => void;
  updateAbout: (aboutData: Partial<PortfolioData["about"]>) => void;
  updateSkills: (skillsData: Partial<PortfolioData["skills"]>) => void;
  updateProject: (projectData: Partial<PortfolioData["project"]>) => void;
  updateActivity: (activityData: Partial<PortfolioData["activity"]>) => void;
  updateCertification: (certData: Partial<PortfolioData["certification"]>) => void;
  updateContact: (contactData: Partial<PortfolioData["contact"]>) => void;
  updateAll: (newData: PortfolioData) => boolean;
  saveToServer: (newData: PortfolioData) => Promise<SaveResult>;
  resetToDefaults: () => void;
  resetOnServer: () => Promise<boolean>;
  exportJSON: () => string;
  importJSON: (jsonStr: string) => boolean;
}

const PortfolioContext = createContext<PortfolioContextType | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(defaultPortfolioData);
  const [hydrated, setHydrated] = useState(false);
  const [syncMode, setSyncMode] = useState<SyncMode>("loading");

  useEffect(() => {
    // 1. Instant localStorage hydration (zero flicker)
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setData(mergeWithDefaults(JSON.parse(saved)));
      }
    } catch (e) {
      console.warn("Could not load stored portfolio data:", e);
    } finally {
      setHydrated(true);
    }

    // 2. Same-tab sync from /admin
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<PortfolioData>;
      if (customEvent.detail) {
        setData(customEvent.detail);
      }
    };

    // 3. Cross-tab sync when /admin is open in another browser tab
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        if (e.newValue) {
          setData(mergeWithDefaults(JSON.parse(e.newValue)));
        } else {
          setData(defaultPortfolioData);
        }
      } catch {
        // ignore invalid storage payload
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleStorage);

    // 4. Lazy server/cloud sync (runs on idle so it NEVER hurts LCP or mobile TBT!)
    const controller = new AbortController();
    const fetchServerData = () => {
      fetch("/api/portfolio", { cache: "no-store", signal: controller.signal })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (!json) return;
          const mode = (json.mode || "default") as SyncMode;
          setSyncMode(mode);
          // Only overwrite browser state when server has a real saved cloud/file copy
          if (json.hasSaved && json.data) {
            const merged = mergeWithDefaults(json.data);
            setData(merged);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } catch {
              // ignore storage quota errors
            }
          }
        })
        .catch(() => {
          setSyncMode("default");
        });
    };

    const isAdminRoute = window.location.pathname.startsWith("/admin");
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    if (isAdminRoute) {
      fetchServerData();
    } else if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(fetchServerData, { timeout: 2500 });
    } else {
      timerId = setTimeout(fetchServerData, 1400);
    }

    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleStorage);
      controller.abort();
      if (idleId !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
    };
  }, []);

  const persistAndBroadcast = (updated: PortfolioData): boolean => {
    setData(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: updated }));
      return true;
    } catch (e) {
      console.error("Failed to persist portfolio data:", e);
      return false;
    }
  };

  const saveToServer = async (newData: PortfolioData): Promise<SaveResult> => {
    const cleaned = mergeWithDefaults(newData);
    const localOk = persistAndBroadcast(cleaned);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: cleaned }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json) {
        const mode = (json.mode || "default") as SyncMode;
        setSyncMode(mode);
        return {
          localOk,
          cloudOk: Boolean(json.synced),
          mode,
          message: json.message,
        };
      }
      return {
        localOk,
        cloudOk: false,
        mode: syncMode,
        message: json?.message || "Saved locally only.",
      };
    } catch {
      return {
        localOk,
        cloudOk: false,
        mode: syncMode,
        message: "Offline or server unavailable — saved locally.",
      };
    }
  };

  const resetToDefaults = () => {
    persistAndBroadcast(defaultPortfolioData);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const resetOnServer = async (): Promise<boolean> => {
    resetToDefaults();
    try {
      const res = await fetch("/api/portfolio", { method: "DELETE" });
      return res.ok;
    } catch {
      return false;
    }
  };

  const updateHero = (heroData: Partial<PortfolioData["hero"]>) => {
    persistAndBroadcast({ ...data, hero: { ...data.hero, ...heroData } });
  };

  const updateAbout = (aboutData: Partial<PortfolioData["about"]>) => {
    persistAndBroadcast({ ...data, about: { ...data.about, ...aboutData } });
  };

  const updateSkills = (skillsData: Partial<PortfolioData["skills"]>) => {
    persistAndBroadcast({ ...data, skills: { ...data.skills, ...skillsData } });
  };

  const updateProject = (projectData: Partial<PortfolioData["project"]>) => {
    persistAndBroadcast({ ...data, project: { ...data.project, ...projectData } });
  };

  const updateActivity = (activityData: Partial<PortfolioData["activity"]>) => {
    persistAndBroadcast({ ...data, activity: { ...data.activity, ...activityData } });
  };

  const updateCertification = (certData: Partial<PortfolioData["certification"]>) => {
    persistAndBroadcast({ ...data, certification: { ...data.certification, ...certData } });
  };

  const updateContact = (contactData: Partial<PortfolioData["contact"]>) => {
    persistAndBroadcast({
      ...data,
      contact: {
        ...data.contact,
        ...contactData,
        socials: { ...data.contact.socials, ...(contactData.socials || {}) },
      },
    });
  };

  const updateAll = (newData: PortfolioData) => persistAndBroadcast(newData);

  const exportJSON = () => JSON.stringify(data, null, 2);

  const importJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed.hero || !parsed.contact) return false;
      return persistAndBroadcast(mergeWithDefaults(parsed));
    } catch {
      return false;
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        hydrated,
        syncMode,
        updateHero,
        updateAbout,
        updateSkills,
        updateProject,
        updateActivity,
        updateCertification,
        updateContact,
        updateAll,
        saveToServer,
        resetToDefaults,
        resetOnServer,
        exportJSON,
        importJSON,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return ctx;
}
