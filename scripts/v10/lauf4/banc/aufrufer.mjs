// ============================================================
//  LAUF 4 · LE BANC · DE L'EINGABE AUX ARGUMENTS DE LA PORTE (Wortlaut 540).
//
//  Un geste dit ce que l'utilisateur saisit (`eingabe` : « B05, 13:00-19:00,
//  bestätigt »), pas les arguments de la porte (un `schichtKey`, un `snap`,
//  un id de pièce). Entre les deux, l'écran fait un travail : il retrouve la
//  Schicht dans la semaine, l'entrée du Büro dans la liste, la demande dans
//  la boîte. Ce module fait ce même travail, porte par porte, avec les
//  fonctions de l'app (weekEinsaetze, schnappschuss, wochenBauen du monde) et
//  sans en recopier une.
//
//  TROIS FAÇONS D'ÉCRIRE UN EINGABE, dans cet ordre :
//    1. `eingabe.aufruf` : la liste des arguments, telle quelle. Les chaînes
//       « {{ma:m03.name}} », « {{ma:m03.id}} », « {{baustelle:B05.name}} »,
//       « {{akteur.name}} », « {{akteur.drole}} », « {{tag}} », « {{woche}} »
//       y sont remplacées par leur valeur du monde. C'est la voie de toute
//       porte qui n'a pas d'adaptateur ci-dessous ;
//    2. un ADAPTATEUR de la porte (table AUFRUFER) : il lit l'eingabe
//       sémantique et le monde, et rend les arguments, ou dit que le monde ne
//       porte pas l'objet (`{ monde: "…" }`, classe M du comparateur), ou
//       rend le geste au lot qui l'a écrit (`{ unspielbar: "…" }`) quand
//       l'eingabe ne DIT PAS ce que la porte exige : un geste qui écrit
//       « km: nach Tacho » ne nomme pas de relevé, et le banc n'en invente
//       pas un. Les deux issues ne se confondent pas : « monde » dit qu'une
//       chose manque au monde, « unspielbar » qu'une chose manque au GESTE ;
//    3. sinon : la porte reçoit l'eingabe comme unique argument objet (la
//       forme de la plupart des portes de la maison), et la preuve le dit
//       (`modus: "objet"`).
//
//  Un adaptateur peut rendre un `vorlauf` : les portes que l'écran appelle
//  AVANT celle du bouton dans le même geste (créer la semaine avant d'y
//  poser un Kasten), jouées sous la même session et nommées dans la preuve.
//
//  Les adaptateurs connus, avec leur eingabe :
//    planungRepository.writeWeekZusammengefuehrt | writeWeek   (« Schicht setzen »)
//      { maId, baustelle, datum?, von, bis, funktion }
//    bestaetigungRepository.antwort
//      { baustelle, datum?, schicht?: "HH:MM-HH:MM", antwort: bestaetigt|abgelehnt|pendeln, grund?, maId? }
//    bestaetigungRepository.zuruecknehmen      { datum?, maId?, grund }
//    durchfuehrungRepository.setzen
//      { maId, baustelle, datum?, status, grundId?, notiz? }
//    bueroRepository.eintragen                 { maId, datum?, von, bis, notiz? }
//    bueroRepository.pruefen                   { maId, datum? }
//    bueroRepository.pruefungAufheben          { maId, datum?, grund }
//    bueroRepository.loeschen                  { maId, datum?, grund }
//    sonstigeAntraegeRepository.antragLoeschen { maId?, typ, grund }
//    fahrgemeinschaftenRepository.bestaetigen  { baustelle, datum?, abfahrtZeit, fahrer, mitfahrer[], kennzeichen?, treffpunkt? }
//    sonstigeAntraegeRepository.antragStellen  { typ, betrag, grund?, id?, maId? }
//    sonstigeAntraegeRepository.antragBearbeiten { maId, typ, status, notiz? }
//  `datum` vaut par défaut le jour du geste ; `maId` celui de l'acteur quand
//  c'est un Mitarbeiter.
// ============================================================
import { readFileSync } from "node:fs";
import { gabaritImMonde, gabaritLesen } from "../gabarit-aufloesen.mjs";
import { schreibRechteAktuell } from "../../../../src/lib/roles.js";
import { isoDay, weekTagFor, dayDate } from "../../../../src/lib/dates.js";
import { weekEinsaetze, schnappschuss } from "../../../../src/lib/woche.js";
import { schichtStartIso } from "../../../../src/modules/antraege/logic.js";
import { dokumentAblage } from "../../../../src/lib/dokument/ablage.js";
import { gabaritFuerDokument } from "../../../../src/lib/dokument/gabarite.js";
import { einsaetzeDesDokuments } from "../../../../src/lib/sakra-mappe.js";
import { stammdatenLesen } from "../../../../src/lib/lohnsaetze.js";
import { bestaetigungRepository } from "../../../../src/modules/bestaetigung/repository.js";
import { wochenStatus, faelligeVon, alleSchichtenVon } from "../../../../src/modules/bestaetigung/logic.js";
import { planungRepository } from "../../../../src/data/repositories/planung.js";
import { bueroRepository } from "../../../../src/modules/lohn/buero.js";
import { sonstigeAntraegeRepository } from "../../../../src/modules/antraege/repository.js";
import { materialRepository } from "../../../../src/modules/material/repository.js";
import { kraftstoffRepository } from "../../../../src/modules/kraftstoff/repository.js";
import { fuhrparkRepository } from "../../../../src/modules/fuhrpark/repository.js";
import { chatRepository } from "../../../../src/modules/chat/repository.js";
import { schichtKonvId, direktKonvId, abteilungKonvId, CHAT_ABTEILUNGEN } from "../../../../src/modules/chat/logic.js";
import { ABWESENHEIT_KEY, abwesenheitTor } from "../../../../src/modules/abwesenheit/repository.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } from "../../../../src/modules/fahrgemeinschaft/repository.js";
import { koordinationRepository } from "../../../../src/modules/koordination/repository.js";
import { unterkunftRepository, unterkunftZahlungRepository, unterkunftVertragRepository, unterkunftEntscheidungRepository } from "../../../../src/modules/unterkunft/repository.js";
import { maUnterkunftAm } from "../../../../src/modules/unterkunft/logic.js";
import { statistikRepository } from "../../../../src/modules/statistik/repository.js";
import { lohnExportEintrag } from "../../../../src/modules/dateien/lohnexport.js";
import { sSet, MEM } from "../../../../src/lib/storage.js";
import { logEreignis } from "../../../../src/lib/verlauf.js";
import { baustelleName, maVon, DATENSATZ } from "../../../../src/__tests__/vt2609/welt/welt.js";
import { wochenBauen } from "../../../../src/__tests__/vt2609/welt/kalender.js";

const D = (iso) => new Date(`${iso}T00:00:00`);
const montagVon = (iso) => { const d = D(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
/** Le tag de semaine du plan (« 23.11-29.11.2026 ») d'une date. */
export const wocheVon = (iso) => weekTagFor(montagVon(iso));

/** Le Mitarbeiter d'un eingabe : `maId` écrit, sinon l'acteur s'il en est un. */
// ------------------------------------------------------------
//  L'HOMME QUE LE GESTE DÉSIGNE, SOUS TOUTES SES ÉCRITURES (13.10.2026)
// ------------------------------------------------------------
//  Mesuré en décomposant l'écart de la colonne écran : sur les 1 114 valeurs
//  attendues que le banc ne rapporte pas, 937 sont portées par un geste que le
//  banc n'a pas pu jouer, et 329 de celles-là tombent sur un MONDE dont le
//  motif dit « aucun Mitarbeiter désigné ». Une valeur n'est pas rapportée
//  parce que le geste n'a pas été joué, et le geste n'a pas été joué parce que
//  mon adaptateur ne reconnaissait pas l'homme : la plomberie allait bien, la
//  lecture de l'entrée non.
//
//  `maDes` ne lisait que `eingabe.maId`. Les formes mesurées qu'elle manquait,
//  toutes présentes dans le Drehbuch :
//    · `mitarbeiterId: "m02"` — le nom de champ de la maison, pas le mien ;
//    · `mitarbeiter: "M10 Tobias Reim"` et `name: "Camille Perrin"` — que
//      `personVon` sait déjà lire, et qui ne rend rien si ce n'est pas un homme
//      connu, donc l'essayer ne coûte aucun faux appariement ;
//    · `maId: "p-vt2609-m03"` — le COMPTE et non l'homme : le geste nomme la
//      session là où la porte attend la personne ;
//    · `id: "vt2609-av-m01-vorschuss"` — l'homme encodé DANS l'identifiant de
//      l'enregistrement visé, dernière chance avant de renoncer.
//  L'ordre compte : les champs qui NOMMENT un homme passent avant ceux où il
//  n'est qu'incrusté, et l'acteur de la session passe en dernier, parce qu'un
//  geste qui désigne quelqu'un d'autre ne parle pas de celui qui le joue.
const MA_FELDER = Object.freeze(["maId", "mitarbeiterId", "mitarbeiter", "person", "personId", "name", "wer"]);
/** « p-vt2609-m03 » → « m03 » : le compte porte l'homme à sa fin. */
const ausKonto = (x) => (String(x || "").match(/^p-[\w-]*?-(m\d{2,})$/i) || [])[1] || null;
/** « vt2609-av-m01-vorschuss » → « m01 » : l'homme incrusté dans un id. */
const imBezeichner = (x) => (String(x || "").match(/(?:^|[^a-z0-9])(m\d{2,})(?:[^a-z0-9]|$)/i) || [])[1] || null;

function maDes(eingabe, ctx) {
  const e = eingabe || {};
  for (const f of MA_FELDER) {
    const m = personVon(e[f]);
    if (m) return m;
  }
  // Le compte, puis l'homme incrusté dans un identifiant : deux dernières
  // chances, et seulement si aucun champ ne l'a NOMMÉ.
  for (const f of [...MA_FELDER, "konto", "id"]) {
    const k = ausKonto(e[f]) || (f === "id" ? imBezeichner(e[f]) : null);
    if (k) { const m = maVon(k); if (m) return m; }
  }
  const sitz = (ctx.akteur && ctx.akteur.maId) || null;
  return sitz ? maVon(sitz) : null;
}
// 05.11.2026 : un geste de Durchführung/Kontrolle nomme le jour de SA Schicht
// sous `schichtDatum` (le geste se joue le 03.12 sur une Schicht du 26.11).
// Sans lui, le jour joué désignait une autre Schicht, dans un mois ouvert, et
// « CLOSED MONTH » rendait « ok » sur une écriture qui n'était pas la sienne.
const datumDes = (eingabe, ctx) => (eingabe && (eingabe.datum || eingabe.schichtDatum)) || ctx.tag;

// ------------------------------------------------------------
//  DEUX CAUSES QUE JE CONFONDAIS SOUS « MONDE » (14.10.2026, classes I et M)
// ------------------------------------------------------------
//  « le geste ne désigne personne » et « le monde ne porte pas celui qu'il
//  désigne » sont DEUX causes, deux propriétaires et deux corrections. La
//  première revient à l'auteur du geste, la seconde au monde. Les ranger
//  toutes deux sous MONDE met au compte du monde ce qui est au compte du
//  Drehbuch — et c'est ce que mon propre outil faisait.
//
//  MESURÉ SUR LES 28 JOURS : des 286 verdicts MONDE prononcés par une porte,
//  **105 disaient en clair « le geste ne nomme pas »** (40 pour la pose d'une
//  Schicht, 29 pour une position de coûts, 18 pour un véhicule, 18 pour un
//  Mitarbeiter). La classe M en était gonflée d'un tiers, et K3 aurait
//  cherché dans le monde des objets que personne n'avait demandés.
//
//  Le fichier le disait déjà, pour les entrées qui DÉCRIVENT leur donnée :
//  « le geste devient NICHT_SPIELBAR avec sa phrase en motif, jamais MONDE.
//  Le monde ne manque de rien ici ; c'est le GESTE qui ne nomme pas sa
//  donnée. » La règle était écrite ; elle n'était pas tenue partout.
function maFehltMotif(eingabe, ctx, sache) {
  const e = eingabe || {};
  const nomme = [...MA_FELDER, "konto"]
    .map((f) => e[f])
    .find((v) => typeof v === "string" ? v.trim() !== "" : (v && typeof v === "object"));
  if (!nomme)
    return { unspielbar: `${sache} : le geste ne désigne aucun Mitarbeiter, et la session n'en porte pas` };
  const mot = typeof nomme === "string" ? nomme : JSON.stringify(nomme);
  return { monde: `${sache} : aucun Mitarbeiter « ${String(mot).slice(0, 40)} » dans le monde` };
}


/** L'Anfrage de carburant qu'un geste nomme par son NUMÉRO (« nr 7 », ou le
 *  champ `nr`), avec l'homme qu'il nomme. Rend { a, nr, ma } ou { monde }. */
async function anfrageVonNummer(eingabe, ctx) {
  const brut = eingabe.nr ?? eingabe.anfrage ?? eingabe.beleg ?? null;
  const nr = (String(brut ?? "").match(/(\d+)/) || [])[1] || null;
  if (!nr) return { unspielbar: "Kraftstoff : le geste ne nomme pas la demande par son numéro" };
  const ma = personVon(eingabe.maId || eingabe.mitarbeiter) || maDes(eingabe, ctx);
  const { anfragen = [] } = await kraftstoffRepository.uebersicht(ma ? ma.id : null);
  const marke = new RegExp(`Anfrage\\s+${nr}(?!\\d)`);
  const a = anfragen.find((x) => marke.test(String(x.grund || x.bezeichnung || ""))
    && (!ma || x.maId === ma.id || x.name === ma.name));
  if (!a) return { monde: `aucune Anfrage « nr ${nr} »${ma ? ` de ${ma.name}` : ""} au monde (${anfragen.length} au Leitstand)` };
  return { a, nr, ma };
}

/** L'entrée sans son essai de base (`basis`, la cible REST du cahier) : la
 *  porte ne la lit pas. */
const ohneBasis = (e) => { const { basis, ...rest } = e || {}; void basis; return rest; };

/** L'article que le geste nomme par son nom, ou { monde }. */
async function artikelVonNamen(eingabe) {
  const nom = String(eingabe.artikel || eingabe.name || "").trim();
  if (eingabe.artikelId) return { artikel: { id: eingabe.artikelId, name: nom || eingabe.artikelId } };
  if (!nom) return { unspielbar: "Material : le geste ne nomme pas l'article" };
  const { inventar = [] } = await materialRepository.uebersicht();
  const a = inventar.find((x) => x.name === nom)
    || inventar.find((x) => String(x.name || "").toLowerCase() === nom.toLowerCase());
  return a ? { artikel: a } : { monde: `aucun article « ${nom} » à l'inventaire` };
}

/** Deux désignations de chantier parlent-elles du MÊME chantier ?
 *
 *  12.10.2026 — `baustelleName("B03")` rend « VT2609-B03 Karlsruhe », mais
 *  `baustelleName("B08")` rend « B08 » tel quel : B07 et B08 sont des chantiers
 *  de la SEMAINE 3, que le monde du J0 ne connaît pas encore. Comparer les deux
 *  noms résolus faisait donc manquer toute ligne de la semaine 3 : mon
 *  adaptateur cherchait « B08 » là où la pièce portait « VT2609-B08
 *  Heidelberg ». Quand le nom complet ne se résout pas, c'est le CODE du
 *  chantier que le geste et la pièce ont en commun, et c'est par lui qu'on les
 *  rapproche. Un code absent des deux côtés ne rapproche rien. */
export function memeBaustelle(a, b) {
  const na = baustelleName(a || ""); const nb = baustelleName(b || "");
  if (!na || !nb) return false;
  if (na === nb) return true;
  const code = (x) => (String(x).match(/\bB\d{2}\b/) || [null])[0];
  const ca = code(na); const cb = code(nb);
  return !!(ca && cb && ca === cb);
}

/** L'homme qu'un geste nomme, sous les trois formes que le Drehbuch emploie :
 *  « m08 », « M11 Sarah Collins », « Léa Martin (M08) ». Le code prime (il est
 *  stable), le nom sert de repli. Rend le Mitarbeiter du monde, ou null. */
export function personVon(x) {
  if (!x) return null;
  if (typeof x === "object") return maVon(x.maId || x.id || x.name) || null;
  const t = String(x).trim();
  const direkt = maVon(t);
  if (direkt) return direkt;
  const code = t.match(/\bM\d{2,}\b/i);
  if (code) { const m = maVon(code[0]); if (m) return m; }
  // Le nom, débarrassé du code entre parenthèses ou en tête.
  const nackt = t.replace(/\(([^)]*)\)/g, " ").replace(/\bM\d{2,}\b/gi, " ").replace(/\s+/g, " ").trim();
  return (nackt && maVon(nackt)) || null;
}

/** Le véhicule qu'un Kennzeichen nomme, ou { monde }. */
async function fahrzeugFinden(kennzeichen) {
  const k = String(kennzeichen || "").trim();
  if (!k) return { unspielbar: "Fuhrpark : le geste ne nomme pas le véhicule, et la porte ne le devine pas" };
  const nackt = (x) => String(x || "").replace(/[\s-]/g, "").toLowerCase();
  const { fahrzeuge = [] } = await fuhrparkRepository.uebersicht();
  const f = fahrzeuge.find((x) => x.kennzeichen === k)
    || fahrzeuge.find((x) => nackt(x.kennzeichen) === nackt(k))
    || fahrzeuge.find((x) => x.id === k);
  return f ? { f } : { monde: `aucun véhicule « ${k} » au parc` };
}

/** Le fil que le geste nomme : le groupe d'une Schicht, ou le privé A ↔ B.
 *  Les deux ids viennent des fonctions de l'app (chat/logic.js:38 et :43). */
async function konversationFinden(name, ctx) {
  const n = String(name || "").trim();
  if (!n) return { unspielbar: "Chat : le geste ne nomme pas la conversation" };
  // « M07 ↔ M14 » : un privé, assis sur le fil de groupe de la Schicht commune.
  const paar = n.split(/[↔<>-]{1,2}/).map((x) => x.trim()).filter(Boolean);
  const beide = paar.length === 2 ? paar.map(maVon) : null;
  if (beide && beide.every(Boolean)) {
    const g = await gruppenFaden({ maId: beide[0].id, datum: ctx.tag }, ctx);
    if (g.monde) return g;
    return { konvId: direktKonvId(g.konvId, beide[0].name, beide[1].name), privat: beide };
  }
  // « Schicht B06 2026-11-26 06:00-18:00 » : le groupe de CETTE Schicht.
  const b = n.match(/\b(B\d{2})\b/);
  const d = n.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  const u = n.match(/\b(\d{2}:\d{2}-\d{2}:\d{2})\b/);
  if (!b) return { unspielbar: `Chat : « ${n} » ne nomme ni un chantier ni deux hommes` };
  return gruppenFaden({ maId: (ctx.akteur.maId || null), baustelle: b[1],
    datum: (d && d[1]) || ctx.tag, schicht: u ? u[1] : null }, ctx);
}

/** Le fil de groupe de la Schicht que ces repères désignent, ou { monde }. */
async function gruppenFaden({ maId, baustelle = null, datum, schicht = null }) {
  const r = await einsatzFinden({ maId, baustelle, datum, schicht });
  if (r.monde) return r;
  const tag = wocheVon(datum);
  const week = await wocheLesen(tag);
  return { konvId: schichtKonvId(week.tag, r.e.block, r.e.tag), einsatz: r.e };
}

/** RÈGLE A · « LES DONNÉES EN UN OBJET, L'ACTEUR EN SECOND ». La forme la plus
 *  répandue de la maison. `champs` dit ce que l'objet de données porte ;
 *  `enveloppe` nomme le champ sous lequel le geste emballe parfois cet objet
 *  déjà tout fait (`daten`). L'acteur est celui de la SESSION, comme à
 *  l'écran (05.11.2026 : le geste nommait un service, « stammdaten », et le
 *  journal signait d'un rôle au lieu de la personne connectée) ; le nom du
 *  geste ne sert qu'à défaut de session. */
function datenTor(champs, { enveloppe = null, sache = "Le geste", pflicht = [] } = {}) {
  return (eingabe, ctx) => {
    const e = eingabe || {};
    const akteur = (ctx.akteur && ctx.akteur.name) || e.akteur || null;
    if (enveloppe && e[enveloppe] && typeof e[enveloppe] === "object")
      return { args: [e[enveloppe], akteur], objekt: { quelle: enveloppe } };
    const daten = {};
    for (const k of champs) if (Object.prototype.hasOwnProperty.call(e, k)) daten[k] = e[k];
    if (!Object.keys(daten).length)
      return { unspielbar: `${sache} : le geste ne nomme aucun de « ${champs.join(", ")} », que la porte attend en premier` };
    const manque = pflicht.filter((k) => daten[k] === undefined || daten[k] === null || daten[k] === "");
    if (manque.length)
      return { unspielbar: `${sache} : le geste ne nomme pas « ${manque.join(", ")} », que la porte exige` };
    return { args: [daten, akteur], objekt: { champs: Object.keys(daten) } };
  };
}

/** RÈGLE B · « L'IDENTIFIANT, LA PERSONNE, LE MOTIF, L'ACTEUR » — quatre
 *  positions. `champs` dit ce que le SECOND objet nomme, et il change d'une
 *  porte à l'autre (`{maId,name}` pour l'annulation, `{fahrerId,…}` pour le
 *  changement de conducteur).
 *
 *  LA PERSONNE VIENT DE LA SESSION QUAND LE GESTE SE TAIT : à l'écran, c'est
 *  l'homme connecté qui annule SA mitfahrt, et la porte ne le devine pas. */
function idPersonTor(champs) {
  return (eingabe, ctx) => {
    const e = eingabe || {};
    const id = typeof e.id === "string" ? e.id : null;
    if (!id) return { unspielbar: "Covoiturage : le geste ne nomme aucun identifiant de Fahrgemeinschaft" };
    const p = (e.person && typeof e.person === "object") ? e.person : {};
    const zweite = {};
    for (const k of champs) {
      if (Object.prototype.hasOwnProperty.call(p, k)) { zweite[k] = p[k]; continue; }
      if (Object.prototype.hasOwnProperty.call(e, k)) { zweite[k] = e[k]; continue; }
      if (k === "maId" && ctx.akteur && ctx.akteur.maId) zweite.maId = ctx.akteur.maId;
      if (k === "name" && ctx.akteur && ctx.akteur.name) zweite.name = ctx.akteur.name;
    }
    return { args: [id, zweite, e.grund ?? "", e.akteur || (ctx.akteur && ctx.akteur.name) || null],
      objekt: { id } };
  };
}

/** LA MAISON QUE LE GESTE DÉSIGNE : par son identifiant, ou par son NOM.
 *  Le Drehbuch écrit les deux — `id: "vt2609-uk-02"` dans le corpus de
 *  contrôle, `unterkunft: "VT2609-U01 Mannheim"` dans les recettes d'écran, où
 *  personne ne tape un identifiant : on clique la carte du logement.
 *
 *  LES TROIS RÉPONSES SONT DISTINCTES, ET C'EST LE POINT. Le geste ne nomme
 *  AUCUN logement : il est INJOUABLE, et c'est à son auteur de le nommer. Il
 *  en nomme un que le parc ne porte pas : c'est le MONDE qui manque. Les
 *  confondre rendrait un seul chiffre pour deux causes qui n'ont pas le même
 *  propriétaire. */
// ------------------------------------------------------------
//  LA CLEF DU CAHIER N'EST PAS UN IDENTIFIANT DU MONDE (14.10.2026, suite)
// ------------------------------------------------------------
//  Mesuré après la pose de cette famille : les gestes nomment les maisons par
//  « vt2609-uk-01 … 04 » — 58 fois dans tout le domaine Unterkunft — et
//  AUCUNE de ces clefs n'existe au monde du banc. Le monde ne recopie pas ses
//  maisons : il les fait naître PAR LA PORTE (`welt.js:260`,
//  `unterkunftRepository.anlegen`), qui frappe son propre identifiant
//  (`rid()`, repository.js:96). Les quatre maisons portent donc des uuid, et
//  `hausDes`, qui n'acceptait qu'un identifiant vivant, rendait MONDE sur une
//  maison bien présente : un rouge de classe M que le banc fabriquait.
//
//  CE N'EST PAS RÉSOLU PAR UNE DEVINETTE : LE MONDE ÉCRIT LA PAIRE LUI-MÊME.
//  `welt.js:265` garde `ids.unterkuenfte["vt2609-uk-01"] = <uuid>` en
//  bâtissant, et le jeu de données déclare clef → nom (`entfalten.js` :
//  « vt2609-uk-01 · VT2609-U01 Mannheim »). On lit cette DÉCLARATION et on
//  cherche la maison vivante par son NOM. Aucun ordinal deviné, aucune
//  expression régulière sur la clef, et la déduction part dans `aufgeloest`.
//
//  LA CORRECTION PLUS PROPRE N'EST PAS DE CE LOT, et elle est nommée dans ma
//  page : que `welt.js` fasse naître les maisons avec la clef du cahier. Elle
//  vaudrait pour les 58 citations, pas pour mes 28 lignes. Le monde est lu par
//  TOUS les lots : on n'y touche pas sans le POSEUR.
const SCHLUESSEL_HAUS = new Map((DATENSATZ && DATENSATZ.unterkuenfte ? DATENSATZ.unterkuenfte : [])
  .filter((u) => u && u.id && u.name).map((u) => [u.id, u.name]));

async function hausDes(eingabe, sache) {
  const e = eingabe || {};
  const haeuser = await unterkunftRepository.liste();
  const parNom = (cherche) => haeuser.find((x) => x.name === cherche)
    || haeuser.find((x) => x.name && String(x.name).includes(cherche))
    // La phrase NOMME la maison (« l'id de VT2609-U01 Mannheim, résolu … »).
    || haeuser.find((x) => x.name && cherche.includes(String(x.name)));
  const brut = [e.id, e.unterkunftId].find((x) => typeof x === "string" && x.trim());
  const id = brut ? brut.trim() : null;
  if (id) {
    const u = haeuser.find((x) => x.id === id);
    if (u) return { u };
    const erklaert = SCHLUESSEL_HAUS.get(id);
    if (erklaert) {
      const v = parNom(erklaert);
      return v ? { u: v, aufgeloest: `la clef du cahier « ${id} » nomme « ${erklaert} », et le monde la porte sous son propre identifiant` }
        : { monde: `${sache} : le cahier nomme « ${id} » (« ${erklaert} »), et le parc ne porte pas cette maison (${haeuser.length} en tout)` };
    }
    // Une entrée qui DÉCRIT la maison au lieu de porter son identifiant : six
    // gestes de `problemMelden` écrivent « l'id de VT2609-U01 Mannheim, résolu
    // par l'écran (uh.unterkunft.id, App.jsx:19637) ». `beschreibungenAufloesen`
    // ne prend que ce qui est ENTIÈREMENT entre chevrons ou accolades : cette
    // prose nue arrive ici intacte.
    const v = parNom(id);
    if (v) return { u: v, aufgeloest: `le geste décrit le logement, et sa phrase nomme « ${v.name} »` };
    return { monde: `${sache} : aucun logement « ${id} » au parc (${haeuser.length} en tout)` };
  }
  const nom = String(e.unterkunft || e.haus || "").trim();
  if (!nom) return { unspielbar: `${sache} : le geste ne nomme pas le logement, que la porte exige en première position` };
  const u = parNom(nom);
  return u ? { u, aufgeloest: `le geste nomme le logement « ${nom} »` }
    : { monde: `${sache} : aucun logement « ${nom} » au parc (${haeuser.length} en tout)` };
}

// ------------------------------------------------------------
//  LA CLEF DU CAHIER, PARTOUT OÙ ELLE PASSE (14.10.2026, deux fenêtres K2)
// ------------------------------------------------------------
//  LA TROUVAILLE EST DE LA SECONDE FENÊTRE, et elle est juste : les gestes
//  nomment les maisons « vt2609-uk-01…04 », et AUCUNE n'existe au monde.
//  `welt.js:260` fait naître les maisons PAR LA PORTE, et `anlegen` frappe son
//  propre `rid()` (unterkunft/repository.js:96) : la clef du cahier ne survit
//  que dans la carte `ids.unterkuenfte`, que `weltJ0()` (spieler.mjs:108)
//  JETTE. Lu dans le monde lui-même (SCHNAPPSCHUSS-BANC-2026-11-25) :
//  `state:unterkunft` porte `fe0e68f3-79bb-…`.
//
//  CE QUI N'EST PAS VRAI, ET QUE J'AI CRU UNE HEURE : que les véhicules et
//  les articles soient dans le même cas. Ils ont la même ligne de carte
//  (`ids.fahrzeuge`, `ids.artikel`), mais LEURS portes honorent l'identifiant
//  qu'on leur donne — `id: fahrzeug.id || uid()`, `id: artikel.id || uid()`.
//  Le monde porte bien `vt2609-fz-01` et `vt2609-art-atws`. **Déduire le
//  remapping d'une ligne de carte au lieu de lire la porte, c'est refaire la
//  faute que cette correction répare.** Mesuré, pas supposé : une seule
//  famille de clefs est morte, celle des maisons.
//
//  POURQUOI ICI ET PAS DANS LES ADAPTATEURS. 138 gestes portent une clef de
//  maison, sur 24 portes. QUATRE ont un adaptateur ; les VINGT autres n'en
//  ont pas, et le repli leur passe la clef morte telle quelle. Elles lèvent :
//  dans les preuves, 11 « Belegung nicht gefunden », 8 « Zahlung nicht
//  gefunden », 7 « Unterkunft nicht gefunden », 7 « Zuordnung nicht
//  gefunden » — des refus que le BANC fabrique, contre des « ok » attendus.
//  Les servir une par une demanderait vingt adaptateurs ; la clef se traduit
//  UNE fois, avant que la porte ou le repli la voie, et les vingt-quatre sont
//  servies. Les quatre adaptateurs de l'autre fenêtre restent : ils ne voient
//  plus qu'un identifiant réel, et leur recherche par nom devient le filet.
//
//  ON NE TRADUIT QUE LA VALEUR ENTIÈRE. Une clef incrustée dans une phrase
//  reste la phrase : personne n'écrit « vt2609-uk-02 » en prose, et une
//  valeur qui vaut EXACTEMENT la clef est un identifiant, jamais un texte.
const CLEF_MAISON = /^vt2609-uk-\d+$/;

/** Les maisons du monde, par la clef du cahier → l'identifiant réel.
 *  Rend une Map vide quand le parc ne répond pas : on ne traduit rien plutôt
 *  que de traduire à faux. */
async function hausKarte() {
  const karte = new Map();
  let haeuser = [];
  try { haeuser = await unterkunftRepository.liste(); } catch { return karte; }
  for (const [clef, nom] of SCHLUESSEL_HAUS) {
    const u = haeuser.find((x) => x.name === nom)
      || haeuser.find((x) => x.name && String(x.name).includes(nom));
    if (u) karte.set(clef, { id: u.id, nom: u.name });
  }
  return karte;
}

/** L'eingabe dont les clefs de maison sont devenues des identifiants du
 *  monde. Rend { eingabe, aufgeloest[] } ; `aufgeloest` dit CE QUI a été
 *  traduit, pour qu'un relecteur sache ce que le banc a changé au geste. */
export async function hausSchluesselAufloesen(eingabe) {
  const vu = JSON.stringify(eingabe || {});
  if (!/vt2609-uk-\d/.test(vu)) return { eingabe, aufgeloest: [] };
  const karte = await hausKarte();
  if (!karte.size) return { eingabe, aufgeloest: [] };
  const aufgeloest = [];
  const gehen = (v, feld) => {
    if (typeof v === "string") {
      if (!CLEF_MAISON.test(v.trim())) return v;
      const t = karte.get(v.trim());
      if (!t) return v;
      aufgeloest.push({ feld, phrase: `la clef du cahier « ${v.trim()} » nomme « ${t.nom} »`, gewaehlt: t.id });
      return t.id;
    }
    if (Array.isArray(v)) return v.map((x, i) => gehen(x, `${feld}[${i}]`));
    if (v && typeof v === "object") {
      const o = {};
      for (const [k, w] of Object.entries(v)) o[k] = gehen(w, feld ? `${feld}.${k}` : k);
      return o;
    }
    return v;
  };
  const sortie = gehen(eingabe, "");
  return { eingabe: aufgeloest.length ? sortie : eingabe, aufgeloest };
}

/** RÈGLE D · « LA MAISON, LA CHOSE, L'ACTEUR » — trois positions. La chose du
 *  milieu arrive tantôt sous son enveloppe (`belegung`, `zahlung`, dans le
 *  corpus de contrôle), tantôt à plat (dans les recettes d'écran).
 *
 *  `pflicht` NOMME LES CHAMPS SANS LESQUELS LA PORTE JETTE. Un geste qui ne
 *  les porte pas est INJOUABLE, et le motif dit lequel manque. On n'invente
 *  ni le début d'un séjour (`von`) ni le montant d'un loyer (`betrag`) : le
 *  banc qui comble un champ absent décide à la place de la maison, et rend
 *  un vert que personne n'a joué.
 *
 *  `person` dit que la chose porte quelqu'un (`maId`, `name`) : l'écran le
 *  choisit dans une liste, le geste l'écrit « M05 » ou « M10 Tobias Reim ».
 *  Celui-là N'EST PAS l'acteur de la session — on loge un autre homme que
 *  soi — donc aucun repli sur la session, et une occupation sans nom reste
 *  possible, parce que la maison la connaît (cloche `uk-belegt-namenlos`).
 *
 *  `mitRuf` (18.10.2026, train 4) : la porte lit `clientRequestId` dans sa
 *  chose — l'idiome de la maison, la clef frappée par le FORMULAIRE (useRef,
 *  règle 19). L'écran la frappe toujours ; un adaptateur qui ne la frappe pas
 *  rejoue un envoi SANS la clef que tout appelant réel porte, et DOUBLE CLICK
 *  comme IDEMPOTENCE accusaient la porte d'un doublon que l'écran ne peut pas
 *  produire (mesuré : belegen et zahlungErfassen, deux entrées par rejeu ;
 *  unterkunftZahlung.erfassen, betragIst 700 → 1400 — l'argent doublait sur
 *  le banc, jamais sous un doigt). Même geste, même clef : `lauf4:<geste.id>`,
 *  déjà la forme de SITZUNGSFELD. */
function hausTor({ sache, huelle, champs, pflicht = [], person = false, mitRuf = false }) {
  return async (eingabe, ctx) => {
    const e = eingabe || {};
    const h = await hausDes(e, sache);
    if (h.monde || h.unspielbar) return h;
    const sous = (e[huelle] && typeof e[huelle] === "object") ? e[huelle] : null;
    const chose = {};
    for (const k of champs) {
      if (sous && Object.prototype.hasOwnProperty.call(sous, k)) { chose[k] = sous[k]; continue; }
      if (Object.prototype.hasOwnProperty.call(e, k)) chose[k] = e[k];
    }
    if (person && !chose.maId && !chose.name) {
      const ma = personVon(e.mitarbeiter || e.person || e.wer);
      if (ma) { chose.maId = ma.id; chose.name = ma.name; }
    }
    if (mitRuf && chose.clientRequestId == null && ctx && ctx.geste && ctx.geste.id)
      chose.clientRequestId = `lauf4:${ctx.geste.id}`;
    const manque = pflicht.filter((k) => chose[k] === undefined || chose[k] === null || chose[k] === "");
    if (manque.length)
      return { unspielbar: `${sache} : le geste ne nomme pas « ${manque.join(", ")} », que la porte exige` };
    return { args: [h.u.id, chose, e.akteur || (ctx.akteur && ctx.akteur.name) || null],
      objekt: { id: h.u.id }, aufgeloest: h.aufgeloest };
  };
}

// ------------------------------------------------------------
//  LE DÉPÔT D'UN EXPORT DE PAIE (famille 5/14, 14.10.2026)
// ------------------------------------------------------------
//  UNE SEULE PORTE, ET LA PLUS EXPOSÉE DE TOUT LE PÉRIMÈTRE RESTANT :
//  `lohnExportRepository.hinterlegen(eintrag, { akteur, drole } = {})`,
//  18 lignes de preuve en repli « objet fusionné » sur les 28 jours.
//
//  CE QUE LA SOURCE DIT, ET QUI CHANGE TOUT : cette porte NE LÈVE JAMAIS.
//  Sans `eintrag.typ`, elle rend `null` et n'écrit rien (lohnexport.js:345).
//  Le repli lui passait l'eingabe entière comme pièce ; `typ` était absent,
//  donc la porte se taisait — et le banc, ne voyant aucune exception, écrivait
//  « ok ». **Six verts du corpus de contrôle étaient des verts où RIEN n'avait
//  été déposé.** C'est le pire des cas : pas un rouge faux, un VERT faux.
//
//  TROIS FORMES, ET LA TROISIÈME N'EST PAS UN MANQUE.
//  ① Le geste PORTE la pièce (`eintrag`) : elle part telle quelle.
//  ② Le geste NOMME l'export (un format, un mois, parfois un module) : la
//     pièce se bâtit par LA FABRIQUE DE L'APP, `lohnExportEintrag(art, ref)`,
//     celle-là même que l'écran appelle (`LohnBereich.jsx#exportSpur`, l.238).
//     Le banc ne compose rien : il passe à la maison ce que le geste nomme et
//     la maison fait sa pièce. Le choix est écrit dans la preuve.
//  ③ Le geste ne nomme RIEN (corpus `deckung`) : « Einsatzleitung essaie
//     lohnExportRepository.hinterlegen : refusé ». Ce n'est pas une donnée qui
//     manque, c'est un SONDAGE DE DROIT, et il est muet par dessein. La garde
//     (`torWache("lohn_export")`) juge le rôle AVANT le corps, donc le banc
//     passe ce que le geste porte : RIEN, `null`. Le déclarer injouable
//     perdrait neuf épreuves de droit qui passent, et pour rien.
//
//  ET UN GESTE QUI NOMME PLUSIEURS FORMATS À LA FOIS (« Export (CSV / DATEV /
//  PDF / Excel) ») EST INJOUABLE : un geste, un bouton. Le banc ne choisit pas
//  à la place de l'auteur laquelle des quatre pièces il voulait déposer.
const LOHN_EXPORT_ARTEN = Object.freeze(["datev", "excel", "gesamt", "csv", "pdf"]);
const LOHN_EXPORT_MODULE = Object.freeze(["Nachweis-Vorlage", "Mitarbeiter-Verlauf", "Lohn-Monat"]);

/** Le format que le geste nomme : son champ `format`, sinon le DERNIER pas du
 *  chemin d'écran qu'il décrit (« … › Export DATEV »). Rend { art },
 *  { aucun } ou { mehrere } — et les trois se traitent différemment. */
function exportArtDes(e) {
  const direkt = String((e && e.format) || "").trim().toLowerCase();
  if (direkt) return { art: direkt };
  const texte = [e && e.knopf, e && e.text].filter(Boolean).join(" ");
  if (!texte) return { aucun: true };
  const dernier = texte.split("›").pop();
  const trouves = LOHN_EXPORT_ARTEN.filter((a) => new RegExp(`\\b${a}\\b`, "i").test(dernier));
  if (trouves.length > 1) return { mehrere: trouves };
  return trouves.length ? { art: trouves[0] } : { aucun: true };
}

/** Le module de paie que le geste nomme, tel que l'écran le passe en `ref`. */
function exportModulDes(e) {
  const texte = [e && e.schirm, e && e.text].filter(Boolean).join(" ");
  return LOHN_EXPORT_MODULE.find((m) => texte.includes(m)) || "";
}

/** LA FABRIQUE DE LA FAMILLE DU REGISTRE. `nom` est le champ sous lequel le
 *  geste écrit le premier argument — c'est le nom même du paramètre de la
 *  porte — et `champs` dit quels champs SON objet d'options nomme.
 *
 *  DEUX PRUDENCES, et elles valent pour toute la famille.
 *  ① `jetzt` n'est JAMAIS fabriqué : il ne part que si le geste le nomme.
 *     Sans lui la porte garde son défaut, qui lit l'horloge que le joueur a
 *     posée à l'heure du geste ; lui inventer un horodatage, ce serait le banc
 *     qui daterait l'acte à la place de la maison.
 *  ② `von` suit le partage de la maison : ce que l'utilisateur saisit vient de
 *     l'eingabe, « qui fait ceci » vient de la SESSION quand le geste se tait. */
//  GÉNÉRALISÉE LE 14.10.2026 (famille 6) : le sujet du motif n'est plus cuit
//  dedans, et le PARTAGE AVEC LA SESSION se déclare au lieu d'être un cas
//  particulier de `von`. `sitzung` dit quel champ d'options la session remplit
//  quand le geste se tait : "name" pour qui fait l'acte, "drole" pour son
//  profil. Chez `dateien`, `drole` n'est pas un ornement : c'est le SEUL
//  verrou de `baustelleArchivieren`, que la maison a mise hors garde
//  volontairement (dateien/repository.js:662).
//  `akteur: true` ajoute la TROISIÈME position que certaines portes portent
//  (`faelleRepository.antworten(fall, { … }, akteur)`) : l'acteur suit le
//  partage de la maison — celui que le geste nomme, sinon celui de la session.
//  `huelle` nomme le champ sous lequel le geste emballe parfois l'objet
//  d'options déjà tout fait (`optionen`, `felder`). Le geste le fait à sa
//  guise d'un corpus à l'autre ; la porte, elle, n'en sait rien.
function registerTor(nom, champs, { sache = "Registre de documents",
  sitzung = { von: "name" }, akteur = false, huelle = null } = {}) {
  return async (eingabe, ctx) => {
    const e = eingabe || {};
    if (!Object.prototype.hasOwnProperty.call(e, nom) || e[nom] == null)
      return { unspielbar: `${sache} : le geste ne nomme aucun « ${nom} », que la porte exige en première position` };
    const sous = (huelle && e[huelle] && typeof e[huelle] === "object") ? e[huelle] : null;
    const opt = {};
    for (const k of champs) {
      const source = sitzung[k];
      if (source) {
        const dSession = source === "drole" ? (ctx.akteur && ctx.akteur.drole) : (ctx.akteur && ctx.akteur.name);
        const donne = sous && Object.prototype.hasOwnProperty.call(sous, k) ? sous[k] : e[k];
        opt[k] = donne || dSession || (source === "drole" ? "" : null);
        continue;
      }
      if (sous && Object.prototype.hasOwnProperty.call(sous, k)) { opt[k] = sous[k]; continue; }
      if (Object.prototype.hasOwnProperty.call(e, k)) opt[k] = e[k];
    }
    const args = akteur
      ? [e[nom], opt, e.akteur || (ctx.akteur && ctx.akteur.name) || null]
      : [e[nom], opt];
    return { args, objekt: { [nom]: typeof e[nom] === "string" ? e[nom] : undefined },
      aufgeloest: `le geste nomme son « ${nom} »` };
  };
}

/** LA FICHE QUE LE GESTE VISE, pour la famille de l'Ablage. Le geste nomme
 *  presque toujours son identifiant en clair (`id: "dok-vt2609-ln-b01-kw48"`) ;
 *  quand il la DÉCRIT en prose, on la résout sur la liste que la porte tient
 *  elle-même (`dokumentAblage.liste()`), comme un homme clique la ligne qu'il
 *  vient de lire, et le choix est écrit dans la preuve. Rien n'est inventé :
 *  un geste qui ne nomme aucun document est INJOUABLE, jamais MONDE — le monde
 *  ne manque de rien, c'est le geste qui ne dit pas sur quoi il porte. */
async function dokumentAufloesen(eingabe, ctx) {
  const e = eingabe || {};
  // `speichern` porte la FICHE elle-même : son identifiant est dedans, et il
  // n'y a rien à résoudre. Un geste qui tend l'objet ne se fait pas corriger.
  if (e.dokument && typeof e.dokument === "object" && e.dokument.id)
    return { id: String(e.dokument.id), fiche: e.dokument, quelle: "le geste porte la fiche" };
  const direkt = typeof e.id === "string" ? e.id.trim() : "";
  if (direkt && !beschreibungVon(direkt)) return { id: direkt, quelle: "le geste nomme le document" };
  const prose = beschreibungVon(e.dokument) || beschreibungVon(e.id) || e.name || null;
  if (!prose) return { unspielbar: "Ablage : le geste ne nomme aucun document (ni id ni description)" };
  let liste = [];
  try { liste = await dokumentAblage.liste(); } catch { liste = []; }
  const mots = String(prose).match(/[A-Za-z0-9][\w-]{3,}/g) || [];
  const d = (liste || []).find((x) => x && x.id && mots.some((m) => String(x.id).includes(m)));
  if (!d) return { unspielbar: `Ablage : aucun document ne répond à « ${String(prose).slice(0, 80)} »` };
  return { id: d.id, fiche: d, quelle: `document résolu depuis « ${String(prose).slice(0, 60)} »` };
}

/** LA FABRIQUE DE LA FAMILLE DE L'ABLAGE. `champs` dit QUELS champs l'objet
 *  d'options de CETTE porte nomme — et lui seul les reçoit. `fiche` dit que le
 *  premier argument est le document entier et non son identifiant. */
function ablageTor(champs, { fiche = false } = {}) {
  return async (eingabe, ctx) => {
    const e = eingabe || {};
    const d = await dokumentAufloesen(e, ctx);
    if (d.monde || d.unspielbar) return d;
    const opt = {};
    for (const k of champs) {
      if (k === "von") { opt.von = e.von || (ctx.akteur && ctx.akteur.name) || null; continue; }
      if (Object.prototype.hasOwnProperty.call(e, k)) opt[k] = e[k];
    }
    let premier = d.id;
    if (fiche) {
      premier = (e.dokument && typeof e.dokument === "object") ? e.dokument : d.fiche;
      if (!premier) return { unspielbar: "Ablage : `speichern` veut la fiche entière, que le geste ne porte pas" };
    }
    return { args: [premier, opt], objekt: { id: d.id }, aufgeloest: d.quelle };
  };
}

/** 05.11.2026 — LES CINQ PORTES DE L'ABLAGE QUI PRENNENT LE GABARIT EN
 *  DEUXIÈME POSITION : `korrigieren`, `anManagerZurueck`, `exportieren`,
 *  `versenden`, `unterschreiben` sont `(id, gabarit, { … } = {})`. Sans
 *  adaptateur, la lecture de signature fusionnait l'eingabe en UN objet posé
 *  en première position (mesuré, course 8 : `unterschreiben` cherchait la
 *  fiche « [object Object] » → unbekanntes_dokument), ou passait la phrase
 *  « <gabarit du modèle …> » comme gabarit (`exportieren` : « Kein gültiges
 *  Gabarit »). L'écran, lui, tend TOUJOURS le gabarit que le document dicte :
 *  `gabaritVon(dok)` (src/modules/phasec/PhaseCSchirme.jsx:665, 687, 709, 735,
 *  781) et `gabaritFuerDokument(dokument)` (src/components/MaDokument.jsx:136).
 *  Le banc fait de même : un gabarit objet que le geste porte est gardé ; la
 *  phrase est résolue par la MÊME fonction de la maison sur la fiche relue.
 *  Les Einsätze d'une signature : ceux que l'écran lit du plan pour CE
 *  document (`einsaetzeDesDokuments`, MaDokument.jsx:141-142), jamais
 *  inventés ; un tableau que le geste porte est gardé. */
function ablageGabaritTor(champs, { einsaetze = false } = {}) {
  return async (eingabe, ctx) => {
    const e = eingabe || {};
    const d = await dokumentAufloesen(e, ctx);
    if (d.monde || d.unspielbar) return d;
    let fiche = d.fiche || null;
    if (!fiche) { try { fiche = (await dokumentAblage.liste() || []).find((x) => x && x.id === d.id) || null; } catch { fiche = null; } }
    let gabarit = e.gabarit && typeof e.gabarit === "object" ? e.gabarit : null;
    let gQuelle = "le gabarit que le geste porte";
    if (!gabarit) {
      // fiche absente : la porte dira elle-même « unbekanntes_dokument »
      gabarit = fiche ? gabaritFuerDokument(fiche) : null;
      gQuelle = "le gabarit que le document dicte (gabaritFuerDokument, comme l'écran)";
    }
    const opt = {};
    for (const k of champs) {
      if (k === "von") { opt.von = e.von || (ctx.akteur && ctx.akteur.name) || null; continue; }
      if (Object.prototype.hasOwnProperty.call(e, k)) opt[k] = e[k];
    }
    if (einsaetze && !Array.isArray(e.einsaetze)) {
      let liste = [];
      if (fiche) {
        try {
          const tags = (await planungRepository.listWeeks()) || [];
          const weeks = [];
          for (const t of tags) { const w = await planungRepository.readWeek(t); if (w) weeks.push(w.tag ? w : { ...w, tag: t }); }
          liste = einsaetzeDesDokuments({ weeks }, fiche) || [];
        } catch { liste = []; }
      }
      opt.einsaetze = liste;
    }
    return { args: [d.id, gabarit, opt], objekt: { id: d.id },
      aufgeloest: `${d.quelle} ; ${gQuelle}${einsaetze && !Array.isArray(e.einsaetze) ? " ; Einsätze lus du plan comme l'écran" : ""}` };
  };
}

/** LE FIL QUE LE GESTE VISE, pour la famille des portes de fil. Le Drehbuch
 *  l'écrit presque toujours en clair (`konvId: "a_lohn_jonas-weber"`) ; quand
 *  il le DÉCRIT en prose, on le résout comme les autres adaptateurs le font,
 *  et le choix est écrit dans la preuve par `objekt`. Rien n'est inventé : un
 *  geste qui ne nomme aucun fil est INJOUABLE, jamais MONDE — le monde ne
 *  manque de rien, c'est le geste qui ne dit pas sur quoi il porte. */
async function fadenAufloesen(eingabe, ctx) {
  const e = eingabe || {};
  const direkt = typeof e.konvId === "string" ? e.konvId.trim() : "";
  if (direkt && !beschreibungVon(direkt)) return { konvId: direkt, quelle: "le geste nomme le fil" };
  const prose = e.fil || e.faden || e.konversation || (direkt || null);
  if (!prose) return { unspielbar: "Chat : le geste ne nomme aucun fil (ni konvId ni description)" };
  const k = await konversationFinden(prose, ctx);
  if (k.monde || k.unspielbar) return k;
  return { konvId: k.konvId, quelle: `fil résolu depuis « ${prose} »` };
}

/** L'homme dont la lecture est en jeu : celui que le geste nomme, et seulement
 *  à défaut celui de la session (à l'écran, on solde SA propre lecture). */
const michIdVon = (e, ctx) => (e && (e.michId || e.mitarbeiterId)) || (ctx.akteur && ctx.akteur.maId) || null;

/** Les champs que la SESSION fournit quand le geste ne les écrit pas — même
 *  partage que les crochets de l'app : ce que l'utilisateur saisit vient de
 *  l'eingabe, « qui fait ceci » et « avec quel droit » viennent de la session.
 *  Un geste qui écrit son acteur ou son rôle GARDE le sien : c'est ainsi que
 *  le témoin du mauvais acteur mesure le refus de la porte au lieu que le banc
 *  le fabrique lui-même. */
const sitzungsFeldern = (e, ctx, suite = {}) => ({
  akteur: (e && e.akteur) || (ctx.akteur && ctx.akteur.name) || null,
  drole: (e && e.drole) || (ctx.akteur && ctx.akteur.drole) || null,
  ...suite,
});

/** LA FABRIQUE DE LA FAMILLE. `suite` dit ce qui vient APRÈS le fil, et c'est
 *  la seule chose qui distingue les quatre portes. */
function fadenTor(suite) {
  return async (eingabe, ctx) => {
    const f = await fadenAufloesen(eingabe, ctx);
    if (f.monde || f.unspielbar) return f;
    return { args: [f.konvId, ...suite(eingabe || {}, ctx)],
      objekt: { konvId: f.konvId }, aufgeloest: f.quelle };
  };
}

/** LE message de l'acteur dans le fil que le geste nomme par son genre
 *  (« gruppe », « privat ») — ce que l'écran a sous le pouce. */
async function meineNachricht(genre, ctx) {
  const g = String(genre || "").toLowerCase();
  const ma = ctx.akteur.maId ? maVon(ctx.akteur.maId) : null;
  if (!ma) return { monde: "Chat : l'acteur n'est pas un Mitarbeiter du monde" };
  const faden = await gruppenFaden({ maId: ma.id, datum: ctx.tag }, ctx);
  if (faden.monde) return faden;
  const meines = async (id) => {
    const liste = await chatRepository.nachrichten(id);
    return (liste || []).filter((m) => m && m.vonName === ma.name && !m.zurueckgenommen);
  };
  if (g === "gruppe" || g === "groupe") {
    const meine = await meines(faden.konvId);
    if (!meine.length) return { monde: `aucun message de ${ma.name} dans le fil de groupe` };
    return { konvId: faden.konvId, nachricht: meine[meine.length - 1], michId: ma.id };
  }
  if (g === "privat" || g === "direkt") {
    // Le geste ne nomme pas l'autre : le MONDE le dit. Les privés de cette
    // Schicht sont les fils `d_<fil de groupe>_…` (chat/logic.js:43) ; celui
    // de l'acteur est celui où il a parlé.
    const privat = Object.keys(MEM).filter((k) => k.startsWith(`chat:konv:d_${faden.konvId}_`))
      .map((k) => k.slice("chat:konv:".length));
    for (const id of privat) {
      const meine = await meines(id);
      if (meine.length) return { konvId: id, nachricht: meine[meine.length - 1], michId: ma.id };
    }
    return { monde: `aucun message privé de ${ma.name} sur le fil de cette Schicht` };
  }
  return { unspielbar: `Chat : « ${genre} » ne nomme ni le fil de groupe ni un privé` };
}

/** La semaine telle que l'app la relit, ou null. */
async function wocheLesen(tag, basis = false) {
  return planungRepository.readWeek(tag, { basis });
}

/** remède 3 (16.11.2026) : l'entrée du geste, avec la semaine RELUE au magasin
 *  à la place de `{ tag, monday }` ; puis le même chemin que sans adaptateur. */
async function rueckMitWoche(e, ctx) {
  const tag = e && e.week && e.week.tag;
  let eingabe = e;
  if (tag) {
    const week = await wocheLesen(tag, true);
    if (!week) return { monde: `la semaine ${tag} n'est pas dans le magasin : aucune Schicht à couvrir` };
    eingabe = { ...e, week };
  }
  const roh = ctx && ctx.tor && ctx.tor.objekt ? ctx.tor.objekt[ctx.tor.methode] : null;
  const nachSig = typeof roh === "function" ? argumenteNachSignatur(roh, eingabe, ctx) : null;
  if (nachSig) return { args: nachSig, objekt: { id: e.id, woche: tag || null } };
  const sauber = ohneMessschluessel(eingabe, ctx);
  const einzig = einzelArgument(roh, sauber, ctx);
  if (einzig) return { args: [gabaritAufloesen(einzig.wert, ctx)], objekt: { id: e.id, woche: tag || null } };
  return { args: [await mitFahrzeug(mitSitzung(gabaritAufloesen(sauber, ctx), ctx))], objekt: { id: e.id, woche: tag || null } };
}

/** L'Einsatz d'un homme, à un chantier, un jour (et à une heure si elle est dite). */
// ------------------------------------------------------------
//  L'INDEX DU PLAN, LU TOLÉRAMMENT, ET POURQUOI IL FALLAIT L'ÊTRE (13.10.2026)
// ------------------------------------------------------------
//  150 des 252 rouges d'OUTIL des 28 jours étaient UN SEUL défaut, le mien, et
//  il empoisonnait la famille la plus importante du Drehbuch : « l'eingabe ne
//  se construit pas : index.includes is not a function », sur les
//  `schicht-setzen` de tous les jours à partir du 27.11.
//
//  LA CHAÎNE DE CAUSES, mesurée dans l'instantané du 26.11. La clef
//  `plan:index` y portait un OBJET et non la liste de semaines attendue :
//  `{ tags: [...], akteur: "VT2609 Einsatzleitung · Marek Wolf", drole:
//  "einsatzleiter", rolle: ..., schreibRechte: ... }`. Ces quatre derniers
//  champs sont les MIENS : c'est `mitSitzung` qui les ajoute. Les gestes de
//  contrôle de `planungRepository.writeIndex` portent une eingabe
//  `{ tags: [...] }`, exactement le nom du paramètre de `writeIndex(tags)`,
//  mais la porte passe par `mitWache` et ma lecture de signature déclinait :
//  le geste tombait donc dans le passage par OBJET, qui a écrit
//  `{ tags, akteur, … }` à la place de la liste. Mon banc a donc corrompu le
//  monde de tous les jours suivants, puis a buté sur sa propre corruption.
//
//  DEUX CORRECTIFS, et le second est celui qui compte. Les trois portes
//  positionnelles du plan ont leur adaptateur (ci-dessous), donc l'index ne
//  se corrompt plus. Et cette lecture-ci est TOLÉRANTE : elle accepte la liste
//  comme l'objet `{ tags }`, parce qu'un lecteur qui tombe sur la forme qu'il
//  n'attendait pas doit le dire, pas s'écrouler.
//
//  LE DÉFAUT DE L'APP, CONSIGNÉ ET NON CORRIGÉ : `writeIndex`
//  (src/data/repositories/planung.js:194) écrit dans `plan:index` ce qu'on lui
//  donne, sans regarder si c'est une liste de semaines. Un seul appelant fautif
//  empoisonne donc tous les lecteurs du plan. Même famille à la ligne 652,
//  `praesenzSetzen`, qui bâtit sa clef par concaténation : l'instantané porte
//  « plan:praesenz:[object Object] », une clef née d'un objet passé où un jour
//  était attendu.
async function planIndexLesen() {
  const brut = await planungRepository.listWeeks();
  if (Array.isArray(brut)) return brut;
  if (brut && typeof brut === "object" && Array.isArray(brut.tags)) return brut.tags;
  return [];
}

export async function einsatzFinden({ maId, baustelle, datum, schicht = null }) {
  const ma = maVon(maId);
  // Un id absent se NOMME comme absent : « undefined » imprimé tel quel a
  // empoisonné le registre de la Seitenabdeckung (quittance 3, audit-schirm-rendu).
  if (!ma) return { monde: maId === undefined || maId === null || maId === ""
    ? "aucun maId dans le geste : le monde ne peut pas etre interroge"
    : `aucun Mitarbeiter « ${maId} » dans le monde` };
  const tag = wocheVon(datum);
  const week = await wocheLesen(tag);
  if (!week) return { monde: `la semaine ${tag} n'existe pas au plan` };
  const bName = baustelle ? baustelleName(baustelle) : null;
  // 12.10.2026 — LA SCHICHT COMME LE GESTE L'ÉCRIT. Les jours de perturbation
  // nomment la Schicht avec sa date devant (« 26.11.2026 13:00-19:00 »), comme
  // la carte de l'écran la titre ; l'horaire que le plan porte est le seul
  // « HH:MM-HH:MM ». On ne compare donc que cette part, et un geste qui écrit
  // l'horaire seul passe comme avant.
  const uhr = (String(schicht || "").match(/\d{2}:\d{2}-\d{2}:\d{2}/) || [null])[0];
  const treffer = weekEinsaetze(week).filter((e) => {
    const d = dayDate(week.monday, e.tag);
    return d && isoDay(d) === datum && e.name === ma.name
      && (!bName || e.baustelle === bName) && (!uhr || e.uhrzeit === uhr);
  });
  if (!treffer.length) return { monde: `aucune Schicht de ${ma.name}${bName ? ` à ${bName}` : ""} le ${datum}${uhr ? ` (${uhr})` : ""} au plan` };
  if (treffer.length > 1) return { monde: `${treffer.length} Schichten de ${ma.name} le ${datum} : le geste doit dire baustelle et schicht` };
  return { e: treffer[0], week, tag, ma, alle: weekEinsaetze(week).filter((x) => x.name === ma.name) };
}

const sKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

// ------------------------------------------------------------
//  Les gabarits de « eingabe.aufruf »
// ------------------------------------------------------------
export function gabaritAufloesen(x, ctx) {
  if (Array.isArray(x)) return x.map((v) => gabaritAufloesen(v, ctx));
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, gabaritAufloesen(v, ctx)]));
  if (typeof x !== "string" || !x.includes("{{")) return x;
  const wert = (ausdruck) => {
    const [kopf, feld] = ausdruck.trim().split(".");
    if (kopf === "tag") return ctx.tag;
    if (kopf === "woche") return wocheVon(ctx.tag);
    if (kopf === "akteur") return ctx.akteur && ctx.akteur[feld];
    const [art, id] = kopf.split(":");
    if (art === "ma") { const m = maVon(id); return m && m[feld || "id"]; }
    if (art === "baustelle") return feld === "name" || !feld ? baustelleName(id) : null;
    throw new Error(`gabarit inconnu : {{${ausdruck}}}`);
  };
  const ganz = x.match(/^\{\{([^}]+)\}\}$/);
  if (ganz) return wert(ganz[1]);
  return x.replace(/\{\{([^}]+)\}\}/g, (_, a) => String(wert(a)));
}

