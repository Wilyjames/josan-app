// ============================================================
//  S7 · ZWILLING — « MACHBARKEIT PRÜFEN » AVANT D'ACCEPTER UN AUFTRAG.
//
//  CE QUI FAIT FOI (Wortlaut 268 et Wortlaut 274 : « c est uniquement l
//  version 1 de chaque md document que u vas executer ») :
//   · `docs/KONZEPT-SMART-MITDENKEN-CONCRET-FR-2026-09-30.md`, version 1, §1 :
//     le tableau des six points examinés (fonctions, Matériel, Unterkunft,
//     Wirtschaft), les options A, B et C sous les nuits non couvertes, « Le
//     changement de chantier se simule avec son effet sur le chantier
//     d'origine », le comparatif trajets contre Unterkunft, « Le coût de
//     prestation externe reste absent du calcul tant qu'il n'est pas
//     renseigné », « enregistrer une variante », « Le plan réel change
//     seulement après la décision autorisée » ;
//   · `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md`, version 1, §8 :
//     « Chaque fait utile à une projection conserve sa source, sa période
//     d'effet, son heure de lecture et ses limites … Une simulation ne
//     modifie pas le réel. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER NE JUGE RIEN UNE SECONDE FOIS.
//
//  Il APPELLE les juges qui existent, dans l'ordre que la Bedarfsprognose
//  (S2) a déjà posé pour la même question « cette personne peut-elle tenir
//  cette fonction ce jour-là ? » :
//   · `abwesenheitAm`, `schulungAm` (la porte du planning, einsatzsteuerung) ;
//   · `maPlanbar` (le dossier personnel, par type, À LA DATE de la nuit) ;
//   · `qualifikationFuer` (le titre de la fonction, À LA DATE) ;
//   · le plan lui-même (`weekEinsaetze` + `geplanteSchicht`, n°177) pour
//     « affectée ailleurs » ;
//   · `arbzgMap` pour le repos : la vacation simulée est posée sur une COPIE
//     de la semaine, et la règle de la maison dit si un avertissement NAÎT
//     pour cette personne. Aucune arithmétique de repos n'est réécrite ici ;
//   · `state:verf` : « nein » exclut ; une disponibilité non renseignée n'est
//     ni oui ni non, elle se dit « à confirmer » (§8 : « elle ne présente pas
//     automatiquement une personne comme disponible parce que son planning
//     n'a pas été lu »).
//  Le vocabulaire des motifs est celui de la Bedarfsprognose (`AUSNAHME`,
//  `UNSICHER`) : deux écrans, une seule langue pour le même refus.
//
//  Matériel : `materialVerlauf`, `artikelStand`, `normName` (module Material).
//  Unterkunft et Wirtschaft : `naechteRechnen`, `fahrtKosten`,
//  `unterkunftKosten`, `ersparnisRechnen`, `regelMitKraftstoff`,
//  `kandidatPruefen` (unterkunft/entscheidung.js, clauses 269 et 273 : la
//  règle de trajet est le Tankgeld sur les valeurs de Kraftstoff, sans plafond
//  fixe), `preisProNachtAus` et `bekannteUnterkuenfte` (erfahrung.js), et la
//  somme qui dit ce qu'elle ne sait pas (`betragPosten`, statistik/wirtschaft).
//  Le prix de vente : `preisVon` (projekte/logic.js), appelé seulement quand
//  un prix est réellement saisi — `preisVon` rend 0 pour un prix absent, et un
//  zéro deviné ferait une recette fausse.
//
//  ────────────────────────────────────────────────────────────────────
//  TROIS ÉTATS, PARTOUT.
//
//  Une source à `null` n'a PAS été lue ; un tableau vide a été lu et il est
//  vide. Une ligne qui n'a pas pu lire un juge NE DIT PAS « gedeckt » : elle
//  dit « nicht_beurteilbar » et nomme la source. L'inverse est sûr : un juge
//  absent ne peut qu'AGRANDIR la capacité, donc une lacune trouvée sans lui
//  reste une lacune.
//
//  ────────────────────────────────────────────────────────────────────
//  L'APP NE DÉCIDE PAS.
//
//  `machbarkeit()` rend le tableau, les options et leur prix. Elle ne choisit
//  aucune option et n'écrit rien (`schreibt: false`). Ce qui LA LANCE : le
//  bouton « Machbarkeit prüfen » de la fiche du projet (module Projekte). Qui
//  REÇOIT son résultat : la personne qui l'a pressé, à l'écran. La variante
//  qu'un humain enregistre passe par la porte `projekteRepository.
//  varianteSpeichern` (Verlauf : qui, quand, pourquoi) ; le plan réel ne
//  change qu'ensuite, par `planung.writeWeek`, un geste séparé.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni `Date.now()` implicite. Aucun
//  `x || {}` sur une source.
// ============================================================
import { isoDay, revDate } from "../dates.js";
import { wortAm } from "../verfuegbarkeit/wirksam1226.js";
import { geplanteSchicht, emptyBlock } from "../woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../weekEinsaetzeCache.js";   // Z4 23.12 : la semaine découpée une fois pour tous (copies)
import { clean, namensSchluessel, gleicherName, arbzgHinweise, splitUhrzeit, euro } from "../format.js";
import { funktionsCode, funktionsKuerzel } from "../funktionen.js";
import { netMinutes, statusWirkung } from "../lohn.js";
import { arbzgMap, qualifikationFuer } from "../planungsAssistent.js";
import { AUSNAHME, UNSICHER } from "../bedarfsprognose.js"; import { hfAbdeckungAn, nurNichtGeprueft, scheinLage } from "../hotfixAbdeckung1214.js"; import { paarAn, materialGruppieren, unterkunftNaechte, materialGrund1215, buchungDeckt } from "./paar1215.js"; import { ruheWochengrenzeAn, ruhePruefen, nachbarwocheFehlt, RUHE_WOCHENGRENZE_TEXT } from "../hotfixRuheWochengrenze1215.js";   // hotfix:ruhe_wochengrenze_1215 (correction 15, R04, R05)
import { maPlanbar } from "../../modules/verwaltung/logic.js"; import { ohneFunktionUndTitel } from "../../modules/verwaltung/sperreFrage1223.js";
import { abwesenheitAm, schulungAm } from "../../modules/einsatzsteuerung/logic.js";
import { preisVon } from "../../modules/projekte/logic.js";
import { materialVerlauf, artikelStand, normName, mengeZahl } from "../../modules/material/logic.js";
import {
  naechteRechnen, tageInFolge, istNachtschicht, fahrtKosten, unterkunftKosten,
  ersparnisRechnen, regelMitKraftstoff, kandidatPruefen, entfernungLesen, tageAnzahl,
} from "../../modules/unterkunft/entscheidung.js";
import { preisProNachtAus, bekannteUnterkuenfte } from "../../modules/unterkunft/erfahrung.js";
import { betragPosten } from "../../modules/statistik/wirtschaft.js";
import { PLAN_UNVERAENDERT } from "./variante.js"; import { formelStunden } from "../hotfixChiffresC51217.js";   // B 18.12 C5
import { homonymeAn, personenRegister, ZUORDNUNG_UNKLAR, ZUORDNUNG_UNKLAR_TEXT } from "./homonyme1222.js";
import { naechteVollAn, KEIN_PREIS_GEKUERZT } from "../naechteVoll1222.js";

const text = (v) => String(v == null ? "" : v).trim();
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const zahlOderNull = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

// ------------------------------------------------------------
//  LE VOCABULAIRE FERMÉ.
// ------------------------------------------------------------
/** Le motif que S7 ajoute aux sept de la Bedarfsprognose : le repos. */
export const MACHBARKEIT_AUSNAHME = Object.freeze({
  ...AUSNAHME,
  ARBZG_RUHE: "arbzg_ruhe",
});

/** L'état d'une ligne du tableau. Quatre mots, et le quatrième n'est jamais
 *  rabattu sur un autre. */
export const ZEILEN_STAND = Object.freeze({
  GEDECKT: "gedeckt",
  ZU_BESTAETIGEN: "zu_bestaetigen",
  LUECKE: "luecke",
  NICHT_BEURTEILBAR: "nicht_beurteilbar",
});

/** Les options du §1 et la variante : leur source est `variante.js` (léger,
 *  importé par la porte du projet) ; ce fichier les réexporte. */
export { OPTIONEN, VARIANTE_STATUS, varianteFehler, annahmeFehler, varianteSchnappschuss,
  varianteBauen, varianteAnnehmenAnwenden, varianteText } from "./variante.js";

