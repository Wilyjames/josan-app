// ============================================================
//  ZWILLING · LOT L « APPRENDRE » (M10, 03.12 ; clé CLIENT seule zwilling:lernen_1203, AUS ; spécification
//  travail/M3/JUMEAU-SUITE-1203.md, fenêtre 1, plan validé par M3). Le jumeau PROPOSE, il n'applique jamais :
//   (a) un DÉLAI depuis la médiane mesurée — seulement pour une étape qui a au moins 5 cas mesurés (LERN_MIN_FAELLE) ;
//   (b) des PALIERS D'ESCALADE en brouillon (Erinnerung → Vertretung → Leitung) pour une étape souvent hors délai ;
//   (c) une ÉTAPE DÉPLAÇABLE : une étape de l'Einsatzleitung qui pourrait passer à Sicherung ou Fuhrpark — INDICE seulement.
//  Chaque proposition devient un brouillon (zwillingEntwurf.js) que la Leitung tend au lot R (simuler → übernehmen) ; ici,
//  rien n'est écrit, rien n'est lu de neuf : la mesure (netz_messung(30), déjà lue par le Cockpit sous zwilling:messung_1203)
//  et les modèles / fonctions que l'onglet a déjà.
//  GARDE-FOUS (paie / argent) : une étape classée Lohn ou Geld — par le catalogue (katalog.js), par la fonction Lohn, ou par
//  un mot du libellé (liste prudente : dans le doute, protégée) — ne reçoit jamais d'escalade au-delà du 1er palier
//  (« Erinnerung ») ni de déplacement. Aucune donnée de paie n'est lue : des ids, des titres d'étapes, des nombres de jours.
//  Calcul pur, borné (au plus 50 étapes mesurées, LERN_MAX lignes par liste), mémoïsé par l'écran ; aucun nom de personne.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { katalogSchritte } from "../../lib/zwilling/katalog.js";
import { PALIER_NAMEN } from "../../lib/zwilling/reglerSimulation.js";
import { FRIST_WERKTAGE_MAX } from "./ablauf.js";
import { tagesberichtNetzAn, wasWaereDarf } from "./schalter.js";
import { entwurfNeu } from "./zwillingEntwurf.js";
import { zwillingEskalationAn } from "./zwillingEskalation.js";   // lot G2 (M10 04.12)

export const LERNEN_SCHALTER = "zwilling:lernen_1203";
/** La clé (seul « an » allume ; absente, « aus », « AN », carte illisible : faux), en plus de `tagesbericht:netz`. */
export function lernenAn() {
  try { return tagesberichtNetzAn() && schalterAn(LERNEN_SCHALTER) === true; } catch { return false; }
}
/** La garde PAR RÔLE : le même juge que « Was wäre, wenn? » (istAdmin : GF / Administration). */
export function lernenDarf(drole) { return wasWaereDarf(drole); }
/** Clé ET rôle : la carte existe-t-elle pour ce compte ? */
export function lernenSichtbar(ich) { return lernenAn() && lernenDarf(ich && ich.drole); }

export const LERN_MIN_FAELLE = 5;          // (a) « ≥ 5 cas mesurés »
export const LERN_ANTEIL_MAX = 80;         // (b) une étape à moins de 80 % dans le délai reçoit un brouillon d'escalade
export const LERN_MAX = 5;                 // lignes montrées par liste ; le reste : « und n weitere »
export const LERN_MAX_MESSUNG = 50;        // la mesure rend au plus 50 étapes ; au-delà, ignoré
export const ESKALATION_VOLL = Object.freeze(PALIER_NAMEN.slice(0, 3));   // erinnerung → vertretung → leitung
export const ESKALATION_SCHUTZ = Object.freeze(PALIER_NAMEN.slice(0, 1)); // Lohn / Geld : le 1er palier seulement
/** lot G2 (M10 04.12), clé zwilling:eskalation_1204 AN : la chaîne RÉELLE proposée depuis le retard mesuré (jours ouvrés après
 *  l'échéance). verzug = max(1, médiane − délai) ; Erinnerung après 1 ; Vertretung après max(2, verzug) ; Leitung après
 *  max(Vertretung + 1, 2 · verzug) ; plafond 60 (le serveur). Lohn / Geld : Erinnerung après 1, rien d'autre. AUS : null. */
