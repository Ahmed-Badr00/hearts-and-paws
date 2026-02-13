import { ISpriteConfig } from "./ISpriteConfig";

export type EventValue = boolean | string | ISpriteConfig | number;

// Simplified for web — no Tauri event wrapper properties
export type TRenderEventListener = {
    payload: {
        dispatchType: DispatchType,
        message: string,
        value: EventValue,
    },
}

export enum EventType {
    SettingWindowToPetOverlay = 'settingWindowToPetOverlay',
}

export enum DispatchType {
    ChangeAppLanguage = 'Change app language',
    ChangeAppTheme = 'Change app theme',
    SwitchAutoWindowStartUp = 'Switch auto window start up',
    SwitchPetAboveTaskbar = 'Switch pet above taskbar',
    SwitchAllowPetInteraction = 'Switch allow pet interaction',
    SwitchAllowPetClimbing = 'Switch allow pet climbing',
    AddPet = 'Add pet',
    RemovePet = 'RemovePet',
    OverridePetScale = 'Override pet scale',
    ChangePetScale = 'Change pet scale',
}