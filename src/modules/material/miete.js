// ============================================================
//  10.11.2026 · MIETMATERIAL — le matériel LOUÉ, sa Buchhaltung et son retour.
//
//  Proprietaire (mot pour mot) : « Le matériel qu'on prend parfois ne nous
//  appartient pas. […] un matériel qu'on a loué, on doit s'assurer qu'à la fin
//  du chantier ou à la fin de l'utilisation […] ce matériel-là doit être remis
//  là où on a loué. […] on doit mettre le prix, on doit même suivre aussi même
//  les costings du matériel. On doit mettre le temps d'utilisation. […] une
//  partie réellement qui s'occupe de la Buchhaltung du matériel et du suivi du
//  retour. »
//
//  CE FICHIER EST L'ÉTAGE PUR : aucune écriture, aucun React. La porte
//  (repository.js, `_mieteTor`) et l'écran (components/MaterialMiete.jsx)
//  lisent LES MÊMES juges — deux juges divergent au premier correctif.
//
//  LE STOCKAGE : un tiroir de plus du MÊME magasin, `state:material.miete`
//  (une liste, une entrée par location). Pas dans `bewegungen` : une location
//  n'est pas un article du Lager, et `artikelStand` compterait chaque ligne
//  comme une sortie. Pas dans `LEER`/`norm` non plus : un tiroir posé à vide
//  par chaque porte du module changerait la forme de toute écriture (la porte
//  « une ligne par unité », schreibZeile.js, la lirait comme « hors parties »
//  et repasserait au chemin entier pour TOUTES les gestes). Seules les portes
//  de la location écrivent `miete` ; les autres le portent tel quel (`...S`).
//
//  JAMAIS DE SUPPRESSION : une location s'archive (« Stornieren » ou
//  « Archivieren »), et l'archive se rouvre (« Wiederherstellen »).
// ============================================================
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { istProfil } from "../../lib/roles.js"; import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // LOT J 11.11 : material.miete_geld (20261111109000)
import { csvFeld } from "../../lib/export/datev.js";
import { baustelleEnden, zahlStreng } from "./logic.js";

/** Les quatre états d'une location (stockés), dans l'ordre de sa vie. */
export const MIETE_STATUS = Object.freeze(["unterwegs", "im_einsatz", "rueckgabe_faellig", "zurueckgegeben"]);
export const MIETE_STATUS_WORT = Object.freeze({
  unterwegs: "Unterwegs", im_einsatz: "Im Einsatz", rueckgabe_faellig: "Rückgabe fällig", zurueckgegeben: "Zurückgegeben",
});
/** Le prix : par jour, par semaine (commencée) ou forfait. */
export const MIETE_PREIS_ARTEN = Object.freeze(["tag", "woche", "pauschal"]);
export const MIETE_PREIS_WORT = Object.freeze({ tag: "pro Tag", woche: "pro Woche", pauschal: "Pauschal" });
/** Les frais annexes. La Kaution est HINTERLEGT, pas dépensée : elle se montre
 *  à part et n'entre pas dans les coûts. */
export const MIETE_NEBEN_ARTEN = Object.freeze(["lieferung", "abholung", "kaution", "versicherung", "reinigung", "sonstiges"]);
export const MIETE_NEBEN_WORT = Object.freeze({
  lieferung: "Lieferung", abholung: "Abholung", kaution: "Kaution", versicherung: "Versicherung", reinigung: "Reinigung", sonstiges: "Sonstiges",
});
/** L'alerte de retour s'allume trois jours avant la date prévue. */
import { MIETE_WARN_TAGE } from "../../lib/warnFristen1225.js"; export { MIETE_WARN_TAGE };
/** Archiver : deux mots, une seule porte, réversible. */
export const MIETE_ARCHIV_ARTEN = Object.freeze(["storniert", "archiviert"]);
export const MIETE_ARCHIV_WORT = Object.freeze({ storniert: "Storniert", archiviert: "Archiviert" });

