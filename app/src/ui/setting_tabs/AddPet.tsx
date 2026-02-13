import { useEffect, useRef, useState } from "react";
import { Text, TextInput, Button, Select, Flex, Box, Image } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { ISpriteConfig, SpriteType } from "../../types/ISpriteConfig";
import { ButtonVariant, CanvasSize } from "../../utils";
import { saveCustomPet } from "../../utils/settings";
import { useSettingStore } from "../../hooks/useSettingStore";
import PhaserCanvas from "../components/PhaserCanvas";
import classes from './AddPet.module.css';
import { showNotification } from "../../utils/notification";

const ALLOWED_IMAGE_EXTENSIONS = ["png"];

interface ISpriteState {
    frameName: string;
    spriteLine: number;
    frameMax: number;
}

function AddPet() {
    const { t } = useTranslation();
    const maxSelectableLine = 30;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [imageSrc, setImageSrc] = useState<string>("");
    const [imageFileName, setImageFileName] = useState<string>("");
    const [petName, setPetName] = useState<string>("");
    const [frameSize, setFrameSize] = useState<number | undefined>(undefined);
    const [scale, setScale] = useState<number>(1);
    const [playState, setPlayState] = useState<string>("idle");
    const [states, setStates] = useState<ISpriteState[]>([
        { frameName: "idle", spriteLine: 1, frameMax: 1 },
    ]);

    const handleFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // validate extension
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!ext || !ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
            showNotification({
                title: t("Invalid File"),
                message: t("Only PNG files are supported"),
                isError: true,
            });
            return;
        }

        setImageFileName(file.name);

        // convert to data URL for storage
        const reader = new FileReader();
        reader.onload = (ev) => {
            const dataUrl = ev.target?.result as string;
            setImageSrc(dataUrl);
        };
        reader.readAsDataURL(file);
    };

    const addSpriteState = () => {
        setStates([...states, { frameName: "", spriteLine: states.length + 1, frameMax: 1 }]);
    };

    const removeSpriteState = (index: number) => {
        if (states.length <= 1) return;
        setStates(states.filter((_, i) => i !== index));
    };

    const updateSpriteState = (index: number, field: keyof ISpriteState, value: string | number) => {
        const newStates = [...states];
        (newStates[index] as any)[field] = value;
        setStates(newStates);
    };

    const handleSaveCustomPet = async () => {
        if (!imageSrc) {
            showNotification({
                title: t("Error"),
                message: t("Please select an image"),
                isError: true,
            });
            return;
        }

        if (!petName) {
            showNotification({
                title: t("Error"),
                message: t("Please enter a pet name"),
                isError: true,
            });
            return;
        }

        if (!frameSize) {
            showNotification({
                title: t("Error"),
                message: t("Please enter frame size"),
                isError: true,
            });
            return;
        }

        // Build states object
        const statesObj: any = {};
        let highestFrameMax = 0;
        for (const state of states) {
            if (!state.frameName) continue;
            statesObj[state.frameName.toLowerCase()] = {
                spriteLine: state.spriteLine,
                frameMax: state.frameMax,
            };
            highestFrameMax = Math.max(highestFrameMax, state.frameMax);
        }

        const petConfig: any = {
            name: petName,
            imageSrc: imageSrc,
            frameSize: frameSize,
            scale: scale,
            highestFrameMax: highestFrameMax,
            totalSpriteLine: states.length,
            states: statesObj,
            type: SpriteType.CUSTOM,
        };

        await saveCustomPet(petConfig);
    };

    const previewPet: ISpriteConfig | null = imageSrc && frameSize ? {
        name: petName || "preview",
        imageSrc: imageSrc,
        frameSize: frameSize,
        scale: scale,
        highestFrameMax: Math.max(...states.map(s => s.frameMax)),
        totalSpriteLine: states.length,
        states: states.reduce((acc: any, state) => {
            if (state.frameName) {
                acc[state.frameName.toLowerCase()] = {
                    spriteLine: state.spriteLine,
                    frameMax: state.frameMax,
                };
            }
            return acc;
        }, {}),
        type: SpriteType.CUSTOM,
    } : null;

    return (
        <div>
            <Text size="lg" fw={700} mb={10}>{t("Add Custom Pet")}</Text>

            <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".png"
                onChange={handleFileChange}
            />

            <Flex direction="column" gap={10}>
                <Button
                    variant={ButtonVariant}
                    onClick={handleFileSelect}
                    fullWidth
                >
                    {imageSrc ? `✅ ${imageFileName}` : t("Select Sprite Sheet (PNG)")}
                </Button>

                <TextInput
                    label={t("Pet Name")}
                    placeholder={t("Enter pet name")}
                    value={petName}
                    onChange={(e) => setPetName(e.currentTarget.value)}
                />

                <TextInput
                    label={t("Frame Size (px)")}
                    placeholder="e.g. 32"
                    type="number"
                    value={frameSize || ""}
                    onChange={(e) => setFrameSize(parseInt(e.currentTarget.value) || undefined)}
                />

                <TextInput
                    label={t("Scale")}
                    placeholder="e.g. 1"
                    type="number"
                    step={0.1}
                    value={scale}
                    onChange={(e) => setScale(parseFloat(e.currentTarget.value) || 1)}
                />

                <Text size="sm" fw={600} mt={10}>{t("Sprite States")}</Text>
                {states.map((state, index) => (
                    <Flex key={index} gap={5} align="end">
                        <TextInput
                            label={t("State Name")}
                            placeholder="e.g. idle, walk, drag"
                            value={state.frameName}
                            onChange={(e) => updateSpriteState(index, "frameName", e.currentTarget.value)}
                            style={{ flex: 1 }}
                        />
                        <TextInput
                            label={t("Sprite Line")}
                            type="number"
                            value={state.spriteLine}
                            onChange={(e) => updateSpriteState(index, "spriteLine", parseInt(e.currentTarget.value) || 1)}
                            style={{ width: 80 }}
                        />
                        <TextInput
                            label={t("Frame Max")}
                            type="number"
                            value={state.frameMax}
                            onChange={(e) => updateSpriteState(index, "frameMax", parseInt(e.currentTarget.value) || 1)}
                            style={{ width: 80 }}
                        />
                        {states.length > 1 && (
                            <Button
                                color="red"
                                variant={ButtonVariant}
                                onClick={() => removeSpriteState(index)}
                                size="xs"
                            >
                                ✕
                            </Button>
                        )}
                    </Flex>
                ))}

                <Button variant={ButtonVariant} onClick={addSpriteState} size="xs" mt={5}>
                    + {t("Add State")}
                </Button>

                {previewPet && (
                    <Box mt={10}>
                        <Text size="sm" mb={5}>{t("Preview")}:</Text>
                        <Select
                            label={t("Play State")}
                            data={states.filter(s => s.frameName).map((s) => s.frameName.toLowerCase())}
                            value={playState}
                            onChange={(val) => setPlayState(val || "idle")}
                            mb={5}
                        />
                        <PhaserCanvas pet={previewPet} playState={playState} />
                    </Box>
                )}

                <Button
                    variant="filled"
                    color="pink"
                    onClick={handleSaveCustomPet}
                    mt={10}
                    fullWidth
                >
                    {t("Save Custom Pet")}
                </Button>
            </Flex>
        </div>
    );
}

export default AddPet;