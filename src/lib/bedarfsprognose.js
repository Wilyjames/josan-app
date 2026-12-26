// ============================================================
//  S2 · BEDARFSPROGNOSE — LE BESOIN CONFIRMÉ, LA CAPACITÉ MOBILISABLE ET LE
//  DÉFICIT, PAR KW ET PAR FONCTION.
//
//  CE QUE LE CONCEPT DEMANDE (Wortlaut 268 et 274 ; concept concret version 1,
//  §2, et concept « entreprise vivante » version 1, §8) :
//
//    | KW 42 — vacations par fonction | Besoin confirmé | Capacité mobilisable | Déficit |
//    | 150 SA                         |              12 |                   10 |       2 |
//    | 325 BÜP                        |              18 |                   12 |       6 |
//
//    « Le déficit tient compte des dates des pièces, des absences et des autres
//      affectations. Posséder six BÜP dans les Stammdaten ne signifie pas
//      disposer de six BÜP sur chaque nuit. »
//
//    §8 : « La Bedarfsprognose rapproche les besoins par fonction de la
//      capacité qualifiée disponible pour la période. Une affectation prévue
//      dans dix jours est contrôlée à cette date future … Elle ne présente pas
//      automatiquement une personne comme disponible parce que son planning n'a
//      pas été lu … Une simulation ne modifie pas le réel. »
//
//  ────────────────────────────────────────────────────────────────────
//  L'UNITÉ EST LA VACATION, ET C'EST MESURABLE.
//
//  Les trois nombres du tableau comptent des VACATIONS (des journées-personne),
//  pas des personnes : la phrase « posséder six BÜP ne signifie pas disposer de
//  six BÜP sur chaque nuit » ne veut rien dire autrement. Donc, pour une KW et
//  une fonction :
//   · BESOIN CONFIRMÉ   = le nombre de vacations de cette fonction INSCRITES au
//                         plan (`weekEinsaetze` + `geplanteSchicht` : une
//                         Schicht annulée ne demande plus personne, n°177) ;
//   · CAPACITÉ MOBILISABLE = la somme, jour par jour, des personnes qui
//                         pourraient tenir cette fonction CE JOUR-LÀ ;
//   · DÉFICIT           = le besoin moins la capacité, jamais négatif (un
//                         excédent n'est pas un déficit négatif, il est nommé
//                         à part par `ueberschuss`).
//
//  UNE PERSONNE DÉJÀ AFFECTÉE À CETTE FONCTION CE JOUR-LÀ COMPTE DANS LA
//  CAPACITÉ. Sans cette règle, une semaine entièrement pourvue afficherait une
//  capacité de zéro et un déficit égal au besoin : le tableau dirait l'inverse
//  de la réalité. Une personne affectée AILLEURS ce jour-là, elle, ne compte
//  pas — c'est « les autres affectations » du §2.
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER NE JUGE PAS UNE SECONDE FOIS. Il appelle les quatre lectures qui
//  existent, et aucune n'est recopiée :
//   · `maPlanbar` (documents du dossier personnel, par type, À LA DATE) ;
//   · `qualifikationFuer` (le titre de la fonction, À LA DATE) ;
//   · `abwesenheitAm` (congé ou arrêt maladie approuvé, à la date) ;
//   · `schulungAm` (la formation qui couvre ce jour, Gruppenschulung comprise).
//
//  ────────────────────────────────────────────────────────────────────
//  « PAS DISPONIBLE PARCE QUE SON PLANNING N'A PAS ÉTÉ LU » — LA DÉCISION, ET
//  POURQUOI ELLE DIFFÈRE DE L'ASSISTANT.
//
//  L'assistant de planification PROPOSE des gens : chez lui, une disponibilité
//  non renseignée n'exclut personne (elle ne donne qu'aucun bonus), et c'est
//  juste — l'Einsatzleiter voit le nom et peut téléphoner. La Bedarfsprognose,
//  elle, AFFIRME UN NOMBRE à la Geschäftsführung, et le §8 l'interdit en toutes
//  lettres : « elle ne présente pas automatiquement une personne comme
//  disponible parce que son planning n'a pas été lu ».
//
//  Une disponibilité non déclarée ne compte donc NI dans la capacité, NI dans
//  le déficit : elle va dans `unsicher`, avec les noms. La capacité est un
//  PLANCHER qui se dit tel, et le lecteur voit « 10 mobilisables, plus 25 dont
//  la disponibilité n'est pas déclarée ». Aucun garde de l'assistant n'est
//  touché : ce sont deux questions différentes, posées par deux écrans
//  différents.
//
//  `unsicher` N'EST PAS SOUSTRAIT DU DÉFICIT. Le faire reviendrait à combler un
//  trou avec des gens qu'on n'a pas appelés. C'est une décision, elle est
//  écrite, et elle est dans le rapport de la mission.
//
//  ────────────────────────────────────────────────────────────────────
//  LA FORMATION NE S'INVENTE PAS.
//
//  Le §2 écrit : « Si la prochaine formation enregistrée se termine le 23
//  octobre … Cette formation peut améliorer la capacité à partir du 23.10. Elle
//  ne couvre pas le déficit de KW 42. » Cette phrase se calcule SI une
//  formation datée existe. Et une `Schulung` du dépôt ne porte AUJOURD'HUI que
//  son thème : rien n'y dit quel titre elle confère. La ligne nomme donc trois
//  cas, et jamais un quatrième inventé :
//   · aucune formation enregistrée après la semaine → « Keine geplante Schulung
//     bekannt » ;
//   · une formation dont le thème nomme le titre de la fonction → la phrase du
//     §2, avec sa date de fin ;
//   · une formation dont le thème ne le nomme pas → elle est citée, et
//     `funktionBekannt: false` dit que le lien formation → titre n'est pas une
//     donnée saisie. C'est la question posée à Proprietaire dans le rapport.
//
//  ────────────────────────────────────────────────────────────────────
//  AUCUNE ÉCRITURE. « Une simulation ne modifie pas le réel » (§8). Ce fichier
//  est pur : pas de React, pas d'I/O, pas de `Date.now()` implicite.
// ============================================================
import { isoDay, dayDate, isoWeek, isoJahr, revDate } from "./dates.js";   // T-01 (suite) : l'année ISO vient de la même autorité que le numéro
import { geplanteSchicht, zeileUnvollstaendig } from "./woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "./weekEinsaetzeCache.js"; import { tagGeplant } from "./tagMarken.js"; import { statusWirkung } from "./lohn.js";
import { clean, namensSchluessel } from "./format.js";
import { werDaStand, wortAm } from "./verfuegbarkeit/wirksam1226.js"; import { mangelJeWoche } from "./verfuegbarkeit/mangel1226.js";
import { funktionsCode, funktionsKuerzel, normFunktion } from "./funktionen.js";
import { FUNKTION_SCHEIN, qualifikationFuer } from "./planungsAssistent.js";
import { vorschauHorizont } from "./vorschauAblauf.js";
import { maPlanbar } from "../modules/verwaltung/logic.js"; import { medizinLage } from "../modules/verwaltung/medizinUrteil.js"; import { ohneFunktionUndTitel } from "../modules/verwaltung/sperreFrage1223.js"; import { verwaltungLesestand, UNGELESENE_LISTE } from "../modules/verwaltung/leseFehlerUrteil.js"; import { leseFehlerFuer } from "./leseFehler.js"; import { hfAbdeckungAn, nurNichtGeprueft, scheinLage } from "./hotfixAbdeckung1214.js"; import { paarAn, tageGemeinsam } from "./zwilling/paar1215.js";
import { abwesenheitAm, schulungAm } from "../modules/einsatzsteuerung/logic.js";
import { gehoertZuProjekt } from "../modules/projekte/logic.js";

