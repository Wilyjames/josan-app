// C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : la porte de l'hôte. AUS : l'élément reçu, tel quel (même objet).
import { createElement } from "react";
import NachZahlen from "./NachZahlen.jsx";
import { appTempoAn } from "../lib/appTempo1223.js";

export const nachZahlenDazu = (el) => (el && appTempoAn() ? createElement(NachZahlen, null, el) : el);
