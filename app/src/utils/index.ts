import i18next from 'i18next';

export const PrimaryColor = 'pink';
export const ButtonVariant = 'outline';
export const CanvasSize = 224;

export const noPetDialog = () => {
    console.error("No pet found");
    window.confirm(i18next.t("Nya~ Oh, dear friend! In this whimsical realm of mine, where magic and wonder intertwine, alas, there are no delightful pets to be found. But fret not! Fear not! For you hold the power to change this tale. Simply venture into the enchanting settings and add a touch of furry companionship to make our world even more adorable and divine! Onegai~"));
}

/**
 * On web, custom pet images are stored as data URLs in localStorage,
 * so no file conversion is needed. Relative paths for built-in pets work as-is.
 */
export const convertFileToAssetProtocol = async (filePath: string) => {
    return filePath;
}