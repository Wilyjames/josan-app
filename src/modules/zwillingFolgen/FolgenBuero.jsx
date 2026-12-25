// ============================================================
//  25.12.2026 (A6) — DIE FOLGEN VOR JEDER GESTE · PERSONALAKTE UND SCHULUNGEN : dieselbe ruhige Zeile wie überall (FolgenVorGeste.jsx#FolgenZeile), gerechnet von buero.js.
//  Die beste Lösung ist ein Knopf : anfordern über « Der Zwilling löst » (mit « Rückgängig »), oder das Feld des Schirms wird besser ausgefüllt (`onBesser`). Der Knopf der Geste wartet nie auf diese Zeile.
// ============================================================
import { useEffect, useRef, useState } from "react";
import Loesungen from "../../components/loesen/Loesungen.jsx";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { loestAllesAn } from "./schalter.js";
import { FolgenZeile } from "./FolgenVorGeste.jsx";
import { BUERO, BUERO_SOFORT } from "./buero.js";

export default function FolgenBuero({ geste, daten, onBesser = null, stand = null, nurWenn = false, tueren }) {
  const k = JSON.stringify(daten || {}), sofort = BUERO_SOFORT[geste], [erg, setErg] = useState({ k: "", s: null }), [auf, setAuf] = useState(false), lauf = useRef(0);
  useEffect(() => {
    if (sofort) return undefined; const nr = ++lauf.current; let lebt = true;
    const halt = imLeerlauf(async () => { let s = null; try { const S = await (stand || (await import("./bueroLesen.js")).bueroStand)(); s = S ? BUERO[geste](S, { heute: S.heute, ...JSON.parse(k) }) : null; } catch (e) { console.warn("[folgen] nicht gerechnet", e && e.message); } if (lebt && nr === lauf.current) setErg({ k, s }); }, 600);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [geste, k, stand, sofort]);
  const s = sofort ? sofort(null, daten || {}) : erg.k === k ? erg.s : null; if (!s || (nurWenn && !s.wirkt)) return null;   // `nurWenn` : in einer Liste nur, wo die Geste im Plan etwas ändert
  return <FolgenZeile sicht={s} geste={geste} auf={auf} onAuf={s.teile && s.teile.length > 1 ? () => setAuf(!auf) : null} nehmenText={s.knopf || "Übernehmen"} onNehmen={onBesser && (s.neu || s.behalten) ? () => onBesser(s) : null}
    knoepfe={s.loesen && loestAllesAn() ? <Loesungen klein ursache={s.loesen.ursache} dinge={s.loesen.dinge} tueren={tueren} /> : null} />;
}
