// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF (ordre de Proprietaire, 11.11.2026) — LE PLAN DEMANDE LA VOITURE.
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
import { rueckholungOffen } from "./austrittRueckholung1223.js"; import { clean, gleicherName } from "../../lib/format.js";
import { allEinsaetzeGemerkt as allEinsaetze } from "../../lib/woche.js";   // 23.12 : la semaine inchangée ne se redéplie plus (le calcul partait à chaque changement de semaine)
import { dayDate, isoDay, isoWeek, revDate } from "../../lib/dates.js";
import { ohneTuevDatumAn, OHNE_TUEV_DATUM_TEXT } from "../v2/ressourcen/ohneTuevDatum1224.js";
import { fahrzeugFuerMitarbeiterAm, mitarbeiterFuerFahrzeugAm, fahrzeugNutzungssperre, fuehrerscheinSperreFuerZeitraum, tuevInfo, fuehrerscheinStatus, fahrtenJeFahrzeug } from "./logic.js";
import { fahrzeugEmpfehlung } from "./effizienz.js"; import { baldTage } from "../../lib/warnFristen1225.js";
import { sitzplaetze } from "../fahrgemeinschaft/logic.js";
import { schalterAn } from "../../data/backendFlag.js"; import { abHeute } from "../../lib/abHeute1223.js";
import { mitFahrerPlatz } from "../v2/ressourcen/plaetze1222.js";   // fix:v2_fahrzeug_plaetze_1222 (AUS : la valeur d'avant)
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";

/** Les places d'un véhicule pour une ÉQUIPE : `plaetzeNoetig` compte le conducteur, `sitzplaetze` ne le compte pas ; la clé
 *  fix:v2_fahrzeug_plaetze_1222 l'ajoute (cinq personnes tiennent dans une voiture à cinq sièges). AUS : comme avant. */
