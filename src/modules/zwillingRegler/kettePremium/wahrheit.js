// ============================================================
//  Z1 · HOTFIX HF1 (13.12.2026) — LA VÉRITÉ DES CHIFFRES DE « KETTE DER STUNDE ».
//  Clé `fix:stundenkette_wahrheit_1213` (AUS par défaut ; AUS = la mesure d'hier, à l'octet).
//
//  CE QUE LA CAPTURE DE LA PROD MONTRAIT, ET POURQUOI (rapport docs/z1-rapports/hotfix-kette-1213.md) :
//   ① « Durchgeführt 0 h » : la mesure d'hier (stundenKette.js#wocheMessen) lisait le constat dans l'état de module de
//     lib/woche.js. L'app le pose au démarrage même quand la lecture de `state:durchfuehrung` tombe ou qu'aucun constat
//     n'existe encore (repli `{}`) : chaque Schicht porte alors `konstatOffen`, la mesure se croit « lue », et compte 0 h.
//     Ici : les trois magasins du constat sont lus EXPLICITEMENT (Durchführung, Ist-Zeiten, Anwesenheit) — un LN prouvé
//     prouve aussi la Durchführung — et une Schicht sans aucun constat est « noch nicht erfasst », jamais une perte.
//   ② « Nachgewiesen 0 h · ohne Verlust » : chaque maillon était borné par le précédent ; borné par un faux 0, il valait 0,
//     et sa perte 0. Ici : trois états par Schicht et par maillon (ja / offen / verloren), chaque heure suit UN chemin.
//   ③ « Lücke 1.052,1 h » > « 1.052 h beauftragt » : l'écart additionnait des pertes arrondies chantier par chantier.
//     Ici : Lücke = beauftragt − (dernier maillon MESURÉ + ce qui y est encore offen), arrondie une seule fois ; les
//     pertes affichées se télescopent exactement sur les chiffres affichés.
//   ④ « System in Ordnung » : une condition sans règle n'était jamais mesurée. Ici : « nicht gemessen » ; une condition
//     n'est « in Ordnung » que si la file a été lue, et elle dit sur quoi elle a été vérifiée (Schichten des 4 semaines
//     à venir, période, heure).
//   ⑤ La période et l'heure de la mesure sont dites en clair (KW, dates, « Stand 08:14 Uhr »).
//  Fichier PUR : ni React, ni réseau. Paie : rien n'est lu de la paie (le maillon 6 reste « nicht gemessen »).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { geplanteSchicht, NICHT_DURCHGEFUEHRT } from "../../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../../lib/weekEinsaetzeCache.js";   // Z4 23.12 : la semaine découpée une fois pour tous (copies)
import { dayDate, isoDay, isoWeek, berlinTagPlus } from "../../../lib/dates.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { dwKey, dsKey } from "../../durchfuehrung/logic.js"; import { istKrank } from "./krankTage.js";   // Z1 24.12 : krank ne compte plus « bestätigt »
import { praesenzBrancheVon } from "../../zeitbefund/adapter.js";
import { vertragFenster } from "./vertrag.js"; import { lnFaktenMessen } from "./lnFakten.js";   // ligne 161
import { ketteLnSchirmAn } from "../../ln/ketteLnSchirm1223.js";
import { bedingungVorlauf } from "../leitstand/fristenWirken.js";   // ligne 12   // ligne 26 : le Soll du contrat au maillon 1
import { GLIEDER, BEDINGUNGEN, wochenMessen, ketteSumme, bedingungenMessen, bedingungsEinsaetze, faktTrifft, bedingungInStunden } from "../stundenKette.js";
import { messungAn } from "../messung/schalter.js";   // MESURE · lignes 32, 30
import { aktiveProjekte, bilanzStunden } from "../leitstand/lvAbrufe.js";
import { projektFuer } from "../../projekte/identitaet1222.js";
import { einFenster, einFensterAn, offenPruefer, tageText, wochenEinFenster, montagDer } from "../../../lib/einFenster1222.js";   // PLAN 1222 (recette 13.5)
import { lvBeobachten } from "./lvBeobachter.js"; import { chiffres1216An } from "../../../lib/hotfixChiffres1216.js"; import { heuteFensterAn, fensterGrenzen } from "../../../lib/hotfixHeuteFenster1216.js";   // MESURE · ligne 20 · FIX-CHIFFRES 16.12 B4, G6/G11

export const WAHRHEIT_SCHALTER = "fix:stundenkette_wahrheit_1213";
export const PREMIUM_SCHALTER = "zwilling:kette_premium_1213";
export const wahrheitAn = () => { try { return schalterAn(WAHRHEIT_SCHALTER) === true; } catch { return false; } };
export const kettePremiumAn = () => { try { return schalterAn(PREMIUM_SCHALTER) === true; } catch { return false; } };