/** Les phrases. Elles sont NUES — ni nombre, ni nom, ni date : la phrase reste
 *  une clé de `tt()` et les faits voyagent dans les champs (règle S74). */
export const MACHBARKEIT_TEXT = Object.freeze({
  // Les fonctions.
  GEDECKT: "Abdeckung in allen Nächten möglich",
  ZU_BESTAETIGEN: "Abdeckung möglich, eine Verfügbarkeit ist noch zu bestätigen",
  LUECKE: "In diesen Nächten nicht gedeckt",
  NICHT_BEURTEILBAR: "Nicht beurteilbar — eine Quelle wurde nicht gelesen",
  // Le matériel.
  MAT_FREI: "Material in allen Nächten verfügbar",
  MAT_GEBUNDEN: "Ein erwartetes Gerät ist bereits anderweitig gebunden",
  MAT_KEIN: "Kein Material im Auftrag angegeben",
  MAT_NICHT_GELESEN: "Inventar nicht gelesen",
  MAT_UNBEKANNT: "Artikel nicht im Inventar",
  MAT_MENGE: "Menge nicht lesbar",
  // L'Unterkunft.
  UK_GEBUCHT: "Unterkunft gebucht",
  UK_ANGEBOT: "Ein Angebot liegt vor — Buchung nicht bestätigt",
  UK_ERFAHRUNG: "Bekannte Unterkunft aus früheren Einsätzen — nicht angefragt",
  UK_KEIN: "Kein Angebot erfasst",
  UK_NICHT_GELESEN: "Unterkunft-Entscheidungen nicht gelesen",
  // La Wirtschaft.
  WI_VOLL: "Vergleich mit den erfassten Kosten möglich",
  WI_TEIL: "Vergleich unvollständig — Angaben fehlen",
  FREMD_NICHT_ENTHALTEN: "Die Kosten einer Fremdleistung sind nicht enthalten, solange kein Preis erfasst ist.",
  ANGEBOT_ZU_BESTAETIGEN: "Das Unterkunft-Angebot ist noch zu bestätigen.",
  // Les options.
  OPTION_A: "Eine Person von einer anderen Baustelle umsetzen. Dort wird eine Schicht aufgedeckt.",
  OPTION_A_KEIN_ERSATZ: "Am Ursprung ist kein Ersatz in Sicht — das Problem würde nur verschoben.",
  OPTION_A_ERSATZ: "Am Ursprung gibt es mögliche Ersatzpersonen.",
  OPTION_A_ARBZG: "Die Ruhezeit nach dem Umsetzen ist nicht neu geprüft.",
  OPTION_A_NIEMAND: "Niemand, der anderweitig eingeplant ist, erfüllt diese Funktion.",
  OPTION_B: "Eine Fremdleistung für die offenen Nächte anfragen.",
  PREIS_FEHLT: "Preis fehlt",
  OPTION_C: "Dem Kunden eine Abdeckung nur für die machbaren Nächte anbieten.",
  OPTION_C_KEINE: "Keine Nacht ist vollständig machbar.",
  // Le contrat.
  PLAN_UNVERAENDERT,
  SIMULATION: "Simulation — es wird nichts geschrieben.",
});

/** Le mot de chaque motif d'exclusion, en allemand, pour `tt()`. Les sept
 *  premiers sont les phrases que la Bedarfsprognose rend déjà à l'écran. */
export const AUSNAHME_TEXT = Object.freeze({
  [AUSNAHME.ABWESEND]: "abwesend",
  [AUSNAHME.SCHULUNG]: "in Schulung",
  [AUSNAHME.NICHT_VERFUEGBAR]: "nicht verfügbar",
  [AUSNAHME.NACHWEIS]: "Nachweis fehlt, abgelaufen oder nicht kontrolliert — Sperre eingeschaltet",
  [AUSNAHME.SCHEIN_FEHLT]: "Schein fehlt",
  [AUSNAHME.SCHEIN_ABGELAUFEN]: "Schein abgelaufen",
  [AUSNAHME.ANDERWEITIG_EINGEPLANT]: "anderweitig eingeplant",
  [MACHBARKEIT_AUSNAHME.ARBZG_RUHE]: "weniger als 11 Stunden Ruhe (ArbZG)",
  [UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT]: "Verfügbarkeit nicht erklärt",
  [UNSICHER.VERFUEGBARKEIT_NICHT_GELESEN]: "Verfügbarkeit nicht gelesen", [UNSICHER.NACHWEIS_OFFEN]: "Nachweis noch nicht geprüft", [UNSICHER.SCHEIN_OFFEN]: "kein Schein eingetragen", [ZUORDNUNG_UNKLAR]: ZUORDNUNG_UNKLAR_TEXT,
});

/** Les limites que la projection connaît d'elle-même, nommées une fois. */
export const GRENZEN_TEXT = Object.freeze({
  ARBZG_WOCHE: "Die Ruhezeit wird innerhalb der Kalenderwoche geprüft; eine Schicht der Nachbarwoche wird nicht gesehen.",
  MATERIAL_DRAUSSEN: "Material, das heute auf einer Baustelle steht, wird für die Nächte nicht zurückgerechnet.",
  KEINE_UHRZEIT: "Ohne lesbare Uhrzeit lassen sich weder Ruhezeit noch Stunden noch Nächte rechnen.", ZEITRAUM_GEKUERZT: "Zeitraum gekürzt",   // 13.11.2026 · A3-lib-13 : la coupe se DIT, avec son compte (`zeitraumGekuerzt`)
}); export const MAX_AUFTRAG_NAECHTE = 366; export const zeitraumGekuerzt = (n) => `${GRENZEN_TEXT.ZEITRAUM_GEKUERZT}: nur die ersten ${MAX_AUFTRAG_NAECHTE} Nächte werden geprüft, ${n} weitere nicht.`;   // A3-lib-13 — la borne NOMMÉE des nuits jugées d'un Auftrag donné par von/bis. Avant, `tageZwischen` de l'Unterkunft (borne 62, faite pour un candidat de logement) coupait SANS UN MOT : un Auftrag de 91 nuits était jugé sur 62, Erlös et lacunes compris. Une année au plus ; au-delà, la coupe est dite dans `grenzen`, jamais muette.

/** Les sources que la projection lit, et leur nom lisible. */
export const QUELLEN = Object.freeze({
  weeks: "Wochenplan", stammdaten: "Stammdaten", antraege: "Abwesenheiten",
  schulungen: "Schulungen", maDokumente: "Mitarbeiter-Dokumente", qualis: "Qualifikationen",
  verf: "Verfügbarkeit", inventar: "Inventar", bewegungen: "Materialbewegungen",
  entscheidungen: "Unterkunft-Entscheidungen", regeln: "Unterkunft-Regeln", preise: "Preise",
});

// ------------------------------------------------------------
//  LES NUITS DE L'AUFTRAG.
// ------------------------------------------------------------
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const lokal = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const montagIso = (d) => {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return isoDay(m);
};

/** Les nuits demandées : la liste explicite si elle est donnée, sinon chaque
 *  jour de `von` à `bis` inclus. Une date illisible n'entre pas : elle est
 *  rendue à part dans `unlesbar`, jamais devinée. */
export function auftragNaechte(auftrag) {
  const a = auftrag && typeof auftrag === "object" ? auftrag : null;
  if (!a) return { naechte: [], unlesbar: [] };
  let gekuerzt = 0; const roh = Array.isArray(a.naechte) && a.naechte.length ? a.naechte : [];   // A3-lib-13 : même lecture des bornes que `tageZwischen` (unterkunft/entscheidung.js) ; seule la borne change, nommée, et dite quand elle coupe
  if (!roh.length) { const va = revDate(clean(text(a.von)).slice(0, 10) + "T12:00:00"), bi = revDate(clean(text(a.bis)).slice(0, 10) + "T12:00:00"); if (va && bi && bi >= va) for (const d = new Date(va); d <= bi; d.setDate(d.getDate() + 1)) { if (roh.length < MAX_AUFTRAG_NAECHTE) roh.push(isoDay(d)); else gekuerzt++; } }
  const unlesbar = [];
  const gut = new Set();
  for (const r of roh) {
    const s = text(r).slice(0, 10);
    if (ISO.test(s) && isoDay(lokal(s)) === s) gut.add(s); else unlesbar.push(text(r));
  }
  return gekuerzt > 0 ? { naechte: [...gut].sort(), unlesbar, gekuerzt } : { naechte: [...gut].sort(), unlesbar };   // `gekuerzt` n'apparaît QUE s'il y a une coupe : la forme d'avant reste la même (épinglée par s7 ⑦)
}

