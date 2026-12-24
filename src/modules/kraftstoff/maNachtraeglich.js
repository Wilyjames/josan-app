// ============================================================
//  T04 (12.11.2026, M1.ba-12) — KRAFTSTOFF CÔTÉ MITARBEITER : la Notfall-Tankung, corriger ou retirer sa demande,
//  « Beleg verloren ». Concept : coord/bus-1111 travail/concepts/T04.md (validé par le propriétaire).
//
//  INTERRUPTEUR `read_from["kraftstoff:ma_nachtraeglich"] = "ein"`, STANDARD AUS (absent ou toute autre valeur).
//  AUS : aucun bouton neuf, chaque geste de ce fichier refuse avant toute lecture ou écriture : l'app d'aujourd'hui.
//  Le serveur lit le MÊME interrupteur (forme « schalter » de la règle MA state:fuelreq.anfragen, migration T04).
//  Fiche : docs/schalter/kraftstoff-ma-nachtraeglich.md.
//
//  CE QUI EST TRANCHÉ ICI, ET POURQUOI :
//  ① Notfall-Tankung = une Anfrage NEUVE, passée par la porte d'aujourd'hui (`kraftstoffRepository.einreichen` :
//     idempotence, Schicht, TÜV, mois, cloche, Verlauf), en Besonderheit sans Schicht, qui porte en plus
//     `nachtraeglich` = { betrag, liter, grund, dateiIds, getanktAm } ; le ticket est aussi la pièce jointe de la demande
//     (`dateiIds`, n°139 : le Leitstand exige de l'ouvrir avant de décider). Ticket, montant, litres et motif sont
//     obligatoires (refus nommé AVANT toute écriture). Le Tank-Manager la reçoit « Nachträgliche Tankung — zu prüfen ».
//     Elle ne paie rien d'elle-même : le Tank-Manager décide avec ses portes d'aujourd'hui (annehmen / ablehnen).
//  ② Corriger : seulement le montant proposé, la remarque (`grund`) et, pour une Notfall-Tankung, son bloc
//     `nachtraeglich`. Tout le reste (Schicht, véhicule, trajet) : retirer puis redemander. Raison : ces champs-là
//     portent les portes de Schicht/TÜV/mois, qu'une correction ne rejoue pas.
//  ③ Retirer = archiver, jamais effacer : status « abgelehnt » (la liste fermée des statuts du serveur ne connaît
//     pas d'autre fin) + `zurueckgezogen` = { am, grund }. Pas d'`ablehnungsgrund` : c'est le mot du Tank-Manager.
//  ②③ « Pas encore traitée » = status « eingereicht », sans `bearbeiter` ni `ablehnungsgrund` (une demande
//     rouverte par le bureau a un bearbeiter : elle est entre ses mains). Le serveur juge la même chose sur
//     l'ANCIENNE valeur : une demande traitée entre-temps est refusée (42501), même si l'écran était périmé.
//  ④ « Beleg verloren » : le MA le DÉCLARE (`belegVerlustGemeldet` = { am, grund }) ; il ne l'enregistre pas.
//     Le Tank-Manager décide avec `belegverlustErfassen` — la règle bureau d'aujourd'hui, inchangée (cahier §7 :
//     seul le Tank-Manager, une fois par mois et par personne). La déclaration ne ferme pas la chasse au Beleg.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { readFromKarte } from "../../data/backendFlag.js";
import { clean, euro, zahlAusDe } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { FUELREQ_KEY, kraftstoffRepository } from "./repository.js";
import { belegFehlt } from "./logic.js"; import { motivPflichtAn } from "./motivPflicht.js"; import { FAHRT_MOTIVE } from "./verbrauchSchaetzung.js";

export const NACHTRAEGLICH_SCHALTER = "kraftstoff:ma_nachtraeglich";
export const NOTFALL_TITEL = "Nachträgliche Tankung — zu prüfen";
export const AUS_TEXT = "Diese Funktion ist noch nicht freigeschaltet"; export const NOTFALL_MOTIV_TEXT = "Grund aus der Liste wählen (Materialabholung, Werkstatt, Fahrt für das Büro, Sonstiges)"; /** HF7 v2 (17.11) : le motif de la liste fermée, choisi par le Mitarbeiter dans le formulaire ; "" = il vaut. */ export const notfallMotivFehler = (motiv) => (FAHRT_MOTIVE.some((m) => m.id === motiv) ? "" : NOTFALL_MOTIV_TEXT); /** HF9 : « 2026-11-17 » → « 17.11.2026 » ; tout autre texte est rendu tel quel. */ export const datumKurz = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : String(x || ""); };

/** L'interrupteur : « ein » seulement. */
export function nachtraeglichAn(karte = null) {
  try { return (karte || readFromKarte())[NACHTRAEGLICH_SCHALTER] === "ein"; } catch { return false; }
}

const zahl = (x) => {
  if (x == null || String(x).trim() === "") return NaN;
  return typeof x === "number" ? x : (zahlAusDe(x) ?? NaN);
};
const rund2 = (x) => Math.round(x * 100) / 100;