// Les motifs de refus vivent avec le juge : l'écran les montre AVANT le clic,
// la porte les jette tels quels.
export const MIETE_FEHLER = Object.freeze({
  recht: "Nur die Materialverwaltung darf Mietmaterial erfassen oder ändern",
  // MT-05 · P064-02 : deux onglets ouverts sur la même location — le second brouillon
  // écrasait en silence ce que le premier venait d'enregistrer.
  veraltet: "Der Mietvorgang wurde inzwischen geändert — bitte neu öffnen",
  bezeichnung: "Die Bezeichnung des Mietmaterials fehlt",
  vermieter: "Der Vermieter fehlt",
  baustelle: "Die Baustelle fehlt",
  beginn: "Der Beginn der Nutzung fehlt oder ist kein Datum",
  geplant: "Die geplante Rückgabe fehlt oder ist kein Datum",
  geplantVorBeginn: "Die geplante Rückgabe liegt vor dem Beginn",
  preisArt: "Die Preisart ist unbekannt (pro Tag, pro Woche oder Pauschal)",
  preis: "Der Preis muss eine Zahl ab 0 sein",
  menge: "Die Menge muss größer als 0 sein",
  neben: "Ein Betrag der Nebenkosten ist keine Zahl ab 0",
  nebenArt: "Eine Art der Nebenkosten ist unbekannt",
  status: "Der Status ist unbekannt",
  statusOhneRueckgabe: "Der Status „Zurückgegeben“ entsteht nur über „Rückgabe bestätigen“ — mit Rückgabedatum",
  unbekannt: "Mietvorgang nicht gefunden",
  archiviert: "Der Mietvorgang ist archiviert — erst wiederherstellen",
  nichtArchiviert: "Der Mietvorgang ist nicht archiviert",
  schonZurueck: "Die Rückgabe ist schon bestätigt",
  nichtZurueck: "Die Rückgabe ist noch nicht bestätigt",
  rueckDatum: "Das Rückgabedatum fehlt oder ist kein Datum",
  rueckVorBeginn: "Das Rückgabedatum liegt vor dem Beginn",
  beginnNachRueckgabe: "Der Beginn liegt nach der bestätigten Rückgabe",
  rueckZukunft: "Eine Rückgabe in der Zukunft lässt sich nicht bestätigen",
  grund: "Ein Grund ist Pflicht",
  archivArt: "Unbekannte Art der Archivierung",
});

// ------------------------------------------------------------
//  Les jours — toujours des JOURS DE BERLIN « JJJJ-MM-TT ».
// ------------------------------------------------------------
const TAG_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Un jour valide (« 2026-11-10 ») ou "" — jamais une date devinée. */
export function mieteTag(v) {
  const s = String(v == null ? "" : v).trim();
  const m = TAG_RE.exec(s);
  if (!m || Number(m[1]) < 1000) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return isNaN(d) || d.getUTCMonth() !== +m[2] - 1 ? "" : s;
}
const ms = (tag) => Date.parse(`${tag}T00:00:00Z`);
/** Jours calendaires de `von` à `bis` (bis − von), ou null. */
export function tageZwischen(von, bis) {
  const a = mieteTag(von), b = mieteTag(bis);
  if (!a || !b) return null;
  return Math.round((ms(b) - ms(a)) / 86400000);
}
/** Le jour de Berlin d'aujourd'hui (ou d'un instant donné, pour les bancs). */
export function mieteHeute(jetzt = new Date()) { return berlinTag(jetzt); }
const rund = (n) => Math.round((Number(n) || 0) * 100) / 100;

// ------------------------------------------------------------
//  LA DURÉE ET LES COÛTS.
// ------------------------------------------------------------
/** Les jours d'utilisation, bornes comprises : du début au retour réel, ou à
 *  aujourd'hui tant que rien n'est rendu. 0 avant le début. */
export function mietTage(m, heute) {
  if (!m) return 0;
  const ende = mieteTag(m.rueckgabeIst) || mieteTag(heute);
  const d = tageZwischen(m.beginn, ende);
  return d == null || d < 0 ? 0 : d + 1;
}
/** 10.11.2026 · relecture C4 (décision du coordinateur) — LA MENGE ENTRE DANS
 *  LE COÛT. « pro Tag » et « pro Woche » : le prix est PAR PIÈCE, le loyer est
 *  prix × durée × Menge (3 pièces à 45 €/jour sur 10 jours = 1 350 €, pas 450).
 *  « Pauschal » : le prix est le TOTAL, jamais multiplié. Les frais annexes
 *  restent comptés une fois. Une Menge absente ou illisible vaut 1. */
