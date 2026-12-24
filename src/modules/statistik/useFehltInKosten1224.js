// 24.12.2026 — ce qui manque aux coûts montrés, comme hook (règles : fehltInKosten1224.js, ligne : components/FehltInKosten.jsx).
import { useMemo } from "react";
import { leseFehlerFuer } from "../../lib/leseFehler.js"; import { namensSchluessel } from "../../lib/format.js"; import { ansichtenVon } from "../../lib/roles.js"; import { inPeriode } from "./logic.js"; import { kostenEintragenAn } from "./kostenEintragen1224.js";
import { queryClient } from "../../data/queryClient.js";
import { arbeitgeberSatz } from "./arbeitgeberAnteil1224.js";
import { fehltInKosten, kostenOhneDatum, geaendertNachAbschluss } from "./fehltInKosten1224.js";
import { mieteNichtGemessen, materialAusCache } from "./mieteNichtGemessen.js";
import { schaetzungFehlt } from "./quellenGelesen1224.js";

/** Les absences et le Büro ne comptent que là où l'app calcule elle-même le Lohn. */
const lohnQuellen = (selbst) => (!selbst ? [] : [["Abwesenheiten", ["state:antraege"]], ["Büro-Stunden", ["state:buero", "state:buerokonfig"]]].filter(([, k]) => leseFehlerFuer(k)).map(([w]) => w));

/** Dieselbe Regel wie firmenkosten.js#lohnOhneSatz, die nur zählt ; hier die Namen. Dort nichts geändert : die Datei steckt im Paket des Servers (lohnkosten-rechnen). Der Test hält beide gleich. */
export function namenOhneSatz(geld, { periode = "jahr", anker = new Date() } = {}) {
  const net = (geld && geld.netBy) || {}, rate = (geld && geld.rateBy) || {}, namen = new Set();
  for (const e of (geld && geld.all) || []) if (e && +net[e.id] > 0 && !(+rate[e.id] > 0) && inPeriode(e.date || e.datum, periode, anker)) namen.add(namensSchluessel(e.name));
  return namen;
}
/** Les personnes derrière « 3 Personen ohne Satz » : seulement chez qui a « Stundenlöhne » au menu, et si l'app connaît les taux elle-même. Un nom hors du personnel : la liste se tait, le nombre reste. */
export function personenOhneSatz({ geld, sd, drole, periode, anker, an = kostenEintragenAn() }) {
  try { if (!an || !drole || !(ansichtenVon(drole) || []).includes("loehne")) return null; } catch { return null; }
  const namen = namenOhneSatz(geld, { periode, anker }), je = new Map(((sd && sd.mitarbeiter) || []).filter((m) => m && m.name).map((m) => [namensSchluessel(m.name), m]));
  const l = [...namen].map((k) => je.get(k)).filter(Boolean).map((m) => ({ id: m.id, name: m.name })); return l.length === namen.size ? l.sort((a, b) => a.name.localeCompare(b.name, "de")) : null;
}

/** → { liste, satz, ohneDatum, geaendert } pour <FehltInKosten fehlt={…} />. `rentab` : useRentabilitaet ; `st` : useStatistik. */
export function useFehltInKosten({ rentab, st, data, fuelwk, periode, anker, drole }) {
  const { geld, ausAgregat, agregatTs, lohnDatenFehlen, ohneSatz } = rentab || {};
  const ungelesen = lohnQuellen(!lohnDatenFehlen).join("|"), miete = mieteNichtGemessen(drole, materialAusCache(queryClient)), schaetzung = schaetzungFehlt(fuelwk);
  return useMemo(() => ({ satz: arbeitgeberSatz(data && data.stammdaten, anker), ohneDatum: kostenOhneDatum(st), geaendert: geaendertNachAbschluss(st, periode, anker), liste: fehltInKosten({ st, geld, fuelwk, weeks: data && data.weeks, sd: data && data.stammdaten, periode, anker, agregatTs: ausAgregat ? agregatTs : null, lohnFehlt: !!lohnDatenFehlen && !ausAgregat,
    ohneSatz, personen: ohneSatz && !lohnDatenFehlen ? personenOhneSatz({ geld, sd: data && data.stammdaten, drole, periode, anker }) : null, mieteOhnePreis: miete, quellenUngelesen: ungelesen ? ungelesen.split("|") : [], schaetzungFehlt: schaetzung }) }),
  [st, geld, fuelwk, data, periode, anker, ausAgregat, agregatTs, lohnDatenFehlen, ohneSatz, miete, ungelesen, schaetzung, drole]);
}