/** Le refus nommé d'une Notfall-Tankung incomplète, ou "". */
export function notfallFehler(e = {}) {
  const ids = (e.dateiIds || []).filter(Boolean);
  if (!ids.length) return "Foto oder PDF des Tankbelegs anhängen";
  const b = zahl(e.betrag);
  if (!(b > 0)) return "Betrag des Tankbelegs eintragen";
  const l = zahl(e.liter);
  if (!(l > 0)) return "Getankte Liter eintragen";
  if (!clean(e.grund)) return "Grund der Notfall-Tankung ist Pflicht";
  return "";
}

/** Pas encore traitée : le MA peut corriger ou retirer. */
export function offenFuerMa(a) {
  return !!a && a.status === "eingereicht" && !clean(a.bearbeiter) && !clean(a.ablehnungsgrund) && !a.zurueckgezogen && !a.imAusgang;
}

/** « Beleg verloren » déclarable : le Beleg est réclamé et rien n'est encore déclaré ni enregistré. */
export function belegVerlustMeldbar(a, now = new Date()) {
  return !!a && belegFehlt(a, now) && !a.belegVerlust && !a.belegVerlustGemeldet;
}

async function melde(n) { try { await notificationsRepository.sende(n); } catch (e) { console.warn("[kraftstoff] notification", e); } }

function eigeneOffene(S, anfrageId, maId) {
  const a = ((S && S.anfragen) || []).find((x) => x && x.id === anfrageId);
  if (!a || !maId || a.maId !== maId) throw new Error("Anfrage nicht gefunden");
  return a;
}
const lesen = async () => { const S = await sGet(FUELREQ_KEY, null); return S && typeof S === "object" ? S : { anfragen: [] }; };
const ersetzen = (S, neu) => ({ ...S, anfragen: (S.anfragen || []).map((x) => (x.id === neu.id ? neu : x)) });
const torAus = (karte) => { if (!nachtraeglichAn(karte)) throw new Error(AUS_TEXT); };

/** ① La Notfall-Tankung. `eingabe` = { maId, name, betrag, liter, grund, dateiIds, getanktAm, clientRequestId }. */
export async function notfallEinreichen(eingabe = {}, { karte = null, einreichen = null } = {}) {
  torAus(karte); return (einreichen || kraftstoffRepository.einreichen)(notfallAnfrage(eingabe));
}
/** La demande que la porte reçoit ; la même que l'écran garde sur le téléphone avant le premier essai. */
export function notfallAnfrage(eingabe = {}) {
  const f = notfallFehler(eingabe) || (eingabe.motiv ? notfallMotivFehler(eingabe.motiv) : "");
  if (f) throw new Error(f);
  const betrag = rund2(zahl(eingabe.betrag));
  const liter = rund2(zahl(eingabe.liter));
  const grund = clean(eingabe.grund);
  return {
    maId: eingabe.maId, name: eingabe.name,
    clientRequestId: eingabe.clientRequestId || null,
    schichtId: null, besonderheit: true,
    besonderheitGrund: "Notfall-Tankung: " + grund, grund, ...(eingabe.motiv ? { motiv: eingabe.motiv } : motivPflichtAn() ? { motiv: "sonstiges" } : {}),   // HF7 (17.11) : sous kraftstoff:motiv_pflicht, la porte (motivPflicht.js) et le serveur refusaient TOUTE Notfall-Tankung, déposée sans motif par un écran qui n'avait pas la liste. v2 : le formulaire a la liste, le motif envoyé est celui que le Mitarbeiter a choisi ; « sonstiges » n'est plus que le filet d'un appel sans motif. Banc : src/__tests__/hf7/hf7-notfall-tankung-motiv-pflicht.test.js
    betragVorschlag: betrag,
    // le ticket est la pièce jointe de la demande (n°139, `dateiIds`) : la garde du Leitstand « ouvrir avant de décider » le compte
    dateiId: (eingabe.dateiIds || []).filter(Boolean)[0], dateiIds: (eingabe.dateiIds || []).filter(Boolean),
    nachtraeglich: { betrag, liter, grund, dateiIds: (eingabe.dateiIds || []).filter(Boolean),
      getanktAm: clean(eingabe.getanktAm) || null, tankstelle: clean(eingabe.tankstelle) || null },
  };
}