/** Les vacations demandées par nuit, en codes du catalogue. Une fonction
 *  inconnue du catalogue reste dans la liste sous son texte : on ne la jette
 *  pas, on ne lui invente pas de titre. */
export function auftragFunktionen(auftrag) {
  const out = [];
  for (const f of (auftrag && Array.isArray(auftrag.funktionen) ? auftrag.funktionen : [])) {
    if (!f) continue;
    const code = funktionsCode(f.code) || text(f.code);
    const n = Math.trunc(Number(f.anzahl));
    if (!code || !Number.isFinite(n) || n <= 0) continue;
    const da = out.find((x) => x.code === code);
    if (da) da.anzahl += n; else out.push({ code, anzahl: n, kurz: funktionsKuerzel(code) || "" });
  }
  return out;
}

// ------------------------------------------------------------
//  LE PLAN, LU UNE FOIS.
// ------------------------------------------------------------
function planIndex(weeks, register = null) {   // fix:homonyme_1222 : avec le registre, la clé est la personne (maId) ; sans, le nom
  const proTag = new Map();       // iso → Map(nameKey | personKey → [einsatz])
  const proMontag = new Map();    // montagIso → week
  for (const w of weeks) {
    if (!w || typeof w !== "object") continue;
    const m = revDate(w.monday);
    if (!m) continue;
    proMontag.set(montagIso(m), w);
    for (const e of weekEinsaetze(w)) {
      if (!geplanteSchicht(e)) continue;
      const nk = namensSchluessel(e.name);
      if (!nk) continue;
      const d = new Date(m.getFullYear(), m.getMonth(), m.getDate() + Number(e.tag));
      const iso = isoDay(d);
      if (!iso) continue;
      let k = proTag.get(iso);
      if (!k) { k = new Map(); proTag.set(iso, k); }
      const wer = register ? register.vonSchicht(e) : { schluessel: [nk], unklar: false };
      const eintrag = {
        einsatzId: text(e.id), weekTag: text(w.tag), tag: Number(e.tag),
        baustelle: text(e.baustelle), funktion: text(e.funktion),
        code: funktionsCode(e.funktion) || text(e.funktion),
        von: text(e.von), bis: text(e.bis), name: clean(e.name),
      };
      for (const s of wer.schluessel) {
        const l = k.get(s), x = wer.unklar ? { ...eintrag, unklar: true } : eintrag;
        if (l) l.push(x); else k.set(s, [x]);
      }
    }
  }
  return { proTag, proMontag };
}

/** Un bloc fictif qui porte UNE vacation simulée — rien n'est écrit : il vit
 *  dans une copie de la semaine le temps d'un appel à `arbzgMap`. */
function simulierterBlock(name, tagIndex, uhrzeit, funktion, baustelle) {
  const b = emptyBlock();
  b.titles[tagIndex] = baustelle || "Machbarkeit";
  b.days[tagIndex] = { ...b.days[tagIndex], uhrzeit };
  const perDay = Array(7).fill(null).map(() => ({}));
  perDay[tagIndex] = { gemeldet: name, funktion };
  b.pers = [{ perDay }];
  return b;
}

// ------------------------------------------------------------
//  LA MISE EN RELATION : une nuit, des places, des personnes.
//  Un couplage maximal (Kuhn) : une personne ne tient qu'une place par nuit,
//  et une personne qui sait tenir deux fonctions va là où elle manque. L'ordre
//  des Stammdaten départage — la machine ne classe personne ici, elle dit si
//  c'est POSSIBLE ; le choix de QUI reste à l'Einsatzleitung.
// ------------------------------------------------------------
function koppeln(plaetze, kandidatenJePlatz, start = null) {
  const platzVon = start ? new Map(start.platzVon) : new Map();   // person → platz
  const personVon = start ? new Map(start.personVon) : new Map(); // platz → person
  const versuche = (p, gesehen) => {
    for (const k of kandidatenJePlatz(p)) {
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      const belegt = platzVon.get(k);
      if (belegt === undefined || versuche(belegt, gesehen)) {
        platzVon.set(k, p); personVon.set(p, k);
        return true;
      }
    }
    return false;
  };
  for (const p of plaetze) {
    if (personVon.has(p)) continue;
    versuche(p, new Set());
  }
  return { platzVon, personVon };
}

/**
 *  @param {object} arg
 *  @param {object} arg.auftrag     { projektId, titel, baustelle, kunde, naechte|von+bis, uhrzeit,
 *                                    funktionen:[{code,anzahl}], material:[{name,menge,artikelId}],
 *                                    fremdPreise:{code:€ je Schicht}, wirtschaft:{entfernungKm,
 *                                    kostenOhneMobilitaetEuro, preisProNachtEuro} }
 *  @param {Array|null}  arg.weeks        `state:weeks` — `null` = non lu.
 *  @param {object|null} arg.sd           Stammdaten (l'effectif) — `null` = non lu.
 *  @param {object|null} arg.verf         `state:verf` — `null` = non lu (≠ rien déclaré).
 *  @param {Array|null}  arg.antraege     `state:antraege` — `null` = non lu.
 *  @param {object|null} arg.dokumente    { maDokumente, dokumentTypen, qualis, schulungen } — chaque champ `null` = non lu.
 *  @param {object|null} arg.material     { inventar, bewegungen } — `null` = non lu.
 *  @param {object|null} arg.unterkuenfte { entscheidungen, regeln, kraftstoff, baustellenAdr }.
 *  @param {object|null} arg.preise       { projekt, katalogKunde } — `null` = non lu.
 *  @param {string|Date} arg.jetzt        l'heure de lecture.
 */
