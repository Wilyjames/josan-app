// ============================================================
//  K-R40 · naechteJePerson.js (compte 3, 19.12.2026) — LE LOGEMENT PAR PERSONNE ET PAR NUIT (concept 7.4, 7.8, R06, R42-R43).
//  Règle de la maison (unterkunft/logic.js `deckt`, ressourcen/betten.js) : une Belegung { von, bis } couvre chaque nuit
//  de `von` à `bis` INCLUS ; un séjour qui finit avant la première nuit demandée ne couvre rien (R42). Les nuits demandées
//  sont [anreise, abreise) (kern/zeit.js aufenthaltNaechte) ou une liste explicite.
//  Pour chaque personne × nuit, UNE case :
//   · « nachgewiesen » : une Belegung à son nom (maId, sinon nom) dans une maison active ; lit nommé, ou « Bett nicht
//     gelesen » si la Belegung n'en nomme aucun ;
//   · « doppelt »      : le même lit porté par une autre personne la même nuit, ou la personne dans deux maisons → rien
//     n'est prouvé (R43 : aucun lit attribué deux fois) ;
//   · « fehlt »        : aucune Belegung à son nom (une capacité libre ou une réservation sans nom reste une CAPACITÉ,
//     comptée à part, jamais une preuve — R43) ;
//   · « nicht gelesen »: les Unterkünfte ne sont pas lues → jamais « 0 » ni « fehlt ».
//  Annulé / storniert / zurückgenommen / gelöscht : exclu (R43), compté à part.
//  PRIX : sans prix passé → « nicht gemessen ». Un prix n'est calculé que s'il est PASSÉ explicitement (banc R07) ;
//  la porte (index.js) passe 55 € « simuliert » (décision D3) et le seuil d'alerte 70 € (R19 : +15 € = nouvel accord).
//  PUR : aucune horloge, aucun réseau, aucune paie ; entrées jamais modifiées.
// ============================================================
import { aufenthaltNaechte, plusTage } from "../kern/zeit.js"; import { euroSatz } from "../../../lib/format.js";
import { bettenListe, selbeKopf, deckt } from "../../unterkunft/logic.js";
import { nennen, sichtbareTeam } from "./namen.js";
import { datumDe } from "./teamZeitraum.js"; import { bettAbzugAn, koepfeEinmal, ueberbelegt } from "../ressourcen/bettAbzug1222.js";   // 7.8 : fix:v2_bett_doppelabzug_1222 (AUS : le compte d'hier)

