// ============================================================
//  24.12.2026 — UNE RÈGLE DE ZUSCHLAG NE CHANGE PAS UN MOIS CLOS.
//  Même refus que la règle du VMA (repository.js#vmaRegelSetzen) : chaque jour de chaque mois clos, ce que les règles
//  paient avant et après ; s'il y a un écart, rien n'est écrit et l'écran le dit. Nom et numéro de Lohnart ne sont pas
//  de l'argent : ils restent libres. Deux écrans : Konditionen (LohnBereich.jsx) et Lohn-Monat › Regeln (App.jsx).
// ============================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../i18n.js";
import { zuschlagAusserKraftAm, zuschlagZahlt } from "../../lib/lohn.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../abschluss/repository.js";
import { geschlosseneMonate } from "../abschluss/logic.js";
import { KONDITION_AENDERT_GESCHLOSSENEN_MONAT } from "./repository.js";
import { ABGELEHNT } from "./stammdatenRueckleser.js";
import { ZS_SPERRE } from "./components/zuschlagSaetzeSchirm.js";

const OHNE_GELD = new Set(["id", "name", "lohnart", "gueltigAb", "aktiv", "herkunft"]);
const zahlend = (r) => JSON.stringify(Object.keys(r).filter((k) => !OHNE_GELD.has(k)).sort()
  .map((k) => [k, Array.isArray(r[k]) ? r[k].map(String).sort().join() : r[k] == null ? "" : String(r[k])]).filter(([, v]) => v !== ""));
/** Ce que les règles paient ce jour-là, dans un ordre fixe. */
const amTag = (regeln, tag) => { const aus = zuschlagAusserKraftAm(regeln, tag); return regeln.filter((r, i) => r && r.aktiv && zuschlagZahlt(r) && !aus.has(i)).map(zahlend).sort().join("|"); };
const alles = (regeln) => regeln.filter((r) => r && r.aktiv && zuschlagZahlt(r)).map((r) => `${r.gueltigAb || ""}${zahlend(r)}`).sort().join("|");

/** Le premier mois clos que `neu` changerait, sinon "". */
export function zuschlagGeschlossenerMonat(alt, neu, monate) {
  const a = Array.isArray(alt) ? alt : [], b = Array.isArray(neu) ? neu : [];
  for (const m of [...(monate || [])].sort()) {
    const [j, mo] = String(m).split("-").map(Number), tage = new Date(Date.UTC(j, mo, 0)).getUTCDate();
    for (let d = 1; d <= tage; d++) { const tag = `${m}-${String(d).padStart(2, "0")}`; if (amTag(a, tag) !== amTag(b, tag)) return m; }
  }
  return "";
}
/** Le refus en mots, ou "". `monate` : tableau lu, "fehler" ou null (pas encore lu) — sans lui, rien qui paie ne change. */
export function zuschlagMonatRefus(alt, neu, monate) {
  if (!Array.isArray(monate)) return alles(alt || []) === alles(neu || []) ? "" : tt(monate === "fehler" ? ZS_SPERRE.fehler : ZS_SPERRE.liest);
  const m = zuschlagGeschlossenerMonat(alt, neu, monate);
  return m ? tt(KONDITION_AENDERT_GESCHLOSSENEN_MONAT).replace("{monat}", m) : "";
}

const stand = { abgelehnt: false, text: "", ts: 0, nochmal: false };   // un geste à la fois, comme `spurVorher`
/** Écrit, ou refuse : une frappe de trois chiffres ne crie qu'une fois. */
export function regelnSchreiben({ alt, neu, monate, schreiben, sagen = null }) {
  const text = zuschlagMonatRefus(alt, neu.zuschlaege && neu.zuschlaege.regeln, monate);
  stand.abgelehnt = !!text;
  if (!text) return schreiben(neu);
  if (sagen && !(stand.text === text && Date.now() - stand.ts < 4000)) sagen(text);
  stand.text = text; stand.ts = Date.now();
  return ABGELEHNT;
}
/** La trace d'une règle attend la fin du geste : refusé, le Verlauf ne dit pas « geändert ». Vrai = la trace attend. */
export function regelSpurWartet(aktion, schreiben) {
  if (!/^zuschlag_regel_ge/.test(String(aktion)) || stand.nochmal) return false;
  queueMicrotask(() => {
    if (stand.abgelehnt) { stand.abgelehnt = false; return; }
    stand.nochmal = true; try { schreiben(); } finally { stand.nochmal = false; }
  });
  return true;
}

export function useZuschlagMonatSchutz({ sd, setStammdaten, toast = null }) {
  const q = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() });
  const [runde, setRunde] = useState(0);   // après un refus, un champ libre reprend la valeur enregistrée
  const schreiben = (neu) => {
    const monate = q.isError || leseFehlerFuer(ABSCHLUSS_KEY) ? "fehler" : q.isSuccess ? geschlosseneMonate(q.data) : null;
    const r = regelnSchreiben({ alt: ((sd && sd.zuschlaege) || {}).regeln, neu, monate, schreiben: setStammdaten, sagen: (t) => toast && toast(t, "err") });
    if (r === ABGELEHNT) setRunde((n) => n + 1);
    return r;
  };
  return { schreiben, runde };
}
