// 25.12.2026 · DER ZWILLING LÖST, für eine Seite mit Zeilen der gemeinsamen Liste (Wilys Fenster, die Bande). Schalter AUS : nichts geladen, die Seite von gestern.
//  Die Knöpfe kommen mit dem ersten Blick nach (lage.js) ; bis dahin und ohne Lösung steht der Knopf von heute.
import { useEffect, useState } from "react";
import { loestAn } from "./schalter.js";

let M = null, P = null;
const laden = () => (P ||= import("./lage.js").then((m) => (M = m), (e) => { P = null; console.warn("[zwilling-loesen]", e && e.message); }));
/** Für Prüfungen : warten, bis die Knöpfe da sind. */
export const ladenJetzt = laden;
const wo = () => (globalThis.location ? globalThis.location.pathname : "");

/**
 * @param {boolean} [buero]  false : hier nie (die Bande der Mitarbeiter-App : ihr Telefon lädt nichts davon)
 * @returns { von(satz), merken(satz, lage, i), mit(saetze) } — `satz` : { id, eintrag }
 *  von    : { ursache, dinge, echt, Loesungen } oder null
 *  merken : für `onErledigt`. Was getan ist, bleibt an seiner Stelle stehen, auch wenn die Liste die Sache schon nicht mehr führt — bis man den Schirm wechselt oder « Rückgängig » drückt
 *  mit    : die Sätze der Liste und, an ihrem alten Platz, die eben erledigten
 */
export function useLoest(buero = true) {
  const an = buero && loestAn(), [, da] = useState(!!M), [fest, setFest] = useState([]), ort = wo(), hier = an ? fest.filter((f) => f.ort === ort) : [];
  useEffect(() => { let lebt = true; if (an && !M) laden().then(() => { if (lebt) da(true); }); return () => { lebt = false; }; }, [an]);
  return {
    von: (s) => { if (!an || !M || !s) return null; const f = hier.find((x) => x.satz.id === s.id); if (f) return f.lage; if (!s.eintrag) return null; try { return M.lageVon(s.eintrag); } catch (e) { console.warn("[zwilling-loesen]", e && e.message); return null; } },
    merken: (satz, lage, i) => (r) => { if (r.zurueckgenommen || r.getan.length) setFest((l) => [...l.filter((x) => x.satz.id !== satz.id), ...(r.zurueckgenommen ? [] : [{ satz, lage, i, ort: wo() }])]); },
    mit: (l) => { const r = l.map((s) => { const f = hier.find((x) => x.satz.id === s.id); return f ? f.satz : s; }); for (const f of hier) if (!l.some((s) => s.id === f.satz.id)) r.splice(Math.min(f.i, r.length), 0, f.satz); return r; },
  };
}
