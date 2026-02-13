import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

/**
 * Updates presence in Firestore so the Telegram bot can check if the app is online.
 * Called from the Pets scene on create.
 */
export function startPresenceTracking(): void {
    const presenceRef = doc(db, 'presence', 'app');

    // Mark online
    const updatePresence = () => {
        setDoc(presenceRef, { online: true, lastSeen: serverTimestamp() }, { merge: true })
            .catch((err) => console.warn('Presence update failed:', err));
    };

    // Update immediately, then every 60 seconds
    updatePresence();
    const interval = setInterval(updatePresence, 60000);

    // Mark offline when page is hidden/closed
    const markOffline = () => {
        // Use sendBeacon for reliability on page close (navigator.sendBeacon doesn't work with Firestore)
        // So we do a best-effort setDoc
        setDoc(presenceRef, { online: false, lastSeen: serverTimestamp() }, { merge: true })
            .catch(() => {});
        clearInterval(interval);
    };

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            markOffline();
        } else {
            updatePresence();
        }
    });

    window.addEventListener('beforeunload', markOffline);
}