/** Les 4 semaines à venir sur lesquelles les conditions se mesurent (concept : une condition bloque des heures FUTURES). */
export const ZUKUNFT_TAGE = 28;

const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v)).trim();
const LN_BELEGT = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);
const istObjekt = (x) => !!x && typeof x === "object";

/** Le statut d'un maillon : `gemessen` (au moins une heure jugée), `nicht_erfasst` (source lue, rien encore constaté),
 *  `nicht_gelesen` (source pas lue), `ohne_quelle` (l'app n'a pas de source pour ce maillon). */
export const STATUS_TEXT = Object.freeze({
  gemessen: "gemessen",
  nicht_erfasst: "noch nicht erfasst",
  nicht_gelesen: "nicht gemessen",
  ohne_quelle: "nicht gemessen",
});

function schichtSid(week, e) {
  const b = week && Array.isArray(week.blocks) ? week.blocks[e.block] : null;
  const d = b && b.days ? b.days[e.tag] : null;
  return d && d.sid ? String(d.sid) : null;
}

/**
 * Ligne 31 (HF1) — le maillon 6 « Ist-Zeit freigegeben », UNE règle pour la Kette der Stunde et le Leitstand :
 *   une Schicht arrivée au maillon 5 (ja ou offen) est « ja » quand son Zeitbefund porte le statut « ok » (le statut seul,
 *   aucune heure ni aucun montant de la paie), sinon « offen » ; jamais une perte inventée.
 */
export function freigabeStufe(w5, istRec) {
  if (w5 !== "ja" && w5 !== "offen") return null;
  const marke = istObjekt(istRec) ? txt(istRec.st != null ? istRec.st : istRec.abgleich) : "";
  return marke === "ok" ? "ja" : "offen";
}

/** Ligne 31 : la clôture du mois, réduite au statut ({ "2026-11": "geschlossen" }) — rien d'autre n'est gardé. */
export function nurAbschlussStatus(roh) {
  if (!istObjekt(roh)) return null;
  const out = {};
  for (const [m, v] of Object.entries(roh)) if (/^\d{4}-\d{2}$/.test(txt(m)) && istObjekt(v)) out[txt(m)] = txt(v.status);
  return out;
}

/**
 * Le chemin d'UNE Schicht à travers les maillons 1 à 5 : pour chaque maillon "ja" | "offen" | "nein" | null (déjà perdue).
 * `q` : les magasins lus ({ durch, ist, anwesen, ln }) — `null` = pas lu.
 */
export function schichtWeg(e, weekTag, q, iso = null) {
  // Une Schicht constatée « nicht durchgeführt » sort des Schichten qui comptent dans lib/woche.js (wirk = NICHT_DURCHGEFUEHRT) :
  // elle était pourtant planifiée — sa perte appartient au maillon 4, pas au maillon 2.
  const geplant = geplanteSchicht(e) || e.wirk === NICHT_DURCHGEFUEHRT;
  const bestaetigt = geplant && !e.unbestaetigt;
  const w = { 1: "ja", 2: geplant ? "ja" : "nein", 3: null, 4: null, 5: null };
  if (!geplant) return w;
  const lnRec = istObjekt(q.ln) ? q.ln[`${weekTag}|${e.block}|${e.tag}`] : null;
  const lnBelegt = (istObjekt(lnRec) && LN_BELEGT.has(txt(lnRec.st))) || (e.ln === true && ketteLnSchirmAn());   // K2 23.12 (fix:kette_ln_schirm_1223, AUS : l'état brut seul) : la croix dit ce que dit l'écran LN
  const dRec = istObjekt(q.durch) ? q.durch[dwKey(weekTag, e.name)] : null;
  const dst = istObjekt(dRec) && istObjekt(dRec.schichten) && istObjekt(dRec.schichten[dsKey(e)]) ? txt(dRec.schichten[dsKey(e)].st) : "";
  const istRec = istObjekt(q.ist) ? q.ist[e.id] : null;
  const istErfasst = istObjekt(istRec) && !!txt(istRec.von) && !!txt(istRec.bis);
  const praesenz = istObjekt(q.anwesen) ? praesenzBrancheVon(q.anwesen[e.id]).status : "offen";
  // ③ Bestätigt : la réponse de la personne ; krank ce jour-là, sans aucune preuve qu'elle a travaillé, sa réponse d'avant ne vaut plus.
  const gearbeitet = dst === "durchgefuehrt" || (dst !== "nicht_durchgefuehrt" && (istErfasst || praesenz === "anwesend" || lnBelegt));
  w[3] = bestaetigt && (gearbeitet || !istKrank(q.krank, e, weekTag, iso)) ? "ja" : "nein";
  if (w[3] === "nein") return w;
  // ④ Durchgeführt : le constat de l'Einsatzleitung d'abord ; sans lui, une Ist-Zeit relevée, une présence « anwesend » ou un
  //   LN prouvé sont des preuves de Durchführung. « nicht durchgeführt » (ou « abwesend » sans Ist) : une perte. Sinon : offen.
  if (gearbeitet) w[4] = "ja";
  else if (dst === "nicht_durchgefuehrt" || praesenz === "abwesend") w[4] = "nein";
  else w[4] = "offen";
  // ⑤ Nachgewiesen : un LN prouvé (ou la case « LN » cochée : aucun LN exigé). Un LN manquant ou renvoyé à corriger peut
  //   encore arriver : offen, jamais une perte inventée. Une Durchführung encore offen laisse le LN offen.
  if (w[4] === "nein") return w;
  if (w[4] === "offen") { w[5] = "offen"; return w; }
  w[5] = e.ln === true || lnBelegt ? "ja" : "offen";
  return w;
}