const text = (v) => String(v == null ? "" : v).trim();

/** Pourquoi une personne ne compte pas dans la capacité d'un jour. Un motif,
 *  toujours : « un refus exige son motif » (09.08). */
export const AUSNAHME = Object.freeze({
  ABWESEND: "abwesend",
  SCHULUNG: "schulung",
  NICHT_VERFUEGBAR: "nicht_verfuegbar",
  NACHWEIS: "nachweis",
  SCHEIN_FEHLT: "schein_fehlt",
  SCHEIN_ABGELAUFEN: "schein_abgelaufen",
  ANDERWEITIG_EINGEPLANT: "anderweitig_eingeplant",
});

/** Le motif qui n'EXCLUT pas mais qui ne compte pas non plus : le §8. */
export const UNSICHER = Object.freeze({
  VERFUEGBARKEIT_NICHT_ERKLAERT: "verfuegbarkeit_nicht_erklaert",
  VERFUEGBARKEIT_NICHT_GELESEN: "verfuegbarkeit_nicht_gelesen", NACHWEIS_OFFEN: "nachweis_offen", SCHEIN_OFFEN: "schein_offen",
});

export const BEDARF_SPALTEN = Object.freeze([
  "Bestätigter Bedarf", "Mobilisierbare Kapazität", "Defizit",
]);

