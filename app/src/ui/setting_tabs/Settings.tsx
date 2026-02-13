import { Select, Text, Flex } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useSettingStore } from "../../hooks/useSettingStore";
import { handleSettingChange } from "../../utils/handleSettingChange";
import { DispatchType } from "../../types/IEvents";
import SettingSwitch from "./settings/SettingSwitch";
import SelectItem from "./settings/SelectItem";
import { ColorScheme, ColorSchemeType } from "../../types/ISetting";
import i18next from "i18next";
import { ButtonVariant } from "../../utils";

const languages = [
    { value: "en", label: "English" },
    { value: "kh", label: "ខ្មែរ" },
    { value: "zh-CN", label: "简体中文" },
    { value: "zh-TW", label: "繁體中文" },
];

const themes = [
    { value: ColorSchemeType.Dark, label: "Dark" },
    { value: ColorSchemeType.Light, label: "Light" },
];

function Settings() {
    const { t } = useTranslation();
    const {
        language,
        theme,
        allowPetAboveTaskbar,
        allowPetInteraction,
        allowPetClimbing,
        allowOverridePetScale,
        petScale,
    } = useSettingStore();

    return (
        <div>
            <Text size="lg" fw={700} mb={10}>
                {t("Settings")}
            </Text>

            <Flex direction="column" gap={15}>
                <Select
                    label={t("Language")}
                    data={languages}
                    value={language}
                    onChange={(val) => {
                        if (val) handleSettingChange(DispatchType.ChangeAppLanguage, val);
                    }}
                />

                <Select
                    label={t("Theme")}
                    data={themes}
                    value={theme}
                    onChange={(val) => {
                        if (val) handleSettingChange(DispatchType.ChangeAppTheme, val);
                    }}
                />

                <SettingSwitch
                    title={t("Allow Pet Interaction")}
                    description={t("Allow dragging and interacting with pets")}
                    checked={allowPetInteraction}
                    dispatchType={DispatchType.SwitchAllowPetInteraction}
                />

                <SettingSwitch
                    title={t("Allow Pet Climbing")}
                    description={t("Allow pets to climb walls")}
                    checked={allowPetClimbing}
                    dispatchType={DispatchType.SwitchAllowPetClimbing}
                />

                <SettingSwitch
                    title={t("Override Pet Scale")}
                    description={t("Use custom scale for all pets")}
                    checked={allowOverridePetScale}
                    dispatchType={DispatchType.OverridePetScale}
                />

                {allowOverridePetScale && (
                    <Select
                        label={t("Pet Scale")}
                        data={[
                            { value: "0.3", label: "0.3x" },
                            { value: "0.5", label: "0.5x" },
                            { value: "0.7", label: "0.7x" },
                            { value: "1", label: "1x" },
                            { value: "1.5", label: "1.5x" },
                            { value: "2", label: "2x" },
                        ]}
                        value={String(petScale)}
                        onChange={(val) => {
                            if (val) handleSettingChange(DispatchType.ChangePetScale, parseFloat(val));
                        }}
                    />
                )}
            </Flex>
        </div>
    );
}

export default Settings;