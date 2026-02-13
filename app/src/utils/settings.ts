import { DefaultConfigName, IGetAppSetting } from "../types/ISetting";
import { IPetObject } from "../types/ISpriteConfig";
import { showNotification } from "./notification";
import i18next from "i18next";
import defaultSettings from "../config/defaultSettings.json";

// Helper: use localStorage to simulate Tauri's config file system
// config name -> localStorage key (e.g., "settings.json" -> "paws-hearts:settings.json")
const STORAGE_PREFIX = "paws-hearts:";

function storageKey(configName: string): string {
    return `${STORAGE_PREFIX}${configName}`;
}

// Default pets to seed on first run (same 3 as original WindowPet)
const DEFAULT_PETS = [
    {
        "name": "Ganyu",
        "width": 1664,
        "height": 1152,
        "frameSize": 128,
        "highestFrameMax": 13,
        "totalSpriteLine": 9,
        "imageSrc": "media/Ganyu-xll.png",
        "states": {
            "idle": { "spriteLine": 1, "frameMax": 1 },
            "walk": { "spriteLine": 2, "frameMax": 4 },
            "sit": { "spriteLine": 3, "frameMax": 13 },
            "greet": { "spriteLine": 4, "frameMax": 4 },
            "crawl": { "spriteLine": 8, "frameMax": 8 },
            "climb": { "spriteLine": 9, "frameMax": 8 },
            "jump": { "spriteLine": 5, "frameMax": 1 },
            "fall": { "spriteLine": 6, "frameMax": 3 },
            "drag": { "spriteLine": 7, "frameMax": 1 }
        }
    },
    {
        "name": "SpiderMan",
        "frameSize": 128,
        "imageSrc": "media/HOBIE shimeji.png",
        "states": {
            "idle": { "spriteLine": 1, "frameMax": 1 },
            "walk": { "spriteLine": 2, "frameMax": 4 },
            "sit": { "spriteLine": 3, "frameMax": 1 },
            "greet": { "spriteLine": 4, "frameMax": 4 },
            "crawl": { "spriteLine": 8, "frameMax": 8 },
            "climb": { "spriteLine": 9, "frameMax": 8 },
            "jump": { "spriteLine": 5, "frameMax": 1 },
            "fall": { "spriteLine": 6, "frameMax": 3 },
            "drag": { "spriteLine": 7, "frameMax": 1 }
        }
    },
    {
        "name": "Ayaka",
        "frameSize": 128,
        "imageSrc": "media/Ayaka.png",
        "states": {
            "stand": { "spriteLine": 1, "frameMax": 1 },
            "walk": { "spriteLine": 2, "frameMax": 4 },
            "sit": { "spriteLine": 3, "frameMax": 1 },
            "greet": { "spriteLine": 4, "frameMax": 4 },
            "crawl": { "spriteLine": 8, "frameMax": 8 },
            "climb": { "spriteLine": 9, "frameMax": 8 },
            "jump": { "spriteLine": 5, "frameMax": 1 },
            "fall": { "spriteLine": 6, "frameMax": 3 },
            "drag": { "spriteLine": 7, "frameMax": 1 }
        }
    }
];

/**
 * Seeds localStorage with default configs on first run.
 * Equivalent to Tauri's `if_app_config_does_not_exist_create_default()` in conf.rs.
 */
export function seedDefaultConfigIfNeeded(): void {
    // Seed settings.json
    if (!localStorage.getItem(storageKey("settings.json"))) {
        localStorage.setItem(storageKey("settings.json"), JSON.stringify({ app: defaultSettings }));
        console.info("Seeded default settings.json");
    }

    // Seed pets.json with 3 starter pets (each gets a unique id)
    if (!localStorage.getItem(storageKey("pets.json"))) {
        const petsWithIds = DEFAULT_PETS.map(pet => ({ ...pet, id: crypto.randomUUID() }));
        localStorage.setItem(storageKey("pets.json"), JSON.stringify({ app: petsWithIds }));
        console.info("Seeded default pets.json");
    }
}

export function toggleAutoStartUp(_allowAutoStartUp: boolean) {
    // No-op on web — autostart is not supported
    console.info("toggleAutoStartUp: not supported on web");
}