/**
 * Mesure la chaîne sur des semaines du plan, jours ÉCHUS seulement (≤ `bis`), à partir de `von` (ISO, inclus).
 * @returns { summe: { [nr]: {ja, offen, nein} }, jeBaustelle: { [bst]: { [nr]: {ja, offen, nein} } }, schichten, quellen }
 */
export function ketteWahrMessen(weeks = [], { von = null, bis = null, durch = null, ist = null, anwesen = null, ln = null, krank = null, abschluss = null, mitFreigabe = false } = {}) {
  const q = { durch, ist, anwesen, ln, krank };
  const leer = () => Object.fromEntries(GLIEDER.map((g) => [g.nr, { ja: 0, offen: 0, nein: 0 }]));
  const summe = leer();
  const jeBaustelle = {};
  let schichten = 0, abgeschlossen = 0; const nochOffen = offenPruefer(bis);   // PLAN 1222 ; AUS : null
  for (const week of weeks || []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      if (!iso || (bis && iso > bis) || (von && iso < von) || (nochOffen && nochOffen(iso, e.von, e.bis))) continue;
      const stunden = (Number(e.net) || 0) / 60;
      if (stunden <= 0 || istKeinName(e.name)) continue;
      schichten += 1;
      const bst = txt(e.baustelle) || "—";
      const b = (jeBaustelle[bst] ||= leer());
      const weg = schichtWeg(e, week.tag, q, iso);
      if (mitFreigabe && istObjekt(ist)) {   // ligne 31 : le maillon 6, même règle que le Leitstand (freigabeStufe)
        weg[6] = freigabeStufe(weg[5], ist[e.id]);
        if (weg[6] === "ja" && istObjekt(abschluss) && abschluss[iso.slice(0, 7)] === "geschlossen") abgeschlossen += stunden;
      }
      for (const g of GLIEDER) {
        const s = weg[g.nr];
        if (!s) continue;
        summe[g.nr][s] += stunden; b[g.nr][s] += stunden;
      }
    }
  }
  const quellen = {
    1: "Wochenplan (alle Schichten, auch Ausfälle)", 2: "Wochenplan (geplante Schichten)", 3: "Bestätigungen",
    4: [durch ? "Durchführung" : null, ist ? "Ist-Zeiten" : null, anwesen ? "Anwesenheit" : null, ln ? "LN" : null].filter(Boolean).join(", ") || null,
    5: ln ? "Leistungsnachweise" : null,
    6: mitFreigabe && ist ? `Zeitbefund (Status der Freigabe)${istObjekt(abschluss) ? " · Monatsabschluss" : ""}` : null, 7: null,
  };
  const gelesen = { 1: true, 2: true, 3: true, 4: !!(durch || ist || anwesen || ln), 5: !!ln, 6: !!(mitFreigabe && ist), 7: false };
  return { summe, jeBaustelle, schichten, quellen, gelesen, ...(mitFreigabe && istObjekt(abschluss) ? { abgeschlossen } : {}) };
}

export const BILANZ_QUELLE = "LV-Tracker (Abrufe der LN, nur Mengen)";

/**
 * MESURE · ligne 32 (clé zwilling:messung_alles_1213) — le maillon 7 « Bilanz » mesuré depuis les Abrufe du LV : les heures
 * appelées par projet sur la période (positions en heures, quantités seules — aucun prix, aucune donnée de paie).
 * Les heures appelées d'un projet sont bornées par ses heures nachgewiesen (maillon 5) ; le reste des heures encore en
 * route reste « offen » (un Abruf peut encore venir) — jamais une perte inventée. Une Schicht hors de tout projet à
 * positions en heures reste « offen » au maillon 7.
 * Modifie `mess` (summe[7], jeBaustelle[*][7], quellen[7], gelesen[7]) et le rend ; rien de lu → `mess` inchangé.
 */
