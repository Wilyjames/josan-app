// ============================================================
//  24.12.2026 · T3, lot 3 (SMART-ZWILLING-TIEF-1224) — DER ZWILLING PROBT DIE WOCHE. PUR.
//  Après demain, les six jours suivants : avec demain, sept jours. Pour chaque jour, le MÊME appel que pour demain (probe.js →
//  SIMKERN `rechnen`) ; ici rien n'est recalculé autrement, on additionne. Par jour on ne garde que les comptes et les pannes
//  qui n'ont PAS de solution entière (« ohne », « teil ») : c'est ce qu'il faut voir d'avance. Le plan lui-même est toujours
//  rejoué au moment de la panne (planPruefen), jamais sorti d'ici.
// ============================================================
import { probeRechnen } from "./probe.js";
import { plusTage, istIsoTag } from "../v2/kern/zeit.js";

export const WOCHE_TAGE = 6;
/** Les jours joués : après-demain … demain + 6. */
export const wocheTage = (heute) => (istIsoTag(heute) ? Array.from({ length: WOCHE_TAGE }, (_, i) => plusTage(heute, i + 2)) : []);

const mz = (n, eins, viele) => (n === 1 ? eins : viele);
export function wocheSatz(zahl, von) {
  if (!von) return `In den ${WOCHE_TAGE} Tagen danach ist niemand eingeplant.`;
  const t = [];
  if (zahl.bereit) t.push(`${mz(zahl.bereit, "1 Ersatzplan", `${zahl.bereit} Ersatzpläne`)} bereit`);
  if (zahl.hand) t.push(`${mz(zahl.hand, "1 Ausfall", `${zahl.hand} Ausfälle`)} von Hand zu regeln`);
  const offen = zahl.teil + zahl.ohne;
  const kopf = t.length ? `In den ${WOCHE_TAGE} Tagen danach: ${t.join(", ")}.` : `In den ${WOCHE_TAGE} Tagen danach öffnet kein einzelner Ausfall eine Schicht.`;
  return offen ? `${kopf} Für ${mz(offen, "1 Ausfall", `${offen} Ausfälle`)} gibt es noch keine volle Lösung.` : kopf;
}

function tagKurz(p) {
  const von = p.geprueft.person + p.geprueft.fahrzeug + p.geprueft.haus;
  return { tag: p.tag, gelesen: p.gelesen, grund: p.grund, von, zahl: p.zahl, schwer: p.plaene.filter((x) => x.zustand === "ohne" || x.zustand === "teil"), nichtGelesen: p.nichtGelesen };
}
/** Un jour après l'autre (pour rendre la main entre deux). Rend { gelesen, heute, tage, zahl, von, nichtGelesen, satz }. */
export function* wocheLauf(EIN, { merk = null } = {}) {
  const heute = EIN && EIN.heute, tage = [];
  if (!istIsoTag(heute)) return { gelesen: false, grund: "Der heutige Tag fehlt.", heute: null, tage: [], satz: "" };
  for (const tag of wocheTage(heute)) { tage.push(tagKurz(probeRechnen(EIN, { tag, merk }))); yield { fertig: tage.length, von: WOCHE_TAGE }; }
  const da = tage.filter((t) => t.gelesen), zahl = { bereit: 0, hand: 0, teil: 0, ohne: 0, ruhig: 0 };
  for (const t of da) for (const k of Object.keys(zahl)) zahl[k] += t.zahl[k];
  const von = da.reduce((s, t) => s + t.von, 0);
  if (!da.length) return { gelesen: false, grund: tage[0] ? tage[0].grund : "", heute, tage, satz: "" };
  return { gelesen: true, grund: null, heute, tage, zahl, von, nichtGelesen: [...new Set(da.flatMap((t) => t.nichtGelesen))], satz: wocheSatz(zahl, von) };
}
export function wocheRechnen(EIN, opt = {}) { const l = wocheLauf(EIN, opt); for (;;) { const s = l.next(); if (s.done) return s.value; } }
