import { schalterAn as uovSchalterAn } from "./schalterKarte.js"; import { lohnEinstellungWert } from "./lohnEinstellungenWirkung.js"; import { heuteIso } from "./dates.js";   /* P1 P54 (c) : les deux défauts de congés deviennent des réglages Lohn datés, derrière lohn:urlaub_standard_parameter (AUS) */ import { lohnMineurAn, LOHN_MINEURS } from "./lohnMineurs.js"; import { lnAbgleichGilt } from "./lnAbgleich.js"; import { werkstudentOhneZulagen, VERTRAG_WERKSTUDENT_MIT_ZULAGEN } from "./lnOptimierung.js";   // 05.11.2026 · LN-KONFORMITÄT (Zuschläge / VMA je Vertrag) · 09.11.2026 · LN-OPTIMIERUNG ⑥   · Q4 (A 06:41Z) : uovSchalterAn = lohn:urlaub_ohne_vertrag_unbezahlt, lu dans app_config au moment du calcul
// ============================================================
//  VERTRAGSARTEN & AZK — cahier §6 (Bloc 2.2) + Lohnsteuerklasse (Bloc 2.5)
//
//  « Geringfügig 36 h (SAKRA) ou 40 h ; Teilzeit 80/100 h avec ou sans
//    Zuschläge ; Werkstudent 80 h ; Vollzeit 168 h. Au-delà du contrat,
//    l'excédent tombe dans l'AZK : Aufbau, Abbau, solde précédent,
//    nouveau solde. »
//
//  Le template officiel (docs/vorlagen/Vorlage_Nachweis_leer.pdf) écrit la
//  chaîne noir sur blanc : AZK Aufbau (−) · AZK Abbau (+) · AZK Vormonat ·
//  AZK NEU. Le signe dit tout : ce qui dépasse le contrat QUITTE le mois payé
//  (Aufbau, −) ; ce qui manque au contrat en REVIENT (Abbau, +) — le salaire
//  contractuel, lui, ne bouge pas d'un mois à l'autre.
// ============================================================

/** Le catalogue des contrats de la maison — les heures sont MENSUELLES.
 *  `zuschlaege:false` = contrat SANS Zuschläge : les majorations ÜZ/NZ/SZ/FZ
 *  ne se calculent pas pour ce Mitarbeiter (cahier : « Teilzeit 80/100 h
 *  avec ou sans Zuschläge »). */
export const VERTRAGSARTEN = [
  { id: "geringfuegig_36",  label: "Geringfügig 36 h (SAKRA)",     stunden: 36,  zuschlaege: true },
  { id: "geringfuegig_40",  label: "Geringfügig 40 h",             stunden: 40,  zuschlaege: true },
  { id: "teilzeit_80",      label: "Teilzeit 80 h",                stunden: 80,  zuschlaege: true },
  { id: "teilzeit_80_oz",   label: "Teilzeit 80 h · ohne Zuschläge",  stunden: 80,  zuschlaege: false },
  { id: "teilzeit_100",     label: "Teilzeit 100 h",               stunden: 100, zuschlaege: true },
  { id: "teilzeit_100_oz",  label: "Teilzeit 100 h · ohne Zuschläge", stunden: 100, zuschlaege: false },
  { id: "werkstudent_80",   label: "Werkstudent 80 h",             stunden: 80,  zuschlaege: true },
  { id: "vollzeit_168",     label: "Vollzeit 168 h",               stunden: 168, zuschlaege: true },
];

export const vertragsart = (id) => VERTRAGSARTEN.find((v) => v.id === id) || null;

