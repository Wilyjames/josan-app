// ============================================================
//  25.12.2026 (A6) — DIE FOLGEN VOR JEDER GESTE · LOHN : dieselbe ruhige Zeile (FolgenVorGeste.jsx#FolgenZeile), gerechnet von lohn.js. Was der Schirm schon weiß, steht sofort da ; die Auszahlung und ein neuer Satz werden im Lohn-Monat nachgerechnet.
// ============================================================
import { useEffect, useRef, useState } from "react";
import Loesungen from "../../components/loesen/Loesungen.jsx";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { loestAllesAn } from "./schalter.js";
import { FolgenZeile } from "./FolgenVorGeste.jsx";
import { SOFORT, auszahlungSicht, satzSicht } from "./lohn.js";

export async function lohnGerechnet(geste, daten, drole, lesen = null) {
  const T = lesen || (await import("./lohnLesen.js")), D = await T.lohnStand(drole, geste === "auszahlung" && /^\d{4}-\d{2}/.test(String(daten.monat || "")) ? String(daten.monat).slice(0, 7) : null); if (!D) return null;
  if (geste === "auszahlung") return auszahlungSicht(D, daten);
  if (geste === "satz") { const ab = String(daten.ab || ""); return satzSicht(await T.satzLaeufe(D, daten), { ab: ab.split("-").reverse().join("."), nurZukunft: !!ab && ab > new Date().toISOString().slice(0, 10) }); }
  return null;
}
export default function FolgenLohn({ geste, daten, drole = null, onBesser = null, lesen = null, tueren }) {
  const k = JSON.stringify(daten || {}), sofort = SOFORT[geste], [erg, setErg] = useState({ k: "", s: null }), [auf, setAuf] = useState(false), lauf = useRef(0);
  useEffect(() => {
    if (sofort) return undefined; const nr = ++lauf.current; let lebt = true;
    const halt = imLeerlauf(async () => { let s = null; try { s = await lohnGerechnet(geste, JSON.parse(k), drole, lesen); } catch (e) { console.warn("[folgen] Lohn nicht gerechnet", e && e.message); } if (lebt && nr === lauf.current) setErg({ k, s }); }, 600);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [geste, k, drole, lesen, sofort]);
  const s = sofort ? sofort(daten || {}) : erg.k === k ? erg.s : { art: "rechnet" }; if (!s) return null;
  return <FolgenZeile sicht={s} geste={`lohn_${geste}`} auf={auf} onAuf={s.teile && s.teile.length > 1 ? () => setAuf(!auf) : null} nehmenText={s.knopf || "Übernehmen"} onNehmen={onBesser && s.neu ? () => onBesser(s) : null}
    knoepfe={s.loesen && s.loesen.dinge.length && loestAllesAn() ? <Loesungen klein ursache={s.loesen.ursache} dinge={s.loesen.dinge} tueren={tueren} /> : null} />;
}
