// ============================================================
//  Z1 · Q2 (13.12.2026) — concept ch. 6, Planung « Abwesenheit : prévision des absences des semaines à venir »
//  (clé zwilling:q2_konzept_1213). Pur.
//  Seulement ce que l'app sait déjà : les Anträge d'absence (`state:antraege`, lus par l'hôte pour la Bedarfsprognose)
//  et le plan. Pour chacune des 4 prochaines KW (lundi → vendredi) :
//   · sicher   : personnes et jours ouvrés d'absence ACCORDÉE (`abwesenheitInKraft` : Urlaub, abwesend, Krank déjà connu —
//                le motif n'est jamais rendu : une absence est une absence, aucune donnée de santé ne sort) ;
//   · moeglich : personnes et jours d'Urlaub DEMANDÉ, pas encore décidé (`abwesenheitUnentschieden`) ;
//   · schichten: les Schichten PLANIFIÉES qui tombent sur ces jours (accordés + demandés), donc à repourvoir.
//  Aucune maladie future n'est devinée : sans source, rien n'est prévu, et l'écran le dit.
// ============================================================
import { zahlOderStrich, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { abwesenheitInKraft } from "../../abwesenheit/regeln.js";
import { abwesenheitUnentschieden } from "../../abwesenheit/logic.js";
import { geplanteSchicht } from "../../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../../lib/weekEinsaetzeCache.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { kwVon } from "../etape6/vorausblick.js"; import { prognoseKlarAn, wochenTage, abwesenheitZaehlen } from "../../../lib/hotfixPrognoseKlar1216.js";   // FIX-CHIFFRES 16.12 G19

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return plusTage(iso, -((d.getUTCDay() + 6) % 7)); };
const TYPEN = new Set(["urlaub", "krank", "abwesend"]);
const wer = (a) => txt(a.mitarbeiterId || a.maId) || `n:${norm(a.name)}`;

/**
 * @param antraege  les Anträge (null = non lus)
 * @param weeks     les semaines du plan (null = non lues : les Schichten touchées sont alors « nicht gemessen »)
 * @param heute     jour ISO de Berlin
 * @returns { stand: "gemessen"|"nicht_gemessen", planGelesen, wochen: [{ kw, montag, sicher:{personen,tage}, moeglich:{personen,tage}, schichten }] }
 */
export function abwesenheitPrognose({ antraege = null, weeks = null, heute = "", wochen = 4 } = {}) {
  if (!Array.isArray(antraege) || !/^\d{4}-\d{2}-\d{2}$/.test(txt(heute))) return { stand: "nicht_gemessen", planGelesen: false, wochen: [] };
  const relevant = antraege.filter((a) => a && !a.deletedAt && TYPEN.has(txt(a.typ)) && txt(a.von) && (abwesenheitInKraft(a) || (txt(a.typ) === "urlaub" && abwesenheitUnentschieden(a.status))));
  // les Schichten planifiées, par jour : [{ id (maId|n:nom), iso }]
  const planGelesen = Array.isArray(weeks);
  const schichtenAm = new Map();
  for (const w of planGelesen ? weeks : []) {
    if (!w || !w.monday) continue;
    for (const e of weekEinsaetze(w)) {
      if (!geplanteSchicht(e) || txt(e.status) === "Storniert") continue;
      const d = dayDate(w.monday, e.tag); const iso = d ? isoDay(d) : "";
      if (!iso) continue;
      if (!schichtenAm.has(iso)) schichtenAm.set(iso, []);
      schichtenAm.get(iso).push({ id: txt(e.maId), name: norm(e.name) });
    }
  }
  const trifft = (a, s) => { const aid = txt(a.mitarbeiterId || a.maId); return aid ? aid === s.id : !!s.name && norm(a.name) === s.name; };
  const erster = montagVon(txt(heute));
  const aus = []; const klar = prognoseKlarAn();   // G19 (hotfix:prognose_klar_1216) : AN, la semaine en cours d'abord, lundi → dimanche, une fois par personne et par jour
  for (let k = klar ? 0 : 1; k <= (klar ? wochen - 1 : wochen); k += 1) {
    const montag = plusTage(erster, 7 * k);
    const tage = klar ? wochenTage(montag, txt(heute)) : [0, 1, 2, 3, 4].map((i) => plusTage(montag, i)); const treffer = [];
    const sicher = { p: new Set(), tage: 0 }, moeglich = { p: new Set(), tage: 0 };
    const getroffen = new Set();
    for (const a of relevant) {
      const von = txt(a.von).slice(0, 10), bis = txt(a.bis || a.von).slice(0, 10);
      const ziel = abwesenheitInKraft(a) ? sicher : moeglich;
      for (const iso of tage) {
        if (iso < von || iso > bis) continue;
        ziel.p.add(wer(a)); ziel.tage += 1; treffer.push({ wer: wer(a), iso, sicher: ziel === sicher });
        (schichtenAm.get(iso) || []).forEach((s, i) => { if (trifft(a, s)) getroffen.add(`${iso}#${i}`); });
      }
    }
    const z = klar ? abwesenheitZaehlen(treffer) : null; aus.push({ kw: kwVon(montag), montag, sicher: z ? z.sicher : { personen: sicher.p.size, tage: sicher.tage }, moeglich: z ? z.moeglich : { personen: moeglich.p.size, tage: moeglich.tage },
      schichten: planGelesen ? getroffen.size : null });
  }
  return { stand: "gemessen", planGelesen, wochen: aus };
}

/** Une tuile par KW, pour les deux cartes (classique et premium) : { kw, wert, fuss, ton }. */
export function abwesenheitKacheln(p) {
  if (!p || p.stand !== "gemessen") return [];
  return p.wochen.map((w) => {
    const teile = [!w.sicher.tage && nichtAllesGeladen(QUELLE.abwesend) ? "Abwesenheiten nicht gelesen" : `${w.sicher.tage} ${w.sicher.tage === 1 ? "Tag" : "Tage"}`];
    if (w.schichten != null && zahlOderStrich(w.schichten, QUELLE.plan) === w.schichten) teile.push(`${w.schichten} ${w.schichten === 1 ? "Schicht" : "Schichten"} betroffen`);
    if (w.moeglich.personen) teile.push(`+${w.moeglich.personen} beantragt`);
    return { kw: w.kw, montag: w.montag, wert: String(w.sicher.personen), fuss: teile.join(" · "),
      ton: w.schichten ? "gefahr" : w.moeglich.personen ? "warn" : !w.sicher.personen ? "ok" : undefined };   // des absents sans Schicht touchée : neutre (ni « bien » ni alerte)
  });
}
export const ABW_HINWEIS = "Nur bekannte Abwesenheiten: genehmigt oder beantragt. Krankheit wird nicht vorhergesagt.";
