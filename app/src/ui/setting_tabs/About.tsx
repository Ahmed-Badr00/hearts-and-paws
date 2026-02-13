import {
    Text,
    MantineTheme,
    useMantineTheme,
    Flex,
    Grid,
    Image,
} from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { ButtonVariant } from "../../utils";

const APP_VERSION = "1.0.0"; // Hardcoded for PWA

function About() {
    const { t } = useTranslation();
    const theme: MantineTheme = useMantineTheme();
    const [appVersion, setAppVersion] = useState<string>("loading...");

    useEffect(() => {
        setAppVersion(APP_VERSION);
    }, []);

    return (
        <div>
            <Flex direction="column" align="center" gap={5}>
                <Image
                    radius="md"
                    src="/logo.png"
                    alt="Paws & Hearts Logo"
                    w={150}
                    h={150}
                />
                <Text fw={700} size="xl">
                    {t("Paws & Hearts")}
                </Text>
                <Text
                    c="dimmed"
                    size="xs"
                    mt={-5}
                >
                    v{appVersion}
                </Text>
            </Flex>
            <Grid gutter="md" mt={20}>
                <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" ta="center">
                        {t("A delightful pet companion PWA for your iPad, inspired by WindowPet.")}
                    </Text>
                </Grid.Col>
                <Grid.Col span={12}>
                    <Text size="sm" c="dimmed" ta="center">
                        {t("Made with ❤️ for Paws & Hearts")}
                    </Text>
                </Grid.Col>
            </Grid>
        </div>
    );
}

export default About;