// default will return app settings, if key is provided, will return specific key
export async function getAppSettings({ configName = "settings.json", key = "app", withErrorDialog = true }: IGetAppSetting) {
    const raw = localStorage.getItem(storageKey(configName));

    if (!raw) {
        if (withErrorDialog) {
            console.warn(`Could not get data from ${configName}`);
        }
        return;
    }

    try {
        const json = JSON.parse(raw);
        return json[key];
    } catch (e) {
        console.error(`Error parsing config ${configName}:`, e);
        return;
    }
}

// set a specific key under object app
// exp: { app: { key: value } }
interface ISetSetting extends IGetAppSetting {
    setKey: string,
    newValue: unknown,
}
export function setSettings({ configName = "settings.json", key = "app", setKey, newValue }: ISetSetting) {
    (async () => {
        let setting: any = await getAppSettings({ configName });
        if (!setting) setting = {};
        setting[setKey] = newValue;

        // Read existing full config or create new
        const raw = localStorage.getItem(storageKey(configName));
        const fullConfig = raw ? JSON.parse(raw) : {};
        fullConfig[key] = setting;
        localStorage.setItem(storageKey(configName), JSON.stringify(fullConfig));
    })()
}

// this function differs from setSettings because it will replace the whole config file, not just some specific key
export interface ISetConfig extends IGetAppSetting {
    newConfig: unknown,
}
export function setConfig({ configName = "settings.json", key = "app", newConfig }: ISetConfig) {
    const raw = localStorage.getItem(storageKey(configName));
    const fullConfig = raw ? JSON.parse(raw) : {};
    fullConfig[key] = newConfig;
    localStorage.setItem(storageKey(configName), JSON.stringify(fullConfig));
}

export async function getNoneExistingConfigFileName({ configName, extension, folderName }: { configName: string, extension: string, folderName?: string }) {
    // Check if name already exists in localStorage
    const key = storageKey(`${folderName}${configName}${extension}`);
    if (!localStorage.getItem(key)) return configName;

    let i = 1;
    while (true) {
        const newConfigName = `${configName}-${i}`;
        const newKey = storageKey(`${folderName}${newConfigName}${extension}`);
        if (!localStorage.getItem(newKey)) return newConfigName;
        i++;
    }
}

async function updateCustomPetConfig(newCustomPetKey: string) {
    const customPetConfig = await getAppSettings({ configName: DefaultConfigName.PET_LINKER });

    if (customPetConfig && Array.isArray(customPetConfig)) {
        customPetConfig.push(newCustomPetKey);
        setConfig({ configName: DefaultConfigName.PET_LINKER, newConfig: customPetConfig });
        return;
    }

    setConfig({ configName: DefaultConfigName.PET_LINKER, newConfig: [newCustomPetKey] });
}

export async function saveCustomPet(petObject: IPetObject) {
    try {
        console.info(`Start saving custom pet, pet name: ${petObject.name}`);
        petObject.customId = crypto.randomUUID();
        const uniquePetFileName = await getNoneExistingConfigFileName({
            configName: petObject.name as string,
            folderName: "custom-pets/",
            extension: ".json"
        });

        // Store the user-provided image as a data URL in localStorage
        const userImageSrc = petObject.imageSrc as string;

        // If it's already a data URL or a relative URL, just keep it
        // For file inputs, the image will already be converted to data URL by AddPet.tsx
        petObject.imageSrc = userImageSrc;

        // Save pet config to localStorage
        const configKey = `custom-pets/${uniquePetFileName}.json`;
        setConfig({ configName: configKey, newConfig: petObject });

        // Update pet linker
        await updateCustomPetConfig(configKey);

        showNotification({
            title: i18next.t("Custom Pet Added"),
            message: i18next.t(`pet name has been added to your custom pet list, open the pet shop to spawn your custom pet`, { name: petObject.name }),
        });
        console.info(`Successfully saved custom pet, pet name: ${petObject.name}`);
    } catch (err) {
        console.error(`Error at saveCustomPet: ${err}`);
        showNotification({
            title: i18next.t("Error Adding Custom Pet"),
            message: err as any,
            isError: true,
        });
    }
}