// ------------------------------------------------------------
//  LA SIGNATURE DE LA PORTE, QUAND AUCUN ADAPTATEUR NE PARLE (12.10.2026)
// ------------------------------------------------------------
//  La plupart des portes de la maison prennent UN objet (`async eintragen({
//  maId, datum, … })`) : le joueur leur passe l'eingabe, et c'est juste.
//  Mais une famille entière prend ses arguments UN PAR UN — `monatSchliessen(
//  monat, akteur, rolle, schreibRechte)` (lohn/buero.js:582),
//  `globalDemoAktivieren(akteur, rolle)` (demo/global.js:62). Leur passer un
//  seul objet laisse tous les autres paramètres vides, et la porte refuse en
//  disant « Rolle fehlt » ou « Nur der Administrator (Master) darf das » —
//  un refus que le banc fabriquait lui-même, et qui ne dit RIEN de l'app.
//
//  Le joueur lit donc la SIGNATURE de la fonction qu'il tient (son texte, pas
//  une table recopiée) et remplit chaque paramètre PAR SON NOM : ce que le
//  geste saisit vient de l'eingabe, ce que la session porte vient de la
//  session — exactement le partage que les crochets de l'app font
//  (modules/kraftstoff/hooks.js:183-184, `fn({ bearbeiter, rolle,
//  schreibRechte, ...args })`).
//
//  DEUX PRUDENCES, parce qu'une règle générale ne doit rien casser :
//    · la règle ne s'applique que si TOUS les paramètres sont nommables (un
//      nom simple, et une valeur connue de l'eingabe ou de la session) ;
//      sinon le joueur garde le passage par objet, qui vaut pour le reste ;
//    · pour les sept champs de SESSION, la session l'emporte sur l'eingabe :
//      à l'écran, « qui fait ceci » et « avec quel droit » ne viennent JAMAIS
//      du formulaire. Un geste qui écrit `akteur: "p-rolle-lohn"` nomme un
//      compte là où l'écran passe un homme ; le banc joue l'homme, et le
//      compte reste au compte rendu comme un défaut du geste.
// ------------------------------------------------------------
const SITZUNGSFELD = {
  akteur: (ctx) => ctx.akteur.name,
  wer: (ctx) => ctx.akteur.name,
  bearbeiter: (ctx) => ctx.akteur.name,
  name: (ctx) => ctx.akteur.name,
  rolle: (ctx) => ctx.akteur.drole,
  drole: (ctx) => ctx.akteur.drole,
  // 18.10.2026 · train 4 — LA CLEF DU FORMULAIRE EST UN CHAMP DE SESSION. Les
  // formulaires de l'app la frappent UNE fois à l'ouverture (useRef, idiome
  // posé partout pour ⑦ le 23.09) : deux envois du même formulaire portent la
  // même clef, deux formulaires deux clefs. Le banc jouait SANS clef : les
  // portes à l'idiome (panneMelden, tankbelegDirektAnlegen, kfzKosten…) ne
  // pouvaient reconnaître ni le rejeu d'IDEMPOTENCE ni le second appel en vol
  // de DOUBLE CLICK, et dupliquaient — accusées d'un double que le vrai écran
  // ne produit pas. La clef se frappe par GESTE (son id) : le rejeu du même
  // geste porte la même clef, comme le même formulaire ; un autre geste, une
  // autre clef. Les portes SANS l'idiome continuent de dupliquer : c'est leur
  // rouge, et il est juste.
  clientRequestId: (ctx) => (ctx && ctx.geste && ctx.geste.id ? `lauf4:${ctx.geste.id}` : null),
  // 18.10.2026 · train 4 — L'ÉCRAN PASSE SES DROITS VIVANTS, PAS NULL. Les
  // crochets de l'app passent leur prop `schreibRechte`, qui porte la
  // surcharge des Stammdaten quand elle existe (App.jsx la pose aussi dans
  // roles.js pour les portes sans prop). Le banc passait `null` EXPLICITE :
  // une porte qui replie « absent = l'ambiant » (l'idiome de
  // varianteAnnehmen) recevait donc « pas de surcharge » pendant que le
  // contrôle LIVE RIGHT REMOVED venait d'en poser une — et l'essai accusait
  // la porte de l'ignorer. Mesuré sur aktenRepository.konsolidieren, course 3.
  schreibRechte: () => schreibRechteAktuell(),
  // 20.12.2026 · K-CORR-PREEX-B — L'ÉTAT DU FORMULAIRE CONCURRENT (`gzOpt`,
  // 115821cf592, unterkunftRepository.aendern). L'écran ne le passe que sous
  // la clé gleichzeitig (UnterkunftHaeuser.jsx : `...(gleichzeitigAn() ? [{…}] : [])`),
  // AUS → trois arguments. Le rejeu rend donc `undefined` : la porte reçoit
  // son défaut, exactement comme l'appel de l'écran clé AUS.
  gzOpt: () => undefined,
};

/** LES NOMS des champs de session, pour qui MESURE (banc du Wächter des
 *  paramètres de porte). La table elle-même reste privée : ses valeurs sont
 *  des fonctions qui lisent le contexte, et un banc n'a rien à en appeler.
 *  Les NOMS, eux, sont la moitié de la règle « un paramètre se remplit par la
 *  session ou par le geste », et un banc qui les recopierait mentirait le jour
 *  où un champ s'ajoute ici. */
export const SITZUNGSFELDER = Object.freeze(Object.keys(SITZUNGSFELD));

/** Les noms des paramètres d'une fonction, ou null si l'un n'est pas un nom
 *  simple (un paramètre déstructuré, un reste `...`, une valeur par défaut
 *  qui contient une virgule). */
export function parameterNamen(fn) {
  const txt = String(fn);
  const auf = txt.indexOf("(");
  if (auf < 0) return null;
  let tiefe = 0; let ende = -1;
  for (let i = auf; i < txt.length; i++) {
    const c = txt[i];
    if (c === "(") tiefe++;
    else if (c === ")") { tiefe--; if (!tiefe) { ende = i; break; } }
  }
  if (ende < 0) return null;
  const inner = txt.slice(auf + 1, ende).trim();
  if (!inner) return [];
  const teile = [];
  let t = 0; let kopf = 0;
  for (let i = 0; i <= inner.length; i++) {
    const c = inner[i];
    if (c === "{" || c === "[" || c === "(") t++;
    else if (c === "}" || c === "]" || c === ")") t--;
    if (i === inner.length || (c === "," && !t)) { teile.push(inner.slice(kopf, i)); kopf = i + 1; }
  }
  const namen = [];
  for (const brut of teile) {
    const nom = brut.split("=")[0].trim();
    if (!/^[A-Za-z_$][\w$]*$/.test(nom)) return null;
    namen.push(nom);
  }
  return namen;
}

// ------------------------------------------------------------
//  LA SESSION DANS L'OBJET QU'ON PASSE (12.10.2026, phase C)
// ------------------------------------------------------------
//  Les portes qui prennent UN objet attendent souvent, dans ce même objet, ce
//  que la session fournit : `lohnRepository.freigeben({ …, akteur, drole })`
//  (lohn/repository.js:542), `abschlussRepository.schliessen({ …, akteur,
//  rolle })` (abschluss/repository.js:197). Un eingabe ne porte pas ces
//  champs — à l'écran ils ne viennent jamais du formulaire : le crochet les
//  place devant la saisie (`fn({ bearbeiter, rolle, schreibRechte, ...args })`,
//  kraftstoff/hooks.js:184). Sans eux la porte refusait « Rolle fehlt », un
//  refus que le banc fabriquait lui-même.
//
//  LE SENS DE LA RÈGLE, et pourquoi elle est plus VRAIE et non plus laxiste :
//  plusieurs gardes de droit se TAISENT quand le rôle est absent
//  (`entscheidungsRechtFehler`, kraftstoff/repository.js:262 : « rolle == null
//  → null »). Un banc qui ne nomme pas le rôle joue donc sous une règle plus
//  LARGE que l'app, où la session le nomme toujours. En le nommant, le banc
//  rend ces gardes actives, comme à l'écran.
//
//  La prudence : on n'AJOUTE que ce que le geste ne dit pas, et seulement ces
//  champs-là ; aucune donnée métier n'est inventée, et un geste qui écrit son
//  acteur garde le sien.
// ------------------------------------------------------------
// 18.10.2026 : la clef du formulaire (clientRequestId) entre dans la liste —
// frappée par geste, comme chaque formulaire de l'app la frappe à l'ouverture.
const SITZUNG_IM_OBJEKT = Object.freeze(["akteur", "drole", "rolle", "schreibRechte", "clientRequestId"]);

// ------------------------------------------------------------
//  L'IDENTITÉ, SOUS LES DEUX NOMS QUE LA MAISON EMPLOIE (12.10.2026)
// ------------------------------------------------------------
//  Mesure des 28 jours : 76 gestes jouables se font refuser par une porte qui
//  dit « un champ manque » alors que le geste le NOMME, sous l'autre nom de la
//  maison. « Mitarbeiter ist Pflicht » quand le geste écrit `mitarbeiter: "M03"`
//  et que la porte lit `maId` ou `name` ; « Fahrzeug wählen » quand le geste
//  écrit `fahrzeug: "F-VT 2601"` et que la porte lit `fahrzeugId` ; « Thema ist
//  Pflicht » quand le geste écrit `titel`.
//
//  La règle n'AJOUTE que des synonymes d'IDENTITÉ, et seulement quand le geste
//  ne porte pas déjà le nom attendu : aucune valeur n'est remplacée, aucun
//  chiffre n'est inventé, et un geste qui nomme son champ garde le sien. Les
//  paires sont celles que la mesure a trouvées, pas une liste par précaution :
//  un synonyme qui n'a pas été VU en manque n'entre pas dans la table.
// ------------------------------------------------------------
const IDENTITAET = Object.freeze([
  // L'homme : « mitarbeiter », « empfaengerId » → son id, son nom.
  { quellen: ["maId", "mitarbeiter", "empfaengerId", "maName"], ziele: ["maId", "name", "maName", "mitarbeiterId"],
    // 05.11.2026 : aussi la forme « Stefan Huber (M14) » des gestes de semaine.
    wert: (v) => { const m = maVon(v) || personVon(v); return m ? { maId: m.id, mitarbeiterId: m.id, name: m.name, maName: m.name } : null; } },
  // Le sujet d'une formation ou d'une pièce : « titel » ↔ « thema ».
  { quellen: ["thema", "titel", "betreff"], ziele: ["thema", "titel"],
    wert: (v) => (v ? { thema: v, titel: v } : null) },
]);

function mitSitzung(x, ctx) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return x;
  const out = { ...x };
  // 05.11.2026 — UN COMPTE N'EST PAS UN HOMME, AUSSI DANS L'OBJET. La règle
  //  « la session l'emporte » (SITZUNGSFELD, plus haut) ne valait que pour
  //  les signatures positionnelles ; une porte à objet recevait tel quel
  //  `akteur: "p-rolle-lohn"`, et c'est ce compte qui signait le journal
  //  (lohnRepository.freigeben, AUDIT : « aucune entrée au nom de VT2609 Lohn ·
  //  Sabine Krug »). L'écran passe toujours le NOM de la personne connectée.
  for (const k of ["akteur", "wer", "bearbeiter"]) {
    if (typeof out[k] === "string" && /^p-[a-z0-9-]+$/.test(out[k])) out[k] = ctx.akteur.name;
  }
  for (const k of SITZUNG_IM_OBJEKT) {
    // 05.11.2026 — UNE CLEF NULLE N'EST PAS UNE CLEF ÉCRITE. Les gestes de
    //  `unterkunftVertragRepository.anlegen` portent `clientRequestId: null`
    //  (le cahier recopie la forme du formulaire vide) ; l'écran, lui, frappe
    //  toujours la sienne (UnterkunftVertraege.jsx:68, `neuRuf()`). Garder ce
    //  null faisait jouer DOUBLE CLICK et IDEMPOTENCE sans la clef que tout
    //  appelant réel porte. Même règle que l'adaptateur Kraftstoff (`||`).
    if (k === "clientRequestId" && out[k] == null) { /* frappée ci-dessous */ }
    else if (Object.prototype.hasOwnProperty.call(out, k)) continue;
    // 18.10.2026 — les droits VIVANTS (pas null : l'écran passe sa prop, qui
    // porte la surcharge des Stammdaten), et la clef du formulaire par geste
    // (même raison qu'au SITZUNGSFELD des signatures, voir là-bas).
    out[k] = k === "akteur" ? ctx.akteur.name
      : k === "schreibRechte" ? schreibRechteAktuell()
        : k === "clientRequestId" ? (ctx.geste && ctx.geste.id ? `lauf4:${ctx.geste.id}` : null)
          : ctx.akteur.drole;
  }
  for (const regel of IDENTITAET) {
    const quelle = regel.quellen.find((q) => out[q] != null && out[q] !== "");
    if (!quelle) continue;
    const werte = regel.wert(out[quelle]);
    if (!werte) continue;
    for (const ziel of regel.ziele) {
      if (out[ziel] == null || out[ziel] === "") out[ziel] = werte[ziel] ?? out[ziel];
    }
  }
  // Le véhicule : « fahrzeug », « kennzeichen » → son id, lu au parc. La
  // lecture est asynchrone : elle se fait dans l'adaptateur par défaut.
  return out;
}

/** L'id du véhicule qu'un objet nomme par son Kennzeichen, ajouté s'il manque. */
async function mitFahrzeug(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return x;
  const nenner = x.fahrzeug || x.kennzeichen || null;
  if (!nenner || x.fahrzeugId) return x;
  const f = await fahrzeugFinden(nenner);
  return f.monde ? x : { ...x, fahrzeugId: f.f.id };
}

/** Les arguments positionnels d'une porte, ou null si sa signature ne se
 *  remplit pas entièrement (le joueur garde alors le passage par objet). */
// ------------------------------------------------------------
//  L'ENVELOPPE CACHE LA DÉCLARATION (15.10.2026, mesuré sur le rejeu)
// ------------------------------------------------------------
//  Une porte gardée n'est pas la fonction du fichier : c'est l'enveloppe que
//  `mitWache` rend, `(...a) => …`. `parameterNamen` y rend donc null, et
//  l'appel positionnel était abandonné MÊME quand le geste porte exactement
//  les noms que la porte déclare — `katalogSetzen(kunde, code, preis, akteur)`
//  en est le cas pur. Sur les 28 jours du rejeu : 428 gestes sur 78 portes,
//  282 rouges et 146 verts, tous non mesurés, et le repli écrivait
//  « [object Object] » jusque dans le journal d'événements.
//
//  `torAufloesen` donne déjà `datei` : la déclaration se lit donc au fichier,
//  et c'est le MÊME `parameterNamen` qui la découpe — on ne recopie pas le
//  parseur. Les quatre formes de déclaration ci-dessous étaient en second
//  exemplaire dans `objet-exposition.mjs` ; cette dette est PAYÉE (voir juste
//  en dessous), et ce commentaire l'annonçait encore comme à venir. Une dette
//  payée dont l'avis reste affiché envoie le lecteur suivant chercher une
//  copie qui n'existe plus.
// ------------------------------------------------------------
/** Les quatre façons dont ce code déclare une méthode. UNE SEULE MAISON, et
 *  elle est ici : `objet-exposition.mjs` les lisait en second exemplaire, ce
 *  qu'avait créé le correctif ① ; il les IMPORTE désormais (`objet-exposition.mjs:85`,
 *  employées à sa ligne 183), vérifié le 15.10.2026. Deux copies d'une même
 *  règle divergent, donc toute cinquième forme s'ajoute ICI et nulle part
 *  ailleurs. */
export const DEKLARATION_FORMEN = (m) => [
  new RegExp(`(?:export\\s+)?(?:async\\s+)?function\\s+${m}\\s*\\(`, "g"),
  new RegExp(`^[ \\t]*(?:async\\s+)?${m}\\s*\\(`, "gm"),
  new RegExp(`\\b${m}\\s*:\\s*(?:async\\s*)?(?:function\\s*)?\\(`, "g"),
  new RegExp(`(?:export\\s+)?(?:const|let|var)\\s+${m}\\s*=\\s*(?:async\\s*)?\\(`, "g"),
];
const QUELLEN = new Map();
/** Les noms des paramètres tels que le FICHIER les déclare, ou null.
 *  Rend null dès que le fichier porte plusieurs déclarations qui ne
 *  s'accordent pas : deviner y serait pire que se replier. */
