// ============================================================
//  Logic Materialwirtschaft — fonctions PURES (testées).
//  P5 (Wortlaut 17.07/18.07 : « le suivi du matériel doit être amélioré …
//   Bestand & radar doivent être mieux programmés … le Verlauf par jour,
//   semaine et mois »  ·  correction 18.07 : « le bestant radar ds materiel
//   doit etre rempli ds l application … ca doit etre l inventaire de tout
//   les materiel du laga … il doit pouvoir suivre tt ces materiel en temps
//   reel »).
//
//  Le Materialwirtschaft NE CRÉE PAS le matériel de chantier — c'est
//  l'Einsatzleiter qui le programme dans l'Einsatz-Tabelle (mosaïque, jour
//  par jour). Ce module dérive de la planification le VERLAUF des mouvements ;
//  et il tient un VRAI INVENTAIRE du Lager (articles + quantités, saisi/édité
//  dans l'app), suivi en TEMPS RÉEL : chaque sortie vers un chantier / retour
//  (Verlauf) recalcule le stock disponible → Nachbestell-Radar (verfügbar
//  sous le seuil min) et Rückgabe-Radar (sorti trop longtemps).
//
//  NB — Les Kraftstoffkosten N'ONT PLUS RIEN À FAIRE ici (correction N1,
//  Wortlaut 18.07 : « le krafstoßkosten n a rien a faire ds material ca doit
//  etre uniquement au krafstoß ») : le suivi des coûts carburant vit dans le
//  profil Kraftstoff. Et la Bestellung/gestion des PSA/Kleidung/Warnwesten
//  relève de la VERWALTUNG, pas d'ici. Material = matériel de chantier + Lager.
// ============================================================
import { revDate, dayDate, isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { MAT_STATUS } from "../../lib/woche.js";
import { statusWirkung } from "../../lib/lohn.js";
import { periodenKey, periodenLabel } from "../kraftstoff/logic.js";
export { periodenKey, periodenLabel };
export { MAT_STATUS };

// Statuts où le matériel est « draußen » (pas rentré) → radar de retour.
export const DRAUSSEN_STATUS = ["auf Baustelle", "bei Mitarbeiter"];
export const RADAR_TAGE = 7;

/** Nombre en tête d'une quantité libre (« 2 Rollen » → 2 ; « » → null). */
export function mengeZahl(menge) {
  if (menge == null || menge === "") return null;
  const m = String(menge).replace(",", ".").match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

/** Clé de rapprochement d'un nom d'article (Verlauf ↔ inventaire) :
 *  minuscules, trim, espaces compactés. */
export function normName(s) {
  return String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");
}

// Catégories d'articles du Lager (matériel de CHANTIER — pas de PSA/Kleidung,
// qui relèvent de la Verwaltung ; pas de carburant, qui relève de Kraftstoff).
export const MAT_KATEGORIEN = ["atws", "absperrung", "signalmittel", "werkzeug", "verbrauch", "sonstiges"];
export function matKategorieLabel(k) {
  switch (k) {
    case "atws":        return "ATWS / Warnsysteme";
    case "absperrung":  return "Absperrung";
    case "signalmittel": return "Signalmittel";
    case "werkzeug":    return "Werkzeug & Geräte";
    case "verbrauch":   return "Verbrauchsmaterial";
    case "sonstiges":
    default:            return "Sonstiges";
  }
}
/** Icône (emoji) d'une catégorie — badge central des QR + puces de liste. */
export function matKategorieIcon(k) {
  switch (k) {
    case "atws":        return "🚨";
    case "absperrung":  return "🚧";
    case "signalmittel": return "🚩";
    case "werkzeug":    return "🔧";
    case "verbrauch":   return "📦";
    default:            return "📦";
  }
}

// ---------- Verlauf : tous les mouvements de matériel (toutes les semaines) ----------
/** Aplati le matériel programmé dans la mosaïque en lignes de mouvement,
 *  enrichies (Baustelle, date du jour, statut du jour). Plus récentes d'abord. */
export function materialVerlauf(weeks) {
  const out = [];
  (weeks || []).forEach((w, wi) => {
    (w.blocks || []).forEach((b, bi) => {
      const title = (b.titles || []).find(Boolean) || ("Baustelle " + (bi + 1));
      (b.mat || []).forEach((m) => {
        const dtag = m.tag ?? 0;
        const date = dayDate(w.monday, dtag);
        out.push({
          wi, tag: w.tag, monday: revDate(w.monday), baustelle: title,
          dtag, date, dateIso: date ? isoDay(date) : null,
          name: m.name || "", menge: m.menge, status: m.status || "", standort: m.standort || "",
          dayStatus: (b.days && b.days[dtag] && b.days[dtag].status) || "",
        });
      });
    });
  });
  return out.sort((a, b) => (b.monday || 0) - (a.monday || 0) || String(a.baustelle).localeCompare(String(b.baustelle)));
}

/** Filtre le Verlauf par période (tag/woche/monat/jahr) + recherche + statut. */
export function verlaufFiltern(verlauf, { periode, ankerIso, suche, status } = {}) {
  const key = periode && periode !== "alle" && ankerIso ? periodenKey(ankerIso, periode) : null;
  const q = (suche || "").toLowerCase();
  return (verlauf || []).filter((v) =>
    (key == null || (v.dateIso && periodenKey(v.dateIso, periode) === key)) &&
    (!q || `${v.name} ${v.baustelle} ${v.standort}`.toLowerCase().includes(q)) &&
    (!status || v.status === status));
}

// ---------- Bestand : dernier état connu par matériel ----------
/** Chronologique (plus ancien → plus récent), on garde la dernière buchung
 *  par nom de matériel ; retour trié par nom. */
export function materialBestand(verlauf) {
  const m = {};
  [...(verlauf || [])]
    .sort((a, b) => (a.monday || 0) - (b.monday || 0) || a.dtag - b.dtag)
    .forEach((v) => { if (v.name) m[v.name] = v; });
  return Object.values(m).sort((a, b) => a.name.localeCompare(b.name));
}

// ---------- Rückgabe-Radar : sorti depuis plus de N jours, jamais rentré ----------
export function rueckgabeRadar(bestand, now = new Date(), tage = RADAR_TAGE) {
  const grenze = new Date(now.getTime() - tage * 86400000);
  return (bestand || []).filter((v) =>
    DRAUSSEN_STATUS.includes(v.status) && v.monday && v.monday < grenze);
}

export function radarWert(radar, matpreise = {}) {
  return (radar || []).reduce((s, v) => s + (+((matpreise || {})[v.name]) || 0), 0);
}

// ---------- Nachbestell-Radar : quantité connue sous le seuil minimum ----------
/** Compare la dernière quantité connue au Mindestbestand (matmin[name]).
 *  Ne remonte que les matériels avec un seuil défini ET une quantité
 *  numérique en dessous. */
export function nachbestellRadar(bestand, matmin = {}) {
  return (bestand || [])
    .map((v) => {
      const min = mengeZahl((matmin || {})[v.name]);
      const ist = mengeZahl(v.menge);
      if (min == null || ist == null) return null;
      if (ist >= min) return null;
      return { name: v.name, menge: ist, min, fehlt: Math.round((min - ist) * 100) / 100,
        baustelle: v.baustelle, status: v.status, standort: v.standort };
    })
    .filter(Boolean)
    .sort((a, b) => b.fehlt - a.fehlt);
}

// ============================================================
//  INVENTAIRE DU LAGER — vrai stock, suivi en TEMPS RÉEL
//  (Wortlaut 18.07 : « ca doit etre l inventaire de tout les materiel du
//   laga … il doit pouvoir suivre tt ces materiel en temps reel »).
//
//  Modèle : chaque article porte son Gesamtbestand (bestand, physiquement
//  possédé), son Mindestbestand (mindest, seuil de réappro) et son prix
//  unitaire (preis). Le stock DISPONIBLE au Lager (verfügbar) se recalcule
//  en continu = bestand − (quantités actuellement DRAUSSEN, dérivées du
//  Verlauf). Ainsi chaque mouvement de la planification (sortie/retour)
//  met à jour le disponible et déclenche le Nachbestell-Radar.
// ============================================================

/** Dernier état connu du matériel PAR (Baustelle + nom) — garde la
 *  granularité chantier (contrairement à materialBestand, global par nom).
 *  Sert à sommer les quantités « draußen » par article. */
export function bestandJeBaustelle(verlauf) {
  const m = {};
  [...(verlauf || [])]
    .sort((a, b) => (a.monday || 0) - (b.monday || 0) || a.dtag - b.dtag)
    .forEach((v) => { if (v.name) m[v.baustelle + "|" + normName(v.name)] = v; });
  return Object.values(m);
}

/** Quantité actuellement DRAUSSEN par article (clé normName) — somme, sur
 *  toutes les Baustellen, de la dernière buchung en statut draußen. */
export function mengeDraussen(verlauf) {
  const out = {};
  bestandJeBaustelle(verlauf).forEach((v) => {
    if (!DRAUSSEN_STATUS.includes(v.status)) return;
    const key = normName(v.name);
    out[key] = (out[key] || 0) + (mengeZahl(v.menge) || 0);
  });
  return out;
}

/** Inventaire enrichi en TEMPS RÉEL : pour chaque article, quantité draußen
 *  (dérivée du Verlauf), disponible au Lager (bestand − draußen), passage
 *  sous le seuil et valeur. Trié : sous-seuil d'abord, puis par nom. */
export function lagerInventar(inventar, verlauf, { now: _now } = {}) {
  const draussen = mengeDraussen(verlauf);
  return (inventar || [])
    .map((a) => {
      const bestand = +a.bestand || 0;
      const d = draussen[normName(a.name)] || 0;
      const verfuegbar = Math.round((bestand - d) * 100) / 100;
      const mindest = a.mindest == null || a.mindest === "" ? null : +a.mindest;
      const preis = +a.preis || 0;
      const unterMindest = mindest != null && verfuegbar < mindest;
      return {
        ...a, bestand, mindest, preis, draussen: d, verfuegbar, unterMindest,
        wertBestand: Math.round(bestand * preis * 100) / 100,
        wertVerfuegbar: Math.round(Math.max(0, verfuegbar) * preis * 100) / 100,
      };
    })
    .sort((a, b) => (b.unterMindest ? 1 : 0) - (a.unterMindest ? 1 : 0)
      || String(a.name).localeCompare(String(b.name), "de"));
}

/** Nachbestell-Radar SUR L'INVENTAIRE réel : articles dont le disponible
 *  est passé sous le Mindestbestand — avec la quantité manquante. */
export function inventarRadar(inventarAngereichert) {
  return (inventarAngereichert || [])
    .filter((a) => a.unterMindest)
    .map((a) => ({ ...a, fehlt: Math.round((a.mindest - a.verfuegbar) * 100) / 100 }))
    .sort((a, b) => b.fehlt - a.fehlt);
}

/** Kennzahlen d'inventaire (cockpit / badge) : nb d'articles, total draußen,
 *  nb sous seuil, valeur totale du stock. */
export function inventarKennzahlen(inventarAngereichert) {
  const list = inventarAngereichert || [];
  return {
    artikel: list.length,
    draussen: Math.round(list.reduce((s, a) => s + (a.draussen || 0), 0) * 100) / 100,
    unterMindest: list.filter((a) => a.unterMindest).length,
    wert: Math.round(list.reduce((s, a) => s + (a.wertBestand || 0), 0) * 100) / 100,
  };
}

/** Validation d'un article d'inventaire (miroir des règles du repository). */
export function inventarArtikelFehler(a) {
  const x = a || {};
  if (!String(x.name || "").trim()) return "Name ist Pflicht";
  if (x.bestand != null && String(x.bestand) !== "" && !(+x.bestand >= 0)) return "Bestand darf nicht negativ sein";
  if (x.mindest != null && String(x.mindest) !== "" && !(+x.mindest >= 0)) return "Mindestbestand darf nicht negativ sein";
  if (x.preis != null && String(x.preis) !== "" && !(+x.preis >= 0)) return "Preis darf nicht negativ sein";
  return null;
}

// ============================================================
//  Suivi QR du matériel (Lager ↔ Baustelle) — Wortlaut 19.07.
//  Chaque article du Bestand porte un QR (deep-link ?mat=<id>, scanné par
//  l'appareil photo natif iPhone/Android). On enregistre des BEWEGUNGEN
//  (ausgabe = sortie vers un chantier / rueckgabe = retour au Lager) → état
//  dérivé : combien au Lager, combien sur quelle Baustelle, depuis quand ;
//  et on signale ce qui n'est pas revenu (surtout si le chantier est fini).
// ============================================================
export const MAT_BEWEGUNG_TYP = ["ausgabe", "rueckgabe"];

/** Code court lisible (étiquette + saisie manuelle si pas de scan). */
export function matArtikelCode(artikel) {
  const id = String((artikel && artikel.id) || "").replace(/[^a-zA-Z0-9]/g, "");
  return "M-" + (id.slice(-6).toUpperCase() || "000000");
}

/** Résout un texte scanné/saisi (deep-link ?mat=…, id complet ou code court)
 *  vers l'id d'un article de l'inventaire. null si introuvable. */
export function scanArtikelId(text, inventar = []) {
  let t = String(text == null ? "" : text).trim();
  const m = t.match(/[?&]mat=([^&\s]+)/i);
  if (m) t = decodeURIComponent(m[1]);
  if (!t) return null;
  const list = inventar || [];
  let hit = list.find((a) => a && a.id === t);
  if (hit) return hit.id;
  const up = t.toUpperCase();
  hit = list.find((a) => a && matArtikelCode(a) === up);
  if (hit) return hit.id;
  const suf = t.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  if (suf.length >= 4) { hit = list.find((a) => a && String(a.id).toLowerCase().endsWith(suf)); if (hit) return hit.id; }
  return null;
}

/** État courant d'un article d'après ses bewegungen : combien au Lager, dehors,
 *  et la répartition par Baustelle (jamais négatif par chantier). */
export function artikelStand(artikel, bewegungen = []) {
  const id = artikel && artikel.id;
  const bestand = mengeZahl(artikel && artikel.bestand) || 0;
  const je = {};
  for (const b of bewegungen || []) {
    if (!b || b.artikelId !== id) continue;
    const k = clean(b.baustelle) || "—";
    je[k] = (je[k] || 0) + (b.typ === "rueckgabe" ? -1 : 1) * (mengeZahl(b.menge) || 0);
  }
  const jeBaustelle = {}; let draussen = 0;
  for (const [k, v] of Object.entries(je)) {
    const out = Math.round(Math.max(0, v) * 100) / 100;
    if (out > 0) { jeBaustelle[k] = out; draussen += out; }
  }
  draussen = Math.round(draussen * 100) / 100;
  return { bestand, draussen, imLager: Math.round(Math.max(0, bestand - draussen) * 100) / 100, jeBaustelle };
}

/** Dernier jour planifié d'une Baustelle dans le plan (pour repérer un matériel
 *  non rendu alors que le chantier est terminé). Date ou null. */
export function baustelleEnde(weeks, baustelleName) {
  const ziel = normName(baustelleName);
  if (!ziel || ziel === "—") return null;
  let ende = null;
  for (const w of weeks || []) {
    const monday = w && w.monday ? revDate(w.monday) : null;
    if (!monday || isNaN(monday)) continue;
    for (const b of w.blocks || []) {
      const titel = (b.titles || []).find(Boolean) || "";
      if (normName(titel) !== ziel) continue;
      for (let d = 0; d < 7; d++) {
        const D = (b.days || [])[d];
        if (!D || !(D.uhrzeit || D.kunde || D.anr)) continue;
        const dd = dayDate(monday, d);
        if (dd && (!ende || dd > ende)) ende = dd;
      }
    }
  }
  return ende;
}

/** Rückgaben offen : chaque (article × Baustelle) encore dehors, depuis quand,
 *  et si le chantier est déjà terminé (→ à récupérer d'urgence). Tri : urgents
 *  d'abord, puis les plus anciens. */
export function offeneRueckgaben(inventar = [], bewegungen = [], weeks = [], now = new Date()) {
  const out = [];
  for (const a of inventar || []) {
    const st = artikelStand(a, bewegungen);
    for (const [baustelle, menge] of Object.entries(st.jeBaustelle)) {
      const ausg = (bewegungen || [])
        .filter((b) => b.artikelId === a.id && b.typ !== "rueckgabe" && (clean(b.baustelle) || "—") === baustelle && b.ts)
        .map((b) => b.ts).sort();
      const ende = baustelleEnde(weeks, baustelle);
      out.push({ artikelId: a.id, name: a.name, code: matArtikelCode(a),
        baustelle, menge, seit: ausg[0] || null, ende: ende ? ende.toISOString() : null,
        ueberfaellig: !!(ende && ende < now) });
    }
  }
  return out.sort((x, y) => (y.ueberfaellig - x.ueberfaellig) || String(x.seit || "").localeCompare(String(y.seit || "")));
}

/** Bilan global du suivi (KPIs). */
export function verfolgungKennzahlen(inventar = [], bewegungen = [], weeks = [], now = new Date()) {
  const offen = offeneRueckgaben(inventar, bewegungen, weeks, now);
  return {
    artikelDraussen: new Set(offen.map((o) => o.artikelId)).size,
    baustellenMitMaterial: new Set(offen.map((o) => o.baustelle)).size,
    mengeDraussen: Math.round(offen.reduce((s, o) => s + (o.menge || 0), 0) * 100) / 100,
    ueberfaellig: offen.filter((o) => o.ueberfaellig).length,
  };
}

// ---------- Qui a eu le matériel en dernier (pour ouvrir une conversation) ----------
export function letzterEmpfaenger(bewegungen, artikelId, baustelle) {
  const ziel = clean(baustelle) || "—";
  const b = (bewegungen || [])
    .filter((x) => x && x.artikelId === artikelId && x.typ !== "rueckgabe"
      && (clean(x.baustelle) || "—") === ziel && x.ts)
    .sort((a, z) => String(z.ts).localeCompare(String(a.ts)))[0];
  return b ? (clean(b.empfaenger) || clean(b.wer) || "") : "";
}

// ============================================================
//  Radar → VORSCHLÄGE (accepter / refuser) — Wortlaut 19.07.
//  Le suivi propose des actions au Einsatzplaner et au Material-Manager :
//    · rueckgabe_faellig — dehors + Einsatz terminé (à rapatrier),
//    · nachbestellen     — sous le Mindestbestand (temps réel via bewegungen),
//    · ausgeben_geplant  — le PLAN (Einsatztabelle) prévoit du matériel pour
//      une Baustelle, mais il n'est pas (assez) sorti en QR → proposer l'Ausgabe.
//  Chaque Vorschlag a une clé DÉTERMINISTE : une décision (akzeptiert/abgelehnt)
//  le retire de la liste (pas de nag). `entscheidungen` = { key → décision }.
// ============================================================
export const MAT_VORSCHLAG_TYP = ["rueckgabe_faellig", "nachbestellen", "ausgeben_geplant"];
const VOR_RANG = { hoch: 0, mittel: 1, niedrig: 2 };

export function materialVorschlaege(inventar = [], bewegungen = [], weeks = [], { now = new Date(), entscheidungen = {} } = {}) {
  const vor = [];
  const push = (v) => { if (!entscheidungen[v.key]) vor.push(v); };

  // 1) Rückgabe fällig — matériel dehors alors que l'Einsatz est terminé.
  for (const o of offeneRueckgaben(inventar, bewegungen, weeks, now)) {
    if (!o.ueberfaellig) continue;
    push({
      key: `rueckgabe_faellig|${o.artikelId}|${normName(o.baustelle)}`,
      typ: "rueckgabe_faellig", prioritaet: "hoch",
      artikelId: o.artikelId, artikelName: o.name, baustelle: o.baustelle, menge: o.menge,
      empfaenger: letzterEmpfaenger(bewegungen, o.artikelId, o.baustelle),
      titel: `${o.name} von „${o.baustelle}“ zurückholen`,
      detail: `${o.menge} noch draußen — Einsatz laut Plan beendet${o.ende ? " (" + String(o.ende).slice(0, 10) + ")" : ""}.`,
      aktion: { typ: "rueckgabe", artikelId: o.artikelId, baustelle: o.baustelle, menge: o.menge },
    });
  }

  // 2) Nachbestellen — im Lager (réel) sous le Mindestbestand.
  for (const a of inventar || []) {
    const mindest = mengeZahl(a.mindest);
    if (!(mindest > 0)) continue;
    const st = artikelStand(a, bewegungen);
    if (st.imLager >= mindest) continue;
    push({
      key: `nachbestellen|${a.id}`,
      typ: "nachbestellen", prioritaet: st.imLager <= 0 ? "hoch" : "mittel",
      artikelId: a.id, artikelName: a.name, menge: Math.round((mindest - st.imLager) * 100) / 100,
      titel: `Nachbestellen: ${a.name}`,
      detail: `Nur ${st.imLager} im Lager (Mindest ${mindest}).`,
      aktion: { typ: "nachbestellen", artikelId: a.id },
    });
  }

  // 3) Ausgeben geplant — le plan prévoit du matériel non (assez) sorti en QR,
  //    pour une Baustelle dont l'Einsatz n'est pas encore terminé.
  const geplant = {};
  for (const v of materialVerlauf(weeks)) {
    if (!v.name || !v.baustelle || v.status === "im Lager") continue;
    const k = `${normName(v.name)}|${normName(v.baustelle)}`;
    if (!geplant[k]) geplant[k] = { name: v.name, baustelle: v.baustelle, menge: 0 };
    geplant[k].menge += mengeZahl(v.menge) || 0;
  }
  for (const g of Object.values(geplant)) {
    if (!(g.menge > 0)) continue;
    const art = (inventar || []).find((a) => normName(a.name) === normName(g.name));
    if (!art) continue;
    const ende = baustelleEnde(weeks, g.baustelle);
    if (ende && ende < now) continue; // Einsatz fini → pas d'ausgabe
    const st = artikelStand(art, bewegungen);
    const key = Object.keys(st.jeBaustelle).find((bb) => normName(bb) === normName(g.baustelle));
    const draussenHier = key ? st.jeBaustelle[key] : 0;
    const fehlt = Math.round((g.menge - draussenHier) * 100) / 100;
    if (fehlt <= 0) continue;
    push({
      key: `ausgeben_geplant|${art.id}|${normName(g.baustelle)}`,
      typ: "ausgeben_geplant", prioritaet: "mittel",
      artikelId: art.id, artikelName: art.name, baustelle: g.baustelle, menge: fehlt,
      titel: `${art.name} für „${g.baustelle}“ ausgeben`,
      detail: `Im Plan ${g.menge} vorgesehen, per QR erst ${draussenHier} ausgegeben.`,
      aktion: { typ: "ausgabe", artikelId: art.id, baustelle: g.baustelle, menge: fehlt },
    });
  }

  return vor.sort((a, z) => (VOR_RANG[a.prioritaet] - VOR_RANG[z.prioritaet]) || String(a.titel).localeCompare(String(z.titel)));
}

// ---------- Material sur jours stornierten/ausgefallenen ----------
export function stornoMaterial(verlauf) {
  return (verlauf || []).filter((v) => v.dayStatus && statusWirkung(v.dayStatus).zaehlt === false);
}

// ---------- Kachel de synthèse (cockpit GF & badge Material) ----------
//  Le Nachbestell provient de l'INVENTAIRE réel du Lager dès qu'il est fourni
//  (source unique du stock, Wortlaut 18.07) ; sans inventaire, repli sur
//  l'ancienne dérivation Verlauf+matmin (rétro-compat).
export function materialKachel(weeks, { matmin = {}, inventar = null, now = new Date() } = {}) {
  const verlauf = materialVerlauf(weeks);
  const bestand = materialBestand(verlauf);
  const hatInventar = Array.isArray(inventar) && inventar.length > 0;
  const inv = hatInventar ? lagerInventar(inventar, verlauf, { now }) : [];
  return {
    positionen: (weeks || []).reduce((s, w) => s + (w.blocks || []).reduce((x, b) => x + (b.mat || []).length, 0), 0),
    materialien: hatInventar ? inv.length : bestand.length,
    radar: rueckgabeRadar(bestand, now).length,
    nachbestellen: hatInventar ? inventarRadar(inv).length : nachbestellRadar(bestand, matmin).length,
  };
}