export const plaetzeFuerTeam = (f) => mitFahrerPlatz(sitzplaetze(f));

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
  const alle = allEinsaetze(!wochen.size ? data : { weeks: data.weeks.map((w) => (w && wochen.has(iso(w.monday)) ? w : null)) }).map((e) => {   // VITESSE 23.12 : seules les semaines demandées sont dépliées (le rang `wi` reste celui du plan)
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
      ort: ortEingabe({ tp: e.tp, baustelle: e.baustelle, buch: (data.stammdaten && data.stammdaten.baustellenAdr) || null }),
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
export function fahrzeugVorschlaege({ bedarf, fahrzeuge = [], zuordnungen = [], protokolle = [], max = 3 } = {}) {
  if (!bedarf) return [];
  const bisTag = new Date(`${bedarf.bis}T12:00:00`);
  const liste = fahrzeugEmpfehlung(fahrzeuge, { personen: bedarf.plaetzeNoetig || 1 }, {
    sperreFn: (f) => (gesperrt(f) ? "gesperrt" : fahrzeugNutzungssperre(f, bisTag) || (ohneTuevDatumAn() && !clean(f.tuevBis) && !(bedarf.maId && f.mitarbeiterId === bedarf.maId) ? OHNE_TUEV_DATUM_TEXT : null)),   // fix:fahrzeug_ohne_tuev_datum_1224
    sitzeFn: plaetzeFuerTeam,
    frei: (f) => fahrzeugFrei({ fahrzeug: f, zuordnungen, von: bedarf.von, bis: bedarf.bis, maId: bedarf.maId }),
  });
  const weg = new Map((fahrzeuge || []).map((f) => [f && f.id, f && rueckholungOffen({ zuordnungen, protokolle, fahrzeuge }, f.id)])), da = liste.filter((v) => !weg.get(v.fahrzeugId)); return [...da, ...liste.filter((v) => weg.get(v.fahrzeugId))].slice(0, max).map((v) => { const z = weg.get(v.fahrzeugId); return { ...v, gruende: [z ? `noch nicht zurück${z.mitarbeiterName ? ` von ${z.mitarbeiterName}` : ""}` : "frei im Zeitraum", "TÜV gültig", ...v.gruende] }; });   // A4 23.12 : la voiture d'une personne partie vient en dernier, et le dit
}

/** LE CŒUR : les besoins véhicule du plan pour les semaines demandées.
 *  @returns {Array<{schluessel, montag, kw, maId, name, baustellen, tage, von, bis,
 *    plaetzeNoetig, fahrzeugId, kennzeichen, status:"gedeckt"|"offen", motive:string[], vorschlaege}>} */
export function fahrzeugBedarf({ data, montage = [], mitarbeiter = [], fahrzeuge = [], zuordnungen = [], protokolle = [], fuehrerscheine = {}, vorschlagMax = 3 } = {}) {
  const zeilen = autoZeilen(data, montage);
  const proMa = new Map();
  for (const z of zeilen) {
    const ma = (z.maId && mitarbeiter.find((m) => m && m.id === z.maId)) || mitarbeiter.find((m) => m && gleicherName(m.name, z.name)) || null;
    const maId = (ma && ma.id) || z.maId || "";
    const k = `${z.montag}|${maId || z.name.toLowerCase()}`;
    const b = proMa.get(k) || { montag: z.montag, maId, name: (ma && ma.name) || z.name, bekannt: !!ma, tage: [] };
    b.tage.push({ datum: z.datum, baustelle: z.baustelle, ort: z.ort, plaetzeNoetig: z.plaetzeNoetig, personen: z.personen });
    proMa.set(k, b);
  }
  const out = [];
  for (const b of proMa.values()) {
    b.tage.sort((x, y) => x.datum.localeCompare(y.datum));
    const von = b.tage[0].datum, bis = b.tage[b.tage.length - 1].datum;
    const plaetzeNoetig = Math.max(...b.tage.map((t) => t.plaetzeNoetig));
    const motive = new Set(); const urteilVon = abHeute({ von, bis }).von;   // ressourcen:zuweisen_ab_heute_1223 : ce qui commence aujourd'hui couvre les jours qui restent (AUS : toute la semaine)
    let fz = null;
    if (!b.bekannt) motive.add("unbekannt");
    for (const t of b.tage) {
      const f = fahrzeugDesMa({ zuordnungen, fahrzeuge, maId: b.maId, datum: t.datum });
      const voll = f && (fahrzeuge || []).find((x) => x.id === f.id);
      t.fahrzeugId = f ? f.id : null;
      t.motive = [];   // A4 23.12 : les motifs de CE jour — un lecteur qui commence en milieu de semaine ne juge plus les jours passés
      if (!voll) { t.motive.push("kein_fahrzeug"); if (t.datum >= urteilVon) motive.add("kein_fahrzeug"); continue; }
      if (t.datum >= urteilVon) fz = fz || voll;
      if (gesperrt(voll)) t.motive.push("fahrzeug_gesperrt");
      if (fahrzeugNutzungssperre(voll, new Date(`${t.datum}T12:00:00`))) t.motive.push("tuev");
      if (plaetzeFuerTeam(voll) < t.plaetzeNoetig) t.motive.push("plaetze");
      if (t.datum >= urteilVon) for (const m of t.motive) motive.add(m);
    }
    const fs = b.maId ? (fuehrerscheine || {})[b.maId] : null;
    if (b.bekannt) for (const t of b.tage) if (fuehrerscheinSperreFuerZeitraum(fs || null, `${t.datum}T12:00:00`, `${t.datum}T12:00:00`)) t.motive.push("fuehrerschein");   // midi (24.12) : hors de l'heure de Berlin, minuit tombait au jour d'après et un permis valable ce jour-là paraissait expiré
    if (b.bekannt && fuehrerscheinSperreFuerZeitraum(fs || null, `${urteilVon}T12:00:00`, `${bis}T12:00:00`)) motive.add("fuehrerschein");
    const reihe = Object.keys(BEDARF_MOTIVE).filter((m) => motive.has(m));
    const eintrag = {
      montag: b.montag, kw: isoWeek(new Date(`${b.montag}T12:00:00`)), maId: b.maId, name: b.name,
      baustellen: [...new Set(b.tage.map((t) => t.baustelle).filter(Boolean))], tage: b.tage, von, bis, plaetzeNoetig,
      orte: [...new Map(b.tage.filter((t) => t.baustelle).map((t) => [ortSchluessel(t.ort), t.ort])).values()],
      fahrzeugId: fz ? fz.id : null, kennzeichen: fz ? clean(fz.kennzeichen) : "",
      status: reihe.length ? "offen" : "gedeckt", motive: reihe,
    };
    eintrag.schluessel = bedarfSchluessel(eintrag);
    const brauchtFahrzeug = reihe.some((m) => m === "kein_fahrzeug" || m === "fahrzeug_gesperrt" || m === "tuev" || m === "plaetze");
    eintrag.vorschlaege = brauchtFahrzeug ? fahrzeugVorschlaege({ bedarf: urteilVon === von ? eintrag : { ...eintrag, von: urteilVon }, fahrzeuge, zuordnungen, protokolle, max: vorschlagMax }) : [];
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
 *  au Fuhrpark-Manager → Standard AUS (règle de la maison) ; A/Proprietaire basculent
 *  `read_from["fuhrpark:bedarf_glocke"] = "an"`. L'écran, lui, est visible tout de suite. */
export const BEDARF_GLOCKE_SCHALTER = "fuhrpark:bedarf_glocke";
export const BEDARF_GLOCKE_TYP = "fz_bedarf";
export function bedarfGlockeAn() { try { return schalterAn(BEDARF_GLOCKE_SCHALTER); } catch { return false; } }
export const BEDARF_GLOCKE_EMPFAENGER = Object.freeze(["dispo:fuhrpark", "dispo:chefin"]);
/** 17.11.2026 (M6.DIAG, écart CTRL fz_bedarf) — QUI SONNE. Tout compte Dispo faisait tourner la sentinelle ; or les
 *  Zuordnungen ne se lisent qu'avec `fuhrpark.select` et les Führerscheine qu'avec la vue pleine (`fuhrpark_fs_voll` :
 *  voll_lesen, write ou sonder.fuehrerschein_pflegen). Un compte qui voit moins calcule un autre texte (motif) ou un
 *  autre `soll` : la cloche est réécrite NON LUE, ou retirée puis ravivée, à chaque ouverture — ping-pong entre
 *  rôles. Sous `read_from["fuhrpark:bedarf_glocke_nur_voll"] = "an"` (AUS) : seul un compte qui voit TOUT envoie et
 *  retire. AUS : tout compte, comme avant. `darf` = `hatRecht` (lib/rechte.js), injecté. */
export const BEDARF_GLOCKE_NUR_VOLL_SCHALTER = "fuhrpark:bedarf_glocke_nur_voll";
export const BEDARF_GLOCKE_VOLL_RECHTE = Object.freeze(["fuhrpark.voll_lesen", "fuhrpark.write", "sonder.fuehrerschein_pflegen"]);
export function bedarfGlockeSender(darf) {
  const nurVoll = (() => { try { return schalterAn(BEDARF_GLOCKE_NUR_VOLL_SCHALTER) === true; } catch { return false; } })();
  if (!nurVoll) return true;
  try { return typeof darf === "function" && darf("fuhrpark.select") === true && BEDARF_GLOCKE_VOLL_RECHTE.some((r) => darf(r) === true); } catch { return false; }
}

/** Les cloches qu'émettrait la règle maintenant : une par besoin OUVERT et par
 *  destinataire, id stable (semaine, MA, période) ; `soll` = les ids à garder —
 *  tout autre `fz-bedarf:` posé est retiré (besoin couvert ou Auto décoché). */
export function bedarfGlocken(bedarf = [], datumFmt = (d) => d, heute = "") {   // 24.12.2026 : `heute` lu → un besoin entièrement passé ne sonne plus
  const lot = [], soll = [];
  for (const b of bedarf) {
    if (b.status !== "offen" || (heute && b.bis && b.bis < heute)) continue;
    for (const an of BEDARF_GLOCKE_EMPFAENGER) {
      const id = `${b.schluessel}:${an}`;
      soll.push(id);
      lot.push({ id, an, typ: BEDARF_GLOCKE_TYP, prioritaet: b.motive.includes("kein_fahrzeug") || b.motive.includes("fuehrerschein") ? "hoch" : "normal",
        titel: "Fahrzeug benötigt", text: bedarfGlockeText(b, datumFmt), ziel: { view: "fzzuord" } });   // « Auto ↔ Mitarbeiter » porte le Fahrzeugbedarf en tête (fzbedarf : quand A ajoute le menu)
    }
  }
  return { lot, soll };
}

/** L'ADRESSE DU CHANTIER = le TREFFPUNKT (complément de Proprietaire, 11.11). La résolution est celle de la
 *  fonction centrale `lib/baustellenOrt.js` (A.chef-lib, asynchrone : lien de carte → point → adresse),
 *  appelée par l'écran. Ici, seulement ce qu'elle lit : le Treffpunkt du jour (`tp`) et l'adresse de base
 *  enregistrée (`adresse`, stammdaten.baustellenAdr). Aucun juge du Treffpunkt dans ce fichier. */
export function ortEingabe({ tp = "", baustelle = "", buch = null } = {}) {
  return { baustelle: clean(baustelle), tp: clean(tp), adresse: baustellenAdresse(buch, baustelle) || "" };
}
export const ortSchluessel = (o) => `${(o && o.baustelle) || ""}|${(o && o.tp) || ""}|${(o && o.adresse) || ""}`;

const inWoche = (tag, montag) => !!tag && tag >= montag && tag <= plusTage(montag, 6);

/** RÉCAPITULATIF DE LA SEMAINE Fuhrpark (complément 2 de Proprietaire, 11.11) : besoins couverts / ouverts,
 *  véhicules utilisés avec km et coûts (Kraftstoff-Anfragen genehmigt + Kfz-Kosten datées de la semaine),
 *  échéances TÜV (≤ 30 jours après la fin de semaine ou dépassé) et permis des MA du besoin, véhicules libres.
 *  Pur ; `anfragen` = Kraftstoff-Anfragen (Leitstand), `kfzKosten` = fp.kfzKosten. */
export function wochenRueckblick({ montag, bedarf = [], data = null, fahrzeuge = [], zuordnungen = [], mitarbeiter = [], fuehrerscheine = {}, anfragen = [], kfzKosten = [], jetzt = new Date() } = {}) {
  const sonntag = plusTage(montag, 6);
  const w = bedarf.filter((b) => b.montag === montag);
  const einsaetze = data && Array.isArray(data.weeks) ? allEinsaetze(data).filter((e) => e.auto).map((e) => {
    const d = dayDate(e.monday, e.tag); return { id: e.id, name: e.name, auto: true, baustelle: e.baustelle, uhrzeit: e.uhrzeit, datumIso: d ? isoDay(d) : null };
  }).filter((e) => inWoche(e.datumIso, montag)) : [];
  const proFz = fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze, anfragen, zuordnungen, periode: "woche", ankerIso: `${montag}T12:00:00` });
  const kostenFz = new Map();
  for (const k of kfzKosten || []) {
    const t = clean(k && k.datum).slice(0, 10);
    if (k && k.fahrzeugId && inWoche(t, montag)) kostenFz.set(k.fahrzeugId, (kostenFz.get(k.fahrzeugId) || 0) + (+k.betrag || 0));
  }
  const fahrzeugeGenutzt = proFz.filter((x) => x.summe.anzahl > 0 || kostenFz.has(x.fahrzeug.id)).map((x) => ({
    fahrzeugId: x.fahrzeug.id, kennzeichen: clean(x.fahrzeug.kennzeichen), fahrten: x.summe.anzahl, km: Math.round(x.summe.km * 10) / 10,
    kraftstoff: x.summe.betrag || 0, kfzKosten: kostenFz.get(x.fahrzeug.id) || 0 }));
  const ende = new Date(`${sonntag}T12:00:00`), grenze = new Date(`${plusTage(sonntag, baldTage())}T12:00:00`);
  // BA-05 / R-05 (M2.audit-flotte) : la semaine EN COURS se juge à aujourd'hui, pas au dimanche — un TÜV
  // encore valable mercredi n'est pas « abgelaufen » ; le permis compte ses jours depuis aujourd'hui.
  // Semaine passée ou à venir : au dimanche, comme avant. La liste « frei » (planifier la semaine) reste au dimanche.
  const jt = jetzt instanceof Date && !isNaN(jetzt) ? isoDay(jetzt) : "";
  const stichtag = jt && jt >= montag && jt <= sonntag ? new Date(`${jt}T12:00:00`) : ende;
  const tuevFaellig = (fahrzeuge || []).filter((f) => f && f.status !== "stillgelegt" && f.tuevBis).map((f) => ({ f, t: tuevInfo(f.tuevBis, stichtag) }))
    .filter(({ f, t }) => t && (t.stufe === "abgelaufen" || clean(f.tuevBis).slice(0, 10) <= isoDay(grenze)))
    .map(({ f, t }) => ({ fahrzeugId: f.id, kennzeichen: clean(f.kennzeichen), tuevBis: clean(f.tuevBis).slice(0, 10), abgelaufen: t.stufe === "abgelaufen" }));
  const fsFaellig = [];
  for (const b of w) {
    if (!b.maId) continue;
    const st = fuehrerscheinStatus((fuehrerscheine || {})[b.maId] || null, stichtag);
    if (st.status !== "gueltig") fsFaellig.push({ maId: b.maId, name: b.name, status: st.status, label: st.label });
  }
  const frei = (fahrzeuge || []).filter((f) => f && f.status !== "werkstatt" && f.status !== "stillgelegt"
    && !fahrzeugNutzungssperre(f, ende) && fahrzeugFrei({ fahrzeug: f, zuordnungen, von: montag, bis: sonntag, maId: "" }))
    .map((f) => ({ fahrzeugId: f.id, kennzeichen: clean(f.kennzeichen), sitze: sitzplaetze(f) }));
  return {
    montag, kw: isoWeek(new Date(`${montag}T12:00:00`)),
    bedarf: { gesamt: w.length, gedeckt: w.filter((b) => b.status === "gedeckt").length, offen: w.filter((b) => b.status === "offen").length },
    fahrzeugeGenutzt,
    km: Math.round(fahrzeugeGenutzt.reduce((s, x) => s + x.km, 0) * 10) / 10,
    kosten: { kraftstoff: fahrzeugeGenutzt.reduce((s, x) => s + x.kraftstoff, 0), kfz: fahrzeugeGenutzt.reduce((s, x) => s + x.kfzKosten, 0) },
    tuevFaellig, fsFaellig, frei,
  };
}
