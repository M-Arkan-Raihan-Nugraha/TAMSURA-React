import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Font lokal (Fase 5): tidak bergantung Google Fonts dan tersedia tanpa
// internet setelah kunjungan pertama. Seluruhnya SIL Open Font License 1.1;
// lihat CONTENT-LICENSE.md. Hanya subset dan ketebalan yang dipakai.
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/lora/latin-400.css";
import "@fontsource/lora/latin-500.css";
import "@fontsource/lora/latin-600.css";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri/arabic-700.css";
import "@fontsource/scheherazade-new/arabic-400.css";
import "@fontsource/scheherazade-new/arabic-700.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