export const NACHT_TEXT = Object.freeze({
  NACHGEWIESEN: "nachgewiesen",
  DOPPELT: "doppelt",
  FEHLT: "fehlt",
  NICHT_GELESEN: "nicht gelesen",
  BETT_NICHT_GELESEN: "Bett nicht gelesen",
  PREIS_NICHT_GEMESSEN: "Preis je Nacht: nicht gemessen",
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const STORNO = /storn|abgesagt|annul/i;
export const hausAktiv = (u) => !!u && !u.geloescht && !/beendet|gekündigt|inaktiv/i.test(String(u.status || "Aktiv"));
const gueltig = (b) => !!b && b.geloescht !== true && b.storniert !== true && b.zurueckgenommen !== true && !STORNO.test(txt(b.status));
const benannt = (b) => !!(txt(b && b.maId) || txt(b && b.name));

function laeufe(naechte) {
  const out = [];
  for (const n of [...naechte].sort()) {
    const z = out[out.length - 1];
    if (z && plusTage(z[z.length - 1], 1) === n) z.push(n); else out.push([n]);
  }
  return out;
}
const laufText = (l) => (l.length === 1 ? datumDe(l[0]) : `${datumDe(l[0])}–${datumDe(l[l.length - 1])}`);

/**
 * @param e.team              [{ id, name }]
 * @param e.anreise, e.abreise  nuits [anreise, abreise) ; ou e.naechte [iso]
 * @param e.unterkuenfte      les maisons lues (state:unterkunft) ; null = non lues
 * @param e.baustelle         la Baustelle (filtre les maisons qui en portent une)
 * @param e.akteur            règle des noms
 * @param e.nachtPreis        € par personne-nuit — SEULEMENT si décidé ; absent → « nicht gemessen »
 * @param e.alarmAb           seuil d'alerte € par nuit (optionnel) ; absent → aucune alerte
 * @param e.preisBeobachtet   prix constaté (optionnel, sert seulement à l'alerte) ; absent → nachtPreis
 */
export function naechteJePerson(e = {}) {
  const akteur = e.akteur || null;
  const team = sichtbareTeam(e.team, akteur);
  const naechte = Array.isArray(e.naechte) && e.naechte.length
    ? [...new Set(e.naechte.map((x) => txt(x).slice(0, 10)))].sort()
    : aufenthaltNaechte(txt(e.anreise), txt(e.abreise));
  const gelesen = Array.isArray(e.unterkuenfte);
  const haeuser = gelesen ? e.unterkuenfte.filter((u) => hausAktiv(u) && (!txt(e.baustelle) || !txt(u.baustelle) || gleich(u.baustelle, e.baustelle))) : [];
  let storniert = 0;
  if (gelesen) for (const u of haeuser) for (const b of u.belegungen || []) if (b && !gueltig(b) && naechte.some((n) => deckt(b, n))) storniert += 1;
  const am = (u, n) => (u.belegungen || []).filter((b) => gueltig(b) && deckt(b, n));

  const kapazitaet = naechte.map((n) => {
    if (!gelesen) return { iso: n, freieBetten: null, ohneNamen: null };
    let frei = 0, ohneNamen = 0;
    for (const u of haeuser) {
      const l = am(u, n);
      frei += Math.max(0, bettenListe(u).length - (bettAbzugAn() ? koepfeEinmal(l).belegt : l.length));
      ohneNamen += l.filter((b) => !benannt(b)).length;
    }
    return { iso: n, freieBetten: frei, ohneNamen };
  });

  const personen = team.map((p) => {
    const kopf = { maId: txt(p.id), name: txt(p.name) };
    const zellen = naechte.map((n) => {
      if (!gelesen) return { iso: n, stand: NACHT_TEXT.NICHT_GELESEN };
      const treffer = [];
      for (const u of haeuser) for (const b of am(u, n)) if (benannt(b) && selbeKopf(b, kopf)) treffer.push({ u, b });
      if (!treffer.length) return { iso: n, stand: NACHT_TEXT.FEHLT };
      if (new Set(treffer.map((t) => txt(t.u.id))).size > 1) return { iso: n, stand: NACHT_TEXT.DOPPELT, warum: "zwei Häuser" };
      const { u, b } = treffer[0];   // le nom de la maison n'est pas rendu (aucune ville à l'écran)
      const bett = txt(b.bett);
      if (bett && am(u, n).some((x) => x !== b && benannt(x) && !selbeKopf(x, kopf) && gleich(x.bett, bett)))
        return { iso: n, stand: NACHT_TEXT.DOPPELT, warum: "Bett doppelt belegt" };
      if (bettAbzugAn() && ueberbelegt(u, am(u, n)).zuViele.has(b)) return { iso: n, stand: NACHT_TEXT.DOPPELT, warum: "mehr Personen als Betten" };
      return { iso: n, stand: NACHT_TEXT.NACHGEWIESEN, bett: bett || NACHT_TEXT.BETT_NICHT_GELESEN };
    });
    const zahl = (s) => (gelesen ? zellen.filter((z) => z.stand === s).length : null);   // non lu : null, jamais 0
    const offen = zellen.filter((z) => z.stand !== NACHT_TEXT.NACHGEWIESEN).map((z) => z.iso);
    return { wer: nennen(p, akteur), soll: naechte.length, nachgewiesen: zahl(NACHT_TEXT.NACHGEWIESEN), doppelt: zahl(NACHT_TEXT.DOPPELT),
      fehlt: zahl(NACHT_TEXT.FEHLT), nichtGelesen: gelesen ? 0 : naechte.length, offen: gelesen ? offen.length : null,
      offeneLaeufe: laeufe(offen).map(laufText), zellen };
  });

  const soll = naechte.length * team.length;
  const nachgewiesen = gelesen ? personen.reduce((s, x) => s + x.nachgewiesen, 0) : null;
  const doppelt = gelesen ? personen.reduce((s, x) => s + x.doppelt, 0) : null;
  const preis = Number(e.nachtPreis);
  const preisEntschieden = Number.isFinite(preis) && preis > 0;
  const kosten = !preisEntschieden ? { gemessen: false, text: NACHT_TEXT.PREIS_NICHT_GEMESSEN }
    : { gemessen: true, jeNacht: preis, offen: gelesen && soll ? Math.round((soll - nachgewiesen) * preis * 100) / 100 : null, gesamt: gelesen && soll ? Math.round(soll * preis * 100) / 100 : null };   // nichts gelesen / keine Eingabe : kein Betrag erfunden
  if (preisEntschieden && e.alarmAb != null) {   // alerte : à partir du seuil (70), pas en dessous (69)
    const alarmAb = Number(e.alarmAb);
    const beobachtet = e.preisBeobachtet == null ? preis : Number(e.preisBeobachtet);
    kosten.alarmAb = alarmAb;
    kosten.alarm = Number.isFinite(alarmAb) && Number.isFinite(beobachtet) && Math.max(preis, beobachtet) >= alarmAb;
    kosten.text = `Preis je Nacht: ${euroSatz(preis)} (simuliert)`;
  }

  const zustand = !soll ? "keine_eingabe" : !gelesen ? "nicht gelesen" : nachgewiesen === soll ? "alle_nachgewiesen" : "offen";
  const texte = [];
  if (zustand === "keine_eingabe") texte.push("Keine Nacht oder keine Person angefragt.");
  else if (zustand === "nicht gelesen") texte.push(`Unterkünfte nicht gelesen — ${soll} Personennächte nicht geprüft.`);
  else {
    texte.push(`${nachgewiesen} von ${soll} Personennächten nachgewiesen, ${soll - nachgewiesen} offen.`);
    if (doppelt) texte.push(`${doppelt} Personennächte doppelt eingetragen — nichts davon gilt als nachgewiesen.`);
    for (const x of personen) if (x.offen) texte.push(`${x.wer}: ${x.offen} von ${x.soll} Nächten offen (${x.offeneLaeufe.join(", ")})`);
    const frei = kapazitaet.reduce((s, k) => s + (k.freieBetten || 0) + (k.ohneNamen || 0), 0);
    if (frei && nachgewiesen < soll) texte.push(`Freie Kapazität ohne Belegung auf den Namen: ${frei} Bettnächte — kein Nachweis.`);
    if (storniert) texte.push(`${storniert} stornierte Belegungen nicht gezählt.`);
  }
  if (kosten.gemessen && kosten.text) texte.push(`${kosten.text}.`);
  if (kosten.alarm) texte.push(`Achtung: ab ${euroSatz(kosten.alarmAb)} je Nacht ist eine neue Freigabe nötig.`);
  if (!kosten.gemessen) texte.push(NACHT_TEXT.PREIS_NICHT_GEMESSEN);
  else if (kosten.offen != null) texte.push(`Kosten offen (simuliert): ${euroSatz(kosten.offen)} bei ${euroSatz(kosten.jeNacht)} je Nacht.`);
  return Object.freeze({ zustand, quelle: gelesen ? "gelesen" : "nicht gelesen", naechte, soll, nachgewiesen, offen: gelesen ? soll - nachgewiesen : null,
    doppelt, storniert, kapazitaet, personen, kosten, texte });
}
