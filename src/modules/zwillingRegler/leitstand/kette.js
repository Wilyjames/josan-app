// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LA CHAÎNE COMPLÈTE (clé zwilling:leitstand_voll_1213 ; concept ch. 3, 4, 12).
//
//  PUR (ni React, ni réseau, ni horloge implicite). À côté de stundenKette.js (étape 3, en prod), sans le modifier :
//   · MAILLON 1 « Beauftragt » part de l'enveloppe commandée quand elle existe : le Soll LV des groupes de positions
//     (projekte/sollLvGruppen1212.js), sinon les Soll par fonction saisis au projet ; la part de la semaine = jours ouvrés
//     de la semaine dans le Zeitraum du projet (Tracker / zeitraum) — marquée « geschätzt ». Sans enveloppe ou sans
//     Zeitraum : le plan, comme hier.
//   · MAILLON 6 « Freigegeben » : le STATUT de Freigabe de l'Ist-Zeit de la Schicht (state:ist, marque `st` = « ok ») — le
//     statut seul ; aucune heure, aucun montant, aucun taux de paie n'est lu. Les heures comptées sont celles du PLAN.
//   · MAILLON 7 « Bilanz » : les heures des positions en heures du LV appelées par les LN de la semaine (Abrufe du
//     Tracker, la même source que lvAlarmeTracker) — les quantités seules, jamais un prix.
//   · Chaque Schicht est rangée dans son PROJET (gehoertZuProjekt : PNR, A-Nr, Baustelle rattachée), sinon son chantier.
//   · Chaque Schicht garde le maillon où elle se perd : le clic sur un maillon montre les pertes par chantier, par profil,
//     par règle (le fait de la file qui touche la Schicht).
//   · Le Soll : historique hebdomadaire (zwilling_kette_woche) → Historie, valeur atteignable, proposition de resserrer un
//     Soll tenu 4 semaines, signal « nie erreicht » ; le Soll des profils descend du Soll général.
// ============================================================
import { messungAn } from "../messung/schalter.js";   // MESURE · ligne 53
import { ketteSchaetzen, istSchaetzung } from "../messung/schaetzung.js"; import { wirkungDatumAn, wocheMerken } from "../q6/wirkungDatum.js"; import { q6KorrelationAn, montagKanonisch } from "../q6/q6Korrelation.js";
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { sollLvGruppen } from "../../projekte/sollLvGruppen1212.js";
import { trackerParameter } from "../../projekte/trackerEinstellungen.js";
import { gehoertZuProjekt } from "../../projekte/logic.js";
import { GLIEDER, BEDINGUNGEN, STARTWERTE, ketteSumme, sollAbleiten, historienSoll, sollJeGlied } from "../stundenKette.js";
import { schichtWeg, freigabeStufe } from "../kettePremium/wahrheit.js";
import { bedingungSollKarte, eineSeiteSollAn } from "../eineSeite/sollZieleRein.js";   // HF1 ligne 13
import { q1KonzeptAn, gesamtAbgeleitet, verlustBudget } from "../q1Konzept/q1Konzept.js";   // Q1 (zwilling:q1_konzept_1213) : rangs 2-4 du Soll, budgets des profils ; AUS : rien

const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v)).trim();
// Revue d'intégration 13.12 : null ou "" = « nicht gemessen », jamais 0 (Number("") vaut 0 — l'historique d'un maillon non
// mesuré devenait « 0 % » dans le Regler, et « Durchgeführt » le pire maillon).
const num = (v) => { if (v == null || (typeof v === "string" && !v.trim())) return null; const n = typeof v === "number" ? v : Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const LN_BELEGT = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "").slice(0, 10));
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const werktag = (iso) => { const w = new Date(`${iso}T12:00:00Z`).getUTCDay(); return w >= 1 && w <= 5; };

/** Les projets actifs (ni supprimés, ni archivés). */
export { aktiveProjekte, bilanzStunden } from "./lvAbrufe.js";   // MESURE · ligne 32 : sortis (aucun cycle d'import)
import { aktiveProjekte, bilanzStunden } from "./lvAbrufe.js"; import { fensterSollAn, fensterTage, sollImFenster } from "../../../lib/hotfixFensterSoll1216.js"; import { bedingungVorlauf } from "./fristenWirken.js";   // FIX-CHIFFRES 16.12 G9

// ------------------------------------------------------------
//  ① LE SOLL DU PROJET : l'enveloppe commandée, sinon rien (l'appelant garde le plan).
// ------------------------------------------------------------
/** → { stunden, quelle: "lv" | "projekt" } | null. */
export function projektSoll(projekt) {
  if (!projekt) return null;
  let lv;
  try { lv = sollLvGruppen(projekt); } catch { lv = null; }
  if (lv && Number(lv.sollGesamt) > 0) return { stunden: R1(Number(lv.sollGesamt)), quelle: "lv" };
  const s = projekt.sollStunden && typeof projekt.sollStunden === "object" ? Object.values(projekt.sollStunden).map(num).filter((x) => x != null && x > 0) : [];
  if (s.length) return { stunden: R1(s.reduce((a, b) => a + b, 0)), quelle: "projekt" };
  return null;
}

