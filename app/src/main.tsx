import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";
import i18next from "./i18next";
import { I18nextProvider } from 'react-i18next';
import { QueryClient, QueryClientProvider } from "react-query";
import { seedDefaultConfigIfNeeded } from "./utils/settings";

// Seed localStorage with defaults on first run (replaces Tauri's conf.rs seeding)
seedDefaultConfigIfNeeded();

const queryClient = new QueryClient();

// prevent right click menu
document.addEventListener('contextmenu', (e) => e.preventDefault());

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18next}>
        <App />
      </I18nextProvider>
    </QueryClientProvider>
  </React.StrictMode>
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(
      (registration) => {
        console.log('ServiceWorker registration successful with scope: ', registration.scope);
      },
      (err) => {
        console.log('ServiceWorker registration failed: ', err);
      }
    );
  });
}