// n°64 (04.08, TRÈS IMPORTANT) : « le krank est berücksichtigt (payé)
// UNIQUEMENT pour la Vertragsart Vollzeit — pour toutes les autres, non. »
// Et le droit aux congés découle du contrat : Teilzeit 12 jours,
// Vollzeit 24 (défaut dérivé — la Verwaltung peut ajuster à la main).
export const istVollzeit = (ma) => String((ma && ma.vertrag) || "").startsWith("vollzeit");
export const istTeilzeit = (ma) => String((ma && ma.vertrag) || "").startsWith("teilzeit");
export const krankBezahlt = (ma) => istVollzeit(ma);
// r33 · 27.10.2026 — LA COLONNE « Urlaub/J. » DES STAMMDATEN N'AVAIT AUCUN
// EFFET. Elle écrit `ma.urlaubTage` (le droit annuel saisi pour CETTE
// personne), et plus aucun écran ne le lisait depuis l'audit du 06.08 : la
// Verwaltung tapait 30, l'Urlaubskonto et le salarié lisaient 24. Une valeur
// saisie à la main pour la personne est la décision humaine que ce défaut
// attend : elle passe avant le défaut du contrat. Vide = le contrat.
// revue 11.11 (l-revue-d, K7) — INTERRUPTEUR `vertrag_komma`, AUS par défaut (docs/schalter/vertrag-komma.md).
// Lire « 86,5 » comme 86,5 au lieu du défaut du contrat CHANGE un Soll, un droit à congés, un solde AZK :
// règle de paie, donc AUS tant que A n'a pas basculé. AUS = la lecture d'hier, au caractère près.
let KOMMA = String(import.meta.env?.VITE_VERTRAG_KOMMA || "").toLowerCase() === "an";
export const vertragKommaSetzen = (an) => { KOMMA = !!an; };
export const vertragKomma = () => KOMMA;
const kommaZahl = (x) => (KOMMA && typeof x === "string" ? x.trim().replace(",", ".") : x);
const eigenerAnspruch = (ma) => {
  const v = ma && ma.urlaubTage;
  if (v == null || v === "") return null;
  const n = Number(kommaZahl(v));   // audit 11.11 (mod-lib K7, interrupteur vertrag_komma) : « 12,5 » est douze jours et demi, pas « illisible »
  return Number.isFinite(n) && n >= 0 ? n : null;
};
export const urlaubsAnspruchStandard = (ma, datum = null) =>   /* P1 P54 (c) : `datum` FACULTATIF — sans lui, la version du jour */
  eigenerAnspruch(ma) ?? (istVollzeit(ma) ? urlaubStandardTage(true, datum) : istTeilzeit(ma) ? urlaubStandardTage(false, datum) : null);
/** Le défaut du CONTRAT seul (sans la saisie de la personne) — le gris du champ. */
export const vertragsAnspruch = (ma) => urlaubsAnspruchStandard({ ...(ma || {}), urlaubTage: null });

/** Le contrat d'un Mitarbeiter — `null` si rien n'est réglé : l'AZK et la
 *  suppression de Zuschläge ne s'inventent pas sans décision humaine. */
export const vertragVon = (ma) => vertragsart(ma && ma.vertrag);

// ============================================================
//  06.11.2026 · AUDIT L-B4 / L-M9 (AS-1, AS-1b ; décision A 20261106T205849Z-A-B-7h5o) —
//  LA VERTRAGSART A UNE DATE.
//  `ma.vertrag` était UN champ sans date : passer un Werkstudent à Vollzeit en novembre
//  rejouait octobre (chaîne AZK, Nachweis, Lohn-Monat, DATEV) contre Soll 168 — les 600 €
//  d'Aufbau retenus en octobre n'étaient jamais versés ; une nuit faite sous Vollzeit perdait
//  son Nachtzuschlag quand le contrat passait à Teilzeit le 15.
//  DEPUIS : `ma.vertragVerlauf` = [{ bis: "AAAA-MM-JJ", vertrag }] — les contrats PASSÉS, chacun
//  jusqu'à son dernier jour ; `ma.vertrag` reste le contrat d'aujourd'hui (après le dernier `bis`).
//  Sans Verlauf : exactement comme avant. L'écrivain est `vertragWechsel` (pur).
// ============================================================
const VERLAUF_TAG = /^\d{4}-\d{2}-\d{2}$/;
const tagIso = (d) => {
  if (d instanceof Date) return isNaN(d) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const t = String(d == null ? "" : d).slice(0, 10); return VERLAUF_TAG.test(t) ? t : "";
};
const verlaufVon = (ma) => (Array.isArray(ma && ma.vertragVerlauf) ? ma.vertragVerlauf : [])
  .filter((v) => v && VERLAUF_TAG.test(String(v.bis || ""))).slice().sort((a, b) => (a.bis < b.bis ? -1 : a.bis > b.bis ? 1 : 0));
