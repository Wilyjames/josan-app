// ============================================================
//  M3 · AUDIT LN C1 (08.12.2026) — « NUMMER ZIEHEN » DANS LE LN-POSTFACH.
//  Un LN Büro né sans numéro (lettre posée après, serveur en panne) bloque, sous ln:mail_nummer_pflicht_1204, tout
//  l'envoi de sa période. Le bouton tire son numéro par la porte EXISTANTE `dokumentAblage.nachfuehren` (droit
//  « dateien », même file, même trace) : la chaîne du LN, sans naissance (`keineGeburt`) ni version (`nurGeburt`),
//  reçoit le numéro sur place (ablage.js, M3 AUDIT C1). Le tirage est celui du serveur (lnNummerBruecke.js).
//  Jamais un second numéro : un LN qui en porte un n'offre pas le bouton, et la porte le refuse aussi.
// ============================================================
import { lnNummerNachzugNoetig } from "../../lib/dokument/lnNummerNachzug.js";
import { lnNummerFuerGeburt, lnNummerJahr, lnNummerNachGeburt } from "./lnNummerBruecke.js";
import { bueroProjektFuerDokument, lnProjektBueroAn } from "./projektBuero.js";

const txt = (v) => (v == null ? "" : String(v).trim());

export const NUMMER_ZIEHEN_TEXT = Object.freeze({
  knopf: "Nummer ziehen",
  titel: "Dieser Büro-LN hat noch keine Nummer — ohne Nummer wird für sein Projekt nichts per E-Mail versendet.",
  gezogen: "LN-Nummer gezogen",
  ohneProjekt: "Keine Nummer: das Büro-Projekt dieses Leistungsnachweises ist nicht bekannt.",
  ohneBuchstabe: "Keine Nummer: im Projekt ist kein LN-Buchstabe (F/K/L/M) gesetzt, oder der Server hat abgelehnt. Bitte den Buchstaben setzen und erneut ziehen.",
  unbekannt: "Dieser Leistungsnachweis ist nicht mehr im Bestand.",
});

/** Le bouton s'offre-t-il ? Clé ln:projekt_buero_1203 AN, LN Büro (lnProjekt) ouvert, sans numéro valide. */
export function nummerZiehenMoeglich(dok, { an = lnProjektBueroAn() } = {}) {
  return !!an && lnNummerNachzugNoetig(dok);
}

/** Le geste. Rend `{ dokument, nummer }` ou `{ refus: { code, text } }`. Ne tire rien sans projet Büro connu. */
export async function lnNummerZiehen({ dokumentId, ablage, bueroProjekte, von = null }, {
  holen = lnNummerFuerGeburt, zuordnen = lnNummerNachGeburt, an = lnProjektBueroAn() } = {}) {
  const liste = await ablage.liste();
  const dok = (Array.isArray(liste) ? liste : []).find((d) => d && d.id === txt(dokumentId)) || null;
  if (!dok) return { refus: { code: "unbekanntes_dokument", text: NUMMER_ZIEHEN_TEXT.unbekannt } };
  if (!nummerZiehenMoeglich(dok, { an })) return { refus: { code: "keine_nummer_noetig", text: NUMMER_ZIEHEN_TEXT.titel } };
  const projekt = bueroProjektFuerDokument(dok, bueroProjekte, { an });
  if (!projekt) return { refus: { code: "ohne_projekt", text: NUMMER_ZIEHEN_TEXT.ohneProjekt } };
  const r = await ablage.nachfuehren({
    vorlage: dok.vorlage, vorlageVersion: dok.vorlageVersion || null, akte: dok.akte || null, anr: dok.anr || null,
    baustelle: dok.baustelle || null, sids: dok.sids || null, zeitraum: dok.zeitraum || null,
    felder: dok.felder || null, tabellen: dok.tabellen || null, zuErgaenzen: dok.zuErgaenzen || null,
    von, grund: NUMMER_ZIEHEN_TEXT.gezogen, nurGeburt: true, keineGeburt: true,
    lnNummerHolen: () => holen({ projekt, jahr: lnNummerJahr(dok) }), lnNummerZuordnen: zuordnen,
  });
  if (r && r.refus) return r;
  if (r && r.lnNummerNachgezogen) return { dokument: r.dokument, nummer: r.lnNummerNachgezogen };
  return { refus: { code: "ohne_nummer", text: NUMMER_ZIEHEN_TEXT.ohneBuchstabe } };
}