/** La part d'une semaine (lundi ISO) dans le Zeitraum du projet, en jours ouvrés. null : Zeitraum inconnu. */
export function wochenAnteil(projekt, montag) {
  let par;
  try { par = trackerParameter(projekt) || {}; } catch { par = {}; }
  const von = txt(par.beginn).slice(0, 10), bis = txt(par.ende).slice(0, 10);
  if (!isoOk(von) || !isoOk(bis) || bis < von || !isoOk(montag)) return null;
  let alle = 0;
  for (let d = von, i = 0; d <= bis && i < 3700; d = plusTage(d, 1), i += 1) if (werktag(d)) alle += 1;
  if (!alle) return null;
  let woche = 0;
  for (let i = 0; i < 5; i += 1) { const d = plusTage(montag, i); if (d >= von && d <= bis) woche += 1; }
  return woche / alle;
}


// ------------------------------------------------------------
//  ② LA MESURE COMPLÈTE D'UNE SEMAINE (et la Schicht qui se perd).
// ------------------------------------------------------------
const sidVon = (week, e) => {
  const b = week && Array.isArray(week.blocks) ? week.blocks[e.block] : null;
  const d = b && b.days ? b.days[e.tag] : null;
  return d && d.sid ? String(d.sid) : null;
};

/**
 * @param week      une semaine du plan
 * @param opt       { lnState, istState, projekte, bis, stand, vorschau }
 *   vorschau : la semaine à venir — seuls les maillons 1 à 3 ont un sens (rien n'est encore dû) ; tous les jours comptent.
 * @returns { jeProjekt: { [projekt]: messung }, einsaetze: [{ e, sid, iso, stunden, projekt, baustelle, geplant, bis }] }
 *   `bis` : le dernier maillon atteint par la Schicht (1..7) parmi les maillons mesurés.
 */
/*
 * Revue d'intégration 13.12 (clé fix:stundenkette_wahrheit_1213) : `wahr` = { durch, ist, anwesen } lus EXPLICITEMENT
 * (leitstand/laden.js, null = pas lu). Avec lui, les maillons 4, 5 et 6 suivent le chemin de chaque Schicht (schichtWeg) :
 * une Schicht pas encore jugée est « offen » — elle n'est ni perdue ni livrée ; seule une perte constatée est un Verlust.
 * Un maillon sans aucune heure jugée n'est pas mesuré (« nicht gemessen »), jamais « 0 h ohne Verlust ». Sans `wahr` : hier.
 */
