// PLANSPIEL · PLAN 1222 · profile/leitung.js — qui est la Leitung, seul dans son fichier (sorti tel quel de quellen1222.js, qui le ré-exporte ; Z2, 23.12.2026).
// La liste « Was jetzt bei dir liegt » (zwillingNeu/kern) ne demande que cela au démarrage ; par quellen1222.js elle emmenait les écrans du Planspiel (0,4 Mo de sources).
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";

const sicher = (f, sonst = null) => { try { const r = f(); return r === undefined ? sonst : r; } catch { return sonst; } };
export const istLeitung = (profil) => sicher(() => rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true, false);