export const KETTE_MAX_WT = 60;
export function ketteAusMessung({ median_wt = null, frist_werktage = null, lohnGeld: lg = false } = {}) {
  if (lg) return [{ palier: "erinnerung", nach_werktagen: 1 }];
  const verzug = Number.isInteger(median_wt) && Number.isInteger(frist_werktage) ? Math.max(1, median_wt - frist_werktage) : 1;
  const vertretung = Math.min(Math.max(2, verzug), KETTE_MAX_WT - 1);
  const leitung = Math.min(Math.max(vertretung + 1, 2 * verzug), KETTE_MAX_WT);
  return [{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "vertretung", nach_werktagen: vertretung }, { palier: "leitung", nach_werktagen: leitung }];
}
export const VON_FUNKTION = "einsatzleitung";
export const ZIEL_FUNKTIONEN = Object.freeze(["sicherung", "fuhrpark_uebergabe"]);

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (v) => (Array.isArray(v) ? v.filter(istObj) : []);
const ganz = (v) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
const klein = (s) => txt(s).toLowerCase().normalize("NFKC");

// Les mots (prudents : dans le doute, protégé). Lohn : la paie et ce qui y mène ; Geld : un paiement, un remboursement.
const LOHN_WORT = /lohn|löhne|loehne|gehalt|gehält|vorschuss|spesen|überstund|ueberstund|uberstund|zuschlag|zulage|prämie|praemie|urlaub|krank|arbeitsunf|(^|[^a-zäöü])au([^a-zäöü]|$)|abrechnung|stundenzettel|stundennachweis|zeitausgleich|auslöse|ausloese|tagegeld|payroll|paie|salaire|wypłat|wyplat/;
const GELD_WORT = /geld|zahlung|zahlen|bezahl|erstatt|rechnung|kasse|kosten|auslage|rückzahl|rueckzahl|gutschrift|überweis|ueberweis|mahnung|budget|preis|bußgeld|bussgeld|strafzettel|kaution|miete|euro|€/;
// « plan » : le Wochenplan reste à l'Einsatzleitung (garde-fou du serveur) — jamais proposé au déplacement
const PLAN_WORT = /wochenplan|plansperre|einsatzplan|planen|planung|schichtplan|(^|[^a-z])kw([^a-z]|$)/;
// (c) les mots qui désignent la fonction cible
const ZIEL_WORT = Object.freeze({
  sicherung: /sicherung|absicher|absperr|schild|beschild|bake|leitkegel|verkehr|vzp|(^|[^a-z])rsa([^a-z]|$)|warnleuchte|ampel/,
  fuhrpark_uebergabe: /fahrzeug|fuhrpark|kfz|pkw|lkw|transporter|(^|[^a-z])bus([^a-z]|$)|tank|kraftstoff|schlüssel|schluessel|werkstatt|reifen|tüv|tuev|führerschein|fuehrerschein|fahrer|fahrten/,
});

const aktiv = (modelle) => liste(modelle).filter((m) => m.id && !m.archiviert && !m.archiviert_am);
const funktionName = (funktionen, id) => txt((liste(funktionen).find((f) => f.id === id) || {}).name);
const fnAktiv = (funktionen, id) => liste(funktionen).some((f) => f.id === id && !f.archiviert_am && !f.archiviert);

/** Les garde-fous d'une étape (tableau, sans doublon) : ceux du catalogue (paie, geld, person, signatur, kunde, unumkehrbar),
 *  la fonction Lohn (`personal_lohn`, ou un id qui contient « lohn »), et les mots du libellé (Ablauf, étape, fonction). */