export function wocheMessenVoll(week, { lnState = null, istState = null, projekte = [], bis = null, stand = null, vorschau = false, wahr = null } = {}) {
  const jeProjekt = {};
  const einsaetze = [];
  if (!week || !Array.isArray(week.blocks)) return { jeProjekt, einsaetze };
  const lnGelesen = !vorschau && !!(lnState && typeof lnState === "object");
  const istGelesen = !vorschau && !!(istState && typeof istState === "object");
  const proj = aktiveProjekte(projekte);
  let durchGelesen = false;
  const wq = !vorschau && wahr && typeof wahr === "object" ? { durch: wahr.durch || null, ist: wahr.ist || null, anwesen: wahr.anwesen || null, ln: lnGelesen ? lnState : null } : null;
  let abgeschlossen = 0;   // ligne 31 : heures freigegeben d'un mois clos (sous `wahr`, clôture lue)
  const beurteilt = { 4: 0, 5: 0, 6: 0 };   // heures jugées (ja ou nein) par maillon — sous `wahr`
  const alle = weekEinsaetze(week);
  for (const e of alle) if (e && (e.durchgefuehrt === true || e.konstatOffen === true)) durchGelesen = true;
  const montag = (() => { const d = dayDate(week.monday, 0); return d ? isoDay(d) : null; })();
  for (const e of alle) {
    const d = dayDate(week.monday, e.tag);
    const iso = d ? isoDay(d) : null;
    if (!iso || (!vorschau && bis && iso > bis)) continue;
    const stunden = (Number(e.net) || 0) / 60;
    if (stunden <= 0 || istKeinName(e.name)) continue;
    const p = proj.find((x) => { try { return gehoertZuProjekt(x, e); } catch { return false; } }) || null;
    const schluessel = p ? txt(p.titel) || txt(p.id) : (txt(e.baustelle) || "—");
    const geplant = geplanteSchicht(e);
    const bestaetigt = geplant && !e.unbestaetigt;
    const durch = bestaetigt && e.durchgefuehrt === true;
    let nachgewiesen = false;
    if (bestaetigt && lnGelesen) {
      const rec = lnState[`${e.weekTag}|${e.block}|${e.tag}`];
      const st = rec && typeof rec === "object" ? txt(rec.st) : "";
      nachgewiesen = e.ln === true || LN_BELEGT.has(st);
    }
    let freigegeben = false;
    if (istGelesen) {
      const r = istState[e.id];
      const marke = r && typeof r === "object" ? txt(r.st != null ? r.st : r.abgleich) : "";
      freigegeben = marke === "ok";   // le statut seul
    }
    const m = (jeProjekt[schluessel] ||= { glieder: {}, projektId: p ? p.id : null, montag });
    const add = (nr, h, quelle, extra = {}) => { const g = (m.glieder[nr] ||= { stunden: 0, offen: 0, quelle, stand, ...extra }); g.stunden += h; };
    add(1, stunden, "Wochenplan (alle Schichten, auch Ausfälle)");
    // ligne 44 (HF1) : sous `wahr`, les maillons 2 et 3 suivent LE chemin de la Kette der Stunde (schichtWeg) — une Schicht
    //   constatée « nicht durchgeführt » était planifiée : sa perte appartient au maillon 4, pas au maillon 2. Une seule unité.
    const w = wq ? schichtWeg(e, week.tag || e.weekTag, wq) : null;
    add(2, (w ? w[2] === "ja" : geplant) ? stunden : 0, "Wochenplan");
    add(3, (w ? w[3] === "ja" : bestaetigt) ? stunden : 0, "Bestätigungen");
    if (wq) {
      const w6 = freigabeStufe(w[5], istGelesen ? istState[e.id] : null);   // ligne 31 : la règle commune avec la Kette der Stunde
      if (w6 === "ja" && wahr.abschluss && typeof wahr.abschluss === "object" && wahr.abschluss[iso.slice(0, 7)] === "geschlossen") abgeschlossen += stunden;
      const zaehle = (nr, s, quelle) => {
        add(nr, s === "ja" || s === "offen" ? stunden : 0, quelle);
        if (s === "offen") m.glieder[nr].offen += stunden;
        if (s === "ja" || s === "nein") beurteilt[nr] += stunden;
      };
      zaehle(4, w[4], "Durchführung, Ist-Zeiten, Anwesenheit, LN");
      if (lnGelesen) zaehle(5, w[5], "Leistungsnachweise");
      if (istGelesen) zaehle(6, w6, `Zeitbefund (Status der Freigabe)${wahr.abschluss && typeof wahr.abschluss === "object" ? " · Monatsabschluss" : ""}`);
      einsaetze.push({ e, sid: sidVon(week, e), iso, stunden, projekt: schluessel, baustelle: txt(e.baustelle) || "—", geplant,
        stufen: { 2: w[2] === "ja", 3: w[3] === "ja", 4: w[4] != null && w[4] !== "nein", 5: w[5] != null && w[5] !== "nein", 6: w6 != null } });
      continue;
    }
    if (!vorschau) {
      add(4, durch ? stunden : 0, "Durchführung");
      if (lnGelesen) add(5, nachgewiesen ? stunden : 0, "Leistungsnachweise");
      if (istGelesen) add(6, freigegeben && bestaetigt ? stunden : 0, "Zeitbefund (Status der Freigabe)");
    }
    einsaetze.push({ e, sid: sidVon(week, e), iso, stunden, projekt: schluessel, baustelle: txt(e.baustelle) || "—", geplant,
      stufen: { 2: geplant, 3: bestaetigt, 4: durch, 5: nachgewiesen, 6: freigegeben && bestaetigt } });
  }
  if (wq) {
    for (const nr of [4, 5, 6]) if (!(beurteilt[nr] > 0)) for (const m of Object.values(jeProjekt)) delete m.glieder[nr];
  } else if (!durchGelesen || vorschau) for (const m of Object.values(jeProjekt)) delete m.glieder[4];
  // Maillon 1 depuis l'enveloppe commandée ; maillon 7 depuis les Abrufe du LV.
  for (const [k, m] of Object.entries(jeProjekt)) {
    const p = m.projektId != null ? proj.find((x) => x.id === m.projektId) : null;
    if (!p || !montag) continue;
    const soll = projektSoll(p);
    const anteil = soll ? wochenAnteil(p, montag) : null;
    // MESURE · 44-bis (demande de la propriétaire, 13.12 ; clé zwilling:messung_alles_1213) : « Beauftragt » = les heures
    // PLANIFIÉES (plan des Einsätze) pour tous les chantiers — l'enveloppe du contrat n'existe que pour les projets du
    // Projektmanager ; elle n'écrase plus le plan et reste lisible à côté (`huelle`). AUS : l'enveloppe, comme hier.
    if (soll && anteil != null && messungAn() && m.glieder[1]) m.glieder[1].huelle = { stunden: R1(soll.stunden * anteil), quelle: soll.quelle === "lv" ? "LV-Hülle, anteilig je Woche" : "Soll je Funktion (Projekt), anteilig je Woche" };
    else if (soll && anteil != null) m.glieder[1] = { stunden: R1(soll.stunden * anteil), quelle: soll.quelle === "lv" ? "LV-Hülle, anteilig je Woche" : "Soll je Funktion (Projekt), anteilig je Woche", stand, geschaetzt: true, vertrag: true };
    if (!vorschau) {
      const b = bilanzStunden(p, montag, bis && bis < plusTage(montag, 6) ? bis : plusTage(montag, 6));
      if (b != null && wq && messungAn()) {
        // MESURE · ligne 32 (clé zwilling:messung_alles_1213), dans le Leitstand comme dans la Kette der Stunde : les heures
        // appelées, bornées par les heures nachgewiesen (ja) du projet ; le reste des heures encore en route est « offen »
        // (un Abruf peut encore venir) — jamais une perte inventée au maillon 7.
        const vor = [6, 5, 4, 3].map((nr) => m.glieder[nr]).find(Boolean);
        const unterwegs = vor ? vor.stunden : 0;
        const g5 = m.glieder[5];
        const ja = Math.min(b, g5 ? Math.max(0, g5.stunden - (g5.offen || 0)) : 0, unterwegs);
        m.glieder[7] = { stunden: unterwegs, offen: Math.max(0, unterwegs - ja), quelle: "LV-Tracker (Abrufe der LN, nur Mengen)", stand };
      } else if (b != null) m.glieder[7] = { stunden: b, quelle: "LV-Tracker (Abrufe der LN, nur Mengen)", stand };
    }
    void k;
  }
  if (wq && messungAn() && !vorschau && Object.values(jeProjekt).some((m) => m.glieder[7])) {   // MESURE · ligne 32 : un chantier sans LV en heures reste « offen » au maillon 7
    for (const m of Object.values(jeProjekt)) if (!m.glieder[7]) { const vor = [6, 5, 4, 3].map((nr) => m.glieder[nr]).find(Boolean); const u = vor ? vor.stunden : 0; m.glieder[7] = { stunden: u, offen: u, quelle: "LV-Tracker (Abrufe der LN, nur Mengen)", stand }; }
  }
  return { jeProjekt, einsaetze, ...(wq && wahr.abschluss && typeof wahr.abschluss === "object" && istGelesen ? { abgeschlossen } : {}) };
}