export function namenAusDeklaration(datei, methode) {
  if (!datei || !methode) return null;
  if (!QUELLEN.has(datei)) {
    try { QUELLEN.set(datei, readFileSync(new URL(`../../../../${datei}`, import.meta.url), "utf8")); }
    catch { QUELLEN.set(datei, null); }
  }
  const txt = QUELLEN.get(datei);
  if (!txt) return null;
  const m = methode.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stellen = new Set();
  for (const re of DEKLARATION_FORMEN(m)) { let t; while ((t = re.exec(txt))) stellen.add(t.index + t[0].length - 1); }
  const gefunden = [];
  for (const i of stellen) {
    const namen = parameterNamen({ toString: () => txt.slice(i, i + 4000) });
    if (namen) gefunden.push(namen.join(","));
  }
  const einzig = [...new Set(gefunden)];
  if (einzig.length === 1) return einzig[0].split(",").filter(Boolean);
  // 05.11.2026 — DEUX DÉCLARATIONS DU MÊME NOM, L'UNE PRÉFIXE DE L'AUTRE.
  //  unterkunft/repository.js déclare `beenden(id, bis, akteur, grund)` (un
  //  dépôt voisin, l.1272) et `beenden(id, bis, akteur, grund,
  //  clientRequestId = null)` (les Verträge, l.1515). Refuser de choisir
  //  envoyait les gestes en `objet` : la porte recevait un objet pour `id` et
  //  répondait « Vertrag nicht gefunden. ». Quand chaque déclaration est un
  //  PRÉFIXE de la plus longue, la plus longue sert les deux : un argument de
  //  plus est ignoré par la plus courte, aucun n'y change de place.
  if (einzig.length > 1) {
    const listen = einzig.map((x) => x.split(",").filter(Boolean)).sort((a, b) => b.length - a.length);
    const lang = listen[0];
    if (listen.every((l) => l.every((n, i) => lang[i] === n))) return lang;
  }
  return null;
}

/** Les FORMES des paramètres telles que le FICHIER les déclare, ou null.
 *
 *  POURQUOI CETTE SŒUR DE `namenAusDeklaration` EXISTE (15.10.2026). La maison
 *  expose presque toujours ses portes DEUX FOIS : le corps, qui nomme le
 *  contrat —
 *      async psaBestellungLoeschen(id, { grund = "", akteur = null } = {})
 *  — et l'enveloppe, qui ne fait que transmettre —
 *      async psaBestellungLoeschen(id, opts) { return kv.psaBestellung…(id, opts); }
 *  `namenAusDeklaration` ne retenait que la seconde : `parameterNamen` décline
 *  sur la première, donc une seule des deux entrait, et c'était celle qui ne
 *  dit RIEN. Le joueur cherchait alors un champ « opts » qu'aucun geste ne
 *  porte, déclinait, et retombait en `objet`. D'où « Grund ist Pflicht » sur
 *  un geste qui porte son motif.
 *
 *  LA RÈGLE N'EST PAS UNE DEVINETTE, ET C'EST POURQUOI JE LA POSE : les deux
 *  déclarations ont la MÊME ARITÉ, et l'une NOMME les champs là où l'autre les
 *  transmet en bloc. Celle qui nomme est le contrat ; l'autre est un relais.
 *  Quand les arités DIFFÈRENT, on ne tranche pas et on rend null — la même
 *  prudence que sa sœur, mot pour mot : deviner y serait pire que se replier. */
export function formenAusDeklaration(datei, methode) {
  if (!datei || !methode) return null;
  if (!QUELLEN.has(datei)) {
    try { QUELLEN.set(datei, readFileSync(new URL(`../../../../${datei}`, import.meta.url), "utf8")); }
    catch { QUELLEN.set(datei, null); }
  }
  const txt = QUELLEN.get(datei);
  if (!txt) return null;
  const m = methode.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stellen = new Set();
  for (const re of DEKLARATION_FORMEN(m)) { let t; while ((t = re.exec(txt))) stellen.add(t.index + t[0].length - 1); }
  const gefunden = [];
  for (const i of stellen) {
    const f = parameterFormen({ toString: () => txt.slice(i, i + 4000) });
    if (f) gefunden.push(f);
  }
  if (!gefunden.length) return null;
  const arite = new Set(gefunden.map((f) => f.length));
  if (arite.size !== 1) return null;
  // La plus PARLANTE : celle qui déstructure le plus de paramètres. À égalité,
  // elles disent la même chose et la première fait l'affaire.
  let beste = gefunden[0]; let score = -1;
  for (const f of gefunden) {
    const n = f.filter((x) => x.felder).length;
    if (n > score) { score = n; beste = f; }
  }
  return beste;
}

/** Le banc ajoute ses propres clefs au geste pour se mesurer lui-même :
 *  `basis` (la base REST d'un essai interdit) et `_zweitesOnglet`
 *  (kontrollen.mjs:784). `_outils/fakten-manque.mjs:73` les déclare techniques
 *  depuis longtemps ; l'appelant, lui, les passait à l'app, et une porte qui
 *  étale son paramètre les enregistrait — 57 enregistrements du monde rejoué,
 *  jusque dans le journal d'audit. On ne les retire QUE si la porte ne les
 *  déclare pas : `readWeek(tag, { basis })` a le droit d'avoir un `basis`. */
function ohneMessschluessel(eingabe, ctx) {
  const e = eingabe || {};
  const declares = new Set(namenAusDeklaration(ctx && ctx.tor && ctx.tor.datei,
    ctx && ctx.tor && ctx.tor.methode) || []);
  const weg = Object.keys(e).filter((k) => (k === "basis" || k.startsWith("_")) && !declares.has(k));
  if (!weg.length) return e;
  const sortie = { ...e };
  for (const k of weg) delete sortie[k];
  return sortie;
}

// ------------------------------------------------------------
//  CORRECTIF ⑥ · 15.10.2026 — LA PORTE À UN SEUL PARAMÈTRE, ET LE GESTE QUI
//  LE NOMME. (Trouvé en cherchant le bruit des avis sans destinataire.)
//
//  LE FAIT MESURÉ, dans mon propre monde rejoué : neuf avis de
//  `state:notifv2` n'ont AUCUN destinataire, et leur contenu dit pourquoi —
//  ils portent `{ "n": { an: "ma:m03", typ: "schicht_zuweisung", … } }`.
//  `notificationsRepository.sende(n)` déclare UN paramètre, nommé `n` ; le
//  geste écrit son eingabe `{ n: { … } }`, c'est-à-dire l'argument sous le
//  nom du paramètre. Mon repli `objet` passait l'ENVELOPPE au lieu de son
//  contenu : la porte rangeait le sac comme s'il était l'avis, et
//  `pruefeEmpfaenger` criait « ohne Empfänger » sur un avis que PERSONNE ne
//  recevrait. C'est l'objet fusionné du correctif ①, à l'arité 1 — que ①
//  laissait passer, puisqu'il exige deux noms pour agir.
//
//  LA RÈGLE, ÉTROITE EXPRÈS : un seul paramètre DÉCLARÉ POSITIONNEL (une
//  déstructuration rend `null` dans `parameterNamen` — le test de
//  l'identifiant, ligne 893 — donc une porte `f({ datei })` n'entre jamais
//  ici), et un eingabe dont la SEULE clef métier porte ce nom. Alors
//  l'argument est la valeur, pas le sac.
//
//  ET L'ARGUMENT NE REÇOIT NI SESSION NI VÉHICULE : `mitSitzung` sert au SAC
//  d'options, celui que le crochet de l'app garnit devant la saisie
//  (kraftstoff/hooks.js:184). Poser `akteur` dans un avis parce qu'il passe
//  par la même porte serait exactement la faute que ce correctif répare :
//  une clef du banc écrite dans le monde.
export function einzelArgument(fn, eingabe, ctx) {
  if (!eingabe || typeof eingabe !== "object" || Array.isArray(eingabe)) return null;
  const namen = (typeof fn === "function" ? parameterNamen(fn) : null)
    || namenAusDeklaration(ctx && ctx.tor && ctx.tor.datei, ctx && ctx.tor && ctx.tor.methode);
  if (!namen || namen.length !== 1) return null;
  const keys = Object.keys(eingabe);
  if (keys.length !== 1 || keys[0] !== namen[0]) return null;
  return { name: namen[0], wert: eingabe[namen[0]] };
}

// ------------------------------------------------------------
//  UN PARAMÈTRE DÉSTRUCTURÉ EST UN PARAMÈTRE, PAS UN MUR (15.10.2026)
// ------------------------------------------------------------
//  TROUVÉ EN CLASSANT LES BLOCKED, et c'est la cause la plus chère de la
//  journée. 163 gestes finissent en FAIL sur « un champ obligatoire manque »
//  — « Grund ist Pflicht » sur un geste QUI PORTE SON MOTIF.
//
//  LA CAUSE, lue à la source : `parameterNamen` rend `null` dès qu'UN SEUL
//  paramètre n'est pas un nom simple. Or la maison écrit couramment
//      async psaBestellungLoeschen(id, { grund = "", akteur = null } = {})
//      async loeschen(id, akteur, { rolle = null, schreibRechte = null, grund = "" } = {})
//      async ablehnungGrundKorrigieren(who, id, { neuerGrund, grund } = {})
//  `argumenteNachSignatur` déclinait donc, et TOUT retombait en `objet` : la
//  porte recevait l'eingabe ENTIÈRE comme PREMIER argument, lisait
//  `grund = undefined`, prenait son défaut `""` et répondait « Grund ist
//  Pflicht ». LE BANC ACCUSAIT L'APP DE RÉCLAMER UN MOTIF QUE LE GESTE AVAIT
//  ÉCRIT. C'est la même faute d'enveloppe que j'ai fermée quatre fois
//  aujourd'hui, et c'est la plus grosse des quatre.
//
//  CE QU'ON LIT MAINTENANT : la FORME de chaque paramètre. Un nom simple se
//  remplit comme avant ; un paramètre déstructuré se REMBALLE à partir des
//  champs que le geste porte et de ceux que la session donne — exactement ce
//  que l'écran fait quand il appelle `fn(id, { grund, akteur })` avec les
//  champs de son formulaire.
//
//  LES MÊMES DEUX PRUDENCES QU'AVANT, et une troisième :
//    · tous les paramètres doivent être remplissables, sinon on garde le
//      passage par objet ;
//    · la session l'emporte sur l'eingabe pour ses sept champs ;
//    · UN PARAMÈTRE DÉSTRUCTURÉ DONT LE GESTE NE PORTE AUCUN CHAMP ne se
//      fabrique pas : c'est le signe qu'on a mal lu la porte, et on décline.
//      Sans ce bord, une porte à un seul objet recevrait `{}` au lieu de son
//      eingabe, et la panne se déplacerait au lieu de se réparer.
export function parameterFormen(fn) {
  const txt = String(fn);
  const auf = txt.indexOf("(");
  if (auf < 0) return null;
  let tiefe = 0; let ende = -1;
  for (let i = auf; i < txt.length; i++) {
    const c = txt[i];
    if (c === "(") tiefe++;
    else if (c === ")") { tiefe--; if (!tiefe) { ende = i; break; } }
  }
  if (ende < 0) return null;
  const inner = txt.slice(auf + 1, ende).trim();
  if (!inner) return [];
  const teile = []; let t = 0; let kopf = 0;
  for (let i = 0; i <= inner.length; i++) {
    const c = inner[i];
    if (c === "{" || c === "[" || c === "(") t++;
    else if (c === "}" || c === "]" || c === ")") t--;
    if (i === inner.length || (c === "," && !t)) { teile.push(inner.slice(kopf, i)); kopf = i + 1; }
  }
  const formen = [];
  for (const brut of teile) {
    const roh = brut.trim();
    if (roh.startsWith("...")) return null;            // un reste ne se remplit pas
    if (roh.startsWith("[")) return null;              // un tableau déstructuré non plus
    if (roh.startsWith("{")) {
      const zu = roh.indexOf("}");
      if (zu < 0) return null;
      const felder = [];
      let u = 0; let k = 0; const dedans = roh.slice(1, zu);
      for (let i = 0; i <= dedans.length; i++) {
        const c = dedans[i];
        if (c === "{" || c === "[" || c === "(") u++;
        else if (c === "}" || c === "]" || c === ")") u--;
        if (i === dedans.length || (c === "," && !u)) { felder.push(dedans.slice(k, i)); k = i + 1; }
      }
      const namen = [];
      for (const f of felder) {
        const nom = f.split("=")[0].split(":")[0].trim();
        if (!nom) continue;
        if (!/^[A-Za-z_$][\w$]*$/.test(nom)) return null;
        namen.push(nom);
      }
      if (!namen.length) return null;
      formen.push({ felder: namen });
      continue;
    }
    const nom = roh.split("=")[0].trim();
    if (!/^[A-Za-z_$][\w$]*$/.test(nom)) return null;
    formen.push({ name: nom });
  }
  return formen;
}

export function argumenteNachSignatur(fn, eingabe, ctx) {
  // La fonction d'exécution d'abord ; si c'est une enveloppe, la déclaration.
  const namen = parameterNamen(fn)
    || namenAusDeklaration(ctx && ctx.tor && ctx.tor.datei, ctx && ctx.tor && ctx.tor.methode);
  // ① LES NOMS SIMPLES. S'ils se remplissent tous, c'est la réponse.
  //    S'ILS NE SE REMPLISSENT PAS, ON NE REND PLUS `null` TOUT DE SUITE :
  //    l'enveloppe exposée par la maison (`(id, opts)`) porte DEUX noms
  //    simples et déclinait ici, avant que la lecture du contrat ait sa
  //    chance. Mesuré : c'est ce `return null` qui envoyait les 163 gestes en
  //    `objet`, pas l'absence de lecture des formes.
  if (namen && namen.length >= 2) {
    const args = [];
    let ganz = true;
    for (const n of namen) {
      if (SITZUNGSFELD[n]) { args.push(SITZUNGSFELD[n](ctx)); continue; }
      if (Object.prototype.hasOwnProperty.call(eingabe, n)) { args.push(uhrWert(n, gabaritAufloesen(eingabe[n], ctx))); continue; }
      ganz = false; break;
    }
    if (ganz) return args;
  }
  // ② Les noms simples n'ont pas suffi : la signature porte peut-être un
  //    paramètre DÉSTRUCTURÉ, qui se remballe (en-tête de `parameterFormen`).
  const vonDatei = formenAusDeklaration(ctx && ctx.tor && ctx.tor.datei, ctx && ctx.tor && ctx.tor.methode);
  const ausFn = typeof fn === "function" ? parameterFormen(fn) : null;
  // Le FICHIER d'abord : c'est lui qui porte le contrat, la fonction qu'on
  // tient n'est souvent que l'enveloppe qui le transmet.
  const formen = (vonDatei && vonDatei.some((f) => f.felder)) ? vonDatei : ausFn;
  if (!formen || formen.length < 2 || !formen.some((f) => f.felder)) return null;
  const args = [];
  for (const form of formen) {
    if (form.name) {
      if (SITZUNGSFELD[form.name]) { args.push(SITZUNGSFELD[form.name](ctx)); continue; }
      if (Object.prototype.hasOwnProperty.call(eingabe, form.name)) {
        args.push(uhrWert(form.name, gabaritAufloesen(eingabe[form.name], ctx))); continue;
      }
      return null;
    }
    const obj = {}; let gefuellt = 0;
    for (const f of form.felder) {
      if (SITZUNGSFELD[f]) { obj[f] = SITZUNGSFELD[f](ctx); gefuellt++; continue; }
      if (Object.prototype.hasOwnProperty.call(eingabe, f)) {
        obj[f] = uhrWert(f, gabaritAufloesen(eingabe[f], ctx)); gefuellt++;
      }
    }
    // Le bord : un objet dont le geste ne remplit RIEN n'est pas un objet que
    // la porte attendait de nous. On décline et on laisse le passage par objet.
    if (!gefuellt) return null;
    args.push(obj);
  }
  return args;
}

// ------------------------------------------------------------
//  UN INSTANT SE PORTE EN TEXTE ET S'APPELLE EN DATE (15.10.2026)
// ------------------------------------------------------------
//  Trois cellules de contrôle mouraient sur `jetzt.toISOString is not a
//  function` — `rueckRepository.erinnern`, en mode `signature`, aux essais
//  GOOD ACTOR, AUDIT et STALE VERSION/CAS du 29.11. Ce n'est PAS la faute du
//  geste : un Drehbuch est du JSON, et le JSON ne porte pas de Date. Il écrit
//  donc `"jetzt": "2026-11-29T09:00:00.000Z"`, ce qu'il peut écrire de plus
//  juste. L'ÉCRAN, lui, passe `new Date()`. Le banc est le seul endroit où la
//  conversion peut vivre, et il ne la faisait pas : il tendait la chaîne à une
//  porte qui appelle `.toISOString()` dessus.
//
//  ÉTROIT PAR CONSTRUCTION, parce qu'une règle large casserait ailleurs : SEUL
//  un paramètre qui s'appelle `jetzt` ou `now` est converti, et SEULEMENT si sa
//  valeur est un horodatage ISO COMPLET (date + heure + fuseau). Un `datum:
//  "2026-11-29"` reste une chaîne, car c'est une chaîne que les portes de date
//  attendent — vérifié en jouant le lot et les jours.
const UHRFELD = new Set(["jetzt", "now"]);
const ISO_AUGENBLICK = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
function uhrWert(name, wert) {
  if (!UHRFELD.has(name) || typeof wert !== "string" || !ISO_AUGENBLICK.test(wert)) return wert;
  const d = new Date(wert);
  // Une date que le moteur refuse de lire n'est pas une date : on rend la
  // chaîne, et la porte dira elle-même ce qu'elle en pense.
  return Number.isNaN(d.getTime()) ? wert : d;
}

// ------------------------------------------------------------
//  Les adaptateurs
// ------------------------------------------------------------
async function schichtSetzen(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return maFehltMotif(eingabe, ctx, "Schicht setzen");
  const datum = datumDes(eingabe, ctx);
  const s = { datum, maId: ma.id, baustelle: eingabe.baustelle, von: eingabe.von, bis: eingabe.bis, funktion: eingabe.funktion };
  // Le Kasten du monde : wochenBauen (kalender.js) le bâtit pour UNE Schicht.
  const frisch = wochenBauen([s]);
  const tag = frisch.index[0];
  const neu = frisch.wochen.get(tag);
  const index = await planIndexLesen();
  const bName = baustelleName(s.baustelle);
  const d = (D(datum).getDay() + 6) % 7;
  // UNE SEMAINE NEUVE NAÎT COMME À L'ÉCRAN : `addWeek` (src/legacy/App.jsx:2561)
  // écrit l'index puis la semaine vide par `writeWeek` (persistAll, :2249-2253),
  // et seulement ensuite le Kasten passe par la porte du bouton. C'est le
  // « vorlauf » du geste, joué sous la même session.
  let vorlauf = null;
  let alt = null;
  if (!index.includes(tag)) {
    const leer = { tag, monday: neu.monday, blocks: [] };
    vorlauf = [
      { tor: "planungRepository.writeIndex", args: [[...index, tag]] },
      { tor: "planungRepository.writeWeek", args: [tag, leer] },
    ];
    alt = leer;
  } else alt = await wocheLesen(tag, true);
  const week = structuredClone(alt || { tag, monday: neu.monday, blocks: [] });
  // Le Kasten de ce chantier et de cet homme dans la semaine, s'il existe déjà.
  const bi = (week.blocks || []).findIndex((b) => b && (b.titles || []).includes(bName)
    && (b.pers || []).some((p) => (p.perDay || []).some((pd) => pd && pd.maId === ma.id)));
  if (bi < 0) week.blocks = [...(week.blocks || []), neu.blocks[0]];
  else {
    const b = week.blocks[bi];
    const sid = b.days[d] && b.days[d].sid;
    b.titles[d] = neu.blocks[0].titles[d];
    // La cellule garde son identité (`sid`) : l'écran modifie une cellule, il ne la recrée pas.
    b.days[d] = sid ? { ...neu.blocks[0].days[d], sid } : neu.blocks[0].days[d];
    b.pers[0].perDay[d] = neu.blocks[0].pers[0].perDay[d];
  }
  return { args: [tag, week], vorlauf, objekt: { woche: tag, baustelle: bName, maId: ma.id, datum, neueWoche: !!vorlauf } };
}

async function antwort(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return maFehltMotif(eingabe, ctx, "Bestätigung");
  const f = await einsatzFinden({ maId: ma.id, baustelle: eingabe.baustelle, datum: datumDes(eingabe, ctx), schicht: eingabe.schicht || null });
  if (f.monde) return f;
  const status = eingabe.antwort || eingabe.status;
  const arg = {
    tag: f.tag, name: f.e.name, schichtKey: sKey(f.e), status,
    snap: schnappschuss(f.e, f.week.monday), quelle: eingabe.quelle || "app",
    alleSchichten: f.alle.map(sKey), baustelle: f.e.baustelle,
  };
  if (eingabe.grund !== undefined) arg.grund = eingabe.grund;
  if (eingabe.stellvertretend) { arg.stellvertretend = true; arg.erfasstVon = ctx.akteur.name; }
  return { args: [arg], objekt: { woche: f.tag, schichtKey: arg.schichtKey, name: f.e.name } };
}

async function zuruecknehmen(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return maFehltMotif(eingabe, ctx, "Rücknahme");
  return { args: [wocheVon(datumDes(eingabe, ctx)), ma.name, eingabe.grund], objekt: { name: ma.name } };
}

async function durchfuehrung(eingabe, ctx) {
  const ma = maDes(eingabe, ctx);
  if (!ma) return maFehltMotif(eingabe, ctx, "Durchführung");
  const datum = datumDes(eingabe, ctx);
  const f = await einsatzFinden({ maId: ma.id, baustelle: eingabe.baustelle, datum, schicht: eingabe.schicht || null });
  if (f.monde) return f;
  return {
    args: [{
      tag: f.tag, name: f.e.name, maId: ma.id, schichtKey: sKey(f.e), status: eingabe.status || "durchgefuehrt",
      grundId: eingabe.grundId, notiz: eingabe.notiz, akteur: ctx.akteur.name, rolle: ctx.akteur.drole,
      baustelle: f.e.baustelle, schichtDatum: datum,
    }],
    objekt: { woche: f.tag, schichtKey: sKey(f.e), name: f.e.name },
  };
}

async function bueroEintrag(eingabe, ctx) {
  // 05.11.2026 — LA PHRASE « <id de la ligne Büro de m01 du 26.11, rendue par
  //  eintragen> » NOMME l'homme et le jour : on les y lit (les Rückweg de
  //  monatPruefen et pruefen la portent sans maId ni datum). Une phrase qui
  //  ne les nomme pas laisse la voie d'avant.
  // L'id déjà résolu (beschreibungenAufloesen a choisi la ligne dans la liste
  //  de la porte) désigne la ligne elle-même : on la prend telle quelle.
  if (eingabe && eingabe.id && !/^</.test(String(eingabe.id).trim())) {
    const direkt = (await bueroRepository.liste()).find((x) => x.id === eingabe.id);
    if (direkt) return { e: direkt, ma: maVon(direkt.maId) || { id: direkt.maId }, datum: direkt.datum };
  }
  const satz = typeof (eingabe && eingabe.id) === "string" && /^</.test(eingabe.id.trim()) ? eingabe.id : "";
  const ausSatz = satz.match(/\b(m\d{2})\b/i);
  const tagSatz = satz.match(/\bdu (\d{1,2})\.(\d{1,2})\b/);
  const ma = maDes(eingabe, ctx) || (ausSatz ? personVon(ausSatz[1].toLowerCase()) : null);
  if (!ma) return maFehltMotif(eingabe, ctx, "Büro");
  const datum = (eingabe && (eingabe.datum || eingabe.schichtDatum)) || (tagSatz
    ? `${String(ctx.tag).slice(0, 4)}-${tagSatz[2].padStart(2, "0")}-${tagSatz[1].padStart(2, "0")}` : datumDes(eingabe, ctx));
  const e = (await bueroRepository.liste()).find((x) => x.maId === ma.id && x.datum === datum
    && (!eingabe.von || x.von === eingabe.von));
  return e ? { e, ma, datum } : { monde: `aucune entrée Büro de ${ma.name} le ${datum}` };
}

/** Les deux portes d'avis : le geste porte son avis sous un nom précis, ou il
 *  ne porte pas d'avis du tout — et alors on le DIT au lieu de ranger son
 *  formulaire dans la boîte aux lettres. */
function avisTor(eingabe, feld, estAvis) {
  const v = eingabe && eingabe[feld];
  if (estAvis(v)) return { args: [v], objekt: { [feld]: Array.isArray(v) ? v.length : (v.id || null) } };
  const champs = Object.keys(eingabe || {}).filter((k) => k !== "basis" && k !== "_zweitesOnglet");
  return { unspielbar: `le geste nomme une porte d'avis mais ne porte pas d'avis sous « ${feld} » : il porte ${champs.length ? champs.map((c) => `« ${c} »`).join(", ") : "aucun champ"}. Le banc ne fabrique pas une cloche à partir du formulaire d'une autre porte.` };
}

/** 05.11.2026 — la décision (ou le candidat) qu'une phrase d'id désigne. */
async function entscheidungTor(eingabe, ctx, art) {
  const e = eingabe || {};
  const roh = (ctx.geste && ctx.geste.eingabe) || {};
  const liste = (art === "kandidat"
    ? await unterkunftEntscheidungRepository.kandidatenListe()
    : await unterkunftEntscheidungRepository.liste()) || [];
  let id = typeof e.id === "string" && !beschreibungVon(roh.id) && liste.some((x) => x && x.id === e.id) ? e.id : null;
  let aufgeloest = null;
  if (!id) {
    const satz = beschreibungVon(roh.id) || "";
    let k = liste.filter(Boolean);
    const wahl = satz.match(/wahl\s+(\w+)/i); if (wahl) k = k.filter((x) => String(x.wahl || "") === wahl[1]);
    const schritt = satz.match(/au schritt\s+(\w+)/i); const tot = (x) => (art === "kandidat" ? x.entfernt : x.zurueckgenommen);
    const lebend = k.filter((x) => !tot(x));
    const mitSchritt = schritt ? lebend.filter((x) => String(x.schritt || "") === schritt[1]) : lebend;
    // L'onglet resté ouvert (`_zweitesOnglet`) clique la carte qu'il a lue : la
    // dernière, telle que le passage l'a laissée, vivante ou non.
    // Pour un candidat, c'est celui que le passage vient de retirer (le
    // dernier `entferntAm`) ; une décision change de pas sans mourir.
    const zweites = !!(roh && roh._zweitesOnglet) && art === "kandidat";
    const zuletztEntfernt = k.filter((x) => x.entfernt).sort((a, b) => String(a.entferntAm || "").localeCompare(String(b.entferntAm || "")));
    const wahlListe = zweites && zuletztEntfernt.length ? zuletztEntfernt
      : (mitSchritt.length ? mitSchritt : (lebend.length ? lebend : k));
    const x = wahlListe[wahlListe.length - 1];
    if (!x) return { monde: `Unterkunft : aucune ${art === "kandidat" ? "candidature" : "décision"} ne répond à « ${satz.slice(0, 80)} » (${liste.length} en tout)` };
    id = x.id;
    aufgeloest = `${art === "kandidat" ? "le candidat" : "la décision"} ${tot(x) ? "(déjà retiré·e) " : ""}que la phrase désigne parmi ${liste.length}`;
  }
  const arg = {};
  for (const [kk, v] of Object.entries(e)) if (kk !== "basis" && !kk.startsWith("_")) arg[kk] = v;
  return { args: [{ ...arg, id, akteur: e.akteur || (ctx.akteur && ctx.akteur.name) || null }], objekt: { id }, ...(aufgeloest ? { aufgeloest } : {}) };
}

/** 05.11.2026 — le bail qu'une phrase nomme (« <id du contrat de vt2609-uk-03,
 *  posé par …anlegen> »), lu au registre des baux avec la carte des maisons ;
 *  un id déjà porté et connu passe tel quel. Rend le bail ou { monde }. */
async function vertragDerPhrase(phrase, schonId) {
  const vertraege = (await unterkunftVertragRepository.liste()) || [];
  const p = beschreibungVon(phrase);
  if (!p) {
    const v = vertraege.find((x) => x.id === (schonId || phrase));
    return v ? { id: v.id } : { monde: `Unterkunft : aucun bail « ${schonId || phrase} » au registre (${vertraege.length} en tout)` };
  }
  const karte = /vt2609-uk-\d/i.test(p) ? await hausKarte() : null;
  const satz = vertraege.length ? satzWaehlen(vertraege, p, "vertragId", karte) : null;
  return satz && satz.id ? { id: satz.id, aufgeloest: `le bail que la phrase désigne parmi les ${vertraege.length} du registre` }
    : { monde: `Unterkunft : aucun bail ne répond à « ${p.slice(0, 80)} » (${vertraege.length} au registre)` };
}

/** 05.11.2026 — les constructeurs qui résolvent eux-mêmes les phrases d'id
 *  de leur geste (voir `argumenteBauen`, la garde des phrases ouvertes). */
const SELBST_AUFLOESEND = new Set(["fuhrparkRepository.panneStatusSetzen", "unterkunftRepository.belegungWiederOeffnen",
  "kraftstoffRepository.ablehnen", "kraftstoffRepository.erinnern", "projekteRepository.nachtragStatus",
  "unterkunftZahlungRepository.planErzeugen", "unterkunftZahlungRepository.klaerung",
  "unterkunftEntscheidungRepository.schrittSetzen", "unterkunftEntscheidungRepository.rueckblickSetzen", "unterkunftEntscheidungRepository.kandidatEntfernen"]);