export function schrittSchutz({ ablaufId, nr, modell = null, schritt = null, funktionen = [] } = {}) {
  const set = new Set();
  const kat = katalogSchritte(ablaufId).find((s) => s.seite === "modell" && s.nr === nr);
  for (const k of (kat && Array.isArray(kat.schutz) ? kat.schutz : [])) set.add(k);
  const fid = txt(schritt && schritt.funktion_id);
  if (/lohn/.test(fid)) set.add("paie");
  const worte = klein([modell && modell.name, ablaufId, schritt && schritt.titel, funktionName(funktionen, fid)].filter(Boolean).join(" "));
  if (LOHN_WORT.test(worte)) set.add("paie");
  if (GELD_WORT.test(worte)) set.add("geld");
  if (PLAN_WORT.test(worte)) set.add("plan");
  return [...set].sort();
}
const lohnGeld = (schutz) => schutz.includes("paie") || schutz.includes("geld");

/** La mesure lisible ? (forme de netz_messung : tage entier, schritte tableau) */
export function messungLesbar(m) {
  return istObj(m) && typeof m.fehler !== "string" && ganz(m.tage) !== null && Array.isArray(m.schritte);
}
/** Les étapes mesurées (≤ 50), avec leur modèle ACTIF et l'étape du modèle ; une étape inconnue ou archivée est ignorée. */
function gemessen(messung, modelle) {
  const nachId = new Map(aktiv(modelle).map((m) => [m.id, m]));
  const out = [];
  for (const x of liste(messung.schritte).slice(0, LERN_MAX_MESSUNG)) {
    const m = nachId.get(txt(x.ablauf_id));
    if (!m || !Number.isInteger(x.nr)) continue;
    const s = liste(m.schritte).find((y) => Number(y.nr) === x.nr);
    if (!s) continue;
    out.push({ x, m, s });
  }
  return out;
}
const beleg = (x, tage) => ({ n: ganz(x.n), median_wt: ganz(x.median_wt), mit_frist: ganz(x.mit_frist), im_soll: ganz(x.im_soll), tage });
const nachN = (a, b) => (b.beleg.n || 0) - (a.beleg.n || 0) || a.ablaufId.localeCompare(b.ablaufId) || a.nr - b.nr;

/** (a) Propositions de délai : étape à ≥ `min` cas, médiane connue ; délai proposé = la médiane (0…30 jours ouvrés, les bornes
 *  du serveur — R4 de la revue M3 : 0 comme le serveur), seulement s'il diffère du délai actuel (Frist 0 + médiane 0 : rien).
 *  Étape Lohn / Geld : proposée quand même (un délai ne monte aucun niveau), marquée `lohnGeld` (« nur Vorschlag, Leitung
 *  entscheidet » — réponse M3 n° 3). → { gelesen, liste, weitere } ; liste : { ablaufId, nr, ablaufName, titel, funktionId, alt,
 *  neu, lohnGeld, beleg, entwurf }. Mesure illisible : { gelesen: false, liste: [] }. */
export function fristVorschlaege({ messung, modelle = [], funktionen = [], min = LERN_MIN_FAELLE, max = LERN_MAX } = {}) {
  if (!messungLesbar(messung)) return { gelesen: false, liste: [], weitere: 0 };
  const alle = [];
  for (const { x, m, s } of gemessen(messung, modelle)) {
    const n = ganz(x.n); const med = ganz(x.median_wt); const alt = ganz(s.frist_werktage);
    if (n === null || n < min || med === null || alt === null) continue;
    const neu = Math.min(Math.max(med, 0), FRIST_WERKTAGE_MAX);   // R4 (M3) : borne basse 0 comme le serveur (hier : 1)
    if (neu === alt) continue;
    const b = beleg(x, messung.tage);
    const lohnGeldHier = lohnGeld(schrittSchutz({ ablaufId: m.id, nr: x.nr, modell: m, schritt: s, funktionen }));
    alle.push({ ablaufId: m.id, nr: x.nr, ablaufName: txt(m.name), titel: txt(s.titel), funktionId: txt(s.funktion_id) || null, alt, neu, lohnGeld: lohnGeldHier, beleg: b,
      entwurf: entwurfNeu({ art: "frist", ablaufId: m.id, nr: x.nr, wert: neu, quelle: "lernen", alt, beleg: { median_wt: b.median_wt, n: b.n, tage: b.tage } }) });
  }
  alle.sort(nachN);
  return { gelesen: true, liste: alle.slice(0, max), weitere: Math.max(0, alle.length - max) };
}