/** L'identifiant du contrat EN VIGUEUR le jour `datum` (Date ou « AAAA-MM-JJ… »). Sans date : celui d'aujourd'hui. */
export function vertragAm(ma, datum) {
  const t = tagIso(datum); const heute = String((ma && ma.vertrag) || "");
  if (!t) return heute;
  const v = verlaufVon(ma).find((e) => t <= e.bis);
  return v ? String(v.vertrag || "") : heute;
}
/** La fiche vue le jour `datum` : même objet si rien ne change (aucun coût sans Verlauf). */
export function maVertragAm(ma, datum) {
  if (!ma || !Array.isArray(ma.vertragVerlauf) || !ma.vertragVerlauf.length) return ma;
  const v = vertragAm(ma, datum);
  return v === String(ma.vertrag || "") ? ma : { ...ma, vertrag: v || undefined };
}
/** L'écriture d'un changement de contrat qui vaut À PARTIR de `ab` : le patch `{ vertrag, vertragVerlauf }`.
 *  L'ancien contrat est gardé jusqu'à la veille de `ab` ; un Verlauf qui finissait après est coupé
 *  (on ne réécrit jamais deux fois le même jour). `ab` illisible = aucun Verlauf (comme avant). */
export function vertragWechsel(ma, neu, ab) {
  const alt = String((ma && ma.vertrag) || ""), nach = String(neu || "");
  const t = tagIso(ab); const patch = { vertrag: nach || undefined };
  if (!t || alt === nach) return patch;
  const d = new Date(t + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); const bis = d.toISOString().slice(0, 10);
  const vorher = verlaufVon(ma).filter((e) => e.bis < bis);
  // A.rel-paie (L-B4-W, 06.11) : DEUX gestes le même jour (clic corrigé). L'entrée qui finit déjà la veille FAIT FOI
  // — le contrat passé ne change pas ; si le nouveau contrat est le sien, le changement est annulé (entrée retirée).
  const meme = verlaufVon(ma).find((e) => e.bis === bis);
  const altW = vertragSchalterAn(VERTRAGWECHSEL_RUECKWIRKEND) ? vertragAm(ma, bis) : alt; const verlauf = meme ? (String(meme.vertrag || "") === nach ? vorher : [...vorher, meme]) : altW ? [...vorher, { bis, vertrag: altW }] : vorher;   // audit-1111 L20 (interrupteur AUS) : EIN = le contrat en vigueur la veille de `ab`
  return verlauf.length ? { ...patch, vertragVerlauf: verlauf } : (ma && Array.isArray(ma.vertragVerlauf) && ma.vertragVerlauf.length ? { ...patch, vertragVerlauf: undefined } : patch);
}

/** Bloc 12 : « Tous les volumes doivent rester configurables. » Le catalogue
 *  ci-dessus donne les DÉFAUTS de la maison ; les Stundenlöhne peuvent régler
 *  d'autres heures par contrat (sd.vertragStunden = { id → h/Monat }) — le
 *  Soll de l'AZK suit alors le réglage, jamais une valeur figée au code. */
export function vertragMitVolumen(ma, sd) {
  const v = vertragVon(ma);
  if (!v) return null;
  const eigen = sd && sd.vertragStunden ? Number(kommaZahl(sd.vertragStunden[v.id])) : NaN;   // audit 11.11 (mod-lib K7, interrupteur vertrag_komma) : « 86,5 »
  return Number.isFinite(eigen) && eigen > 0 ? { ...v, stunden: eigen } : v;
}

/** Ce contrat calcule-t-il des Zuschläge ? Sans contrat réglé : OUI —
 *  le comportement historique de l'app ne change pas en douce. */
export function zuschlaegeErlaubt(ma, sd = null, datum = null) {
  ma = maVertragAm(ma, datum);   // L-M9 : le contrat du jour
  const v = vertragVon(ma);
  if (v && datum != null && datum !== "" && zuschlagVertragGesperrt(ma, sd, datum)) return false;   // LN-KONFORMITÄT
  return v ? v.zuschlaege !== false : true;
}

