// ============================================================
//  Z1 · ÉTAPE 3 (13.12.2026) — LA BOUCLE GÉNÉRALE : LA CHAÎNE DE L'HEURE, SOLL ET IST SANS SAISIE
//  (concept ch. 3, 4, 12 ; clé zwilling:stundenkette_1213).
//
//  Ce fichier est PUR (ni React, ni réseau) : il mesure, il calcule, il ne saisit rien.
//   · LES 7 MAILLONS : Beauftragt → Geplant → Bestätigt → Durchgeführt → Nachgewiesen → Freigegeben → Bilanz.
//   · L'IST N'EST JAMAIS SAISI : il est mesuré depuis le Wochenplan (Schichten, confirmation, Durchführung) et le magasin
//     des LN (state:ln). Un maillon que l'app ne mesure pas encore ici vaut `null` — « nicht gemessen », jamais un zéro.
//     Une estimation porte `geschaetzt: true` ; chaque valeur porte sa source et son heure (fraîcheur).
//   · L'ÉCART SANS DOUBLE COMPTE : chaque maillon mesuré est borné par le maillon mesuré précédent (une heure ne peut pas
//     être prouvée sans avoir été effectuée) ; la perte d'un maillon = ce qui reste au maillon précédent. La somme des
//     pertes est donc EXACTEMENT « Beauftragt − dernier maillon mesuré » (somme télescopique) ; le banc le prouve.
//   · LE GOULOT : le maillon qui perd le plus d'heures cette semaine.
//   · LES 8 CONDITIONS : chacune traduite en heures bloquées quand le fait se relie à une Schicht du plan (sid, ou
//     chantier + jour) ; sinon comptée dans sa propre unité (Fälle), comme condition de gestion.
//   · LE SOLL : déduit dans l'ordre des 6 sources (Leitung, Vertrag, Fristen, Soll général, Historie, Startwert), avec son
//     origine ; la Leitung confirme ou remplace en un geste (serveur : zwilling_soll_*).
//  Paie : rien n'est lu de la paie ; le maillon « Freigegeben » (Ist-Zeit libérée) n'est PAS mesuré ici (null), faute
//  d'une source qui ne soit pas une donnée de paie individuelle — il est dit « nicht gemessen ».
// ============================================================
import { schichtBestaetigt } from "../../lib/abwesendGedeckt1224.js"; import { schalterAn } from "../../data/backendFlag.js";
import { antwortenUngelesen } from "../../lib/antwortenUngelesen.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js"; import { offenPruefer } from "../../lib/einFenster1222.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { q1KonzeptAn, SYSTEM_REGELN } from "./q1Konzept/q1Konzept.js";   // Q1 #42
import { bedingungVorlauf } from "./leitstand/fristenWirken.js";   // HF1 ligne 12

export const STUNDENKETTE_SCHALTER = "zwilling:stundenkette_1213";
export const stundenKetteAn = () => { try { return schalterAn(STUNDENKETTE_SCHALTER) === true; } catch { return false; } };

/** Les 7 maillons (concept ch. 3) : numéro, clé, libellé allemand, profil qui le tient, module. */
export const GLIEDER = Object.freeze([
  { nr: 1, key: "beauftragt", label: "Beauftragt", profil: "projektmanager", modul: "Projekte" },
  { nr: 2, key: "geplant", label: "Geplant", profil: "einsatzleiter", modul: "Einsatzsteuerung" },
  { nr: 3, key: "bestaetigt", label: "Bestätigt", profil: "einsatzleiter", modul: "Bestätigung" },
  { nr: 4, key: "durchgefuehrt", label: "Durchgeführt", profil: "einsatzleiter", modul: "Durchführung" },
  { nr: 5, key: "nachgewiesen", label: "Nachgewiesen", profil: "lnb", modul: "Leistungsnachweise" },
  { nr: 6, key: "freigegeben", label: "Freigegeben", profil: "lohn", modul: "Zeitbefund, Abschluss" },
  { nr: 7, key: "bilanz", label: "Bilanz", profil: "projektmanager", modul: "Projekte, Statistik" },
].map(Object.freeze));