export const BEDARF_TEXT = Object.freeze({
  KEINE_SCHULUNG: "Keine geplante Schulung bekannt",
  SCHULUNG_HILFT_SPAETER: "Diese Schulung kann die Kapazität ab dem genannten Tag verbessern. Sie deckt das Defizit dieser Woche nicht.",
  JETZT_QUALIFIZIERTE: "Für diese Woche bereits qualifizierte Personen oder eine Fremdleistung prüfen.",
  AUSGENOMMEN: "Wer ist ausgenommen, und warum",
});

/** L'horizon en semaines. Il DÉRIVE du même réglage que la Vorschau, pour que
 *  deux nombres ne puissent pas diverger : trente jours valent cinq KW. Un
 *  appelant qui passe `horizontKW` commande, et un banc fixe ainsi sa fenêtre. */
export function horizontKWVon(einstellungen, horizontKW = null) {
  // `Number(null)` vaut zéro : l'absence se teste AVANT la conversion, sinon
  // un appelant qui ne passe rien reçoit une fenêtre vide (le même piège que
  // la Vorschau a payé).
  if (horizontKW !== null && horizontKW !== undefined && horizontKW !== "") {
    const n = Number(horizontKW);
    if (Number.isFinite(n) && n >= 1) return Math.trunc(n);
  }
  return Math.max(1, Math.ceil(vorschauHorizont(einstellungen) / 7));
}

/** La disponibilité déclarée d'une personne pour un jour : "plus" | "nein" | ""
 *  — et `null` quand la source n'a PAS été lue. `""` et `null` ne sont pas la
 *  même chose : l'un dit « elle n'a rien déclaré », l'autre « nous n'avons pas
 *  regardé ». */
function verfAmTag(verf, maId, iso) {
  if (!verf || typeof verf !== "object") return null;
  const je = verf[maId];
  if (!je || typeof je !== "object") return "";
  return text(je[iso]);
}

// ------------------------------------------------------------
//  S044-1 / S044-6 — LA SEMAINE 1 PASSAIT DEVANT LA SEMAINE 52.
//
//  `planLesen` rangeait ses semaines sous le NUMERO de KW seul, et la boucle
//  les triait par `a.kw - b.kw`. Deux consequences, toutes deux silencieuses :
//  une prevision a cheval sur le Nouvel An affichait KW 1 et KW 2 de 2027
//  AVANT la KW 52 de 2026 ; et une fenetre de plus de cinquante-deux semaines
//  FUSIONNAIT deux annees dans la meme ligne — le besoin doublait sans qu'une
//  seule ligne le dise.
//
//  La clef est donc l'annee ISO et la semaine ISO ensemble. L'annee ISO n'est
//  pas `getFullYear()` : c'est l'annee du JEUDI de la semaine, la seule qui
//  s'accorde avec `isoWeek` (meme regle que `lib/dokument/suche.js`). Le champ
//  `kw` rendu a l'ecran ne change pas : il porte toujours le numero nu.
// ------------------------------------------------------------
//  T-01 (suite) · la copie privee est retiree : elle lisait l annee sur les
//  champs LOCAUX quand `isoWeek`, juste a cote, lit le calendrier de Berlin.
//  A l ouest de UTC la clef `2025-01` nommait la semaine de `2026-01`, et deux
//  semaines distinctes se rangeaient sous la meme clef. C est la jumelle d
//  `isoWeek` dans `dates.js` qui repond. Une regle, un fabricant.
/** `2026-52` — l'ordre lexicographique y est l'ordre du calendrier. */
const kwSchluessel = (d) => `${isoJahr(d)}-${String(isoWeek(d)).padStart(2, "0")}`;

