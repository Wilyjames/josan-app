// MA-3 · 24.12.2026 (F2) — annonce à storage.js la règle « deux appareils, un seul geste » (lib/nachsendenDoppelt1224.js, clé ma:zwei_geraete_1224).
//  Chargé avec la barre hors ligne (components/OfflineLeiste.jsx), donc avant que la file reparte.
import { doppeltRegelSetzen } from "./storage.js";
import { glockenOhne, nachsendenDoppelt } from "./nachsendenDoppelt1224.js";
import { zweiGeraeteAn } from "./zweiGeraete1224.js";

doppeltRegelSetzen({ an: zweiGeraeteAn, fusion: (key, lage) => nachsendenDoppelt(key, lage, zweiGeraeteAn), glocken: glockenOhne });