// ============================================================
//  05.11.2026 · LN-KONFORMITÄT — WER ZUSCHLÄGE UND VMA BEKOMMT, NACH DEN LOHNNACHWEISEN.
//  Rejeu aller Nachweise 2025/2026 : kein Blatt eines Geringfügig- oder Teilzeit-Vertrags trägt je
//  ÜZ, NZ, SZ, FZ oder VMA (Nachtschichten 22:00–06:30, Sonntage : Spalten leer, Lohnkosten = Soll ×
//  Grundlohn) ; Vollzeit und Werkstudent tragen sie. Ab `sd.zuschlagVertragAb` / `sd.vmaVertragAb`
//  (sonst sd.lnAbgleichAb, Standard 01.09.2026 ; « aus » = nie). Ohne Vertrag : wie bisher.
// ============================================================
const vertragId = (ma) => String((ma && ma.vertrag) || "");
const ohneZulagenVertrag = (ma) => /^(geringfuegig|teilzeit)/.test(vertragId(ma));
export function zuschlagVertragGesperrt(ma, sd, datum) {
  ma = maVertragAm(ma, datum);   // L-M9
  return !!vertragVon(ma) && ((ohneZulagenVertrag(ma) && lnAbgleichGilt(sd, "zuschlagVertragAb", datum)) || werkstudentOhneZulagen(ma, sd, datum, vertragsart));   // LN-OPTIMIERUNG ⑥ : Werkstudent ab 01.12.2026
}
/** Bekommt dieser Vertrag an diesem Tag VMA ? Nur Vollzeit und Werkstudent (ab dem Stichtag). */
export function vmaVertragErlaubt(ma, sd, datum) {
  ma = maVertragAm(ma, datum);   // L-M9
  if (!vertragVon(ma) || datum == null || datum === "") return true;
  if (!lnAbgleichGilt(sd, "vmaVertragAb", datum)) return !werkstudentOhneZulagen(ma, sd, datum, vertragsart);
  return /^(vollzeit|werkstudent)/.test(vertragId(ma)) && !werkstudentOhneZulagen(ma, sd, datum, vertragsart);   // LN-OPTIMIERUNG ⑥
}

// ---------- Überzeit — UNE seule règle, plus aucun réglage ----------
//  DÉCISION DE PROPRIETAIRE, 19.08.2026 (Wortlaut 154), verbatim :
//      « les heures supplementaire vont au compteur »
//      « et sont considerer le moi d apres »
//
//  La règle entière, en trois temps :
//    ① toute heure au-delà du contrat va au COMPTE (Aufbau) — TOUJOURS ;
//    ② elle ne se paie JAMAIS en plus le mois où elle est faite ;
//    ③ elle est prise en compte le MOIS SUIVANT, par le report du compteur
//       (le NEU d'un mois EST le Vormonat du suivant — `azkKette` ci-dessous).
//
//  Le régime « Zuschlag » du Wortlaut 46 — heures PAYÉES majorées et gardées
//  hors du compte — N'EXISTE PLUS. Il n'y a plus rien à régler par
//  Mitarbeiter sur ce point : `UEBERZEIT_REGELN`, `ueberzeitRegel`,
//  `ueberzeitRegelLabel` et `lohn.js#ueberzeitZuschlagFuer` sont RETIRÉS, et
//  avec eux la colonne ÜZ des Stundenlöhne. Le défaut n°229 (17.08), qui
//  portait cette majoration jusqu'aux portes d'export, est RÉTRACTÉ — pas
//  corrigé : son banc encodait un régime que le Wortlaut a supprimé.
//
//  Mesuré en production le 20.08 AVANT de toucher au code : 69 Mitarbeiter
//  lus au `select` (par `input.value`), ZÉRO réglé sur « zuschlag ». Aucune
//  paie réelle ne change. Le régime était pourtant VIVANT : sur
//  T4-MA-STORNO (Soll ramené à 2 h, 4 h faites), il payait
//  « UEZ – 25 % · 2 h · 7,50 € », portait le Brutto de 88,00 € à 95,50 €,
//  et faisait DISPARAÎTRE les 2 heures du compte (Ist plafonné 4 → 2,
//  « Noch keine AZK-Bewegung »). C'est exactement ce que la décision
//  interdit. — défaut n°282.