export const AUFRUFER = {
  // 07.11.2026 · dispoteam-modern (reprise 3, verdict A.rel-dispo) : deux portes du Dispo-Team dont la
  // dernière position est FACULTATIVE et ne vient d'aucun geste. Dites ici, jamais devinées.
  //  · gelesen(ich, ids, kollege) : `kollege` absent = le visa seul, sans marquer les réponses du fil vues.
  //  · uebernehmen(alt, neu, ich) : `ich` absent = le compte de la session (sitzungsIch, nachrichtenRepository.js).
  "dispoNachrichtenRepository.gelesen": async (e) => ({
    args: [e && e.ich, (e && e.ids) || [], (e && e.kollege) || null],
    objekt: { ids: (e && e.ids) || [] }, aufgeloest: "visa de lecture : ich et ids du geste, kollege facultatif (null)" }),
  "dispoNachrichtenRepository.uebernehmen": async (e) => ({
    args: [(e && e.alt) || [], (e && e.neu) || [], (e && e.ich) || null],
    objekt: { neu: ((e && e.neu) || []).map((m) => m && m.id) }, aufgeloest: "la liste du Showroom : alt et neu du geste, ich = la session (null)" }),
  // 05.11.2026 · la case de la Rechte-Matrix (banc/rechte.mjs) : l'eingabe porte tout.
  "rechte.schreibrechtSetzen": async (eingabe) => ({
    args: [{ bereich: eingabe && eingabe.bereich, rolle: eingabe && eingabe.rolle, an: !!(eingabe && eingabe.an) }],
    objekt: { bereich: eingabe && eingabe.bereich, rolle: eingabe && eingabe.rolle }, aufgeloest: "la case de la matrice" }),
  "planungRepository.writeWeekZusammengefuehrt": schichtSetzen,
  "planungRepository.writeWeek": schichtSetzen,
  // ------------------------------------------------------------
  //  LE CHECK-IN « ICH BIN VOR ORT » : SA CLEF (14.10.2026)
  // ------------------------------------------------------------
  //  Demandé par le POSEUR sur un constat de M4, et VÉRIFIÉ avant d'être cru :
  //  le constat disait « le banc ne lui donne JAMAIS sa clef ». Exécuté, le
  //  repli par objet transmet `zuweisungRef` verbatim QUAND le geste le porte.
  //  Le compte exact au Drehbuch : sur 87 gestes, SIX le portent (les
  //  `#kontrolle`) et QUATRE-VINGT-UN ne le portent pas. Le constat est juste
  //  sur le fond, faux sur le mot, et c'est « pour 81 gestes sur 87 ».
  //
  //  CE QUE ÇA FABRIQUE. La porte ne déstructure que ses quatre champs
  //  (`antraege/repository.js:1427`) : les champs d'écran tombent par terre,
  //  `zuweisungRef` vaut undefined, et la garde `if (zuweisungRef &&
  //  schonEingecheckt(...))` (`:1443`) reste INERTE. Deux appels posent deux
  //  pointages. LA GARDE DE L'APP EST SAINE — elle n'a jamais été interrogée.
  //  Mesuré par M4 : avec la clef, deux appels rendent 1 pointage et 1
  //  proposition de note ; sans, 2 et 2.
  //
  //  LA CLEF SE FRAPPE COMME L'ÉCRAN LA FRAPPE, et pas autrement :
  //  `${week.tag}:${e.block}:${e.tag}:${me.id}` (MaSonstigeAntraege.jsx:38),
  //  ce qui est exactement la forme que les six gestes `#kontrolle` écrivent à
  //  la main (« 23.11-29.11.26:0:3:m01 »). Aucun format inventé, et
  //  `schichtStartIso` est la fonction de la maison, pas une copie.
  //
  //  ET CE QUI SE DIT AVEC LE CHIFFRE : les 157 contrôles qui tomberont sont
  //  une CORRECTION D'INSTRUMENT. L'app n'aura pas changé d'une ligne. Même
  //  lecture que CLOSED MONTH 234 → 19.
  "sonstigeAntraegeRepository.checkinBuchen": async (eingabe, ctx) => {
    // Un geste qui PORTE sa clef garde LA SIENNE : le banc ne corrige pas un
    // geste qui s'est exprimé, il complète celui qui s'est tu.
    if (eingabe && eingabe.zuweisungRef) {
      return { args: [{ zuweisungRef: eingabe.zuweisungRef,
        mitarbeiterId: eingabe.mitarbeiterId || (maDes(eingabe, ctx) || {}).id || null,
        startIso: eingabe.startIso || null, baustelle: eingabe.baustelle || null }],
      objekt: { zuweisungRef: eingabe.zuweisungRef }, aufgeloest: "le geste porte sa clef" };
    }
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Check-in");
    const f = await einsatzFinden({ maId: ma.id, baustelle: eingabe.baustelle,
      datum: datumDes(eingabe, ctx), schicht: eingabe.schicht || null });
    if (f.monde) return f;
    const ref = `${f.week.tag}:${f.e.block}:${f.e.tag}:${f.ma.id}`;
    return { args: [{ zuweisungRef: ref, mitarbeiterId: f.ma.id,
      startIso: schichtStartIso(dayDate(f.week.monday, f.e.tag), f.e.von),
      baustelle: f.e.baustelle }],
    objekt: { zuweisungRef: ref, name: f.e.name },
    aufgeloest: `clef bâtie du monde comme l'écran la frappe (${ref})` };
  },
  // ------------------------------------------------------------
  //  LA FAMILLE DE L'ABLAGE : ONZE PORTES, UNE SEULE RÈGLE (14.10.2026)
  // ------------------------------------------------------------
  //  Première famille des 47 portes exposées du relevé M7, prise dans l'ordre
  //  fixé par le POSEUR : la plus couvrante d'abord. Mesuré sur mes preuves,
  //  `src/lib/dokument/ablage.js` porte 85 lignes sur 11 portes — la plus
  //  grande, et M7 la décrit « même forme partout ».
  //
  //  VÉRIFIÉ EN EXÉCUTANT, pas sur la foi du relevé : les onze signatures sont
  //  `(id, { … } = {})`. `parameterNamen` décline sur le paramètre déstructuré,
  //  donc le joueur passait UN SEUL OBJET FUSIONNÉ : le premier argument
  //  devenait l'objet entier, et la porte cherchait une fiche « [object
  //  Object] ». Le témoin ⓪ de `banc-spielen` garde cette cause : le jour où
  //  la maison rend ces signatures lisibles, il rougit pour le dire.
  //
  //  UNE FABRIQUE, PAS ONZE ENTRÉES. La règle commune — l'identifiant du
  //  document est en première position — vit à UN seul endroit ; chaque porte
  //  ne déclare que les champs de SON objet d'options, ceux que sa propre
  //  signature nomme. Rien d'autre n'entre : `basis` est l'essai interdit par
  //  la base, pas une donnée de la porte, et le repli le lui passait.
  "dokumentAblage.akzeptieren": ablageTor(["von", "beweise", "grund"]),
  "dokumentAblage.archivieren": ablageTor(["grund", "von"]),
  "dokumentAblage.freigeben": ablageTor(["von", "grund", "gabarit", "einsaetze", "empfaenger", "profile"]),
  "dokumentAblage.geoeffnet": ablageTor(["von", "maId"]),
  "dokumentAblage.geteilt": ablageTor(["von"]),
  "dokumentAblage.heruntergeladen": ablageTor(["von"]),
  "dokumentAblage.korrekturAnfordern": ablageTor(["von", "art", "zellen", "grund", "gabarit", "imAuftragVon"]),
  "dokumentAblage.rueckgabe": ablageTor(["datei", "woche", "version", "von"]),
  "dokumentAblage.versionAnlegen": ablageTor(["felder", "tabellen", "zuErgaenzen", "grund", "von"]),
  "dokumentAblage.zuordnen": ablageTor(["baustelle", "zeitraum", "sids", "kunde", "modell", "revision", "von", "grund"]),
  // `speichern(dokument, { von })` : la MÊME place, une autre nature — le
  // premier argument est la FICHE entière, pas un identifiant.
  "dokumentAblage.speichern": ablageTor(["von"], { fiche: true }),
  // 05.11.2026 — le gabarit en deuxième position, comme l'écran le tend (voir ablageGabaritTor).
  "dokumentAblage.korrigieren": ablageGabaritTor(["aenderungen", "von", "grund"]),
  "dokumentAblage.anManagerZurueck": ablageGabaritTor(["von"]),
  "dokumentAblage.exportieren": ablageGabaritTor(["von"]),
  "dokumentAblage.versenden": ablageGabaritTor(["empfaenger", "von", "sammelverantwortlicher", "einsaetze", "profile"]),
  "dokumentAblage.unterschreiben": ablageGabaritTor(["zone", "bild", "person", "kundenName", "ereignisId", "zeit", "angaben", "revision", "kundenModus"], { einsaetze: true }),
  // ------------------------------------------------------------
  //  LA FAMILLE DU REGISTRE DE DOCUMENTS : NEUF PORTES (14.10.2026)
  // ------------------------------------------------------------
  //  Famille 2/14 du relevé M7, 54 lignes de preuve sur 9 portes, toutes de la
  //  forme `(premier, { von, jetzt, grund } = {})` — vérifié en exécutant
  //  `parameterNamen`, qui décline sur les neuf.
  //
  //  CE QUI REND CETTE FAMILLE PLUS SÛRE QUE LES AUTRES, et c'est mesuré :
  //  CHAQUE geste nomme son premier argument SOUS LE NOM MÊME DU PARAMÈTRE de
  //  la porte (`fiche`, `fichen`, `wurzel`, `id`, `eingabe`, `liste`). Rien à
  //  deviner, rien à chercher dans le monde : la fabrique lit le champ que la
  //  signature nomme, et c'est tout. Quand le geste se tait, le geste est
  //  INJOUABLE et le motif NOMME le champ qui manque — on n'invente pas une
  //  fiche de registre, et son auteur doit savoir laquelle écrire.
  "dokumentregisterRepository.ablegen": registerTor("fiche", ["von", "jetzt", "grund"]),
  "dokumentregisterRepository.ablegenViele": registerTor("fichen", ["von", "jetzt"]),
  "dokumentregisterRepository.ficheZuruecknehmen": registerTor("wurzel", ["von", "jetzt", "grund"]),
  "dokumentregisterZeigerRepository.zeigerSetzen": registerTor("eingabe", ["von", "jetzt", "grund"]),
  "dokumentregisterZeigerRepository.zeigerSetzenViele": registerTor("liste", ["von", "jetzt"]),
  "dokumentregisterZeigerRepository.zeigerSchliessen": registerTor("id", ["von", "jetzt", "grund"]),
  "dokumentregisterZeigerRepository.zeigerWiederOeffnen": registerTor("id", ["von", "jetzt", "grund"]),
  "dokumentregisterZeigerRepository.vorschlagBestaetigen": registerTor("id", ["von", "jetzt"]),
  "dokumentregisterZeigerRepository.vorschlagVerwerfen": registerTor("id", ["von", "jetzt", "grund"]),
  // ------------------------------------------------------------
  //  LE COVOITURAGE : UN MODULE, TROIS FAMILLES (14.10.2026)
  // ------------------------------------------------------------
  //  Famille 3/14 du relevé M7, et c'est elle qui met ma propre règle à
  //  l'épreuve : « une famille se déclare par sa RÈGLE, jamais par son
  //  module ». Sept portes exposées, TROIS formes, lues à la signature :
  //    A · `({ … données }, akteur)`            — les données, puis l'acteur
  //    B · `(id, { … } = {}, grund, akteur)`    — QUATRE positions
  //    C · `({ … }, akteur, { still } = {})`    — trois, deux déstructurées
  //  Les forcer en une seule famille parce qu'elles partagent un fichier,
  //  ce serait refaire la faute que je viens de corriger sur l'ordre des
  //  familles : le module n'est pas la règle.
  //
  //  LES IDENTIFIANTS DÉCRITS EN PROSE sont déjà résolus en amont par
  //  `beschreibungenAufloesen` : ces adaptateurs reçoivent un identifiant
  //  réel, ou le geste est injouable avant eux. Rien à refaire ici.
  "fgVorschlagRepository.speichern": datenTor(["datum", "baustelle", "vorschlaege"], { sache: "Covoiturage" }),
  "fahrgemeinschaftenRepository.stornoKaskade": datenTor(["datum", "baustelle", "eintraege"], { sache: "Covoiturage" }),
  "fahrgemeinschaftenRepository.aktualitaetPruefen":
    datenTor(["datum", "eintraege", "fahrzeuge", "sperreFn", "fuehrerscheine"], { enveloppe: "daten", sache: "Covoiturage" }),
  "fahrgemeinschaftenRepository.empfangZurueckziehen": idPersonTor(["maId", "name"]),
  "fahrgemeinschaftenRepository.mitfahrtAbsagen": idPersonTor(["maId", "name"]),
  "fahrgemeinschaftenRepository.fahrerWechseln": idPersonTor(["fahrerId", "fahrerName", "fuehrerscheine"]),
  "fgProblemRepository.melden": async (eingabe, ctx) => {
    const e = eingabe || {};
    if (!e.text) return { unspielbar: "Covoiturage : le geste ne nomme aucun texte de signalement" };
    return { args: [{ fgId: e.fgId ?? null, typ: e.typ || "sonstiges", text: e.text },
      e.akteur || (ctx.akteur && ctx.akteur.name) || null,
      { still: e.still === true }],
    objekt: { fgId: e.fgId ?? null } };
  },
  // ------------------------------------------------------------
  //  LE LOGEMENT : UN MODULE, DEUX RÈGLES (14.10.2026)
  // ------------------------------------------------------------
  //  Famille 4/14 du relevé M7, classée PAR MESURE : 3 portes, 20 lignes de
  //  preuve en `modus: "objet"` (l'instrument de K8, `objet-exposition.mjs`,
  //  croisé au relevé par FICHIER). Deux règles, lues à la signature :
  //    D · `(id, { … }, akteur)`   — belegen, zahlungErfassen
  //    A · `({ … }, akteur)`       — tagSetzen, la forme de la maison
  //
  //  CE QUE CETTE FAMILLE M'A APPRIS, ET QUI VAUT POUR LES DIX QUI SUIVENT :
  //  le Drehbuch écrit CHAQUE porte sous DEUX formes selon le corpus — le
  //  contrôle porte les arguments de la porte (`id`, `belegung: {…}`), la
  //  recette d'écran décrit l'acte en mots de métier (`unterkunft` par son
  //  NOM, `mitarbeiter: "M05"`). Un adaptateur qui ne sert qu'une forme
  //  laisse l'autre au repli « objet fusionné », c'est-à-dire au mensonge.
  //
  //  CINQ GESTES DEVIENNENT INJOUABLES, ET C'EST LA MESURE QUI S'AMÉLIORE,
  //  PAS L'APP : trois recettes d'écran de `belegen` et deux de
  //  `zahlungErfassen` ne nomment ni le début du séjour ni le montant. Elles
  //  tombaient en « refus » (la porte jetait « Beginn (von) ist Pflicht. »)
  //  contre un « ok » attendu : un FAIL que le banc fabriquait lui-même.
  //  Désormais elles sont NICHT_SPIELBAR, le motif nomme le champ, et leur
  //  auteur sait quoi écrire.
  "unterkunftRepository.belegen": hausTor({ sache: "Unterkunft",
    huelle: "belegung", champs: ["maId", "name", "von", "bis", "bett", "clientRequestId"],
    pflicht: ["von"], person: true, mitRuf: true }),
  "unterkunftRepository.zahlungErfassen": hausTor({ sache: "Unterkunft",
    huelle: "zahlung", champs: ["monat", "betrag", "bezahltAm", "notiz", "clientRequestId"],
    pflicht: ["monat", "betrag"], mitRuf: true }),
  //  `tagSetzen` prend l'objet en PREMIER : c'est la règle A. `datum` est le
  //  seul champ que la porte exige (repository.js:429) ; le logement peut être
  //  `null`, et c'est alors le RETRAIT du jour.
  //  MAIS LA RÈGLE A NE SUFFIT PAS ICI, et c'est la porte où l'erreur coûtait
  //  le plus cher : `tagSetzen` retire la journée de TOUTES les maisons SAUF
  //  celle de `unterkunftId` (repository.js:443). Les six gestes nomment la
  //  maison par la clef du cahier, qui ne désigne rien au monde : la porte
  //  sortait l'homme de partout, VERS RIEN, et sans lever — ni rouge, ni vert
  //  qui vaille. La maison se résout donc avant, et `null` reste `null`.
  "unterkunftRepository.tagSetzen": async (eingabe, ctx) => {
    const e = eingabe || {};
    if (!e.datum) return { unspielbar: "Unterkunft : le geste ne nomme pas « datum », que la porte exige" };
    let ziel = null; let aufgeloest = null;
    if (e.unterkunftId != null && String(e.unterkunftId).trim()) {
      const h = await hausDes({ unterkunftId: e.unterkunftId }, "Unterkunft");
      if (h.monde || h.unspielbar) return h;
      ziel = h.u.id; aufgeloest = h.aufgeloest;
    }
    // `maId: null` avec un nom est ce que la porte ATTEND : elle apparie par
    // `gleicherName` (repository.js:430). Le banc ne remplit pas l'identifiant
    // que le geste a laissé vide.
    const ma = e.maId ? personVon(e.maId) : null;
    return { args: [{ maId: ma ? ma.id : (e.maId ?? null), name: e.name ?? (ma ? ma.name : ""),
      datum: e.datum, unterkunftId: ziel }, e.akteur || (ctx.akteur && ctx.akteur.name) || null],
    objekt: { unterkunftId: ziel }, aufgeloest };
  },
  // Famille 5/14 du relevé M7 — une porte, 18 lignes. Voir la note au-dessus
  //  des fabriques : la porte ne lève jamais, donc un repli muet s'y lisait
  //  « ok ». Trois formes, dont un sondage de droit qui est muet par dessein.
  "lohnExportRepository.hinterlegen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const bei = { akteur: e.akteur || (ctx.akteur && ctx.akteur.name) || "",
      drole: e.drole || (ctx.akteur && ctx.akteur.drole) || "" };
    if (e.eintrag && typeof e.eintrag === "object")
      return { args: [e.eintrag, bei], objekt: { monat: e.eintrag.monat || null, typ: e.eintrag.typ || null } };
    const a = exportArtDes(e);
    if (a.mehrere)
      return { unspielbar: `Lohn-Export : le geste nomme ${a.mehrere.length} formats à la fois (${a.mehrere.join(", ")}) ; un geste, un bouton — au banc comme à l'écran` };
    // Le geste MUET ne vient jamais jusqu'ici : `argumenteBauen` le reconnaît
    // comme un sondage avant de consulter cette table. Ce qui reste est un
    // geste qui nomme quelque chose, mais pas ce qu'il faut.
    if (a.aucun)
      return { unspielbar: `Lohn-Export : le geste ne nomme aucun format (${LOHN_EXPORT_ARTEN.join(", ")}) ; sans « typ » la porte ne dépose rien et se tait, sans lever` };
    const modul = exportModulDes(e);
    const eintrag = lohnExportEintrag(a.art, { modul, monat: e.monat || e.zeitraum || "",
      mitarbeiter: e.mitarbeiter || "", datei: e.datei || "" }, null);
    return { args: [eintrag, bei], objekt: { monat: eintrag.monat, typ: eintrag.typ },
      aufgeloest: `pièce bâtie par la fabrique de l'app (lohnExportEintrag), comme l'écran la frappe : ${a.art} · ${modul || "sans module"} · ${eintrag.monat || "sans mois"}` };
  },
  // ------------------------------------------------------------
  //  LES FICHIERS D'UN CHANTIER (famille 6/14, 14.10.2026)
  // ------------------------------------------------------------
  //  2 portes, 18 lignes. MÊME RÈGLE QUE LE REGISTRE DE DOCUMENTS — le
  //  premier argument sous son propre nom, puis un objet d'options que la
  //  signature nomme — donc même fabrique, et c'est la preuve que la règle,
  //  et non le module, fait la famille : ces deux portes-là vivent à trois
  //  modules de distance de `registerRepository`.
  //
  //  `wer` ET `drole` VIENNENT DE LA SESSION quand le geste se tait, et ce
  //  n'est pas un ornement : `darfDateien(drole)` est le SEUL verrou de
  //  `baustelleArchivieren`, que la maison a mise HORS GARDE volontairement
  //  (dateien/repository.js:662, la cascade de fermeture d'un chantier).
  //  Le banc qui passait `drole: ""` ne pouvait éprouver aucun droit sur
  //  elle ; il le passe désormais, et ce que la porte en fait la regarde.
  "dateienRepository.baustelleArchivieren": registerTor("stuecke", ["wer", "grund", "drole", "am"],
    { sache: "Dateien", sitzung: { wer: "name", drole: "drole" } }),
  "dateienRepository.statusEntfernen": registerTor("dateiIds", ["wer", "grund", "drole"],
    { sache: "Dateien", sitzung: { wer: "name", drole: "drole" } }),
  // ------------------------------------------------------------
  //  LA CONDUITE DES CHANTIERS (famille 7/14, 14.10.2026)
  // ------------------------------------------------------------
  //  2 portes, 10 lignes, et DEUX règles déjà outillées — aucune fabrique
  //  neuve, la deuxième famille de suite dans ce cas :
  //    A · `({ alt, neu }, akteur)`               — adresseGeaendert (:299)
  //    D' · `(fall, { … }, akteur)`               — antworten (:149), la règle
  //        du registre avec une TROISIÈME position pour l'acteur.
  //  `wer` suit le partage de la maison : qui répond vient de la session
  //  quand le geste se tait ; `am` et `bereich` restent au geste, parce que
  //  l'un date la réponse et l'autre dit à QUI elle s'adresse — le banc n'a
  //  rien à dire sur ni l'un ni l'autre.
  "distanzRepository.adresseGeaendert": datenTor(["alt", "neu"], { sache: "Einsatzsteuerung" }),
  "faelleRepository.antworten": registerTor("fall", ["bereich", "wer", "text", "am"],
    { sache: "Einsatzsteuerung", sitzung: { wer: "name" }, akteur: true }),
  // ------------------------------------------------------------
  //  LES HUIT DERNIÈRES FAMILLES DU RELEVÉ M7 (8 à 14/14, 14.10.2026)
  // ------------------------------------------------------------
  //  11 portes, 64 lignes, et PAS UNE RÈGLE NEUVE à deux exceptions près
  //  (`konsolidieren` et `varianteAnnehmen`, seules de leur espèce). Les
  //  cinq règles trouvées aux familles 1 à 7 couvrent tout le reste. Ce que
  //  j'ai dû ajouter n'est pas une règle mais une VARIANTE D'ÉCRITURE du
  //  Drehbuch : il emballe parfois l'objet d'options déjà tout fait
  //  (`optionen`, `felder`) — d'où `huelle`.
  //
  //  ET UNE PRUDENCE QUI VAUT POUR TOUTES : `jetzt` ne se fabrique JAMAIS.
  //  Sans lui la porte garde son défaut, qui lit l'horloge que le joueur a
  //  posée à l'heure du geste. Lui inventer un horodatage, ce serait le banc
  //  qui daterait l'acte à la place de la maison. (Posé à la famille 2, tenu
  //  ici pour `katalogBeobachten`, `dokumentRegelSetzen` et `konsolidieren`.)

  //  8/14 · LES AKTEN (18 lignes) — et `konsolidieren` est la seule porte du
  //  relevé à prendre DEUX objets déstructurés et AUCUN nom simple.
  "aktenRepository.setzen": registerTor("register", ["drole", "schreibRechte", "akteur", "grund"],
    { sache: "Akten", sitzung: { drole: "drole", akteur: "name" }, huelle: "optionen" }),
  "aktenRepository.konsolidieren": async (eingabe, ctx) => {
    const e = eingabe || {};
    if (!e.gruppe) return { unspielbar: "Akten : le geste ne nomme aucune « gruppe », que la porte exige en première position" };
    const o = (e.optionen && typeof e.optionen === "object") ? e.optionen : {};
    const daten = { gruppe: e.gruppe };
    for (const k of ["kunde", "jahr", "jetzt"]) if (e[k] !== undefined) daten[k] = e[k];
    return { args: [daten, { drole: o.drole || (ctx.akteur && ctx.akteur.drole) || null,
      // 05.11.2026 : absent = les droits VIVANTS (la porte lit la surcharge quand
      // `schreibRechte === undefined`, projekte/repository.js:255) ; `null` la masquait.
      ...(o.schreibRechte !== undefined ? { schreibRechte: o.schreibRechte } : {}),
      akteur: o.akteur || e.akteur || (ctx.akteur && ctx.akteur.name) || null,
      grund: o.grund ?? e.grund ?? "" }],
    objekt: { kunde: e.kunde || null } };
  },

  //  9/14 · LES RÉPONSES DE SEMAINE (8 lignes).
  //  16.11.2026 · remède 3 pas 2 — le nom du retour peut être un gabarit
  //  « {{ma:m09.name}} » : B12 retire les noms du dépôt, le monde les garde
  //  (namen-rollen.mjs), et la validation apparie le retour aux cellules PAR
  //  LE NOM (gleicherName). Le gabarit se résout au monde ; sans gabarit,
  //  l'entrée passe telle quelle (gabaritAufloesen rend la chaîne intacte).
  "rueckRepository.erfassen": (e, ctx) => registerTor("rueck", ["week", "istEinsatzleiter"],
    { sache: "Bestätigungen", sitzung: {}, huelle: "optionen" })(
    e && e.rueck && typeof e.rueck === "object" ? { ...e, rueck: gabaritAufloesen(e.rueck, ctx) } : e, ctx),

  //  16.11.2026 · train 43, remède 3 (OUI M4 75yd) — LES DÉCISIONS SUR UN RETOUR
  //  REÇOIVENT LA SEMAINE DU MAGASIN, comme à l'écran (bestaetigung/befehle.js:338,
  //  :375 : la semaine affichée, avec ses blocs). Sans adaptateur, la porte
  //  recevait l'entrée du geste, `week = { tag, monday }` SANS `blocks` :
  //  weekEinsaetze(week) était vide, aucune Schicht n'était couverte et la garde
  //  rückwirkend ne parlait jamais. Le reste de l'appel ne change pas : même
  //  chemin que sans adaptateur (signature, sinon objet avec la session).
  //  `verwerfen` ne prend pas de semaine (UnbestaetigtBoard.jsx:498).
  "rueckRepository.validieren": (e, ctx) => rueckMitWoche(e, ctx),
  "rueckRepository.zuruecknehmen": (e, ctx) => rueckMitWoche(e, ctx),

  //  10/14 · LE DATENCENTER (8 lignes) — l'acteur et le rôle sont DANS l'objet
  //  d'options, pas en position : c'est la porte qui le veut ainsi (:315).
  "datencenterRepository.unterlageAnfordern": registerTor("dok", ["akteur", "drole", "notiz"],
    { sache: "Datencenter", sitzung: { akteur: "name", drole: "drole" } }),

  //  11/14 · LA RÈGLE DE BLOCAGE DES NACHWEISE (8 lignes).
  "verwaltung.dokumentRegelSetzen": registerTor("regel", ["drole", "stammdaten", "schreiben", "jetzt"],
    { sache: "Stammdaten", sitzung: { drole: "drole" } }),

  //  12/14 · LE BARÈME (6 lignes) et LA CLARIFICATION (7) — règle A.
  //  `frage` est exigée : une question sans texte n'est pas une question.
  "baremRepository.wechseln": datenTor(["nach", "wer", "abIso", "clientRequestId"],
    { sache: "Barème", pflicht: ["nach"] }),
  "klaerungRepository.fragen": datenTor(["ref", "baustelle", "frage", "dateien"],
    { sache: "Klärung", pflicht: ["frage"] }),

  //  13/14 · LA DATENSICHERUNG (5) et LE CATALOGUE (5) — règle du registre.
  // 05.11.2026 : la porte exige le RÔLE de la session (`nurMaster(rolle)`, lib/backup.js:1654) ;
  // le banc ne le passait pas et refusait le Master lui-même.
  "backup.backupWiederherstellen": registerTor("obj", ["schnappschuss", "wer", "rolle"],
    { sache: "Datensicherung", sitzung: { wer: "name", rolle: "drole" }, huelle: "optionen" }),
  "dokumentkatalogRepository.katalogBeobachten": registerTor("katalog", ["von", "jetzt"],
    { sache: "Katalog", sitzung: { von: "name" } }),

  //  14/14 · LES PROJETS (5 lignes sur 3 portes) — et `varianteAnnehmen` est
  //  la porte la plus chargée du relevé : CINQ positions, DEUX déstructurées.
  "projekteRepository.nachtragErfassen": datenTor(["projektId", "ref", "typ", "betreff",
    "menge", "einheit", "betrag", "begruendung", "dateien"],
  { sache: "Nachträge", pflicht: ["projektId", "betreff"] }),
  // 09.11.2026 (A tlca) : `nachtragStatus(id, status, akteur, notiz, { istGf })` est POSITIONNELLE ; jouée en
  // « objet », elle recevait l'eingabe en `id` et `status` vide → « Unbekannter Status » (10 FAIL de la course).
  "projekteRepository.nachtragStatus": async (eingabe, ctx) => {
    const e = eingabe || {};
    if (e.id == null || e.id === "") return { unspielbar: "Nachträge : le geste ne nomme aucun « id », que la porte exige en première position" };
    if (!e.status) return { unspielbar: "Nachträge : le geste ne nomme aucun « status », que la porte exige en deuxième position" };
    const optionen = e.optionen && typeof e.optionen === "object" ? e.optionen : {};
    // La phrase (« <id du Nachtrag N-001 du projet …> ») se résout dans la liste des NACHTRÄGE
    // (projekteRepository.nachtraege), pas dans celle des projets que la porte tient par défaut.
    let id = e.id; let aufgeloest = "le geste nomme son Nachtrag et son statut";
    // la phrase BRUTE du geste : le résolveur général l'a déjà remplacée par l'id d'un PROJET (sa liste par défaut)
    const satz = beschreibungVon(((ctx && ctx.geste && ctx.geste.eingabe) || {}).id) || beschreibungVon(e.id);
    if (satz) {
      const { projekteRepository } = await import("../../../../src/modules/projekte/repository.js");
      const alle = [].concat(await projekteRepository.nachtraege() || []).filter((n) => n && n.id);
      const nr = (satz.match(/\bN-\d+\b/) || [])[0] || null;
      const projekte = [].concat(await projekteRepository.liste() || []).filter((p) => p && p.id && p.name);
      const projekt = projekte.filter((p) => satz.includes(String(p.name))).sort((x, y) => String(y.name).length - String(x.name).length)[0] || null;
      const treffer = alle.filter((n) => (!nr || n.nr === nr) && (!projekt || n.projektId === projekt.id));
      if (!treffer.length) return { monde: `Nachträge : aucun Nachtrag ${nr || ""} au monde (${alle.length} au registre) pour « ${satz} »` };
      id = treffer[treffer.length - 1].id;
      aufgeloest = `« ${satz} » → le dernier Nachtrag ${nr || ""}${projekt ? " du projet « " + projekt.name + " »" : ""} (${id})`;
    }
    return { args: [id, e.status, e.akteur || (ctx.akteur && ctx.akteur.name) || null, e.notiz || "", optionen],
      objekt: { id: typeof id === "string" ? id : undefined, status: e.status }, aufgeloest };
  },
  "projekteRepository.varianteSpeichern": registerTor("projektId",
    ["option", "grund", "ergebnis", "anfrage"],
    { sache: "Projekte", sitzung: {}, akteur: true, huelle: "felder" }),
  "projekteRepository.varianteAnnehmen": async (eingabe, ctx) => {
    const e = eingabe || {};
    if (!e.projektId) return { unspielbar: "Projekte : le geste ne nomme aucun « projektId », que la porte exige en première position" };
    if (!e.varianteId) return { unspielbar: "Projekte : le geste ne nomme aucun « varianteId », que la porte exige en seconde position" };
    const f = (e.felder && typeof e.felder === "object") ? e.felder : e;
    const o = (e.optionen && typeof e.optionen === "object") ? e.optionen : {};
    return { args: [e.projektId, e.varianteId,
      { bedingungen: f.bedingungen, grund: f.grund },
      e.akteur || (ctx.akteur && ctx.akteur.name) || null,
      { drole: o.drole || e.drole || (ctx.akteur && ctx.akteur.drole) || null,
        schreibRechte: o.schreibRechte }],
    objekt: { projektId: e.projektId, varianteId: e.varianteId } };
  },
  //  LE SIGNALEMENT D'UN LOGEMENT — la 51ᵉ porte du relevé M7, et la seule
  //  que la MESURE ne voyait pas : elle est absente du Gate Sweep, et le
  //  Drehbuch l'appelle `unterkunft.problemMelden` là où le code l'exporte
  //  `unterkunftProblemMelden` (constaté par K4 dans `kontrollen.mjs`). Elle
  //  est pourtant JOUÉE, huit fois. Le repli lui passait un objet fusionné où
  //  `unterkunftId` et `text` se trouvaient par chance — mais l'ACTEUR, en
  //  seconde position, restait `undefined` : le journal de la maison
  //  enregistrait un signalement sans son auteur.
  //
  //  UNE MAISON NULLE EST LÉGITIME ICI, et c'est écrit dans la source : un
  //  homme sans logement attribué peut signaler (`App.jsx:19637` passe `null`)
  //  et la porte l'accepte. Seul le TEXTE est exigé (`repository.js:2041`).
  //
  //  DEUX FENÊTRES K2 ONT ÉCRIT CETTE ENTRÉE LA MÊME NUIT, chacune avec une
  //  moitié de la vérité, et c'est L'ÉCRAN qui tranche — pas la discussion.
  //  `App.jsx:20039` appelle la porte ainsi :
  //      maUnterkunftAm(ukQ.data, me.id || name, heute)  →  uh
  //      unterkunftProblemMelden({ unterkunftId: uh ? uh.unterkunft.id : null, … })
  //  Donc : quand le monde LOGE l'homme, l'écran passe l'identifiant de SA
  //  maison ; quand il ne le loge pas, il passe `null`, et la porte l'accepte.
  //  · La maison nulle est légitime — mais SEULEMENT dans ce second cas.
  //  · Et l'identifiant n'est JAMAIS une phrase : six des huit gestes
  //    écrivent « l'id de VT2609-U01 Mannheim, résolu par l'écran
  //    (uh.unterkunft.id, App.jsx:19637) », prose nue que
  //    `beschreibungenAufloesen` ne prend pas (il n'accepte que ce qui est
  //    entièrement entre chevrons). Passée telle quelle, elle entrait au
  //    journal de la maison comme référence : un signalement attaché à une
  //    phrase. Elle se résout sur le nom qu'elle NOMME.
  //  On appelle la fonction MÊME de l'écran (`maUnterkunftAm`, logic.js:401),
  //  qui exige en plus que le séjour COUVRE le jour : le banc ne devine pas
  //  une règle que l'app porte déjà.
  "unterkunft.problemMelden": async (eingabe, ctx) => {
    const e = eingabe || {};
    if (!String(e.text || "").trim())
      return { unspielbar: "Unterkunft : le geste ne nomme aucun texte de signalement, le seul champ que la porte exige" };
    const akteur = e.akteur || (ctx.akteur && ctx.akteur.name) || null;
    const nomme = (e.unterkunftId != null && String(e.unterkunftId).trim())
      || String(e.unterkunft || e.haus || "").trim();
    if (nomme) {
      const h = await hausDes(e, "Unterkunft");
      if (h.monde) return h;
      if (h.u) return { args: [{ unterkunftId: h.u.id, text: e.text }, akteur],
        objekt: { unterkunftId: h.u.id, haus: h.u.name }, aufgeloest: h.aufgeloest };
    }
    // Le geste du profil (« Meine Unterkunft ») ne nomme rien : la maison est
    // celle où l'homme dort CE JOUR-LÀ, et `null` s'il ne dort nulle part.
    const ma = personVon(e.mitarbeiter ?? e.maId)
      || (ctx.akteur && ctx.akteur.maId ? personVon(ctx.akteur.maId) : null);
    const uh = ma ? maUnterkunftAm(await unterkunftRepository.liste(), ma.id, ctx.tag) : null;
    return { args: [{ unterkunftId: uh ? uh.unterkunft.id : null, text: e.text }, akteur],
      objekt: { unterkunftId: uh ? uh.unterkunft.id : null },
      aufgeloest: uh ? `le geste ne nomme pas la maison : c'est celle où ${ma.name} dort le ${ctx.tag} (${uh.unterkunft.name})`
        : (ma ? `le parc ne loge pas ${ma.name} le ${ctx.tag} : la maison part à null, comme à l'écran` : null) };
  },
  "bestaetigungRepository.antwort": antwort,
  "bestaetigungRepository.zuruecknehmen": zuruecknehmen,
  "durchfuehrungRepository.setzen": durchfuehrung,
  "bueroRepository.eintragen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Büro");
    return {
      args: [{ maId: ma.id, datum: datumDes(eingabe, ctx), von: eingabe.von, bis: eingabe.bis,
        stunden: eingabe.stunden ?? null, notiz: eingabe.notiz ?? "", akteur: ctx.akteur.name }],
      objekt: { maId: ma.id },
    };
  },
  "bueroRepository.pruefen": async (eingabe, ctx) => {
    const r = await bueroEintrag(eingabe, ctx);
    return !r.e ? r : { args: [r.e.id, ctx.akteur.name], objekt: { id: r.e.id } };
  },
  "bueroRepository.pruefungAufheben": async (eingabe, ctx) => {
    const r = await bueroEintrag(eingabe, ctx);
    return !r.e ? r : { args: [r.e.id, eingabe.grund, ctx.akteur.name, ctx.akteur.drole], objekt: { id: r.e.id } };
  },
  "bueroRepository.loeschen": async (eingabe, ctx) => {
    const r = await bueroEintrag(eingabe, ctx);
    return !r.e ? r : { args: [r.e.id, ctx.akteur.name, eingabe.grund, ctx.akteur.drole], objekt: { id: r.e.id } };
  },
  "sonstigeAntraegeRepository.antragLoeschen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Antrag");
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    // 05.11.2026 — L'ÉCRAN PASSE L'ANTRAG CLIQUÉ, PAR SON ID (hook
    //  sa.antragLoeschen, antraege/hooks.js:45). Le geste qui nomme son `id`
    //  vise CET Antrag ; la recherche par type ne reste que pour qui n'en
    //  nomme pas (course 8 : « aucune demande « undefined » », le geste n'a
    //  pas de `typ`, il a un `id`).
    //  Un `id` absent du relevé (déjà à la corbeille) part tel quel : c'est à
    //  la porte de dire « nicht gefunden », pas au banc d'en choisir un autre.
    if (typeof eingabe.id === "string" && eingabe.id) return { args: [eingabe.id, eingabe.grund], objekt: { id: eingabe.id } };
    const seine = antraege.filter((a) => a.mitarbeiterId === ma.id && a.typ === eingabe.typ);
    if (!seine.length) return { monde: `aucune demande « ${eingabe.typ} » de ${ma.name}` };
    return { args: [seine[seine.length - 1].id, eingabe.grund], objekt: { id: seine[seine.length - 1].id } };
  },
  // LA FAHRGEMEINSCHAFT CONFIRMÉE. Le geste nomme les gens comme l'écran les
  // montre (« M03 », « M05 ») ; la porte veut des objets, et sa garde le dit :
  // `fgFehler` (modules/fahrgemeinschaft/logic.js:1390) exige `fahrer.name` ou
  // `fahrer.maId`, et au moins un Mitfahrer. L'adaptateur fait cette
  // traduction, comme l'écran la fait : rien d'inventé, les noms viennent du
  // monde (`maVon`).
  "fahrgemeinschaftenRepository.bestaetigen": async (eingabe, ctx) => {
    const personne = (x) => {
      const m = maVon(x);
      return m ? { maId: m.id, name: m.name } : { maId: null, name: String(x || "") };
    };
    const fahrer = eingabe.fahrer ? personne(eingabe.fahrer) : null;
    if (!fahrer || (!fahrer.maId && !fahrer.name))
      return { unspielbar: "Fahrgemeinschaft : le geste ne nomme aucun conducteur, et la porte ne le devine pas" };
    const mit = [].concat(eingabe.mitfahrer || []).map(personne);
    if (!mit.length) return { monde: "Fahrgemeinschaft : aucun Mitfahrer nommé par le geste" };
    const daten = {
      datum: datumDes(eingabe, ctx), baustelle: baustelleName(eingabe.baustelle),
      fahrer, mitfahrer: mit,
      abfahrt: eingabe.abfahrtZeit || eingabe.uhrzeit || null,
      uhrzeit: eingabe.abfahrtZeit || eingabe.uhrzeit || null,
      kennzeichen: eingabe.kennzeichen || null, treffpunkt: eingabe.treffpunkt || null,
    };
    return { args: [daten, ctx.akteur.name], objekt: { baustelle: daten.baustelle, datum: daten.datum, fahrer: fahrer.name } };
  },

  // ============================================================
  //  LES ONZE ADAPTATEURS DU 12.10.2026 (instruction des 87 FAIL du 26.11)
  //
  //  Chacun fait le travail que l'ÉCRAN fait entre la saisie et la porte, et
  //  rien d'autre : il retrouve dans le monde l'objet que le geste nomme comme
  //  l'utilisateur le voit (un article par son nom, une Anfrage par son
  //  numéro, un véhicule par son Kennzeichen, un message par son fil), et il
  //  porte les champs que la SESSION fournit à l'écran (`bearbeiter`, `rolle`,
  //  la clef d'envoi du brouillon). Aucun chiffre, aucun relevé, aucun titre
  //  n'est inventé : ce que le geste ne dit pas, l'adaptateur le rend au lot
  //  qui l'a écrit (`unspielbar`).
  // ============================================================

  // ① LE MATÉRIEL SORTI PAR QR. Le geste nomme l'article comme l'étiquette le
  //    montre (« VT2609 Absperrmaterial ») ; la porte veut son id
  //    (material/repository.js:696, « Artikel nicht gefunden »). L'écran du
  //    comptoir fait la même lecture : `uebersicht().inventar`, par le nom.
  "materialRepository.bewegungBuchen": async (eingabe, ctx) => {
    const name = String(eingabe.artikel || eingabe.name || "").trim();
    // 05.11.2026 — l'article nommé par son ID (les gestes de contrôle le
    //  portent ainsi, comme `artikelVonNamen` plus haut le lit déjà) : la
    //  recherche par nom ne vaut que pour l'étiquette. Course 8 : les quatre
    //  gestes du 26.11 « ne nomment pas l'article », et l'Ausgabe que
    //  ausgabeStornieren défait n'était jamais posée.
    if (!name && !eingabe.artikelId) return { unspielbar: "Material : le geste ne nomme pas l'article" };
    const { inventar = [] } = await materialRepository.uebersicht();
    const a = (eingabe.artikelId && inventar.find((x) => x.id === eingabe.artikelId))
      || inventar.find((x) => x.name === name)
      || inventar.find((x) => String(x.name || "").toLowerCase() === name.toLowerCase());
    if (!a) return { monde: `aucun article « ${name || eingabe.artikelId} » à l'inventaire` };
    const ma = eingabe.empfaengerId ? maVon(eingabe.empfaengerId) : null;
    const daten = { artikelId: a.id, typ: eingabe.typ, baustelle: baustelleName(eingabe.baustelle),
      menge: eingabe.menge, wer: ctx.akteur.name,
      empfaenger: eingabe.empfaenger || (ma && ma.name) || null,
      empfaengerId: (ma && ma.id) || eingabe.empfaengerId || null,
      uebergabeArt: eingabe.uebergabeArt || null, zustand: eingabe.zustand || null,
      notiz: eingabe.notiz || null };
    // `empfaengerGeplant` est ce que l'ÉCRAN sait du plan, pas une donnée du
    // geste : on le LIT du plan, comme l'écran, au lieu de l'affirmer.
    if (daten.typ === "ausgabe" && daten.empfaengerId) {
      const e = await einsatzFinden({ maId: daten.empfaengerId, baustelle: eingabe.baustelle,
        datum: datumDes(eingabe, ctx) });
      daten.empfaengerGeplant = !e.monde;
      if (e.monde && eingabe.abweichungGrund) daten.abweichungGrund = eingabe.abweichungGrund;
    }
    return { args: [daten], objekt: { artikelId: a.id, artikel: a.name, typ: daten.typ } };
  },

  // ② LA FREIGABE D'UNE ANFRAGE DE CARBURANT. Le geste la nomme « nr 1 »,
  //    comme le Leitstand l'affiche ; la porte veut son id
  //    (kraftstoff/repository.js:1044). Le numéro se relit dans la
  //    désignation que la demande porte (« … · Anfrage 1 · … »), et la
  //    session fournit `bearbeiter` et `rolle` (hooks.js:183-184).
  // 05.11.2026 — LE REFUS ET LA RELANCE DU LEITSTAND, SUR LA CARTE QU'ON
  // CLIQUE. Les fiches écrivent « {anfrageId} » et « {Tankbeleg fehlt de
  // l'Anfrage nr 1 de … (m03) …} », les gestes v3 « nr 28 » ou `nr: 31` : le
  // résolveur général ne trouvait rien (« le magasin de la porte ne la rend
  // pas ») ou une autre liste (« Anfrage nicht gefunden »). Le Leitstand
  // (`leitstand()`, kraftstoff/repository.js:1174) tient TOUTES les demandes ;
  // le banc y prend celle que le geste nomme (numéro, homme), sinon la
  // dernière que la porte peut juger — `eingereicht` pour un refus (l.1532),
  // un Tankbeleg `fehlt` pour une relance (l.2298). L'écran passe bearbeiter,
  // rolle et schreibRechte (kraftstoff/hooks.js:184) ; le motif de refus des
  // gestes v3 s'écrit `motif`.
  "kraftstoffRepository.ablehnen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const roh = (ctx.geste && ctx.geste.eingabe) || {};
    const { anfragen = [] } = await kraftstoffRepository.leitstand();
    const nrM = String(e.anfrage ?? e.nr ?? "").match(/(\d+)/);
    const ma = personVon(e.mitarbeiter ?? e.maId);
    let kandidaten = ma ? anfragen.filter((x) => x.maId === ma.id || x.name === ma.name) : anfragen;
    let wahl;
    if (typeof e.anfrageId === "string" && !beschreibungVon(roh.anfrageId) && anfragen.some((x) => x.id === e.anfrageId)) {
      kandidaten = anfragen.filter((x) => x.id === e.anfrageId); wahl = `id ${e.anfrageId}`;
    } else if (nrM) {
      kandidaten = kandidaten.filter((x) => String(x.nr ?? "") === nrM[1]
        || new RegExp(`Anfrage\\s+${nrM[1]}(?!\\d)`).test(String(x.grund || x.bezeichnung || "")));
      wahl = `Anfrage nr ${nrM[1]}${ma ? ` de ${ma.name}` : ""}`;
    } else {
      // Plus aucune en attente (le passage vient de la refuser) : l'onglet resté
      // ouvert, le mauvais acteur, cliquent la MÊME carte, qui a changé
      // d'état entre-temps — la dernière demande, et la porte juge.
      const offen = kandidaten.filter((x) => x.status === "eingereicht");
      kandidaten = offen.length ? offen : kandidaten;
      wahl = `la dernière Anfrage${offen.length ? " « eingereicht »" : " (aucune en attente)"}${ma ? ` de ${ma.name}` : ""}`;
    }
    const a = [...kandidaten].sort((x, y) => String(x.createdAt || "").localeCompare(String(y.createdAt || ""))).pop();
    if (!a) return { monde: `aucune ${wahl} au Leitstand` };
    return { args: [{ anfrageId: a.id, grund: e.grund ?? e.motif ?? "", bearbeiter: ctx.akteur.name,
      rolle: ctx.akteur.drole, schreibRechte: schreibRechteAktuell() }],
      objekt: { anfrageId: a.id, nr: a.nr ?? null }, aufgeloest: wahl };
  },
  "kraftstoffRepository.erinnern": async (eingabe, ctx) => {
    const e = eingabe || {};
    const roh = (ctx.geste && ctx.geste.eingabe) || {};
    const { anfragen = [] } = await kraftstoffRepository.leitstand();
    // 05.11.2026 — LA CARTE QUE LE GESTE NOMME, MÊME DÉPOSÉE. Les gestes de
    //  la Störung S09 (04.12) nomment la demande par `anfrage: "nr 22"` et
    //  `mitarbeiter: "M07 Kamil Nowak"`, sans `belegId` : le banc ne lisait que
    //  la description et `wer`, et visait « le dernier Tankbeleg fehlt »
    //  quel qu'il soit. Et la relance REFUSÉE (nr 7 de M06, Beleg déposé le
    //  02.12, « Beleg liegt bereits vor », repository.js:2298) ne pouvait
    //  jamais se jouer : le banc ne retenait que les Belege « fehlt », la porte
    //  n'avait rien à refuser. La description dit « fehlt » : le banc la
    //  croit. Une demande nommée sans ce mot : sa carte, quel que soit son
    //  état, et la porte juge.
    const satz = beschreibungVon(roh.belegId) || [e.wer, e.anfrage, e.mitarbeiter].filter((x) => typeof x === "string" || typeof x === "number").join(" ");
    const nrM = satz.match(/(?:Anfrage\s+)?nr\.?\s*(\d+)/i);
    const mM = satz.match(/\b(m\d{2})\b/i);
    const ma = mM ? personVon(mM[1].toUpperCase()) : null;
    const nurFehlt = !nrM || /fehlt/i.test(satz);
    let mitBeleg = anfragen.filter((a) => a.beleg && a.beleg.id && (!nurFehlt || a.beleg.status === "fehlt"));
    let wahl = nurFehlt ? "le dernier Tankbeleg « fehlt »" : "le Tankbeleg";
    if (typeof e.belegId === "string" && !beschreibungVon(roh.belegId) && mitBeleg.some((a) => a.beleg.id === e.belegId)) {
      mitBeleg = mitBeleg.filter((a) => a.beleg.id === e.belegId); wahl = `id ${e.belegId}`;
    } else {
      if (ma) { mitBeleg = mitBeleg.filter((a) => a.maId === ma.id || a.name === ma.name); wahl += ` de ${ma.name}`; }
      if (nrM) {
        const marke = new RegExp(`Anfrage\\s+${nrM[1]}(?!\\d)`);
        mitBeleg = mitBeleg.filter((a) => String(a.nr ?? "") === nrM[1] || marke.test(String(a.grund || a.bezeichnung || "")));
        wahl += ` (Anfrage nr ${nrM[1]})`;
      }
      if (/trois jours|3 jours|3 Tage/i.test(satz)) {
        const grenze = new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString();
        mitBeleg = mitBeleg.filter((a) => String(a.beleg.createdAt || "") <= grenze); wahl += " en souffrance depuis plus de trois jours";
      }
    }
    const a = [...mitBeleg].sort((x, y) => String(x.beleg.createdAt || "").localeCompare(String(y.beleg.createdAt || ""))).pop();
    if (!a) return { monde: `aucun ${wahl} au Leitstand` };
    // 05.11.2026 — LA CLEF D'ENVOI QUE L'ÉCRAN FRAPPE. LeitstandBelege.jsx
    //  passe désormais un clientRequestId par relance (rejeu = même clef), et
    //  la porte n'avale plus que la même clef. Le banc fait comme l'écran :
    //  une clef par geste (le double clic du même geste la rejoue, un autre
    //  geste — un autre onglet, une autre personne — en porte une neuve ; la seconde écriture de STALE VERSION/CAS vient de kontrollParameter, avec sa clef propre).
    const ruf = e.clientRequestId || (ctx.geste && ctx.geste.id ? `lauf4:${ctx.geste.id}` : null);
    return { args: [{ belegId: a.beleg.id, bearbeiter: ctx.akteur.name, rolle: ctx.akteur.drole, schreibRechte: schreibRechteAktuell(), clientRequestId: ruf }],
      objekt: { belegId: a.beleg.id, anfrageId: a.id }, aufgeloest: wahl };
  },
  // 05.11.2026 — LES FREIGABEN DE DÉCEMBRE NE PASSAIENT PAS. Les gestes v3 du
  //  03.12 au 06.12 (« anfrage-freigeben », nr 19, 22, 23, 15, 16, 24, 12)
  //  écrivent `nr: 22, maId: "m07"` et non `anfrage: "nr 22", mitarbeiter`
  //  comme ceux de novembre ; et leur demande, déposée par le banc sans
  //  désignation, porte son numéro dans `nr` et non dans `grund`. Le banc ne
  //  lisait que `anfrage` et `grund` : « le geste ne nomme pas la demande »,
  //  aucune Freigabe, donc aucun Tankbeleg « fehlt » au monde du 04.12 — et les
  //  relances du Leitstand (S09, nr 22 de Kamil Nowak) tombaient en MONDE.
  "kraftstoffRepository.annehmen": async (eingabe, ctx) => {
    // 05.11.2026 (lot S2) — l'id que le résolveur des gabarits a lue au
    //  Leitstand (« {anfrageId} » → la demande « eingereicht ») est la carte
    //  cliquée : elle passe telle quelle.
    if (typeof eingabe.anfrageId === "string" && eingabe.anfrageId && !beschreibungVon(eingabe.anfrageId) && !eingabe.anfrage)
      return { args: [{ anfrageId: eingabe.anfrageId, betragFreigegeben: eingabe.betragFreigegeben, notiz: eingabe.notiz,
        freigegebenFuer: eingabe.freigegebenFuer ?? null, bearbeiter: ctx.akteur.name, rolle: ctx.akteur.drole, schreibRechte: schreibRechteAktuell() }],
        objekt: { anfrageId: eingabe.anfrageId } };
    const nr = String(eingabe.anfrage ?? eingabe.nr ?? "").match(/(\d+)/);
    if (!nr) return { unspielbar: "Kraftstoff : le geste ne nomme pas la demande par son numéro" };
    const maRoh = eingabe.mitarbeiter ?? eingabe.maId;
    const ma = maRoh ? (maVon(maRoh) || personVon(maRoh)) : null;
    const { anfragen = [] } = await kraftstoffRepository.uebersicht(ma ? ma.id : null);
    const marke = new RegExp(`Anfrage\\s+${nr[1]}(?!\\d)`);
    const a = anfragen.find((x) => (String(x.nr ?? "") === nr[1] || marke.test(String(x.grund || x.bezeichnung || "")))
      && (!ma || x.maId === ma.id || x.name === ma.name));
    if (!a) return { monde: `aucune Anfrage « nr ${nr[1]} »${ma ? ` de ${ma.name}` : ""} au monde` };
    return { args: [{ anfrageId: a.id, betragFreigegeben: eingabe.betragFreigegeben,
      notiz: eingabe.notiz, bearbeiter: ctx.akteur.name, rolle: ctx.akteur.drole }],
      objekt: { anfrageId: a.id, nr: nr[1] } };
  },

  // ③ LA DEMANDE DE CARBURANT DÉPOSÉE. La porte d'idempotence existe
  //    (kraftstoff/repository.js:538-540, « même clientRequestId → rien de
  //    ré-appliqué »), mais la façade frappe une clef NEUVE quand l'appelant
  //    n'en donne aucune (l.2330) : sans clef, un second envoi entre comme une
  //    demande neuve. L'écran, lui, garde SA clef dans le brouillon
  //    (components/KraftstoffAnfrage.jsx:63, localStorage). Le banc fait de
  //    même : la clef est celle du GESTE, donc la même au double clic et au
  //    rejeu — c'est ce que le pouce de l'utilisateur présente deux fois.
  "kraftstoffRepository.einreichen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Kraftstoff");
    const b = (eingabe.schicht && eingabe.schicht.baustelle) || eingabe.baustelle || null;
    // 05.11.2026 — le véhicule : l'écran passe son `fahrzeugId` (choisi au
    // parc) ; le geste le nomme par son Kennzeichen. Sans cette lecture, le
    // verrou TÜV (`tuevTor`, kraftstoff/repository.js:503) ne voyait aucun
    // véhicule et la demande nr 29 (TÜV expiré) passait.
    return { args: [await mitFahrzeug({
      ...eingabe, maId: ma.id, maName: ma.name, name: ma.name,
      besonderheit: eingabe.besonderheit === undefined ? true : eingabe.besonderheit,
      schichtInfo: eingabe.schichtInfo || (b ? { baustelle: baustelleName(b) } : undefined),
      clientRequestId: eingabe.clientRequestId || `banc:${ctx.geste.id}`,
    })], objekt: { maId: ma.id, grund: eingabe.grund || null } };
  },

  // ③ter LA CHAÎNE D'UN DOCUMENT NACHGEFÜHRT (05.11.2026). La porte retrouve
  //    sa chaîne par l'AKTE ou les Kästen (lib/dokument/ablage.js:641) ; l'écran
  //    passe l'Akte qu'il tient (phasec/PhaseCSchirme.jsx:341). Les gestes de
  //    semaine la nomment en prose (« Akte B03 › Kontrolle vorbereiten ») :
  //    sans Akte, chaque appel fondait un document neuf, et le rejeu doublait.
  //    Le banc lit l'Akte de la Baustelle nommée (le numéro du monde
  //    « AKTE-2026-VT2609-Bnn ») et le code du modèle (son premier mot), et
  //    laisse tomber les clefs d'affichage.
  "dokumentAblage.nachfuehren": async (eingabe, ctx) => {
    const e = { ...(eingabe || {}) };
    const prosa = ["ansicht", "umfang", "tag", "kontrolleDatum", "geste"];
    const text = [e.akte, e.baustelle, e.ansicht].filter((x) => typeof x === "string").join(" ");
    let akte = typeof e.akte === "string" && /^AKTE-/.test(e.akte) ? e.akte : null;
    if (!akte && !(Array.isArray(e.baustellen) && e.baustellen.length)) {
      const code = (text.match(/\bB(\d{2})\b/) || [])[1];
      if (!code) return { unspielbar: "Dokumentablage : le geste ne nomme ni l'Akte ni la Baustelle dont la chaîne se nachführt" };
      akte = `AKTE-2026-VT2609-B${code}`;
    }
    const daten = {};
    for (const [k, v] of Object.entries(e)) if (!prosa.includes(k)) daten[k] = v;
    // « akte: A9001003 » est une A-Nummer, pas une Akte : elle va sous `anr`.
    if (typeof e.akte === "string" && /^A\d{5,}$/.test(e.akte) && !daten.anr) daten.anr = e.akte;
    if (akte) daten.akte = akte;
    if (!daten.vorlage && /Leistungsnachweis/i.test(String(e.grund || "") + String(e.geste || ""))) daten.vorlage = "LNW-INFRAGO";
    if (typeof daten.baustelle === "string" && !/^\d{2}\.\d{2}-/.test(daten.baustelle)) delete daten.baustelle;
    if (typeof daten.vorlage === "string") daten.vorlage = daten.vorlage.trim().split(/\s+/)[0];
    if (!daten.vorlage) return { unspielbar: "Dokumentablage : le geste ne nomme pas le modèle (vorlage) que la porte exige" };
    if (!daten.von) daten.von = (ctx.akteur && ctx.akteur.name) || null;
    return { args: [daten], objekt: { akte: daten.akte || null, vorlage: daten.vorlage } };
  },

  // ③bis LE MESSAGE DU SAKRA-KANAL (05.11.2026). L'écran ne demande jamais qui
  //    écrit : le crochet pose `vonName`, `vonRolle`, `vonId` depuis la SESSION
  //    (ln/hooks.js:1360-1365) avant ce que le formulaire saisit. Le geste en
  //    portait d'autres (« Marco Lenz » sous la session LN-Management) : le
  //    journal signait au nom d'un tiers. Le banc joue l'écran.
  "kanalRepository.senden": async (eingabe, ctx) => {
    const e = { ...(eingabe || {}) };
    const a = ctx.akteur || {};
    return { args: [{ ...e, vonName: a.name || e.vonName, vonRolle: a.drole || e.vonRolle,
      vonId: a.konto || e.vonId,
      clientRequestId: e.clientRequestId || (ctx.geste && ctx.geste.id ? `lauf4:${ctx.geste.id}` : undefined) }], objekt: { vonName: a.name || e.vonName } };
  },

  // ④ L'ABSENCE DÉPOSÉE. La porte exige une KENNUNG (abwesenheit/repository.js:98,
  //    « Antrag ohne Kennung ») et l'UNIQUE écrivain de sa clef (`schreibe`) :
  //    l'écran lui donne les deux. L'id est celui du geste — stable, donc le
  //    rejeu retombe sur `doppelt` au lieu de fabriquer une seconde absence.
  "abwesenheitTor.erfassen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Abwesenheit");
    const von = eingabe.von || eingabe.datum || ctx.tag;
    const bis = eingabe.bis || von;
    const neu = { id: `banc-${ctx.geste.id}`, typ: eingabe.typ, name: ma.name,
      mitarbeiterId: ma.id, von, bis, status: "beantragt",
      grund: eingabe.grund || eingabe.titel || eingabe.thema || null,
      createdAt: new Date(ctx.geste.uhr).toISOString() };
    if (eingabe.ohneAu) neu.ohneAu = true;
    // 31.10.2026 · GS-0 — L'ÉCRIVAIN DE L'ÉCRAN LAISSE AUSSI LA TRACE DE
    // L'APPELANT, parce que la VRAIE geste la laisse. La porte ne tient la
    // plume que sur son chemin `direkt` (`repository.js:81-88`,
    // `antrag_aus_durchfuehrung`) ; sur le chemin de l'ÉCRAN la trace est
    // posée par l'appelant, juste après la porte — `App.jsx:13321`
    // « antrag_telefonisch » pour la saisie bureau, `App.jsx:19731`
    // « antrag_eingereicht » pour le dépôt du Mitarbeiter. L'adaptateur
    // appelait la porte NUE : la cellule AUDIT rendait « aucune entrée au
    // journal » et accusait la porte de ce que l'instrument ne jouait pas,
    // alors que le Drehbuch l'attend lui-même (geste
    // `2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3`, `werte` :
    // « Verlauf → antrag_eingereicht »).
    //
    // ELLE EST DANS L'ÉCRIVAIN, ET C'EST CE QUI LA REND JUSTE : l'écrivain ne
    // part que quand la porte écrit VRAIMENT — jamais sur `doppelt`, jamais
    // sur un conflit, jamais sur une date fautive. C'est mot pour mot la garde
    // de l'appelant (`App.jsx:13320` et `:19727`, « if(!tor.ok||tor.doppelt)
    // return; »), et c'est la forme que `direktSchreiber` a déjà. Un
    // `nachlauf` l'aurait posée APRÈS la porte, donc AUSSI au rejeu
    // d'IDEMPOTENCE, où la porte retombe sur `doppelt` : le monde aurait
    // changé et la cellule serait redevenue rouge par l'autre bout.
    //
    // QUI DÉPOSE, ET DONC QUEL MOT. L'acteur de la session est-il le
    // Mitarbeiter de la ligne ? Alors c'est SON dépôt. Sinon c'est le bureau
    // qui saisit pour lui. Le rôle vient de l'acteur, il n'est pas écrit ici.
    const selbst = !!(ctx.akteur && ctx.akteur.maId && ctx.akteur.maId === ma.id);
    const spur = { domaene: "antraege", aktion: selbst ? "antrag_eingereicht" : "antrag_telefonisch",
      akteur: (ctx.akteur && ctx.akteur.name) || null, rolle: (ctx.akteur && ctx.akteur.drole) || null,
      nachher: neu.status,
      ref: { antragId: neu.id, typ: neu.typ, name: neu.name, von: neu.von, bis: neu.bis },
      ...(neu.grund ? { grund: neu.grund } : {}) };
    const schreibe = async (liste) => {
      await sSet(ABWESENHEIT_KEY, liste);
      await logEreignis(spur).catch((e) => console.warn("[banc] Verlauf", e));
      return true;
    };
    return { args: [{ neu, schreibe }], objekt: { id: neu.id, typ: neu.typ } };
  },

  // ⑤ ET ⑥ LE FUHRPARK. Le geste nomme le véhicule par son Kennzeichen, comme
  //    la carte du parc l'affiche ; la porte veut son id
  //    (fuhrpark/repository.js:296, « Fahrzeug nicht gefunden »).
  "fuhrparkRepository.zuordnen": async (eingabe, ctx) => {
    // 24.10.2026 · LOT GS③ — ET IL LIT AUSSI `fahrzeugId` / `mitarbeiterId`.
    // Ce constructeur ne regardait que `eingabe.fahrzeug` et
    // `eingabe.mitarbeiter` (les mots de l'écran). Joué comme INVERSE d'un
    // Rückweg, il recevait l'eingabe du geste aller — qui nomme les mêmes
    // choses par leur identifiant — et rendait « aucun Mitarbeiter
    // « undefined » dans le monde » (`fuhrparkRepository.mitarbeiterEntfernt`,
    // 26.11) : le banc accusait la porte de ce que son propre constructeur
    // n'avait pas lu. Les deux écritures nomment le même objet.
    const f = await fahrzeugFinden(eingabe.fahrzeug ?? eingabe.fahrzeugId ?? eingabe.kennzeichen);
    // 24.10.2026 · LOT GS③ — ET `unspielbar` SE REND AUSSI. `fahrzeugFinden`
    // a DEUX sorties sans véhicule : `monde` (le parc ne le porte pas) et
    // `unspielbar` (le geste ne le nomme pas, l.229). Cette ligne ne testait
    // que la première, et `f.f.id` levait trois lignes plus bas — un
    // « Cannot read properties of undefined » que le banc comptait comme
    // « l'essai a levé ». Le trou était latent : il ne s'ouvrait que si un
    // Mitarbeiter était trouvé ALORS QU'aucun véhicule ne l'était, et c'est
    // exactement ce que le Rückweg de `fuhrparkRepository.mitarbeiterEntfernt`
    // produit (son entrée nomme m15 et aucun véhicule, m15 n'en tenant aucun).
    if (f.monde || f.unspielbar) return f;
    const quiMA = eingabe.mitarbeiter ?? eingabe.mitarbeiterId ?? eingabe.mitarbeiterName ?? eingabe.maId;
    const ma = quiMA ? maVon(quiMA) : null;
    if (!ma) return { monde: `aucun Mitarbeiter « ${quiMA === undefined ? "undefined" : quiMA} » dans le monde` };
    // 05.11.2026 — CE QUE L'ÉCRAN A VU, ET LE MOTIF QU'IL REDEMANDE. L'écran
    // passe toujours `erwartetMaId` (le conducteur qu'il affichait) et, quand
    // la porte le réclame, `grund` (FuhrparkBereich.jsx:786). Ce constructeur
    // les laissait tomber : la garde n°405 (repository.js:309) restait inerte
    // et STALE VERSION/CAS ne pouvait pas entendre son refus. Le geste qui
    // nomme ce qu'il a vu le garde ; sinon, ce que l'écran voit : le
    // conducteur courant du véhicule.
    const erwartetMaId = eingabe.erwartetMaId !== undefined ? eingabe.erwartetMaId : (f.f.mitarbeiterId || null);
    return { args: [{ fahrzeugId: f.f.id, mitarbeiterId: ma.id, mitarbeiterName: ma.name,
      akteur: ctx.akteur.name, rolle: ctx.akteur.drole, erwartetMaId,
      ...(eingabe.grund ? { grund: eingabe.grund } : {}) }],
      objekt: { fahrzeugId: f.f.id, maId: ma.id } };
  },
  // 05.11.2026 — `fuehrerscheinSetzen(maId, daten)` PREND DEUX POSITIONS
  // (fuhrpark/repository.js:1034) ; l'écran les sépare dans son crochet
  // (`({ maId, ...d }) => fuehrerscheinSetzen(maId, d)`, fuhrpark/hooks.js:90)
  // après y avoir mis ses droits (FuhrparkBereich.jsx:2226). Sans
  // constructeur, le repli passait L'OBJET en premier : la porte rangeait un
  // permis vide sous la clef « [object Object] », rendait « ok », et toute
  // Zuordnung de m10 tombait ensuite sur « Kein Führerschein erfasst ».
  "fuhrparkRepository.fuehrerscheinSetzen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const quiMA = e.maId ?? e.mitarbeiterId ?? e.mitarbeiter;
    const ma = quiMA ? maVon(quiMA) : null;
    if (!ma) return { monde: `aucun Mitarbeiter « ${quiMA === undefined ? "undefined" : quiMA} » dans le monde` };
    const daten = {};
    for (const [k, v] of Object.entries(e)) {
      if (["maId", "mitarbeiterId", "mitarbeiter", "basis"].includes(k) || k.startsWith("_")) continue;
      daten[k] = v;
    }
    return { args: [ma.id, { ...daten, rolle: ctx.akteur.drole, schreibRechte: schreibRechteAktuell() }],
      objekt: { maId: ma.id } };
  },
  // 05.11.2026 — `panneStatusSetzen(id, patch)` PREND DEUX POSITIONS
  // (fuhrpark/repository.js:1460) ; l'écran passe `{ id, ...patch }` avec ses
  // droits (FuhrparkBereich.jsx:1764 et :2275) et le crochet les sépare
  // (fuhrpark/hooks.js:111). Le repli passait l'objet entier en `id` : « Ereignis
  // nicht gefunden » pour 20 cases. Et personne ne tape l'id : on clique la
  // carte de la panne. Le banc la retrouve donc par ce que le geste nomme —
  // l'id quand il le PORTE, sinon le véhicule (« N-VT 2606 »), sinon le mois
  // que la phrase date (« datée de novembre 2026 ») — et prend la plus
  // récente. Le statut d'écran « geschätzt » est la valeur `geschaetzt` que
  // pose le bouton « 💶 Kosten schätzen » (PANNE_STATUS, fuhrpark/logic.js:1182).
  "fuhrparkRepository.panneStatusSetzen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const roh = (ctx.geste && ctx.geste.eingabe) || {};
    const { ereignisse = [] } = await fuhrparkRepository.uebersicht();
    let pannen = ereignisse.filter((x) => x && x.typ === "panne" && !x.geloescht && !x.deletedAt);
    let wahl = "";
    if (e.id && !beschreibungVon(roh.id) && typeof e.id === "string") {
      pannen = pannen.filter((x) => x.id === e.id); wahl = `id ${e.id}`;
    } else {
      const fzNenner = e.fahrzeug || e.kennzeichen || e.fahrzeugId;
      if (fzNenner) {
        const f = await fahrzeugFinden(fzNenner);
        if (f.monde || f.unspielbar) return f;
        pannen = pannen.filter((x) => x.fahrzeugId === f.f.id); wahl = `panne de ${f.f.kennzeichen}`;
      }
      const satz = beschreibungVon(roh.id) || "";
      const monat = /novembre 2026/i.test(satz) ? "2026-11" : /décembre 2026/i.test(satz) ? "2026-12" : null;
      if (monat) { pannen = pannen.filter((x) => String(x.datum || "").startsWith(monat)); wahl += ` datée de ${monat}`; }
      if (!wahl) wahl = "la panne la plus récente";
    }
    const p = pannen.sort((a, b) => String(b.datum || b.ts || "").localeCompare(String(a.datum || a.ts || "")))[0];
    if (!p) return { monde: `aucune panne au parc pour ${wahl}` };
    const patch = {};
    for (const [k, v] of Object.entries(e)) {
      if (["id", "fahrzeug", "kennzeichen", "fahrzeugId", "status", "basis"].includes(k) || k.startsWith("_")) continue;
      patch[k] = v;
    }
    const st = e.panneStatus ?? e.status;
    if (st != null) patch.panneStatus = String(st).replace(/ä/g, "ae").replace(/\s+/g, "_");
    return { args: [p.id, { ...patch, rolle: ctx.akteur.drole, schreibRechte: schreibRechteAktuell() }],
      objekt: { id: p.id, fahrzeugId: p.fahrzeugId }, aufgeloest: wahl };
  },
  // 24.10.2026 · LOT GS③ — L'INVERSE DE `zuordnungPeriodeSpeichern` N'AVAIT
  // AUCUN CONSTRUCTEUR, et le repli ne pouvait pas en tenir lieu : `listeDerTor`
  // rend le plus long tableau de `uebersicht()`, donc un VÉHICULE ou une
  // période selon lequel est le plus long ce jour-là. La fiche du lot K4 écrit
  // la recette qu'elle attendait mot pour mot : « l'id de la période ouverte de
  // m08 sur vt2609-fz-03 ». L'identifiant de la période ne naît qu'à
  // l'exécution (`rid()`, fuhrpark/repository.js) : il se retrouve par ce qui
  // le désigne — l'homme, le véhicule, et le fait qu'elle soit OUVERTE (`bis`
  // vide). La porte DÉTRUIT la preuve de qui a conduit (repository.js:502) et
  // exige donc un motif : sans motif nommé, on ne lui en invente pas un.
  // 24.10.2026 · LOT GS③ — `freigeben(id, belegungId, bis, akteur)` PREND
  // QUATRE ARGUMENTS POSITIONNELS (unterkunft/repository.js:661) et n'avait
  // aucun constructeur : le repli lui passait un objet, `belegungId` arrivait
  // undefined et la porte répondait « Belegung nicht gefunden » — un refus
  // fabriqué par le banc, compté contre `unterkunftRepository.belegen` au
  // Rückweg. La Belegung se retrouve par ce que la phrase nomme (l'homme), dans
  // les Belegungen de la maison que le geste désigne.
  // 05.11.2026 — `belegungWiederOeffnen(id, belegungId, grund, akteur)`
  // (unterkunft/repository.js:729), cliqué sur la ligne du séjour CLOS de la
  // maison (UnterkunftHaeuser.jsx:601). La phrase « <id de la Belegung de m11
  // close par freigeben> » se résolvait sur la plus longue liste du module,
  // hors de la maison : « Belegung nicht gefunden » pour 18 cases. Le banc la
  // choisit donc DANS la maison, parmi les séjours de l'homme nommé, le
  // dernier clos d'abord (c'est le seul que la porte peut rouvrir).
  "unterkunftRepository.belegungWiederOeffnen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const roh = (ctx.geste && ctx.geste.eingabe) || {};
    const h = await hausDes(e, "Unterkunft");
    if (h.monde || h.unspielbar) return h;
    const belegungen = Array.isArray(h.u.belegungen) ? h.u.belegungen : [];
    const phrase = beschreibungVon(roh.belegungId);
    let id = !phrase && typeof e.belegungId === "string" && belegungen.some((b) => b.id === e.belegungId) ? e.belegungId : null;
    let aufgeloest = h.aufgeloest || null;
    if (!id) {
      const mNom = (phrase || "").match(/\bm(\d{2})\b/i);
      const ma = personVon(e.mitarbeiter ?? e.maId ?? (mNom ? `M${mNom[1]}` : null));
      const kandidaten = ma ? belegungen.filter((b) => b.maId === ma.id) : belegungen;
      const satz = [...kandidaten.filter((b) => b.bis)].pop() || [...kandidaten].pop();
      if (!satz || !satz.id) return { monde: `Unterkunft : « ${h.u.name} » ne porte aucun séjour${ma ? ` de ${ma.name}` : ""} à rouvrir (${belegungen.length} en tout)` };
      id = satz.id;
      aufgeloest = [aufgeloest, `le séjour ${satz.bis ? "clos" : "ouvert"}${ma ? ` de ${ma.name}` : ""} de « ${h.u.name} »`].filter(Boolean).join(" ; ");
    }
    return { args: [h.u.id, id, e.grund ?? null, e.akteur || (ctx.akteur && ctx.akteur.name) || null],
      objekt: { id: h.u.id, belegungId: id }, ...(aufgeloest ? { aufgeloest } : {}) };
  },
  "unterkunftRepository.freigeben": async (eingabe, ctx) => {
    const e = eingabe || {};
    const h = await hausDes(e, "Unterkunft");
    if (h.monde || h.unspielbar) return h;
    const belegungen = Array.isArray(h.u.belegungen) ? h.u.belegungen : [];
    const brut = e.belegungId;
    const phrase = beschreibungVon(brut);
    let id = !phrase && typeof brut === "string" && brut.trim() ? brut.trim() : null;
    let aufgeloest = h.aufgeloest || null;
    // 05.11.2026 : un id résolu dans une AUTRE maison se re-choisit ici, et le
    // geste qui nomme l'homme libère SA Belegung, pas la dernière de la maison.
    if (id && !belegungen.some((b) => b.id === id)) id = null;
    const ma = personVon(e.mitarbeiter ?? e.person ?? e.maId ?? e.wer);
    const desMa = ma ? belegungen.filter((b) => b.maId === ma.id) : [];
    if (!id) {
      if (!belegungen.length) return { monde: `Unterkunft : « ${h.u.name} » ne porte aucune Belegung à libérer` };
      if (ma && !phrase && !desMa.length) return { monde: `Unterkunft : « ${h.u.name} » ne loge pas ${ma.name}` };
      const satz = phrase ? satzWaehlen(belegungen, phrase, "belegungId") : (desMa.length ? desMa[desMa.length - 1] : belegungen[belegungen.length - 1]);
      if (!satz || !satz.id) return { monde: `Unterkunft : aucune Belegung de « ${h.u.name} » ne répond à « ${String(phrase || brut).slice(0, 70)} » (${belegungen.length} en tout)` };
      id = satz.id;
      aufgeloest = [aufgeloest, `la phrase désigne une Belegung parmi les ${belegungen.length} de « ${h.u.name} »`].filter(Boolean).join(" ; ");
    }
    return { args: [h.u.id, id, e.bis || null, e.akteur || (ctx.akteur && ctx.akteur.name) || null],
      objekt: { id: h.u.id, belegungId: id }, ...(aufgeloest ? { aufgeloest } : {}) };
  },
  // 24.10.2026 · LOT GS③ — LA REPRISE D'UN REFUS SE DÉSIGNE PAR SON `lfd`, et
  // le `lfd` porte l'HEURE que seul le refus connaît (koordination/repository
  // .js:1840, « Vertagung nicht gefunden »). La fiche l'écrit donc avec un trou
  // (« material_nicht_bereit:VT2609-B04|abgelehnt|<zeit rendue par le refus> »)
  // que rien ne remplissait : `lfd` n'est pas un champ d'identifiant, donc
  // `beschreibungenAufloesen` ne le regardait même pas. On apparie sur la part
  // CERTAINE du `lfd` — tout ce qui précède le trou — et on préfère une reprise
  // encore ouverte, puisque c'est elle que le geste veut reprendre.
  "koordinationRepository.entscheidungAufschubZuruecknehmen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const grund = String(e.grund ?? "").trim();
    const wer = e.wer || (ctx.akteur && ctx.akteur.name) || null;
    const brut = String(e.lfd ?? "").trim();
    if (!brut) return { unspielbar: "Koordination : le geste ne nomme pas le `lfd` de la Vertagung à reprendre" };
    if (!/[<{]/.test(brut)) return { args: [{ lfd: brut, grund, wer }], objekt: { lfd: brut } };
    const prefixe = brut.slice(0, brut.search(/[<{]/));
    let liste = [];
    try {
      const u = await koordinationRepository.uebersicht({ drole: (ctx.akteur && ctx.akteur.drole) || "master" });
      liste = Array.isArray(u.entscheidungAufschuebe) ? u.entscheidungAufschuebe : [];
    } catch (err) { return { monde: `Koordination : les Vertagungen ne se lisent pas (${err.message})` }; }
    const cand = liste.filter((x) => x && String(x.lfd || "").startsWith(prefixe));
    const vivant = cand.filter((x) => x.zurueckgezogen !== true);
    const choisi = (vivant.length ? vivant : cand)[(vivant.length ? vivant : cand).length - 1];
    if (!choisi) return { monde: `Koordination : aucune Vertagung dont le lfd commence par « ${prefixe} » (${liste.length} au registre)` };
    return { args: [{ lfd: choisi.lfd, grund, wer }], objekt: { lfd: choisi.lfd },
      aufgeloest: `le lfd est complété par le registre : ${cand.length} candidate(s) sur ${prefixe}, ${vivant.length} encore ouverte(s)` };
  },
  "fuhrparkRepository.zuordnungPeriodeLoeschen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const grund = String(e.grund ?? "").trim();
    if (!grund) return { unspielbar: "Fuhrpark : la porte détruit la preuve de qui a conduit et exige un motif (repository.js:516) ; le geste n'en nomme aucun, et le banc n'en invente pas un" };
    const rolle = e.rolle || (ctx.akteur && ctx.akteur.drole) || null;
    const phrase = beschreibungVon(e.id);
    let id = !phrase && typeof e.id === "string" && e.id.trim() ? e.id.trim() : null;
    let aufgeloest = null;
    if (!id) {
      if (!phrase) return { unspielbar: "Fuhrpark : le geste ne nomme pas la période à retirer (ni identifiant, ni phrase qui la désigne)" };
      let zuordnungen = [];
      try { ({ zuordnungen = [] } = await fuhrparkRepository.uebersicht()); }
      catch (err) { return { monde: `Fuhrpark : l'historique des périodes ne se lit pas (${err.message})` }; }
      const h = hinweise(phrase);
      const fz = (phrase.match(/vt2609-fz-\d+/i) || [])[0];
      const offen = /\bouvert|\boffen|\blaufend/i.test(phrase);
      const cand = zuordnungen.filter((z) => z && typeof z === "object"
        && (!h.maId || String(z.mitarbeiterId || "").toLowerCase() === h.maId)
        && (!fz || String(z.fahrzeugId || "").toLowerCase() === fz.toLowerCase())
        && (!offen || !String(z.bis || "").trim()));
      if (!cand.length) {
        return { monde: `Fuhrpark : aucune période${h.maId ? ` de ${h.maId}` : ""}${fz ? ` sur ${fz}` : ""}${offen ? " et ouverte" : ""} dans l'historique (${zuordnungen.length} en tout)` };
      }
      const choisi = cand[cand.length - 1];
      id = choisi.id;
      aufgeloest = `la phrase désigne la période ${h.maId ? `de ${h.maId} ` : ""}${fz ? `sur ${fz} ` : ""}${offen ? "ouverte " : ""}: ${cand.length} candidate(s) sur ${zuordnungen.length}, la dernière retenue`;
    }
    return { args: [{ id, rolle, grund }], objekt: { id }, ...(aufgeloest ? { aufgeloest } : {}) };
  },
  "fuhrparkRepository.protokollAnlegen": async (eingabe, ctx) => {
    const f = await fahrzeugFinden(eingabe.fahrzeug);
    // Même trou latent qu'à `zuordnen` ci-dessus, même remède.
    if (f.monde || f.unspielbar) return f;
    const ma = eingabe.mitarbeiter ? maVon(eingabe.mitarbeiter) : null;
    if (!ma) return { monde: `aucun Mitarbeiter « ${eingabe.mitarbeiter} » dans le monde` };
    // Le relevé du compteur est un CHIFFRE, lu sur le tableau de bord
    // (fuhrpark/logic.js:952). « nach Tacho » n'en est pas un, et le banc
    // n'invente pas un kilométrage : le geste retourne à son lot.
    const km = typeof eingabe.km === "number" ? eingabe.km : Number(String(eingabe.km || "").replace(",", "."));
    if (!(km >= 0)) return { unspielbar: `le geste écrit « km: ${eingabe.km} » : il ne nomme pas le relevé du compteur, et le banc n'en invente pas un` };
    const ART = { uebergabe: "uebernahme", uebernahme: "uebernahme", rueckgabe: "rueckgabe" };
    const art = ART[String(eingabe.art || "").toLowerCase()];
    if (!art) return { unspielbar: `« art: ${eingabe.art} » n'est ni une Übernahme ni une Rückgabe (fuhrpark/logic.js:950)` };
    return { args: [{ fahrzeugId: f.f.id, maId: ma.id, maName: ma.name, art, km,
      zustand: eingabe.zustand || null, tank: eingabe.tank || null,
      bedingungenOk: true, schaedenUebernahme: true,
      unterschriftId: `banc-${ctx.geste.id}`, akteur: ctx.akteur.name }],
      objekt: { fahrzeugId: f.f.id, art } };
  },

  // ⑦ ⑧ ⑨ LE CHAT. Trois portes, un même travail d'écran : retrouver le FIL
  //    que le geste nomme (le groupe d'une Schicht, ou le privé entre deux
  //    hommes), puis, pour une reprise, LE message de l'acteur dans ce fil.
  //    `senden(konvId, msg)` prend deux arguments positionnels
  //    (chat/repository.js:140) : passé en un seul objet, `msg` était vide et
  //    la porte rendait `{ leer: true }` — rien n'était envoyé.
  "chatRepository.senden": async (eingabe, ctx) => {
    const k = await konversationFinden(eingabe.konversation, ctx);
    if (k.monde || k.unspielbar) return k;
    const ma = ctx.akteur.maId ? maVon(ctx.akteur.maId) : null;
    return { args: [k.konvId, { text: eingabe.text, vonName: ctx.akteur.name,
      vonId: (ma && ma.id) || null, vonRolle: ctx.akteur.drole,
      dateiName: eingabe.datei || null,
      // La clef d'envoi du brouillon (chat/logic.js:505) : le même geste
      // rejoué retombe sur le même message, il n'en pose pas un second.
      sendeSchluessel: `banc:${ctx.geste.id}` }],
      objekt: { konvId: k.konvId } };
  },
  // ------------------------------------------------------------
  //  LA RÉPONSE DU BUREAU : TROIS ARGUMENTS, PAS UN OBJET (13.10.2026)
  // ------------------------------------------------------------
  //  Troisième défaut de mes instruments cette nuit, mesuré par M7 et vérifié
  //  ici, et l'app est innocente dans les trois cas.
  //
  //  `dispoSenden(konvId, msg, { drole, schreibRechte, nurLesen, empfaenger })`
  //  (chat/repository.js:784) prend TROIS arguments et son troisième est
  //  DÉSTRUCTURÉ. `parameterNamen` exige un nom simple pour chaque paramètre et
  //  rend null dès qu'il en rencontre un qui ne l'est pas : la lecture de
  //  signature déclinait donc, et le dernier repli passait UN SEUL OBJET
  //  FUSIONNÉ. C'était écrit comme limite connue dans ce fichier même, et
  //  personne n'avait vu ce qu'elle coûtait ici.
  //
  //  CE QUE ÇA FABRIQUAIT : `konvId` devenait l'objet entier, donc ni
  //  `istFaktFaden` ni `istAbteilungFaden` ne le reconnaissaient (ce sont des
  //  tests de PRÉFIXE sur une chaîne), et `drole` restait `undefined`. La porte
  //  tombait sur son dernier verrou, la matrice du plan, et rendait
  //  `keinRecht` — un refus qui ne parlait ni de la Lohn ni de l'Abteilung. La
  //  porte est saine aux deux étages : `darfAbteilungChat("lohn","lohn")` rend
  //  vrai, et appelée avec ses trois arguments elle ne rend pas `keinRecht`.
  //  La règle écrite sous l'ordre de Proprietaire du 12.09.2026 tient.
  //
  //  MA PREUVE LE DISAIT DÉJÀ, sans qu'on ait à deviner : `aufruf.modus:
  //  "objet"` est la signature de ce repli. Sur le seul 26.11 mes preuves
  //  portent 449 `modus: "objet"` contre 279 `adaptateur` et 9 `signature`.
  //  Et ce 449 n'est PAS un compte de faux verdicts : c'est l'EXPOSITION. Le
  //  défaut demande DEUX conditions, le mode objet ET une porte qui a besoin
  //  d'arguments positionnels, et beaucoup de portes acceptent un objet fusionné
  //  sans dommage. Le vrai compte est le croisement des deux, et je ne
  //  l'annonce pas avant de l'avoir.
  "chatRepository.dispoSenden": async (eingabe, ctx) => {
    const faden = String(eingabe.faden || eingabe.konversation || "");
    // UN FIL SE DÉCRIT EN PROSE, ET L'HOMME EST L'UN DE SES MORCEAUX. Mesuré
    // sur les gestes réels : « Abteilung Lohnbuchhaltung, fil de Jonas Weber
    // (M01) » porte son code, mais « Tobias Reim · Einsatzleitung » ne porte
    // qu'un nom collé à un libellé d'Abteilung, et `personVon` sur la phrase
    // ENTIÈRE ne rend rien (« Tobias Reim » seul rend m10). On essaie donc la
    // phrase, puis chacun de ses morceaux, et c'est mon propre témoin qui m'a
    // appris à le faire : il attendait Tobias Reim et obtenait « aucun homme ».
    const stuecke = faden.split(/[·,;|—–]|\bfil de\b|\bfür\b/i).map((x) => x.trim()).filter(Boolean);
    const ma = personVon(faden) || stuecke.map(personVon).find(Boolean) || personVon(eingabe.empfaenger) || null;
    if (!ma) return { unspielbar: `Chat du bureau : le fil « ${faden} » ne nomme aucun homme connu` };
    // L'Abteilung : celle que le fil nomme par son libellé ou son id, sinon
    // celle du rôle qui écrit — c'est son propre courrier qu'il relève.
    const parLabel = CHAT_ABTEILUNGEN.find((a) => new RegExp(a.label, "i").test(faden) || new RegExp(`\\b${a.id}\\b`, "i").test(faden));
    const parRolle = CHAT_ABTEILUNGEN.find((a) => (a.rollen || []).includes(ctx.akteur.drole));
    const abt = parLabel || parRolle;
    if (!abt) return { unspielbar: `Chat du bureau : ni le fil « ${faden} » ni le rôle « ${ctx.akteur.drole} » ne nomment une Abteilung` };
    const konvId = abteilungKonvId(abt.id, ma.name);
    return { args: [konvId, { text: eingabe.text, vonName: ctx.akteur.name, vonRolle: ctx.akteur.drole,
      dateiName: eingabe.datei || null, sendeSchluessel: `banc:${ctx.geste.id}` },
    { drole: ctx.akteur.drole, schreibRechte: null, empfaenger: ma.id }],
    objekt: { konvId, abteilung: abt.id, person: ma.name } };
  },
  // ------------------------------------------------------------
  //  LA FAMILLE DU FIL : LE FIL EST EN PREMIÈRE POSITION (14.10.2026)
  // ------------------------------------------------------------
  //  Ce que la fenêtre précédente avait nommé d'avance comme HORS de sa passe,
  //  et qui se pose ici. `dispoSenden` avait reçu SON entrée ; ses sœurs sont
  //  restées dans le repli par objet, et ma page avait trouvé la troisième
  //  (`alsGelesen`). L'instrument de K8, exécuté sur les portes elles-mêmes,
  //  en donne QUATRE : `alsGelesen`, `archivieren`, `reaktivieren`,
  //  `lesungZuruecknehmen`. Toutes quatre sont des ENVELOPPES que `mitWache`
  //  rend sous la forme `(...a) => …` : `parameterNamen` rend null, donc
  //  `argumenteNachSignatur` décline, donc le joueur passait UN SEUL OBJET.
  //
  //  CE QUE LE REPLI FABRIQUAIT, et ce n'est pas un refus mais un FAUX VERT :
  //  `konvId` devenait l'objet entier. `archivieren` teste `if (!konvId)` — un
  //  objet est vrai — puis écrit sous `CHAT_KONV_KEY(objet)`, soit la clef
  //  `chat:konv:[object Object]`. La porte rend `{ archiviertAm }`, le banc lit
  //  « ok », et le fil visé n'a jamais été archivé.
  //
  //  POURQUOI UNE FABRIQUE ET NON QUATRE ENTRÉES. Les quatre portes partagent
  //  UNE règle — le fil en première position — et ne diffèrent que par ce qui
  //  suit. Vingt entrées identiques sont vingt occasions de divergence ; une
  //  fabrique n'en est qu'une, et la règle est alors dans une GARDE : le jour
  //  où la maison ajoute une cinquième porte de fil, elle se déclare par sa
  //  suite et hérite de la résolution.
  //
  //  CE QUE CETTE FAMILLE NE COUVRE PAS, nommé pour ne pas le reperdre : les
  //  portes exposées dont le premier argument n'est PAS un fil
  //  (`bloeckeVerschieben(weekTag, abBi)` est de la maison du plan, pas de
  //  celle-ci). Une famille se déclare par sa règle, jamais par son module.
  "chatRepository.archivieren": fadenTor((e, ctx) => [sitzungsFeldern(e, ctx, { grund: e.grund || "" })]),
  "chatRepository.reaktivieren": fadenTor((e, ctx) => [sitzungsFeldern(e, ctx, { automatisch: e.automatisch === true })]),
  // Le `michId` est une POSITION, pas un champ d'objet : le passer dans
  // l'objet d'options laissait la porte marquer la lecture de PERSONNE.
  "chatRepository.alsGelesen": fadenTor((e, ctx) => [michIdVon(e, ctx), { kanal: e.kanal || e.onglet || null }]),
  "chatRepository.lesungZuruecknehmen": fadenTor((e, ctx) => [michIdVon(e, ctx)]),
  "chatRepository.nachrichtBearbeiten": async (eingabe, ctx) => {
    const m = await meineNachricht(eingabe.nachricht, ctx);
    if (m.monde || m.unspielbar) return m;
    return { args: [m.konvId, m.nachricht.id, { text: eingabe.text, michId: m.michId,
      jetzt: new Date(ctx.geste.uhr).getTime() }],
      objekt: { konvId: m.konvId, nachrichtId: m.nachricht.id } };
  },
  "chatRepository.nachrichtZuruecknehmen": async (eingabe, ctx) => {
    const m = await meineNachricht(eingabe.nachricht, ctx);
    if (m.monde || m.unspielbar) return m;
    return { args: [m.konvId, m.nachricht.id, { michId: m.michId,
      grund: eingabe.grund || "zurückgenommen", jetzt: new Date(ctx.geste.uhr).getTime() }],
      objekt: { konvId: m.konvId, nachrichtId: m.nachricht.id } };
  },

  // ⑩ LE CAS DE CLARIFICATION DE LA PAIE. La porte veut le NOM de l'homme
  //    (lohn/klaerung.js:479) et l'acteur en second argument.
  "lohnKlaerungRepository.anlegen": async (eingabe, ctx) => {
    const ma = eingabe.mitarbeiter ? maVon(eingabe.mitarbeiter) : maDes(eingabe, ctx);
    if (!ma) return { monde: `aucun Mitarbeiter « ${eingabe.mitarbeiter} » dans le monde` };
    // 15.11.2026 (remède 1, OUI M4 qowz) : le mois que le geste NOMME passe
    // d abord ; le jour joué ne le remplace plus (la cellule monat-zu du 03.12
    // nomme novembre clos, l adaptateur posait décembre ouvert).
    return { args: [{ name: ma.name, monat: eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7),
      schicht: eingabe.schicht || null, grund: eingabe.grund, frist: eingabe.frist || null },
      ctx.akteur.name], objekt: { name: ma.name } };
  },

  // ⑪ LA CLÔTURE DU MOIS DE BUREAU : quatre arguments POSITIONNELS
  //    (lohn/buero.js:582) ; en un seul objet, « Rolle fehlt ».
  //    `akteur` et `rolle` viennent de la SESSION, jamais du geste : à l'écran,
  //    « qui clôt ce mois » n'est pas un champ du formulaire. Un geste qui
  //    écrit `akteur: "p-rolle-lohn"` nomme un COMPTE là où l'écran passe un
  //    homme, et c'est ce compte qui atterrissait dans la colonne « qui » du
  //    journal.
  // 05.11.2026 — LES QUATRE AUTRES PORTES POSITIONNELLES DU BUREAU. Sans
  //    adaptateur, elles partaient en un seul OBJET (modus « objet », preuve du
  //    26.11) : `konditionSetzen(maId, patch, akteur, monat)` recevait l'objet
  //    entier comme maId, akteur et monat vides — la porte jugeait le mois
  //    COURANT et le journal disait « Lohnbüro ». Les formes sont celles de
  //    l'écran : BueroTab.jsx:453-467 (konditionSetzen(kForm.maId, {…}, wer,
  //    monat)), :493 (konditionEntfernen(maId, wer, text, monat)), :916
  //    (monatPruefen(monat, wer)), :898 (monatOeffnen(monat, grund, wer,
  //    drole, schreibRechte)). `wer` vient de la SESSION, comme pour
  //    monatSchliessen.
  "bueroRepository.konditionSetzen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Büro-Kondition");
    const monat = eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7);
    return { args: [ma.id, { ...(eingabe.patch || {}) }, ctx.akteur.name, monat], objekt: { maId: ma.id, monat } };
  },
  "bueroRepository.konditionEntfernen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Büro-Kondition");
    const monat = eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7);
    return { args: [ma.id, ctx.akteur.name, eingabe.grund, monat], objekt: { maId: ma.id, monat } };
  },
  "bueroRepository.monatPruefen": async (eingabe, ctx) => {
    const monat = eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7);
    return { args: [monat, ctx.akteur.name], objekt: { monat } };
  },
  "bueroRepository.monatOeffnen": async (eingabe, ctx) => {
    const monat = eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7);
    return { args: [monat, eingabe.grund, ctx.akteur.name, ctx.akteur.drole], objekt: { monat } };
  },
  "bueroRepository.monatSchliessen": async (eingabe, ctx) => ({
    args: [eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7),
      ctx.akteur.name, ctx.akteur.drole],
    objekt: { monat: eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7) },
  }),

  // ⑫ « GANZE WOCHE BESTÄTIGEN ». La porte ne décide PAS elle-même quelles
  //    Schichten sont dues : elle reçoit `faellige` et `alleSchichten`, que
  //    la commande de l'app bâtit avec ses propres fonctions
  //    (modules/bestaetigung/befehle.js:213-216, `faelligeVon` et
  //    `alleSchichtenVon`, logic.js:266 et :328). Sans elles, `faellige` est
  //    vide : la porte posait le tampon « gedeckt » et ne traçait rien, ce
  //    qui ressemblait à un journal muet alors que rien n'avait été confirmé.
  //    L'adaptateur appelle les deux fonctions de la maison, et rien d'autre.
  "bestaetigungRepository.wocheBestaetigen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Ganze Woche");
    const tag = wocheVon(datumDes(eingabe, ctx));
    const week = await wocheLesen(tag);
    if (!week) return { monde: `la semaine ${tag} n'existe pas au plan` };
    const { conf, conf2 } = await bestaetigungRepository.list(tag);
    const statusMap = wochenStatus(week, conf, conf2);
    const faellige = faelligeVon(week, ma.name, statusMap, new Date(ctx.geste.uhr));
    const alleSchichten = alleSchichtenVon(week, ma.name);
    if (!faellige.length) return { monde: `aucune Schicht de ${ma.name} à confirmer dans la semaine ${tag} (${alleSchichten.length} au plan)` };
    return { args: [{ tag, name: ma.name, monday: week.monday, faellige, alleSchichten }],
      objekt: { tag, name: ma.name, anzahl: faellige.length } };
  },

  // ⑬ « ICH KOMME MIT » : la confirmation de réception d'un covoiturage.
  //    La porte prend TROIS arguments positionnels, dont le second déstructuré
  //    (`empfangBestaetigen(id, { maId, name }, akteur)`,
  //    fahrgemeinschaft/repository.js:1141). Et le geste ne donne pas d'id :
  //    il DÉCRIT la pièce entre accolades (« {id de la Fahrgemeinschaft
  //    Bestätigt VT2609-B06 Nürnberg du 2026-11-27 (m14 + m07 + m15)} »). Ce
  //    n'est pas de la prose à deviner : la description porte les deux
  //    identifiants que le monde connaît, la DATE et le CHANTIER, et c'est par
  //    eux que l'écran retrouve la pièce. L'adaptateur ne lit QUE ces deux
  //    repères ; si la description n'en porte aucun, le geste retourne à son lot.
  "fahrgemeinschaftenRepository.empfangBestaetigen": async (eingabe, ctx) => {
    const roh = String(eingabe.id || "");
    const beschrieben = /^\{.*\}$/.test(roh.trim());
    const datum = (roh.match(/\d{4}-\d{2}-\d{2}/) || [])[0] || eingabe.datum || ctx.tag;
    const bKurz = (roh.match(/\bB\d{2}\b/) || [])[0] || null;
    const baustelle = eingabe.baustelle || bKurz;
    const beide = [...(await fahrgemeinschaftRepository.liste()), ...(await fahrgemeinschaftenRepository.liste())];
    let fg = null;
    if (!beschrieben && roh) fg = beide.find((f) => f.id === roh) || null;
    if (!fg) {
      if (!baustelle) return { unspielbar: `Fahrgemeinschaft : le geste ne nomme ni id ni chantier (« ${roh.slice(0, 60)} »)` };
      const kandidaten = beide.filter((f) => f.datum === datum && memeBaustelle(f.baustelle, baustelle));
      if (!kandidaten.length) return { monde: `aucune Fahrgemeinschaft à ${baustelleName(baustelle)} le ${datum} au monde` };
      fg = kandidaten[kandidaten.length - 1];
    }
    const p = eingabe.person || {};
    const ma = p.maId || p.name ? maVon(p.maId || p.name) : maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Fahrgemeinschaft");
    return { args: [fg.id, { maId: ma.id, name: ma.name }, eingabe.akteur || ctx.akteur.name],
      objekt: { id: fg.id, maId: ma.id } };
  },

  // ⑭ LE STATUT D'UNE AUFGABE. Le geste la nomme tantôt par son id, tantôt
  //    par son TITRE, comme la carte de l'écran l'affiche. La porte veut l'id
  //    (koordination/repository.js:391, « Aufgabe nicht gefunden »).
  // 31.10.2026 · K1-M16-BAU — L'EMBAUCHE A UNE PORTE. `stammdaten.neuerMitarbeiterMitSpur`
  //    est exportée par src/modules/verwaltung/mitarbeiterAnlegen.js (la même fiche que « + Mitarbeiter »,
  //    sous une clef FIXE si le geste la nomme). Le geste nomme l'homme par `maId` (ou `id`) ; ses
  //    autres champs sont ceux que l'écran pose un à un. La session n'entre PAS dans la fiche : elle
  //    ne sert qu'à la garde (`stammGruppeDarf("mitarbeiter")`, celle du bouton).
  "stammdaten.neuerMitarbeiterMitSpur": async (eingabe) => {
    const { maId, id, ...felder } = eingabe || {};
    const kennung = id || maId || null;
    if (!felder.name) return { unspielbar: "Einstellung : le geste ne nomme pas la personne" };
    return { args: [{ ...(kennung ? { id: kennung } : {}), ...felder }], objekt: { id: kennung, name: felder.name } };
  },

  "koordinationRepository.todoStatus": async (eingabe, ctx) => {
    const { todos = [] } = await koordinationRepository.uebersicht({ drole: ctx.akteur.drole });
    const titre = eingabe.aufgabe || eingabe.titel || null;
    const t = eingabe.id ? todos.find((x) => x.id === eingabe.id)
      : titre ? todos.find((x) => String(x.titel || "") === titre)
        || todos.find((x) => String(x.titel || "").includes(String(titre).slice(0, 40)))
      : null;
    if (!t && !eingabe.id && !titre)
      return { unspielbar: "Koordination : le geste ne nomme ni id ni titre d'Aufgabe" };
    if (!t) return { monde: eingabe.id ? `aucune Aufgabe « ${eingabe.id} » au monde (${todos.length} au registre)`
      : `aucune Aufgabe « ${String(titre).slice(0, 50)} » au monde (${todos.length} au registre)` };
    return { args: [{ id: t.id, status: eingabe.status, wer: ctx.akteur.name, rolle: ctx.akteur.drole,
      nachbesserung: eingabe.nachbesserung, blockGrund: eingabe.blockGrund, nachweis: eingabe.nachweis,
      // 05.11.2026 — le motif du Wiederöffnen (aufgabe.js:483, « braucht:
      // grund ») passe ; l'adaptateur le jetait, la garde ne le voyait jamais.
      ...(eingabe.grund !== undefined ? { grund: eingabe.grund } : {}) }],
      objekt: { id: t.id, status: eingabe.status } };
  },
  // 05.11.2026 — LE RETRAIT D'UNE ORGANISATION ET LA LEVÉE D'UNE PRÜFUNG
  // SIGNENT PAR LA ROLLE DE SESSION, PAS PAR CE QUE LE CAHIER RECOPIE. Les
  // deux portes jugent `wer` (darfOrganisationZuruecknehmen,
  // darfPruefungAufheben, koordination/logic.js) ; l'écran passe toujours
  // `wer: akteur` (TeamleiterBereich.jsx:1561 et :689), et `akteur` est la
  // `drole` de la session (App.jsx:6076, `akteur={drole}`). Le cahier écrivait
  // `wer: "chefin"` en dur : le mauvais acteur (einsatzleiter) signait donc
  // « chefin » et passait — le banc accusait la porte d'un trou de droit
  // qu'elle n'a pas. Même règle pour les deux : la session l'emporte.
  "koordinationRepository.todoOrganisationZurueckziehen": async (eingabe, ctx) => {
    const e = eingabe || {};
    return { args: [{ id: e.id, wer: (ctx.akteur && ctx.akteur.drole) || e.wer || null, grund: e.grund }],
      objekt: { id: e.id } };
  },
  "koordinationRepository.todoPruefungAufheben": async (eingabe, ctx) => {
    const e = eingabe || {};
    return { args: [{ id: e.id, wer: (ctx.akteur && ctx.akteur.drole) || e.wer || null, grund: e.grund,
      ...(e.status ? { status: e.status } : {}) }], objekt: { id: e.id } };
  },

  // ============================================================
  //  LES ONZE ADAPTATEURS DE LA PHASE C (12.10.2026, « corrige tout »)
  //
  //  Mesure : 232 des 648 FAIL des 28 jours sont un « l'oracle attend ok, le
  //  banc obtient refus » dont le motif dit que la porte n'a pas TROUVÉ son
  //  objet, ou qu'un champ lui manque. Le geste, lui, nomme bien son objet,
  //  mais comme l'écran le montre : « nr 7 » pour une Anfrage, « M11 Sarah
  //  Collins » pour un conducteur, « VT2609 BE-Set » pour un article. Chaque
  //  adaptateur fait la traduction que l'écran fait, par la porte de lecture
  //  du module, et rien de plus.
  // ============================================================

  // ① LA DÉCISION SUR UNE ABSENCE (27 gestes, le plus lourd du lot). Le geste
  //    dit l'homme, le TYPE et le jour ; la porte veut l'id de la demande
  //    (abwesenheit/repository.js:136) et l'unique écrivain de sa clef.
  "abwesenheitTor.entscheiden": async (eingabe, ctx) => {
    const ma = personVon(eingabe.maId || eingabe.mitarbeiter || eingabe.antrag) || maDes(eingabe, ctx);
    const typ = eingabe.art || eingabe.typ || null;
    const liste = await abwesenheitTor.liste();
    const seine = liste.filter((a) => a && (!ma || a.mitarbeiterId === ma.id) && (!typ || a.typ === typ));
    if (!seine.length) return { monde: `aucune demande${typ ? ` « ${typ} »` : ""}${ma ? ` de ${ma.name}` : ""} au registre des absences (${liste.length} en tout)` };
    // Celle qui attend une décision d'abord ; sinon la dernière, car le même
    // clic rejoué sur une demande déjà tranchée est un geste réel.
    const offen = seine.filter((a) => a.status === "beantragt");
    const a = offen[offen.length - 1] || seine[seine.length - 1];
    const schreibe = async (l) => { await sSet(ABWESENHEIT_KEY, l); return true; };
    return { args: [{ id: a.id, status: eingabe.entscheidung || eingabe.status,
      grund: eingabe.grund || null, jetzt: new Date(ctx.geste.uhr).toISOString(), schreibe }],
      objekt: { id: a.id, status: eingabe.entscheidung || eingabe.status } };
  },

  // ①b 31.10.2026 · FEHLER 71 (b) — LA REPRISE PAR SON AUTEUR. Le geste dit
  //    l'homme et le TYPE ; la porte veut l'id de SA demande ouverte, son nom
  //    (`wer`), l'unique écrivain de la clef, et le schalter tel que le geste
  //    le porte (Standard AUS : sans `schalter: true`, la porte rend `aus`).
  "abwesenheitTor.zurueckziehen": async (eingabe, ctx) => {
    const ma = personVon(eingabe.maId || eingabe.mitarbeiter) || maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Abwesenheit");
    const typ = eingabe.art || eingabe.typ || null;
    const liste = await abwesenheitTor.liste();
    const seine = liste.filter((a) => a && a.mitarbeiterId === ma.id && (!typ || a.typ === typ));
    if (!seine.length) return { monde: `aucune demande${typ ? ` « ${typ} »` : ""} de ${ma.name} au registre des absences (${liste.length} en tout)` };
    const a = seine[seine.length - 1];
    const schreibe = async (l) => { await sSet(ABWESENHEIT_KEY, l); return true; };
    return { args: [{ id: a.id, wer: a.name || ma.name, grund: eingabe.grund || null,
      jetzt: new Date(ctx.geste.uhr).toISOString(), schreibe, schalter: eingabe.schalter === true }],
      objekt: { id: a.id, status: a.status } };
  },

  // ② ET ③ LE TANKBELEG. Le geste nomme l'Anfrage par son NUMÉRO ; la porte
  //    veut l'id de la transaction (repository.js:639) pour le dépôt, et l'id
  //    du Beleg (repository.js:1538) pour la vérification.
  "kraftstoffRepository.belegEinreichen": async (eingabe, ctx) => {
    // 05.11.2026 (lot S2) — la transaction déjà lue au Leitstand par le
    //  résolveur des gabarits : l'écran du Mitarbeiter envoie sur ELLE.
    if (typeof eingabe.transaktionId === "string" && eingabe.transaktionId && !beschreibungVon(eingabe.transaktionId) && !(eingabe.nr ?? eingabe.anfrage ?? eingabe.beleg))
      return { args: [{ ...ohneBasis(eingabe), maId: (maDes(eingabe, ctx) || {}).id || eingabe.maId || null }], objekt: { transaktionId: eingabe.transaktionId } };
    const r = await anfrageVonNummer(eingabe, ctx);
    if (r.monde || r.unspielbar) return r;
    const tx = r.a.transaktion || null;
    if (!tx || !tx.id) return { monde: `l'Anfrage nr ${r.nr} n'a pas de transaction : rien à quoi attacher un Beleg` };
    return { args: [{ maId: r.ma ? r.ma.id : null, transaktionId: tx.id,
      dateiId: `banc-${ctx.geste.id}`, belegBetrag: eingabe.betrag ?? eingabe.belegBetrag,
      ocrBetrag: eingabe.ocrBetrag ?? null, tankstelle: eingabe.tankstelle || "" }],
      objekt: { transaktionId: tx.id, nr: r.nr } };
  },
  "kraftstoffRepository.belegPruefen": async (eingabe, ctx) => {
    if (typeof eingabe.belegId === "string" && eingabe.belegId && !beschreibungVon(eingabe.belegId) && !(eingabe.nr ?? eingabe.anfrage ?? eingabe.beleg))
      return { args: [{ ...ohneBasis(eingabe), bearbeiter: ctx.akteur.name }], objekt: { belegId: eingabe.belegId } };
    const r = await anfrageVonNummer(eingabe, ctx);
    if (r.monde || r.unspielbar) return r;
    const b = r.a.beleg || null;
    if (!b || !b.id) return { monde: `l'Anfrage nr ${r.nr} ne porte aucun Tankbeleg à vérifier` };
    return { args: [{ belegId: b.id, betragFinal: eingabe.betrag ?? eingabe.betragFinal,
      ocrUebernommen: eingabe.ocrUebernommen ?? false, bearbeiter: ctx.akteur.name }],
      objekt: { belegId: b.id, nr: r.nr } };
  },

  // ③bis LE BAIL D'UN LOGEMENT (05.11.2026). La porte prend `(daten, akteur)`
  //    (unterkunft/repository.js:1407) et garde sa clef dans `daten`
  //    (`daten.clientRequestId`, repository.js:1428). L'écran la frappe
  //    toujours (UnterkunftVertraege.jsx:68 : `{ ...form, clientRequestId:
  //    neuRuf() }`) ; le chemin positionnel du banc passait `daten` SANS elle,
  //    et DOUBLE CLICK comme IDEMPOTENCE comptaient deux baux — un doublon
  //    qu'aucun doigt ne produit. Même geste, même clef : `lauf4:<geste.id>`.
  "unterkunftVertragRepository.anlegen": async (eingabe, ctx) => {
    const d = gabaritAufloesen(eingabe.daten || {}, ctx);
    const ruf = d.clientRequestId || (ctx.geste && ctx.geste.id ? `lauf4:${ctx.geste.id}` : null);
    return { args: [{ ...d, clientRequestId: ruf }, eingabe.akteur || (ctx.akteur && ctx.akteur.name) || null],
      objekt: { unterkunftId: d.unterkunftId } };
  },
  // ④ L'ACOMPTE D'UN LOGEMENT. La porte prend TROIS arguments positionnels
  //    (unterkunft/repository.js:1398) et le geste nomme la maison par son nom.
  // 05.11.2026 — LE PLAN ET LA CLARIFICATION D'UN BAIL. `planErzeugen(vertragId,
  // bisMonat, akteur)` (unterkunft/repository.js:1641) et `klaerung(id, an,
  // akteur, grund)` (l.1721) prennent des positions, et leur geste nomme le
  // BAIL (« <id du contrat de vt2609-uk-03, posé par …anlegen> »), que la
  // liste de la porte des paiements ne tient pas : « Vertrag nicht gefunden »,
  // « Zahlung nicht gefunden ». Le bail se lit au registre des baux, avec la
  // carte des maisons (même choix que les portes des baux) ; l'échéance a un
  // id DÉTERMINISTE `uz:<vertragId>:<monat>` (l.1607), que le geste écrit
  // autour de sa phrase.
  // 05.11.2026 — LES DÉCISIONS D'UNTERKUNFT ET LEURS CANDIDATS. Les portes
  // prennent `{ id, … }` (unterkunft/repository.js:1964, :1988, :2015) ; la
  // phrase (« <id de la Entscheidung wahl unterkunft au schritt gewaehlt,
  // posée par entscheidungFesthalten> », « <id du candidat posé par
  // kandidatHinzufuegen> ») se résolvait sur la liste la plus longue — une
  // décision RETIRÉE (« Diese Entscheidung wurde zurückgenommen ») ou aucune
  // (« Kandidat nicht gefunden »). Le banc lit la liste que la phrase nomme
  // (décisions ou candidats), garde ce qu'elle dit (wahl, schritt) et prend la
  // dernière vivante ; si aucune ne l'est plus, la dernière (l'onglet resté
  // ouvert clique la carte que le passage vient de changer).
  "unterkunftEntscheidungRepository.schrittSetzen": async (eingabe, ctx) => entscheidungTor(eingabe, ctx, "entscheidung"),
  "unterkunftEntscheidungRepository.rueckblickSetzen": async (eingabe, ctx) => entscheidungTor(eingabe, ctx, "entscheidung"),
  "unterkunftEntscheidungRepository.kandidatEntfernen": async (eingabe, ctx) => entscheidungTor(eingabe, ctx, "kandidat"),
  "unterkunftZahlungRepository.planErzeugen": async (eingabe, ctx) => {
    const e = eingabe || {};
    const roh = (ctx.geste && ctx.geste.eingabe) || {};
    const v = await vertragDerPhrase(roh.vertragId, e.vertragId);
    if (v.monde) return v;
    return { args: [v.id, e.bisMonat || null, e.akteur || (ctx.akteur && ctx.akteur.name) || null],
      objekt: { vertragId: v.id }, aufgeloest: v.aufgeloest };
  },
  "unterkunftZahlungRepository.klaerung": async (eingabe, ctx) => {
    const e = eingabe || {};
    const roh = String(((ctx.geste && ctx.geste.eingabe) || {}).id || e.id || "");
    const m = roh.match(/^uz:(.+):(\d{4}-\d{2})$/);
    let id = e.id; let aufgeloest = null;
    if (m && beschreibungVon(m[1])) {
      const v = await vertragDerPhrase(m[1], null);
      if (v.monde) return v;
      id = `uz:${v.id}:${m[2]}`; aufgeloest = v.aufgeloest;
    }
    return { args: [id, e.an ?? true, e.akteur || (ctx.akteur && ctx.akteur.name) || null, e.grund ?? null],
      objekt: { id }, ...(aufgeloest ? { aufgeloest } : {}) };
  },
  "unterkunftZahlungRepository.erfassen": async (eingabe, ctx) => {
    const nom = String(eingabe.unterkunft || eingabe.name || "").trim();
    const monat = eingabe.monat || String(datumDes(eingabe, ctx)).slice(0, 7);
    if (!nom) return { unspielbar: "Zahlung : le geste ne nomme pas le logement" };
    const zahlungen = await unterkunftZahlungRepository.liste();
    const haeuser = await unterkunftRepository.liste();
    const u = haeuser.find((h) => h.name === nom) || haeuser.find((h) => String(h.name || "").includes(nom));
    const z = zahlungen.find((x) => x && (x.monat === monat)
      && (u ? (x.unterkunftId === u.id || x.unterkunft === u.name) : String(x.unterkunft || "").includes(nom)));
    if (!z) return { monde: `aucune Zahlung de ${nom} pour ${monat} au registre (${zahlungen.length} en tout)` };
    // La clef du formulaire (règle 19, voir `hausTor#mitRuf`) : sans elle le
    // rejeu du banc DOUBLAIT l'argent (betragIst 700 → 1400), un doublon
    // qu'aucun écran ne produit — le formulaire frappe toujours sa clef.
    return { args: [z.id, { betrag: eingabe.betrag, bezahltAm: eingabe.bezahltAm || datumDes(eingabe, ctx),
      notiz: eingabe.notiz || "",
      clientRequestId: eingabe.clientRequestId || (ctx.geste && ctx.geste.id ? `lauf4:${ctx.geste.id}` : null) },
    ctx.akteur.name], objekt: { id: z.id, monat } };
  },

  // ⑤ LA FORMATION. Le geste écrit « art » là où la porte lit « thema », et
  //    donne un seul jour là où elle veut une période (schulungFehler).
  "verwaltungRepository.schulungSpeichern": async (eingabe, ctx) => {
    const ma = personVon(eingabe.maId || eingabe.mitarbeiter || eingabe.name) || maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Schulung");
    const von = eingabe.von || datumDes(eingabe, ctx);
    const thema = eingabe.thema || eingabe.art || eingabe.titel || null;
    if (!thema) return { unspielbar: "Schulung : le geste ne nomme pas le thème" };
    return { args: [{ id: eingabe.id || `banc-${ctx.geste.id}`, mitarbeiterId: ma.id, name: ma.name,
      thema, von, bis: eingabe.bis || von, stundenProTag: eingabe.stundenProTag ?? 8,
      kosten: eingabe.kosten ?? 0, bezahlt: eingabe.bezahlt || "offen", akteur: ctx.akteur.name }],
      objekt: { maId: ma.id, thema } };
  },

  // ⑤ bis · LE COMPTE DE CONGÉS (31.10.2026 · FEHLER 53). La porte veut trois
  //    POSITIONS — `urlaubSpeichern(maId, konto, akteur)`,
  //    verwaltung/repository.js:2000, exposée l.3529 — et sept des huit gestes
  //    du Drehbuch nomment bien `maId`. Le huitième nomme son homme
  //    « mitarbeiter », comme l'écran le montre ; il n'avait aucun adaptateur
  //    ici, et le défaut qui suit n'est pas le sien seul.
  //
  //    CE QUE LE BANC EN FAISAIT : `argumenteNachSignatur` exige que CHAQUE
  //    nom de paramètre se remplisse ; `maId` manquait, le repli « objet »
  //    prenait la main, et la porte recevait UN objet en PREMIER argument.
  //    `konto` valait donc `undefined`, et elle levait sur `konto.jahr`
  //    (l.2033). Le synonyme existait pourtant déjà, mais trop tard : la table
  //    `IDENTITAET` (l.976, « l'homme : mitarbeiter → son id ») n'est appliquée
  //    que par `mitSitzung`, c'est-à-dire sur les chemins « objet » et
  //    « sondage » — JAMAIS avant la lecture de la signature. Un geste qui
  //    nomme l'homme sous l'autre nom de la maison se dégradait ainsi en appel
  //    mal formé, en silence.
  //
  //    POURQUOI PERSONNE NE L'AVAIT VU : la garde refusait d'abord. Le QCM B7 b
  //    (Inhaber 30.10.2026) a donné à la Lohn le domaine `urlaubkonto`
  //    (roles.js:1746 ; carte `je`, repository.js:3608), la garde laisse
  //    passer, et l'appel mal formé est arrivé au corps pour la première fois.
  //    Le droit est juste et n'est pas touché : c'est l'appel qui était faux.
  //
  //    L'adaptateur rend donc à cette porte ce que ses pareilles ont déjà
  //    (règle D, « la maison, la chose, l'acteur ») : l'homme résolu sur le
  //    monde, et un `monde` NOMMÉ quand le monde ne le porte pas — le même
  //    verdict que les dix autres gestes de M16, dont le monde VT2609 ne
  //    construit pas la fiche.
  "verwaltungRepository.urlaubSpeichern": async (eingabe, ctx) => {
    const ma = personVon(eingabe.maId || eingabe.mitarbeiter || eingabe.maName) || maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Urlaubskonto");
    const konto = eingabe.konto && typeof eingabe.konto === "object" ? eingabe.konto : null;
    if (!konto) return { unspielbar: "Urlaubskonto : le geste ne porte pas le compte (jahr, anspruch, uebertrag)" };
    return { args: [ma.id, konto, ctx.akteur.name], objekt: { maId: ma.id, jahr: konto.jahr ?? null } };
  },

  // ⑤ ter · LE PASSAGE D'ANNÉE DU MÊME COMPTE (31.10.2026 · nachlauf FEHLER
  //    53). La SŒUR de la porte ci-dessus, sur le MÊME domaine `urlaubkonto`
  //    (carte `je`, verwaltung/repository.js:3608, qui les nomme toutes les
  //    deux) et avec la même forme : trois POSITIONS —
  //    `urlaubJahrUebernehmen(maId, jahr, akteur)`, repository.js:2144,
  //    exposée l.3532. Elle n'avait pas d'adaptateur non plus.
  //
  //    LE CORPUS : sept gestes appellent cette porte. SIX nomment `maId`
  //    (« m03 ») et passaient donc par la lecture de signature — mesuré,
  //    `modus: "signature"`, sur 2026-11-26 z570/z572/z573/z894/z928,
  //    2026-11-27 z509 et 2026-12-04 z446. Le SEPTIÈME,
  //    2027-01-04|verwaltung|urlaub-jahreswechsel|M01#regression, nomme son
  //    homme « mitarbeiter » et ne nomme aucun acteur : `maId` ne se
  //    remplissait pas, le repli « objet » prenait la main.
  //
  //    ET CELLE-CI EST PIRE QUE SA SŒUR, parce qu'elle NE LÈVE PAS.
  //    `urlaubSpeichern` jetait sur `konto.jahr`, et un jet se voit. Ici la
  //    garde `if (!maId) throw` (l.2145) ne mord pas — un OBJET est vrai ;
  //    l'objet sert ensuite de clef dans `(S.urlaubKonto || {})[maId]`
  //    (l.2148), ne trouve rien, et l.2149 rend posément
  //    `{ uebernommen: 0, konto: null }`. Mesuré sur la ligne de preuve du
  //    04.01.2027 : `aufruf.modus: "objet"`, cette rückgabe exacte, et
  //    `ergebnis: ok`. LE REGISTRE A DONC INSCRIT « ok » POUR UNE PORTE QUI
  //    N'A RIEN FAIT, et aucune colonne ne pouvait le dire : un silence qui
  //    passe pour un succès ne se distingue pas d'un vrai passage d'année.
  //
  //    LES SIX AUTRES NE PERDENT RIEN, et ce n'est pas une espérance : par la
  //    signature, `akteur` est un champ de SESSION (SITZUNGSFELD, l.871), donc
  //    le nom que le geste écrit lui-même n'a jamais été celui qui part à la
  //    porte. Les trois positions sont les mêmes des deux côtés. La
  //    contre-épreuve est JOUÉE sur le 26.11, qui en porte cinq.
  "verwaltungRepository.urlaubJahrUebernehmen": async (eingabe, ctx) => {
    const ma = personVon(eingabe.maId || eingabe.mitarbeiter || eingabe.maName) || maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Urlaubskonto");
    const jahr = +eingabe.jahr || null;
    if (!jahr) return { unspielbar: "Urlaubskonto : le geste ne nomme pas l'année que l'on ouvre" };
    return { args: [ma.id, jahr, ctx.akteur.name], objekt: { maId: ma.id, jahr } };
  },

  // ⑥ ET ⑦ LE RETOUR DE MATÉRIEL. Le geste nomme l'article par son nom (la
  //    porte veut son id, material/repository.js:1458) ; la décision se prend
  //    sur l'id de la Rückgabe (l.1510), et le geste la nomme par son objet.
  "materialRepository.rueckgabeEinreichen": async (eingabe, ctx) => {
    const a = await artikelVonNamen(eingabe);
    if (a.monde || a.unspielbar) return a;
    const ma = personVon(eingabe.maId || eingabe.maName || eingabe.mitarbeiter) || maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Rückgabe");
    return { args: [{ artikelId: a.artikel.id, baustelle: baustelleName(eingabe.baustelle),
      menge: eingabe.menge, maId: ma.id, maName: ma.name,
      fotoId: eingabe.fotoId || (eingabe.foto ? `banc-${ctx.geste.id}` : null),
      fotoName: eingabe.fotoName || eingabe.foto || null,
      notiz: eingabe.notiz || null, zustand: eingabe.zustand || null }],
      objekt: { artikelId: a.artikel.id, maId: ma.id } };
  },
  "materialRepository.rueckgabeEntscheiden": async (eingabe, ctx) => {
    const { rueckgaben = [], inventar = [] } = await materialRepository.uebersicht();
    const nom = String(eingabe.artikel || "").trim();
    const art = nom ? inventar.find((x) => x.name === nom) : null;
    const ma = personVon(eingabe.maId || eingabe.maName) || null;
    const offen = rueckgaben.filter((r) => r && r.status === "pruefung"
      && (!art || r.artikelId === art.id) && (!ma || r.maId === ma.id));
    const r = offen[offen.length - 1]
      || rueckgaben.filter((x) => (!art || x.artikelId === art.id) && (!ma || x.maId === ma.id)).pop();
    if (!r) return { monde: `aucune Rückgabe${nom ? ` de « ${nom} »` : ""}${ma ? ` de ${ma.name}` : ""} au registre (${rueckgaben.length} en tout)` };
    // Le geste dit « freigeben » ou « annehmen » là où la porte lit
    // « akzeptiert » (l.1508 n'en accepte que deux).
    const MOT = { freigeben: "akzeptiert", annehmen: "akzeptiert", akzeptiert: "akzeptiert",
      ablehnen: "abgelehnt", abgelehnt: "abgelehnt" };
    const status = MOT[String(eingabe.entscheidung || eingabe.status || "").toLowerCase()] || null;
    if (!status) return { unspielbar: `Rückgabe : « ${eingabe.entscheidung || eingabe.status} » n'est ni une acceptation ni un refus (material/repository.js:1508)` };
    // 05.11.2026 — LE RÔLE QUE L'ÉCRAN PASSE. MaterialVerfolgung.jsx:653 appelle
    //  la porte avec `rolle: drole` ; la garde (materialRechtFehler,
    //  repository.js:161) lit ce rôle. L'adaptateur le laissait tomber : la
    //  porte refusait « Nur die Materialverwaltung … » au Material lui-même
    //  (dix gestes de la course 8), et WRONG ACTOR / LIVE RIGHT REMOVED
    //  passaient sur un refus que n'importe quel rôle aurait reçu. La session
    //  (rôle, droits vivants) entre comme pour toute porte à objet ; un rôle
    //  ou des droits que le geste nomme lui-même l'emportent.
    const roh = { id: r.id, status, wer: ctx.akteur.name, notiz: eingabe.notiz || eingabe.grund || null };
    for (const k of ["rolle", "schreibRechte"]) if (Object.prototype.hasOwnProperty.call(eingabe, k)) roh[k] = eingabe[k];
    return { args: [mitSitzung(roh, ctx)], objekt: { id: r.id, status } };
  },

  // ⑧ L'AFFECTATION D'UN COÛT. Le geste nomme la position par sa désignation ;
  //    la porte veut son id (statistik/repository.js:250, « Kosten-ID fehlt »).
  "statistikRepository.zuordnungSetzen": async (eingabe, ctx) => {
    const nom = String(eingabe.bezeichnung || eingabe.kosten || "").trim();
    const u = await statistikRepository.uebersicht();
    const liste = u.eigeneKosten || [];
    const k = eingabe.kostenId ? liste.find((x) => x.id === eingabe.kostenId)
      : nom ? liste.find((x) => String(x.bezeichnung || "") === nom)
        || liste.find((x) => String(x.bezeichnung || "").includes(nom.slice(0, 24)))
      : null;
    if (!k && !eingabe.kostenId && !nom)
      return { unspielbar: "Statistik : le geste ne nomme ni id ni désignation de position de coûts" };
    if (!k) return { monde: `aucune position de coûts « ${nom.slice(0, 40)} » au registre (${liste.length} en tout)` };
    return { args: [{ kostenId: k.id, status: eingabe.art || eingabe.status || "manuell",
      baustelle: eingabe.baustelle ? baustelleName(eingabe.baustelle) : null,
      akteur: ctx.akteur.name, drole: ctx.akteur.drole, datum: datumDes(eingabe, ctx),
      kategorie: eingabe.kategorie || null }], objekt: { kostenId: k.id } };
  },

  // ⑨ ET ⑩ LE COVOITURAGE DE LA SEMAINE 3. Le conducteur s'écrit « M11 Sarah
  //    Collins » (fgFehler, logic.js:1390, veut un objet) et la Fahrt se nomme
  //    par sa ligne d'écran (« date · chantier · conducteur »).
  //    ATTENTION, DEUX REGISTRES ET DEUX FORMES. `fahrgemeinschaftenRepository`
  //    (clef `state:fahrgn`) prend le conducteur en OBJET (`fgFehler`,
  //    logic.js:1390) ; `fahrgemeinschaftRepository` (clef `state:fahrg`, les
  //    « Fahrten ») prend `fahrerId` et `fahrerName` à plat (`fahrtFehler`,
  //    logic.js:188) et lit en plus le PARC pour ses deux contrôles : le
  //    véhicule doit exister (`fahrzeugPruefen`, repository.js:80) et son
  //    conducteur avoir un permis valide (`fuehrerscheinPruefen`). L'écran
  //    passe ces deux listes ; le banc les lit au parc, il ne les invente pas.
  //    J'avais écrit UNE forme pour les deux portes : cinq gestes du 12.12 se
  //    faisaient refuser « Fahrer ist Pflicht » alors que l'adaptateur avait
  //    bien trouvé Sarah Collins.
  "fahrgemeinschaftRepository.anlegen": async (eingabe, ctx) => {
    const fahrer = personVon(eingabe.fahrer);
    if (!fahrer) return { monde: `aucun conducteur « ${eingabe.fahrer} » dans le monde` };
    const { fahrzeuge = [], fuehrerscheine = {} } = await fuhrparkRepository.uebersicht();
    const kenn = (String(eingabe.fahrzeug || "").match(/[A-Z]{1,3}-[A-Z]{1,2} ?\d+/) || [null])[0];
    const fz = kenn ? (await fahrzeugFinden(kenn)).f || null : null;
    const daten = { datum: datumDes(eingabe, ctx), baustelle: baustelleName(eingabe.baustelle),
      fahrerId: fahrer.id, fahrerName: fahrer.name,
      fahrzeugId: fz ? fz.id : null, fahrzeuge, fuehrerscheine,
      abfahrtOrt: eingabe.abfahrtOrt || eingabe.treffpunkt || "",
      abfahrtZeit: eingabe.abfahrtZeit || eingabe.uhrzeit || "",
      zielOrt: eingabe.zielOrt || null,
      plaetze: eingabe.plaetze ?? null,
      mehrfahrzeugGrund: eingabe.mehrfahrzeugGrund || eingabe.grund || null,
      rolle: ctx.akteur.drole, schreibRechte: null };
    return { args: [daten, ctx.akteur.name],
      objekt: { datum: daten.datum, baustelle: daten.baustelle, fahrerId: fahrer.id } };
  },
  "fahrgemeinschaftRepository.einsteigen": async (eingabe, ctx) => {
    const ma = personVon(eingabe.mitfahrer || eingabe.maId) || maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Einsteigen");
    const t = String(eingabe.fahrt || "");
    const datum = (t.match(/\d{4}-\d{2}-\d{2}/) || [])[0] || eingabe.datum || ctx.tag;
    const bKurz = (t.match(/\bB\d{2}\b/) || [])[0] || eingabe.baustelle || null;
    const beide = [...(await fahrgemeinschaftRepository.liste()), ...(await fahrgemeinschaftenRepository.liste())];
    const kandidaten = beide.filter((f) => f.datum === datum && (!bKurz || memeBaustelle(f.baustelle, bKurz)));
    if (!kandidaten.length) return { monde: `aucune Fahrt${bKurz ? ` à ${baustelleName(bKurz)}` : ""} le ${datum} au monde (${beide.length} en tout)` };
    const f = kandidaten[kandidaten.length - 1];
    return { args: [f.id, { maId: ma.id, name: ma.name, rolle: ctx.akteur.drole, schreibRechte: null }, ctx.akteur.name],
      objekt: { id: f.id, maId: ma.id } };
  },

  // ⑪ L'HEURE CONSTATÉE. La porte veut l'identité de la Schicht (`sid`, `tag`,
  //    `person`) et sa CLEF D'ORT (zeitbefund/repository.js:373-375) ; le geste
  //    nomme l'homme « Léa Martin (M08) » et le chantier par son nom.
  "zeitbefundRepository.istSetzen": async (eingabe, ctx) => {
    const ma = personVon(eingabe.person || eingabe.maId || eingabe.mitarbeiter) || maDes(eingabe, ctx);
    if (!ma) return { monde: `aucun Mitarbeiter « ${eingabe.person} » dans le monde` };
    const datum = eingabe.tag || datumDes(eingabe, ctx);
    const r = await einsatzFinden({ maId: ma.id, baustelle: eingabe.baustelle, datum,
      schicht: eingabe.schicht || null });
    if (r.monde) return r;
    return { args: [{ sid: r.e.id, tag: datum, person: ma.name, ort: r.e.id,
      von: eingabe.von, bis: eingabe.bis, pause: eingabe.pause ?? null,
      abgleich: eingabe.abgleich || null, planNetto: eingabe.planNetto ?? null,
      akteur: ctx.akteur.name, rolle: ctx.akteur.drole, kanal: eingabe.kanal || "einsatzleiter" }],
      objekt: { sid: r.e.id, person: ma.name } };
  },

  // LES TROIS PORTES POSITIONNELLES DU PLAN (13.10.2026). `writeIndex(tags)`,
  // `praesenzSetzen(tag, kasten)` et `praesenzVerlassen(tag)` prennent leurs
  // arguments UN PAR UN (src/data/repositories/planung.js:194, :1003, :1039) et
  // passent par `mitWache`, donc ma lecture de signature déclinait et le geste
  // tombait dans le passage par OBJET. Conséquence mesurée : `plan:index` a
  // reçu `{ tags, akteur, drole, rolle, schreibRechte }` au lieu de la liste
  // des semaines, mon banc a corrompu le monde de tous les jours suivants, et
  // 150 gestes `schicht-setzen` ont buté sur cette corruption.
  "planungRepository.writeIndex": async (eingabe) => {
    const tags = Array.isArray(eingabe.tags) ? eingabe.tags
      : Array.isArray(eingabe.wochen) ? eingabe.wochen : null;
    // Le geste qui ne nomme PAS la liste ne dit pas quel index écrire : c'est
    // à lui qu'elle manque, et l'inventer écrirait un plan que personne n'a
    // demandé. On garde l'index tel qu'il est et on le dit.
    if (!tags) return { unspielbar: `le geste ne nomme pas la liste des semaines (attendu « tags »), et l'index du plan ne s'invente pas : ${Object.keys(eingabe).join(", ") || "aucun champ"}` };
    return { args: [tags], objekt: { wochen: tags.length } };
  },
  "planungRepository.praesenzSetzen": async (eingabe, ctx) => {
    const tag = eingabe.tag || eingabe.woche || wocheVon(ctx.tag);
    if (typeof tag !== "string") return { unspielbar: "le geste ne nomme pas la semaine par son libellé (« 23.11-29.11.26 »)" };
    return { args: [tag, eingabe.kasten ?? ""], objekt: { tag, kasten: eingabe.kasten ?? "" } };
  },
  "planungRepository.praesenzVerlassen": async (eingabe, ctx) => {
    const tag = eingabe.tag || eingabe.woche || wocheVon(ctx.tag);
    if (typeof tag !== "string") return { unspielbar: "le geste ne nomme pas la semaine par son libellé (« 23.11-29.11.26 »)" };
    return { args: [tag], objekt: { tag } };
  },

  "sonstigeAntraegeRepository.antragStellen": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Antrag");
    const a = { typ: eingabe.typ, name: ma.name, mitarbeiterId: ma.id, betrag: eingabe.betrag };
    if (eingabe.id) a.id = eingabe.id;
    if (eingabe.grund !== undefined) a.grund = eingabe.grund;
    return { args: [a], objekt: { maId: ma.id, typ: a.typ } };
  },
  "sonstigeAntraegeRepository.antragBearbeiten": async (eingabe, ctx) => {
    const ma = maDes(eingabe, ctx);
    if (!ma) return maFehltMotif(eingabe, ctx, "Antrag");
    const { antraege = [] } = await sonstigeAntraegeRepository.uebersicht();
    const seine = antraege.filter((a) => a.mitarbeiterId === ma.id && a.typ === eingabe.typ);
    const offen = seine.filter((a) => ["beantragt", "pruefung", "rueckfrage"].includes(a.status));
    // 05.11.2026 — l'id nommé d'abord : la carte de l'écran porte son Antrag
    //  (même raison que antragLoeschen, plus haut).
    const direkt = typeof eingabe.id === "string" && eingabe.id ? (antraege.find((x) => x && x.id === eingabe.id) || { id: eingabe.id }) : null;
    // La demande ouverte d'abord ; sinon la dernière (le même clic rejoué sur une demande déjà tranchée).
    const a = direkt || offen[offen.length - 1] || seine[seine.length - 1];
    if (!a) return { monde: `aucune demande « ${eingabe.typ} » de ${ma.name}` };
    return {
      args: [{ id: a.id, status: eingabe.status, notiz: eingabe.notiz, bearbeitetVon: ctx.akteur.name, darfEntscheiden: true }],
      objekt: { id: a.id },
    };
  },

  // ------------------------------------------------------------
  //  `dokumentAblaufMelden` : `mitarbeiter` N'EST PAS « QUI », C'EST
  //  L'EFFECTIF. (15.10.2026, chantier ③)
  // ------------------------------------------------------------
  //  QUATRE GESTES MORTS, tous sur la même levée — `(mitarbeiter || []).map
  //  is not a function` — et l'un d'eux compté FAIL contre l'app alors que la
  //  faute est ici. Les quatre : les contrôles des 26.11, 30.11 et 04.12, et
  //  le geste v3 du 01.12 (« le document de M06 expire le 02.12 »).
  //
  //  CE QUE J'AURAIS CRU, ET QUI EST FAUX. Le geste écrit `mitarbeiter:
  //  "M06"` ; la réparation évidente est d'envelopper la chaîne dans une
  //  liste. JOUÉ AVEC LE MONDE DU 30.11 CHARGÉ, le monde remis avant CHAQUE
  //  essai (la remise est fidèle : deux poses sans porte entre elles rendent
  //  la même empreinte) :
  //
  //      ["M06"]  (aucun homme du monde)   geprueft=9 gesendet=9 anMitarbeiter=0
  //      ["m06"]  (l'id que le monde porte) geprueft=9 gesendet=9 anMitarbeiter=0
  //      ["pas-un-homme-du-monde"]          geprueft=9 gesendet=9 anMitarbeiter=0
  //      rien du tout (le défaut [])        geprueft=9 gesendet=9 anMitarbeiter=0
  //      [l'OBJET m06 du monde]             geprueft=9 gesendet=9 anMitarbeiter=1
  //      les quinze OBJETS (m01..m15)       geprueft=9 gesendet=9 anMitarbeiter=2
  //      les 120 OBJETS du monde            geprueft=9 gesendet=9 anMitarbeiter=9
  //
  //  Envelopper la chaîne aurait donné un VERT QUI NE PROUVE RIEN : l'id juste
  //  et l'id faux et le vide font le même travail. `mitarbeiter` n'est pas un
  //  filtre — les neuf documents sont contrôlés et les neuf cloches sonnent
  //  quoi qu'on passe. La seule chose qu'il déplace est la cloche PERSONNELLE.
  //
  //  LA CAUSE, LUE À LA SOURCE : `laeuftAbListe` (verwaltung/logic.js:545) en
  //  fait `new Map((mitarbeiter || []).map((m) => [m.id, m]))`. La porte veut
  //  des FICHES, pas des identifiants : d'une chaîne elle lit `.id ===
  //  undefined`, et la liste entière se replie sur rien — exactement comme []. 
  //
  //  DONC LE BANC PASSE L'EFFECTIF, ET IL NE L'INVENTE PAS. C'est ce que la
  //  maison passe elle-même, aux deux seuls endroits qui appellent cette
  //  porte : `VerwaltungBereich.jsx:2852` donne `ma`, l'effectif du composant,
  //  et `App.jsx:3736` donne `stammdaten.mitarbeiter`. Personne ne SAISIT ce
  //  champ : il est du contexte, comme l'acteur et son rôle, et il se lit par
  //  le lecteur de la maison (« stammdatenLesen »), pas par une liste recopiée.
  //
  //  CE QUE LE BANC NE DÉCIDE PAS, ET QUI SE DIT AU LIEU DE SE TAIRE. Les
  //  trois contrôles écrivent « {les quinze Mitarbeiter des Stammdaten, m01 à
  //  m15} » : de la PROSE là où une valeur va, et le monde en porte 120 (les
  //  15 du VT2609 et 105 fiches de garniture, présentes dès la veille du
  //  premier jour — la graine de démo, pas ma saleté). Lire cette prose comme
  //  « les quinze » serait le banc décidant ce que le geste a voulu dire :
  //  même refus qu'aux lectures écartées, et ici il change le compte (2
  //  cloches au lieu de 9). Le banc passe donc l'effectif TEL QUE L'ÉCRAN LE
  //  PASSE, et `aufgeloest` écrit ce qu'il a passé et ce qu'il a laissé
  //  tomber — pour que le relecteur voie les deux.
  //
  //  ET UN GESTE QUI S'EST EXPRIMÉ GARDE SA VOIX : s'il porte déjà des fiches
  //  (des objets à `.id`), elles passent verbatim. Même règle que
  //  `checkinBuchen` plus haut.
  // ------------------------------------------------------------
  //  LES PORTES D'AVIS : L'ENVELOPPE N'EST PAS LA CLOCHE (15.10.2026)
  // ------------------------------------------------------------
  //  Demandé par la coordination sur la mesure de D1 (`l4c-d1`, `2965e9032`),
  //  qui propose UNE LIGNE : `"notificationsRepository.sende": (e) => [e.n]`.
  //  MESURÉ AVANT DE LA POSER, sur cette tête, geste par geste du 26.11 :
  //
  //    sende     {n} · {n,basis} · {n,_zweitesOnglet}  modus=einzig
  //              arg[0] = { id, an, typ, prioritaet, titel, text, ziel }
  //    sendeAlle {liste} · {liste,basis} · {liste,_…}  modus=einzig
  //              arg[0] = le tableau d'avis
  //    sende     {mitarbeiter, now}                    modus=objet
  //              arg[0] = { mitarbeiter, now, akteur, drole, rolle, schreibRechte }
  //
  //  DONC L'ENVELOPPE N'ATTEINT PLUS `sende` DEPUIS LE CORRECTIF ⑥ : les six
  //  gestes bien formés reçoivent l'avis NU, avec son `an`. La ligne proposée
  //  serait sans effet sur eux — et NUISIBLE sur le septième, dont l'eingabe ne
  //  porte aucun `n` : `[e.n]` lui passerait `undefined`, c'est-à-dire la perte
  //  de l'information de ce que le geste avait envoyé. La mesure de D1 a dû
  //  être prise sur une tête sans ⑥ ; sa CAUSE était juste, son remède est en
  //  retard d'un correctif.
  //
  //  CE QUE CET ADAPTATEUR AJOUTE, ET QUI N'EST PAS UN DOUBLON DE ⑥ : ⑥ est une
  //  règle GÉNÉRALE qui tombe juste ici par chance de forme ; elle ne dit rien
  //  quand la forme manque. Les gestes qui NOMMENT une porte d'avis en portant
  //  l'eingabe d'une AUTRE porte tombaient en `objet`, et l'app rangeait
  //  l'enveloppe sous un identifiant fabriqué (`nx-<temps>-<hasard>`) — un
  //  geste compté « ok » alors que RIEN de ce qu'il prétendait mesurer n'avait
  //  été mesuré. Ils reçoivent désormais un INJOUABLE NOMMÉ : le banc ne
  //  fabrique pas une cloche à partir du formulaire d'une autre porte, et il
  //  dit lequel, pour que l'auteur du geste le corrige au lieu de le découvrir.
  //
  //  Quatre des cinq sont des contrôles `ohne-s3` : c'est une règle du
  //  générateur, pas cinq accidents, et c'est là que le correctif de fond va.
  // ------------------------------------------------------------
  //  DEUX PORTES QUI MOURAIENT D'UN ROUGE D'OUTIL (15.10.2026)
  // ------------------------------------------------------------
  //  Relevées en classant les BLOCKED : sur 1 963 cellules « le geste a été
  //  refusé », 1 949 portaient un motif de la maison et QUATORZE une erreur JS.
  //  Un refus causé par mon outil n'est pas un refus de l'app, et le compter
  //  juste aurait blanchi une faute d'instrument. En voici deux familles ; je
  //  ne leur invente PAS leur donnée, je nomme ce qui manque.
  //
  //  ① `verwaisteBaustellendatenBereinigen(weeks = [], { wer, drole })` — quatre
  //  cellules sur `(weeks || []).flatMap is not a function`. Le geste écrit :
  //      "weeks": "props.data?.weeks — les semaines ACTUELLEMENT CHARGÉES par
  //                l'écran au moment du clic (DiagnoseView.jsx:902), pas
  //                nécessairement toute l'histoire du plan"
  //  DE LA PROSE LÀ OÙ UN TABLEAU VA — et une prose qui dit elle-même qu'elle
  //  n'est PAS toute l'histoire du plan. Lire le plan du monde à sa place
  //  serait choisir un ensemble que le geste a explicitement refusé de nommer,
  //  et ce geste EFFACE les données de chantiers orphelins : se tromper
  //  d'ensemble ici n'est pas une imprécision. Le banc le dit et ne joue pas.
  //
  //  ② `stammdatenSchreiben(sd, { schreiben, drole })` — deux cellules sur
  //  « Cannot destructure property 'schreiben' of 'undefined' ». Le geste porte
  //  `{ mitarbeiter: "M13 Piotr Zieliński", feld: "Telefon", neu: "…" }` : la
  //  DESCRIPTION D'UNE SAISIE À L'ÉCRAN, pas les deux arguments de la porte.
  //  Bâtir `sd` reviendrait à relire tout le blob Stammdaten, y appliquer le
  //  champ et le réécrire — c'est-à-dire REFAIRE L'ÉCRAN dans le banc. Ce
  //  geste appartient à une recette d'écran, pas à un appel de porte, et le
  //  motif le dit pour que son auteur le range là.
  "baustelleCascade.verwaisteBaustellendatenBereinigen": async (eingabe, ctx) => {
    const w = eingabe.weeks;
    if (Array.isArray(w)) return { args: [w, { wer: ctx.akteur.name, drole: ctx.akteur.drole }], objekt: { wochen: w.length } };
    return { unspielbar: `le geste décrit les semaines au lieu de les porter (« weeks » vaut ${typeof w === "string" ? `« ${String(w).slice(0, 60)}… »` : JSON.stringify(w)}), et ce geste EFFACE des données : le banc ne choisit pas à sa place l'ensemble des semaines à balayer.` };
  },
  "lohnsaetze.stammdatenSchreiben": async (eingabe) => {
    const sd = eingabe.sd;
    if (sd && typeof sd === "object") return { args: [sd, { schreiben: true, drole: eingabe.drole || null }], objekt: { felder: Object.keys(sd).length } };
    const champs = Object.keys(eingabe || {}).filter((k) => k !== "basis" && k !== "_zweitesOnglet");
    return { unspielbar: `le geste décrit une saisie à l'écran (${champs.map((c) => `« ${c} »`).join(", ") || "aucun champ"}) au lieu de porter le bloc « sd » que la porte écrit : bâtir ce bloc reviendrait à refaire l'écran dans le banc. Ce geste demande une recette d'écran, pas un appel de porte.` };
  },
  // 05.11.2026 · train 18 — LA BASCULE PFLICHT PREND UNE CIBLE OPTIONNELLE.
  //  `dokumentTypPflichtUmschalten(id, akteur, pflicht)` (repository.js:663) :
  //  `pflicht` booléen est la cible que l'écran pose ; absente, la porte
  //  bascule sur l'état écrit (n°402, appelants historiques). Le remplissage
  //  par signature exigeait le champ sur le geste et retombait sinon sur
  //  modus:objet — la porte recevait un objet en guise d'id. L'adaptateur
  //  remplit `id` et `akteur` par les mêmes règles que la signature, et passe
  //  la cible SEULEMENT si le geste la porte en booléen : sans elle, la porte
  //  bascule, et la preuve le dit.
  "verwaltungRepository.dokumentTypPflichtUmschalten": async (eingabe, ctx) => {
    const e = eingabe || {};
    const ziel = typeof e.pflicht === "boolean" ? e.pflicht : undefined;
    const args = argumenteNachSignatur(null, { ...e, pflicht: ziel }, ctx);
    if (!args) return { unspielbar: "la signature (id, akteur, pflicht) ne se remplit pas : le geste ne nomme pas le Dokumenttyp (« id »)" };
    return { args, objekt: { id: args[0] },
      aufgeloest: ziel === undefined
        ? "le geste ne porte pas de cible « pflicht » : la porte bascule sur l'état écrit (n°402)"
        : `cible « pflicht » du geste : ${ziel}` };
  },

  "notificationsRepository.sende": async (eingabe) => avisTor(eingabe, "n", (v) => v && typeof v === "object" && !Array.isArray(v)),
  "notificationsRepository.sendeAlle": async (eingabe) => avisTor(eingabe, "liste", Array.isArray),

  // 05.11.2026 · LA LIVRAISON PSA ET SA REPRISE, DÉSIGNÉES COMME À L'ÉCRAN.
  //  L'écran passe l'id de la ligne cliquée : `vw.psaBestellungLiefern(b.id)`
  //  (VerwaltungBereich.jsx:2743) et `vw.psaLieferungStornieren({ id: b.id,
  //  grund, akteur, drole: rolle })` (:2933). Les gestes de fiche portent
  //  l'id, ils passent tels quels. Les gestes du Drehbuch v3 du 08.12
  //  (« psa-liefern », « psa-lieferung-zuruecknehmen ») ne nomment que l'écran,
  //  le montant et le mois : la ligne est celle que ces faits désignent dans
  //  le magasin de la porte — une Bestellung « bestellt » de ce montant et de
  //  ce mois pour livrer ; la dernière livrée pour reprendre. Aucune ligne
  //  ne répond : `monde`, nommé, jamais une ligne au hasard.
  "verwaltungRepository.psaBestellungLiefern": async (eingabe, ctx) => {
    if (eingabe.id) return { args: [eingabe.id], objekt: { id: eingabe.id } };
    const S = await ctx.tor.objekt.uebersicht();
    const monat = eingabe.monat || String(ctx.tag || "").slice(0, 7);
    const b = [...(S.psaBestellungen || [])].reverse().find((x) => x && x.status !== "geliefert"
      && (eingabe.betrag == null || Math.round(+x.betrag * 100) === Math.round(+eingabe.betrag * 100))
      && String(x.datum || "").slice(0, 7) === monat);
    if (!b) return { monde: `aucune PSA-Bestellung non livrée de ${eingabe.betrag ?? "?"} € datée de ${monat} au magasin` };
    return { args: [b.id], objekt: { id: b.id }, aufgeloest: `Bestellung non livrée de ${b.betrag} € du ${b.datum}` };
  },
  "verwaltungRepository.psaLieferungStornieren": async (eingabe, ctx) => {
    const akteur = eingabe.akteur || (ctx.akteur && ctx.akteur.name) || null;
    const drole = eingabe.drole || (ctx.akteur && ctx.akteur.drole) || null;
    if (eingabe.id) return { args: [{ id: eingabe.id, grund: eingabe.grund, akteur, drole }], objekt: { id: eingabe.id } };
    const S = await ctx.tor.objekt.uebersicht();
    const b = (S.psaBestellungen || []).filter((x) => x && x.status === "geliefert")
      .sort((x, y) => String(x.geliefertAm || "").localeCompare(String(y.geliefertAm || ""))).pop();
    if (!b) return { monde: "aucune PSA-Bestellung livrée au magasin : rien à reprendre" };
    return { args: [{ id: b.id, grund: eingabe.grund, akteur, drole }], objekt: { id: b.id }, aufgeloest: `dernière Bestellung livrée (${b.geliefertAm})` };
  },
  "verwaltungRepository.dokumentAblaufMelden": async (eingabe, ctx) => {
    const jetzt = eingabe.now || eingabe.jetzt || (ctx.geste && ctx.geste.uhr) || null;
    const now = jetzt ? new Date(jetzt) : new Date();
    const eigen = Array.isArray(eingabe.mitarbeiter)
      && eingabe.mitarbeiter.every((m) => m && typeof m === "object" && m.id);
    if (eigen) {
      return { args: [{ mitarbeiter: eingabe.mitarbeiter, now }],
        objekt: { effektiv: eingabe.mitarbeiter.length },
        aufgeloest: `le geste porte ses ${eingabe.mitarbeiter.length} fiche(s), le banc les passe telles quelles` };
    }
    const sd = await stammdatenLesen();
    const effektiv = (sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : []).filter((m) => m && m.id);
    // Un monde SANS effectif ne se corrige pas en silence : la porte rendrait
    // « zéro cloche personnelle » et ce zéro ressemblerait à un fait de l'app.
    if (!effektiv.length)
      return { monde: "le monde ne porte aucun Mitarbeiter dans `app:stammdaten` : la porte n'a pas d'effectif à qui rattacher un document" };
    const tombe = eingabe.mitarbeiter === undefined ? null
      : typeof eingabe.mitarbeiter === "string" ? eingabe.mitarbeiter
        : JSON.stringify(eingabe.mitarbeiter).slice(0, 80);
    return {
      args: [{ mitarbeiter: effektiv, now }],
      objekt: { effektiv: effektiv.length },
      aufgeloest: `effectif du monde lu par « stammdatenLesen » (${effektiv.length} fiches), comme l'écran le passe`
        + (tombe === null ? "" : ` ; le geste écrivait « ${tombe} » dans ce champ — ce n'est pas un argument de cette porte, et le banc ne le lit pas`),
    };
  },
};