/** Les jours d'une KW qui tombent dans la fenêtre, et le besoin du plan. */
function planLesen(weeks, { vonIso, bisIso }) {
  const kws = new Map();
  const tagVon = (w, t) => { const d = dayDate(w.monday, t); const iso = d ? isoDay(d) : ""; // le jour d'une KW, créé à la 1re vacation lue ; `null` hors fenêtre
    if (!iso || iso < vonIso || iso > bisIso) return null;
    const schluessel = kwSchluessel(d); let z = kws.get(schluessel);
    if (!z) { z = { kw: isoWeek(d), isoJahr: isoJahr(d), schluessel, tage: new Map(), weekTags: new Set() }; kws.set(schluessel, z); }
    z.weekTags.add(text(w.tag)); let tag = z.tage.get(iso);
    if (!tag) { tag = { iso, datum: d, bedarf: new Map(), belegt: new Map() }; z.tage.set(iso, tag); } return tag; };
  for (const w of weeks) {
    if (!w || typeof w !== "object") continue;
    for (const e of weekEinsaetze(w)) {
      if (!geplanteSchicht(e)) continue;
      const code = funktionsCode(e.funktion) || clean(e.funktion);
      const tag = code ? tagVon(w, e.tag) : null;
      if (!tag) continue;
      tag.bedarf.set(code, (tag.bedarf.get(code) || 0) + 1);
      // QUI est déjà sur cette fonction ce jour-là, et QUI est pris ailleurs.
      const nk = namensSchluessel(e.name);
      if (!nk) continue;
      // S044-7 — DEUX HOMONYMES PARTAGEAIENT UN SEUL ETAT. `belegt` etait range sous le nom normalise alors que la Schicht PORTE son `maId` : deux salaries du meme nom se lisaient comme un seul, et l'un paraissait pris la ou l'autre travaillait. L'identifiant prime, le nom reste le repli pour une Schicht qui n'en porte pas.
      const bk = text(e.maId) ? `id:${text(e.maId)}` : `name:${nk}`;
      let b = tag.belegt.get(bk);
      if (!b) { b = { name: clean(e.name), maId: text(e.maId), funktionen: new Set(), baustellen: new Set() }; tag.belegt.set(bk, b); }
      b.funktionen.add(code);
      if (e.baustelle) b.baustellen.add(text(e.baustelle));
    }
    // A3-lib-02 — UNE LIGNE POSÉE SANS NOM EST UN BESOIN. `weekEinsaetze` saute les cellules sans nom : une semaine sous-pourvue affichait « Defizit 0 ». La ligne qui porte sa fonction et aucun nom (`zeileUnvollstaendig`, le « trou de fonction » de planungsVorschlaege) compte au `bedarf`, jamais à `belegt`, sous la même garde : jour planifié, statut du jour qui compte.
    (w.blocks || []).forEach((bl) => { for (let t = 0; bl && t < 7; t++) { const D = (bl.days && bl.days[t]) || {};
      if (!(tagGeplant(D) || (bl.titles && bl.titles[t])) || !statusWirkung(D.status).zaehlt) continue;
      for (const p of (bl.pers || [])) { const pd = (p && p.perDay && p.perDay[t]) || null;
        if (!pd || !zeileUnvollstaendig(pd)) continue;
        const fn = normFunktion(pd.funktion); const code = funktionsCode(fn) || clean(fn); const tag = code ? tagVon(w, t) : null;
        if (tag) tag.bedarf.set(code, (tag.bedarf.get(code) || 0) + 1); } } });
  }
  return kws;
}

/** La formation enregistrée qui se termine APRÈS cette semaine, la plus proche
 *  d'abord. `null` quand il n'y en a aucune — jamais une date inventée. */
function naechsteSchulung(schulungen, code, letzterTagIso) {
  if (!Array.isArray(schulungen)) return null;
  const noetig = FUNKTION_SCHEIN[code] || null;
  const kandidaten = [];
  for (const s of schulungen) {
    if (!s) continue;
    const bis = text(s.bis || s.bisDatum || s.von || s.datum).slice(0, 10);
    if (!bis || bis <= letzterTagIso) continue;
    const thema = text(s.thema);
    const nennt = !!noetig && noetig.some((n) => thema.toUpperCase().includes(n));
    kandidaten.push({ bis, thema, funktionBekannt: nennt,
      mitarbeiterId: text(s.mitarbeiterId) || null });
  }
  if (!kandidaten.length) return null;
  // Celle qui NOMME la fonction passe devant : c'est la seule dont on puisse
  // dire qu'elle améliore CETTE capacité. À défaut, la plus proche, et elle dit
  // que le lien n'est pas enregistré.
  kandidaten.sort((a, b) => (Number(b.funktionBekannt) - Number(a.funktionBekannt))
    || (a.bis < b.bis ? -1 : a.bis > b.bis ? 1 : 0));
  return kandidaten[0];
}

