// ============================================================
//  A15 — LA DECISION DE LOGEMENT PRISE DEPUIS LE PLAN, ET SES DEUX BOUTS.
//
//  Proprietaire, 22.10 a 21 h 00 : « et quand c est fait le unterkunft manager
//  voit qu il doit chercher le logement,, et la personne concerner voit sur
//  ces info q un unterkunft a ete freigegeben ».
//
//  AUCUN MAGASIN NEUF, AUCUN MOT NEUF. Les deux bouts se DEDUISENT du
//  dossier de decision qui existe deja : il porte qui (`mitarbeiterName`,
//  `mitarbeiterId`), quelles nuits (`von`, `bis`, `naechte`), quel chantier
//  (`baustelle`) et la reservation (`gebucht`). Une seule source, deux
//  lectures — c'est la forme que le concept demande (« une source, deux
//  portes ») appliquee aux DESTINATAIRES, et non une seconde liste qui
//  divergerait du dossier des le premier jour.
//
//  CE QUI N'EST PAS ICI : les cloches elles-memes (O7), l'ecran du MA et le
//  Kasten du Wochenplan (O1). Ce fichier rend des FAITS — a qui, quoi,
//  jusqu'a quand — et aucun composant ne le monte : le depot n'a ni jsdom ni
//  testing-library, et une copie qui derive rend un PASS qui commente le
//  desastre (KraftstoffWaechter.jsx l.30-33).
// ============================================================
import { clean, gleicherName } from "../../lib/format.js"; import { datumDe } from "./logic.js";
import { UNTERKUNFT_SCHRITTE, naechteRechnen, tageZwischen, suchLinks, suchFiche, aufenthaltDaten } from "./entscheidung.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

/** LE PAS QUE LE PLAN POSE : le PREMIER de la liste de la maison. Le plan
 *  accorde le logement et ne choisit aucune offre — le manager cherchera.
 *  Ce n'est pas un mot neuf : `UNTERKUNFT_SCHRITTE[0]` existait, il etait
 *  simplement INATTEIGNABLE (voir `entscheidungFehler`). */
export const PLAN_FREIGABE_SCHRITT = UNTERKUNFT_SCHRITTE[0];

export const UK_SUCHE_PRAEFIX = "uk-suche:";
export const UK_SUCHE_TYP = "unterkunft_suche_offen";
export const UK_FREIGABE_PRAEFIX = "uk-freigabe:";
export const UK_FREIGABE_TYP = "unterkunft_freigegeben";

/** La tache de recherche va a QUI PLACE, et a lui seul : c'est son travail,
 *  pas une nouvelle du matin pour la maison entiere. (La cloche du BESOIN,
 *  elle, va aussi a l'Einsatzleitung — `UK_BEDARF_LESER` — parce qu'elle
 *  peut replanifier ; une recherche d'offre, non.) */
export const UK_SUCHE_LESER = Object.freeze(["unterkunft"]);

/** Le fait qui regle chaque avis — ce que le banc relit, comme
 *  `UK_GLOCKEN_RETRAIT` le fait pour les deux cloches voisines. */
export const UK_FREIGABE_RETRAIT = Object.freeze({
  [UK_SUCHE_TYP]: "le logement est reserve (gebucht), ou la decision est reprise",
  [UK_FREIGABE_TYP]: "la decision est reprise",
});

// L'IDENTITE PORTE LE DOSSIER, JAMAIS LES NUITS NI LE COMPTE DU JOUR (n°453).
// Une identite qui bougerait avec les nuits se reecrirait a chaque
// correction de dates, et `meldungUnveraendert` repondrait « change » pour
// toujours : la liste entiere repartirait chaque matin avec un `created_at`
// neuf, et on aurait bati une cloche qu'on apprend a ne plus lire.
export const ukSucheId = (ref) => `${UK_SUCHE_PRAEFIX}${clean(ref)}`;
export const ukFreigabeId = (ref) => `${UK_FREIGABE_PRAEFIX}${clean(ref)}`;
import { planKreisAn } from "./planKreisSchalter.js"; import { heuteIso } from "../../lib/dates.js";   // 08.12 · D5 (unterkunft:plan_kreis_1208)

const iVon = (s) => UNTERKUNFT_SCHRITTE.indexOf(clean(s));
const I_GEBUCHT = UNTERKUNFT_SCHRITTE.indexOf("gebucht");