/**
 * Les arguments d'un appel. Rend { args, modus, nachlauf?, objekt? } ou
 * { monde } quand le monde ne porte pas l'objet du geste.
 */
// ------------------------------------------------------------
//  UNE ENTRÉE QUI DÉCRIT SA DONNÉE AU LIEU DE LA PORTER (13.10.2026)
// ------------------------------------------------------------
//  Les gestes de contrôle écrivent souvent leur identifiant en PROSE :
//  « <id de l'Aushang rendu par erstellen> », « {transaktionId} », « <id de la
//  Zahlung de 350 € posée par zahlungErfassen> ». Mesuré sur le Drehbuch :
//  1 032 gestes portent au moins une entrée de cette forme, et 426 d'entre eux
//  se font refuser par la porte avec « Anschlag nicht gefunden », « Transaktion
//  nicht gefunden » : le banc passait la PHRASE comme identifiant.
//
//  CE QUE FAIT L'ÉCRAN, ET DONC CE QUE FAIT LE BANC. Personne ne tape un
//  identifiant à l'écran : on clique la ligne qu'on vient de créer. Le banc
//  demande donc à la porte ELLE-MÊME la liste qu'elle tient (sa méthode de
//  lecture, par convention `uebersicht`, `liste`, `list`, `alle`) et prend le
//  dernier enregistrement, filtré par ce que la phrase NOMME (un homme M07,
//  un chantier B05, un montant, un nom entre guillemets). C'est une
//  inférence du banc, pas une donnée du geste : elle est donc ÉCRITE dans la
//  preuve (`aufruf.aufgeloest`), pour qu'un relecteur sache quel
//  enregistrement a été choisi et sur quelle phrase.
//
//  ET QUAND RIEN NE RÉPOND : le geste devient NICHT_SPIELBAR avec sa phrase
//  en motif, jamais MONDE. Le monde ne manque de rien ici ; c'est le GESTE
//  qui ne nomme pas sa donnée, et c'est à son auteur de la nommer.
// ------------------------------------------------------------
const BESCHREIBUNG = /^\s*[<{][^>}]{3,}[>}]\s*$/;
const LESE_METHODEN = ["uebersicht", "liste", "list", "alle", "laden", "lesen"];
/** 05.11.2026 — les Ausgaben que chaque bouton du Journal Material vise (voir `listeDerTor`). */
const JOURNAL_AUSGABE = Object.freeze({
  ausgabeStornieren: (b) => !b.storniert,
  stornoAufheben: (b) => !!b.storniert,
  fehlschlagVerbuchen: (b) => !b.fehlgeschlagen && !b.storniert,
  fehlschlagAufheben: (b) => !!b.fehlgeschlagen,
});

