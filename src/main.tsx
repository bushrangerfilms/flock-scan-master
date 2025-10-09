import { createRoot } from "react-dom/client";
import { Capacitor } from "@capacitor/core";
import App from "./App.tsx";
import "./index.css";
import { initializeDeepLinkListener } from "./utils/deepLinkHandler";

// Initialize deep link handling for mobile auth
if (Capacitor.isNativePlatform()) {
  initializeDeepLinkListener();
}

createRoot(document.getElementById("root")!).render(<App />);