/** LES NUITS, par l'autorite de la maison et jamais par une soustraction a
 *  moi : `naechteRechnen` (jours − 1, ou le compte plein en Nachtschicht).
 *  Un `naechte` deja porte par le dossier GAGNE : c'est l'ecran qui l'a
 *  calcule avec ses hypotheses (Anreise la veille, Abreise le lendemain),
 *  et le recalculer ici les perdrait. */
export function naechteDesDossiers(e) {
  const d = e || {};
  if (d.naechte != null && Number.isFinite(+d.naechte)) return +d.naechte;
  const von = clean(d.von).slice(0, 10);
  const bis = clean(d.bis).slice(0, 10);
  if (!von || !bis) return null;
  return naechteRechnen({ tage: tageZwischen(von, bis).length,
    nachtSchicht: d.nachtSchicht === true, anreiseVorabend: anreiseVorabendNoetig(d) }).naechte;
}

/** R34 · U1 — UN JOUR DE JOUR, UNE NUIT : LA VEILLE. Un logement demandé pour
 *  une Schicht de jour isolée ne se compte pas « 0 Nächte » : il sert à dormir
 *  sur place la veille. C'est le terme « Anreise am Vorabend » que
 *  `naechteRechnen` connaît déjà — appliqué quand, sans lui, il n'y aurait
 *  aucune nuit à chercher. */
export function anreiseVorabendNoetig(e) {
  const d = e || {};
  if (d.nachtSchicht === true) return false;
  const von = clean(d.von).slice(0, 10), bis = clean(d.bis).slice(0, 10);
  if (!von || !bis) return false;
  return naechteRechnen({ tage: tageZwischen(von, bis).length, nachtSchicht: false }).naechte === 0;
}

const zeitraum = (e) => {
  const von = datumDe(clean(e && e.von).slice(0, 10));   // NUIT-1121 : « 23.11.2026 », comme les autres avis (P027-2)
  const bis = datumDe(clean(e && e.bis).slice(0, 10));
  return bis ? `${von} – ${bis}` : von;
};

/** LA MAISON CHOISIE, ou `null` TANT QUE PERSONNE N'A CHERCHE. Jamais une
 *  chaine vide qui s'afficherait comme un nom manquant : `null` dit « pas
 *  encore », et l'ecran sait quoi en faire. */
export function gewaehlteUnterkunft(e) {
  const n = clean(e && e.angebotName);
  return n || null;
}

/** LA RECHERCHE EST-ELLE ENCORE A FAIRE ?
 *
 *  « qui ne disparait que quand le logement est reserve » (Proprietaire, 21 h 00).
 *  Donc : `gebucht === true`, ou le pas a atteint `gebucht` — et RIEN
 *  D'AUTRE. `gebucht === null` veut dire « non dit », pas « refuse »
 *  (repository.js le dit en propres termes) : la tache RESTE. `false` aussi.
 *  Une tache qui partirait sur un inconnu serait un travail perdu sans que
 *  personne l'ait decide. */
export function sucheOffen(eintrag) {
  const e = eintrag || {};
  if (clean(e.wahl) !== "unterkunft") return false;
  if (e.zurueckgenommen) return false;
  if (e.gebucht === true) return false;
  if (iVon(e.schritt) >= I_GEBUCHT) return false;
  return true;
}

/** LA TACHE NOMMEE : qui, quelles nuits, quel chantier. Proprietaire demande
 *  qu'elle soit NOMMEE — un compte par chantier (« 2 ohne Unterkunft »,
 *  `bedarfGlocken`) ne dit ni qui ni quelles nuits, et le manager devrait
 *  aller le chercher ailleurs. */
export function sucheAufgabe(eintrag, { tt = (x) => x } = {}) {
  const e = eintrag || {};
  if (!sucheOffen(e)) return null;
  const ref = clean(e.id);
  if (!ref) return null;
  const wer = clean(e.mitarbeiterName) || clean(e.mitarbeiterId);
  const naechte = naechteDesDossiers(e);
  // 23.10.2026 · A15 ② — LE TEXTE EST DECOUPE, IL N'EST PAS RECALCULE.
  // L'ecran du manager a besoin des morceaux separement : le NOM en tete de
  // ligne (sans quoi toutes ses taches portent le meme libelle en gras,
  // « Unterkunft suchen », et la seule chose qui les distingue — qui — passe
  // en petit), le LIEU et la PERIODE en detail, les NUITS dans leur colonne.
  // Mon premier panneau rendait `wer` PUIS `text` en entier : le nom sortait
  // deux fois et les nuits trois. Le decoupage se fait donc ICI, une seule
  // fois, et `text` se RECOMPOSE a partir des morceaux — au caractere pres ce
  // qu'il valait hier, pour les lecteurs qui l'affichent tel quel (cloche de
  // notification). Une seule autorite de mot pour un seul fait ; aucun second
  // vocabulaire dans la vue.
  const ort = `${clean(e.baustelle)} · ${zeitraum(e)}`;
  const naechteWort = naechte == null ? "" : ` · ${naechte} ${tt(naechte === 1 ? "Nacht" : "Nächte")}`;
  return {
    id: ukSucheId(ref), ref,
    an: "dispo:" + UK_SUCHE_LESER[0],
    typ: UK_SUCHE_TYP, prioritaet: "warnung",
    titel: tt("Unterkunft suchen"),
    text: `${wer} · ${ort}${naechteWort}`,
    wer,
    ort,
    naechte,
    ziel: { view: "unterkunft" },
  };
}