/** (b) Brouillons d'escalade : étape à ≥ `min` cas AVEC délai, dont moins de `anteilMax` % ont fini dans le délai. Paliers
 *  proposés : Erinnerung → Vertretung → Leitung ; étape Lohn / Geld : Erinnerung seulement (jamais au-delà du 1er palier).
 *  → { gelesen, liste, weitere } ; liste : { ablaufId, nr, ablaufName, titel, anteil, paliers, schutz, beleg, entwurf }. */
export function eskalationVorschlaege({ messung, modelle = [], funktionen = [], min = LERN_MIN_FAELLE, anteilMax = LERN_ANTEIL_MAX, max = LERN_MAX } = {}) {
  if (!messungLesbar(messung)) return { gelesen: false, liste: [], weitere: 0 };
  const alle = [];
  const echt = zwillingEskalationAn();   // lot G2 : une seule lecture de la clé par appel
  for (const { x, m, s } of gemessen(messung, modelle)) {
    const mf = ganz(x.mit_frist); const im = ganz(x.im_soll);
    if (mf === null || im === null || mf < min || im > mf) continue;
    const anteil = Math.round((im / mf) * 100);
    if (anteil >= anteilMax) continue;
    const schutz = schrittSchutz({ ablaufId: m.id, nr: x.nr, modell: m, schritt: s, funktionen });
    const paliers = lohnGeld(schutz) ? [...ESKALATION_SCHUTZ] : [...ESKALATION_VOLL];
    const b = beleg(x, messung.tage);
    const kette = echt ? ketteAusMessung({ median_wt: b.median_wt, frist_werktage: ganz(s.frist_werktage), lohnGeld: lohnGeld(schutz) }) : null;   // lot G2
    alle.push({ ablaufId: m.id, nr: x.nr, ablaufName: txt(m.name), titel: txt(s.titel), anteil, paliers, schutz, beleg: b, ...(kette ? { kette } : {}),   // lot G2
      entwurf: entwurfNeu({ art: "eskalation", ablaufId: m.id, nr: x.nr, wert: kette || paliers, quelle: "lernen", beleg: { n: b.n, mit_frist: mf, im_soll: im, anteil, tage: b.tage, ...(kette && b.median_wt !== null ? { median_wt: b.median_wt } : {}) } }) });   // lot G2 : kette ||
  }
  alle.sort((a, b) => a.anteil - b.anteil || nachN(a, b));
  return { gelesen: true, liste: alle.slice(0, max), weitere: Math.max(0, alle.length - max) };
}

/** (c) ÉTAPES DÉPLAÇABLES — INDICE (partagé avec l'écran « Entlastung Einsatzleitung », lot QV-2).
 *  Une étape est candidate si, et seulement si :
 *   1. son Ablauf est actif et l'étape est portée par la fonction `von` (défaut « einsatzleitung ») ;
 *   2. elle n'a AUCUN garde-fou (schrittSchutz vide : ni Lohn, ni Geld, ni Wochenplan, ni personne / signature / client /
 *      irréversible du catalogue) ;
 *   3. une fonction cible de `nach` existe et est active, choisie dans cet ordre : un MOT du libellé de l'étape (ZIEL_WORT,
 *      grund « wort ») ; sinon la fonction cible qui porte déjà une AUTRE étape du même Ablauf, la plus proche en numéro
 *      (grund « nachbar ») ; sinon pas candidate ;
 *   4. `minFaelle` > 0 : la mesure est lisible et l'étape a au moins `minFaelle` cas mesurés (la preuve) ; `minFaelle` = 0 :
 *      toutes les étapes, la preuve quand elle existe (beleg.n null sinon).
 *  → { gelesen, liste, weitere } ; gelesen = la mesure a été lue (faux : mesure illisible ou absente) ; liste triée par cas
 *  mesurés décroissants : { ablaufId, nr, ablaufName, titel, von, nach, nachName, grund, beleg: { n, median_wt, mit_frist,
 *  im_soll, tage, von_offen, von_ueberfaellig, von_median_wt, nach_offen, nach_ueberfaellig, nach_median_wt }, entwurf }. */