/** Plusieurs semaines : additionnées par projet. */
export function wochenMessenVoll(weeks = [], opt = {}) {
  const jeProjekt = {};
  const einsaetze = [];
  let abgeschlossen = null;   // ligne 31
  for (const w of weeks || []) {
    const m = wocheMessenVoll(w, opt);
    einsaetze.push(...m.einsaetze);
    if (m.abgeschlossen != null) abgeschlossen = (abgeschlossen || 0) + m.abgeschlossen;
    for (const [k, v] of Object.entries(m.jeProjekt)) {
      const z = (jeProjekt[k] ||= { glieder: {}, projektId: v.projektId });
      for (const [nr, g] of Object.entries(v.glieder)) {
        const t = (z.glieder[nr] ||= { ...g, stunden: 0, offen: 0 });
        t.stunden += g.stunden;
        t.offen = (t.offen || 0) + (g.offen || 0);
        t.geschaetzt = t.geschaetzt || g.geschaetzt === true;
      }
    }
  }
  return { jeProjekt, einsaetze, ...(abgeschlossen != null ? { abgeschlossen } : {}) };
}

// ------------------------------------------------------------
//  ③ LE CLIC SUR UN MAILLON : pertes par chantier (ketteSumme), par profil, par règle.
// ------------------------------------------------------------
const PROFIL_DER_REGEL = (() => {
  const m = {};
  for (const b of BEDINGUNGEN) for (const r of b.regeln) m[r] = b.profil;
  return m;
})();
/** Les faits de la file qui touchent une Schicht (sid, ou chantier + jour [+ personne]). */
function faelleDerSchicht(x, faelle) {
  return (faelle || []).filter((f) => f && ((f.sid && x.sid && String(f.sid) === x.sid)
    || (!f.sid && f.baustelle && f.tag && txt(f.baustelle) === x.baustelle && String(f.tag).slice(0, 10) === x.iso && (!f.person || txt(f.person) === txt(x.e.name)))));
}
/**
 * Les Schichten perdues AU maillon nr (elles ont passé nr−1, pas nr), rangées par profil et par règle.
 * @returns { stunden, jeProfil:[{profil, stunden}], jeRegel:[{regel, text, stunden}] } | null (maillon non mesuré par Schicht)
 */