/** Les 8 conditions (concept ch. 3) et les règles de la file qui les portent. `stunden: false` : condition de gestion. */
export const BEDINGUNGEN = Object.freeze([
  { key: "person_regel", label: "Person in Regel", profil: "verwaltung", regeln: ["pflicht_vor_einsatz", "nachweis_laeuft_ab", "ma_nicht_planbar"], stunden: true },
  { key: "einweisung", label: "Person eingewiesen", profil: "qm", regeln: ["einweisung_fehlt"], stunden: true },
  { key: "fahrzeug", label: "Fahrzeug und Fahrer", profil: "fuhrpark", regeln: ["fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab", "fahrzeug_bedarf"], stunden: true },
  { key: "fahrt", label: "Fahrt", profil: "fahrgemeinschaft", regeln: ["fahrt_nach_planaenderung"], stunden: true },
  { key: "unterkunft", label: "Unterkunft", profil: "unterkunft", regeln: ["unterkunft_fehlt"], stunden: true },
  { key: "material", label: "Material", profil: "material", regeln: ["material_nicht_bereit", "material_rueckgabe_ueberfaellig", "bestand_niedrig"], stunden: true },
  { key: "kraftstoff", label: "Kraftstoff", profil: "kraftstoff", regeln: ["kraftstoff_offen", "beleg_fehlt"], stunden: false },
  { key: "system", label: "System", profil: "master", regeln: [], stunden: false },
].map(Object.freeze));

const R1 = (x) => Math.round(x * 10) / 10;
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

// ------------------------------------------------------------
//  ① LA CHAÎNE : pertes, écart, goulot.
// ------------------------------------------------------------
/**
 * @param messung { glieder: { [nr]: { stunden:number|null, quelle?, stand?, geschaetzt? } } }
 * @returns { glieder:[{nr,key,label,profil,stunden,wirksam,verlust,gemessen,quelle,stand,geschaetzt}], basis, ende, luecke, engpass, vollstaendig }
 *   `wirksam` : la valeur bornée par le maillon mesuré précédent ; `verlust` : sa perte (0 si non mesuré).
 *   Invariant : luecke === Σ verlust === basis − ende (aucun double compte, rien n'échappe).
 */
export function ketteRechnen(messung = {}) {
  const roh = (messung && messung.glieder) || {};
  let vorher = null;   // la dernière valeur mesurée (bornée)
  const glieder = GLIEDER.map((g) => {
    const m = roh[g.nr] || {};
    const h = zahl(m.stunden);
    const gemessen = h !== null && h >= 0;
    let wirksam = null, verlust = 0;
    if (gemessen) {
      wirksam = vorher === null ? h : Math.min(h, vorher);
      verlust = vorher === null ? 0 : R1(vorher - wirksam);
      vorher = wirksam;
    }
    return { ...g, stunden: gemessen ? R1(h) : null, wirksam: wirksam === null ? null : R1(wirksam), verlust, gemessen,
      quelle: m.quelle || null, stand: m.stand || null, geschaetzt: m.geschaetzt === true };
  });
  const gem = glieder.filter((g) => g.gemessen);
  const basis = gem.length ? gem[0].wirksam : null;
  const ende = gem.length ? gem[gem.length - 1].wirksam : null;
  const luecke = gem.length ? R1(glieder.reduce((s, g) => s + g.verlust, 0)) : null;
  let engpass = null;
  for (const g of glieder) if (g.verlust > 0 && (!engpass || g.verlust > engpass.verlust)) engpass = g;
  return { glieder, basis, ende, luecke, engpass: engpass ? engpass.nr : null, vollstaendig: gem.length === GLIEDER.length };
}