export function machbarkeit({
  auftrag = null, weeks = null, sd = null, verf = null, antraege = null,
  dokumente = null, material = null, unterkuenfte = null, preise = null, jetzt = null,
} = {}) {
  const a = auftrag && typeof auftrag === "object" ? auftrag : null;
  const { naechte, unlesbar, gekuerzt } = auftragNaechte(a);
  const funktionen = auftragFunktionen(a);
  const baustelle = text(a && a.baustelle);
  const uhrzeit = text(a && a.uhrzeit);
  const [vonZeit, bisZeit] = splitUhrzeit(uhrzeit);
  const zeitLesbar = !!(vonZeit && bisZeit);

  // ① CE QUI A ÉTÉ LU, ET CE QUI NE L'A PAS ÉTÉ.
  const D = dokumente && typeof dokumente === "object" ? dokumente : null;
  const maDokumente = D && Array.isArray(D.maDokumente) ? D.maDokumente : null;
  const dokumentTypen = D && Array.isArray(D.dokumentTypen) ? D.dokumentTypen : null;
  const qualis = D && Array.isArray(D.qualis) ? D.qualis : null; const maFunktionen = (D && D.maFunktionen) || null;
  const schulungen = D && Array.isArray(D.schulungen) ? D.schulungen : null;
  const mitarbeiter = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.filter(Boolean) : null;
  const fehlendeQuellen = [];
  if (!Array.isArray(weeks)) fehlendeQuellen.push("weeks");
  if (!mitarbeiter) fehlendeQuellen.push("stammdaten");
  if (!Array.isArray(antraege)) fehlendeQuellen.push("antraege");
  if (!schulungen) fehlendeQuellen.push("schulungen");
  if (!maDokumente || !dokumentTypen) fehlendeQuellen.push("maDokumente");
  if (!qualis) fehlendeQuellen.push("qualis");
  if (!verf || typeof verf !== "object") fehlendeQuellen.push("verf");
  // Les juges sans lesquels un « gedeckt » serait un mensonge : chacun ne peut
  // qu'EXCLURE, donc son absence gonfle la capacité.
  const fehlendeRichter = fehlendeQuellen.filter((q) => ["weeks", "stammdaten", "antraege",
    "schulungen", "maDokumente", "qualis"].includes(q));

  const ruheAn = ruheWochengrenzeAn(); const grenzen = ruheAn ? [GRENZEN_TEXT.MATERIAL_DRAUSSEN] : [GRENZEN_TEXT.ARBZG_WOCHE, GRENZEN_TEXT.MATERIAL_DRAUSSEN];   // hotfix:ruhe_wochengrenze_1215 : AN, le repos se juge aussi avec la semaine voisine — la limite « innerhalb der Kalenderwoche » n'est plus vraie ; AUS : la liste d'aujourd'hui
  if (!zeitLesbar) grenzen.push(GRENZEN_TEXT.KEINE_UHRZEIT); if (gekuerzt > 0) grenzen.push(zeitraumGekuerzt(gekuerzt));

  const stand = {
    quelle: "machbarkeit",
    gelesenAm: jetzt ? text(jetzt instanceof Date ? jetzt.toISOString() : jetzt) : null,
    fehlendeQuellen,
    unlesbareNaechte: unlesbar,
    grenzen,
    regeln: ["abwesenheitAm", "schulungAm", "maPlanbar", "qualifikationFuer", "arbzgMap",
      "materialVerlauf", "artikelStand", "naechteRechnen", "fahrtKosten", "unterkunftKosten",
      "ersparnisRechnen", "regelMitKraftstoff", "preisVon"],
    zeitraum: naechte.length ? { von: naechte[0], bis: naechte[naechte.length - 1] } : null,
  };

  const nachtListe = naechte.map((iso) => ({ iso, datum: lokal(iso), wochentag: (lokal(iso).getDay() + 6) % 7 }));
  const leer = {
    schreibt: false, hinweis: MACHBARKEIT_TEXT.SIMULATION, planHinweis: MACHBARKEIT_TEXT.PLAN_UNVERAENDERT,
    stand, naechte: nachtListe, zeilen: null, optionen: null, wirtschaft: null,
  };
  // Sans plan ni effectif, il n'y a rien à mettre en relation : la projection
  // rend `zeilen: null` (« pas mesuré ») et non une liste vide.
  if (!a || !naechte.length || !funktionen.length || !Array.isArray(weeks) || !mitarbeiter) return leer;

  const register = homonymeAn() ? personenRegister(mitarbeiter) : null;   // fix:homonyme_1222 : l'identité est le maId
  const nameVonMa = (ma) => (register ? register.anzeige(ma) : clean(ma.name));
  const mitId = (ma) => (register ? { maId: text(ma.id) } : {});   // le lecteur retrouve la personne par son id, pas par son nom
  const { proTag, proMontag } = planIndex(weeks, register); if (ruheAn && zeitLesbar && nachbarwocheFehlt(naechte, (m) => proMontag.has(m))) grenzen.unshift(RUHE_WOCHENGRENZE_TEXT.NACHBARWOCHE_FEHLT);   // hotfix:ruhe_wochengrenze_1215 : une semaine voisine absente du plan se dit, elle n'exclut personne

  // Le dossier personnel découpé par personne, une fois ; le verdict mémorisé.
  const docsJePerson = new Map();
  if (maDokumente) {
    for (const d of maDokumente) {
      if (!d || d.deletedAt) continue;
      const k = text(d.mitarbeiterId);
      if (!k) continue;
      const l = docsJePerson.get(k);
      if (l) l.push(d); else docsJePerson.set(k, [d]);
    }
  }
  const planbarCache = new Map();
  const planbarAm = (maId, code, nacht) => {
    const k = `${maId}|${code}|${nacht.iso}`;
    if (!planbarCache.has(k)) planbarCache.set(k,
      ((r) => r.planbar || (hfAbdeckungAn() && nurNichtGeprueft(r) ? UNSICHER.NACHWEIS_OFFEN : false))(maPlanbar(docsJePerson.get(maId) || [] /* dossier LU : sans pièce = lu et vide */, dokumentTypen, [code], nacht.datum, sd, { maId })));   // DROITS-FUITES B2 : maId
    return planbarCache.get(k);
  };
  const arbzgVorher = new Map(); const ruheVerletzt1215 = (name, code, nacht, nk = namensSchluessel(name), nur = null) => { const r = ruhePruefen({ nachtIso: nacht.iso, von: vonZeit, bis: bisZeit, schichtenAm: (iso) => ((proTag.get(iso) && proTag.get(iso).get(nk)) || []).filter((e) => !nur || nur(e, iso)) }); if (!r.nachbar) return false; if (r.verletzt) return true; const w = proMontag.get(montagIso(nacht.datum)); const allein = arbzgMap({ tag: w ? w.tag : "", monday: w ? w.monday : lokal(montagIso(nacht.datum)).toISOString(), blocks: [...(w && Array.isArray(w.blocks) ? w.blocks.map(() => null) : []), simulierterBlock(name, nacht.wochentag, `${vonZeit}-${bisZeit}`, `${code} ${funktionsKuerzel(code) || ""}`.trim(), baustelle)] }); return arbzgHinweise(allein, name, nacht.wochentag).includes(">10h"); };   // hotfix:ruhe_wochengrenze_1215 (R04, R05) : le repos face aux Schichten de la personne PAR DATE (semaine voisine comprise), en instants de Berlin (même verdict en UTC et à Berlin) ; le plafond « >10h » reste jugé par arbzgMap, sur la vacation simulée à sa place dans la semaine (aucune autre Schicht de la personne ne commence ce jour-là : `pruefen` l'a déjà dite « anderweitig eingeplant »)
  const ruheVerletzt = (name, code, nacht) => {
    if (!zeitLesbar) return null; if (ruheAn) return ruheVerletzt1215(name, code, nacht);   // hotfix:ruhe_wochengrenze_1215
    const mi = montagIso(nacht.datum);
    const w = proMontag.get(mi);
    if (!w) return false;           // aucune autre vacation connue cette semaine-là
    const nk = namensSchluessel(name);
    const tg = nacht.wochentag;
    // Personne sans vacation voisine dans la semaine : rien ne peut naître.
    const nachbar = [tg - 1, tg + 1].some((t) => {
      if (t < 0 || t > 6) return false;
      const d = new Date(nacht.datum); d.setDate(d.getDate() + (t - tg));
      const k = proTag.get(isoDay(d));
      return !!(k && k.get(nk));
    });
    if (!nachbar) return false;
    if (!arbzgVorher.has(mi)) arbzgVorher.set(mi, arbzgMap(w));
    const vorher = arbzgVorher.get(mi);
    const mit = arbzgMap({ ...w, blocks: [...(Array.isArray(w.blocks) ? w.blocks : []),
      simulierterBlock(name, tg, `${vonZeit}-${bisZeit}`, `${code} ${funktionsKuerzel(code) || ""}`.trim(), baustelle)] });
    for (const t of [tg - 1, tg, tg + 1]) {
      if (t < 0 || t > 6) continue;
      if (arbzgHinweise(mit, name, t).length > arbzgHinweise(vorher, name, t).length) return true;
    }
    return false;
  };
  const verfAm = (ma, maId, iso) => {
    const da = wortAm(ma, iso, verf && verf[maId] ? text(verf[maId][iso]) : null); if (da) return da.wort;   // plan:verfuegbarkeit_woche_1226
    if (!verf || typeof verf !== "object") return null;
    const je = verf[maId];
    if (!je || typeof je !== "object") return "";
    return text(je[iso]);
  };

  /** fix:homonyme_1222 : le repos de CETTE personne (par sa clé). `mitUnklaren` : aussi les Schichten au nom ambigu. Sans
   *  hotfix:ruhe_wochengrenze_1215, seule la même semaine compte, comme hier. */
  const ruheJePerson = (ma, code, nacht, mitUnklaren) => {
    if (!zeitLesbar) return null;
    const woche = montagIso(nacht.datum);
    return ruheVerletzt1215(ma.name, code, nacht, register.personKey(ma), (e, iso) => (mitUnklaren || !e.unklar) && (ruheAn || montagIso(lokal(iso)) === woche));
  };

  /** Le verdict d'UNE personne pour UNE fonction, UNE nuit.
   *  → { ok:true, sicher, grund? } | { ok:false, grund, einsaetze? } */
  const pruefen = (ma, code, nacht) => {
    const maId = text(ma.id);
    const nk = register ? register.personKey(ma) : namensSchluessel(ma.name);
    const alle = (proTag.get(nacht.iso) && proTag.get(nacht.iso).get(nk)) || null;
    const belegt = alle && register ? alle.filter((e) => !e.unklar) : alle;   // un nom porté par deux personnes n'engage aucune des deux
    const hier = belegt ? belegt.filter((e) => baustelle && gleicherName(e.baustelle, baustelle) && e.code === code) : [];
    if (Array.isArray(antraege) && abwesenheitAm({ antraege }, ma, nacht.iso)) return { ok: false, grund: AUSNAHME.ABWESEND };
    if (schulungen && schulungAm({ schulungen }, ma, nacht.iso)) return { ok: false, grund: AUSNAHME.SCHULUNG };
    if (maDokumente && dokumentTypen && !planbarAm(maId, code, nacht)) return { ok: false, grund: AUSNAHME.NACHWEIS };
    if (qualis) {
      const s = hfAbdeckungAn() ? scheinLage(qualis, ma, maId, code, nacht.datum, nacht.iso, docsJePerson.get(maId) || [], dokumentTypen) : qualifikationFuer(qualis, ma.name, code, nacht.datum, maId);   // hotfix:abdeckung_1214 : la Prüfung au dossier vaut le Schein ; « offen » n'exclut pas
      // 23.12.2026, ordre du Chef : la porte (ligne du dessus) dit seule si une Sperre ferme ; un titre échu, ou absent chez qui exerce la fonction, n'écarte plus
      if (s === "fehlt" && ohneFunktionUndTitel(s, ma, maFunktionen, code)) return { ok: false, grund: AUSNAHME.SCHEIN_FEHLT };
    }
    const v = verfAm(ma, maId, nacht.iso);
    if (hier.length && v === "nein" && wortAm(ma, nacht.iso)) return { ok: false, grund: AUSNAHME.NICHT_VERFUEGBAR };   // ordre du Chef, 26.12. : quelqu'un qui n'est pas là ne couvre rien, même écrit au plan
    // Déjà sur CET Auftrag, pour cette fonction : le plan est un fait plus fort
    // qu'une déclaration absente.
    if (hier.length) return { ok: true, sicher: true, schonHier: true };
    if (belegt && belegt.length) return { ok: false, grund: AUSNAHME.ANDERWEITIG_EINGEPLANT, einsaetze: belegt };
    if ((register ? ruheJePerson(ma, code, nacht, false) : ruheVerletzt(ma.name, code, nacht)) === true) return { ok: false, grund: MACHBARKEIT_AUSNAHME.ARBZG_RUHE };
    if (v === "nein") return { ok: false, grund: AUSNAHME.NICHT_VERFUEGBAR };
    if (register && ((alle && alle.length) || ruheJePerson(ma, code, nacht, true) === true)) return { ok: true, sicher: false, grund: ZUORDNUNG_UNKLAR };
    if (v === null) return { ok: true, sicher: false, grund: UNSICHER.VERFUEGBARKEIT_NICHT_GELESEN };
    if (v === "") return { ok: true, sicher: false, grund: UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT };
    return hfAbdeckungAn() && maDokumente && dokumentTypen && planbarAm(maId, code, nacht) === UNSICHER.NACHWEIS_OFFEN ? { ok: true, sicher: false, grund: UNSICHER.NACHWEIS_OFFEN } : hfAbdeckungAn() && qualis && ohneFunktionUndTitel(scheinLage(qualis, ma, maId, code, nacht.datum, nacht.iso, docsJePerson.get(maId) || [], dokumentTypen), ma, maFunktionen, code) ? { ok: true, sicher: false, grund: UNSICHER.SCHEIN_OFFEN } : { ok: true, sicher: true };   // hotfix:abdeckung_1214
  };

  const personKey = (ma) => text(ma.id) || `name:${namensSchluessel(ma.name)}`;
  const nachtBefund = [];   // par nuit : places, couplage, verdicts

  for (const nacht of nachtListe) {
    const plaetze = [];
    for (const f of funktionen) for (let i = 0; i < f.anzahl; i++) plaetze.push(`${f.code}#${i}`);
    const verdikt = new Map();   // code → Map(personKey → verdict)
    for (const f of funktionen) {
      const m = new Map();
      for (const ma of mitarbeiter) m.set(personKey(ma), { ma, ...pruefen(ma, f.code, nacht) });
      verdikt.set(f.code, m);
    }
    const codeVon = (p) => p.split("#")[0];
    const kand = (nurSicher) => (p) => {
      const out = [];
      for (const [k, v] of verdikt.get(codeVon(p))) if (v.ok && (v.sicher || !nurSicher)) out.push(k);
      return out;
    };
    const sicher = koppeln(plaetze, kand(true));
    const alle = koppeln(plaetze, kand(false), sicher);
    nachtBefund.push({ nacht, plaetze, verdikt, kopplung: alle, codeVon });
  }

  // ② LES LIGNES DES FONCTIONS.
  const nameVon = new Map(mitarbeiter.map((ma) => [personKey(ma), nameVonMa(ma)]));
  const zeilen = [];
  for (const f of funktionen) {
    const proNacht = [];
    const personen = new Set();
    for (const nb of nachtBefund) {
      const v = nb.verdikt.get(f.code);
      const besetzt = nb.plaetze.filter((p) => nb.codeVon(p) === f.code)
        .map((p) => nb.kopplung.personVon.get(p)).filter((k) => k !== undefined);
      const sicher = besetzt.filter((k) => v.get(k).sicher).map((k) => nameVon.get(k));
      const zuBestaetigen = besetzt.filter((k) => !v.get(k).sicher)
        .map((k) => ({ name: nameVon.get(k), grund: v.get(k).grund }));
      for (const k of besetzt) personen.add(nameVon.get(k));
      const ausgeschlossen = [], unsicher = [], mobilisierbar = [];
      for (const [, x] of v) {
        if (!x.ok) ausgeschlossen.push({ name: nameVonMa(x.ma), ...mitId(x.ma), grund: x.grund,
          ...(x.einsaetze ? { einsaetze: x.einsaetze } : {}) });
        else if (!x.sicher) unsicher.push({ name: nameVonMa(x.ma), ...mitId(x.ma), grund: x.grund });
        else mobilisierbar.push(nameVonMa(x.ma));
      }
      proNacht.push({
        iso: nb.nacht.iso, wochentag: nb.nacht.wochentag, benoetigt: f.anzahl,
        sicher, zuBestaetigen, fehlt: Math.max(0, f.anzahl - besetzt.length),
        mobilisierbar, unsicher, ausgeschlossen, ...(paarAn() ? { kandidaten: [...v].filter(([, x]) => x.ok).map(([k, x]) => ({ k, name: nameVonMa(x.ma), sicher: !!x.sicher, schonHier: !!x.schonHier })) } : {}),   // hotfix:machbarkeit_paar_1215 : les identifiants, pour le couplage commun
      });
    }
    const luecken = proNacht.filter((n) => n.fehlt > 0).map((n) => n.iso);
    const offen = proNacht.some((n) => n.zuBestaetigen.length > 0);
    let status;
    if (luecken.length) status = ZEILEN_STAND.LUECKE;
    else if (fehlendeRichter.length) status = ZEILEN_STAND.NICHT_BEURTEILBAR;
    else status = offen ? ZEILEN_STAND.ZU_BESTAETIGEN : ZEILEN_STAND.GEDECKT;
    zeilen.push({
      art: "funktion", code: f.code, kurz: f.kurz, label: `${f.code} ${f.kurz}`.trim(),
      anzahl: f.anzahl, status, text: MACHBARKEIT_TEXT[{
        gedeckt: "GEDECKT", zu_bestaetigen: "ZU_BESTAETIGEN", luecke: "LUECKE", nicht_beurteilbar: "NICHT_BEURTEILBAR",
      }[status]],
      luecken, personen: [...personen], naechte: proNacht,
      vorbehalt: fehlendeRichter.length ? [...fehlendeRichter] : [],
    });
  }

  // ③ LE MATÉRIEL.
  zeilen.push(materialZeile({ auftrag: a, weeks, material, nachtListe, baustelle }));

  // ④ L'UNTERKUNFT.
  const uk = unterkunftZeile({ unterkuenfte, baustelle, naechte, ...(paarAn() ? { deckt: (e) => buchungDeckt(e, naechte) } : {}) }); if (paarAn()) uk.zeile = unterkunftNaechte({ zeile: uk.zeile, entscheidungen: unterkuenfte && Array.isArray(unterkuenfte.entscheidungen) ? unterkuenfte.entscheidungen : null, baustelle, naechte, benoetigt: funktionen.reduce((s, f) => s + (Number(f.anzahl) || 0), 0), stand: ZEILEN_STAND });   // hotfix:machbarkeit_paar_1215 : nuit par nuit
  zeilen.push(uk.zeile);

  // ⑤ LES OPTIONS.
  const optionen = optionenRechnen({ auftrag: a, zeilen, nachtBefund, mitarbeiter, pruefen, nameVonMa,
    personKey, funktionen, preise, zeitLesbar, vonZeit, bisZeit });

  // ⑥ LA WIRTSCHAFT.
  const wirtschaft = wirtschaftRechnen({ auftrag: a, funktionen, naechte, preise, unterkuenfte,
    uk, zeitLesbar, vonZeit, bisZeit, uhrzeit, optionen, gekuerzt });
  zeilen.push(wirtschaft.zeile);

  return { ...leer, zeilen, optionen, wirtschaft };
}

