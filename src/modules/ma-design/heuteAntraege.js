// AUDIT2-1113 A2-ma-15 — Heute lit les Anträge pour cacher la Schicht d'un jour d'absence accordée.
// Module à part : MaHeute.jsx est lu par la carte echtzeit (src/lib/echtzeitKarte.js) comme import direct
// d'un lecteur Fahrgemeinschaft ; la lecture ici ne passe pas par TanStack, la carte n'a rien à relancer.
import { sGet } from "../../lib/storage.js";

export const heuteAntraegeLesen = () => sGet("state:antraege", []);