/** L'AVIS A LA PERSONNE CONCERNEE : « un Unterkunft a ete freigegeben ».
 *
 *  Il tient des la DECISION et ne disparait pas quand le manager reserve —
 *  il se COMPLETE : la maison se nomme. L'avis ne meurt qu'avec la decision
 *  reprise. (C'est l'autre moitie de l'ordre : la personne voit d'abord
 *  qu'un logement lui est accorde, « et ensuite le logement reserve quand le
 *  manager l'a trouve ».) */
export function freigabeHinweis(eintrag, { tt = (x) => x } = {}) {
  const e = eintrag || {};
  if (clean(e.wahl) !== "unterkunft") return null;
  if (e.zurueckgenommen) return null;
  const ref = clean(e.id);
  if (!ref) return null;
  const ziel = clean(e.mitarbeiterId) || clean(e.mitarbeiterName);
  if (!ziel) return null;
  const haus = gewaehlteUnterkunft(e);
  const naechte = naechteDesDossiers(e);
  return {
    id: ukFreigabeId(ref), ref,
    an: "ma:" + ziel,
    typ: UK_FREIGABE_TYP, prioritaet: "info",
    titel: tt("Unterkunft freigegeben"),
    text: `${zeitraum(e)}`
      + (naechte == null ? "" : ` · ${naechte} ${tt(naechte === 1 ? "Nacht" : "Nächte")}`)
      + (haus ? ` · ${haus}` : ""),
    unterkunftName: haus,
    naechte,
    ziel: { view: "unterkunft" },
  };
}

/** LES DEUX LECTURES D'UN SEUL JEU DE DOSSIERS. L'ordre des dossiers est
 *  celui qu'on recoit : aucun tri cache, pour que l'appelant garde le sien. */
export function planFreigaben({ entscheidungen = [], tt = (x) => x, ortVon = null } = {}) {
  const aufgaben = [], hinweise = [], sollIds = [];
  for (const e of entscheidungen || []) {
    const a = sucheAufgabe(e, { tt });
    // R34 · Unterkunft — la tâche porte sa recherche quand l'écran sait lire
    // le lieu (`ortVon`) ; le veilleur, qui ne poste que l'avis, s'en passe.
    if (a && typeof ortVon === "function") a.suche = sucheStart(e, { ort: ortVon(e) });
    if (a) { aufgaben.push(a); sollIds.push(a.id); }
    const h = freigabeHinweis(e, { tt });
    if (h) { hinweise.push(h); sollIds.push(h.id); }
  }
  return { aufgaben, hinweise, sollIds };
}

// ============================================================
//  23.10.2026 · TRAIN 5 · A15 ② — L'AVIS « FREIGEGEBEN » A SON EMETTEUR.
//
//  La relecture du lot B (9566e33a9) l'a mesure : `hinweise` etait calcule
//  puis jete, et `UK_FREIGABE_TYP` n'etait emis par aucun veilleur. Cette
//  fonction rend ce que `UnterkunftWaechter` poste et la liste de survie que
//  son balayage relit — le motif de `bedarfGlocken` / `leerstandGlocken`.
//
//  LE LOT NE PORTE QUE L'AVIS AU MA. La tache du manager a deja son panneau
//  (`SucheAufgabenTafel`) ; la doubler d'une cloche serait un second fait
//  que personne n'a demande.
//
//  UNE CLOCHE NE PART PAS DANS LE VIDE. `freigabeHinweis` replie l'adresse
//  sur le NOM quand le dossier n'a pas d'identifiant ; or `passtZuWho` ne
//  livre `ma:<x>` qu'a `who.id === x`, et `pruefeEmpfaenger` laisse passer
//  tout `ma:` sans un mot. Le nom se resout donc par la liste des salaries —
//  un SEUL homonyme, sinon rien — et ce qui ne se resout pas est rendu dans
//  `ohneKonto` au lieu d'etre poste a personne.
// ============================================================
function maIdDesDossiers(e, mitarbeiter) {
  const id = clean(e && e.mitarbeiterId);
  if (id) return id;
  const name = clean(e && e.mitarbeiterName);
  if (!name) return null;
  const treffer = (mitarbeiter || []).filter((m) => m && clean(m.id) && gleicherName(m.name, name));
  return treffer.length === 1 ? clean(treffer[0].id) : null;
}

