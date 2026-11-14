// ============================================================
//  R34 · U4 (Écran-Test, 27.10) — « une maison créée avec Vertrag von/bis et
//  €/Monat ne crée AUCUNE ligne sous „Verträge & Zahlungen“ : pas de Soll
//  mensuel ». Depuis le n°100 et le n°253, le Vertrag fait foi pour le
//  montant ET le terme ; le formulaire de création, lui, n'écrivait que la
//  fiche (`kostenMonat`, `vertragsBeginn`, `vertragsEnde`, le repli legacy).
//  Le Soll, les rappels de terme et la Statistik lisent la collection : la
//  maison existait, son bail non.
//
//  Le geste de création pose donc AUSSI le contrat, par la porte de l'onglet
//  Verträge (`unterkunftVertragRepository.anlegen` : validation, mois clos,
//  Verlauf) — seulement quand la fiche le décrit : un montant ET un début.
//  Sans début, rien n'est inventé : la fiche garde son repli.
// ============================================================
import { clean, zahlAusDe } from "../../lib/format.js";
import { unterkunftRepository, unterkunftVertragRepository } from "./repository.js";

/** Une date de fiche en ISO : `2026-11-01`, ou `01.11.2026` tapé à la main. */
const isoTag = (x) => {
  const t = clean(x);
  const de = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (de) return `${de[3]}-${de[2].padStart(2, "0")}-${de[1].padStart(2, "0")}`;
  return t.slice(0, 10);
};