// ---------- B-05 · K1E-16 — LA RÈGLE UP À PARTIR D'UN STICHTAG ----------
//  K1-Entscheide 31.10.2026, K1E-16 (b) : la règle UP de QCM B3/W1I.5
//  (UP non payée hors Vollzeit, UP non payée hors AZK-Ist) ne vaut que pour
//  les mois À PARTIR du Stichtag. Un mois d'avant se calcule avec l'ancienne
//  règle (UP payée pour tous, toute UP dans l'AZK-Ist), même recalculé.
//  Le Stichtag est un réglage des Stammdaten (`sd.upRegelAb`, "YYYY-MM-DD"),
//  posé par le Lohn-Manager dans Lohn → Konditionen ; absent ou illisible =
//  01.11.2026, le premier mois après la mise en service.
//  Un mois suit la nouvelle règle si son PREMIER JOUR est au Stichtag ou
//  après : un Stichtag en milieu de mois laisse ce mois entier à l'ancienne.
export const UP_REGEL_AB_STANDARD = "2026-11-01";
const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
export function upRegelAb(sd) {
  const v = sd && sd.upRegelAb;
  return typeof v === "string" && ISO_TAG.test(v.trim()) ? v.trim() : UP_REGEL_AB_STANDARD;
}
export function upRegelNeu(sd, datum) {
  let ym = "";
  if (datum instanceof Date) { if (!isNaN(datum)) ym = `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, "0")}`; }
  else { const m = /^\s*(\d{4})-(\d{2})/.exec(String(datum == null ? "" : datum)); if (m) ym = `${m[1]}-${m[2]}`; }
  if (!ym) return true;   // sans date : la règle en vigueur (grille de l'écran, standard affiché)
  return `${ym}-01` >= upRegelAb(sd);
}

// ---------- Règles de paie des absences (n°104) ----------
//  « on doit pouvoir einstellen flexiblement quand le urlaub est payer,
//  quand le krankheit est payer » — une grille Vertragsart × catégorie.
//  Le STANDARD reste le Wortlaut n°64 : Krank payé UNIQUEMENT en Vollzeit ;
//  UP (Schulung) aussi depuis le QCM B3 ; Urlaub/Feiertag/Büro payés pour tous. sd.absenzRegeln =
//  { [vertragsartId]: { [kategorieId]: true|false } } — une case réglée
//  dévie du standard pour CE contrat ; case absente = standard.
//  B-05 (K1E-16) : le standard UP de B3 ne vaut que pour les mois à partir du
//  Stichtag `sd.upRegelAb` (`upRegelNeu`) ; un mois d'avant garde l'ancien
//  standard (UP payée pour tous), même recalculé. `datum` = le jour de la
//  catégorie (ISO) ; sans date, la règle en vigueur.
export function absenzBezahlt(sd, ma, kategorieId, datum) {
  ma = maVertragAm(ma, datum); if (kategorieId === "krank" && lohnMineurAn(LOHN_MINEURS.WARTEZEIT_KRANK) && krankInWartezeit(ma, datum)) return false;   // L-M9 : le Krank du jour suit le contrat du jour · EFZG §3 Abs. 3 : la loi passe avant la grille — D1 : sous lohn:wartezeit_krank_baustelle seulement
  const vertrag = String((ma && ma.vertrag) || "");
  const regel = sd && sd.absenzRegeln && sd.absenzRegeln[vertrag];
  if (regel && regel[kategorieId] != null) return !!regel[kategorieId];
  if (kategorieId === "krank") return krankBezahlt(ma); if (kategorieId === "up") return upRegelNeu(sd, datum) ? istVollzeit(ma) : true;   // QCM B3 (Inhaber, 30.10.2026) : « un mitarbeiter qui va au schulung est payer que s il est vollzeit » — Standard, la grille reste réglable
  if (kategorieId === "urlaub" && !vertrag.trim() && urlaubOhneVertragUnbezahlt()) return false; return true;   // L-REFUS-9b · BA06-B2 : sans Vertragsart, pas d'Urlaub payé (Wortlaut 153) — interrupteur lohn:urlaub_ohne_vertrag_unbezahlt, AUS
}

// ---------- Lohnsteuerklasse 1–6 (Bloc 2.5 + n°102) ----------
//  §38b EStG — les six classes selon la loi allemande. L'app PORTE la
//  classe (réglage par Mitarbeiter, export au Steuerberater) ; le calcul
//  de la retenue reste chez lui (Programmablaufplan du BMF).
export const STEUERKLASSEN = [1, 2, 3, 4, 5, 6];
export const STEUERKLASSE_INFO = {
  1: "ledig / geschieden / verwitwet",
  2: "alleinerziehend (Entlastungsbetrag)",
  3: "verheiratet — höheres Einkommen (mit V)",
  4: "verheiratet — beide ähnlich",
  5: "verheiratet — geringeres Einkommen (mit III)",
  6: "zweites Arbeitsverhältnis",
};
export const steuerklasseLabel = (k) =>
  STEUERKLASSEN.includes(Number(k)) ? `${k} — ${STEUERKLASSE_INFO[Number(k)]}` : "";
