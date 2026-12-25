// ============================================================
//  PROJEKTIERUNG · DER MATERIALBEDARF EINES SICHERUNGSPLANS, FÜR DIE STADT (FONCTIONS-1, 25.12.2026 ; Schalter zwilling:loest_alles_1224, AUS : der Index wie gestern). PUR.
//  Beim Ablegen schreibt repository.js den Bedarf klein in die Zeile des Dossiers (`bedarfKurz`) : Wer etwas über den Bedarf wissen will, lädt kein Dossier und rechnet keinen Plan.
//  `planBedarf` vergleicht ihn mit Wochenplan und Lager : dieselbe Rechnung wie der Reiter « Material » (bedarfLager.js), ab heute, ohne abgesagte Schichten.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { isoDay, dayDate } from "../../lib/dates.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { bedarfJeSchicht } from "./bedarf.js";
import { materialGesamt } from "./bedarfGesamt.js";
import { lagerAbgleich, lagerMeldung } from "./bedarfLager.js";
import { modellMitKorrekturen, planVon } from "./dossier.js";
import { schichtenZumPlan } from "./wochenplan.js";

const L = (l) => (Array.isArray(l) ? l : []), txt = (v) => String(v ?? "").trim(), MAX = 120;
export const planBedarfAn = () => { try { return schalterAn("zwilling:loest_alles_1224") === true; } catch { return false; } };
/** Der Bedarf eines Dossiers, klein : { p: [[Schlüssel, Art, Bezeichnung, Suchname, Einheit, Menge]], b: bleibt liegen, z: Zuordnung von Hand } ; null : nichts zu melden. Personen und Maße ohne Artikel stehen nicht darin. */
export function bedarfKurz(dossier, haus) {
  if (!dossier || (dossier.modell && dossier.modell.beispiel === true)) return null;
  const plan = planVon(dossier, { haus }), l = plan ? materialGesamt(plan, { optionen: dossier.optionen || {}, modell: modellMitKorrekturen(dossier.modell, dossier.korrekturen), haus }) : null; if (!l) return null;
  const p = l.positionen.filter((x) => x.mengeMitReserve > 0 && !x.person && !x.mass).slice(0, MAX).map((x) => [x.schluessel, x.art || "", x.bezeichnung, x.suchname || "", x.einheit, x.mengeMitReserve]); if (!p.length) return null;
  const z = l.einstellungen.zuordnung || {}; return { p, b: l.einstellungen.bleibtLiegen ?? null, ...(Object.keys(z).length ? { z } : {}) };
}
/**
 * Was dieser Sicherungsplan ab heute noch braucht.
 * @param eintrag eine Zeile des Index ({ id, nummer, geltung, bedarf })   @param lager { inventar, bewegungen, miete } | null : nicht gelesen
 * @returns null (kein Bedarf, keine kommende Schicht) | { schichten, abgleich, meldung, offen: [Bezeichnung], orte: [Baustelle] }
 */
export function planBedarf({ eintrag, weeks, lager, heute }) {
  const k = eintrag && eintrag.bedarf; if (!k || !L(k.p).length || !txt(eintrag.nummer)) return null;
  const schichten = schichtenZumPlan(L(weeks), { nummer: eintrag.nummer }).schichten.filter((s) => { const w = weeks[s.wi], b = w && L(w.blocks)[s.bi]; return b && isoDay(dayDate(w.monday, s.tag)) >= heute && !niemandVorOrt((L(b.days)[s.tag] || {}).status); }); if (!schichten.length) return null;
  const liste = { positionen: k.p.map(([schluessel, art, bezeichnung, suchname, einheit, mengeMitReserve]) => ({ schluessel, art, bezeichnung, suchname: suchname || undefined, einheit, mengeMitReserve })), einstellungen: { bleibtLiegen: k.b ?? null, zuordnung: k.z || {} }, schichten: bedarfJeSchicht(schichten, k.b ?? null) };
  const abgleich = lagerAbgleich(liste, lager, { weeks }), meldung = lagerMeldung(abgleich, liste, { weeks }), offen = new Map(); for (const z of meldung.zeilen) if (!offen.has(z.schluessel)) offen.set(z.schluessel, z.zeile.name);
  return { schichten, abgleich, meldung, offen: [...offen.values()], orte: [...new Set(schichten.map((s) => txt(L(L(weeks[s.wi].blocks)[s.bi].titles)[s.tag]) || txt(s.baustelle)).filter(Boolean))] };
}
/** Welche Zeilen noch keinen Bedarf tragen und im Wochenplan ab heute genannt sind (repository.js bedarfNachlesen). */
export function bedarfOffen(eintraege, { weeks, heute }) {
  if (!planBedarfAn()) return [];
  return L(eintraege).filter((e) => e && !("bedarf" in e) && !e.beispiel && txt(e.id) && txt(e.nummer) && schichtenZumPlan(L(weeks), { nummer: e.nummer }).schichten.some((s) => isoDay(dayDate(weeks[s.wi].monday, s.tag)) >= heute)).slice(0, 12);
}