// ------------------------------------------------------------
//  ③ LE MATÉRIEL — l'équipement déjà affecté ailleurs la même nuit.
// ------------------------------------------------------------
function materialZeile({ auftrag, weeks, material, nachtListe, baustelle }) {
  const gefragt = (Array.isArray(auftrag.material) ? auftrag.material : [])
    .filter((m) => m && clean(m.name));
  if (!gefragt.length) return { art: "material", status: "kein", text: MACHBARKEIT_TEXT.MAT_KEIN, positionen: [] };
  const M = material && typeof material === "object" ? material : null;
  const inventar = M && Array.isArray(M.inventar) ? M.inventar : null;
  const bewegungen = M && Array.isArray(M.bewegungen) ? M.bewegungen : null;
  if (!inventar || !bewegungen) {
    return { art: "material", status: ZEILEN_STAND.NICHT_BEURTEILBAR, text: MACHBARKEIT_TEXT.MAT_NICHT_GELESEN,
      positionen: gefragt.map((m) => ({ name: clean(m.name), menge: zahlOderNull(m.menge), naechte: [] })),
      fehlendeQuellen: [...(inventar ? [] : ["inventar"]), ...(bewegungen ? [] : ["bewegungen"])] };
  }
  // Ce que le plan sort AILLEURS, par jour et par article. Un jour annulé ne
  // sort rien (la règle de `geplanteAusgabe`).
  const verlauf = materialVerlauf(weeks).filter((v) => v.dateIso
    && !(baustelle && gleicherName(v.baustelle, baustelle))
    && (!v.dayStatus || statusWirkung(v.dayStatus).zaehlt));
  const positionen = [];
  let gebunden = false, unbekannt = false;
  for (const m of (paarAn() ? materialGruppieren(gefragt, inventar, normName, mengeZahl) : gefragt)) {   // hotfix:machbarkeit_paar_1215 : un article, une demande — deux lignes ne consomment plus le même stock
    const menge = zahlOderNull(mengeZahl(m.menge));
    const art = inventar.find((x) => x && ((m.artikelId && x.id === m.artikelId) || normName(x.name) === normName(m.name))) || null;
    if (!art || menge == null) {
      unbekannt = true;
      positionen.push({ name: clean(m.name), menge, artikelId: art ? art.id : null,
        status: "unbekannt", text: art ? MACHBARKEIT_TEXT.MAT_MENGE : MACHBARKEIT_TEXT.MAT_UNBEKANNT, naechte: [] });
      continue;
    }
    const st = artikelStand(art, bewegungen);
    const nutzbar = R2(Math.max(0, st.bestand - st.defekt));
    const naechte = nachtListe.map((n) => {
      const anderswo = verlauf.filter((v) => v.dateIso === n.iso
        && ((v.artikelId && v.artikelId === art.id) || normName(v.name) === normName(art.name)))
        .map((v) => ({ baustelle: v.baustelle, menge: zahlOderNull(mengeZahl(v.menge)) }));
      const dort = R2(anderswo.reduce((s, x) => s + (x.menge || 0), 0));
      const frei = R2(nutzbar - dort);
      const ok = frei >= menge;
      if (!ok) gebunden = true;
      return { iso: n.iso, frei, anderswo, reicht: ok, ...(paarAn() ? { fehlt: R2(Math.max(0, menge - frei)) } : {}) };
    });
    positionen.push({ name: clean(art.name), menge, artikelId: art.id, bestand: st.bestand, defekt: st.defekt, ...(m.zeilen > 1 ? { zusammengefasst: m.zeilen } : {}),
      status: naechte.every((n) => n.reicht) ? "frei" : "gebunden", naechte });
  }
  const status = gebunden ? ZEILEN_STAND.LUECKE : (unbekannt ? ZEILEN_STAND.NICHT_BEURTEILBAR : ZEILEN_STAND.GEDECKT);
  return { art: "material", status,
    text: gebunden ? (paarAn() ? materialGrund1215(positionen, MACHBARKEIT_TEXT.MAT_GEBUNDEN) : MACHBARKEIT_TEXT.MAT_GEBUNDEN) : (unbekannt ? MACHBARKEIT_TEXT.MAT_UNBEKANNT : MACHBARKEIT_TEXT.MAT_FREI),
    positionen };
}