/** @returns {{ lot, sollIds, ohneKonto }} — `ohneKonto` : les `ref` des
 *  dossiers dont la personne n'a pu etre nommee par un identifiant. */
export function freigabeGlocken({ entscheidungen = [], mitarbeiter = [], tt = (x) => x, kreis = planKreisAn(), heute = heuteIso() } = {}) {
  const lot = [], sollIds = [], ohneKonto = [];
  for (const e of entscheidungen || []) {
    const h = freigabeHinweis(e, { tt });
    if (!h) continue;
    const maId = maIdDesDossiers(e, mitarbeiter);
    if (!maId) { ohneKonto.push(h.ref); if (kreis === true && ohneKontoNochAktuell(e, heute)) { const o = ohneKontoHinweis(e, h, { tt }); if (!sollIds.includes(o.id)) { lot.push(o); sollIds.push(o.id); } } continue; }   // 08.12 · D5 (clé unterkunft:plan_kreis_1208, AUS) : le silence devient un avis à qui place — fin du fichier
    if (sollIds.includes(h.id)) continue;
    lot.push({ ...h, an: "ma:" + maId });
    sollIds.push(h.id);
  }
  return { lot, sollIds, ohneKonto };
}

// ============================================================
//  23.10.2026 · TRAIN 5 · A15 ③ — LE PANNEAU AU SEUL LECTEUR DECLARE.
//
//  La relecture du lot B (9566e33a9, trouvaille 3) l'a mesure : la tache est
//  adressee a `UK_SUCHE_LESER`, mais l'ecran ne portait aucune garde de
//  profil, et la vue « unterkunft » est tenue par HUIT profils. La
//  coordination a tranche : le panneau n'est montre qu'au lecteur declare.
//
//  LA GARDE LIT LA DECLARATION, ELLE NE LA RECOPIE PAS : le jour ou un
//  second lecteur entre dans `UK_SUCHE_LESER`, le panneau s'ouvre chez lui
//  sans qu'une ligne d'ecran change. Un profil absent ou inconnu ne voit
//  rien — on ne devine pas.
// ============================================================
export function sucheSichtbarFuer(drole) {
  const p = clean(drole);
  return !!p && rechtOderStandard("sonder.uk_suche_sehen", p, UK_SUCHE_LESER);   // W4 · 27.10.2026 : `sonder.uk_suche_sehen`
}

// ============================================================
//  R34 · UNTERKUNFT — « ON REMPLISSAIT LES INFOS ET ON ÉTAIT REDIRIGÉ VERS
//  AIRBNB OU BOOKING… POURQUOI CE N'EST PLUS POSSIBLE ? » (propriétaire)
//
//  La recherche existait toujours — dans l'onglet Entscheidung. Le panneau
//  « UNTERKUNFT SUCHEN » de l'Übersicht, lui, montrait la tâche sans le geste.
//  Ici la tâche reçoit SA recherche, par les MÊMES fonctions que l'onglet
//  (`aufenthaltDaten`, `suchLinks`, `suchFiche`) : aucun second vocabulaire,
//  Booking et Airbnb seuls, aucun nom de personne dans le lien (30.09).
//  Un lieu inconnu se DIT — jamais un bouton qui manque en silence.
// ============================================================
export const ORT_FEHLT_TEXT = "Ort der Baustelle fehlt — im Baustellenkasten eintragen";
export const NACHT_FEHLT_TEXT = "Suche braucht Ziel und mindestens eine Nacht.";

/** Le lieu d'un dossier : celui que la Prüfung a déjà lu pour le même homme
 *  et le même chantier (`_ziel` : adresse du Kasten, sinon carnet des
 *  Baustellen), sinon le carnet lui-même. Jamais le domicile, jamais le nom
 *  du chantier pris pour un lieu. */