export function steuerklasseVon(ma) {
  const k = Number(ma && ma.steuerklasse);
  return STEUERKLASSEN.includes(k) ? k : null;
}

// ---------- La chaîne AZK ----------
/** Un mois d'AZK. Entrées en HEURES :
 *    soll     — les heures du contrat (vertragsart.stunden)
 *    ist      — les heures réellement comptées du mois (porte de confirmation
 *               déjà appliquée : rien de non confirmé n'arrive ici)
 *    vormonat — le solde AZK du mois précédent
 *  Sortie : { aufbau, abbau, vormonat, neu, unterdeckung } —
 *    NEU = Vormonat + Aufbau − Abbau, la ligne du template.
 *  L'Abbau n'est jamais inventé au-delà du manque réel ; un solde NÉGATIF
 *  est possible (le mois a manqué d'heures ET le compte était vide) — il se
 *  SIGNALE (unterdeckung), il ne se maquille pas. */
/*  05.09.2026 · BEFUND LNS-003 — LE COMPTE SE JUGEAIT SUR DU BINAIRE.
 *
 *  Les heures d'un mois arrivent ici DÉJÀ au centième (le Nachweis les arrondit
 *  ligne par ligne avant de les additionner) ; le compte, lui, gardait le
 *  résultat brut du flottant. Mesuré sur le monde VT-LNS, 2026-10 : NEU
 *  53,05000000000001 pour un Vormonat + Aufbau − Abbau qui vaut 53,05 au
 *  centième. Le contrôle n° 3 du gabarit (docs/VORLAGE-NACHWEIS.md, « la chaîne
 *  AZK se referme ») comparait ce brut à une somme arrondie et rendait FALSE :
 *  deux des six documents officiels s'accusaient d'une erreur qu'ils n'avaient
 *  pas faite, et l'écran refusait la case verte sur une paie exacte.
 *
 *  Un compte-temps se tient au centième d'heure — comme l'argent se tient au
 *  centime (n°230). La borne se pose donc LÀ OÙ LES VALEURS NAISSENT, une
 *  fois, et pas chez chacun de leurs lecteurs : le NEU d'un mois EST le
 *  Vormonat du suivant, et la chaîne entière hérite de la même borne. */
const H2 = (h) => Math.round((+h || 0) * 100) / 100;

export function azkMonat({ soll = 0, ist = 0, vormonat = 0 } = {}) {
  const z = (x) => +kommaZahl(x) || 0, s = Math.max(0, z(soll)), i = Math.max(0, z(ist)), v = z(vormonat);   // audit 11.11 (mod-lib K7, interrupteur vertrag_komma) : « 167,5 » h ne vaut pas 0
  const diff = i - s;
  const aufbau = H2(Math.max(0, diff));   // au-delà du contrat → versé au compte (−)
  const abbau = H2(Math.max(0, -diff));   // sous le contrat → repris du compte (+)
  const neu = H2(v + aufbau - abbau);
  return { soll: s, ist: i, vormonat: v, aufbau, abbau, neu, unterdeckung: neu < 0 };
}

/** La chaîne sur plusieurs mois : le NEU d'un mois EST le Vormonat du
 *  suivant — c'est le contrôle n° 3 de docs/VORLAGE-NACHWEIS.md. */
export function azkKette(monate = [], startSaldo = 0) {
  let saldo = +startSaldo || 0;
  return monate.map((m) => {
    const r = azkMonat({ ...m, vormonat: saldo });
    saldo = r.neu;
    return r;
  });
}

// 09.11.2026 · LN-OPTIMIERUNG ⑥ — ab 01.12.2026 rechnet ein Werkstudent ohne Zuschläge und ohne VMA (Nachweise : 11 von 15) ;
// diese Vertragsart gibt sie ihm zurück (Feld `mitZulagen`). Am Ende angehängt : die Zeilen oben werden mit Nummer zitiert.
VERTRAGSARTEN.push({ ...VERTRAG_WERKSTUDENT_MIT_ZULAGEN });

