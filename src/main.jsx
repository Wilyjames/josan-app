// Point de démarrage : Vite branche l'app Josan sur la page.
// (Remplace l'ancienne ligne "ReactDOM.createRoot(...)" du fichier unique.)
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