const roh = {
  /** ② Corriger sa demande pas encore traitée : montant proposé, remarque, bloc Notfall. */
  async anfrageKorrigieren({ anfrageId, maId, betragVorschlag, grund, nachtraeglich, akteur = null, karte = null } = {}) {
    torAus(karte);
    const S = await lesen();
    const a = eigeneOffene(S, anfrageId, maId);
    if (!offenFuerMa(a)) throw new Error("Anfrage bereits bearbeitet — sie wird nicht mehr geändert");
    const neu = { ...a };
    if (betragVorschlag !== undefined) {
      const b = zahl(betragVorschlag);
      if (betragVorschlag !== null && !(b >= 0)) throw new Error("Betrag angeben");
      neu.betragVorschlag = betragVorschlag === null ? null : rund2(b);
    }
    if (grund !== undefined) neu.grund = clean(grund);
    if (a.nachtraeglich && nachtraeglich) {
      const n = { ...a.nachtraeglich, ...nachtraeglich };
      const f = notfallFehler(n);
      if (f) throw new Error(f);
      neu.nachtraeglich = { ...n, betrag: rund2(zahl(n.betrag)), liter: rund2(zahl(n.liter)), grund: clean(n.grund) };
      neu.betragVorschlag = neu.nachtraeglich.betrag;
    }
    if (JSON.stringify(neu) === JSON.stringify(a)) return a;
    await sSet(FUELREQ_KEY, ersetzen(S, neu));
    await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_ma_korrigiert", akteur: akteur || clean(a.name) || "Mitarbeiter",
      ref: a.id, vorher: a.betragVorschlag == null ? null : euro(a.betragVorschlag),
      nachher: neu.betragVorschlag == null ? null : euro(neu.betragVorschlag), grund: neu.grund || null });
    await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_anfrage", prioritaet: "info", id: "ks-anfrage:" + a.id,
      titel: "Kraftstoff-Anfrage korrigiert", text: `${clean(a.name) || "Mitarbeiter"} — ${neu.betragVorschlag != null ? euro(neu.betragVorschlag) : "Betrag offen"}`,
      ziel: { view: "fuel" } });
    return neu;
  },

  /** ③ Retirer sa demande pas encore traitée (archivée, jamais effacée). */
  async anfrageZurueckziehen({ anfrageId, maId, grund = "", akteur = null, karte = null } = {}) {
    torAus(karte);
    const S = await lesen();
    const a = eigeneOffene(S, anfrageId, maId);
    if (!offenFuerMa(a)) throw new Error("Anfrage bereits bearbeitet — sie wird nicht mehr zurückgezogen");
    const neu = { ...a, status: "abgelehnt", zurueckgezogen: { am: new Date().toISOString(), grund: clean(grund) || null } };
    await sSet(FUELREQ_KEY, ersetzen(S, neu));
    await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_ma_zurueckgezogen", akteur: akteur || clean(a.name) || "Mitarbeiter",
      ref: a.id, vorher: "eingereicht", nachher: "abgelehnt", grund: clean(grund) || null });
    await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_anfrage", prioritaet: "info", id: "ks-anfrage:" + a.id,
      titel: "Kraftstoff-Anfrage zurückgezogen", text: `${clean(a.name) || "Mitarbeiter"}` + (clean(grund) ? " — " + clean(grund) : ""),
      ziel: { view: "fuel" } });
    return neu;
  },

  /** ④ Déclarer « Beleg verloren ». Le Tank-Manager décide (belegverlustErfassen, inchangé). */
  async belegVerlustMelden({ anfrageId, maId, grund, akteur = null, karte = null } = {}) {
    torAus(karte);
    if (!clean(grund)) throw new Error("Der Grund ist Pflicht");
    const S = await lesen();
    const a0 = eigeneOffene(S, anfrageId, maId);
    const tx = ((S.transaktionen || []).find((t) => t && t.anfrageId === a0.id)) || null;
    const beleg = tx ? ((S.belege || []).find((b) => b && !b.geloescht && b.transaktionId === tx.id) || null) : null;
    if (!belegVerlustMeldbar({ ...a0, transaktion: tx, beleg })) throw new Error("Zu dieser Anfrage fehlt kein Beleg");
    const neu = { ...a0, belegVerlustGemeldet: { am: new Date().toISOString(), grund: clean(grund) } };
    await sSet(FUELREQ_KEY, ersetzen(S, neu));
    await logEreignis({ domaene: "kraftstoff", aktion: "belegverlust_gemeldet", akteur: akteur || clean(a0.name) || "Mitarbeiter",
      ref: tx ? tx.id : a0.id, grund: clean(grund), details: { anfrageId: a0.id } });
    await melde({ an: "dispo:kraftstoff", typ: "tankbeleg_verloren_gemeldet", prioritaet: "wichtig", id: "ks-verlust:" + a0.id,
      titel: "Beleg verloren gemeldet — bitte entscheiden", text: `${clean(a0.name) || "Mitarbeiter"} — ${clean(grund)}`,
      ziel: { view: "fuel" } });
    return neu;
  },
};

/** Les trois gestes d'écriture, dans la file de state:fuelreq (comme kraftstoffRepository). */
// Porte DÉCLARÉE (banc josan-v2-001 ⑥) : domaine « kraftstoff », comme kraftstoffRepository. torWache laisse passer la
// session « mitarbeiter » (ce n'est pas un profil) : ses écritures restent jugées au serveur par la règle MA de state:fuelreq ;
// un profil sans droit « kraftstoff » est refusé ici comme ailleurs.
export const maNachtraeglichRepository = seriellesRepository(FUELREQ_KEY, roh, { versuche: 2, wache: torWache("kraftstoff") });