// ------------------------------------------------------------
//  ④ L'UNTERKUNFT — l'offre et son état de réservation.
// ------------------------------------------------------------
function unterkunftZeile({ unterkuenfte, baustelle, naechte, deckt }) {   // hotfix:machbarkeit_paar_1215 : `deckt` (clé AN) = les NUITS de la réservation (`buchungDeckt`, la même source que la ligne nuit par nuit) ; absent (AUS) : le chevauchement des dates d'aujourd'hui
  const U = unterkuenfte && typeof unterkuenfte === "object" ? unterkuenfte : null;
  const entscheidungen = U && Array.isArray(U.entscheidungen) ? U.entscheidungen : null;
  if (!entscheidungen) {
    return { zeile: { art: "unterkunft", status: ZEILEN_STAND.NICHT_BEURTEILBAR, text: MACHBARKEIT_TEXT.UK_NICHT_GELESEN,
      angebot: null, fehlendeQuellen: ["entscheidungen"] }, angebot: null, preisProNacht: null };
  }
  const von = naechte[0], bis = naechte[naechte.length - 1];
  const passend = entscheidungen.filter((e) => e && !e.zurueckgenommen && text(e.wahl) === "unterkunft"
    && clean(e.angebotName) && baustelle && gleicherName(e.baustelle, baustelle)
    && (deckt ? deckt(e) : text(e.von).slice(0, 10) <= bis && (text(e.bis).slice(0, 10) || text(e.von).slice(0, 10)) >= von));
  const gebucht = passend.find((e) => ["gebucht", "beendet"].includes(text(e.schritt))) || null;
  const offen = passend.find((e) => !["gebucht", "beendet"].includes(text(e.schritt))) || null;
  const e = gebucht || offen;
  if (e) {
    const preis = preisProNachtAus(e);
    return { zeile: { art: "unterkunft", status: gebucht ? ZEILEN_STAND.GEDECKT : ZEILEN_STAND.ZU_BESTAETIGEN,
      text: gebucht ? MACHBARKEIT_TEXT.UK_GEBUCHT : MACHBARKEIT_TEXT.UK_ANGEBOT,
      angebot: { name: clean(e.angebotName), quelle: clean(e.quelle) || null, schritt: text(e.schritt) || null,
        preisProNacht: preis, von: text(e.von), bis: text(e.bis) || null, gebucht: !!gebucht } },
    angebot: e, preisProNacht: preis, gebucht: !!gebucht, preisQuelle: preis == null ? null : "angebot" };
  }
  const bekannt = bekannteUnterkuenfte({ entscheidungen, baustelle,
    baustellenAdr: U.baustellenAdr && typeof U.baustellenAdr === "object" ? U.baustellenAdr : {} });
  if (bekannt.length) {
    const b = bekannt[0];
    return { zeile: { art: "unterkunft", status: ZEILEN_STAND.ZU_BESTAETIGEN, text: MACHBARKEIT_TEXT.UK_ERFAHRUNG,
      angebot: { name: b.name, quelle: b.quelle || null, schritt: null, preisProNacht: b.preisProNacht,
        preisVom: b.preisVom || null, naehe: b.naehe, gebucht: false } },
    angebot: b, preisProNacht: b.preisProNacht, gebucht: false, preisQuelle: b.preisProNacht == null ? null : "erfahrung" };
  }
  return { zeile: { art: "unterkunft", status: ZEILEN_STAND.LUECKE, text: MACHBARKEIT_TEXT.UK_KEIN, angebot: null },
    angebot: null, preisProNacht: null, gebucht: false, preisQuelle: null };
}

