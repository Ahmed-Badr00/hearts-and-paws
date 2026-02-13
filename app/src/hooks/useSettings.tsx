import { useQuery } from "react-query";
import { useSettingStore } from "./useSettingStore";
import { getAppSettings } from "../utils/settings";
import i18next from "i18next";
import defaultSettings from "../config/defaultSettings.json";
import { ISettingStoreVariables } from "../types/hooks/type";

const { setLanguage, setTheme, setAllowAutoStartUp, setAllowPetAboveTaskbar, setAllowPetInteraction, setAllowOverridePetScale, setPetScale, setAllowPetClimbing } = useSettingStore.getState();

const getSettings = async () => {
    let setting: ISettingStoreVariables | undefined = await getAppSettings({ configName: "settings.json" });

    if (setting === undefined) {
        // Use defaults if localStorage is empty (shouldn't happen after seeding, but handle gracefully)
        console.warn("Settings not found in localStorage, using defaults");
        setting = defaultSettings as unknown as ISettingStoreVariables;
    }

    if (i18next.language !== setting.language) i18next.changeLanguage(setting.language);
    setLanguage(setting.language ?? defaultSettings.language);
    setTheme(setting.theme ?? defaultSettings.theme);
    setAllowAutoStartUp(false); // autostart not supported on web
    setAllowPetAboveTaskbar(setting.allowPetAboveTaskbar ?? defaultSettings.allowPetAboveTaskbar);
    setAllowPetInteraction(setting.allowPetInteraction ?? defaultSettings.allowPetInteraction);
    setAllowPetClimbing(setting.allowPetClimbing ?? defaultSettings.allowPetClimbing);
    setAllowOverridePetScale(setting.allowOverridePetScale ?? defaultSettings.allowOverridePetScale);
    setPetScale(setting.petScale ?? defaultSettings.petScale);
};

export function useSettings() {
    return useQuery('settings', getSettings, {
        refetchOnWindowFocus: false,
        // disable cache
        cacheTime: 0,
    });
}