/** La chaîne de plusieurs projets, additionnée maillon par maillon ; l'écart général = Σ des écarts des projets. */
export function ketteSumme(jeProjekt = {}) {
  const projekte = Object.entries(jeProjekt).map(([projekt, messung]) => ({ projekt, ...ketteRechnen(messung) }));
  const glieder = GLIEDER.map((g) => {
    const teile = projekte.map((p) => p.glieder[g.nr - 1]);
    const gemessen = teile.some((t) => t.gemessen);
    return { ...g, gemessen, stunden: gemessen ? R1(teile.reduce((s, t) => s + (t.stunden || 0), 0)) : null,
      wirksam: gemessen ? R1(teile.reduce((s, t) => s + (t.wirksam || 0), 0)) : null,
      verlust: R1(teile.reduce((s, t) => s + t.verlust, 0)),
      geschaetzt: teile.some((t) => t.geschaetzt),
      stand: teile.map((t) => t.stand).filter(Boolean).sort()[0] || null,   // la plus ancienne : la fraîcheur d'une somme est celle de sa part la plus vieille
      quelle: teile.map((t) => t.quelle).find(Boolean) || null,
      jeProjekt: projekte.filter((p) => p.glieder[g.nr - 1].verlust > 0)
        .map((p) => ({ projekt: p.projekt, verlust: p.glieder[g.nr - 1].verlust })).sort((a, b) => b.verlust - a.verlust) };
  });
  const luecke = projekte.length ? R1(projekte.reduce((s, p) => s + (p.luecke || 0), 0)) : null;
  let engpass = null;
  for (const g of glieder) if (g.verlust > 0 && (!engpass || g.verlust > engpass.verlust)) engpass = g;
  return { glieder, luecke, engpass: engpass ? engpass.nr : null, projekte };
}

// ------------------------------------------------------------
//  ② LA FRAÎCHEUR : chaque valeur montre son âge ; trop vieille, elle se dit « veraltet ».
// ------------------------------------------------------------
export const FRISCH_STUNDEN = 24;
export function frische(stand, jetzt = new Date(), grenzeStunden = q1FristWirkt("veraltet", "messung", FRISCH_STUNDEN, { einheit: "stunden" })) {   // Q1 #66 : AUS, 24 h
  const t = stand ? Date.parse(stand) : NaN;
  const j = jetzt instanceof Date ? jetzt.getTime() : Date.parse(jetzt);
  if (!Number.isFinite(t) || !Number.isFinite(j)) return { stufe: "unbekannt", minuten: null };
  const min = Math.max(0, Math.round((j - t) / 60000));
  return { stufe: min > grenzeStunden * 60 ? "veraltet" : "frisch", minuten: min };
}
export function frischeText(f) {
  if (!f || f.minuten == null) return "Stand unbekannt";
  if (f.minuten < 2) return "gerade eben";
  if (f.minuten < 60) return `vor ${f.minuten} Min.`;
  const h = Math.round(f.minuten / 60);
  if (h < 48) return `vor ${h} Std.`;
  return `vor ${Math.round(h / 24)} Tagen`;
}

// ------------------------------------------------------------
//  ③ LE SOLL : six sources, dans l'ordre ; l'origine toujours dite.
// ------------------------------------------------------------
export const SOLL_QUELLEN = Object.freeze([
  { rang: 1, key: "leitung", label: "Von der Leitung festgelegt" },
  { rang: 2, key: "vertrag", label: "Aus dem Vertrag (LV)" },
  { rang: 3, key: "fristen", label: "Aus bekannten Fristen" },
  { rang: 4, key: "gesamt", label: "Aus dem Gesamt-Soll abgeleitet" },
  { rang: 5, key: "historie", label: "Bester gehaltener Wert (Historie)" },
  { rang: 6, key: "start", label: "Startwert des Konzepts" },
].map(Object.freeze));