// ------------------------------------------------------------
//  ⑤ LES OPTIONS A, B, C — sous les nuits non couvertes.
// ------------------------------------------------------------
function optionenRechnen({ auftrag, zeilen, nachtBefund, mitarbeiter, pruefen, nameVonMa, personKey,
  funktionen, preise, zeitLesbar, vonZeit, bisZeit }) {
  const fz = zeilen.filter((z) => z.art === "funktion");
  const luecken = [];
  for (const z of fz) for (const n of z.naechte) if (n.fehlt > 0) luecken.push({ iso: n.iso, code: z.code, label: z.label, fehlt: n.fehlt });
  if (!luecken.length) return { A: [], B: [], C: null, luecken: [] };

  // A — une personne prise ailleurs la même nuit, qui passe tous les autres
  // juges ; ET la vacation que son départ DÉCOUVRE là-bas, avec ce que l'on
  // sait d'un remplaçant à l'origine.
  // ------------------------------------------------------------
  //  S088-6 (BUGS-947) — LE MEME HOMME LIBRE ETAIT COMPTE PLUSIEURS FOIS.
  //
  //  Le compte des remplacants « a l origine » n ecartait que les gens que
  //  l Auftrag mobilise deja et la personne qu on deplace. Deux consequences,
  //  toutes deux dans le sens qui rassure a tort :
  //    · une nuit qui decouvre DEUX vacations a l origine comptait le meme
  //      homme libre pour chacune — il ne peut en couvrir qu une ;
  //    · un homme lui-meme candidat de l Option A (celui qu on propose de
  //      deplacer) etait compte comme remplacant ailleurs la meme nuit : on ne
  //      peut pas a la fois le deplacer et le laisser ou il est.
  //  Un chiffre de remplacants surestime est ce qui fait dire oui a un Auftrag
  //  qu on ne pourra pas tenir.
  //
  //  Une PRE-PASSE nomme, par nuit, les candidats de l Option A ; puis un homme
  //  compte UNE fois par nuit, pour la premiere origine qui le trouve libre.
  // ------------------------------------------------------------
  const optionAPersonen = new Map();   // iso → Set(personKey) des candidats
  for (const l of luecken) {
    const nbv = nachtBefund.find((x) => x.nacht.iso === l.iso);
    const verdikt = nbv && nbv.verdikt ? nbv.verdikt.get(l.code) : null;
    const schon = optionAPersonen.get(l.iso) || new Set();
    for (const [, v] of (verdikt || [])) {
      if (v.ok || v.grund !== AUSNAHME.ANDERWEITIG_EINGEPLANT) continue;
      schon.add(personKey(v.ma));
    }
    optionAPersonen.set(l.iso, schon);
  }
  const ersatzGezaehlt = new Map();    // iso → Set(personKey) deja comptes

  const A = luecken.map((l) => {
    const nb = nachtBefund.find((x) => x.nacht.iso === l.iso);
    const gezaehlt = ersatzGezaehlt.get(l.iso) || new Set();
    ersatzGezaehlt.set(l.iso, gezaehlt);
    const kandidatenDerNacht = optionAPersonen.get(l.iso) || new Set();
    const imAuftrag = new Set([...nb.kopplung.personVon.values()]);
    const kandidaten = [];
    for (const [, v] of nb.verdikt.get(l.code)) {
      if (v.ok || v.grund !== AUSNAHME.ANDERWEITIG_EINGEPLANT) continue;
      const ursprung = v.einsaetze.map((e) => { // toujours posé avec ANDERWEITIG_EINGEPLANT
        // Le remplaçant possible À L'ORIGINE : les mêmes juges, sur la fonction
        // de là-bas, sans compter qui que ce soit que l'Auftrag mobilise déjà.
        let sicher = 0, zuBestaetigen = 0;
        const namen = [];
        for (const ma of mitarbeiter) {
          const k = personKey(ma);
          if (k === personKey(v.ma) || imAuftrag.has(k)) continue;
          // S088-6 : une fois par nuit, et jamais un candidat du deplacement.
          if (gezaehlt.has(k) || kandidatenDerNacht.has(k)) continue;
          const r = pruefen(ma, e.code, nb.nacht);
          if (!r.ok || r.schonHier) continue;
          gezaehlt.add(k);
          if (r.sicher) sicher++; else zuBestaetigen++;
          namen.push(nameVonMa(ma));
        }
        return { ...e, aufgedeckt: true, ersatzAmUrsprung: { sicher, zuBestaetigen, namen },
          text: sicher + zuBestaetigen > 0 ? MACHBARKEIT_TEXT.OPTION_A_ERSATZ : MACHBARKEIT_TEXT.OPTION_A_KEIN_ERSATZ };
      });
      kandidaten.push({ name: nameVonMa(v.ma), ursprung, arbzg: "nicht_geprueft", arbzgText: MACHBARKEIT_TEXT.OPTION_A_ARBZG });
    }
    return { ...l, text: kandidaten.length ? MACHBARKEIT_TEXT.OPTION_A : MACHBARKEIT_TEXT.OPTION_A_NIEMAND, kandidaten };
  });

  // B — la prestation externe : le prix est une DONNÉE saisie, jamais devinée.
  const fremd = auftrag.fremdPreise && typeof auftrag.fremdPreise === "object" ? auftrag.fremdPreise : null;
  const jeCode = new Map();
  for (const l of luecken) {
    const x = jeCode.get(l.code) || { code: l.code, label: l.label, schichten: 0, naechte: [] };
    x.schichten += l.fehlt; x.naechte.push(l.iso); jeCode.set(l.code, x);
  }
  const B = [...jeCode.values()].map((x) => {
    const p = fremd ? zahlOderNull(fremd[x.code]) : null;
    const preis = p != null && p > 0 ? p : null;
    return { ...x, preisJeSchicht: preis, kosten: preis == null ? null : R2(preis * x.schichten),
      text: MACHBARKEIT_TEXT.OPTION_B, preisText: preis == null ? MACHBARKEIT_TEXT.PREIS_FEHLT : null,
      formel: preis == null ? null : `${x.schichten} × ${euro(preis)} = ${euro(preis * x.schichten)}` };
  });

  // C — la couverture limitée aux nuits où TOUTES les places sont tenues.
  const machbar = [], zuBestaetigen = [];
  for (const nb of nachtBefund) {
    const voll = nb.plaetze.every((p) => nb.kopplung.personVon.has(p));
    if (!voll) continue;
    machbar.push(nb.nacht.iso);
    const offen = nb.plaetze.some((p) => !nb.verdikt.get(nb.codeVon(p)).get(nb.kopplung.personVon.get(p)).sicher);
    if (offen) zuBestaetigen.push(nb.nacht.iso);
  }
  const erl = erloesRechnen({ funktionen, naechteAnzahl: machbar.length, preise, zeitLesbar, vonZeit, bisZeit });
  const C = { naechte: machbar, zuBestaetigen, text: machbar.length ? MACHBARKEIT_TEXT.OPTION_C : MACHBARKEIT_TEXT.OPTION_C_KEINE,
    erloes: erl };
  return { A, B, C, luecken };
}

// ------------------------------------------------------------
//  LA RECETTE PRÉVISIONNELLE — prix SAISIS seulement.
// ------------------------------------------------------------
function preisGesetzt(preise, code) {
  const P = preise && typeof preise === "object" ? preise : null;
  if (!P) return false;
  const p = P.projekt && P.projekt.preise ? P.projekt.preise[code] : undefined;
  if (p != null && p !== "") return true;
  const k = P.katalogKunde && typeof P.katalogKunde === "object" ? P.katalogKunde[code] : undefined;
  return k != null && k !== "";
}

function erloesRechnen({ funktionen, naechteAnzahl, preise, zeitLesbar, vonZeit, bisZeit }) {
  if (!preise || typeof preise !== "object")
    return betragPosten({ wert: null, art: "erloes", label: "Erlös", grund: "Preise nicht gelesen" });
  if (!zeitLesbar)
    return betragPosten({ wert: null, art: "erloes", label: "Erlös", grund: "Uhrzeit unbekannt" });
  const stunden = netMinutes(vonZeit, bisZeit) / 60;
  const ohne = funktionen.filter((f) => !preisGesetzt(preise, f.code)).map((f) => f.code);
  if (ohne.length)
    return { ...betragPosten({ wert: null, art: "erloes", label: "Erlös", grund: "Preis fehlt" }), fehlendeCodes: ohne };
  let summe = 0;
  const teile = [];
  for (const f of funktionen) {
    const p = preisVon(preise.projekt || null, preise.katalogKunde || null, f.code);
    const b = R2(p * stunden * f.anzahl * naechteAnzahl);
    summe += b;
    teile.push(`${f.code}: ${naechteAnzahl} × ${f.anzahl} × ${formelStunden(stunden)} × ${euro(p)}`);   // B 18.12 C5 (hotfix:chiffres_c5_1217) : AN « 7,83 Std. » ; AUS : le texte d'avant
  }
  return { ...betragPosten({ wert: R2(summe), art: "erloes", label: "Erlös", quelle: "preisVon" }), formel: teile.join(" + "), stunden };
}

