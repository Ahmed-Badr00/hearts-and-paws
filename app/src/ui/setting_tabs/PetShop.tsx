import { Text, Flex, Button, Grid } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useSettingStore } from "../../hooks/useSettingStore";
import { getAppSettings, setConfig } from "../../utils/settings";
import { handleSettingChange } from "../../utils/handleSettingChange";
import { ISpriteConfig, SpriteType } from "../../types/ISpriteConfig";
import PetCard from "../components/PetCard";
import { PetCardType } from "../../types/components/type";
import { DispatchType } from "../../types/IEvents";
import { ButtonVariant } from "../../utils";

function PetShop() {
    const { t } = useTranslation();
    const { defaultPets, pets } = useSettingStore();

    const addPet = async (pet: ISpriteConfig) => {
        const newPet: ISpriteConfig = JSON.parse(JSON.stringify(pet));
        newPet.id = crypto.randomUUID();

        const currentPets: ISpriteConfig[] = await getAppSettings({ configName: "pets.json" }) || [];
        currentPets.push(newPet);

        setConfig({ configName: "pets.json", newConfig: currentPets });
        handleSettingChange(DispatchType.AddPet, newPet);
    };

    return (
        <div>
            <Text size="lg" fw={700} mb={10}>
                {t("Pet Shop")}
            </Text>
            <Grid gutter="md">
                {defaultPets.map((pet: ISpriteConfig) => (
                    <Grid.Col key={pet.name} span={4}>
                        <PetCard
                            pet={pet}
                            btnLabel={t("Add")}
                            btnFunction={() => addPet(pet)}
                            type={PetCardType.Add}
                        />
                    </Grid.Col>
                ))}
            </Grid>
        </div>
    );
}

export default PetShop;