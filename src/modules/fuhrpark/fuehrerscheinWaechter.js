// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-K6) — LE PERMIS QUI EXPIRE SONNE,
//  COMME LE TÜV. Mesuré : l'échéance du permis ne vivait que dans la
//  Vorschau/Lage (`lib/smart/katalog.js`) ; la Zuordnung ne se fermait
//  qu'APRÈS l'expiration, sans qu'une cloche l'ait annoncée. Même échelier que
//  le TÜV (60/30/7, `TUEV_STUFEN`), au Fuhrpark-Manager et au Mitarbeiter.
//  Une seule cloche par permis : l'étage le plus PROFOND atteint (un permis à
//  5 jours ne sonne pas trois fois — cf. 09-M1 pour le TÜV). Un permis périmé
//  reste une seule relance, critique.
// ============================================================
import { TUEV_STUFEN } from "./logic.js"; import { warnTage } from "../../lib/warnFristen1225.js";
import { berlinTag, berlinTageDiff } from "../../lib/dates.js"; import { fsDatum } from "./glockeLot2.js";   // M12 lot 2 · D3 : JJ.MM.AAAA sous fuhrpark:glocke_lot2_1205 (AUS : la date brute d'hier)
import { seuilsVon, labelNach, prioNach, text60Nach, FS_SIGNAL } from "./reglerSeuils.js";   // M40-T6AB (04.12) lot T6a-bis : les seuils réglés (clé zwilling:signal_regler_1204 AN ; AUS : hier)

export const FS_PRAEFIX = "fz-fs:";
const STUFE_TEXT = { 60: "in weniger als 2 Monaten", 30: "in weniger als 1 Monat", 7: "in weniger als 1 Woche" };

/** L'étage atteint par un permis, ou null : { stufe, tage, abgelaufen }. */
export function fuehrerscheinStufe(fs, now = new Date()) {
  if (!fs || !fs.gueltigBis) return null;
  const a = berlinTag(now), b = berlinTag(fs.gueltigBis);
  if (!a || !b) return null;
  const tage = berlinTageDiff(a, b);
  if (tage == null || Number.isNaN(tage)) return null;
  if (tage < 0) return { stufe: TUEV_STUFEN[TUEV_STUFEN.length - 1], tage, abgelaufen: true };
  const se = seuilsVon(FS_SIGNAL); if (se) { const stufe = labelNach(tage, se.tage); return stufe == null ? null : { stufe, tage, abgelaufen: false }; }   // lot T6a-bis : les seuils réglés (la règle de _fz_fs_soll / _fz_fs60_soll) (hier : 60 / 30 / 7)
  const w = warnTage("fuehrerschein"), erreicht = TUEV_STUFEN.filter((_, i) => tage <= w[i]);
  return erreicht.length ? { stufe: erreicht[erreicht.length - 1], tage, abgelaufen: false } : null;
}

/** Les cloches que la règle émet MAINTENANT. `namen` : maId → nom (au mieux). */
export function fuehrerscheinMeldungen(fuehrerscheine, namen = {}, now = new Date()) {
  const out = [];
  for (const [maId, fs] of Object.entries(fuehrerscheine || {})) {
    const st = fuehrerscheinStufe(fs, now);
    if (!st) continue;
    const key = `${FS_PRAEFIX}${maId}:${fs.gueltigBis}:${st.abgelaufen ? "abgelaufen" : st.stufe}`;
    const wann = st.abgelaufen ? `ist ABGELAUFEN (${fsDatum(fs.gueltigBis)})` : `läuft ${(st.stufe === 60 && text60Nach(FS_SIGNAL)) || STUFE_TEXT[st.stufe]} ab (${fsDatum(fs.gueltigBis)})`;   // lot T6a-bis (décision M10 62) : le texte du palier 1 suit le 1er seuil réglé (hier : STUFE_TEXT) ; M9 int7 : + D3 du lot 2 de M12 (prod), fsDatum sous fuhrpark:glocke_lot2_1205
    const prioritaet = (!st.abgelaufen && st.tage > 0 && prioNach(FS_SIGNAL, st.stufe)) || (st.abgelaufen || st.stufe <= 7 ? "kritisch" : st.stufe <= 30 ? "hoch" : "normal");   // lot T6a-bis : priorité réglée (J et abgelaufen restent kritisch) (hier : la seule ligne de droite)
    const titel = st.abgelaufen ? "Führerschein ist ABGELAUFEN" : "Führerschein läuft ab";
    const name = namen[maId] || "Mitarbeiter";
    out.push({ id: `${key}:dispo:fuhrpark`, an: "dispo:fuhrpark", typ: "fz_fuehrerschein", prioritaet, titel,
      text: `${name} — Führerschein ${wann}.`, ziel: { view: "fzfuehrerschein" } });
    out.push({ id: `${key}:ma:${maId}`, an: "ma:" + maId, typ: "fz_fuehrerschein", prioritaet, titel,
      text: `Dein Führerschein ${wann}. Bitte den neuen beim Fuhrpark vorlegen.`, ziel: { tab: "profil" } });
  }
  return out;
}

/** Les noms que le parc connaît déjà (Zuordnungen, Anfragen, Protokolle). */
export function namenAusFuhrpark(fp) {
  const m = {};
  for (const l of [fp && fp.zuordnungen, fp && fp.fahrzeugAnfragen, fp && fp.protokolle])
    for (const x of l || []) {
      const id = x && (x.mitarbeiterId || x.maId), n = x && (x.mitarbeiterName || x.maName);
      if (id && n && !m[id]) m[id] = n;
    }
  return m;
}
