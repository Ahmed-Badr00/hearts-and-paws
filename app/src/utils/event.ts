import { DispatchType, EventType } from '../types/IEvents';
import { ISpriteConfig } from '../types/ISpriteConfig';

// Simple EventEmitter to replace Tauri inter-window events
// On web it's a single SPA, so events just go through the same JS context
const bus = new EventTarget();

export const emit = (type: string, detail: any) => {
    bus.dispatchEvent(new CustomEvent(type, { detail }));
};

export const listen = <T = any>(type: string, cb: (e: { payload: T }) => void) => {
    const handler = (e: Event) => {
        cb({ payload: (e as CustomEvent).detail });
    };
    bus.addEventListener(type, handler);
    // Return unlisten function
    return () => bus.removeEventListener(type, handler);
};

interface IEmitReRenderPetsEvent {
    dispatchType: DispatchType;
    newValue?: boolean | string | ISpriteConfig | number;
}

export const emitUpdatePetsEvent = async ({ dispatchType, newValue }: IEmitReRenderPetsEvent) => {
    emit(EventType.SettingWindowToPetOverlay, {
        message: 'Hey, re-render pets! :)',
        dispatchType: dispatchType,
        value: newValue
    });
};