/** Le premier candidat présent dans l'ordre des rangs. `kandidaten` : { leitung, vertrag, fristen, gesamt, historie, start }. */
export function sollAbleiten(kandidaten = {}) {
  for (const q of SOLL_QUELLEN) {
    const c = kandidaten[q.key];
    const w = c && typeof c === "object" ? zahl(c.wert) : zahl(c);
    if (w !== null) return { wert: w, quelle: q.key, rang: q.rang, label: q.label, stand: (c && c.stand) || null, bestaetigt: !!(c && c.bestaetigt) };
  }
  return null;
}

/**
 * Historie : la médiane des meilleures semaines (quatre au plus) sur les douze dernières (le meilleur niveau DÉJÀ tenu).
 * JUMEAU-3 24.12.2026 (ordre du Chef : aucun plafond inventé ; COORD 17:38) : elle parle dès deux semaines ; l'écran dit alors « aus 2 Wochen ».
 */
export function historienSoll(werte = [], { hoeherBesser = true } = {}) {
  const w = (Array.isArray(werte) ? werte : []).slice(-12).map(zahl).filter((x) => x !== null);
  if (w.length < 2) return null;   // une seule semaine n'est pas encore un niveau tenu : la source suivante (Startwert) prend la main
  const beste = w.sort((a, b) => (hoeherBesser ? b - a : a - b)).slice(0, 4).sort((a, b) => a - b), m = beste.length;
  return Math.round(((beste[(m - 1) >> 1] + beste[m >> 1]) / 2) * 10000) / 10000;   // une part (0..1) : quatre décimales, pas un dixième
}
/** Combien de semaines portent ce niveau : 2, 3 ou 4 ; 0 quand il n'y en a pas. */
export function historienWochen(werte = []) {
  const n = (Array.isArray(werte) ? werte : []).slice(-12).map(zahl).filter((x) => x !== null).length;
  return n < 2 ? 0 : Math.min(4, n);
}

/** Le Soll général descendu à un maillon : la part visée (0..1) appliquée au maillon 1 mesuré. */
export function sollJeGlied(basis, anteil) {
  const b = zahl(basis), a = zahl(anteil);
  return b === null || a === null ? null : R1(b * a);
}

/** Startwerte (concept ch. 11) : la part des heures beauftragées qui doit atteindre chaque maillon. */
export const STARTWERTE = Object.freeze({ 2: 1, 3: 0.97, 4: 0.97, 5: 0.95, 6: 0.95, 7: 0.95 });

// ------------------------------------------------------------
//  ④ LA MESURE depuis les données réelles de l'app (Wochenplan, magasin des LN). Aucune saisie.
// ------------------------------------------------------------
const txt = (v) => (v == null ? "" : String(v)).trim();
const LN_BELEGT = new Set(["akzeptiert", "unterschrieben", "abgeleitet"]);
const sidVon = (week, e) => {
  const b = week && Array.isArray(week.blocks) ? week.blocks[e.block] : null;
  const d = b && b.days ? b.days[e.tag] : null;
  return d && d.sid ? String(d.sid) : null;
};

/**
 * Mesure la chaîne d'UNE semaine du plan, par chantier (projet = titre du bloc), sur les jours ÉCHUS (≤ `bis`).
 * Les jours à venir ne perdent rien : ils ne sont pas encore dus.
 *   1 Beauftragt   = toutes les Schichten du plan, Ausfälle compris (« Kein Bestellung » exclu). Un besoin encore sans
 *                    personne n'est pas une ligne du plan : il n'est pas mesuré ici (dit dans le rapport) ;
 *   2 Geplant      = les Schichten qui comptent (geplanteSchicht : ni stornierte ni Ausfall) ;
 *   3 Bestätigt    = posées et confirmées (ou sans confirmation exigée) ;
 *   4 Durchgeführt = constatées « durchgeführt » ;
 *   5 Nachgewiesen = confirmée ET un LN présent pour la case (ou LN non exigé), bornée par le maillon 4 — nécessite `lnState` ;
 *   4 n'est mesuré que si la Durchführung est lue (voir plus bas) ;
 *   6, 7           = non mesurés ici (null).
 * @returns { jeProjekt: { [baustelle]: messung }, einsaetze: [{ e, sid, iso, stunden, baustelle, geplant }] }
 */
