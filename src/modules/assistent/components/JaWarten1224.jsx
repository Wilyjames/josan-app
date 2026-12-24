// MA-3 · 24.12.2026 — donne à jaWarten1224.js les portes de l'app du Mitarbeiter, sur tous ses onglets, et dit un refus arrivé plus tard.
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { mitBueroTueren } from "../handelnBuero.js";
import { mitKontoTueren } from "../handelnKonto.js";
import { grundVon, jaHostSetzen, JA_DA } from "../jaWarten1224.js";

export default function JaWarten({ name, tueren, toast }) {
  const jetzt = useRef(null);
  useEffect(() => { jetzt.current = { tueren, toast }; });
  useEffect(() => {
    if (!name) return undefined;
    jaHostSetzen({ akteur: { name, rolle: null }, get speicher() { return geraeteSpeicher(); }, get tueren() { return mitBueroTueren(mitKontoTueren(jetzt.current.tueren)); } });
    const da = (e) => { const { titel, lauf } = e.detail || {}, g = lauf && !lauf.ok ? grundVon(lauf) : null; if (g && jetzt.current.toast) jetzt.current.toast(`${tt(titel || "Auftrag")}: ${tt(g)}`, "err"); };
    window.addEventListener(JA_DA, da);
    return () => { window.removeEventListener(JA_DA, da); jaHostSetzen(null); };
  }, [name]);
  return null;
}
