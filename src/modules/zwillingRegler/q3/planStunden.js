// ============================================================
//  Z1 · Q3 (13.12.2026) — R2 : « tous les sens écrivent, avec titulaire, Frist ET heures » (clé zwilling:q3_konzept_1213).
//  Constat du contre-audit : les heures de Statistik et de Notation n'étaient pas comptées (Statistik et Notation
//  posaient `stunden: 0`, un zéro qui n'a jamais été mesuré).
//   · Statistik : une décision porte un chantier et une Frist. Les heures en jeu = les heures PLANIFIÉES sur ce chantier
//     du jour jusqu'à la Frist (7 jours si elle est passée), lues dans le Wochenplan (mêmes lectures que la chaîne de
//     l'heure : plan:index + wochenLesen, semaines de la fenêtre seulement ; Schichten qui comptent, net du plan).
//     Plan non lu : pas d'heure (« nicht gemessen »), jamais 0.
//   · Notation : une note proposée ne se rattache à aucune heure du plan → le zéro est retiré, « nicht gemessen ».
//   · Material (article sous son minimum) : aucune heure n'était posée ; aucune Schicht ne s'y rattache → inchangé.
//  Aucune écriture ; aucun nom de personne (le chantier seul).
// ============================================================
import { useEffect, useState } from "react";
import { q3An } from "./schalter.js";
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { montagVon, montageZwischen, tagFuerMontag } from "../stundenKetteLaden.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js";

const txt = (v) => (v == null ? "" : String(v)).trim().toLowerCase();
const tagIso = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v || "")) ? String(v).slice(0, 10) : null);
const plusTage = (iso, n) => { const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const r1 = (x) => Math.round(x * 10) / 10;

/** La fenêtre d'une décision : [heute, Frist] ; Frist passée ou absente → [heute, heute + 7]. */
export function fensterBis(heute, frist) {
  const h = tagIso(heute), f = tagIso(frist);
  if (!h) return null;
  return { von: h, bis: f && f >= h ? f : plusTage(h, 7) };
}

/** Heures planifiées (Schichten qui comptent, net du plan) d'un chantier dans [von, bis]. `weeks` null → null. */
export function stundenAmOrt(weeks, baustelle, von, bis) {
  if (!Array.isArray(weeks) || !txt(baustelle) || !von || !bis) return null;
  let min = 0, n = 0;
  for (const w of weeks) {
    for (const e of weekEinsaetze(w)) {
      if (!e || txt(e.baustelle) !== txt(baustelle) || !geplanteSchicht(e)) continue;
      const d = dayDate(w.monday, e.tag); const iso = d ? isoDay(d) : "";
      if (!iso || iso < von || iso > bis) continue;
      min += Number(e.net) || 0; n += 1;
    }
  }
  return { stunden: r1(min / 60), schichten: n };
}

/**
 * Les constats Statistik (`statistikKonstate`), avec leurs heures — ou sans heure si le plan n'est pas lu. La décision
 * de chaque constat est retrouvée par son identifiant haché (`entscheidung:<kurzHash(id)>`, la règle du module).
 */
export function statistikMitStunden(konstate, entscheidungen, weeks, heute) {
  if (!Array.isArray(konstate)) return konstate;
  const je = new Map((Array.isArray(entscheidungen) ? entscheidungen : []).filter((e) => e && e.id).map((e) => [`entscheidung:${kurzHash(e.id)}`, e]));
  return konstate.map((k) => {
    const e = je.get(k && k.id);
    const f = e ? fensterBis(heute, e.frist) : null;
    const h = f ? stundenAmOrt(weeks, e.baustelle, f.von, f.bis) : null;
    const { stunden, ...daten } = (k && k.daten) || {};
    void stunden;
    return { ...k, daten: h ? { ...daten, stunden: h.stunden, schichten: h.schichten } : { ...daten, stundenStand: "nicht_gemessen" } };
  });
}

/** Notation : le zéro posé sans mesure est retiré. */
export function ohneFalscheNull(konstate) {
  if (!Array.isArray(konstate)) return konstate;
  return konstate.map((k) => { const { stunden, ...daten } = (k && k.daten) || {}; void stunden; return { ...k, daten: { ...daten, stundenStand: "nicht_gemessen" } }; });
}

// ---- la lecture du plan (AN seulement) ---------------------------------------------------------------------------
let CACHE = null;   // { schluessel, am, weeks }
const FRISCH_MS = 5 * 60 * 1000;
async function echtLesen(von, bis) {
  const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js");
  const idx = await planungRepository.listWeeks();
  if (!Array.isArray(idx)) return null;
  const gesucht = new Set(montageZwischen(montagVon(von), montagVon(bis)).map(tagFuerMontag).filter(Boolean));
  const treffer = idx.filter((t) => gesucht.has(t));
  if (!treffer.length) return [];
  return (await wochenLesen(treffer)).filter(Boolean);
}
let LESER = echtLesen;
/** Bancs : un lecteur sans réseau ; remet le cache à zéro. */
export function planLeserSetzen(fn) { LESER = typeof fn === "function" ? fn : echtLesen; CACHE = null; }
export async function planWochenLesen(von, bis, jetzt = Date.now()) {
  const k = `${von}|${bis}`;
  if (CACHE && CACHE.schluessel === k && jetzt - CACHE.am < FRISCH_MS) return CACHE.weeks;
  let weeks = null;
  try { weeks = await LESER(von, bis); } catch { weeks = null; }
  if (weeks) CACHE = { schluessel: k, am: jetzt, weeks };
  return weeks;
}

/** Crochet : les semaines de [von, bis] (AN seulement ; AUS ou non lu : null). */
export function usePlanWochen(von, bis) {
  const an = q3An();
  const [weeks, setWeeks] = useState(null);
  useEffect(() => {
    if (!an || !von || !bis) return undefined;
    let lebt = true;
    planWochenLesen(von, bis).then((w) => { if (lebt) setWeeks(w); });
    return () => { lebt = false; };
  }, [an, von, bis]);
  return an ? weeks : null;
}

/** L'hôte Statistik : le bâtisseur des constats — AN, avec les heures du plan ; AUS, celui d'hier tel quel. */
export function useStatistikBauen(statistikKonstate, heuteFn) {
  const h = heuteFn();
  const f = fensterBis(h, null);
  const weeks = usePlanWochen(f && f.von, f && f.bis);
  return q3An() ? (l) => statistikMitStunden(statistikKonstate(l, h), l, weeks, h) : (l) => statistikKonstate(l, h);
}
/** L'hôte Notation : AN, le zéro non mesuré est retiré ; AUS, le bâtisseur d'hier tel quel. */
export const notationBauen = (bauen) => (q3An() ? (x) => ohneFalscheNull(bauen(x)) : bauen);
