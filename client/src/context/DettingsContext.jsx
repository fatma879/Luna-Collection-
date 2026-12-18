import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../api";

const defaults = {
  announcement: "Free delivery over 150 TND ✦ Cash on delivery ✦ Easy returns",
  deliveryFee: 8,
  heroImage: "",
};

const SettingsContext = createContext({ settings: defaults, refreshSettings: () => {} });
export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaults);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get("/settings");
      setSettings({ ...defaults, ...res.data });
    } catch {
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}