export function verlusteJeGlied(nr, einsaetze = [], faelle = [], gemessen = new Set()) {
  if (nr < 2 || nr > 6 || !gemessen.has(nr)) return null;
  const vorher = [...gemessen].filter((n) => n >= 2 && n < nr).sort((a, b) => b - a)[0] || null;
  const halter = GLIEDER[nr - 1].profil;
  const jeProfil = new Map(), jeRegel = new Map();
  let stunden = 0;
  for (const x of einsaetze) {
    const passiert = vorher == null ? true : x.stufen[vorher] === true;
    if (!passiert || x.stufen[nr] === true) continue;
    stunden += x.stunden;
    const f = faelleDerSchicht(x, faelle);
    if (!f.length) {
      jeProfil.set(halter, (jeProfil.get(halter) || 0) + x.stunden);
      const k = "ohne_fall"; const r = jeRegel.get(k) || { regel: k, text: "Kein Fall in der Liste", stunden: 0 }; r.stunden += x.stunden; jeRegel.set(k, r);
      continue;
    }
    const teil = x.stunden / f.length;   // une heure partagée entre ses causes : jamais comptée deux fois
    for (const fa of f) {
      const pr = txt(fa.verantwortlich) || PROFIL_DER_REGEL[fa.regel] || halter;
      jeProfil.set(pr, (jeProfil.get(pr) || 0) + teil);
      const r = jeRegel.get(fa.regel) || { regel: fa.regel, text: txt(fa.text) || fa.regel, stunden: 0 }; r.stunden += teil; jeRegel.set(fa.regel, r);
    }
  }
  const sortiert = (m) => [...m].map(([k, v]) => (typeof v === "number" ? { profil: k, stunden: R1(v) } : { ...v, stunden: R1(v.stunden) }))
    .filter((v) => v.stunden > 0).sort((a, b) => b.stunden - a.stunden);
  return { stunden: R1(stunden), jeProfil: sortiert(jeProfil), jeRegel: sortiert(jeRegel) };
}

/**
 * Sous fix:stundenkette_wahrheit_1213 : les heures encore « offen » de chaque maillon mesuré (Σ des projets, bornée à ce
 * qui passe le maillon) — g.offen ; g.ist = ce qui est prouvé (wirksam − offen). Sans heure offen : rien n'est ajouté.
 */
function offenAnhaengen(kette, jeProjekt) {
  for (const g of kette.glieder) {
    if (!g.gemessen) continue;
    const o = Object.values(jeProjekt).reduce((s, p) => s + ((p.glieder[g.nr] && p.glieder[g.nr].offen) || 0), 0);
    if (!(o > 0)) continue;
    g.offen = R1(Math.min(o, g.wirksam || 0));
    g.ist = R1((g.wirksam || 0) - g.offen);
  }
}
/** Le texte d'un maillon mesuré sous la chaîne : la valeur prouvée et le pied (Verlust, offen) — partagé par les deux vues. */
export function gliedAnzeige(g, fmt) {
  if (!g || !g.gemessen) return null;
  const offen = g.offen > 0 ? g.offen : 0;
  const wert = offen ? g.ist : g.wirksam;
  if (g.nr === 1) return { wert, fuss: null, ton: null };
  const teile = [];
  if (g.verlust) teile.push(`− ${fmt(g.verlust)}`);
  else teile.push(offen ? "kein Verlust" : "ohne Verlust");
  if (offen) teile.push(`${fmt(offen)} offen`);
  return { wert, fuss: teile.join(" · "), ton: g.verlust ? "gefahr" : offen ? "warn" : "ok" };
}

/** Toute la chaîne d'une ou plusieurs semaines. */
export function ketteVoll(weeks, opt = {}) {
  const m = wochenMessenVoll(weeks, opt);
  // MESURE · ligne 53 (zwilling:messung_alles_1213) : `opt.historie` (lignes zwilling_kette_woche) → les maillons 4-6
  // manquants reçoivent l'estimation de l'observateur, marquée ; jamais en aperçu, jamais comptée « gemessen ».
  const schaetzen = !!(opt.historie && !opt.vorschau && messungAn());
  const jeProjekt = schaetzen ? ketteSchaetzen(m.jeProjekt, opt.historie.zeilen || []) : m.jeProjekt;
  const kette = ketteSumme(jeProjekt);
  offenAnhaengen(kette, jeProjekt);
  const g6 = kette.glieder.find((g) => g.nr === 6);   // ligne 31 : les heures freigegeben d'un mois clos, comme la Kette der Stunde
  if (g6 && m.abgeschlossen != null && g6.gemessen) g6.abgeschlossen = R1(m.abgeschlossen);
  return { kette, einsaetze: m.einsaetze, gemessen: new Set(kette.glieder.filter((g) => g.gemessen && !(schaetzen && istSchaetzung(g))).map((g) => g.nr)) };
}

