// ============================================================
//  MA-3 · 25.12.2026 (COORD) — SEIN FEIERTAGSZUSCHLAG, NUR FÜR IHN SELBST.
//
//  Die App des Mitarbeiters bekommt weder seinen Grundlohn noch die Regel des Zuschlags (state:lohnsaetze ist für ihn zu).
//  Die Tür `mein_feiertagslohn_1225()` nimmt keinen Parameter und gibt dem verbundenen Konto SEINEN Satz, seine datierten
//  Konditionen, die Regel « Feiertag » und die Feiertage des Hauses ; nichts von einem Kollegen.
//  Gerechnet wird mit der Funktion der Lohnabrechnung (`lohnVoll`), keiner zweiten Regel. Ausgegeben wird nur der Zuschlag, nie der Satz.
//  `null` = nicht gelesen (Tür noch nicht gesetzt, Demo, kein Netz) ; `fehlt` = gelesen, aber für ihn steht kein Lohn da.
// ============================================================
import { DEMO, istGlobalDemo, istTeamModus } from "../../lib/storage.js"; import { geteiltLesen, geteiltVergessen, LESE_FRISCH_MS } from "../../data/leseGeteilt.js";
import { lohnVoll, geldLinie, lnZuschlagVersionen, zuschlagBasisAb, feiertageFuerJahr, ZUSCHLAG_DEF } from "../../lib/lohn.js";
import { isoDay } from "../../lib/dates.js"; import { sdAm, normKondition } from "./konditionen.js";

/** Die Antwort der Tür, oder null. */
export async function meinFeiertagslohn() {
  if (DEMO || istGlobalDemo() || !istTeamModus()) return null;
  const k = ["lohn", "mein-feiertagslohn"];
  try {
    const { supabase } = await import("../../supabase.js"); if (!supabase) return null;
    const d = await geteiltLesen(k, () => supabase.rpc("mein_feiertagslohn_1225").then((r) => { if (r && r.error) throw r.error; return r ? r.data : null; }), { frischMs: LESE_FRISCH_MS });
    if (!d || typeof d !== "object" || Array.isArray(d)) { geteiltVergessen(k); return null; }
    return d;
  } catch { return null; }
}

/** PUR. `tuer` : die Antwort der Tür ; `sd` : seine Stammdaten ; `einsaetze` : SEINE Schichten (mit `date`) ; `istFuer` : der Leser der Zeiten.
 *  → { fehlt } oder { zeilen: [{ iso, stunden, eur, proz, geplant, wartet, alt }] }, nur Tage mit Feiertag. */
export function feiertagszuschlagRechnen({ tuer, sd, maId, einsaetze, istFuer, heute, geleistet }) {
  if (!tuer || !tuer.lohn || typeof tuer.lohn !== "object") return { fehlt: true };
  const Z = tuer.zuschlaege && Array.isArray(tuer.zuschlaege.regeln) ? tuer.zuschlaege : ZUSCHLAG_DEF;
  const basis = { ...sd, loehne: { [maId]: tuer.lohn } }; basis.zuschlaege = { ...Z, regeln: lnZuschlagVersionen(Z.regeln, basis).filter((r) => r && r.typ === "feiertag") };
  const kond = (Array.isArray(tuer.konditionen) ? tuer.konditionen : []).map((k) => normKondition({ ...k, mitarbeiterId: maId })).filter(Boolean), ab = zuschlagBasisAb(basis), zeilen = [];
  for (const e of einsaetze) {
    const iso = isoDay(e.date), dann = !geleistet(e), L = lohnVoll(sdAm(basis, kond, iso), e, e.date, istFuer(e), dann ? { schaetzung: true } : null), l = L.zu.list, wartet = !dann && !!(L.wirk && L.wirk.pending);
    if (wartet) { if (feiertageFuerJahr(basis.zuschlaege.feiertage, +iso.slice(0, 4), basis).includes(iso)) zeilen.push({ iso, stunden: 0, eur: 0, proz: 0, geplant: false, wartet: true }); continue; }
    if (!l.length) { if (feiertageFuerJahr(basis.zuschlaege.feiertage, +iso.slice(0, 4), basis).includes(iso)) zeilen.push({ iso, stunden: 0, eur: 0, proz: 0, geplant: dann, wartet: false, ohne: true }); continue; }
    zeilen.push({ iso, stunden: l.reduce((s, z) => s + z.h, 0), eur: geldLinie(l.reduce((s, z) => s + geldLinie(z.eur), 0)), proz: l.length === 1 ? l[0].proz : 0, geplant: dann || iso > heute, wartet: false, alt: iso < ab });
  }
  return { zeilen: zeilen.sort((a, b) => a.iso.localeCompare(b.iso)) };
}