export function mieteMengeFaktor(m) {
  if (!m || m.preisArt === "pauschal") return 1;
  const n = Number(m.menge);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
/** Le libellé du champ de prix selon la Preisart (formulaire, CSV). */
export const MIETE_PREIS_FELD = Object.freeze({ tag: "Preis je Stück (€)", woche: "Preis je Stück (€)", pauschal: "Pauschale gesamt (€)" });
/** Le loyer seul (sans les frais annexes) pour `tage` jours. */
export function grundKosten(m, tage) {
  const preis = Math.max(0, Number(m && m.preis) || 0);
  const t = Math.max(0, Number(tage) || 0);
  const menge = mieteMengeFaktor(m);
  switch (m && m.preisArt) {
    case "tag": return rund(preis * t * menge);
    case "woche": return rund(preis * Math.ceil(t / 7) * menge);
    case "pauschal": return rund(preis);
    default: return 0;
  }
}
const nebenListe = (m) => (Array.isArray(m && m.nebenkosten) ? m.nebenkosten : []).filter(Boolean);
/** Les frais annexes comptés comme coût (tout sauf la Kaution). */
export function nebenKosten(m) {
  return rund(nebenListe(m).filter((n) => n.art !== "kaution").reduce((s, n) => s + (Number(n.betrag) || 0), 0));
}
/** La Kaution hinterlegt (rendue à la fin, donc hors coûts). */
export function kaution(m) {
  return rund(nebenListe(m).filter((n) => n.art === "kaution").reduce((s, n) => s + (Number(n.betrag) || 0), 0));
}
/** Le décompte d'une location : jours, loyer, frais, total — à ce jour, ou
 *  FINAL quand le retour est confirmé (`endgueltig`). */
export function mietKosten(m, heute) {
  const tage = mietTage(m, heute);
  const grund = grundKosten(m, tage);
  const neben = nebenKosten(m);
  return { tage, grund, neben, gesamt: rund(grund + neben), kaution: kaution(m), endgueltig: !!mieteTag(m && m.rueckgabeIst) };
}

/** La part d'une location qui tombe dans le mois « JJJJ-MM ». La somme des
 *  mois est le total : le loyer au jour tombe le jour même ; une semaine
 *  commencée tombe dans le mois de son premier jour ; le forfait et les frais
 *  annexes tombent dans le mois du début. */
export function kostenImMonat(m, monat, heute) {
  if (!m || !/^\d{4}-\d{2}$/.test(String(monat || ""))) return 0;
  const beginn = mieteTag(m.beginn);
  if (!beginn) return 0;
  const tage = mietTage(m, heute);
  let summe = beginn.slice(0, 7) === monat ? nebenKosten(m) : 0;
  const preis = Math.max(0, Number(m.preis) || 0) * mieteMengeFaktor(m);   // C4 : par pièce (jour, semaine) ; le forfait n'est pas multiplié
  if (m.preisArt === "pauschal") { if (beginn.slice(0, 7) === monat) summe += preis; }
  else if (m.preisArt === "tag") {
    for (let i = 0; i < tage; i++) if (berlinTagPlus(beginn, i).slice(0, 7) === monat) summe += preis;
  } else if (m.preisArt === "woche") {
    for (let w = 0; w * 7 < tage; w++) if (berlinTagPlus(beginn, w * 7).slice(0, 7) === monat) summe += preis;
  }
  return rund(summe);
}
/** Les mois qu'une location touche (début → retour, ou → aujourd'hui). */
export function mieteMonateVon(m, heute) {
  const beginn = mieteTag(m && m.beginn);
  if (!beginn) return [];
  const tage = Math.max(1, mietTage(m, heute));
  const out = new Set([beginn.slice(0, 7)]);
  for (let i = 0; i < tage; i += 1) out.add(berlinTagPlus(beginn, i).slice(0, 7));
  return [...out];
}

// ------------------------------------------------------------
//  LE SUIVI DU RETOUR.
// ------------------------------------------------------------
const istZurueck = (m) => !!(m && (mieteTag(m.rueckgabeIst) || m.status === "zurueckgegeben"));
export const istArchiviert = (m) => !!(m && m.archiv && m.archiv.art);

/** Les signaux de retour d'une location ouverte, du plus grave au plus doux :
 *  « überfällig » (date prévue passée), « Baustelle beendet » (le dernier jour
 *  planifié du chantier est passé), « bald fällig » (≤ 3 jours).
 *  `baustelleEndeTag` : le dernier jour planifié de la Baustelle, ou "". */
export function mieteHinweise(m, heute, baustelleEndeTag = "") {
  if (!m || istZurueck(m) || istArchiviert(m)) return [];
  const out = [];
  const d = tageZwischen(heute, m.rueckgabeGeplant);
  if (d != null && d < 0) out.push({ art: "ueberfaellig", tage: -d, text: `Rückgabe seit ${-d} ${-d === 1 ? "Tag" : "Tagen"} überfällig` });
  const ende = mieteTag(baustelleEndeTag);
  if (ende && tageZwischen(ende, heute) > 0) out.push({ art: "baustelle_beendet", ende, text: "Baustelle beendet — Mietmaterial noch nicht zurückgegeben" });
  if (d != null && d >= 0 && d <= MIETE_WARN_TAGE)
    out.push({ art: "bald", tage: d, text: d === 0 ? "Rückgabe heute fällig" : `Rückgabe in ${d} ${d === 1 ? "Tag" : "Tagen"} fällig` });
  return out;
}
/** relecture C7 — « quel est le dernier jour planifié de cette Baustelle ? »,
 *  UNE fabrique pour l'onglet ET pour l'en-tête du module : l'en-tête appelait
 *  `mieteKennzahlen` sans elle et comptait 0 quand l'onglet montrait une
 *  alerte « Baustelle beendet ». Rend (baustelle) => « JJJJ-MM-TT » ou "". */
export function mieteEndeVon(weeks) {
  const ende = baustelleEnden(weeks);
  return (baustelle) => { const d = ende(baustelle); return d ? berlinTag(d) : ""; };
}
/** Le signal le plus grave, ou null. */
export function rueckgabeWarnung(m, heute, baustelleEndeTag = "") {
  return mieteHinweise(m, heute, baustelleEndeTag)[0] || null;
}
/** Le statut AFFICHÉ : celui qui est stocké, élevé à « Rückgabe fällig » dès
 *  qu'un signal de retour s'allume ; « Zurückgegeben » dès que le retour est
 *  confirmé. */
export function mieteStatus(m, heute, baustelleEndeTag = "") {
  if (!m) return "unterwegs";
  if (istZurueck(m)) return "zurueckgegeben";
  if ((!m.statusAuto && m.status === "rueckgabe_faellig") || rueckgabeWarnung(m, heute, baustelleEndeTag)) return "rueckgabe_faellig";
  if (m.statusAuto && mieteTag(m.beginn) && mieteTag(heute)) return mieteStatusAuto(m.beginn, heute);   // C16 : « automatisch » suit le calendrier
  return MIETE_STATUS.includes(m.status) ? m.status : "unterwegs";
}
/** relecture C16 — le statut « automatisch » : « Unterwegs » avant le début,
 *  « Im Einsatz » dès le jour du début. Une location créée avec un Beginn
 *  futur restait « Unterwegs » après son début : la porte gardait l'ancien
 *  statut. La porte le recalcule à chaque écriture en automatique et le
 *  marque (`statusAuto`) ; l'affichage le suit sans attendre une écriture. */
export function mieteStatusAuto(beginn, heute) {
  return mieteTag(beginn) <= mieteTag(heute) ? "im_einsatz" : "unterwegs";
}

// ------------------------------------------------------------
//  LE JUGE D'UNE SAISIE (écran ET porte).
// ------------------------------------------------------------
const zahlOderNull = (v) => {
  if (v == null || v === "") return null;
  const n = zahlStreng(v);
  return Number.isFinite(n) ? n : NaN;
};
/** La saisie mise en forme : textes nettoyés, nombres lus à la virgule
 *  allemande, jours vérifiés. N'invente rien : un champ illisible reste
 *  illisible et le juge le dit. */
export function mieteNormieren(e = {}) {
  const nk = (Array.isArray(e.nebenkosten) ? e.nebenkosten : []).filter((n) => n && n.betrag !== "" && n.betrag != null)
    .map((n, i) => ({ id: clean(n.id) || `nk${i + 1}`, art: clean(n.art) || "sonstiges", betrag: zahlOderNull(n.betrag), notiz: clean(n.notiz) || null }));
  const menge = zahlOderNull(e.menge);
  return {
    id: clean(e.id) || null,
    bezeichnung: clean(e.bezeichnung),
    menge: menge == null ? 1 : menge,
    vermieter: { name: clean(e.vermieter && e.vermieter.name), kontakt: clean(e.vermieter && e.vermieter.kontakt) || null },
    baustelle: clean(e.baustelle),
    beginn: mieteTag(e.beginn),
    rueckgabeGeplant: mieteTag(e.rueckgabeGeplant),
    preisArt: clean(e.preisArt),
    preis: zahlOderNull(e.preis),
    nebenkosten: nk,
    vertragNr: clean(e.vertragNr) || null,
    anhangId: clean(e.anhangId) || null,
    anhangName: clean(e.anhangName) || null,
    status: clean(e.status) || "",
    notiz: clean(e.notiz) || null,
  };
}
/** Le premier motif de refus d'une saisie normalisée, ou null. */
export function mieteFehler(n) {
  if (!n) return MIETE_FEHLER.bezeichnung;
  if (!n.bezeichnung) return MIETE_FEHLER.bezeichnung;
  if (!(n.menge > 0)) return MIETE_FEHLER.menge;
  if (!n.vermieter || !n.vermieter.name) return MIETE_FEHLER.vermieter;
  if (!n.baustelle) return MIETE_FEHLER.baustelle;
  if (!n.beginn) return MIETE_FEHLER.beginn;
  if (!n.rueckgabeGeplant) return MIETE_FEHLER.geplant;
  if (tageZwischen(n.beginn, n.rueckgabeGeplant) < 0) return MIETE_FEHLER.geplantVorBeginn;
  if (!MIETE_PREIS_ARTEN.includes(n.preisArt)) return MIETE_FEHLER.preisArt;
  if (n.preis == null || !(n.preis >= 0)) return MIETE_FEHLER.preis;
  for (const k of n.nebenkosten || []) {
    if (!MIETE_NEBEN_ARTEN.includes(k.art)) return MIETE_FEHLER.nebenArt;
    if (k.betrag == null || !(k.betrag >= 0)) return MIETE_FEHLER.neben;
  }
  if (n.status && !MIETE_STATUS.includes(n.status)) return MIETE_FEHLER.status;
  return null;
}
/** relecture C8 — le juge d'une MODIFICATION (écran ET porte) : ce que la
 *  saisie seule ne peut pas dire, parce qu'il faut l'état déjà stocké (`alt`,
 *  ou null pour une location neuve). Rend null, ou le motif.
 *  · « Zurückgegeben » sans date de retour : la ligne restait bloquée (ni
 *    retour à confirmer, ni retour à retirer). Ce statut ne naît que de
 *    `mieteRueckgabeBestaetigen`.
 *  · relecture C9 — un Beginn déplacé APRÈS le retour confirmé : la location
 *    rendue tombait à 0 jour et 0 €. Le retour se retire d'abord. */
export function mieteAenderungFehler(alt, n) {
  const zurueckAm = mieteTag(alt && alt.rueckgabeIst);
  if (n && n.status === "zurueckgegeben" && !zurueckAm) return MIETE_FEHLER.statusOhneRueckgabe;
  if (n && zurueckAm && mieteTag(n.beginn) && tageZwischen(n.beginn, zurueckAm) < 0) return MIETE_FEHLER.beginnNachRueckgabe;
  return null;
}
/** Le juge du retour : null, ou le motif. */
export function rueckgabeFehlerMiete(m, datum, heute) {
  if (!m) return MIETE_FEHLER.unbekannt;
  if (istArchiviert(m)) return MIETE_FEHLER.archiviert;
  if (istZurueck(m)) return MIETE_FEHLER.schonZurueck;
  const d = mieteTag(datum);
  if (!d) return MIETE_FEHLER.rueckDatum;
  if (tageZwischen(m.beginn, d) < 0) return MIETE_FEHLER.rueckVorBeginn;
  if (mieteTag(heute) && tageZwischen(heute, d) > 0) return MIETE_FEHLER.rueckZukunft;
  return null;
}

// ------------------------------------------------------------
//  LES DROITS D'AFFICHAGE DES MONTANTS.
//
//  Modèle : la Wochenbilanz (roles.js, BILANZ_SECS / bilanzAbschnitte) —
//  une LISTE BLANCHE ; un profil absent, vide ou inconnu ne voit AUCUN euro.
//  Y entrent : les profils d'argent (Administrator, Geschäftsführung,
//  Lohnbuchhaltung) et ceux qui SAISISSENT le prix dans le module matériel
//  (Materialwirtschaft, Einsatzleitung — MATERIAL_SCHREIBT). Les autres
//  profils qui ouvrent le module (Teamleiter, QM) suivent les retours sans
//  les montants : « l'argent du 04 ne le regarde pas » (Wochenbilanz).
// ------------------------------------------------------------
export const MIETE_GELD_ROLLEN = Object.freeze(["master", "chefin", "lohn", "material", "einsatzleiter"]);
export function mieteGeldSicht(drole) {
  // Pas de `trim` : comme `bilanzAbschnitte`, un nom collé avec une espace
  // n'est pas un profil, et un profil inconnu ne lit rien (R06).
  return typeof drole === "string" && istProfil(drole) && rechtOderStandard("material.miete_geld", drole, MIETE_GELD_ROLLEN);   // LOT J 11.11 : le droit (role_permissions) décide ; la liste est sa semence et le repli avant la migration
}

// ------------------------------------------------------------
//  LES VUES : liste, filtres, totaux, chiffres, CSV.
// ------------------------------------------------------------
/** Filtre de la Buchhaltung. `monat` « JJJJ-MM » : les locations qui touchent
 *  ce mois. `archiv` : false = actives seules (défaut), true = archivées seules. */
export function mieteFiltern(liste, { monat = "", baustelle = "", vermieter = "", archiv = false, heute = "" } = {}) {
  return (Array.isArray(liste) ? liste : []).filter((m) => m
    && istArchiviert(m) === !!archiv
    && (!monat || mieteMonateVon(m, heute).includes(monat))
    && (!baustelle || clean(m.baustelle) === clean(baustelle))
    && (!vermieter || clean(m.vermieter && m.vermieter.name) === clean(vermieter)));
}
/** Le coût d'une ligne pour la vue : du mois choisi, sinon le total. */
export const zeilenKosten = (m, heute, monat = "") => (monat ? kostenImMonat(m, monat, heute) : mietKosten(m, heute).gesamt);
/** Totaux par Baustelle ou par loueur : [{ name, anzahl, kosten }].
 *  relecture C5 — l'ORDRE est une information : du plus cher au moins cher
 *  seulement pour qui lit les montants (`geld`) ; sinon par nom, pour que le
 *  rang ne trahisse pas le plus cher à un profil sans euro. Sans `geld`
 *  (défaut, liste blanche) : par nom. */
export function mieteSummen(liste, heute, nach = "baustelle", monat = "", geld = false) {
  const je = new Map();
  for (const m of liste || []) {
    const name = nach === "vermieter" ? clean(m.vermieter && m.vermieter.name) || "—" : clean(m.baustelle) || "—";
    const e = je.get(name) || { name, anzahl: 0, kosten: 0 };
    e.anzahl += 1; e.kosten = rund(e.kosten + zeilenKosten(m, heute, monat));
    je.set(name, e);
  }
  return [...je.values()].sort((a, b) => (geld ? b.kosten - a.kosten : 0) || a.name.localeCompare(b.name));
}
/** Les choix des filtres (mois, Baustellen, loueurs), triés. */
export function mieteFilterWahl(liste, heute) {
  const monate = new Set(), bs = new Set(), vm = new Set();
  for (const m of liste || []) {
    for (const mo of mieteMonateVon(m, heute)) monate.add(mo);
    if (clean(m.baustelle)) bs.add(clean(m.baustelle));
    if (clean(m.vermieter && m.vermieter.name)) vm.add(clean(m.vermieter.name));
  }
  return { monate: [...monate].sort().reverse(), baustellen: [...bs].sort((a, b) => a.localeCompare(b)), vermieter: [...vm].sort((a, b) => a.localeCompare(b)) };
}
/** Les chiffres du suivi : ouvertes, à rendre (≤ 3 j.), en retard, chantier fini, coût courant. */
export function mieteKennzahlen(liste, heute, endeVon = () => "") {
  const k = { offen: 0, bald: 0, ueberfaellig: 0, baustelleBeendet: 0, faellig: 0, kostenOffen: 0, zurueck: 0 };
  for (const m of liste || []) {
    if (!m || istArchiviert(m)) continue;
    if (istZurueck(m)) { k.zurueck += 1; continue; }
    k.offen += 1;
    k.kostenOffen = rund(k.kostenOffen + mietKosten(m, heute).gesamt);
    const h = mieteHinweise(m, heute, endeVon(m.baustelle));
    if (h.some((x) => x.art === "ueberfaellig")) k.ueberfaellig += 1;
    if (h.some((x) => x.art === "baustelle_beendet")) k.baustelleBeendet += 1;
    if (h.some((x) => x.art === "bald")) k.bald += 1;
    if (h.length) k.faellig += 1;
  }
  return k;
}
const deTag = (tag) => { const t = mieteTag(tag); return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : ""; };
const dePreis = (n) => (n == null || n === "" ? "" : deZahl(n));   // A6 23.12. : ein fehlender Preis ist leer, nicht 0,00
const deZahl = (n) => rund(n).toFixed(2).replace(".", ",");
/** relecture C11 (b) — la Menge à l'allemande : « 2,5 », pas « 2.5 » (Excel
 *  allemand lirait « 2.5 » comme une date ou un texte). */
const deMenge = (n) => { const z = Number(n); return Number.isFinite(z) && z > 0 ? String(rund(z)).replace(".", ",") : "1"; };
/** relecture C11 (a) — un champ TEXTE saisi librement (Bezeichnung, Vermieter,
 *  Kontakt, Baustelle, Mietschein, noms) qui commence par = + - @, une
 *  tabulation ou un retour chariot serait exécuté comme FORMULE par le
 *  tableur de la Buchhaltung : il est préfixé d'une apostrophe. Les nombres
 *  et les dates sont fabriqués ici et ne passent pas par ce filtre. */
export const csvText = (v) => { const s = v == null ? "" : String(v); return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; };
/** Le CSV de la Buchhaltung (« ; », virgule décimale, CRLF — comme les autres
 *  exports de la maison ; le BOM pour Excel est posé par `csvDownload`). */
export function mieteCsv(liste, { heute = "", monat = "", endeVon = () => "" } = {}) {
  // relecture C13 : « Notiz » et « Notiz zur Rückgabe » étaient saisies et ne sortaient nulle part.
  const kopf = ["Bezeichnung", "Menge", "Vermieter", "Kontakt", "Baustelle", "Mietschein", "Notiz", "Beginn", "Rückgabe geplant",
    "Rückgabe", "Bestätigt von", "Notiz zur Rückgabe", "Tage", "Preisart", MIETE_PREIS_FELD.tag, MIETE_PREIS_FELD.pauschal, "Nebenkosten", "Kaution", monat ? `Kosten ${monat.split("-").reverse().join(".")}` : "Kosten gesamt", "Status"];
  const zeilen = [kopf.map((f) => csvFeld(f)).join(";")];
  for (const m of liste || []) {
    const k = mietKosten(m, heute);
    zeilen.push([csvText(m.bezeichnung), deMenge(m.menge), csvText(m.vermieter && m.vermieter.name), csvText(m.vermieter && m.vermieter.kontakt), csvText(m.baustelle),
      csvText(m.vertragNr), csvText(m.notiz), deTag(m.beginn), deTag(m.rueckgabeGeplant), deTag(m.rueckgabeIst), csvText(m.rueckgabeVon), csvText(m.rueckgabeNotiz),
      k.tage, MIETE_PREIS_WORT[m.preisArt] || "", m.preisArt === "pauschal" ? "" : dePreis(m.preis), m.preisArt === "pauschal" ? dePreis(m.preis) : "", deZahl(k.neben), deZahl(k.kaution),
      deZahl(zeilenKosten(m, heute, monat)),
      istArchiviert(m) ? MIETE_ARCHIV_WORT[m.archiv.art] || "Archiviert" : MIETE_STATUS_WORT[mieteStatus(m, heute, endeVon(m.baustelle))]]
      .map((f) => csvFeld(f)).join(";"));
  }
  return zeilen.join("\r\n") + "\r\n";
}