/** Le champ porte-t-il un identifiant ? (`id`, `transaktionId`, `projektId`) */
const istIdFeld = (k) => /(^|[a-z])Id$|^id$/.test(String(k));

/** Une entrée qui DÉCRIT au lieu de porter : la phrase, ou null. */
export function beschreibungVon(v) {
  return typeof v === "string" && BESCHREIBUNG.test(v) ? v.trim() : null;
}

/** La liste que la porte tient : son tableau le plus fourni, ou null. */
async function listeDerTor(tor, feld = null, phrase = "") {
  const o = tor && tor.objekt;
  if (!o) return null;
  for (const m of LESE_METHODEN) {
    if (typeof o[m] !== "function") continue;
    let r = null;
    try { r = await o[m](); } catch { continue; }
    if (Array.isArray(r)) return r;
    // 05.11.2026 — LES QUATRE PORTES DU JOURNAL MATERIAL VISENT UNE LIGNE
    //  D'AUSGABE (`S.bewegungen.find(…)` puis `typ !== "ausgabe"` → « Ausgabe
    //  nicht gefunden », material/repository.js:1373, :1698, :2385). Leur
    //  méthode ne nomme aucune liste : la phrase se cherchait dans le tableau
    //  le plus long, le journal d'audit, et le banc passait l'id d'une ligne
    //  d'audit (course 8 : 35 cellules). Le Journal (MaterialVerfolgung.jsx:
    //  497, :757) n'offre chaque bouton que sur les Ausgaben dans l'état qui le
    //  permet : on cherche là, et seulement là.
    const zeile = r && Array.isArray(r.bewegungen) && tor && JOURNAL_AUSGABE[tor.methode];
    if (zeile) return r.bewegungen.filter((b) => b && b.typ === "ausgabe" && zeile(b));
    if (r && typeof r === "object") {
      // 05.11.2026 — LA LISTE QUE LE CHAMP NOMME, PAS LA PLUS LONGUE. Une
      //  porte qui rend plusieurs listes (Kraftstoff : anfragen, transaktionen,
      //  belege, bewegungen, rueckzahlungen, lohnabzuege, belegverluste) se
      //  lisait par sa liste la plus longue : `belegId` se cherchait parmi les
      //  demandes. Le champ (`anfrageId` → `anfragen`, `verlustId` →
      //  `belegverluste`) choisit sa liste quand elle existe.
      // Le champ `id` ne nomme rien : c'est la MÉTHODE qui nomme sa liste
      // (`todoNachricht` → todos, `berichtGelesen` → berichte, `zielStatus` →
      // ziele), quand la porte en tient plusieurs.
      const methStamm = tor && typeof tor.methode === "string" ? (tor.methode.match(/^[a-z]+/) || [])[0] : null;
      // 05.11.2026 — LE NOM COMPOSÉ DE LA MÉTHODE AVANT SON PREMIER MOT.
      //  `dokumentTypPflichtUmschalten` se lisait par « dokument » : la liste
      //  `maDokumente` (240 pièces) répondait, et la phrase « {typ:…} »
      //  choisissait UNE PIÈCE pour un Dokumenttyp — « Dokumenttyp nicht
      //  gefunden », fabriqué par le banc. Le nom composé (`dokumentTyp` →
      //  `dokumentTypen`) est pris quand il nomme EXACTEMENT une liste.
      //  Une porte qui n'agit QUE sur le Papierkorb (`…Wiederherstellen`,
      //  `…EndgueltigLoeschen` : « nicht im Papierkorb ») se lit sur l'étagère
      //  du Papierkorb de cette liste (`dokumentTypenPapierkorb`,
      //  `kostenPapierkorb`), là où elle cherche elle-même. C'est la PORTE qui
      //  décide, pas la phrase : la même entrée sert à l'aller et à son inverse
      //  (le Rückweg de `dokumentTypLoeschen` est `dokumentTypWiederherstellen`).
      const methStamm2 = feld === "id" && tor && typeof tor.methode === "string" ? ((tor.methode.match(/^[a-z]+[A-Z][a-z]+/) || [])[0] || "").toLowerCase() : "";
      const korb = feld === "id" && tor && /Wiederherstellen|Endgueltig/.test(String(tor.methode || ""));
      if (methStamm2 || korb) {
        const arr2 = Object.entries(r).filter(([, v]) => Array.isArray(v)).map(([n, v]) => [n.toLowerCase(), v]);
        const formenVon = (st) => (st ? [st, st + "e", st + "en", st + "n", st + "s"] : []);
        for (const st of korb ? [methStamm2, methStamm] : [methStamm2]) {
          const genau2 = arr2.filter(([n]) => formenVon(st).some((f) => n === (korb ? f + "papierkorb" : f)));
          if (genau2.length === 1) return genau2[0][1];
        }
        // Hors Papierkorb, une liste et son Papierkorb (`kostenPositionen`,
        // `kostenPapierkorb`) répondaient TOUTES DEUX au premier mot : la
        // lecture retombait sur la liste la plus longue de la porte (240
        // pièces de la Personalakte pour une Kostenposition). L'étagère du
        // Papierkorb n'est pas la liste vivante.
        if (!korb && methStamm) {
          const lebend = arr2.filter(([n]) => n.startsWith(methStamm) && !n.endsWith("papierkorb"));
          const mitKorb = arr2.filter(([n]) => n.startsWith(methStamm) && n.endsWith("papierkorb"));
          if (lebend.length === 1 && mitKorb.length) return lebend[0][1];
        }
      }
      const stamm = feld && feld !== "id" ? String(feld).replace(/Id$/, "").toLowerCase() : (methStamm && methStamm.length >= 3 ? methStamm : null);
      if (stamm) {
        const arr = Object.entries(r).filter(([, v]) => Array.isArray(v)).map(([n, v]) => [n.toLowerCase(), v]);
        const formen = [stamm, stamm + "e", stamm + "en", stamm + "n", stamm + "s"];
        const genau = arr.filter(([n]) => formen.includes(n));
        if (genau.length === 1) return genau[0][1];
        const teil = arr.filter(([n]) => formen.some((f) => n.endsWith(f)) || n.startsWith(stamm));
        if (teil.length === 1) return teil[0][1];
      }
      const tableaux = Object.values(r).filter(Array.isArray);
      if (tableaux.length) return tableaux.sort((a, b) => b.length - a.length)[0];
    }
  }
  return null;
}

