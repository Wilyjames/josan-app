// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF (ordre de Wilfrid, 11.11.2026) — LE PLAN DEMANDE LA VOITURE.
//
//  « Quand le planificateur coche « Auto » pour un collaborateur dans le
//  Wochenplan, le Fuhrpark-Manager reçoit une notification : ce collaborateur a
//  besoin d'une voiture. S'il n'en a pas, le système le signale, cherche une
//  voiture LIBRE et la PROPOSE ; il vérifie le permis et que tout est OK (TÜV,
//  places). Vue d'ensemble par semaine, et la semaine suivante pour anticiper. »
//
//  Modèle : unterkunft/planBedarf.js (le plan produit le besoin, le module le lit).
//  Ce fichier est PUR (aucun React, aucun stockage) : il lit le plan (`data.weeks`,
//  case « Auto » = `e.auto` de `allEinsaetze`), les affectations du Fuhrpark
//  (`zuordnungen`, périodes historisées), les véhicules et les permis, et rend
//  la liste des besoins. Aucune écriture : l'affectation passe par le chemin
//  existant (`fp.zuordnen`, contrôle de collision compris).
//
//  UN BESOIN = (semaine, Mitarbeiter) : les jours de la semaine où son Auto est
//  coché. Il est COUVERT quand, chaque jour, le MA a un véhicule affecté
//  (période valable ce jour-là), TÜV OK, véhicule roulant, permis OK et assez de
//  places pour son groupe. Sinon il est OUVERT, avec ses motifs.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay, isoWeek, revDate } from "../../lib/dates.js";
import { fahrzeugFuerMitarbeiterAm, mitarbeiterFuerFahrzeugAm, fahrzeugNutzungssperre, fuehrerscheinSperreFuerZeitraum } from "./logic.js";
import { fahrzeugEmpfehlung } from "./effizienz.js";
import { sitzplaetze } from "../fahrgemeinschaft/logic.js";
import { schalterAn } from "../../data/backendFlag.js";

/** Les motifs d'un besoin ouvert, dans l'ordre où le Fuhrpark-Manager les traite. */
export const BEDARF_MOTIVE = Object.freeze({
  kein_fahrzeug: "Kein Fahrzeug zugeordnet",
  fahrzeug_gesperrt: "Fahrzeug nicht fahrbereit (Werkstatt/stillgelegt)",
  tuev: "TÜV abgelaufen",
  fuehrerschein: "Führerschein fehlt oder ist nicht gültig",
  plaetze: "Zu wenige Plätze für die Gruppe",
  unbekannt: "Mitarbeiter nicht in der Stammliste",
});

const iso = (x) => { const d = revDate(x); return d ? isoDay(d) : clean(x).slice(0, 10); };
const plusTage = (tag, n) => { const d = new Date(`${tag}T12:00:00`); d.setDate(d.getDate() + n); return isoDay(d); };

/** Le lundi (ISO) de la semaine d'un jour. */
export function montagVon(tagIso) {
  const d = new Date(`${clean(tagIso).slice(0, 10)}T12:00:00`);
  if (isNaN(d)) return "";
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDay(d);
}

/** La semaine courante et la suivante (anticipation), en lundis ISO. */
export function bedarfWochen(heute = new Date()) {
  const m = montagVon(iso(heute));
  return m ? [m, plusTage(m, 7)] : [];
}

/** Clé stable d'un besoin (et de sa cloche) : semaine + MA (+ période vue). */
export function bedarfSchluessel(b) {
  return `fz-bedarf:${b.montag}:${b.maId || clean(b.name).toLowerCase()}:${b.von}_${b.bis}`;
}

/** Les lignes « Auto » du plan pour les semaines demandées, chaque jour avec
 *  la taille du groupe (toutes les personnes planifiées sur la même Baustelle
 *  ce jour-là) et le nombre d'Autos cochés pour ce groupe. */
export function autoZeilen(data, montage = []) {
  if (!data || !Array.isArray(data.weeks)) return [];
  const wochen = new Set(montage.map((m) => clean(m).slice(0, 10)));
  const alle = allEinsaetze(data).map((e) => {
    const d = dayDate(e.monday, e.tag);
    return d ? { ...e, datum: isoDay(d), montag: iso(e.monday) } : null;
  }).filter((e) => e && (!wochen.size || wochen.has(e.montag)));
  const gruppe = new Map();
  for (const e of alle) {
    const k = `${e.datum}|${clean(e.baustelle).toLowerCase()}`;
    const g = gruppe.get(k) || { personen: 0, autos: 0 };
    g.personen += 1; if (e.auto) g.autos += 1;
    gruppe.set(k, g);
  }
  return alle.filter((e) => e.auto).map((e) => {
    const g = gruppe.get(`${e.datum}|${clean(e.baustelle).toLowerCase()}`) || { personen: 1, autos: 1 };
    return { maId: clean(e.maId), name: clean(e.name), baustelle: clean(e.baustelle), datum: e.datum, montag: e.montag,
      personen: g.personen, autos: Math.max(1, g.autos), plaetzeNoetig: Math.ceil(g.personen / Math.max(1, g.autos)) };
  });
}