// ------------------------------------------------------------
//  ⑥ LE COMPARATIF TRAJETS CONTRE UNTERKUNFT.
// ------------------------------------------------------------
function wirtschaftRechnen({ auftrag, funktionen, naechte, preise, unterkuenfte, uk, zeitLesbar,
  vonZeit, bisZeit, uhrzeit, optionen, gekuerzt = 0 }) {
  // fix:naechte_voll_1222 : des nuits demandées n'ont pas été lues → aucun montant qui en dépend.
  const ohnePreis = gekuerzt > 0 && naechteVollAn();
  const W = auftrag.wirtschaft && typeof auftrag.wirtschaft === "object" ? auftrag.wirtschaft : null;
  const koepfe = funktionen.reduce((s, f) => s + f.anzahl, 0);
  const U = unterkuenfte && typeof unterkuenfte === "object" ? unterkuenfte : null;
  const regelnGelesen = !!(U && U.regeln && typeof U.regeln === "object");
  const regeln = regelnGelesen ? regelMitKraftstoff(U.regeln, U.kraftstoff && typeof U.kraftstoff === "object" ? U.kraftstoff : null) : null;
  const km = W ? zahlOderNull(W.entfernungKm) : null;
  const annahmen = [];

  const erloes = ohnePreis ? betragPosten({ wert: null, art: "erloes", label: "Erlös", grund: KEIN_PREIS_GEKUERZT })
    : erloesRechnen({ funktionen, naechteAnzahl: naechte.length, preise, zeitLesbar, vonZeit, bisZeit });
  const kostenRoh = W ? zahlOderNull(W.kostenOhneMobilitaetEuro) : null;
  const kosten = kostenRoh != null && kostenRoh >= 0
    ? betragPosten({ wert: kostenRoh, art: "kosten", label: "Kosten ohne Mobilität", quelle: "angegeben" })
    : betragPosten({ wert: null, art: "kosten", label: "Kosten ohne Mobilität", grund: "nicht angegeben" });

  const fahrt = (fahrten) => {
    if (!regeln) return { betrag: null, grund: "regeln_nicht_gelesen", formel: "Regeln nicht gelesen", annahmen: [] };
    return fahrtKosten({ distanzKm: km, fahrten, regeln });
  };
  const pendeln = ohnePreis ? { betrag: null, grund: "zeitraum_gekuerzt", formel: KEIN_PREIS_GEKUERZT, annahmen: [] }
    : fahrt(koepfe * naechte.length);
  const anAbreise = fahrt(koepfe);
  if (km != null) annahmen.push(`${koepfe} × ${km} km`);

  // Les nuits nécessaires : bloc par bloc de nuits qui se suivent.
  const nacht = zeitLesbar && !ohnePreis ? istNachtschicht(uhrzeit) : null;
  let naechteJeKopf = null, naechteFormel = ohnePreis ? KEIN_PREIS_GEKUERZT : "Uhrzeit unbekannt";
  if (nacht !== null) {
    const bloecke = tageInFolge(naechte).bloecke;
    let n = 0;
    const f = [];
    for (const b of bloecke) {
      const tage = tageAnzahl(b.von, b.bis);
      const r = naechteRechnen({ tage, nachtSchicht: nacht });
      n += r.naechte; f.push(r.formel);
    }
    naechteJeKopf = n; naechteFormel = f.join(" ; ");
  }
  const preisManuell = W ? zahlOderNull(W.preisProNachtEuro) : null;
  const preisProNacht = preisManuell != null && preisManuell > 0 ? preisManuell : uk.preisProNacht;
  const preisQuelle = preisManuell != null && preisManuell > 0 ? "angegeben" : uk.preisQuelle;
  const uebernachtung = naechteJeKopf == null
    ? { betrag: null, grund: ohnePreis ? "zeitraum_gekuerzt" : "uhrzeit_unbekannt", formel: naechteFormel }
    : unterkunftKosten({ naechte: naechteJeKopf * koepfe, preisProNachtEuro: preisProNacht, regeln });

  const posten = (b, label, grund) => (b != null
    ? betragPosten({ wert: b, art: "kosten", label })
    : betragPosten({ wert: null, art: "kosten", label, grund }));
  const spalte = (fahrtTeil, uebTeil) => {
    const zeilenW = [
      { feld: "erloes", posten: erloes, vorzeichen: 1 },
      { feld: "kosten", posten: kosten, vorzeichen: -1 },
      { feld: "fahrten", posten: posten(fahrtTeil.betrag, "Fahrten", fahrtTeil.formel), vorzeichen: -1, formel: fahrtTeil.formel },
      { feld: "uebernachtung", posten: uebTeil === 0 ? betragPosten({ wert: 0, art: "kosten", label: "Übernachtung" })
        : posten(uebTeil.betrag, "Übernachtung", uebTeil.formel), vorzeichen: -1, formel: uebTeil === 0 ? null : uebTeil.formel },
    ];
    const fehlt = zeilenW.filter((z) => z.posten.zustand !== "real").map((z) => z.feld);
    const ergebnis = fehlt.length ? null : R2(zeilenW.reduce((s, z) => s + z.vorzeichen * z.posten.wert, 0));
    return { zeilen: zeilenW, ergebnis, fest: !fehlt.length, fehlt };
  };
  const spalten = {
    pendeln: spalte(pendeln, 0),
    unterkunft: spalte(anAbreise, uebernachtung),
  };
  const vergleich = ersparnisRechnen({ fahrtEuro: pendeln.betrag, unterkunftEuro: uebernachtung.betrag,
    anAbreiseEuro: anAbreise.betrag, regeln });
  const bedarf = km != null && regeln
    ? kandidatPruefen({ entfernung: entfernungLesen({ routeKm: km }), tageInFolge: tageInFolge(naechte).laenge, regeln })
    : null;
  const vorbehalte = [];
  if (optionen && optionen.B && optionen.B.length) vorbehalte.push(MACHBARKEIT_TEXT.FREMD_NICHT_ENTHALTEN);
  if (!uk.gebucht && preisProNacht != null) vorbehalte.push(MACHBARKEIT_TEXT.ANGEBOT_ZU_BESTAETIGEN);
  const voll = spalten.pendeln.fest && spalten.unterkunft.fest;
  return {
    koepfe, naechte: naechte.length, naechteJeKopf, naechteFormel, entfernungKm: km,
    preisProNacht, preisQuelle, regelGelesen: regelnGelesen,
    spalten, vergleich, bedarf, annahmen, vorbehalte,
    zeile: { art: "wirtschaft", status: voll ? ZEILEN_STAND.GEDECKT : ZEILEN_STAND.NICHT_BEURTEILBAR,
      text: voll ? MACHBARKEIT_TEXT.WI_VOLL : MACHBARKEIT_TEXT.WI_TEIL,
      fehlt: [...new Set([...spalten.pendeln.fehlt, ...spalten.unterkunft.fehlt])] },
  };
}

// ------------------------------------------------------------
//  LES HYPOTHÈSES DE L'AUFTRAG, pour la variante (la variante elle-même vit
//  dans `variante.js`, léger : la porte du projet l'importe sans tirer les
//  juges du planning dans le morceau du repository).
// ------------------------------------------------------------
/** Les hypothèses de l'Auftrag telles qu'elles ont été simulées : ce que la
 *  variante garde pour qu'on puisse relire, plus tard, SUR QUOI elle a été
 *  choisie. Copie plate, aucun objet vivant. */
export function anfrageSchnappschuss(auftrag) {
  if (!auftrag || typeof auftrag !== "object") return null;
  const { naechte, unlesbar } = auftragNaechte(auftrag);
  const W = auftrag.wirtschaft && typeof auftrag.wirtschaft === "object" ? auftrag.wirtschaft : null;
  const F = auftrag.fremdPreise && typeof auftrag.fremdPreise === "object" ? auftrag.fremdPreise : null;
  return {
    baustelle: text(auftrag.baustelle) || null,
    naechte, unlesbar, uhrzeit: text(auftrag.uhrzeit) || null,
    funktionen: auftragFunktionen(auftrag).map((f) => ({ code: f.code, anzahl: f.anzahl })),
    material: (Array.isArray(auftrag.material) ? auftrag.material : []).filter((m) => m && clean(m.name))
      .map((m) => ({ name: clean(m.name), menge: zahlOderNull(mengeZahl(m.menge)) })),
    fremdPreise: F ? Object.fromEntries(Object.entries(F).map(([k, v]) => [k, zahlOderNull(v)]).filter(([, v]) => v != null)) : {},
    wirtschaft: W ? {
      entfernungKm: zahlOderNull(W.entfernungKm),
      kostenOhneMobilitaetEuro: zahlOderNull(W.kostenOhneMobilitaetEuro),
      preisProNachtEuro: zahlOderNull(W.preisProNachtEuro),
    } : null,
  };
}