export function wocheMessen(week, { lnState = null, bis = null, stand = null, durchfuehrungGelesen = null, antwortenGelesen = !antwortenUngelesen() } = {}) {
  const jeProjekt = {};
  const einsaetze = [];
  if (!week || !Array.isArray(week.blocks)) return { jeProjekt, einsaetze };
  const lnGelesen = !!(lnState && typeof lnState === "object") && !(leseFehlerFuer("state:ln") && !Object.keys(lnState).length);
  // La Durchführung vient d'un état que l'app charge (lib/woche.js) : sans lui, `durchgefuehrt` vaut false partout —
  // une fausse perte. Lue si l'appelant le dit, ou si une Schicht porte un constat (durchgefuehrt / konstatOffen).
  let durchGelesen = durchfuehrungGelesen === true; const nochOffen = offenPruefer(bis);   // PLAN 1222 (fix:ein_fenster_1222) ; AUS : null
  for (const e of weekEinsaetze(week)) {
    if (e && (e.durchgefuehrt === true || e.konstatOffen === true)) durchGelesen = true;
    const d = dayDate(week.monday, e.tag);
    const iso = d ? isoDay(d) : null;
    if (!iso || (bis && iso > bis) || (nochOffen && nochOffen(iso, e.von, e.bis))) continue;
    const stunden = (Number(e.net) || 0) / 60;
    if (stunden <= 0) continue;
    const bst = txt(e.baustelle) || "—";
    if (istKeinName(e.name)) continue;   // « Kein Bestellung » : rien n'a été commandé ce jour-là
    const geplant = geplanteSchicht(e);
    const bestaetigt = schichtBestaetigt(e, geplant);
    const durch = bestaetigt && e.durchgefuehrt === true;
    let nachgewiesen = false;
    if (bestaetigt && lnGelesen) {   // borné ensuite par le maillon 4 (ketteRechnen) : jamais une heure prouvée deux fois
      const rec = lnState[`${e.weekTag}|${e.block}|${e.tag}`];
      const st = rec && typeof rec === "object" ? txt(rec.st) : "";
      nachgewiesen = e.ln === true /* case « LN » cochée : aucun LN exigé */ || LN_BELEGT.has(st);
    }
    const p = (jeProjekt[bst] ||= { glieder: {} });
    const add = (nr, h, quelle) => { const g = (p.glieder[nr] ||= { stunden: 0, quelle, stand }); g.stunden += h; };
    add(1, stunden, "Wochenplan (alle Schichten, auch Ausfälle)");
    add(2, geplant ? stunden : 0, "Wochenplan");
    add(3, bestaetigt ? stunden : 0, "Bestätigungen");
    add(4, durch ? stunden : 0, "Durchführung");   // retiré plus bas si la Durchführung n'est pas lue
    if (lnGelesen) add(5, nachgewiesen ? stunden : 0, "Leistungsnachweise");
    einsaetze.push({ e, sid: sidVon(week, e), iso, stunden, baustelle: bst, geplant });
  }
  if (durchfuehrungGelesen !== true && !durchGelesen) for (const p of Object.values(jeProjekt)) delete p.glieder[4];   // « nicht gemessen »
  // 23.12. : les réponses non lues → tout paraît « unbestätigt ». Les maillons 3 à 5 en dépendent : non mesurés, jamais « 0 von 255 Std. ».
  if (!antwortenGelesen) for (const p of Object.values(jeProjekt)) for (const nr of [3, 4, 5]) delete p.glieder[nr];
  return { jeProjekt, einsaetze };
}