/** Le contrat que la fiche décrit, ou `null`. */
export function vertragAusFiche(form) {
  const f = form || {};
  const betrag = zahlAusDe(f.kostenMonat) || 0;   // MOD-1111 : « 1.150,50 » valait 0 — donc aucun bail posé, sans un mot
  const von = isoTag(f.vertragsBeginn);
  if (!(betrag > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(von) || (/^\d{4}-\d{2}-\d{2}$/.test(isoTag(f.vertragsEnde)) && isoTag(f.vertragsEnde) < von)) return null;   // P069-03 : une période inversée n'est pas un bail
  const bis = isoTag(f.vertragsEnde);
  return { partner: clean(f.eigentuemer) || clean(f.name), von,
    bis: /^\d{4}-\d{2}-\d{2}$/.test(bis) ? bis : "", betrag, zyklus: "monatlich" };
}

/** R34 · U4′ (Retest 3.4) — LE BAIL DE LA FICHE, UNE FOIS. La maison n'a pas
 *  de contrat vivant et la fiche en décrit un → il est posé, sous la clef
 *  `uk-anlage:<id>` : un second enregistrement rend le même, jamais un
 *  second. Rien n'est écrit à l'ouverture : seul un geste appelle ceci.
 *  Un refus de la porte (mois clos…) REMONTE : la maison existe, le bail non,
 *  et l'écran le dit. */
export async function vertragZurFiche(u, form, akteur, vertraege = null) {
  const v = vertragAusFiche(form);
  if (!v || !u || !u.id) return null;
  const liste = Array.isArray(vertraege) ? vertraege : await unterkunftVertragRepository.liste();
  const lebend = lebenderVertrag(u.id, liste);
  if (lebend) return lebend;
  const tote = liste.filter((x) => x && x.unterkunftId === u.id).length;   // MOD-1111 : après un storno ou une fin, la fiche corrigée est un acte NEUF — clef neuve, sinon la porte rend le bail mort
  return unterkunftVertragRepository.anlegen({ ...v, unterkunftId: u.id, clientRequestId: `uk-anlage:${u.id}` + (tote ? `:${tote}` : "") }, akteur);
}

/** Le contrat VIVANT (ni storniert ni beendet) de la maison, ou `null`. */
export function lebenderVertrag(unterkunftId, vertraege = []) {
  return (vertraege || []).find((x) => x && x.unterkunftId === unterkunftId && !["Storniert", "Beendet"].includes(x.status)) || null;
}

/** R35 · U4″ (Retest Staging S2) — « Ändern » 650 → 700 sur une maison qui a
 *  un bail vivant : la fiche prenait 700, le bail et la pastille restaient à
 *  650 (le bail vivant est rendu tel quel). Un bail vivant ne se réécrit PAS
 *  en silence, rétroactivement : des échéances ont déjà couru. Avec un bail
 *  vivant, loyer / von / bis de la fiche sont VERROUILLÉS — le loyer se change
 *  sous « Verträge & Zahlungen » (nouveau contrat à partir d'une date). */
export const VERTRAGSFELDER = Object.freeze(["kostenMonat", "vertragsBeginn", "vertragsEnde"]);

/** RETEST 3.5 · B2 (Staging 28.10) — le verrou montrait la FICHE (700) quand
 *  le bail vivant et la pastille disaient 650. Les champs verrouillés lisent
 *  le BAIL : loyer = betrag + nebenkosten (la somme de la pastille,
 *  `mieteAnzeige`), von, bis. Affichage seul : `hausAenderungPatch` saute ces
 *  champs, rien n'est réécrit. Pur ; sans bail, rien. */
export function vertragsfelderAusVertrag(v) {
  if (!v) return {};
  const summe = Math.round(((+v.betrag || 0) + (+v.nebenkosten || 0)) * 100) / 100;
  return { kostenMonat: summe, vertragsBeginn: v.von || "", vertragsEnde: v.bis || "" };
}

/** Le patch d'« Ändern » : seulement ce qui a changé ; avec un bail vivant,
 *  jamais les champs du bail. Pur. */
export function hausAenderungPatch(alt, neu, { vertragGesperrt = false } = {}) {
  const ZAHL = ["entfernungKm", "plaetze", "kostenMonat"];
  const patch = {};
  for (const k of Object.keys(alt || {})) {
    if (vertragGesperrt && VERTRAGSFELDER.includes(k)) continue;
    const n = ZAHL.includes(k) ? (+(neu || {})[k] || 0) : String((neu || {})[k] ?? "").trim();
    const v = ZAHL.includes(k) ? (+alt[k] || 0) : String(alt[k] ?? "").trim();
    if (n !== v) patch[k] = n;
  }
  return patch;
}

/** PR-dispo-c-10 (r28, 11.11.2026) — LE PATCH SE PREND CONTRE LA PHOTO D'OUVERTURE.
 *  Comparé à la maison FRAÎCHE (relue en temps réel), un champ changé entre-temps
 *  par l'autre Disponent devenait « changé par moi » avec l'ancienne valeur, et
 *  l'écrasait. `basis` = les champs tels qu'ils étaient à l'ouverture du
 *  formulaire. Un champ que l'autre a changé et que je n'ai pas touché survit ;
 *  un champ que nous avons changé TOUS LES DEUX, vers des valeurs différentes, est
 *  une collision nommée (`kollision`), rien ne s'écrit. Pur. */
export function hausAenderungGegenBasis(basis, frisch, neu, opt = {}) {
  const patch = hausAenderungPatch(basis, neu, opt);
  const bewegt = hausAenderungPatch(basis, frisch, opt);
  const kollision = Object.keys(patch).filter((k) => k in bewegt && bewegt[k] !== patch[k]);
  for (const k of Object.keys(patch)) if (k in bewegt && bewegt[k] === patch[k]) delete patch[k];   // déjà la même valeur : rien à écrire
  return { patch, kollision };
}

/** R35 · U4-Altbestand (Retest Staging S2) — LES MAISONS D'AVANT U4′. Une
 *  maison créée avec un bail dans sa fiche, avant que la création pose aussi
 *  la ligne de contrat, n'en a aucune ; « enregistrer sans changement » ne
 *  l'écrit pas (0 écriture, et c'est juste). Rien ne se rattrape tout seul :
 *  l'écran Verträge montre la ligne DÉDUITE de la fiche, et seul le geste
 *  « Als Vertrag übernehmen » la pose (`vertragZurFiche`, clef
 *  `uk-anlage:<id>`). Pur : `[{ unterkunft, vorschlag }]`. */
export function vertraegeAusHausdaten(unterkuenfte = [], vertraege = []) {
  const mitVertrag = new Set((vertraege || []).filter(Boolean).map((v) => v.unterkunftId));
  return (unterkuenfte || []).filter((u) => u && u.id && !mitVertrag.has(u.id))
    .map((u) => ({ unterkunft: u, vorschlag: vertragAusFiche(u) })).filter((x) => x.vorschlag);
}

/** Crée la maison, puis son contrat quand la fiche en décrit un. Un rejeu du
 *  même geste ne double ni l'un ni l'autre (la maison jumelle est rendue, le
 *  bail porte la clef de la maison). Rend `{ unterkunft, vertrag, vertragFehler }`. */
export async function unterkunftMitVertragAnlegen(form, akteur) {
  const vb = isoTag(form && form.vertragsBeginn), ve = isoTag(form && form.vertragsEnde); if (/^\d{4}-\d{2}-\d{2}$/.test(vb) && /^\d{4}-\d{2}-\d{2}$/.test(ve) && ve < vb) throw new Error("Vertragsende liegt vor dem Beginn"); const u = await unterkunftRepository.anlegen(form, akteur);   // P069-03 : refus AVANT d'écrire la maison
  try {
    return { unterkunft: u, vertrag: await vertragZurFiche(u, form, akteur), vertragFehler: null };
  } catch (e) {
    return { unterkunft: u, vertrag: null, vertragFehler: String((e && e.message) || e) };
  }
}

/** P069-03, porte « Ändern » — TRANCHÉ selon la recommandation (délégation de
 *  Proprietaire du 10.11) : une correction qui TOUCHE les dates du bail et les
 *  laisse inversées (bis < von) se refuse AVANT d'écrire, saisie gardée. Une
 *  correction qui ne touche pas ces dates passe, même sur une fiche ancienne
 *  déjà inversée : rien n'est bloqué ni réécrit en silence. Pur : le message,
 *  ou "". */
export function vertragsPeriodeFehler(alt, patch) {
  const p = patch || {};
  if (!("vertragsBeginn" in p) && !("vertragsEnde" in p)) return "";
  const a = alt || {};
  const vb = isoTag("vertragsBeginn" in p ? p.vertragsBeginn : a.vertragsBeginn);
  const ve = isoTag("vertragsEnde" in p ? p.vertragsEnde : a.vertragsEnde);
  return /^\d{4}-\d{2}-\d{2}$/.test(vb) && /^\d{4}-\d{2}-\d{2}$/.test(ve) && ve < vb ? "Vertragsende liegt vor dem Beginn" : "";
}