/**
 *  @param {object} arg
 *  @param {Array|null} arg.weeks         `state:weeks` — `null` = non lu, et rien n'est jugeable.
 *  @param {Array|null} arg.projekte      les projets datés — pour nommer le projet d'une KW.
 *  @param {object|null} arg.sd           Stammdaten : l'effectif, le régime des documents, l'horizon.
 *  @param {object|null} arg.verf         `state:verf` — `null` = non lu (≠ rien déclaré).
 *  @param {Array|null} arg.antraege      congés et arrêts — `null` = non lu.
 *  @param {Array|null} arg.schulungen    les formations enregistrées — `null` = non lu.
 *  @param {Array|null} arg.maDokumente   le dossier personnel — `null` = non lu.
 *  @param {Array|null} arg.dokumentTypen les types et leur régime — `null` = non lu.
 *  @param {Array|null} arg.qualis        les titres — `null` = non lu.
 *  @param {Array|null} arg.dokumente     les entrées du Datencenter — facultatif (réception).
 *  @param {number|null} arg.horizontKW   la fenêtre, en semaines.
 *  @param {string|Date} arg.jetzt        l'instant.
 *  @returns {{zeilen:Array|null, stand:object, horizont:object|null}}
 */
export function bedarfsprognose({
  weeks = null, projekte = null, sd = null, verf = null, antraege = null,
  schulungen = null, maDokumente = null, dokumentTypen = null, qualis = null,
  dokumente = null, horizontKW = null, jetzt = null, maFunktionen = null,
} = {}) {
  const wochen = horizontKWVon(sd, horizontKW);
  const d0 = revDate(jetzt);
  const fehlendeQuellen = [];
  if (!Array.isArray(weeks)) fehlendeQuellen.push("weeks");
  if (!Array.isArray(maDokumente) || !Array.isArray(dokumentTypen)) fehlendeQuellen.push("maDokumente");
  if (!Array.isArray(qualis)) fehlendeQuellen.push("qualis");
  const leerNachFehler = (n, key) => n === 0 && !!leseFehlerFuer([key]);   // R24 (23.12.2026) : une lecture tombée rend une liste vide ; vide et tombée = pas lue
  if (!Array.isArray(antraege) || leerNachFehler(antraege.length, "state:antraege")) fehlendeQuellen.push("antraege");
  if (!Array.isArray(schulungen)) fehlendeQuellen.push("schulungen");
  if (!verf || typeof verf !== "object" || leerNachFehler(Object.keys(verf).length, "state:verf")) fehlendeQuellen.push("verf");
  if (!sd || !Array.isArray(sd.mitarbeiter) || (hfAbdeckungAn() && !sd.mitarbeiter.some(Boolean))) fehlendeQuellen.push("stammdaten"); const hfAb = hfAbdeckungAn();   // hotfix:abdeckung_1214 : un effectif vide n'est pas « lu »

  const stand = {
    quelle: "bedarfsprognose",
    jetzt: jetzt ? text(jetzt) : null,
    fehlendeQuellen: d0 ? fehlendeQuellen : null,
    // Le besoin d'un PROJET par fonction n'est pas une donnée du dépôt : un
    // projet porte un Soll en heures, pas un nombre de vacations par fonction
    // et par jour. La prévision ne l'invente pas, et elle le dit (§8 : « elle
    // distingue les besoins confirmés des scénarios »).
    szenarioQuelle: null,
    szenarioGrund: "projekt_nennt_keinen_funktionsbedarf",
    personen: 0,
  };
  if (!d0 || !Array.isArray(weeks)) return { zeilen: null, stand, horizont: null };

  const von = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate());
  const bis = new Date(von);
  // S044-4 / S044-5 — LA FENETRE PORTAIT UN JOUR DE TROP. `bis` etait pose a
  // `von + 7 * wochen` et la garde de `planLesen` est INCLUSIVE (`iso > bisIso`
  // seulement exclut) : cinq semaines comptaient donc 36 jours, et parti d'un
  // lundi le lundi suivant entrait, en fabriquant une ligne de KW d'un seul
  // jour. Une fenetre de n semaines a 7n jours, le dernier compris.
  bis.setDate(bis.getDate() + wochen * 7 - 1);
  const f = { vonIso: isoDay(von), bisIso: isoDay(bis) };
  const horizont = { wochen, von: f.vonIso, bis: f.bisIso };

  const mitarbeiter = (sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter.filter(Boolean) : [];
  stand.personen = mitarbeiter.length;
  const kws = planLesen(weeks, f);

  // ------------------------------------------------------------
  //  LE PRIX DU CALCUL EST PAYÉ UNE FOIS.
  //
  //  Sans ces deux précautions, la prévision interroge `maPlanbar` une fois par
  //  (personne, fonction, jour) : soixante-neuf hommes, cinq semaines, trois
  //  fonctions font sept mille appels, chacun balayant tout le dossier
  //  personnel. Le dossier est donc découpé par personne UNE fois, et le
  //  verdict mémorisé par (personne, fonction, jour). Ce n'est pas une seconde
  //  règle : c'est la même, appelée une seule fois par question.
  // ------------------------------------------------------------
  const docsJePerson = new Map();
  if (Array.isArray(maDokumente)) {
    for (const d of maDokumente) {
      if (!d || d.deletedAt) continue;
      const k = text(d.mitarbeiterId);
      if (!k) continue;
      const l = docsJePerson.get(k);
      if (l) l.push(d); else docsJePerson.set(k, [d]);
    }
  }
  let ungeprueft = false; const planbarCache = new Map(); const maSchluessel = new Map(mitarbeiter.map((ma) => [ma, { maId: text(ma.id), nk: namensSchluessel(ma.name) }])), frei = new Map();   // R3.4 perf : l'identité de chacun lue une fois ; congé/formation jugés une fois par (personne, jour), pas une fois par fonction
  const planbarAm = (maId, code, datum, iso) => {
    const k = `${maId}|${code}|${iso}`;
    if (planbarCache.has(k)) return planbarCache.get(k);
    const r = maPlanbar(docsJePerson.get(maId) || [], dokumentTypen, [code], datum, sd, { maId }); const v = r.planbar || (hfAb && nurNichtGeprueft(r) ? UNSICHER.NACHWEIS_OFFEN : false);   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur
    if (v === UNSICHER.NACHWEIS_OFFEN) ungeprueft = true;
    planbarCache.set(k, v);
    return v;
  }; const scheinCache = new Map(); const schein1214 = (ma, maId, nk, code, t) => { const k = `${maId || nk}|${code}|${t.iso}`; if (!scheinCache.has(k)) scheinCache.set(k, scheinLage(qualis, ma, maId, code, t.datum, t.iso, docsJePerson.get(maId) || [], dokumentTypen)); return scheinCache.get(k); };

  const zeilen = [];
  for (const z of [...kws.values()].sort((a, b) =>
    (a.schluessel < b.schluessel ? -1 : a.schluessel > b.schluessel ? 1 : 0))) {
    const tage = [...z.tage.values()].sort((a, b) => (a.iso < b.iso ? -1 : 1));
    const letzter = tage.length ? tage[tage.length - 1].iso : f.bisIso;
    const codes = new Set();
    for (const t of tage) for (const c of t.bedarf.keys()) codes.add(c);

    const kwAb1215 = zeilen.length; for (const code of [...codes].sort()) {
      let bedarf = 0, kapazitaet = 0, unsicher = 0;
      const ausgenommen = new Map();   // personne → { grund, tage[] }
      const unsicherListe = new Map();
      const mobil = new Map();

      for (const t of tage) {
        bedarf += t.bedarf.get(code) || 0;
        for (const ma of mitarbeiter) {
          const { maId, nk } = maSchluessel.get(ma);
          let fr = frei.get(t); if (!fr) { fr = new Map(); frei.set(t, fr); } let ft = fr.get(ma); if (ft === undefined) { ft = Array.isArray(antraege) && abwesenheitAm({ antraege }, ma, t.iso) ? 1 : Array.isArray(schulungen) && schulungAm({ schulungen }, ma, t.iso) ? 2 : 0; fr.set(ma, ft); }
          // S044-7 : on interroge par identifiant d'abord, par nom ensuite.
          const belegt = (maId ? t.belegt.get(`id:${maId}`) : null) || t.belegt.get(`name:${nk}`) || null;
          const schonHier = !!belegt && belegt.funktionen.has(code);
          const merken = (karte, grund) => {
            const k = maId || `name:${nk}`;
            let x = karte.get(k);
            if (!x) { x = { name: clean(ma.name), maId: maId || null, grund, tage: [] }; karte.set(k, x); }
            // Le PREMIER motif rencontré fait foi pour l'affichage, et les
            // jours s'accumulent : un homme en congé toute la semaine est UNE
            // ligne de cinq jours, pas cinq lignes.
            x.tage.push(t.iso);
            return x;
          };

          // ① LES EXCLUSIONS DURES, dans l'ordre de la porte du planning.
          if (ft === 1) {
            merken(ausgenommen, AUSNAHME.ABWESEND); continue;
          }
          if (ft === 2) {
            merken(ausgenommen, AUSNAHME.SCHULUNG); continue;
          }
          // ② LES PIÈCES, JUGÉES À LA DATE DU JOUR — par les deux juges, jamais
          //    par un troisième.
          if (Array.isArray(maDokumente) && Array.isArray(dokumentTypen)
            && !planbarAm(maId, code, t.datum, t.iso)) {
            merken(ausgenommen, AUSNAHME.NACHWEIS); continue;
          }
          if (Array.isArray(qualis)) {
            // 23.12.2026, ordre du Chef (« sans la Sperre il ne doit y avoir aucun blocage ») : la porte a répondu juste
            // au-dessus. Un titre échu, ou absent chez qui exerce la fonction, n'exclut plus personne (sperreFrage1223.js).
            const schein = hfAb ? schein1214(ma, maId, nk, code, t) : qualifikationFuer(qualis, ma.name, code, t.datum, maId);   // hotfix:abdeckung_1214 : la Prüfung au dossier vaut le Schein ; « offen » ne l'exclut pas
            if (schein === "fehlt" && ohneFunktionUndTitel(schein, ma, maFunktionen, code)) { merken(ausgenommen, AUSNAHME.SCHEIN_FEHLT); continue; }
            // `unbekannt` = la fonction n'a pas d'exigence répertoriée. Ce n'est
            // pas un manque de la personne : elle reste candidate.
          }
          // ③ DÉJÀ AFFECTÉE — ici, ou ailleurs.
          if (belegt && !schonHier) {
            merken(ausgenommen, AUSNAHME.ANDERWEITIG_EINGEPLANT); continue;
          }
          // ④ LA DISPONIBILITÉ. Une personne DÉJÀ au plan sur cette fonction
          //    est mobilisée : le plan est un fait plus fort qu'une déclaration
          //    absente. Pour les autres, le §8 commande.
          const da = wortAm(ma, t.iso, verfAmTag(verf, maId, t.iso));   // plan:verfuegbarkeit_woche_1226 : le mot de l'Einsatzleitung ; null : rien de dit, comme hier
          if (schonHier && da && da.wort === "nein") { merken(ausgenommen, AUSNAHME.NICHT_VERFUEGBAR); continue; }   // écrit au plan, mais pas là : ne couvre rien
          if (!schonHier) {
            const v = da ? da.wort : verfAmTag(verf, maId, t.iso);
            if (v === "nein") { merken(ausgenommen, AUSNAHME.NICHT_VERFUEGBAR); continue; }
            if (v === null) {
              unsicher++; merken(unsicherListe, UNSICHER.VERFUEGBARKEIT_NICHT_GELESEN); continue;
            }
            if (v === "") {
              unsicher++; merken(unsicherListe, UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT); continue;
            }
          }
          if (hfAb && (!Array.isArray(maDokumente) || !Array.isArray(dokumentTypen) || planbarAm(maId, code, t.datum, t.iso) === UNSICHER.NACHWEIS_OFFEN)) { unsicher++; merken(unsicherListe, UNSICHER.NACHWEIS_OFFEN); continue; } if (hfAb && Array.isArray(qualis) && ohneFunktionUndTitel(schein1214(ma, maId, nk, code, t), ma, maFunktionen, code)) { unsicher++; merken(unsicherListe, UNSICHER.SCHEIN_OFFEN); continue; } kapazitaet++;   // hotfix:abdeckung_1214 : pièce non vérifiée ou dossier non lu → unsicher, jamais 0 ni einsetzbar
          const k = maId || `name:${nk}`;
          const m = mobil.get(k) || { name: clean(ma.name), maId: maId || null, tage: [] };
          m.tage.push(t.iso);
          mobil.set(k, m);
        }
      }

      const schulung = naechsteSchulung(schulungen, code, letzter);
      const defizit = Math.max(0, bedarf - kapazitaet);
      zeilen.push({
        kw: z.kw,
        // S044-1 : l'annee ISO voyage avec le numero, pour que l'ecran puisse
        // distinguer deux KW 52 sans recalculer la regle.
        isoJahr: z.isoJahr,
        funktion: code,
        funktionKurz: funktionsKuerzel(code) || code,
        tage: tage.map((t) => t.iso),
        weekTags: [...z.weekTags].sort(),
        bedarf,
        kapazitaet,
        defizit,
        ueberschuss: Math.max(0, kapazitaet - bedarf),
        unsicher,
        // Le détail : qui est exclu, et pourquoi. Le compte par motif à côté,
        // pour que l'écran puisse résumer sans recompter.
        detail: {
          ausgenommen: [...ausgenommen.values()],
          nachGrund: [...ausgenommen.values()].reduce((acc, x) => {
            acc[x.grund] = (acc[x.grund] || 0) + x.tage.length; return acc;
          }, {}),
          unsicher: [...unsicherListe.values()],
          mobilisierbar: [...mobil.values()],
        },
        // La formation : les trois cas, et pas un quatrième.
        schulung,
        schulungText: schulung
          ? (defizit > 0 ? BEDARF_TEXT.SCHULUNG_HILFT_SPAETER : null)
          : BEDARF_TEXT.KEINE_SCHULUNG,
        // La suite que le §2 nomme quand la formation n'y suffit pas.
        hinweis: defizit > 0 ? BEDARF_TEXT.JETZT_QUALIFIZIERTE : null,
        // Les projets que cette KW touche — nommés, jamais déduits d'un besoin
        // qu'ils ne déclarent pas.
        projekte: projekteFuerKW(projekte, weeks, z),
        // La prévision dit elle-même ce qu'elle n'a pas lu : un déficit calculé
        // sur une source muette n'est pas un déficit mesuré.
        gemessen: fehlendeQuellen.length === 0,
      });
    } if (paarAn()) tageGemeinsam(zeilen.slice(kwAb1215), tage, BEDARF_TEXT);   // hotfix:machbarkeit_paar_1215 : une personne une fois par jour, toutes fonctions confondues
  }
  // La prévision ne porte aucune trace du Datencenter aujourd'hui : il sert à
  // la Vorschau d'une échéance (la réception d'une pièce), pas au comptage
  // d'une capacité. On le dit plutôt que de laisser croire qu'il a été lu.
  if (verwaltungLesestand()) stand.medizin = verwaltungLesestand(); else if (maDokumente === UNGELESENE_LISTE) stand.medizin = "laedt"; else if (ungeprueft) stand.medizin = medizinLage();   // R8 (23.12.2026) : ce profil ne lit pas (ou pas encore) les Nachweise — « pas lu » n'est pas « manquant »
  stand.datencenterGelesen = Array.isArray(dokumente) ? true : false;
  return { zeilen, stand, horizont, ...(werDaStand() ? { mangel: mangelJeWoche({ zeilen, weeks, mitarbeiter, verf, maFunktionen, qualis }) } : {}) };   // plan:verfuegbarkeit_woche_1226 : le manque vrai, par semaine et par Funktion
}

/** Les projets qu'une KW touche, par leurs Baustellen — `gehoertZuProjekt` est
 *  l'autorité, et elle n'est pas recopiée. `[]` = aucun projet ne les porte ;
 *  `null` = la liste des projets n'a pas été lue. */
function projekteFuerKW(projekte, weeks, z) {
  if (!Array.isArray(projekte)) return null;
  const treffer = new Set();
  for (const w of weeks || []) {
    if (!w || !z.weekTags.has(text(w.tag))) continue;
    for (const e of weekEinsaetze(w)) {
      for (const p of projekte) {
        if (!p || !gehoertZuProjekt(p, e)) continue;
        treffer.add(clean(p.name) || clean(p.pnr));
      }
    }
  }
  return [...treffer].filter(Boolean).sort();
}