/** Plusieurs semaines : les mesures par chantier s'additionnent. */
export function wochenMessen(weeks = [], opt = {}) {
  const jeProjekt = {};
  const einsaetze = [];
  for (const w of weeks || []) {
    const m = wocheMessen(w, opt);
    einsaetze.push(...m.einsaetze);
    for (const [k, v] of Object.entries(m.jeProjekt)) {
      const z = (jeProjekt[k] ||= { glieder: {} });
      for (const [nr, g] of Object.entries(v.glieder)) {
        const t = (z.glieder[nr] ||= { stunden: 0, quelle: g.quelle, stand: g.stand });
        t.stunden += g.stunden;
      }
    }
  }
  return { jeProjekt, einsaetze };
}

// ------------------------------------------------------------
//  ⑤ LES CONDITIONS : les faits de la file, traduits en heures bloquées quand ils se relient au plan.
// ------------------------------------------------------------
/**
 * @param faelle  la file (entscheidungen / Kompass) : [{ regel, sid?, baustelle?, tag?, person?, anzahl? }]
 * @param einsaetze  wocheMessen(...).einsaetze
 * @returns [{ key, label, profil, faelle, stunden:number|null, einheit }]  — `stunden` null : condition de gestion.
 */
// ------------------------------------------------------------
//  HF1 (13.12, lignes C #35 #36 #37 #41 — clé fix:stundenkette_wahrheit_1213) : UN SEUL LECTEUR « ce fait bloque cette
//  Schicht », pour la vue d'hier (bedingungenMessen) et la Kette der Stunde (bedingungenWahr).
//   · comme hier : la `sid`, ou chantier + jour (+ personne) ;
//   · clé AN : les Schichten que le fait NOMME (`betroffen` : sid, ou jour + chantier/personne) — un Nachweis qui expire
//     bloque TOUTES les Schichten qu'il touche, plus seulement la première ; un permis, celles où la personne conduit ;
//   · clé AN : une personne « nicht planbar » sans jour ni Schicht bloque ses Schichten planifiées de la fenêtre ;
//   · clé AN : Kraftstoff se convertit en heures dès que le fait nomme sa Schicht (hier : toujours en Fälle).
//  Clé éteinte : exactement la règle d'hier.
// ------------------------------------------------------------
const WAHRHEIT = "fix:stundenkette_wahrheit_1213";
const wahrAn = () => { try { return schalterAn(WAHRHEIT) === true; } catch { return false; } };
const PERSON_REGELN = new Set(["ma_nicht_planbar"]);
const tagVon = (t) => String(t == null ? "" : t).slice(0, 10);
/** La condition se compte-t-elle en heures ? (clé AN : Kraftstoff aussi) */
export function bedingungInStunden(b, an = wahrAn()) { return !!(b && (b.stunden || (an && b.key === "kraftstoff"))); }
/** Le fait `f` bloque-t-il la Schicht `x` (une entrée de wocheMessen : { sid, baustelle, iso, e }) ? */
export function faktTrifft(f, x, an = wahrAn()) {
  if (!f || !x) return false;
  if (f.sid && x.sid === String(f.sid)) return !an || !txt(f.person) || txt(x.e && x.e.name) === txt(f.person);   // clé AN : un fait nominatif, sa personne seule
  if (!f.sid && f.baustelle && f.tag && x.baustelle === txt(f.baustelle) && x.iso === tagVon(f.tag) && (!f.person || txt(x.e && x.e.name) === txt(f.person))) return true;
  if (!an) return false;
  const nennt = Array.isArray(f.betroffen) ? f.betroffen.filter((z) => z && typeof z === "object") : [];
  for (const z of nennt) {
    const wer = txt(z.name || z.person || f.person);   // la Schicht (sid) porte tout le trupp : un fait nominatif ne bloque que SA personne
    if (z.sid) { if (x.sid === String(z.sid) && (!wer || txt(x.e && x.e.name) === wer)) return true; continue; }
    if (z.tag && x.iso === tagVon(z.tag) && (!z.baustelle || x.baustelle === txt(z.baustelle)) && (wer ? txt(x.e && x.e.name) === wer : !!z.baustelle)) return true;
  }
  return PERSON_REGELN.has(f.regel) && !!txt(f.person) && !f.sid && !f.tag && !f.baustelle && !nennt.length && txt(x.e && x.e.name) === txt(f.person);
}