/** Le véhicule d'un MA un jour donné : la période historisée d'abord, sinon le
 *  conducteur courant de la fiche (véhicule sans période). */
export function fahrzeugDesMa({ zuordnungen = [], fahrzeuge = [], maId = "", datum = "" } = {}) {
  if (!maId) return null;
  const id = fahrzeugFuerMitarbeiterAm(zuordnungen, maId, datum);
  if (id) return (fahrzeuge || []).find((f) => f.id === id) || { id };
  const roh = (fahrzeuge || []).find((f) => f && f.mitarbeiterId === maId && !mitarbeiterFuerFahrzeugAm(zuordnungen, f.id, datum));
  return roh || null;
}

/** Libre sur [von, bis] pour ce MA : aucun autre conducteur, aucun jour. */
export function fahrzeugFrei({ fahrzeug, zuordnungen = [], von, bis, maId = "" } = {}) {
  if (!fahrzeug || !von) return false;
  for (let t = von; t <= (bis || von); t = plusTage(t, 1)) {
    const z = mitarbeiterFuerFahrzeugAm(zuordnungen, fahrzeug.id, t);
    if (z && z.mitarbeiterId && z.mitarbeiterId !== maId) return false;
    if (!z && fahrzeug.mitarbeiterId && fahrzeug.mitarbeiterId !== maId) return false;
  }
  return true;
}

const gesperrt = (f) => f && (f.status === "werkstatt" || f.status === "stillgelegt");

/** Proposition de véhicules LIBRES pour un besoin : roulants, TÜV valable
 *  jusqu'au dernier jour, assez de places, triés par `fahrzeugEmpfehlung`
 *  (taille, sobriété) ; chacun dit pourquoi. */
export function fahrzeugVorschlaege({ bedarf, fahrzeuge = [], zuordnungen = [], max = 3 } = {}) {
  if (!bedarf) return [];
  const bisTag = new Date(`${bedarf.bis}T12:00:00`);
  const liste = fahrzeugEmpfehlung(fahrzeuge, { personen: bedarf.plaetzeNoetig || 1 }, {
    sperreFn: (f) => (gesperrt(f) ? "gesperrt" : fahrzeugNutzungssperre(f, bisTag)),
    sitzeFn: sitzplaetze,
    frei: (f) => fahrzeugFrei({ fahrzeug: f, zuordnungen, von: bedarf.von, bis: bedarf.bis, maId: bedarf.maId }),
  });
  return liste.slice(0, max).map((v) => ({ ...v, gruende: ["frei im Zeitraum", "TÜV gültig", ...v.gruende] }));
}

/** LE CŒUR : les besoins véhicule du plan pour les semaines demandées.
 *  @returns {Array<{schluessel, montag, kw, maId, name, baustellen, tage, von, bis,
 *    plaetzeNoetig, fahrzeugId, kennzeichen, status:"gedeckt"|"offen", motive:string[], vorschlaege}>} */
