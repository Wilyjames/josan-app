// ============================================================
//  25.12.2026 · A4 (CONCEPTS-100-1225, concept 1 n° 1) — VOR JEDER GESTE · FUHRPARK, KRAFTSTOFF, MATERIAL : dieselbe ruhige Zeile (FolgenVorGeste.jsx#FolgenZeile), in der Frage der App oder unter dem Formular.
//  Der Knopf nimmt die Geste und ihre Lösung in einem Druck (« Stornieren und 4 umbuchen ») ; schlägt die Zeile etwas anderes vor (« Stattdessen … »), geht die Frage zu und nur die Lösung läuft.
//  « Im Zwilling ansehen » nur bei « Stattdessen … » : dort liegt der Fall schon da. Vor den anderen Gesten fehlt noch nichts, und die Stadt würde die Lösung ohne die Geste buchen.
//  Die Geste wartet nie auf diese Zeile.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import ImZwilling from "../../components/loesen/ImZwilling.jsx";
import { ENTSCHEIDET } from "../../lib/zwilling/planungNur1225.js";
import { FolgenZeile } from "./FolgenVorGeste.jsx";

/** @param folge folgeFuer(…) ; `sofort` : in einer Frage, der Mensch liest schon ; `onTun(fo)` : die Geste abschicken und `fo` danach an folgeTun geben (« false » : es fehlt noch etwas) ; `onStatt` : die Geste fallen lassen */
export default function FolgenHaus({ folge, sofort = false, onTun = null, onStatt = null, rechnen = null, darf = null, gehen = null }) {
  const k = folge ? `${folge.was}|${JSON.stringify(folge.daten)}` : "", [erg, setErg] = useState({ k: "", s: null }), [auf, setAuf] = useState(false), [hinweis, setHinweis] = useState(""), lauf = useRef(0);
  useEffect(() => {
    if (!k) return undefined; const nr = ++lauf.current; let lebt = true;
    const los = async () => {
      let s = null; try { const H = await import("./haus1225.js"); s = await (rechnen || H.hausRechnen)(folge.was, folge.daten); if (s && s.schritte && s.schritte.length) { const da = await (darf || H.duerfen)(s.schritte); s = { ...s, schritte: da, ...(da.some((x) => x.einsatzleitung) ? { knopf: "Aufgabe an die Einsatzleitung", loesung: { da: true, satz: `${s.loesung.satz.replace("Gleich mit erledigen:", "Vorschlag:")} ${ENTSCHEIDET}`.trim() } } : da.length ? { loesung: { da: true, satz: s.loesung.da ? s.loesung.satz : "" } } : { knopf: "", loesung: { da: false, satz: s.loesung.satz.replace("Gleich mit erledigen:", "Danach zu tun:") } }) }; } } catch (e) { console.warn("[folgen] nicht gerechnet", e); }
      if (lebt && nr === lauf.current) { setErg({ k, s }); setHinweis(""); }
    };
    let halt = null; if (sofort) los(); else halt = imLeerlauf(los, 1200);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  if (!k) return null; const s = erg.k === k ? erg.s : sofort ? { art: "rechnet" } : null; if (!s) return null;
  const druck = s.schritte && s.schritte.length && (s.statt ? onStatt : onTun) ? () => {
    if (s.statt) { onStatt(); if (gehen) gehen(s.schritte); else import("./haus1225.js").then((m) => m.wegGehen(s.schritte)); return; }
    if (onTun({ ...folge, weg: s.schritte }) === false) setHinweis("Bitte zuerst alles ausfüllen.");
  } : null;
  return <div style={{ gridColumn: "1 / -1", ...(sofort ? { marginTop: 12 } : {}) }}><FolgenZeile sicht={s} geste={folge.was} auf={auf} onAuf={s.teile && s.teile.length ? () => setAuf(!auf) : null} onNehmen={druck} nehmenText={druck ? (s.statt || !folge.tat ? s.knopf : `${tt(folge.tat)} ${tt("und")} ${tt(s.knopf)}`) : undefined} mehr={auf && s.statt && s.schritte.length ? <ImZwilling loesen={{ ursache: s.schritte[0].ursache, dinge: s.schritte[0].dinge }} zuerst={onStatt} klasse="btn-ghost" /> : null} hinweis={hinweis} dazu={druck ? s.schritte.map((x) => x.extra).filter(Boolean).join(" ") : ""} /></div>;
}
