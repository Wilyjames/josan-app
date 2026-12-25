// ============================================================
//  LA PORTE « planSchreiben » — SMART v2, la dette nommée de la clause 374.
//
//  Le concept veut que Josan planifie SUR ORDRE, avec un oui à chaque fois,
//  par la porte de l'hôte, et avec sa trace. Ce fichier est cette porte, en
//  deux étages, tous deux sans écran ni magasin :
//
//  ① `planSchichtVorbereiten` est PURE. Elle lit les semaines, trouve la
//    Schicht (semaine, Kasten, jour) et la ligne libre de la fonction, fait
//    juger la personne par la porte de qualification de l'hôte
//    (`darf` = `tuerFuerName` : papiers, absences, formations, Zweitfunktion),
//    et rend la cellule telle qu'elle sera écrite, ou un refus avec son motif.
//    Elle ne touche à rien, elle ne crée rien : ni Kasten, ni ligne.
//
//  ② `planSchreibenTuer` est l'adaptateur. L'hôte lui donne `updateWeek`, la
//    lecture des semaines et le journal ; il rend la fonction que
//    `auftragLauf.js` appelle sous le nom `planSchreiben`. Un refus est un
//    THROW : `auftragLauf` ne compte comme refus qu'une porte qui lève, et
//    il rend alors le motif tel quel dans le compte rendu.
//
//  LES RÈGLES, MESURÉES PAR LE BANC.
//   · Pas d'écriture sans le oui : la porte n'est appelée que par le lot, après
//     le clic ; sans `von` (la personne qui a dit oui) elle refuse AVANT tout.
//   · Pas d'écriture sans la porte de qualification : `darf` absent = refus.
//   · Clause 436 : la personne planifiée est celle de « abgerechnet als ». La
//     porte ne pose que sur une ligne LIBRE (ni gemeldet ni abgerechnet) ; la
//     personne écrite est donc l'effective, et jamais sur une ligne dont
//     « abgerechnet als » désigne quelqu'un d'autre.
//   · La trace : `schicht_zugewiesen`, domaine plan, akteur « Josan », la
//     personne qui a dit oui dans `details.freigegebenVon`.
//   · La cloche « Neue Schicht zugewiesen » part à la personne planifiée,
//     comme pour un geste à la main ; si elle échoue, la porte le DIT
//     (`glocke: false`), elle ne l'avale pas.
// ============================================================
import { planFrisch } from "./planFrisch.js"; import { clean } from "../format.js"; import { monatSatz } from "../monatUngelesen1224.js";
import { anzeigeTag, dayDate, isoDay, berlinTag, monthKey, monthLabel } from "../dates.js"; import { ersterGesperrterMonat } from "../bugs947/monatsgarde.js";
import { funktionsCode, funktionsLabel } from "../funktionen.js"; import { schalterAn } from "../schalterKarte.js";
import { niemandVorOrt } from "../woche.js";
import { zellenEntscheidung, maSuchen, leereZelle, leereZeile } from "../../modules/einsatzsteuerung/logic.js";
import { schonEingeplantAmTag } from "../../modules/antraege/logic.js";
import { schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js";
import { istOrdre, ordreVorbereiten, ordreSchreiben } from "./planOrdre1224.js"; import { istRaus, rausVorbereiten, rausSchreiben } from "./planRaus1224.js"; import { istEntfernen, entfernenSchreiben } from "./planEntfernen.js"; import { istTausch, planTauschVorbereiten, tauschSchreiben } from "./planTausch.js"; import { PLANUNG_IST_STILL } from "../../modules/einsatzsteuerung/planStille.js"; import { planBestaetigungFuer, bildschirmZurueck } from "../../modules/assistent/planBestaetigt.js"; import { updaterZeuge, PLAN_UPDATER_REFUS } from "../../modules/assistent/planUpdaterWarten.js";   // AUDIT-2 S1 · n°1021 (même ligne : ce fichier est cité par numéro de ligne)

const R = (code, text) => Object.freeze({ code, text });

/** Les refus de la porte — une phrase allemande chacun, traduite à l'écran. */
export const PLAN_REFUS = Object.freeze({
  ohne_freigabe: R("ohne_freigabe", "Ohne dein Ja schreibt Wily nichts in den Plan."),
  ohne_tuer: R("ohne_tuer", "Die Prüfung der Einplanung ist hier nicht erreichbar; es wird nichts geschrieben."),
  nicht_gelesen: R("nicht_gelesen", "Die Unterlagen für die Prüfung sind noch nicht gelesen; es wird nichts geschrieben."),
  nur_plane: R("nur_plane", "Im Plan schreibt Wily vorerst nur « Plane … »; Duplizieren und Tauschen machst du selbst."),
  ohne_person: R("ohne_person", "Wen soll Wily einplanen? Es fehlt ein Name."),
  person_unbekannt: R("person_unbekannt", "Diesen Namen gibt es in den Stammdaten nicht."),
  person_mehrdeutig: R("person_mehrdeutig", "Dieser Name gehört mehreren Mitarbeitern; Wily plant ihn nicht."),
  ohne_ort: R("ohne_ort", "Auf welche Baustelle? Es fehlt der Name des Kastens."),
  ohne_tag: R("ohne_tag", "An welchem Tag? Es fehlt ein Datum oder ein Wochentag."),
  keine_woche: R("keine_woche", "Für diesen Tag gibt es keine Woche im Plan."),
  keine_schicht: R("keine_schicht", "An diesem Tag gibt es auf dieser Baustelle keine Schicht; ein neuer Kasten wird nicht angelegt."),
  mehrere_schichten: R("mehrere_schichten", "Mehrere Schichten passen; bitte genauer sagen, welche."),
  keine_zeile: R("keine_zeile", "Keine freie Zeile mit dieser Funktion in der Schicht; neue Zeilen legt Wily nicht an."),
  funktion_fehlt: R("funktion_fehlt", "Als was? In der Schicht ist keine Zeile frei. Nenn die Funktion, dann legt Wily eine neue an."),
  mehrere_zeilen: R("mehrere_zeilen", "Mehrere freie Zeilen passen; bitte die Funktion nennen."),
  doppelt: R("doppelt", "Die Person ist an diesem Tag schon eingeplant."),
  tuer_verweigert: R("tuer_verweigert", "Die Prüfung der Einplanung lässt diese Person nicht zu."),
  //  BUGS-947/JOSAN-V2-R07 — la ligne a bougé entre l'aperçu et le oui. Le
  //  mutateur ne pose rien, et ce silence se DISAIT « ok ».
  zeile_belegt: R("zeile_belegt", "Die Zeile ist seitdem belegt; es wurde nichts geschrieben."),
});

/** Clé `josan:zwilling_eins_1223` ; éteinte : la porte d'hier, seulement les lignes déjà libres. */
export const zeileNeuAn = () => { try { return schalterAn("josan:zwilling_eins_1223") === true; } catch { return false; } };
/** La fonction de sa Schicht la plus proche de ce jour, dans le plan chargé : ce que la personne fait d'habitude. */
function funktionZuletzt(weeks, ma, ziel) {
  let best = null; (weeks || []).forEach((w, wi) => (w && w.blocks || []).forEach((b) => (b && b.pers || []).forEach((p) => (p && p.perDay || []).forEach((z, d) => {
    if (!z || !clean(z.funktion) || !(clean(z.abMaId || (clean(z.abgerechnet) ? "" : z.maId)) ? clean(z.abMaId || z.maId) === clean(ma.id) : klein(z.abgerechnet || z.gemeldet) === klein(ma.name))) return; const weit = Math.abs((wi - ziel.wi) * 7 + d - ziel.tag); if (!best || weit < best.weit) best = { weit, f: clean(z.funktion) }; })))); return best ? best.f : null;
}
/** La semaine avec cette ligne de plus (copie) : pour les contrôles qui lisent la cellule, avant le « Ja ». */
export const wocheMitZeile = (w, r) => (!r || !r.neueZeile ? w : { ...w, blocks: w.blocks.map((b, i) => (i !== r.bi ? b : { ...b, pers: [...(b.pers || []), { perDay: leereZeile().perDay.map((c, d) => (d === r.tag ? { ...c, funktion: r.funktion } : c)) }] })) });
/** Le code d'action de la trace : celui que le plan à la main écrit déjà. */
export const PLAN_AKTION = "schicht_zugewiesen";
/** Celui qui signe la trace ; la personne qui a dit oui est dans le détail. */
export const PLAN_AKTEUR = "Wily";

const klein = (s) => clean(s).toLowerCase();
/** « SiPo-Schein » tout seul ne dit pas ce qui ne va pas : absent, ou expiré et quand (S5 24.12). */
const grundWort = (g) => (g.ablaufAm ? `${g.text}: gilt nur bis ${anzeigeTag(g.ablaufAm)}.` : g.fehlt ? `${g.text} fehlt.` : g.text);
const nein = (refus, extra = {}) => ({ ok: false, refus, ...extra });

/** Le jour visé : `{ wi, tag, iso }` ou un refus. `zeit` est celle de la
 *  grammaire : `datum {tag, monat, jahr}`, `iso`, ou `wochentag` (0 = lundi)
 *  de la semaine AFFICHÉE. Une semaine seule (KW) ne désigne pas un jour. */
function tagFinden(weeks, anzeige, zeit, jetzt) {
  const z = zeit && typeof zeit === "object" ? zeit : {};
  const liste = Array.isArray(weeks) ? weeks : [];
  const suche = (iso) => {
    for (let wi = 0; wi < liste.length; wi++) {
      for (let t = 0; t < 7; t++) if (isoDay(dayDate(liste[wi] && liste[wi].monday, t)) === iso) return { wi, tag: t, iso };
    }
    return null;
  };
  let isos;
  if (z.iso) isos = [clean(z.iso)];
  else if (z.datum && z.datum.tag && z.datum.monat) {
    //  BUGS-947/S038-5 — « LE 5 MARS » SANS ANNÉE DÉSIGNAIT L'ANNÉE ÉCOULÉE.
    //  Les candidats étaient essayés dans l'ordre [cette année, la suivante, la
    //  précédente] : un jour déjà PASSÉ de cette année gagnait donc contre le
    //  même jour de l'année qui vient, alors que c'est elle que la personne a
    //  en tête quand elle planifie. Et l'année venait de `getFullYear()`,
    //  l'horloge DE L'APPAREIL : la maison décide en Europe/Berlin (n°252), et
    //  le code le NOMME.
    //  On garde les trois candidats — un plan peut porter la semaine passée —
    //  mais on essaie d'abord ceux qui tombent AUJOURD'HUI OU APRÈS, le plus
    //  proche en tête.
    const p2 = (n) => String(n).padStart(2, "0");
    const heute = berlinTag(jetzt || new Date()) || berlinTag(new Date());
    const j0 = Number(heute.slice(0, 4)) || new Date().getFullYear();
    const jahre = z.datum.jahr ? [Number(z.datum.jahr)] : [j0, j0 + 1, j0 - 1];
    isos = jahre.map((j) => `${j}-${p2(z.datum.monat)}-${p2(z.datum.tag)}`);
    if (!z.datum.jahr && heute) {
      isos = isos.slice().sort((a, b) => ((a >= heute ? 0 : 1) - (b >= heute ? 0 : 1))
        || (a >= heute ? a.localeCompare(b) : b.localeCompare(a)));
    }
  } else if (Number.isInteger(z.wochentag) && z.wochentag >= 0 && z.wochentag <= 6) {
    const w = liste[anzeige];
    const iso = w ? isoDay(dayDate(w.monday, z.wochentag)) : "";
    return iso ? { wi: anzeige, tag: z.wochentag, iso } : nein(PLAN_REFUS.keine_woche);
  } else return nein(PLAN_REFUS.ohne_tag);
  for (const iso of isos) { const f = suche(iso); if (f) return f; }
  return nein(PLAN_REFUS.keine_woche);
}

const gleicheFunktion = (a, b) => {
  const ca = funktionsCode(a), cb = funktionsCode(b);
  return ca && cb ? ca === cb : klein(a) === klein(b);
};

/**
 *  LA CELLULE QUE LA PORTE ÉCRIRAIT — pure, sans effet.
 *
 *  @param p.weeks      `data.weeks` (lecture seule : rien n'y est modifié).
 *  @param p.anzeige    l'index de la semaine affichée (pour « am Montag »).
 *  @param p.args       `{ was, person, ort, zeit, funktion }` de l'étape.
 *  @param p.stammdaten `data.stammdaten`.
 *  @param p.darf       la porte de qualification : `(name, datum, funktion,
 *                      zweitfunktion) => { erlaubt, gruende }` (`tuerFuerName`).
 *  @param p.jetzt      l'instant (pour l'année d'une date sans année).
 *  @returns `{ ok: true, wi, bi, pi, tag, datum, iso, name, maId, funktion,
 *              zweitfunktion, patch, vorher, baustelle, weekTag }`
 *           ou `{ ok: false, refus: { code, text }, gruende? }`.
 */
export function planSchichtVorbereiten({ weeks, anzeige = 0, args, stammdaten, darf, jetzt, zeileNeu = false } = {}) {
  const a = args && typeof args === "object" ? args : {};
  if (typeof darf !== "function") return nein(PLAN_REFUS.ohne_tuer); if (istTausch(a)) return planTauschVorbereiten({ weeks, args: a, stammdaten, darf }); if (istOrdre(a)) return ordreVorbereiten({ weeks, args: a, stammdaten, darf }); if (istRaus(a)) return rausVorbereiten({ weeks, args: a, stammdaten, darf, einplanen: planSchichtVorbereiten, jetzt, zeileNeu });   // S2 23.12 : « Tausche A und B » (josan:zwilling_eins_1223)
  if (clean(a.was) !== "plane") return nein(PLAN_REFUS.nur_plane);

  const personText = clean(a.person);
  if (!personText) return nein(PLAN_REFUS.ohne_person);
  const treffer = maSuchen(stammdaten, personText);
  if (!treffer.length) return nein(PLAN_REFUS.person_unbekannt);
  if (treffer.length > 1) return nein(PLAN_REFUS.person_mehrdeutig);
  const ma = treffer[0];

  const ort = clean(a.ort);
  if (!ort) return nein(PLAN_REFUS.ohne_ort);

  const t = tagFinden(weeks, anzeige, a.zeit, jetzt);
  if (t.ok === false) return t;
  const week = weeks[t.wi];

  const passend = [];
  (week.blocks || []).forEach((b, bi) => {
    const titel = clean(b && (b.titles || [])[t.tag]);
    if (!titel) return;
    const D = ((b.days || [])[t.tag]) || {};
    if (niemandVorOrt(D.status)) return;
    if (klein(titel) === klein(ort) || klein(titel).includes(klein(ort))) passend.push({ b, bi, titel });
  });
  if (!passend.length) return nein(PLAN_REFUS.keine_schicht);
  const genau = passend.filter((x) => klein(x.titel) === klein(ort));
  const waehle = genau.length ? genau : passend;
  if (waehle.length > 1) return nein(PLAN_REFUS.mehrere_schichten);
  const { b, bi, titel } = waehle[0];

  if (zeileNeu) { const schonDa = schonEingeplantAmTag(week, { block: -1, pi: -1, tag: t.tag }, ma.name, ma.id); if (schonDa) return nein(R("doppelt", `Steht an diesem Tag schon im Plan: ${schonDa}. Sag „Verschieb ${ma.name} am ${anzeigeTag(t.iso)} nach ${titel}“, wenn der Wechsel gemeint ist.`), { wo: schonDa }); }
  //  Les lignes LIBRES : ni « gemeldet » ni « abgerechnet ». C'est ce qui fait
  //  que la personne écrite est l'effective (clause 436) et qu'aucune ligne
  //  déjà décomptée sous un autre nom n'est touchée.
  const frei = [];
  (b.pers || []).forEach((zeile, pi) => {
    const z = zeile && zeile.perDay ? zeile.perDay[t.tag] : null;
    if (!z || clean(z.gemeldet) || clean(z.abgerechnet)) return;
    if (!clean(z.funktion)) return;
    frei.push({ pi, z });
  });
  const fn = clean(a.funktion);
  const kandidaten = fn ? frei.filter((x) => gleicheFunktion(x.z.funktion, fn)) : frei;
  //  S2 24.12 (ordre du Chef : Wily fait TOUS les ordres) — sans fonction dite, celle de la personne ; sans ligne libre, une ligne de plus, comme à la main.
  const eigene = zeileNeu ? funktionsCode(fn || ma.funktion || funktionZuletzt(weeks, ma, t) || [].concat(ma.funktionen || []).flatMap((x) => String(x || "").split(/[,;]/u))[0]) : null;
  if (zeileNeu && kandidaten.length > 1 && eigene) { const l = kandidaten.filter((x) => gleicheFunktion(x.z.funktion, eigene)); if (l.length) kandidaten.splice(0, kandidaten.length, l[0]); }
  if (!kandidaten.length && !zeileNeu) return nein(PLAN_REFUS.keine_zeile);
  if (kandidaten.length > 1) return nein(PLAN_REFUS.mehrere_zeilen);
  if (!kandidaten.length && !eigene) return nein(PLAN_REFUS.funktion_fehlt);
  const neueZeile = !kandidaten.length;
  const leerZeile = neueZeile ? (b.pers || []).findIndex((p) => p && Array.isArray(p.perDay) && p.perDay.every((c) => !c || !(clean(c.funktion) || clean(c.gemeldet) || clean(c.abgerechnet))) && p.perDay[t.tag]) : -1;   // eine ganz leere Zeile steht schon da : die wird genommen
  const { pi, z: zelle } = leerZeile >= 0 ? { pi: leerZeile, z: { ...leereZelle(), ...b.pers[leerZeile].perDay[t.tag], funktion: funktionsLabel(eigene) } } : neueZeile ? { pi: (b.pers || []).length, z: { ...leereZelle(), funktion: funktionsLabel(eigene) } } : kandidaten[0];

  const datum = dayDate(week.monday, t.tag);
  const funktion = clean(zelle.funktion);
  const zweitfunktion = clean(zelle.zweitfunktion);

  const schonWo = schonEingeplantAmTag(week, { block: bi, pi, tag: t.tag }, ma.name, ma.id);
  if (schonWo) return nein(PLAN_REFUS.doppelt, { wo: schonWo });

  //  LA PORTE DE QUALIFICATION, par la décision même du plan à la main
  //  (`zellenEntscheidung`) : le même jugement, le même patch (nom + id).
  let urteilGruende = [];
  const e = zellenEntscheidung({
    zelle, feld: "gemeldet", wert: ma.name, stammdaten, funktion, zweitfunktion,
    tuer: (_ma, fnk, name, zf) => {
      const u = darf(name, datum, fnk, zf) || {};
      urteilGruende = u.gruende || [];
      return u;
    },
  });
  if (!e.erlaubt) {
    //  Un refus rend son MOTIF : le premier de la porte, sinon la phrase fixe.
    const g = (e.gruende && e.gruende[0]) || null;
    return nein(g && g.text ? R(g.code || "tuer_verweigert", grundWort(g)) : PLAN_REFUS.tuer_verweigert,
      { gruende: e.gruende && e.gruende.length ? e.gruende : urteilGruende });
  }

  return {
    ok: true, wi: t.wi, bi, pi, tag: t.tag, datum, iso: t.iso,
    name: ma.name, maId: clean(ma.id), funktion, zweitfunktion,
    patch: neueZeile ? { funktion, ...e.patch } : e.patch, vorher: zelle.gemeldet || null, ...(neueZeile && leerZeile < 0 ? { neueZeile } : {}),
    // Wortlaut 456 ④ : ce que la cellule portait AVANT, champ par champ du
    // patch, pour que le retour en arrière remette exactement cela.
    vorherFelder: { ...Object.fromEntries(Object.keys(e.patch || {}).map((k) => [k, zelle[k] == null ? "" : zelle[k]])), ...(neueZeile ? { funktion: "" } : {}) },
    baustelle: titel, weekTag: week.tag,
  };
}

/**
 *  L'ADAPTATEUR DE L'HÔTE — la fonction à donner sous `tueren.planSchreiben`.
 *
 *  @param h.weeks      `() => data.weeks`.
 *  @param h.anzeige    `() => index de la semaine affichée`.
 *  @param h.stammdaten `() => data.stammdaten`.
 *  @param h.darf       la porte de qualification, ou `null` tant que ses
 *                      sources ne sont pas lues : refus, jamais un oui muet.
 *  @param h.updateWeek `(wi, mut) => void` — le SEUL chemin d'écriture.
 *  @param h.logEreignis le journal.
 *  @param h.sende      la porte des cloches, ou `null`.
 */
export const planSchreibenTuer = (h = {}) => planFrisch(planSchreibenTuerRoh, h); function planSchreibenTuerRoh(h = {}) {
  return async function planSchreiben(args = {}) {
    const wirf = (refus) => { const err = new Error(refus.text); err.code = refus.code; throw err; };
    const von = clean(args && args.von);
    if (!von) wirf(PLAN_REFUS.ohne_freigabe);
    if (typeof h.updateWeek !== "function" || typeof h.logEreignis !== "function") wirf(PLAN_REFUS.ohne_tuer);
    if (istEntfernen(args)) return entfernenSchreiben(h, args); const darf = typeof h.darf === "function" ? h.darf : null;
    if (!darf) wirf(typeof h.darf === "undefined" ? PLAN_REFUS.ohne_tuer : PLAN_REFUS.nicht_gelesen);

    if (istTausch(args)) return tauschSchreiben(h, args); if (istOrdre(args)) return ordreSchreiben(h, args); if (istRaus(args)) return rausSchreiben({ ...h, zeileNeu: zeileNeuAn() }, args, planSchichtVorbereiten);
    const r = planSchichtVorbereiten({
      weeks: h.weeks ? h.weeks() : [], anzeige: h.anzeige ? h.anzeige() : 0,
      args, stammdaten: h.stammdaten ? h.stammdaten() : null, darf,
      jetzt: h.jetzt ? h.jetzt() : undefined, zeileNeu: zeileNeuAn(),
    });
    if (!r.ok) wirf(r.refus);
    //  SIM5 X04 — un jour d'un mois centralement clos ne reçoit personne : la
    //  même autorité que le Wochenplan, et son mot (App.jsx:7634).
    const zuM = await ersterGesperrterMonat([monthKey(r.datum)], h.istGeschlossen);
    if (zuM) wirf(R("monat_geschlossen", monatSatz(`${monthLabel(zuM)} — Monat abgeschlossen: keine Änderung mehr möglich.`)));

    //  L'écriture : par `updateWeek`, et rien que la cellule jugée. Le
    //  mutateur revérifie que la ligne est toujours libre (le plan a pu
    //  bouger entre l'aperçu et le oui) et ne pose alors rien d'autre.
    //  BUGS-947/JOSAN-V2-R07 — CE QUI N'A PAS ETE ECRIT NE SE DIT PAS ECRIT.
    //  Le mutateur sortait en silence quand la ligne n'etait plus libre, et la
    //  porte continuait : trace schicht_zugewiesen, cloche « Neue Schicht
    //  zugewiesen », ok:true avec un `geschrieben` mensonger. La personne
    //  recevait un message pour un einsatz qui n'existait pas.
    //  N°1021 (22.11) — sous josan:plan_bestaetigt_1122, la porte attend ce
    //  que le serveur a répondu avant de dire « écrit » (planBestaetigt.js).
    const best = planBestaetigungFuer(h);
    const seit = best ? best.marke() : 0;
    let gesetzt = false, davor = [];
    const zeuge = updaterZeuge();   // 22.11 · josan:plan_updater_warten_1122 — React peut appeler l'updater au rendu suivant
    h.updateWeek(r.wi, (w) => {
      zeuge.lief();
      const kasten = (w.blocks || [])[r.bi];
      if (r.neueZeile) { if (!kasten || (kasten.pers || []).length !== r.pi) return; kasten.pers = [...(kasten.pers || []), leereZeile()]; }
      const z = ((kasten || {}).pers || [])[r.pi];
      const cell = z && z.perDay ? z.perDay[r.tag] : null;
      if (!cell || clean(cell.gemeldet) || clean(cell.abgerechnet)) return;
      davor = Object.keys(r.patch || {}).map((k) => [k, Object.prototype.hasOwnProperty.call(cell, k), cell[k]]);   // n°1021 : l'état EXACT (un champ absent reste absent)
      Object.assign(cell, r.patch);
      gesetzt = true;
    });
    if (!gesetzt && zeuge.an && !(await zeuge.warten())) wirf(PLAN_UPDATER_REFUS);
    if (!gesetzt) wirf(PLAN_REFUS.zeile_belegt);
    if (best) {
      const b = await best.warten(r.weekTag, seit);
      if (!b || b.ok !== true) {
        //  Le serveur a dit non : l'écran ne garde pas ce que la base n'a pas.
        //  La cellule redevient ce qu'elle était, si elle porte encore NOTRE patch.
        if (b && b.hart) bildschirmZurueck(h, { wi: r.wi, block: r.bi, zeile: r.pi, tag: r.tag }, r.patch, davor);
        wirf((b && b.refus) || R("nicht_bestaetigt", "Der Server hat das Speichern nicht bestätigt."));
      }
    }

    let spur;
    try {
      await h.logEreignis({
        domaene: "plan", aktion: "schicht_zugewiesen", akteur: PLAN_AKTEUR, ref: r.weekTag,
        vorher: r.vorher, nachher: r.name,
        details: {
          woche: r.weekTag, block: r.bi, tag: r.tag, baustelle: r.baustelle,
          funktion: r.funktion || null, zweitfunktion: r.zweitfunktion || null, maId: r.maId,
          ueber: "assistent", freigegebenVon: von,
        },
      });
      spur = true;
    } catch { spur = false; }

    //  AUDIT-2 S1 (07.11) : l'ordre du 24.10 (planStille.js) tait les
    //  affectations jusqu'à « Plan senden ». L'assistant écrivait le plan ET
    //  sonnait aussitôt, sur un brouillon non envoyé : il contournait le
    //  silence. Il se tait comme les six gestes manuels ; c'est « Plan
    //  senden » qui annonce l'affectation, une fois, avec son id.
    let glocke = false;
    if (!PLANUNG_IST_STILL && typeof h.sende === "function" && r.maId) {
      try {
        await h.sende(schichtZuweisungNotif(r.maId, r.baustelle, { wi: r.wi, weekTag: r.weekTag, block: r.bi, tag: r.tag }));
        glocke = true;
      } catch { glocke = false; }
    }
    return {
      ok: true, geschrieben: { woche: r.weekTag, block: r.bi, zeile: r.pi, tag: r.tag },
      person: r.name, maId: r.maId, baustelle: r.baustelle, funktion: r.funktion, spur, glocke,
      patch: r.patch, vorherFelder: r.vorherFelder,
    };
  };
}