export function fahrzeugBedarf({ data, montage = [], mitarbeiter = [], fahrzeuge = [], zuordnungen = [], fuehrerscheine = {}, vorschlagMax = 3 } = {}) {
  const zeilen = autoZeilen(data, montage);
  const proMa = new Map();
  for (const z of zeilen) {
    const ma = (z.maId && mitarbeiter.find((m) => m && m.id === z.maId)) || mitarbeiter.find((m) => m && gleicherName(m.name, z.name)) || null;
    const maId = (ma && ma.id) || z.maId || "";
    const k = `${z.montag}|${maId || z.name.toLowerCase()}`;
    const b = proMa.get(k) || { montag: z.montag, maId, name: (ma && ma.name) || z.name, bekannt: !!ma, tage: [] };
    b.tage.push({ datum: z.datum, baustelle: z.baustelle, plaetzeNoetig: z.plaetzeNoetig, personen: z.personen });
    proMa.set(k, b);
  }
  const out = [];
  for (const b of proMa.values()) {
    b.tage.sort((x, y) => x.datum.localeCompare(y.datum));
    const von = b.tage[0].datum, bis = b.tage[b.tage.length - 1].datum;
    const plaetzeNoetig = Math.max(...b.tage.map((t) => t.plaetzeNoetig));
    const motive = new Set();
    let fz = null;
    if (!b.bekannt) motive.add("unbekannt");
    for (const t of b.tage) {
      const f = fahrzeugDesMa({ zuordnungen, fahrzeuge, maId: b.maId, datum: t.datum });
      const voll = f && (fahrzeuge || []).find((x) => x.id === f.id);
      t.fahrzeugId = f ? f.id : null;
      if (!voll) { motive.add("kein_fahrzeug"); continue; }
      fz = fz || voll;
      if (gesperrt(voll)) motive.add("fahrzeug_gesperrt");
      if (fahrzeugNutzungssperre(voll, new Date(`${t.datum}T12:00:00`))) motive.add("tuev");
      if (sitzplaetze(voll) < t.plaetzeNoetig) motive.add("plaetze");
    }
    const fs = b.maId ? (fuehrerscheine || {})[b.maId] : null;
    if (b.bekannt && fuehrerscheinSperreFuerZeitraum(fs || null, `${von}T00:00:00`, `${bis}T23:59:59`)) motive.add("fuehrerschein");
    const reihe = Object.keys(BEDARF_MOTIVE).filter((m) => motive.has(m));
    const eintrag = {
      montag: b.montag, kw: isoWeek(new Date(`${b.montag}T12:00:00`)), maId: b.maId, name: b.name,
      baustellen: [...new Set(b.tage.map((t) => t.baustelle).filter(Boolean))], tage: b.tage, von, bis, plaetzeNoetig,
      fahrzeugId: fz ? fz.id : null, kennzeichen: fz ? clean(fz.kennzeichen) : "",
      status: reihe.length ? "offen" : "gedeckt", motive: reihe,
    };
    eintrag.schluessel = bedarfSchluessel(eintrag);
    const brauchtFahrzeug = reihe.some((m) => m === "kein_fahrzeug" || m === "fahrzeug_gesperrt" || m === "tuev" || m === "plaetze");
    eintrag.vorschlaege = brauchtFahrzeug ? fahrzeugVorschlaege({ bedarf: eintrag, fahrzeuge, zuordnungen, max: vorschlagMax }) : [];
    out.push(eintrag);
  }
  return out.sort((a, b) => a.montag.localeCompare(b.montag) || (a.status === b.status ? 0 : a.status === "offen" ? -1 : 1) || a.von.localeCompare(b.von) || a.name.localeCompare(b.name));
}

/** Übersicht par semaine : besoins, couverts, ouverts. */
export function bedarfUebersicht(bedarf = [], montage = []) {
  return montage.map((m) => {
    const w = bedarf.filter((b) => b.montag === m);
    return { montag: m, kw: isoWeek(new Date(`${m}T12:00:00`)), gesamt: w.length,
      gedeckt: w.filter((b) => b.status === "gedeckt").length, offen: w.filter((b) => b.status === "offen").length };
  });
}

/** Le texte de la cloche (allemand, comme toutes les cloches de la maison). */
export function bedarfGlockeText(b, datumFmt = (d) => d) {
  const bs = b.baustellen.length ? b.baustellen.join(", ") : "—";
  const motiv = b.motive.map((m) => BEDARF_MOTIVE[m]).join(" · ");
  return `${b.name} braucht ein Fahrzeug (KW ${b.kw}, ${bs}, ${datumFmt(b.von)}${b.bis !== b.von ? "–" + datumFmt(b.bis) : ""})${motiv ? " — " + motiv : ""}.`;
}

/** Interrupteur des cloches « braucht ein Fahrzeug » : elles ajoutent du travail
 *  au Fuhrpark-Manager → Standard AUS (règle de la maison) ; A/Wilfrid basculent
 *  `read_from["fuhrpark:bedarf_glocke"] = "an"`. L'écran, lui, est visible tout de suite. */
export const BEDARF_GLOCKE_SCHALTER = "fuhrpark:bedarf_glocke";
export const BEDARF_GLOCKE_TYP = "fz_bedarf";
export function bedarfGlockeAn() { try { return schalterAn(BEDARF_GLOCKE_SCHALTER); } catch { return false; } }
export const BEDARF_GLOCKE_EMPFAENGER = Object.freeze(["dispo:fuhrpark", "dispo:chefin"]);

/** Les cloches qu'émettrait la règle maintenant : une par besoin OUVERT et par
 *  destinataire, id stable (semaine, MA, période) ; `soll` = les ids à garder —
 *  tout autre `fz-bedarf:` posé est retiré (besoin couvert ou Auto décoché). */
export function bedarfGlocken(bedarf = [], datumFmt = (d) => d) {
  const lot = [], soll = [];
  for (const b of bedarf) {
    if (b.status !== "offen") continue;
    for (const an of BEDARF_GLOCKE_EMPFAENGER) {
      const id = `${b.schluessel}:${an}`;
      soll.push(id);
      lot.push({ id, an, typ: BEDARF_GLOCKE_TYP, prioritaet: b.motive.includes("kein_fahrzeug") || b.motive.includes("fuehrerschein") ? "hoch" : "normal",
        titel: "Fahrzeug benötigt", text: bedarfGlockeText(b, datumFmt), ziel: { view: "fzzuord" } });   // « Auto ↔ Mitarbeiter » porte le Fahrzeugbedarf en tête (fzbedarf : quand A ajoute le menu)
    }
  }
  return { lot, soll };
}