// ------------------------------------------------------------
//  ④ LE SOLL DÉDUIT : historique, atteignable, resserrer, « nie erreicht ».
// ------------------------------------------------------------
/** Les parts hebdomadaires (maillon / maillon 1) depuis les lignes zwilling_kette_woche : { [nr]: [part…] } (anciennes d'abord). */
export function anteileAusHistorie(zeilen = []) {
  const jeWoche = new Map(); const q6v2 = q6KorrelationAn();   // K-Q6 1219 : sous la clé, une semaine = sa semaine ISO avec l'année
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !isoOk(z.montag)) continue; const mo = q6v2 ? montagKanonisch(z.montag) : z.montag;
    const w = jeWoche.get(mo) || {};
    w[Number(z.glied)] = num(z.stunden);
    jeWoche.set(mo, w);
  }
  const out = {}; const datum = q6v2 || wirkungDatumAn();
  for (const [montag, w] of [...jeWoche].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const basis = w[1];
    if (!(basis > 0)) continue;
    for (const g of GLIEDER) if (g.nr > 1 && w[g.nr] != null) { (out[g.nr] ||= []).push(Math.min(1, w[g.nr] / basis)); if (datum) wocheMerken(out[g.nr], montag); }
  }
  return out;
}

/** Le Soll de chaque maillon (part du maillon 1) dans l'ordre des 6 sources, avec l'historique et le contrat. */
export function sollJeGliederVoll(serverSoll = [], anteile = {}, { vertrag = {}, gemessen = null, fristen = null } = {}) {
  const q1 = q1KonzeptAn();
  const rang3 = fristen && q1 ? fristen : {};   // Q1 #57 : { [nr]: { wert, stand } } (q1Konzept.fristenSoll)
  const leit = new Map((serverSoll || []).map((s) => [s.ziel, s]));
  const gesamt = leit.get("gesamt");
  // Q1 #25/#58 : le Soll général descendu à chaque maillon 2-7 (clé AUS : copié sur les maillons ≥ 5, comme hier)
  const abgeleitet = q1 && gesamt && gesamt.einheit === "anteil" ? gesamtAbgeleitet(gesamt.wert, STARTWERTE) : null;
  // Q1 #56 : rang 2 sous la clé aussi sous la forme { [nr]: { wert, stand } } (q1Konzept.vertragSoll) ; hier : { [nr]: wert }
  const vertragVon = (nr) => {
    const v = vertrag ? vertrag[nr] : null;
    if (v == null) return null;
    if (typeof v === "object") return q1 && v.wert != null ? { wert: Number(v.wert), stand: v.stand || null } : null;
    return { wert: v };
  };
  const out = {};
  for (const g of GLIEDER) {
    if (g.nr === 1) continue;
    const l = leit.get(`glied:${g.nr}`);
    const s = sollAbleiten({
      leitung: l && l.einheit === "anteil" ? { wert: Number(l.wert), stand: l.stand, bestaetigt: l.art === "bestaetigt" } : null,
      vertrag: vertragVon(g.nr),
      fristen: rang3[g.nr] && rang3[g.nr].wert != null ? { wert: Number(rang3[g.nr].wert), stand: rang3[g.nr].stand || null } : null,
      gesamt: abgeleitet ? { wert: abgeleitet[g.nr], stand: gesamt.stand, abgeleitet: true }
        : gesamt && g.nr >= 5 && gesamt.einheit === "anteil" ? { wert: Number(gesamt.wert), stand: gesamt.stand } : null,
      historie: historienSoll(anteile[g.nr] || []) != null ? { wert: historienSoll(anteile[g.nr] || []) } : null,
      start: STARTWERTE[g.nr] != null ? { wert: STARTWERTE[g.nr] } : null,
    });
    if (!s) continue;
    out[g.nr] = { ...s, ...sollBewertung(anteile[g.nr] || [], s.wert), messbar: gemessen ? gemessen.has(g.nr) : true };
  }
  // Q1 (décision Z1 « goulot = écart au Soll ») : la chaîne est cumulative — un maillon ne doit jamais plus que celui d'avant.
  // Clé AN : chaque Soll est plafonné par le Soll du maillon précédent (gedeckelt = le maillon qui le plafonne). AUS : rien.
  if (q1) {
    let vorher = null, von = null;
    for (const g of GLIEDER) {
      const o = out[g.nr];
      if (!o) continue;
      if (vorher != null && Number(o.wert) > vorher) out[g.nr] = { ...o, wert: vorher, gedeckelt: von, ...sollBewertung(anteile[g.nr] || [], vorher) };
      vorher = Number(out[g.nr].wert); von = g.nr;
    }
  }
  return out;
}

/**
 * Ce que l'historique dit d'un Soll (parts 0..1, les plus récentes à la fin) :
 *   erreichbar  : la médiane des 4 meilleures des 12 dernières semaines (historienSoll), null sans 4 semaines ;
 *   gehalten    : le Soll tenu les 4 dernières semaines → proposition de resserrer (vers l'atteignable, au plus +2 points) ;
 *   nieErreicht : 8 semaines ou plus, jamais atteint → signal.
 */