export function bilanzEinrechnen(mess, weeks = [], projekte = [], { von = null, bis = null, q = {} } = {}) {
  if (!mess || !von || !bis) return mess;
  const proj = aktiveProjekte(projekte);
  const abruf = new Map();
  for (const p of proj) { const h = bilanzStunden(p, von, bis); if (h != null) abruf.set(p, h); }
  if (!abruf.size) return mess;
  // les heures nachgewiesen (ja) et encore en route (offen) au maillon 5, par projet puis par Baustelle
  const jeProjekt = new Map();   // p -> { ja, bst: Map(bst -> ja) }
  const nochOffen = offenPruefer(bis);
  for (const week of weeks || []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      if (!iso || iso > bis || iso < von || (nochOffen && nochOffen(iso, e.von, e.bis))) continue;
      const stunden = (Number(e.net) || 0) / 60;
      if (stunden <= 0 || istKeinName(e.name)) continue;
      const p = projektFuer([...abruf.keys()], e, proj);
      if (!p) continue;
      const weg = schichtWeg(e, week.tag, q, iso);
      if (weg[5] !== "ja") continue;
      const bst = txt(e.baustelle) || "—";
      const r = jeProjekt.get(p) || { ja: 0, bst: new Map() };
      r.ja += stunden; r.bst.set(bst, (r.bst.get(bst) || 0) + stunden);
      jeProjekt.set(p, r);
    }
  }
  const s7 = { ja: 0, offen: 0, nein: 0 };
  const b7 = {};
  for (const [p, r] of jeProjekt) {
    const anteil = r.ja > 0 ? Math.min(1, abruf.get(p) / r.ja) : 0;
    for (const [bst, h] of r.bst) b7[bst] = (b7[bst] || 0) + h * anteil;
  }
  for (const [bst, v] of Object.entries(mess.jeBaustelle)) {
    const unterwegs = v[5].ja + v[5].offen;
    const ja = Math.min(unterwegs, b7[bst] || 0);
    v[7] = { ja, offen: unterwegs - ja, nein: 0 };
    s7.ja += ja; s7.offen += unterwegs - ja;
  }
  mess.summe[7] = s7;
  mess.quellen[7] = BILANZ_QUELLE;
  mess.gelesen[7] = !!mess.gelesen[5];   // sans LN lus, rien n'est nachgewiesen : le maillon 7 ne se juge pas
  return mess;
}

/** MESURE · ligne 30 — les sous-étapes du maillon 5, dans l'ordre de lecture (du plus avancé au moins avancé). */
export const LN_STUFEN = Object.freeze([
  { key: "akzeptiert", label: "Rücklauf geprüft" },
  { key: "unterschrieben", label: "Rücklauf da, zu prüfen" },
  { key: "versendet", label: "Versendet, Rücklauf ausstehend" },
  { key: "freigegeben", label: "Freigegeben, nicht versendet" },
  { key: "buero", label: "Büro unterschrieben, nicht freigegeben" },
  { key: "vorbereitet", label: "Vorbereitet" },
  { key: "korrektur", label: "In Korrektur" },
  { key: "abgelehnt", label: "Abgelehnt" },
  { key: "ohne", label: "Ohne LN-Dokument" },
]);
export const LN_STUFEN_QUELLE = "LN-Dokumente (Freigabe, Versand, Rücklauf, Prüfung)";

/**
 * MESURE · ligne 30 (clé zwilling:messung_alles_1213) — « LN signé, libéré, envoyé, Rücklauf contrôlé » : les heures
 * arrivées au maillon 5 (nachgewiesen ou encore en route), réparties par l'étape du LN qui couvre leur Schicht (sid),
 * lue côté serveur (public.zwilling_messung_ln_stufen : étapes seules, aucun nom, aucun contenu).
 * N'ajoute ni ne retire aucune heure : la somme des étapes = Ist + offen du maillon 5. `null` : rien de lu.
 */
export function lnStufenMessen(weeks = [], lnStufen = null, { von = null, bis = null, q = {} } = {}) {
  if (!lnStufen || !istObjekt(lnStufen.sids) || !von || !bis) return null;
  const je = Object.fromEntries(LN_STUFEN.map((x) => [x.key, 0]));
  let summe = 0; const nochOffen = offenPruefer(bis);
  for (const week of weeks || []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      if (!iso || iso > bis || iso < von || (nochOffen && nochOffen(iso, e.von, e.bis))) continue;
      const stunden = (Number(e.net) || 0) / 60;
      if (stunden <= 0 || istKeinName(e.name)) continue;
      const weg = schichtWeg(e, week.tag, q, iso);
      if (weg[5] !== "ja" && weg[5] !== "offen") continue;
      const sid = schichtSid(week, e);
      const st = sid && Object.prototype.hasOwnProperty.call(je, lnStufen.sids[sid]) ? lnStufen.sids[sid] : "ohne";
      je[st] += stunden; summe += stunden;
    }
  }
  return { stufen: LN_STUFEN.map((x) => ({ ...x, stunden: R1(je[x.key]) })).filter((x) => x.stunden > 0), summe: R1(summe),
    quelle: LN_STUFEN_QUELLE, stand: lnStufen.stand || null, dokumente: Number(lnStufen.dokumente) || 0 };
}