export function verschiebbareSchritte({ modelle = [], funktionen = [], messung = null, von = VON_FUNKTION, nach = ZIEL_FUNKTIONEN,
  minFaelle = LERN_MIN_FAELLE, max = LERN_MAX } = {}) {
  const gelesen = messungLesbar(messung);
  if (minFaelle > 0 && !gelesen) return { gelesen: false, liste: [], weitere: 0 };
  const ziele = (Array.isArray(nach) ? nach : []).filter((z) => fnAktiv(funktionen, z));
  if (!ziele.length) return { gelesen, liste: [], weitere: 0 };
  const mess = new Map(gelesen ? liste(messung.schritte).slice(0, LERN_MAX_MESSUNG).map((x) => [`${txt(x.ablauf_id)}#${x.nr}`, x]) : []);
  const fn = new Map(gelesen ? liste(messung.funktionen).map((f) => [txt(f.funktion_id), f]) : []);
  const alle = [];
  for (const m of aktiv(modelle)) {
    const schritte = liste(m.schritte);
    for (const s of schritte) {
      if (txt(s.funktion_id) !== von || !Number.isInteger(Number(s.nr))) continue;
      const nr = Number(s.nr);
      if (schrittSchutz({ ablaufId: m.id, nr, modell: m, schritt: s, funktionen }).length) continue;
      const worte = klein(s.titel);
      let ziel = ziele.find((z) => ZIEL_WORT[z] && ZIEL_WORT[z].test(worte)) || null; let grund = ziel ? "wort" : null;
      if (!ziel) {
        const nachbarn = schritte.filter((y) => Number(y.nr) !== nr && ziele.includes(txt(y.funktion_id)))
          .sort((a, b) => Math.abs(Number(a.nr) - nr) - Math.abs(Number(b.nr) - nr) || Number(a.nr) - Number(b.nr));
        if (nachbarn.length) { ziel = txt(nachbarn[0].funktion_id); grund = "nachbar"; }
      }
      if (!ziel) continue;
      const x = mess.get(`${m.id}#${nr}`) || null;
      const n = x ? ganz(x.n) : null;
      if (minFaelle > 0 && (n === null || n < minFaelle)) continue;
      const fv = fn.get(von) || {}; const fz = fn.get(ziel) || {};
      const b = { ...(x ? beleg(x, messung.tage) : { n: null, median_wt: null, mit_frist: null, im_soll: null, tage: gelesen ? messung.tage : null }),
        von_offen: ganz(fv.offen), von_ueberfaellig: ganz(fv.ueberfaellig), von_median_wt: ganz(fv.median_wt),
        nach_offen: ganz(fz.offen), nach_ueberfaellig: ganz(fz.ueberfaellig), nach_median_wt: ganz(fz.median_wt) };
      alle.push({ ablaufId: m.id, nr, ablaufName: txt(m.name), titel: txt(s.titel), von, nach: ziel, nachName: funktionName(funktionen, ziel), grund, beleg: b,
        entwurf: entwurfNeu({ art: "traeger", ablaufId: m.id, nr, wert: ziel, quelle: "lernen", alt: von,
          beleg: { n: b.n, median_wt: b.median_wt, tage: b.tage, von_ueberfaellig: b.von_ueberfaellig, grund } }) });
    }
  }
  alle.sort((a, b) => (b.beleg.n || 0) - (a.beleg.n || 0) || a.ablaufId.localeCompare(b.ablaufId) || a.nr - b.nr);
  return { gelesen, liste: alle.slice(0, max), weitere: Math.max(0, alle.length - max) };
}

/** Les trois listes d'un coup (l'écran les mémoïse). */
export function lernSicht({ messung, modelle = [], funktionen = [] } = {}) {
  if (!messungLesbar(messung)) return null;
  return { tage: messung.tage, fristen: fristVorschlaege({ messung, modelle, funktionen }), eskalation: eskalationVorschlaege({ messung, modelle, funktionen }),
    wandern: verschiebbareSchritte({ modelle, funktionen, messung }) };
}