export function sollBewertung(werte = [], soll) {
  const w = (Array.isArray(werte) ? werte : []).map(num).filter((x) => x != null).slice(-12);
  const erreichbar = historienSoll(w);
  const s = num(soll);
  const gehalten = s != null && w.length >= 4 && w.slice(-4).every((x) => x >= s);
  const nieErreicht = s != null && w.length >= 8 && w.every((x) => x < s);
  let vorschlag = null;
  if (gehalten && erreichbar != null && erreichbar > s) vorschlag = Math.round(Math.min(1, erreichbar, s + 0.02) * 10000) / 10000;
  return { erreichbar, gehalten, nieErreicht, vorschlag, wochen: w.length };
}

/**
 * Le Soll des profils, descendu du Soll général : le profil qui tient le maillon nr a pour Soll « Soll(nr) × maillon 1 » (h),
 * son écart = ce qui manque à ce Soll ; son POIDS = sa perte / la Lücke générale. Les profils des conditions pèsent leurs
 * heures bloquées. → { [profil]: { soll_h, ist_h, verlust_h, gewicht, glieder:[nr…] } }
 */
export function profilSollAusGesamt(kette, soll = {}, bedingungen = [], { leitung = null } = {}) {
  // HF1 ligne 13 (zwilling:regler_eine_seite_1213) : le Soll d'une condition réglé par la Leitung sur la page Regler
  // (zwilling_soll « bedingung:<clé> », heures bloquées admises par semaine). Clé éteinte ou rien de réglé : 0, comme hier.
  const bedSoll = leitung && eineSeiteSollAn() ? bedingungSollKarte({ soll: leitung }) : {};
  const out = {};
  if (!kette || !kette.glieder) return out;
  const basis = kette.glieder[0] && kette.glieder[0].gemessen ? kette.glieder[0].wirksam : null;
  const luecke = num(kette.luecke) || 0;
  for (const g of kette.glieder) {
    if (g.nr === 1 || !g.gemessen) continue;
    const s = soll[g.nr];
    const o = (out[g.profil] ||= { soll_h: 0, ist_h: 0, verlust_h: 0, gewicht: 0, glieder: [] });
    o.glieder.push(g.nr);
    // le Soll et l'Ist du profil : ceux de son DERNIER maillon (ce qu'il doit livrer), jamais une somme de maillons
    if (s && basis != null) o.soll_h = sollJeGlied(basis, s.wert) || 0;
    o.ist_h = g.wirksam || 0;
    o.verlust_h = R1(o.verlust_h + (g.verlust || 0));
    if (istSchaetzung(g) && g.verlust > 0) o.geschaetzt = true;   // MESURE · ligne 53 : une perte estimée est dite estimée là où elle entre
  }
  for (const b of bedingungen || []) {
    if (!b || b.stunden == null || !(b.stunden > 0)) continue;
    const o = (out[b.profil] ||= { soll_h: 0, ist_h: 0, verlust_h: 0, gewicht: 0, glieder: [] });
    o.blockiert_h = R1((o.blockiert_h || 0) + b.stunden);
  }
  // Q1 #5 (zwilling:q1_konzept_1213) : l'objectif de chaque profil = sa part de l'objectif général — la perte permise de ses
  // maillons en heures (budget_h, descendue du Soll de la chaîne) ; une condition (et le Teamleiter) : 0 h bloquée permise,
  // car le Soll général veut « toutes ses conditions en règle ». Clé AUS : la forme d'hier, sans ces champs.
  if (q1KonzeptAn()) {
    const budget = verlustBudget(soll, basis);
    for (const g of kette.glieder) {
      if (g.nr === 1 || !g.gemessen || !out[g.profil]) continue;
      const o = out[g.profil];
      o.budget_h = R1((o.budget_h || 0) + (budget[g.nr] || 0));
      if (soll[g.nr]) o.soll_quelle = soll[g.nr].quelle || null;
    }
    for (const b of bedingungen || []) {
      if (!b || !b.profil || b.gemessen === false) continue;
      const o = (out[b.profil] ||= { soll_h: 0, ist_h: 0, verlust_h: 0, gewicht: 0, glieder: [] });
      if (o.budget_h == null) o.budget_h = 0;
      o.blockiert_soll_h = 0;
      if (!o.soll_quelle) o.soll_quelle = "gesamt";
      if (o.blockiert_h == null) o.blockiert_h = 0;
    }
  }
  for (const b of bedingungen || []) {   // ligne 13 : le Soll de la Leitung remplace le 0 de départ
    const bs = b && b.profil ? bedSoll[b.key] : null;
    if (!bs || bs.einheit !== "stunden" || !(bs.wert > 0) || !out[b.profil]) continue;
    const o = out[b.profil];
    const fT = fensterSollAn() ? fensterTage(bedingungVorlauf()) : null; const fW = fT ? sollImFenster(bs.wert, fT) : null; if (fW != null) { o.blockiert_soll_tage = fT; o.blockiert_soll_woche_h = R1((o.blockiert_soll_quelle === "leitung" ? o.blockiert_soll_woche_h || 0 : 0) + bs.wert); } o.blockiert_soll_h = R1((o.blockiert_soll_quelle === "leitung" ? o.blockiert_soll_h || 0 : 0) + (fW != null ? fW : bs.wert));   /* FIX-CHIFFRES 16.12 G9 (hotfix:fenster_soll_1216) : Soll je Woche × Tage der Fenster / 7 ; AUS : bs.wert */
    o.blockiert_soll_quelle = "leitung";
  }
  // ligne 13 : une condition ne pèse que ce qu'elle bloque AU-DELÀ du Soll admis par la Leitung (sans Soll réglé : tout, comme hier)
  const traegt = (o) => (o.blockiert_soll_quelle === "leitung" ? Math.max(0, (o.blockiert_h || 0) - o.blockiert_soll_h) : (o.blockiert_h || 0));
  const summe = Object.values(out).reduce((s, o) => s + o.verlust_h + traegt(o), 0) || luecke;
  for (const o of Object.values(out)) o.gewicht = summe > 0 ? Math.round(((o.verlust_h + traegt(o)) / summe) * 1000) / 1000 : 0;
  return out;
}

