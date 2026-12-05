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
import { TUEV_STUFEN } from "./logic.js";
import { berlinTag, berlinTageDiff } from "../../lib/dates.js"; import { fsDatum } from "./glockeLot2.js";   // M12 lot 2 · D3 : JJ.MM.AAAA sous fuhrpark:glocke_lot2_1205 (AUS : la date brute d'hier)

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
  const erreicht = TUEV_STUFEN.filter((s) => tage <= s);
  return erreicht.length ? { stufe: erreicht[erreicht.length - 1], tage, abgelaufen: false } : null;
}

/** Les cloches que la règle émet MAINTENANT. `namen` : maId → nom (au mieux). */
export function fuehrerscheinMeldungen(fuehrerscheine, namen = {}, now = new Date()) {
  const out = [];
  for (const [maId, fs] of Object.entries(fuehrerscheine || {})) {
    const st = fuehrerscheinStufe(fs, now);
    if (!st) continue;
    const key = `${FS_PRAEFIX}${maId}:${fs.gueltigBis}:${st.abgelaufen ? "abgelaufen" : st.stufe}`;
    const wann = st.abgelaufen ? `ist ABGELAUFEN (${fsDatum(fs.gueltigBis)})` : `läuft ${STUFE_TEXT[st.stufe]} ab (${fsDatum(fs.gueltigBis)})`;   // D3 (audit M12 05.12, M3) : JJ.MM.AAAA sous la clé, comme le serveur (20261205100200)
    const prioritaet = st.abgelaufen || st.stufe <= 7 ? "kritisch" : st.stufe <= 30 ? "hoch" : "normal";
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