// ---- les mots de l'écran (aucun id, aucun « Stufe », aucun nom de personne) ----
const wt = (n) => (n === 1 ? "1 Werktag" : `${n} Werktage`);
const wtDat = (n) => (n === 1 ? "1 Werktag" : `${n} Werktagen`);
const faelle = (n) => (n === 1 ? "1 erledigten Schritt" : `${n} erledigten Schritten`);
const wo = (z) => `${z.ablaufName || "Ein Ablauf"} · ${z.nr}. ${z.titel || "Schritt"}`;
export const PALIER_WORT = Object.freeze({ erinnerung: "Erinnerung", vertretung: "Vertretung", leitung: "Leitung", gf: "Geschäftsführung" });

export const LERN_TEXT = Object.freeze({
  titel: "Das Netz lernt",
  satz: "Vorschläge aus der Messung — nichts wird geändert, du entscheidest in der Steuerung.",
  frist_titel: "Fristen aus der Messung",
  eskalation_titel: "Erinnern, wenn es oft zu spät wird",
  wandern_titel: "Könnte wandern (nur ein Hinweis)",
  frist_knopf: "Simulieren",
  entwurf_knopf: "Als Entwurf öffnen",
  geoeffnet: "In der Steuerung geöffnet: dort simulieren, dann übernehmen oder verwerfen.",
  nicht_verfuegbar: "Simulieren ist nicht verfügbar — die Steuerung prüft keine Entwürfe. Nichts wurde geändert.",
  zu_wenig: `Noch zu wenig gemessen: ein Vorschlag braucht mindestens ${LERN_MIN_FAELLE} erledigte Schritte.`,
  nichts: "Keine Vorschläge: die gemessenen Schritte passen zu ihren Fristen.",
  nicht_gelesen: "Die Messung konnte nicht gelesen werden — keine Vorschläge.",
  lohn: "Lohn und Geld: höchstens eine Erinnerung, nie verschoben — darüber entscheidest immer du.",
  lohn_marke: "Lohn/Geld – nur Vorschlag, Leitung entscheidet",   // réponse M3 n° 3 : l'étiquette d'un délai proposé sur une étape Lohn / Geld
});

export function fristZeile(z) {
  return `${wo(z)}: Frist ${wt(z.alt)} → ${wt(z.neu)} (Median ${wt(z.beleg.median_wt)} aus ${faelle(z.beleg.n)}, letzte ${z.beleg.tage} Tage)`;
}
export function eskalationZeile(z) {
  if (Array.isArray(z.kette)) {   // lot G2 (clé AN) : la chaîne réelle, avec ses jours ouvrés après l'échéance
    return `${wo(z)}: nur ${z.anteil} % in der Frist (${z.beleg.mit_frist} mit Frist, letzte ${z.beleg.tage} Tage) → Entwurf (Werktage nach der Frist): ${z.kette.map((k) => `${PALIER_WORT[k.palier] || k.palier} ${k.nach_werktagen}`).join(" → ")}`;
  }
  return `${wo(z)}: nur ${z.anteil} % in der Frist (${z.beleg.mit_frist} mit Frist, letzte ${z.beleg.tage} Tage) → Entwurf: ${z.paliers.map((p) => PALIER_WORT[p] || p).join(" → ")}`;
}
export function wandernZeile(z, funktionen = []) {
  const vonName = funktionName(funktionen, z.von) || "Einsatzleitung";
  const warum = z.grund === "wort" ? `passt zu ${z.nachName || "der Funktion"}` : `${z.nachName || "die Funktion"} hat schon einen Schritt in diesem Ablauf`;
  const b = z.beleg;
  const mess = b.n ? `${b.n} erledigt${b.median_wt !== null ? `, meist nach ${wtDat(b.median_wt)}` : ""}` : "noch nicht gemessen";
  const last = b.von_ueberfaellig ? `; ${vonName}: ${b.von_ueberfaellig} überfällig` : "";
  return `${wo(z)}: ${vonName} → ${z.nachName || "andere Funktion"} (${warum}) — ${mess}${last}`;
}
export const weitereText = (n) => (n > 0 ? `und ${n} weitere` : "");