/** Les maillons mesurés (pour la garde du Soll) : un maillon sans mesure ne reçoit pas de Soll. */
export const messbareGlieder = (kette) => (kette && kette.glieder ? kette.glieder.filter((g) => g.gemessen).map((g) => g.nr) : []);

/** La ligne à écrire dans l'historique hebdomadaire : { montag, glieder: { [nr]: stunden|null } }. */
export function wochenZeile(montag, kette) {
  const g = {};
  for (const x of (kette && kette.glieder) || []) g[x.nr] = x.gemessen && !(x.offen > 0) ? x.wirksam : null;   // une part encore offen n'entre pas dans l'historique
  return { montag, glieder: g };
}

// ------------------------------------------------------------
//  Lot 9 (n°105, train 8, compte 3) — concept 6.5 (l.434) « L'écran explique la règle qui a fixé l'ordre (une urgence irréversible
//  avant un écart de la semaine) ». Clé concept:v2_ordnung_regel_1220 (AUS : ziele.js ne pose ni `ordnung` ni `ordnungRegel`, les
//  vues « Jetzt zuerst » sont celles d'hier, à l'octet). PUR : des textes, à partir du rang que ziele.js#profilZieleVoll calcule
//  DÉJÀ (dringRang : 0 = Frist aus dem Plan erreicht, 1 = Frist überschritten / ohne Ziel, 2 = im Takt) — aucune règle nouvelle.
//  Le rouge suit concept 6.5 et fix:v2_rot_datum_1220 : rouge seulement avec une DATE (et la clé de la date AN) ; sinon « warnung ».
//  Dates TT.MM.JJJJ. Aucun nom, aucun montant.
// ------------------------------------------------------------
export const V2_ORDNUNG_REGEL_SCHALTER = "concept:v2_ordnung_regel_1220";
const datumDe = (iso) => (isoOk(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

/** La règle de l'ordre, telle que ziele.js l'applique. `messung` : le rang d'urgence est mesuré ; `engpass` : le goulot d'abord. */
export function ordnungRegelText({ messung = false, engpass = false } = {}) {
  const innen = `${engpass ? "zuerst der Engpass, dann " : ""}nach freigegebenen Stunden`;
  return messung
    ? `Reihenfolge: 1. Frist aus dem Plan erreicht (die Schicht steht bevor, nicht mehr nachholbar) · 2. Frist überschritten · 3. im Takt. Innerhalb einer Stufe ${innen}. Ein Fall im Takt steht nie vor einem überfälligen.`
    : `Reihenfolge: ${innen.charAt(0).toUpperCase()}${innen.slice(1)}. Die Dringlichkeit ist hier nicht gemessen.`;
}

/** Le motif d'UN cas : { text, ton } ; `o` = { rang, art: "plan"|"plan_takt"|"spaet"|"ohne_ziel"|"takt", frist, schicht } ; rotDatum : clé de la date. */
export function ordnungGrund(o, { rotDatum = false } = {}) {
  if (!o || typeof o !== "object") return null;
  const f = datumDe(o.frist), s = datumDe(o.schicht);
  if (o.art === "plan") return { text: `Stufe 1 · Frist aus dem Plan ${f ? `am ${f} ` : ""}erreicht${s ? ` · Schicht am ${s}` : ""}`, ton: f && rotDatum ? "rot" : "warnung" };
  if (o.art === "spaet") return { text: "Stufe 2 · Frist überschritten", ton: "warnung" };
  if (o.art === "ohne_ziel") return { text: "Stufe 2 · ohne Ziel-Frist, vor den Fällen im Takt", ton: "warnung" };
  if (o.art === "plan_takt") return { text: `Stufe 3 · im Takt${f ? ` · Frist aus dem Plan am ${f}` : ""}`, ton: null };
  return { text: "Stufe 3 · im Takt", ton: null };
}