// ------------------------------------------------------------
//  QUATRE OCTETS QUI RENDAIENT DEUX FILTRES MUETS (15.10.2026)
// ------------------------------------------------------------
//  Trouvé par la SECONDE fenêtre K2, reproduit ici avant d'être cru. Les deux
//  motifs ci-dessous ne portaient pas `\b` (la limite de mot) mais l'OCTET
//  0x08, un vrai RECUL — `cat -v` l'affiche `^H`. À l'exécution, le motif
//  contre « <id de la Belegung de M10 dans vt2609-uk-01> » rend **false**,
//  là où une vraie limite de mot rend **true**. Aucun des 86 fichiers du
//  Drehbuch ne porte d'octet 0x08 : rien ne pouvait jamais correspondre.
//
//  CE N'EST PAS UNE FAUTE DES DEUX FENÊTRES : les deux octets sont identiques
//  sur `origin/v2-socle` (train 74) et sur `4f70dd84c`. Ils viennent du socle.
//
//  CE QU'ILS COÛTAIENT, mesuré sur les gestes que le banc JOUE : sur 904
//  valeurs en phrase dans un champ d'identifiant, **859 étaient choisies À
//  L'AVEUGLE** — `hinweise` rendait un objet vide, donc `satzWaehlen` tombait
//  sur `pool = liste` et prenait LE DERNIER ENREGISTREMENT. Seuls le montant
//  en € et le nom entre guillemets mordaient encore. **Le filtre par homme,
//  le seul que `passt` utilisait, n'a donc jamais fonctionné.**
//  Les quatre octets rendus en récupèrent **352** ; **507** restent aveugles
//  pour une autre cause (la phrase ne nomme ni homme, ni chantier, ni montant,
//  ni nom entre guillemets), et celle-là ne se corrige pas par un octet.
/** Ce que la phrase nomme : un homme, un chantier, un montant, un nom. */
function hinweise(phrase) {
  const h = {};
  const m = phrase.match(/\bM(\d\d)\b/i); if (m) h.maId = `m${m[1]}`;
  const b = phrase.match(/\bB(\d\d)\b/); if (b) h.baustelle = `B${b[1]}`;
  // La maison, par la clef du cahier ou par son nom. JAMAIS par un identifiant
  // du monde : ils sont tirés au hasard à chaque construction du J0 (`rid()`),
  // mesuré — fe0e68f3… puis 40907e1b… en une heure.
  const uk = phrase.match(/vt2609-uk-\d+/i); if (uk) h.hausClef = uk[0].toLowerCase();
  const un = phrase.match(/VT2609-U\d+(?:\s+[A-ZÄÖÜ][\wäöüß.-]*)*/); if (un) h.hausName = un[0].trim();
  const g = phrase.match(/(\d[\d.,]*)\s*€/); if (g) h.betrag = Number(g[1].replace(/\./g, "").replace(",", "."));
  const n = phrase.match(/[«"]([^»"]{3,40})[»"]/); if (n) h.name = n[1];
  // 05.11.2026 : « {typ:NOM} » et « {typ:NOM, au Papierkorb} » nomment un
  // Dokumenttyp par son NOM (le registre des types n'a pas d'autre clef
  // lisible) ; sans cet indice, la phrase prenait le dernier type de la liste.
  // Même forme pour une Kostenposition, nommée par sa `bezeichnung` :
  // « {kosten:Verpflegung VT2609-B01 Frankfurt · LAUF 4 essai, au Papierkorb} ».
  const ty = phrase.match(/^\s*\{(?:typ|kosten):\s*([^,}]{3,80})/i); if (ty && !h.name) h.name = ty[1].trim();
  // 05.11.2026 : le DÉBUT nommé (« von 2026-12-15 », « commençant le
  // 2026-11-01 ») départage deux contrats d'une même maison.
  const v = phrase.match(/\b(?:von|commençant le|ab|débutant le)\s+(\d{4}-\d{2}-\d{2})\b/i); if (v) h.von = v[1];
  return h;
}

/** De « belegungId » aux noms de collection que l'enregistrement hôte pourrait
 *  porter. Le champ `id` ne nomme rien : c'est la liste de la porte elle-même. */
function sammlungsNamen(feld) {
  const stem = String(feld || "").replace(/Id$/, "");
  if (!stem || stem === "id") return [];
  return [`${stem}en`, `${stem}e`, `${stem}s`, stem];
}

/** LA LISTE QUE LA PORTE TIENT NE RÉPOND PAS TOUJOURS AU CHAMP QU'ON RÉSOUT,
 *  et c'est la vraie cause des « nicht gefunden » : pour
 *  `unterkunftRepository.nachfassBestaetigen`, la seule méthode de lecture est
 *  `liste()`, qui rend les MAISONS — le champ `belegungId` recevait donc
 *  l'identifiant d'une MAISON, et le refus était fabriqué par le banc. On prend
 *  donc À PLAT la collection que le champ NOMME, chaque enregistrement gardant
 *  son HÔTE pour qu'un indice de maison puisse filtrer. Rend null quand le
 *  champ ne nomme aucune collection portée : on garde alors la liste de la
 *  porte, c'est-à-dire le comportement d'avant. */
function sammlungAus(liste, feld) {
  for (const nom of sammlungsNamen(feld)) {
    const paires = [];
    for (const wirt of liste || []) {
      const t = wirt && wirt[nom];
      if (Array.isArray(t)) for (const satz of t) if (satz && typeof satz === "object") paires.push({ satz, wirt });
    }
    if (paires.length) return { paires, nom };
  }
  return null;
}

/** L'enregistrement que la phrase désigne : le dernier qui tient ses indices. */
// ------------------------------------------------------------
//  UN INDICE NE FILTRE QUE CE QUI PEUT LUI RÉPONDRE (14.10.2026, après la
//  réparation des quatre octets)
// ------------------------------------------------------------
//  `hinweise` extrait quatre indices et `passt` n'en lisait que deux : le
//  chantier et le nom étaient calculés puis jetés. Mesuré sur les gestes
//  joués, après la réparation des octets : 45 valeurs filtraient déjà,
//  **197 gagnent un filtre qui AGIT** (la phrase nomme un homme, et `passt`
//  lit `maId`), **155 recouvrent un indice INERTE** (la phrase ne nomme qu'un
//  chantier : elles prennent toujours le dernier enregistrement, en ayant
//  désormais l'air filtrées), et **507 ne portent aucun indice**.
//
//  LA RÈGLE QUI TIENT TOUT LE RESTE : un indice ne filtre que les
//  enregistrements qui PEUVENT lui répondre. Un enregistrement sans aucun
//  champ de chantier n'est pas écarté par un indice de chantier. Sans cette
//  règle, faire servir les deux indices rejetterait en masse des
//  enregistrements qui ne savent pas répondre — et l'auteur avait peut-être
//  laissé ces deux indices de côté pour cette raison même.
//
//  CE QUE CE CORRECTIF FERA MONTER, et il faut le lire dans ce sens : des
//  « dernier de la liste au hasard » deviennent des NICHT_SPIELBAR honnêtes,
//  parce que `satzWaehlen` rend `null` quand des indices existent sans
//  candidat. Les injouables montent, et c'est un PROGRÈS : un geste qui jouait
//  sur le mauvais enregistrement pouvait rendre un VERT.
//
//  CE QUE JE NE CONSTRUIS PAS, et je le nomme : « une Belegung » et « une
//  AUTRE Belegung » (deux gestes voisins du 27.11) restent indiscernables —
//  les distinguer demanderait de se souvenir du choix précédent. Ces deux-là
//  sont NON MESURÉS, ni verts ni rouges.
// 24.10.2026 · LOT GS③ (fichier de K2 — écrit avec l'ordre « corrige tous les
// rouges », et signalé à la coordination) : UNE MAISON SE DÉSIGNE AUSSI PAR
// L'IDENTIFIANT QU'ELLE PORTE, PAS SEULEMENT PAR SON NOM.
// `hausKarte` existe trente lignes plus haut et traduit déjà la clef du cahier
// (« vt2609-uk-03 ») vers l'identifiant réel du monde ; `passt` ne s'en servait
// pas. Il comparait un NOM de maison à `wirt.name`, `x.unterkunft`, `x.haus` —
// trois champs qu'un CONTRAT ne porte pas : un Vertrag porte `unterkunftId` et
// `partner` (unterkunft/repository.js:1356-1357). La seule chose que `passt`
// savait lire sur lui était son `betrag`, qui CHANGE entre les deux jambes d'un
// Rückweg par construction — d'où le relevé du 24.10 :
// « vertraege[1].betrag : 1000 → 700 » là où le contrat posé par `anlegen`
// porte 700. Le banc jugeait la porte sur le mauvais contrat.
// La carte est passée en argument parce que `satzWaehlen` est synchrone et que
// `hausKarte` lit le monde : c'est l'appelant (`beschreibungenAufloesen`, déjà
// asynchrone) qui l'éveille, et seulement quand la phrase porte une clef.
function satzWaehlen(liste, phrase, feld = "id", karte = null) {
  const h = hinweise(phrase);
  const sous = sammlungAus(liste, feld);
  const paires = sous ? sous.paires : (liste || []).map((satz) => ({ satz, wirt: null }));
  const vide = (v) => v === undefined || v === null || v === "";
  const repond = (champs) => champs.some((v) => !vide(v));
  const passt = ({ satz: x, wirt }) => {
    if (!x || typeof x !== "object") return false;
    if (h.maId) {
      // 24.10.2026 · LOT GS③ — ESSAI RETIRÉ APRÈS MESURE, relevé gardé.
      // Une Fahrgemeinschaft ne porte ni `maId` ni `mitarbeiterId` : elle porte
      // `fahrerId` et `mitfahrer: [{ maId, name }]`
      // (fahrgemeinschaft/repository.js:141 et :298). L'indice d'homme est donc
      // INERTE sur elle, et les phrases écrites exprès pour la désigner
      // (« … du 2026-11-30 (m13 + m12) ») tombent sur « le dernier des
      // candidats ». J'ai ajouté ces champs ; rejoué sur les 16 jours, cela a
      // rendu INJOUABLES vingt-cinq gestes de la famille `fahrgemeinschaft`
      // (empfangBestaetigen, empfangZurueckziehen, mitfahrtAbsagen,
      // ablehnungAufheben, statusSetzen, bestaetigungAufheben, einsteigen) pour
      // ZÉRO cellule gagnée : quand l'homme nommé n'est passager d'AUCUN
      // candidat, tous sont écartés, `satzWaehlen` rend `null`, et le geste
      // meurt AVANT l'adaptateur de la porte — or `empfangBestaetigen` a un
      // adaptateur écrit exprès pour cette phrase, qui la résout par la DATE et
      // le CHANTIER. Le filtre juste tuait donc le résolveur juste.
      // CE QU'IL FAUDRAIT, et ce n'est pas un champ de plus : que `satzWaehlen`
      // puisse rendre « je ne sais pas choisir » SANS tuer le geste, pour que
      // l'adaptateur de la porte ait sa chance. C'est une couture de
      // `argumenteBauen`, à mesurer par K2 — pas un ajout de dix caractères.
      const champs = [x.mitarbeiterId, x.maId, x.person, x.personId];
      if (repond(champs) && !champs.some((v) => String(v || "").toLowerCase() === h.maId)) return false;
    }
    if (h.betrag != null) {
      const champs = [x.betrag, x.belegBetrag, x.summe];
      const b = champs.find((v) => typeof v === "number");
      if (b != null && Math.round(b * 100) !== Math.round(h.betrag * 100)) return false;
      if (b == null && repond(champs)) return false;
    }
    // Le chantier, par le CODE que les deux côtés ont en commun :
    // `memeBaustelle` sait qu'un chantier de la semaine 3 ne se résout pas en
    // nom complet, et comparer deux noms résolus manquait toute sa semaine.
    if (h.baustelle) {
      const champs = [x.baustelle, x.baustelleName, x.chantier, wirt && wirt.baustelle];
      if (repond(champs) && !champs.some((v) => !vide(v) && memeBaustelle(v, h.baustelle))) return false;
    }
    if (h.von) {
      const champs = [x.von, x.beginn, x.ab];
      if (repond(champs) && !champs.some((v) => !vide(v) && String(v).slice(0, 10) === h.von)) return false;
    }
    // Le nom entre guillemets : égal, ou l'un contient l'autre.
    if (h.name) {
      const champs = [x.name, x.bezeichnung, x.titel];
      const cherche = h.name.trim().toLowerCase();
      const dit = (v) => { const t = String(v).trim().toLowerCase(); return t === cherche || t.includes(cherche) || cherche.includes(t); };
      if (repond(champs) && !champs.some((v) => !vide(v) && dit(v))) return false;
    }
    // La maison : sur l'enregistrement, ou sur son hôte. La clef du cahier
    // passe par la DÉCLARATION du monde, jamais par un identifiant.
    if (h.hausClef || h.hausName) {
      // D'abord par l'identifiant, quand l'enregistrement le porte : c'est
      // exact, là où la comparaison de noms est une ressemblance.
      const vraie = h.hausClef && karte && karte.get(h.hausClef);
      if (vraie) {
        const ids = [x.unterkunftId, x.hausId, wirt && wirt.id];
        if (repond(ids) && !ids.some((v) => !vide(v) && String(v) === String(vraie.id))) return false;
      }
      const attendu = (h.hausClef && SCHLUESSEL_HAUS.get(h.hausClef)) || h.hausName || null;
      // 24.10.2026 · LOT GS③ — ESSAI RETIRÉ APRÈS MESURE, et le relevé reste
      // écrit ici pour que personne ne le retente en croyant l'inventer.
      // J'ai ajouté `x.name` à cette liste quand il nomme lui-même une maison,
      // en croyant que c'était la cause d'une suppression de maison du 26.11.
      // DEUX CHOSES L'ONT DÉMENTI. ① Le geste qui supprime VT2609-U01 Mannheim
      // à 13:07 ce jour-là est un geste de COUVERTURE D'ÉCRAN qui porte la clef
      // EN CLAIR (`id: "vt2609-uk-01"`) : aucune phrase à résoudre, donc aucun
      // rapport avec `passt` — j'avais lu la FICHE de la porte au lieu de la
      // PREUVE du geste, et la fiche nomme une autre maison que le geste.
      // ② Rejoué sur les 16 jours, l'ajout n'a rien gagné et a fait monter les
      // gestes qui « décrivent leur donnée sans que le magasin la rende »
      // (315 au socle → 349), parce qu'un enregistrement écarté fait rendre
      // `null` à `satzWaehlen` et tue le geste AVANT l'adaptateur qui, lui,
      // savait le résoudre. Un correctif sans gain mesuré ne se garde pas.
      const champs = [wirt && wirt.name, x.unterkunft, x.haus];
      if (attendu && repond(champs)) {
        const a = attendu.toLowerCase();
        const dit = (v) => { const t = String(v).trim().toLowerCase(); return a === t || a.includes(t) || t.includes(a); };
        if (!champs.some((v) => !vide(v) && dit(v))) return false;
      }
    }
    return true;
  };
  const candidats = paires.filter(passt);
  // 18.10.2026 · train 4 — UNE PHRASE À CONTRAINTES QUE L'EXTRACTEUR N'A PAS
  // SU TRADUIRE NE CHOISIT PAS « N'IMPORTE QUEL ENREGISTREMENT ». Mesuré sur
  // le 03.12 : « {id d'un article PORTANT au moins un mouvement ou une
  // Rückgabe de novembre…} » ne rend aucun indice (`hinweise` ne parle ni
  // chantier ni nom), le repli prenait donc LE DERNIER de la liste
  // (std-buero-schrank, zéro mouvement) — et la porte, correctement gardée
  // (R1-14), passait : le banc accusait materialRepository.inventarLoeschen
  // d'un trou de verrou qu'il n'a pas. Même doctrine que le pavé ci-dessus :
  // un choix qu'on ne sait pas faire ne se fait pas — l'essai devient
  // injouable, avec sa phrase, et l'injouable honnête vaut mieux qu'un
  // verdict joué sur le mauvais objet.
  // Les marqueurs retenus sont ceux d'une SUBORDONNÉE de contrainte (portant,
  // dont, au moins, jamais) — pas les prépositions courantes (« avec », « déjà »,
  // « en statut ») qui vivent aussi dans des phrases que le repli résolvait
  // bien ; élargir se fera au prochain cas mesuré, pas d'avance.
  const CONTRAINTE = /\b(portant|dont|au moins|jamais)\b/i;
  if (!Object.keys(h).length && CONTRAINTE.test(String(phrase || ""))) return null;
  const pool = candidats.length ? candidats : (Object.keys(h).length ? [] : paires);
  if (!pool.length) return null;
  const choisi = pool[pool.length - 1];
  if (!sous) return choisi.satz;
  return { ...choisi.satz, _sammlung: sous.nom, _hote: (choisi.wirt && choisi.wirt.name) || null };
}

/** 05.11.2026 — « {dokument:mNN/Typ[, archivé…|, créé par l'essai]} » : la
 *  pièce de l'homme mNN dont le type porte ce nom, dans le magasin de la
 *  porte (`uebersicht`, verwaltung/repository.js). Une phrase qui dit la
 *  pièce archivée (« archivé », « entfernt », « Papierkorb ») la cherche parmi
 *  les pièces retirées (`deletedAt`), sinon parmi les vivantes ; la dernière
 *  posée gagne. Rend `undefined` quand la phrase n'a pas cette forme ou que la
 *  porte ne tient pas ce magasin (le résolveur ordinaire reprend), `null`
 *  quand aucune pièce ne répond (la phrase reste ouverte, nommée). */
async function dokumentAusPhrase(ctx, phrase) {
  const m = String(phrase || "").match(/^\s*\{dokument:\s*(m\d\d)\s*\/\s*([^,}]+?)\s*(?:,([^}]*))?\}\s*$/i);
  if (!m) return undefined;
  const o = ctx && ctx.tor && ctx.tor.objekt;
  if (!o || typeof o.uebersicht !== "function") return undefined;
  let S = null;
  try { S = await o.uebersicht(); } catch { return undefined; }
  if (!S || !Array.isArray(S.maDokumente) || !Array.isArray(S.dokumentTypen)) return undefined;
  const typName = m[2].trim().toLowerCase();
  const typen = [...S.dokumentTypen, ...(S.dokumentTypenPapierkorb || [])].filter((t) => t && String(t.name || "").trim().toLowerCase() === typName);
  const ids = new Set(typen.map((t) => t.id));
  const archiviert = /archiv|entfernt|papierkorb|retir/i.test(m[3] || "");
  const kandidaten = S.maDokumente.filter((d) => d && String(d.mitarbeiterId || "").toLowerCase() === m[1].toLowerCase()
    && ids.has(d.typId) && (archiviert ? !!d.deletedAt : !d.deletedAt));
  // « remise au dossier » : la pièce que le retour vient de rendre (la plus
  // récente `wiederhergestelltAm`), pas la dernière du tableau.
  if (!archiviert && /remis|rendu|wiederhergestellt/i.test(m[3] || "")) {
    const rendus = kandidaten.filter((d) => d.wiederhergestelltAm).sort((x, y) => String(x.wiederhergestelltAm).localeCompare(String(y.wiederhergestelltAm)));
    return rendus.length ? rendus[rendus.length - 1] : null;
  }
  return kandidaten.length ? kandidaten[kandidaten.length - 1] : null;
}