export function ortDesDossiers(e, { faelle = [], baustellenAdr = null } = {}) {
  const bs = clean(e && e.baustelle);
  if (!bs) return "";
  const f = (faelle || []).find((x) => x && clean(x._ziel) && gleicherName(x.baustelle, bs)
    && gleicherName(x.mitarbeiterName, e.mitarbeiterName))
    || (faelle || []).find((x) => x && clean(x._ziel) && gleicherName(x.baustelle, bs));
  if (f) return clean(f._ziel);
  return clean(baustellenAdresse(baustellenAdr && typeof baustellenAdr === "object" ? baustellenAdr : {}, bs));
}

/** LA RECHERCHE D'UNE TÂCHE : lieu, arrivée, départ, liens, fiche — ou ce qui
 *  manque, nommé. Une personne par dossier : le dossier est par Mitarbeiter. */
export function sucheStart(eintrag, { ort = "", personen = 1 } = {}) {
  const e = eintrag || {};
  const ziel = clean(ort);
  const naechte = naechteDesDossiers(e);
  const { anreise, abreise } = aufenthaltDaten({ von: e.von, naechte: naechte || 0,
    anreiseVorabend: e.naechte == null && anreiseVorabendNoetig(e) });
  const links = suchLinks({ ort: ziel, anreise, abreise, personen });
  const fehlt = !ziel ? "ort" : (links.length ? null : "naechte");
  return {
    ziel, anreise, abreise, naechte, personen, links,
    fiche: suchFiche({ ort: ziel, anreise, abreise, naechte: naechte || 0, personen }),
    fehlt, fehltText: fehlt === "ort" ? ORT_FEHLT_TEXT : (fehlt ? NACHT_FEHLT_TEXT : ""),
    // R34 · U2 — le séjour que « Haus zuordnen » pose : l'homme du dossier, de
    // l'arrivée au départ (la couverture d'une Belegung est inclusive).
    belegung: anreise ? { maId: clean(e.mitarbeiterId) || null, name: clean(e.mitarbeiterName),
      von: anreise, bis: abreise } : null,
  };
}

// ============================================================
//  08.12.2026 · M3 · D5 — « UNTERKUNFT FREIGEGEBEN » SANS IDENTIFIANT.
//  Clé `unterkunft:plan_kreis_1208` (AUS = la base : le dossier sans
//  identifiant résolu n'allait qu'à `console.warn`, l'homme n'apprenait rien
//  et personne ne le savait). Revérifié dans la base : le veilleur n'émet
//  PAS à `ma:<Nom>` (`freigabeGlocken` résout le nom par un seul homonyme,
//  sinon rien) — l'avis au MA ne part donc qu'avec un identifiant, et c'est
//  bien. Ce qui manquait : que QUELQU'UN l'apprenne. Sous la clé, qui place
//  (`dispo:unterkunft`, le lecteur de la tâche) reçoit « Mitarbeiter-ID
//  fehlt », sous le préfixe de la famille : le balayage existant
//  (`raeumeAuf`, UK_FREIGABE_PRAEFIX) le retire dès que l'identifiant est là
//  ou que la décision est reprise.
// ============================================================
export const ukFreigabeOhneIdId = (ref) => `${UK_FREIGABE_PRAEFIX}ohne-id:${clean(ref)}`;

function ohneKontoHinweis(e, h, { tt = (x) => x } = {}) {
  const wer = clean(e && e.mitarbeiterName) || "?";
  return {
    id: ukFreigabeOhneIdId(h.ref), ref: h.ref,
    an: "dispo:" + UK_SUCHE_LESER[0],
    typ: UK_FREIGABE_TYP, prioritaet: "warnung",
    titel: tt("Unterkunft freigegeben — Mitarbeiter-ID fehlt"),
    text: `${wer} · ${clean(e && e.baustelle)} · ${h.text} — `
      + tt("die Person erhält keine Nachricht, bis sie in den Stammdaten eindeutig zugeordnet ist"),
    ziel: { view: "unterkunft" },
  };
}

/** Revue (2) : seul un dossier encore vivant dans le temps — son dernier jour
 *  (`bis`, sinon `von`) est aujourd'hui ou après (Berlin) — sonne chez qui
 *  place ; un dossier historique ne donne pas une cloche permanente. */
export function ohneKontoNochAktuell(e, heute) {
  const ende = clean(e && e.bis).slice(0, 10) || clean(e && e.von).slice(0, 10);
  const h = clean(heute).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(ende) && !!h && ende >= h;
}
