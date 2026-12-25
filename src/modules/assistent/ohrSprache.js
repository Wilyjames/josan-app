// FONCTIONS-2 · 24.12.2026 — in welcher Sprache der Mitarbeiter mit Wily spricht (josan:stimme_sprachen_1224) ; gewählt in components/OhrSprache.jsx, gemerkt auf seinem Gerät.
import { useState } from "react";
import { MEHR_SPRACHEN, aufGeraet } from "./stimmeGeraet.js";

const MERK = "josan_ohr_sprache";
const ALLE = ["de", ...MEHR_SPRACHEN], gemerkt = (sp) => { try { const x = sp && sp.getItem ? sp.getItem(MERK) : null; return ALLE.includes(x) ? x : null; } catch { return null; } };
/** Noch nie gewählt : die Sprache des Telefons ist der Vorschlag. */
const vorschlag = () => { const x = String((typeof navigator !== "undefined" && navigator.language) || "").slice(0, 2).toLowerCase(); return ALLE.includes(x) ? x : "de"; };
/** Die Sprache, in der dieser Mitarbeiter spricht : gewählt, sonst die seines Telefons (josan:stimme_bereit_1225 lädt sie vorab). */
export const ohrVon = (sp) => gemerkt(sp) || vorschlag();
/** → { ohr : la langue de l'oreille, waehlen, kann : peut-on choisir ici ?, offen : jamais choisie, donc à demander au premier appui sur le micro }. Clé éteinte, bureau ou appareil sans moteur : la langue de l'app. */
export function useOhr(sprache, kontext, sp) {
  const [wahl, setWahl] = useState(() => gemerkt(sp)), [neu, setNeu] = useState(null), kann = !(kontext && kontext.drole) && sprache === "de" && aufGeraet("fr"), ohr = kann ? wahl || neu || vorschlag() : sprache;
  return { ohr, kann, offen: kann && !wahl, waehlen: setNeu, merken: (x = ohr) => { if (!kann) return; setWahl(x); try { sp.setItem(MERK, x); } catch { /* seulement für dieses Mal */ } } };
}