/**
 * Les 7 maillons, la Lücke, le goulot — sur les chiffres AFFICHÉS (arrondis une fois), qui se télescopent exactement.
 *   Ist      = heures « ja » ;  offen = heures encore en route (« noch nicht erfasst ») ; verlust = heures perdues À ce maillon.
 *   Un maillon sans aucune heure jugée (que des offen) ou sans source lue n'est pas mesuré : ni perte, ni goulot, ni zéro.
 *   Lücke = Σ verlust = beauftragt + mehr − (Ist + offen) du dernier maillon mesuré (mehr : plan au-delà du Soll du contrat, ligne 26).
 */
export function ketteWahrRechnen(mess, vertrag = null) {
  const { quellen: q0, gelesen } = mess;
  let { summe, jeBaustelle } = mess;
  let quellen = q0, mehr = 0, beauftragt = null;
  // Ligne 26 (HF1) : le maillon 1 = le Soll du contrat (par projet, par poste), là où il existe ; ailleurs le plan.
  //   Soll > plan : l'écart est perdu AU maillon 2 (« nicht geplant »). Plan > Soll : « über dem Soll geplant » (`mehr`),
  //   jamais une perte négative. La Lücke reste Σ des pertes affichées.
  const vp = vertrag && Array.isArray(vertrag.projekte) ? vertrag.projekte.filter((p) => p && p.soll > 0) : [];
  if (vp.length) {
    const kopie = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v }]));
    summe = kopie(summe);
    jeBaustelle = Object.fromEntries(Object.entries(jeBaustelle).map(([b, v]) => [b, kopie(v)]));
    const leer = () => Object.fromEntries(GLIEDER.map((g) => [g.nr, { ja: 0, offen: 0, nein: 0 }]));
    for (const p of vp) {
      const delta = p.soll - p.plan;
      const b = (jeBaustelle[p.baustelle] ||= leer());
      summe[1].ja += delta; b[1].ja += delta;
      if (delta > 0) { summe[2].nein += delta; b[2].nein += delta; } else mehr += -delta;
    }
    quellen = { ...quellen, 1: "Soll des LV je Projekt und Funktion (anteilig im Zeitraum) · sonst Wochenplan" };
    beauftragt = vp.map((p) => ({ projekt: p.projekt, baustelle: p.baustelle, soll: R1(p.soll), plan: R1(p.plan), ohneSoll: R1(p.ohneSoll || 0), posten: p.posten }));
  }
  let kumNein = 0, kumNeinR = 0;
  const glieder = GLIEDER.map((g) => {
    const s = summe[g.nr];
    kumNein += s.nein;
    const status = !gelesen[g.nr] ? (g.nr >= 6 ? "ohne_quelle" : "nicht_gelesen")
      : (s.ja + s.nein > 0 || g.nr <= 3) ? "gemessen" : (s.offen > 0 ? "nicht_erfasst" : "gemessen");
    const gemessen = status === "gemessen";
    // la perte affichée : la différence des pertes cumulées arrondies → la somme des pertes affichées = la Lücke affichée
    const kR = R1(kumNein);
    const verlust = gemessen && g.nr > 1 ? R1(kR - kumNeinR) : 0;
    if (gemessen) kumNeinR = kR;
    const teile = Object.entries(jeBaustelle).map(([projekt, v]) => ({ projekt, ja: R1(Math.max(0, v[g.nr].ja)), offen: R1(v[g.nr].offen), verlust: R1(v[g.nr].nein) }))
      .filter((t) => t.ja || t.offen || t.verlust).sort((a, b) => b.verlust - a.verlust || b.offen - a.offen || b.ja - a.ja);
    return { ...g, status, gemessen, stunden: gemessen ? R1(s.ja) : null, wirksam: gemessen ? R1(s.ja) : null, offen: R1(s.offen),
      ...(g.nr === 6 && mess.abgeschlossen != null ? { abgeschlossen: R1(mess.abgeschlossen) } : {}),
      verlust, quelle: quellen[g.nr] || null, geschaetzt: g.nr === 1 && !!beauftragt, teile, ...(g.nr === 1 && beauftragt ? { vertrag: beauftragt } : {}),
      jeProjekt: teile.filter((t) => t.verlust > 0).map((t) => ({ projekt: t.projekt, verlust: t.verlust })) };
  });
  const gem = glieder.filter((g) => g.gemessen);
  const basis = gem.length ? gem[0].wirksam : null;
  const letzte = gem.length ? gem[gem.length - 1] : null;
  const luecke = gem.length ? R1(gem.reduce((s, g) => s + g.verlust, 0)) : null;
  const offen = letzte ? letzte.offen : null;
  let engpass = null;
  for (const g of gem) if (g.verlust > 0 && (!engpass || g.verlust > engpass.verlust)) engpass = g;
  return { glieder, basis, ende: letzte ? letzte.wirksam : null, letzte: letzte ? letzte.nr : null, luecke, offen,
    engpass: engpass ? engpass.nr : null, vollstaendig: gem.length === GLIEDER.length, schichten: mess.schichten,
    ...(beauftragt ? { mehr: R1(mehr) } : {}) };
}