export function bedingungenMessen(faelle = [], einsaetze = []) {
  const geplant = einsaetze.filter((x) => x.geplant);
  const q1 = q1KonzeptAn();   // Q1 #42 (zwilling:q1_konzept_1213) : System = « konto_fehlt », en heures bloquées ; AUS : rien
  const an = wahrAn();   // HF1 lignes C : le lecteur commun (betroffen, personne, Kraftstoff) ; AUS : la règle d'hier
  return BEDINGUNGEN.map((b0) => {
    const b = q1 && b0.key === "system" ? { ...b0, regeln: SYSTEM_REGELN, stunden: true } : b0;
    // correctif 13.12 (audit A) : une condition sans règle (System) n'est pas mesurée — « nicht gemessen », jamais « in Ordnung »
    if (!b.regeln.length) return { key: b.key, label: b.label, profil: b.profil, faelle: null, stunden: null, einheit: null, gemessen: false };
    const eigene = (faelle || []).filter((f) => f && b.regeln.includes(f.regel) && !f.nichtGemessen && f.sperre !== false);   // 23.12 : un papier dont la source dit « aucune Sperre activée » ne bloque aucune heure
    let stunden = 0, verbunden = 0;
    const gezaehlt = new Set(); const jeSchicht = {};
    for (const f of eigene) {
      const treffer = an ? geplant.filter((x) => faktTrifft(f, x, true)) : geplant.filter((x) => (f.sid && x.sid === String(f.sid))
        || (!f.sid && f.baustelle && f.tag && x.baustelle === f.baustelle && x.iso === String(f.tag).slice(0, 10)
          && (!f.person || txt(x.e.name) === txt(f.person))));
      if (treffer.length) verbunden += 1;
      for (const x of treffer) if (!gezaehlt.has(x.e.id)) { gezaehlt.add(x.e.id); stunden += x.stunden; jeSchicht[x.e.id] = x.stunden; }   // une heure bloquée deux fois ne compte qu'une fois
    }
    const faelleZahl = eigene.reduce((s, f) => s + (Number(f.anzahl) || 1), 0);
    return { key: b.key, label: b.label, profil: b.profil, faelle: faelleZahl,
      stunden: bedingungInStunden(b, an) && verbunden ? R1(stunden) : null, einheit: bedingungInStunden(b, an) && verbunden ? "h" : "Fälle", ...(stundenEinmalAn() ? { schichten: jeSchicht } : {}) };
  });
}

/** Correctif 13.12 (audit A) — UNE CONDITION BLOQUE DES HEURES À VENIR. Les Schichten sur lesquelles se mesurent les
 *  conditions : d'aujourd'hui (compris) aux 4 semaines suivantes, SÉPARÉMENT de la chaîne (qui ne compte que le passé,
 *  `bis: heute`). `weeks` : le plan lu (semaine en cours, précédente et les 4 suivantes). */
export const BEDINGUNG_TAGE = 28;
export function bedingungsEinsaetze(weeks = [], heute = "", opt = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(heute || ""))) return [];
  const bis = new Date(`${heute}T12:00:00Z`); bis.setUTCDate(bis.getUTCDate() + bedingungVorlauf());   // HF1 ligne 12 : la Frist « bedingung_vorlauf » (clé AUS : 28 = BEDINGUNG_TAGE)
  const ende = bis.toISOString().slice(0, 10);
  return wochenMessen(weeks, { ...opt, bis: ende }).einsaetze.filter((x) => x.iso >= heute && x.iso <= ende);
}
import { stundenEinmalAn } from "./leitstand/stundenEinmalSchalter.js"; import { q1FristWirkt } from "./leitstand/fristenWirken.js";   // Z1 HF2 Q1 ② (zwilling:q1_konzept_1213) — import en bas
