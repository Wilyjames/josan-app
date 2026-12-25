// MA-3 · 24.12.2026 — les portes de l'app du Mitarbeiter pour un « Ja » donné sans réseau (jaWarten1224.js). Chargé par components/JaWarten1224.jsx, quand il sert.
import { tt } from "../../i18n.js";
import { geraeteSpeicher } from "../smart/speicher.js";
import { mitBueroTueren } from "./handelnBuero.js";
import { mitKontoTueren } from "./handelnKonto.js";
import { grundVon, jaHostSetzen, JA_DA } from "./jaWarten1224.js";

/** `jetzt` : la référence vivante { tueren, toast } de l'écran. Rend ce qui défait tout. */
export function jaWartenAn(name, jetzt) {
  jaHostSetzen({ akteur: { name, rolle: null }, get speicher() { return geraeteSpeicher(); }, get tueren() { return mitBueroTueren(mitKontoTueren(jetzt.current.tueren)); } });
  const da = (e) => { const { titel, lauf } = e.detail || {}, g = lauf && !lauf.ok ? grundVon(lauf) : null; if (g && jetzt.current.toast) jetzt.current.toast(`${tt(titel || "Auftrag")}: ${tt(g)}`, "err"); };
  window.addEventListener(JA_DA, da);
  return () => { window.removeEventListener(JA_DA, da); jaHostSetzen(null); };
}
