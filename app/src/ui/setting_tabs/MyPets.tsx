import { Text, Flex, Button, Grid, Image } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useSettingStore } from "../../hooks/useSettingStore";
import { setConfig } from "../../utils/settings";
import { handleSettingChange } from "../../utils/handleSettingChange";
import { ISpriteConfig, SpriteType } from "../../types/ISpriteConfig";
import PetCard from "../components/PetCard";
import { PetCardType } from "../../types/components/type";
import { DispatchType } from "../../types/IEvents";
import { ButtonVariant } from "../../utils";

function MyPets() {
    const { t } = useTranslation();
    const { pets } = useSettingStore();

    const removePet = (pet: ISpriteConfig) => {
        const newPets = pets.filter((p) => p.id !== pet.id);

        setConfig({ configName: "pets.json", newConfig: newPets });
        handleSettingChange(DispatchType.RemovePet, pet);
    };

    return (
        <div>
            <Text size="lg" fw={700} mb={10}>
                {t("My Pets")}
            </Text>
            <Grid gutter="md">
                {pets.map((pet: ISpriteConfig) => (
                    <Grid.Col key={pet.id} span={4}>
                        <PetCard
                            pet={pet}
                            btnLabel={t("Remove")}
                            btnFunction={() => removePet(pet)}
                            type={PetCardType.Remove}
                        />
                    </Grid.Col>
                ))}
            </Grid>
        </div>
    );
}

export default MyPets;