/** Remplace chaque entrée qui DÉCRIT un identifiant par l'identifiant réel.
 *  Rend { eingabe, aufgeloest[], offen[] } : `offen` nomme ce qui n'a pas pu
 *  se résoudre, et c'est au geste qu'il manque, pas au monde. */
export async function beschreibungenAufloesen(eingabe, ctx, torName = null) {
  const e = eingabe || {};
  const aufgeloest = []; const offen = []; const welt = []; const abgelehnt = [];
  let liste = null; let gelesen = false; let listeFeld = null;
  let karte = null; let karteGelesen = false;
  const sortie = { ...e };
  for (const [k, v] of Object.entries(e)) {
    const phrase = beschreibungVon(v);
    if (!phrase || !istIdFeld(k)) continue;
    // 05.11.2026 (lot S2) — LE RÉSOLVEUR DES GABARITS, D'ABORD. Il lit le
    //  monde par les portes de lecture du module, dans la SESSION du geste,
    //  et ne choisit que ce que le gabarit nomme (gabarit-aufloesen.mjs).
    //  `undefined` : pas de son ressort, le résolveur d'ici reprend.
    // « <même id> », « <le MEME fil> » (l'entrée d'un second onglet ou d'un
    //  rejeu) : le gabarit que l'entrée PRINCIPALE du geste porte au même
    //  champ, résolu de la même façon.
    // 07.11.2026 (M4, INS-RESOLVEUR-DATEIID) — « {dateiId} » : la clef du
    //  FICHIER, que l'écran frappe lui-même au dépôt (MeineAnfragen.jsx
    //  `dateiIds()`, BaustellenPostfach.jsx `fileId = uid()`). Elle ne se lit
    //  nulle part au monde (gabarit-aufloesen.mjs la laisse, par dessein) : le
    //  banc la frappe comme l'écran, par geste et par rang — la même au double
    //  clic et au rejeu, une autre pour un autre geste.
    const form0 = k === "dateiId" ? gabaritLesen(phrase) : null;
    if (form0 && form0.art === "platzhalter" && form0.feld === "dateiId" && ctx && ctx.geste && ctx.geste.id) {
      const id = form0.rang > 1 ? `lauf4-datei:${ctx.geste.id}#${form0.rang}` : `lauf4-datei:${ctx.geste.id}`;
      sortie[k] = id; aufgeloest.push({ feld: k, phrase, gewaehlt: id, gabarit: "la clef du fichier que l'écran frappe au dépôt" });
      continue;
    }
    const roh0 = ctx && ctx.geste && ctx.geste.eingabe ? beschreibungVon(ctx.geste.eingabe[k]) : null;
    const ziel = /^<\s*(?:le\s+)?m[êe]me\b/i.test(phrase) && roh0 && roh0 !== phrase ? roh0 : phrase;
    const g = torName ? await gabaritImMonde({ torName, feld: k, phrase: ziel, eingabe: e,
      sitzung: ctx && ctx.akteur ? { name: ctx.akteur.name, drole: ctx.akteur.drole } : null,
      gesteId: ctx && ctx.geste ? ctx.geste.id : null, hilfen: { einsatzFinden, personVon } }) : undefined;
    if (g && g.id != null) { sortie[k] = g.id; aufgeloest.push({ feld: k, phrase, gewaehlt: g.id, gabarit: g.wahl }); continue; }
    // Une porte qui a son ADAPTATEUR garde sa chance : il relit la phrase
    // brute (`ctx.geste.eingabe`) par ses propres indices (la date et le
    // chantier d'une Fahrgemeinschaft, le numéro d'une Anfrage). Le relevé du
    // lot GS③ l'a mesuré : un filtre juste qui tue le geste AVANT l'adaptateur
    // tue aussi le résolveur juste. Le refus du gabarit n'arrête donc que les
    // portes sans adaptateur ; les autres suivent la voie d'avant.
    const mitAdapter = !!(AUFRUFER[torName] || SELBST_AUFLOESEND.has(torName));
    if (g && g.monde && !mitAdapter) { welt.push({ feld: k, phrase, motif: g.monde }); continue; }
    if (g && g.refus && !mitAdapter) { abgelehnt.push({ feld: k, phrase, motif: g.refus }); continue; }
    // Si la voie d'avant échoue AUSSI, c'est le constat du gabarit qui est
    // rendu (ce que la lecture a vu), plus la phrase nue.
    const befund = g && (g.monde || g.refus) ? g : null;
    const offenOderBefund = () => {
      if (befund && befund.monde) welt.push({ feld: k, phrase, motif: befund.monde });
      else if (befund && befund.refus) abgelehnt.push({ feld: k, phrase, motif: befund.refus });
      else offen.push({ feld: k, phrase });
    };
    if (!gelesen || (k !== "id" && listeFeld !== k)) { liste = await listeDerTor(ctx && ctx.tor, k, phrase); gelesen = true; listeFeld = k; }
    // La carte des maisons ne se lit que si la phrase nomme une clef : une
    // lecture du parc par geste serait payée par tous pour servir 138 d'entre eux.
    if (!karteGelesen && /vt2609-uk-\d/i.test(phrase)) { karte = await hausKarte(); karteGelesen = true; }
    // 05.11.2026 : une pièce de la Personalakte se nomme par son homme et
    // son TYPE (« {dokument:m15/Aufenthaltstitel und Arbeitserlaubnis,
    // archivé le 2026-11-26} ») ; la pièce porte `typId`, pas le nom du type.
    const dok = await dokumentAusPhrase(ctx, phrase);
    if (dok !== undefined) {
      // 05.11.2026 (lot S2) — la Personalakte a été LUE, et elle ne porte pas
      //  la pièce que la phrase nomme : c'est le monde qui manque de cette
      //  pièce, pas le geste qui manque de mots.
      if (!dok) { welt.push({ feld: k, phrase, motif: "verwaltungRepository.uebersicht() › maDokumente : aucune pièce de cet homme et de ce type, dans l'état que la phrase nomme (archivée ou vivante)" }); continue; }
      sortie[k] = dok.id;
      aufgeloest.push({ feld: k, phrase, gewaehlt: dok.id, ausSammlung: "maDokumente" });
      continue;
    }
    const satz = liste && liste.length ? satzWaehlen(liste, phrase, k, karte) : null;
    const id = satz && (satz.id ?? satz.key ?? satz.sid);
    if (id == null) { offenOderBefund(); continue; }
    sortie[k] = id;
    // La trace dit DANS QUOI le banc a choisi : la liste de la porte, ou la
    // collection que le champ nomme, et chez quel hôte. Sans elle, un
    // relecteur ne peut pas savoir si le bon objet a été pris.
    aufgeloest.push({ feld: k, phrase, gewaehlt: id, ausListe: liste.length,
      ...(satz._sammlung ? { ausSammlung: satz._sammlung } : {}),
      ...(satz._hote ? { beiHote: satz._hote } : {}) });
  }
  // 05.11.2026 (lot S2) — LE MÊME GABARIT, LA MÊME DONNÉE. Une fiche répète
  //  le gabarit qu'elle a déjà nommé plus haut DANS une structure
  //  (`baustellen: [{ schichtId: "{schichtId}" }]` à côté de `schichtId`) : la
  //  valeur résolue au premier niveau vaut pour chaque répétition à
  //  l'identique, et pour aucune autre.
  const gleich = new Map(aufgeloest.filter((a) => a.gabarit && typeof a.phrase === "string").map((a) => [a.phrase, a.gewaehlt]));
  const tief = (x, oben) => {
    if (typeof x === "string") return !oben && gleich.has(x.trim()) ? gleich.get(x.trim()) : x;
    if (Array.isArray(x)) return x.map((v) => tief(v, false));
    if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([kk, v]) => [kk, tief(v, false)]));
    return x;
  };
  if (gleich.size) for (const [kk, v] of Object.entries(sortie)) if (v && typeof v === "object") sortie[kk] = tief(v, false);
  return { eingabe: sortie, aufgeloest, offen, welt, abgelehnt };
}

export async function argumenteBauen(torName, eingabe, ctx) {
  const brut = eingabe || {};
  if (Array.isArray(brut.aufruf)) return { args: gabaritAufloesen(brut.aufruf, ctx), modus: "explizit" };
  // ------------------------------------------------------------
  //  LE SONDAGE : UN GESTE QUI NE NOMME RIEN (14.10.2026, famille 5)
  // ------------------------------------------------------------
  //  405 gestes du Drehbuch ne portent QUE leur `basis` : 386 du corpus
  //  `deckung` (« Einsatzleitung essaie telle porte : refusé », et tous
  //  attendent un refus) et 19 portes de migration qui ne prennent aucun
  //  argument (`migriereVomLegacy`, `standardTypenSicherstellen`). Dans les
  //  deux cas, l'absence de donnée N'EST PAS UN MANQUE : c'est le geste.
  //
  //  CE QUE MES PROPRES ADAPTATEURS EN FAISAIENT, ET C'ÉTAIT UNE PERTE SÈCHE :
  //  un adaptateur cherche son premier argument, ne le trouve pas, et déclare
  //  le geste INJOUABLE — ou pire, va le chercher dans le monde et rend
  //  MONDE. Mesuré avant correction : **66 sondages de droit perdus sur 28
  //  portes déjà adaptées**, tous attendant un refus que la garde prononce
  //  pourtant très bien. Plus une porte recevait un adaptateur, plus la
  //  couverture des droits se vidait : le progrès détruisait la mesure.
  //
  //  LA GARDE N'A BESOIN D'AUCUN ARGUMENT : `torWache` lit la SESSION
  //  (torwache.js:68), juge le rôle, et refuse AVANT le corps. Le banc passe
  //  donc ce que le geste porte — rien — et laisse la porte parler.
  //  Le mode le DIT (`sondage`), pour qu'un sondage muet ne se compte plus
  //  comme un appel « objet fusionné » : ce n'en a jamais été un, il n'y a
  //  aucune position à écraser quand il n'y a aucune donnée.
  if (!Object.keys(brut).some((k) => k !== "basis"))
    return { args: [await mitFahrzeug(mitSitzung(gabaritAufloesen(brut, ctx), ctx))],
      modus: "sondage", aufgeloest: [] };
  // Une entrée qui DÉCRIT son identifiant au lieu de le porter se résout sur
  // la liste que la porte tient elle-même (voir au-dessus). Ce que le banc a
  // choisi est écrit dans la preuve ; ce qu'il n'a pas pu choisir rend le
  // geste injouable, avec sa phrase.
  // La clef du cahier se traduit AVANT tout le reste : les phrases qui
  // décrivent une donnée, les adaptateurs et le repli doivent tous voir un
  // identifiant que le monde porte.
  const hk = await hausSchluesselAufloesen(brut);
  const aufl = await beschreibungenAufloesen(hk.eingabe, ctx, torName);
  if (hk.aufgeloest.length) aufl.aufgeloest = [...hk.aufgeloest, ...aufl.aufgeloest];
  // Le résolveur des gabarits a lu le monde et l'a trouvé sans l'objet décrit
  // (MONDE), ou le gabarit ne désigne rien d'unique (refus nommé). Un
  // constructeur qui résout lui-même ses phrases garde sa chance.
  if (!SELBST_AUFLOESEND.has(torName)) {
    if (aufl.abgelehnt.length)
      return { unspielbar: `le gabarit de l'entrée ne désigne aucun objet unique : ${aufl.abgelehnt.map((o) => `${o.feld} = ${o.phrase} (${o.motif})`).join(" ; ")}`,
        modus: "adaptateur", aufgeloest: aufl.aufgeloest };
    if (aufl.welt.length && !aufl.offen.length)
      return { monde: aufl.welt.map((o) => `${o.feld} = ${o.phrase} : ${o.motif}`).join(" ; "), modus: "adaptateur", aufgeloest: aufl.aufgeloest };
  }
  // 05.11.2026 — un constructeur qui résout LUI-MÊME la phrase (dans la maison,
  //  au Leitstand, au parc) la reçoit telle quelle : la liste générale de la
  //  porte n'est pas la sienne (`uebersicht()` du Kraftstoff, sans homme, est
  //  vide). Il rend lui-même `monde` quand rien ne répond.
  if (aufl.offen.length && !SELBST_AUFLOESEND.has(torName))
    return { unspielbar: `l'entrée du geste décrit sa donnée au lieu de la porter, et le magasin de la porte ne la rend pas : ${aufl.offen.map((o) => `${o.feld} = ${o.phrase}`).join(" ; ")}`,
      modus: "adaptateur", aufgeloest: aufl.aufgeloest };
  const e = aufl.eingabe;
  const a = AUFRUFER[torName];
  if (a) {
    const r = await a(e, ctx);
    // L'INFÉRENCE DE L'ADAPTATEUR NE SE PERD PLUS (14.10.2026, famille 4).
    // Un adaptateur qui choisit un enregistrement dans le monde l'écrit dans
    // son `aufgeloest` (`registerTor`, `hausTor`, `dossierTor`) ; cette ligne
    // l'ÉCRASAIT par la résolution des phrases, et la trace mourait là — la
    // preuve disait « adaptateur » sans dire QUEL enregistrement, ce que le
    // commentaire de ce fichier exige pourtant depuis le 13.10. Les deux
    // traces cohabitent désormais : les phrases résolues en tête, le choix de
    // l'adaptateur à la suite.
    const trace = r.aufgeloest
      ? [...aufl.aufgeloest, { feld: torName, phrase: r.aufgeloest, gewaehlt: (r.objekt && r.objekt.id) || null }]
      : aufl.aufgeloest;
    if (r.monde) return { monde: r.monde, modus: "adaptateur", aufgeloest: trace };
    if (r.unspielbar) return { unspielbar: r.unspielbar, modus: "adaptateur", aufgeloest: trace };
    return { ...r, modus: "adaptateur", aufgeloest: trace };
  }
  // La fonction BRUTE, pas l'enveloppe que `torAufloesen` rend : c'est elle
  // qui porte les noms des paramètres.
  const roh = ctx.tor && ctx.tor.objekt ? ctx.tor.objekt[ctx.tor.methode] : null;
  const nachSig = typeof roh === "function" ? argumenteNachSignatur(roh, e, ctx) : null;
  if (nachSig) return { args: nachSig, modus: "signature", aufgeloest: aufl.aufgeloest };
  const sauber = ohneMessschluessel(e, ctx);
  // CORRECTIF ⑥ : un seul paramètre déclaré, et le geste le nomme.
  const einzig = einzelArgument(roh, sauber, ctx);
  if (einzig) return { args: [gabaritAufloesen(einzig.wert, ctx)], modus: "einzig", aufgeloest: aufl.aufgeloest };
  return { args: [await mitFahrzeug(mitSitzung(gabaritAufloesen(sauber, ctx), ctx))], modus: "objet", aufgeloest: aufl.aufgeloest };
}

// ------------------------------------------------------------
//  LES PORTES DE LECTURE, APPELÉES POUR ÊTRE MESURÉES (05.11.2026, LAUF 4 S1)
// ------------------------------------------------------------
//  Le registre (gate-sweep.json) range ~170 portes en « L » : elles ne
//  feraient que LIRE. Aucune fiche de faits, aucun geste : leurs 1 705
//  cellules du banc restaient « nicht gespielt ». Un geste de la famille
//  `lesung` (scripts/v10/lauf4/lesungen.mjs) les APPELLE maintenant sur le
//  monde du jour, et le juge (pruefer.mjs, `lesungPruefen`) mesure qu'elles
//  n'écrivent rien et rendent une valeur.
//
//  L'APPEL EST EXPLICITE, JAMAIS DEVINÉ. `eingabe.lesung` est la liste des
//  arguments, position par position. Une valeur s'y écrit telle quelle, ou
//  par un gabarit du jour :
//    « {{tag}} » « {{monat}} » (le mois du jour, AAAA-MM) « {{uhr}} » (l'ISO
//    de l'horloge) « {{woche}} » « {{kw}} » « {{akteur.name}} »
//    « {{ma:m03.id}} » « {{ma:m03.name}} » « {{baustelle:B01}} »
//  ou par un objet `{ $aus: "<porte de lecture>", args: […], feld: "id",
//  wo: { champ: valeur }, ganz?: true }` : la valeur est LUE dans le monde par une autre
//  porte de lecture (le premier élément de sa liste — ou des valeurs de son
//  objet — qui répond à `wo`, puis son `feld`). Une lecture qui ne trouve
//  rien rend `monde` avec sa phrase : on n'invente pas un identifiant.
//  `ganz: true` prend la valeur rendue ENTIÈRE (une pièce composée qu'une
//  porte pure reçoit telle quelle) ; dans `wo`, « * » veut dire « présent »,
//  null « absent », « !x » « différent de x ». `{ $monde: "<phrase>" }` dit
//  qu'aucune porte de lecture ne fournit l'objet : la lecture est MONDE.
// ------------------------------------------------------------
const kwVon = (iso) => {
  const d = D(iso); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const j1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - j1) / 86400000 - 3 + ((j1.getDay() + 6) % 7)) / 7);
};
function lesungGabarit(x, ctx) {
  if (typeof x !== "string" || !x.includes("{{")) return x;
  const wert = (a) => {
    const s = a.trim();
    if (s === "monat") return String(ctx.tag).slice(0, 7);
    if (s === "uhr") return new Date().toISOString();
    if (s === "kw") return kwVon(ctx.tag);
    const [kopf, feld] = s.split(".");
    if (kopf.startsWith("baustelle:")) return feld === "key" ? kopf.slice(10) : baustelleName(kopf.slice(10));
    return gabaritAufloesen(`{{${s}}}`, ctx);
  };
  const ganz = x.match(/^\{\{([^}]+)\}\}$/);
  if (ganz) return wert(ganz[1]);
  return x.replace(/\{\{([^}]+)\}\}/g, (_, a) => String(wert(a)));
}
const elementeVon = (v) => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.entries(v).map(([k, x]) => (x && typeof x === "object" && !Array.isArray(x) ? { _key: k, ...x } : { _key: k, wert: x })) : []);
const pfadWert = (o, pfad) => String(pfad || "").split(".").filter(Boolean).reduce((a, k) => (a == null ? a : a[k]), o);

/** Rend { args, aufgeloest } ou { monde } ; `torAufloesen` est passé pour lire les sources. */
export async function lesungArgumente(eingabe, ctx, { torAufloesen: aufl }) {
  const roh = (eingabe && eingabe.lesung) || [];
  if (!Array.isArray(roh)) return { unspielbar: `eingabe.lesung est une liste d'arguments ; reçu : ${JSON.stringify(roh)}` };
  const aufgeloest = [];
  let fehlt = null;
  const aufloesen = async (x) => {
    if (Array.isArray(x)) { const out = []; for (const v of x) out.push(await aufloesen(v)); return out; }
    // Un objet que le monde ne peut pas fournir par une porte de lecture : la
    //  recette le DIT (`$monde`, sa phrase) au lieu d'inventer un identifiant.
    if (x && typeof x === "object" && typeof x.$monde === "string") { fehlt = fehlt || x.$monde; return null; }
    if (x && typeof x === "object" && typeof x.$aus === "string") {
      // Une source du MÊME repository que la porte mesurée se cherche dans son
      //  fichier : sans cette adresse, la recherche par convention prenait
      //  « leseRepository » pour src/lib/dokument/leser.js et lisait une liste
      //  vide (un MONDE emprunté).
      const kopf = x.$aus.split(".")[0];
      const t = await aufl(x.$aus, { torDatei: x.torDatei || (ctx.tor && ctx.tor.repository === kopf ? ctx.tor.datei : null) });
      const args = await aufloesen(x.args || []);
      const quelle = await t.fn(...args);
      if (x.ganz) { aufgeloest.push({ feld: x.$aus, gewaehlt: "valeur entière" }); return x.pfad ? pfadWert(quelle, x.pfad) : quelle; }
      const liste = elementeVon(x.pfad ? pfadWert(quelle, x.pfad) : quelle);
      const wo = x.wo || {};
      const passt = liste.find((e) => e && Object.entries(wo).every(([k, v]) => {
        const w = pfadWert(e, k);
        if (typeof v === "string" && v.startsWith("!")) return w !== lesungGabarit(v.slice(1), ctx);
        return v === null ? w == null : v === true ? !!w : v === "*" ? w != null : w === lesungGabarit(v, ctx);
      }));
      if (!passt) { fehlt = fehlt || `${x.$aus} ne rend aucun élément${Object.keys(wo).length ? ` où ${JSON.stringify(wo)}` : ""} dans le monde du ${ctx.tag}`; return null; }
      const v = x.feld ? pfadWert(passt, x.feld) : passt;
      aufgeloest.push({ feld: x.$aus, gewaehlt: typeof v === "object" ? (v && (v.id || v._key)) || null : v });
      return v;
    }
    // Le crayon de l'APPELANT : une porte « qui n'écrit jamais seule » reçoit
    //  l'écrivain de l'écran (`schreibe`). Le banc lui passe un crayon qui
    //  NOTE ce qu'on lui confie et n'écrit rien : ce qui se mesure ensuite est
    //  l'effet de la porte elle-même.
    if (x && typeof x === "object" && x.$schreiber === true) {
      return async (liste) => { aufgeloest.push({ feld: "$schreiber", gewaehlt: Array.isArray(liste) ? `liste de ${liste.length}` : typeof liste }); return true; };
    }
    if (x && typeof x === "object") { const o = {}; for (const [k, v] of Object.entries(x)) o[k] = await aufloesen(v); return o; }
    return lesungGabarit(x, ctx);
  };
  const args = [];
  for (const a of roh) args.push(await aufloesen(a));
  if (fehlt) return { monde: fehlt, aufgeloest };
  return { args, modus: "lesung", aufgeloest };
}