// ------------------------------------------------------------
//  LA PÉRIODE ET L'HEURE, en clair.
// ------------------------------------------------------------
const kwVon = (iso) => isoWeek(new Date(`${iso}T12:00:00Z`));
const dm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const dmy = (iso) => `${dm(iso)}${iso.slice(0, 4)}`;
/** « KW 49–50 », ou « KW 51 – KW 1 » quand l'année change. */
function kwSpanne(von, bis) {
  const a = kwVon(von), b = kwVon(bis);
  return a === b ? `KW ${a}` : b < a ? `KW ${a} – KW ${b}` : `KW ${a}–${b}`;
}
/** Le lundi (ISO) de la semaine d'un jour ISO. */
export function montagIso(tag) {
  const d = new Date(`${String(tag).slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
/** La période mesurée : du lundi de la semaine précédente à aujourd'hui (jours échus), et les 4 semaines à venir. */
export function zeitraum(heute) {
  const h = String(heute || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(h)) return null;
  const ef = einFenster(h);   // PLAN 1222 : la fenêtre commune (semaine en cours jusqu'à maintenant) ; AUS : null
  const von = ef ? ef.montag : berlinTagPlus(montagIso(h), -7);
  const tage = bedingungVorlauf();   // HF1 ligne 12 : la Frist « bedingung_vorlauf » (clé AUS : 28 = ZUKUNFT_TAGE)
  const fg = heuteFensterAn() ? fensterGrenzen(h) : null; const hb = ef ? ef.bis : fg ? fg.bis : h;   /* FIX-CHIFFRES 16.12 G6/G11 (hotfix:heute_fenster_1216) : passé = jours clos, à venir = dès aujourd'hui, comme la Lage ; AUS : hb = h */ const zVon = fg ? fg.zukunftVon : berlinTagPlus(h, 1), zBis = berlinTagPlus(h, tage);
  const kw = kwSpanne(von, hb), zkw = kwSpanne(zVon, zBis);
  return {
    von, bis: hb, kw, text: ef ? `${kw} · ${tageText(h)}` : `${kw} · ${dm(von)}–${dmy(hb)}`, ...(ef ? { bisText: tageText(h) } : {}),
    zukunft: { von: zVon, bis: zBis, kw: zkw, tage, text: `${zkw} · ${dm(zVon)}–${dmy(zBis)}` },
  };
}
const UHR = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const TAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
/** « Stand 08:14 Uhr » (heute) ou « Stand 12.12.2026, 18:02 Uhr » — l'heure réelle de la mesure, jamais « gerade eben » seul. */
export function standText(stand, jetzt = new Date()) {
  const t = stand ? new Date(stand) : null;
  if (!t || Number.isNaN(t.getTime())) return "Stand unbekannt";
  const j = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const gleich = !Number.isNaN(j.getTime()) && TAG.format(t) === TAG.format(j);
  return gleich ? `Stand ${UHR.format(t)} Uhr` : `Stand ${TAG.format(t)}, ${UHR.format(t)} Uhr`;
}

// ------------------------------------------------------------
//  LES CONDITIONS, mesurées sur le plan des 4 semaines À VENIR.
// ------------------------------------------------------------
/** Les Schichten à venir (heute < jour ≤ heute + 28), qui comptent (geplanteSchicht). */
export function zukunftSchichten(weeks = [], { von, bis }) {
  const aus = [];
  for (const week of weeks || []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      if (!iso || iso < von || iso > bis) continue;
      const stunden = (Number(e.net) || 0) / 60;
      if (stunden <= 0 || istKeinName(e.name) || !geplanteSchicht(e)) continue;
      aus.push({ e, sid: schichtSid(week, e), iso, stunden, baustelle: txt(e.baustelle) || "—" });
    }
  }
  return aus;
}

/**
 * @param faelle  la file (Kompass) — `null` : pas lue (aucune condition ne peut se dire « in Ordnung »).
 * @param zukunft zukunftSchichten(...) — `null` : plan à venir pas lu (les heures bloquées ne se comptent pas).
 * @returns [{ key, label, profil, status: "blockiert"|"faelle"|"ok"|"nicht_gemessen", faelle, stunden, grund, geprueft }]
 */
export function bedingungenWahr(faelle, zukunft) {
  const lesbar = Array.isArray(faelle);
  const plan = Array.isArray(zukunft) ? zukunft : null;
  return BEDINGUNGEN.map((b) => {
    const basis = { key: b.key, label: b.label, profil: b.profil, faelle: 0, stunden: null, geprueft: plan ? plan.length : null };
    if (!b.regeln.length) return { ...basis, status: "nicht_gemessen", grund: "Keine Regel misst diese Bedingung bisher." };
    if (!lesbar) return { ...basis, status: "nicht_gemessen", grund: "Aufgabenliste nicht gelesen." };
    const eigene = faelle.filter((f) => f && b.regeln.includes(f.regel) && !f.nichtGemessen);
    const zahl = eigene.reduce((s, f) => s + (Number(f.anzahl) || 1), 0);
    if (!zahl) return { ...basis, status: "ok", grund: null };
    let stunden = 0;
    const gezaehlt = new Set(); const c16 = chiffres1216An(), je = {};
    const an = wahrheitAn();   // HF1 lignes C #35 #37 #41 : le lecteur commun (betroffen, personne, Kraftstoff) ; AUS : la règle d'hier
    if (plan && bedingungInStunden(b, an)) for (const f of eigene) {
      for (const x of plan) {
        const trifft = an ? faktTrifft(f, x, true) : (f.sid && x.sid === String(f.sid))
          || (!f.sid && f.baustelle && f.tag && x.baustelle === txt(f.baustelle) && x.iso === String(f.tag).slice(0, 10) && (!f.person || txt(x.e.name) === txt(f.person)));
        if (trifft && !gezaehlt.has(x.e.id)) { gezaehlt.add(x.e.id); stunden += x.stunden; if (c16) je[String(x.e.id)] = x.stunden; }
      }
    }
    return stunden > 0 ? { ...basis, status: "blockiert", faelle: zahl, stunden: R1(stunden), grund: null, ...(c16 ? { schichten: je } : {}) }   /* FIX-CHIFFRES 16.12 B4 (hotfix:chiffres_1216) : les Schichten bloquées, pour l'union entre conditions ; AUS : rien */
      : { ...basis, status: "faelle", faelle: zahl, grund: null };
  });
}

/** L'ordre de lecture : ce qui bloque d'abord (heures décroissantes), puis les Fälle, puis le non-mesuré, puis l'ordre. */
export function bedingungenOrdnen(bed = []) {
  const rang = { blockiert: 0, faelle: 1, nicht_gemessen: 2, ok: 3 };
  return [...bed].sort((a, b) => rang[a.status] - rang[b.status] || (b.stunden || 0) - (a.stunden || 0) || b.faelle - a.faelle);
}

// ------------------------------------------------------------
//  LE CALCUL DE L'ÉCRAN : une seule entrée pour la vue d'hier et la vue premium.
//  Clé `fix:stundenkette_wahrheit_1213` AUS : exactement le calcul d'hier (wochenMessen + ketteSumme + bedingungenMessen).
// ------------------------------------------------------------
/** PLAN 1222 (fix:ein_fenster_1222, § 13.5) — ce que la semaine d'avant laisse encore ouvert, À PART de « Beauftragt » : les heures en route au dernier
 *  maillon lu (4 à 6 ; la Bilanz a sa propre liste). → { montag, kw, stunden, label } | { …, stunden: null } (plan pas lu) | null (rien à dire : clé AUS, lundi). */
export function vorwocheOffen(daten, heute) {
  const f = einFenster(heute);
  if (!f || !daten || !Array.isArray(daten.weeks) || f.montag !== montagIso(heute)) return null;   // le lundi, la fenêtre EST la semaine d'avant
  const von = berlinTagPlus(f.montag, -7), bis = berlinTagPlus(f.montag, -1), kopf = { montag: von, kw: `KW ${kwVon(von)}`, tage: `${dm(von)}–${dm(bis)}` };
  const l = daten.weeks.filter((w) => montagDer(w) === von);
  if (!l.length) return { ...kopf, stunden: null, label: null };
  const obj = (x) => (istObjekt(x) ? x : null);
  const k = ketteWahrRechnen(ketteWahrMessen(l, { von, bis, durch: obj(daten.durch), ist: obj(daten.ist), anwesen: obj(daten.anwesen), ln: obj(daten.lnState), krank: obj(daten.krank), mitFreigabe: true }));
  const g = k.glieder.filter((x) => x.nr >= 4 && x.nr <= 6 && x.status !== "nicht_gelesen" && x.status !== "ohne_quelle").pop();
  return { ...kopf, stunden: g ? g.offen : null, label: g ? g.label : null };
}
/** La même phrase sur chaque écran de la Zwilling-Steuerung ; null = rien à dire. */
export function vorwocheText(daten, heute) {
  const v = vorwocheOffen(daten, heute);
  return v ? `Vorwoche (${v.kw}, ${v.tage}), nicht mitgezählt: ${v.stunden == null ? "nicht gelesen" : v.stunden > 0 ? `${v.stunden.toLocaleString("de-DE")} Std. noch offen bei „${v.label}“` : "nichts mehr offen"}.` : null;
}

export function ketteBerechnen(daten, faelle, heute) {
  if (!daten || !Array.isArray(daten.weeks)) return null;
  if (einFensterAn() && !wahrheitAn()) daten = { ...daten, alleWochen: daten.weeks, weeks: wochenEinFenster(daten.weeks, heute) };
  if (!wahrheitAn()) {
    const m = wochenMessen(daten.weeks, { lnState: daten.lnState, bis: heute, stand: daten.stand || null });
    return { kette: ketteSumme(m.jeProjekt), bed: bedingungenMessen(faelle, bedingungsEinsaetze(daten.alleWochen || daten.weeks, heute, { lnState: daten.lnState, stand: daten.stand || null })) };   // fix1 (13.12) : les conditions sur les 4 semaines à venir
  }
  const z = zeitraum(heute), eng = heuteFensterAn() || einFensterAn();   // eng : le passé finit à z.bis (PLAN 1222 : la fenêtre commune)
  const q = { durch: istObjekt(daten.durch) ? daten.durch : null, ist: istObjekt(daten.ist) ? daten.ist : null,
    anwesen: istObjekt(daten.anwesen) ? daten.anwesen : null, ln: istObjekt(daten.lnState) ? daten.lnState : null, krank: istObjekt(daten.krank) ? daten.krank : null };
  const mess = ketteWahrMessen(daten.weeks, { von: z ? z.von : null, bis: (z && eng ? z.bis : heute) || null, ...q,   /* G6 : clé AUS = heute */
    abschluss: istObjekt(daten.abschluss) ? daten.abschluss : null, mitFreigabe: true });   // ligne 31 : le maillon 6 lu, comme le Leitstand
  if (z && messungAn() && Array.isArray(daten.projekte)) bilanzEinrechnen(mess, daten.weeks, daten.projekte, { von: z.von, bis: eng ? z.bis : heute, q });   // MESURE · ligne 32
  const zuk = z && Array.isArray(daten.zukunft) ? zukunftSchichten(daten.zukunft, z.zukunft) : null;
  const vertrag = z && Array.isArray(daten.projekte) ? vertragFenster(daten.weeks, daten.projekte, { von: z.von, bis: z.bis }) : null;   // ligne 26
  // MESURE · 44-bis (demande de la propriétaire ; clé zwilling:messung_alles_1213) : le maillon 1 = le plan des Einsätze pour
  // tous les chantiers ; le Soll du contrat (projets du Projektmanager seulement) reste lisible à côté (`huelle`), sans
  // créer de perte au maillon 2. AUS : la ligne 26 de HF1, comme hier.
  const planBasis = messungAn() && vertrag && Array.isArray(vertrag.projekte);
  const kette = ketteWahrRechnen(mess, planBasis ? null : vertrag);
  if (planBasis) {
    const vp = vertrag.projekte.filter((p) => p && p.soll > 0);
    if (vp.length) kette.glieder[0] = { ...kette.glieder[0], huelle: { stunden: R1(vp.reduce((s, p) => s + p.soll, 0)), quelle: "Soll des LV je Projekt und Funktion (anteilig im Zeitraum)",
      projekte: vp.map((p) => ({ projekt: p.projekt, baustelle: p.baustelle, soll: R1(p.soll), plan: R1(p.plan) })) } };
  }
  if (z && Array.isArray(daten.fakten)) {   // ligne 161 : les faits LN-Prüfscore / Postfach-Radar au maillon 5, en heures
    const lnF = lnFaktenMessen(daten.weeks, (e, week) => schichtWeg(e, week.tag, q), daten.fakten, { von: z.von, bis: (einFensterAn() ? z.bis : heute) || null });
    if (lnF) kette.glieder[4] = { ...kette.glieder[4], lnFakten: lnF };
  }
  if (z && messungAn() && istObjekt(daten.lnStufen)) {   // MESURE · ligne 30 : les sous-étapes du maillon 5
    const st = lnStufenMessen(daten.weeks, daten.lnStufen, { von: z.von, bis: einFensterAn() ? z.bis : heute, q });
    const g5 = kette.glieder.find((g) => g.nr === 5);
    if (st && g5) kette.glieder[4] = { ...g5, stufen: st };
  }
  if (z && messungAn() && Array.isArray(daten.projekte)) {   // MESURE · ligne 20 : l'enveloppe LV estimée dès le plan confirmé (maillon 7, « geschätzt »)
    const lvB = lvBeobachten(daten.projekte, daten.weeks, { zukunft: Array.isArray(daten.zukunft) ? daten.zukunft : null, von: z.von, heute, jetzt: daten.stand || null, q });
    const g7 = kette.glieder.find((g) => g.nr === 7);
    if (lvB && g7) kette.glieder[6] = { ...g7, lvBeobachter: lvB };
  }
  return { wahr: true, kette, bed: bedingungenWahr(Array.isArray(faelle) ? faelle : null, zuk), zeitraum: z };
}