// ---------- L-REFUS-9b · BA06-B2 (12.11.2026 ; M1.ba-03b, 64ai) ----------
//  Un Urlaub était payé à un Mitarbeiter SANS Vertragsart, alors que son Krank ne l'est
//  pas (Wortlaut 153 : seul le Vollzeit y a droit ; un contrat inconnu n'est pas un
//  Vollzeit). RÈGLE DE PAIE → derrière l'interrupteur `lohn:urlaub_ohne_vertrag_unbezahlt`,
//  AUS par défaut (docs/schalter/lohn-urlaub-ohne-vertrag-unbezahlt.md) : AUS, la paie
//  d'aujourd'hui, mot pour mot ; AN, l'Urlaub d'un MA sans Vertragsart n'est pas payé.
//  Une case réglée dans `sd.absenzRegeln` garde le dernier mot (lue avant). Lecture
//  paresseuse (`var` + fonction) : sûre même pendant un import circulaire.
//  Bascule (Q4, A 06:41Z) : app_config read_from["lohn:urlaub_ohne_vertrag_unbezahlt"] = "an",
//  lu À CHAQUE CALCUL (carte relue toutes les 5 min) ; PAS de variable de build. Absent,
//  autre valeur, carte illisible : AUS. Bancs : …Setzen(true|false) force, …Setzen(null) rend la carte.
export const URLAUB_OHNE_VERTRAG_SCHALTER = "lohn:urlaub_ohne_vertrag_unbezahlt";
var URLAUB_OHNE_VERTRAG_UNBEZAHLT;   // undefined = la carte app_config ; true/false = forcé par un banc
export function urlaubOhneVertragUnbezahlt() {
  if (URLAUB_OHNE_VERTRAG_UNBEZAHLT !== undefined) return URLAUB_OHNE_VERTRAG_UNBEZAHLT;
  try { return uovSchalterAn(URLAUB_OHNE_VERTRAG_SCHALTER) === true; } catch { return false; }
}
export function urlaubOhneVertragUnbezahltSetzen(an) { URLAUB_OHNE_VERTRAG_UNBEZAHLT = an == null ? undefined : !!an; } export const VERTRAGWECHSEL_RUECKWIRKEND = "lohn:vertragwechsel_rueckwirkend"; let VERTRAG_SCHALTER = null; export function vertragSchalterLeserSetzen(fn) { VERTRAG_SCHALTER = typeof fn === "function" ? fn : null; } export function vertragSchalterAn(name) { try { return (VERTRAG_SCHALTER || uovSchalterAn)(name) === true; } catch { return false; } }   // audit-1111 L20 (interrupteur AUS, fiche docs/schalter/lohn-vertragwechsel-rueckwirkend.md) : lu par uovSchalterAn (déjà importé : aucun cycle backendFlag ↔ vertrag) ; le setter ne sert qu aux bancs
// 07.11.2026 · MINEURS PAIE (AUDIT-lohn FIN) — EFZG §3 Abs. 3 : « Der Anspruch … entsteht nach vierwöchiger
// ununterbrochener Dauer des Arbeitsverhältnisses ». Le Büro l'appliquait seul (L-B2) ; n°179 veut la même règle
// des deux côtés. Eintritt 01.10 → droit le 29.10 (Eintritt + 28 jours). Sans Eintritt ou sans date : pas de Wartezeit.
const _isoJour = (v) => { const s = String(v || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ""; };
export function krankInWartezeit(ma, iso) {
  const t = _isoJour(iso), ein = _isoJour(ma && ma.eintritt); if (!t || !ein) return false;
  const d = new Date(ein + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 28);
  return t < d.toISOString().slice(0, 10);
}

// ============================================================
//  17.11.2026 · P1 P54 (c) — LE DROIT À CONGÉS PAR DÉFAUT DEVIENT UN
//  PARAMÈTRE, derrière `lohn:urlaub_standard_parameter` (livrée ÉTEINTE).
//
//  LA DÉCISION. Le propriétaire, 16.11.2026 23:20Z : « je pense 12 jours, mais
//  ça doit être réglable dans les paramètres ». M6 (VERDICT kpoy) : le plancher
//  à 20 jours de P54(b) est ABANDONNÉ ; les deux défauts deviennent des
//  réglages, là où sont déjà les réglages Lohn (Verwaltung).
//
//  OÙ VIT LA VALEUR. Dans les Lohn-Einstellungen existantes
//  (`state:lohneinstellungen`, versions datées, append-only) sous les clés
//  `urlaub.tageVollzeit` et `urlaub.tageTeilzeit` — AUCUN magasin neuf, AUCUN
//  droit neuf : le champ suit `lohn.einstellungen_pflegen`, le droit d'écriture
//  des réglages Lohn, et `roles.js` n'est pas touché.
//
//  DEUX INTERRUPTEURS, ET C'EST VOULU. La valeur n'est servie que si les DEUX
//  sont allumés : `lohn:einstellungen` (« ein »), qui gouverne tout le magasin
//  des réglages, et `lohn:urlaub_standard_parameter`, qui gouverne CE
//  réglage-ci. L'un ou l'autre éteint : 24 et 12, à l'octet.
//
//  LA DATE (règle M5 a). `lohnEinstellungWert` sert la version dont le mois
//  « gültig ab » est ≤ au mois demandé. Le droit à congés se lit au
//  **1er janvier de l'année du compte Urlaub**, pas au jour où l'on regarde :
//  un paramètre changé en mars ne réécrit pas le droit de l'année en cours, et
//  une version « gültig ab 2027-01 » ne touche pas 2026.
//  `urlaubsAnspruchStandard` accepte une date FACULTATIVE ; sans elle, c'est le
//  1er janvier de l'année courante. Aucun des douze lecteurs n'en passe.
//
//  CE QUI NE CHANGE PAS. La saisie de la personne (`ma.urlaubTage`) passe
//  TOUJOURS avant — c'est la décision humaine, et elle ne se laisse pas
//  écraser par un défaut. Un contrat sans Urlaub (Minijob…) rend `null`, et
//  `null` reste `null` : un paramètre ne crée pas un droit qui n'existe pas.
//
//  ⚠ ÉCART NOMMÉ (ECARTS-44) : sous les défauts, AUCUN. Mais changer un
//  paramètre change le droit à congés, et avec lui le Resturlaub,
//  l'Urlaubsabgeltung à la sortie et l'Urlaubsentgelt des jours pris. C'est de
//  l'argent : l'écran de réglages va au propriétaire en capture avant la prod.
//  Fiche : docs/schalter/lohn-urlaub-standard-parameter.md
// ============================================================
/** Les deux défauts d'aujourd'hui, lus par le catalogue des réglages. */
export const URLAUB_VOLLZEIT_STANDARD = 24;
export const URLAUB_TEILZEIT_STANDARD = 12;
export const URLAUB_VOLLZEIT_SCHLUESSEL = "urlaub.tageVollzeit";
export const URLAUB_TEILZEIT_SCHLUESSEL = "urlaub.tageTeilzeit";
export const URLAUB_STANDARD_SCHALTER = "lohn:urlaub_standard_parameter";
let URLAUB_STANDARD_PARAMETER = null;   // forçage de banc seulement ; `null` = on lit la carte
export function urlaubStandardParameterSetzen(an) { URLAUB_STANDARD_PARAMETER = an == null ? null : !!an; }
export function urlaubStandardParameterAn() {
  if (URLAUB_STANDARD_PARAMETER !== null) return URLAUB_STANDARD_PARAMETER;
  return vertragSchalterAn(URLAUB_STANDARD_SCHALTER);   // carte illisible ou absente = AUS
}
/** Le 1er janvier de l'année d'une date — le jour où se lit un droit à congés. */
export const urlaubJahresAnfang = (datum = null) => {
  const s = String(datum || heuteIso());
  const m = /^(\d{4})/.exec(s);
  return `${m ? m[1] : String(new Date().getFullYear())}-01-01`;
};
/** Le droit annuel par DÉFAUT d'un contrat, pour l'ANNÉE de `datum` (sinon
 *  l'année courante). AUS, sans version, ou valeur illisible : la constante du
 *  code, à l'octet. Demi-journées admises ; une valeur négative est refusée. */
export function urlaubStandardTage(vollzeit, datum = null) {
  const standard = vollzeit ? URLAUB_VOLLZEIT_STANDARD : URLAUB_TEILZEIT_STANDARD;
  if (!urlaubStandardParameterAn()) return standard;
  const roh = lohnEinstellungWert(vollzeit ? URLAUB_VOLLZEIT_SCHLUESSEL : URLAUB_TEILZEIT_SCHLUESSEL,
    urlaubJahresAnfang(datum), standard);
  const n = Number(roh);
  return Number.isFinite(n) && n >= 0 ? n : standard;
}
