// ============================================================
//  V2 · R-B vague 2 — PERSONNEL ET RESSOURCES SUR LE MÊME CALENDRIER (concept 7.2 ⑦, 7.7, 7.8, 9.2).
//  Une seule liste d'engagements nourrit les quatre moteurs RÉELS du V2 :
//    personnel  `personalPruefen` (v2/personal, R-B)        véhicules `fahrzeugePruefen` (v2/ressourcen, R-C)
//    lits       `bettenPruefen`  (v2/ressourcen, R-C)       matériel  `materialPruefen`  (v2/ressourcen, R-C)
//  Chaque engagement porte le même segment pour tous : le calendrier est commun par construction.
//  Liens entre domaines (7.4, 7.8) : le CONDUCTEUR et les OCCUPANTS des lits sont, par défaut, les personnes que le moteur
//  du personnel a affectées à l'équipe — un renfort change donc aussi le conducteur et les lits.
//  Verdict d'engagement = le plus défavorable des domaines (`schlechtester`, kern). Heures (6.3, 6.7) : une équipe
//  bloquée par une OU plusieurs causes expose ses heures UNE fois ; « bereit » seulement si tous les domaines le sont.
//  PUR : v2 seulement (aucun import hors de src/modules/v2, sauf ce que les moteurs R-C importent déjà, vérifié sans paie).
// ============================================================
import { personalPruefen, ZUSTAND } from "../personal/motor.js";
import { fahrzeugePruefen } from "../ressourcen/fahrzeug.js";
import { bettenPruefen } from "../ressourcen/betten.js";
import { materialPruefen } from "../ressourcen/material.js";
import { stundenText } from "../kern/zeit.js"; import { schlechtester } from "../kern/verdikt.js";
import { modellVorbereiten, projektDomaene } from "./modellTeil.js";   // F-branchement : seulement si welt.modell (clé concept:v2_modell_1218)
import { inventarDomaene, anfahrtDomaene } from "./modellRessourcen.js";   // C2-SOLVEUR (F4) : idem, et seulement pour un engagement qui le demande
import { v2PerfAn } from "../personal/perfSchalter.js";   // C2-PERF (16.4) : clé concept:v2_perf_1219 ; AUS → `suchen` d'avant, sortie identique à l'octet
import { teilbarRegelAn } from "../personal/teilbarSchalter.js"; import { teilbarkeit } from "../personal/teilbarRegel.js";   // K-TEILBAR-REGEL (clé fix:v2_teilbar_regel_1219 ; AUS : rien de plus)

export { ZUSTAND };
const liste = (x) => (Array.isArray(x) ? x : []);
const kopie = (x) => JSON.parse(JSON.stringify(x == null ? null : x));

/** Le Bedarf de personnel d'un engagement (format du contrat). */
export const personalBedarf = (e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: { ...e.segment }, posten: kopie(e.posten || []),
  ...(e.geschuetzt ? { geschuetzt: true } : {}), ...(e.teilbar === true ? { teilbar: true } : {}) });

/**
 * @param {object} welt
 *   engagements : [{ engagementId, baustelle, segment, geschuetzt?, teilbar?, posten,
 *                    fahrzeug?: { personen?, fahrer? }, bett?: { naechte, ort?, personen? }, material?: [{ name, menge, zeilenId? }] }]
 *   personal    : { ressourcen, zuteilungen, quellen, regeln }        (entrée du moteur personnel, sans bedarfe)
 *   fahrzeug    : { fahrzeuge, belegt, quellen } | null               (null = domaine non demandé)
 *   betten      : { unterkuenfte, werkzeuge, quellen } | null
 *   material    : { artikel, reservierungen, quellen } | null
 */
export function gesamtPruefen(welt = {}, { teil = null } = {}) {
  const T = typeof teil === "function" ? teil : (_d, x, f) => f(x);   // C3 n°70 lot 2 (concept:v2_teil_neuberechnung_1220) : AUS → chaque moteur tourne, comme avant
  const roh = liste(welt.engagements).filter((e) => e && e.engagementId && e.segment);
  const M = welt.modell && typeof welt.modell === "object" ? modellVorbereiten(roh, welt.modell) : null;   // absent = comme avant
  const engagements = M ? M.engagements : roh;
  const p = welt.personal || {};
  const tr = teilbarRegelAn();   // K-TEILBAR-REGEL : AN → une règle inconnue est marquée « zu prüfen » (calcul inchangé, indivisible)
  const personal = T("personal", { ...p, bedarfe: engagements.map((e) => (tr && teilbarkeit(e).teilbar === null ? { ...personalBedarf(e), teilbarZuPruefen: true } : personalBedarf(e))), ...(v2PerfAn() ? { schnell: true } : {}) }, personalPruefen);
  const team = (id) => personal.zuteilungen.filter((z) => z.engagementId === id && !z.zweitfunktion);
  const person = new Map(liste(p.ressourcen).map((r) => [r.id, r]));

  let fahrzeug = null, betten = null, material = null;
  if (welt.fahrzeug) {
    const bedarfe = engagements.filter((e) => e.fahrzeug).map((e) => {
      const mitglieder = [...new Set(team(e.engagementId).map((z) => z.ressourceId))];
      const fahrer = e.fahrzeug.fahrer || mitglieder.map((id) => ({ personId: id, fuehrerschein: (person.get(id) && person.get(id).eigenschaften && person.get(id).eigenschaften.fuehrerschein) || "unbekannt" }));
      return { engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, personen: e.fahrzeug.personen || Math.max(1, liste(e.posten).reduce((n, x) => n + (Number(x.anzahl) || 0), 0)),
        fahrer, personIds: mitglieder, geschuetzt: !!e.geschuetzt };
    });
    fahrzeug = T("fahrzeug", { ...welt.fahrzeug, bedarfe }, fahrzeugePruefen);
  }
  if (welt.betten) {
    const bedarfe = engagements.filter((e) => e.bett).map((e) => {
      const ids = [...new Set(team(e.engagementId).map((z) => z.ressourceId))];
      // les occupants : donnés, sinon l'équipe affectée ; personne d'affecté → le nombre de postes (anonymes)
      const wer = e.bett.personen ? { personen: e.bett.personen } : ids.length ? { personen: ids.map((id) => ({ personId: id })) } : { anzahl: liste(e.posten).reduce((n, x) => n + (Number(x.anzahl) || 0), 0) };
      return { engagementId: e.engagementId, baustelle: e.baustelle, ort: e.bett.ort || e.baustelle, naechte: e.bett.naechte, geschuetzt: !!e.geschuetzt, ...wer };
    });
    betten = T("betten", { ...welt.betten, bedarfe }, bettenPruefen);
  }
  if (welt.material) {
    const bedarfe = engagements.filter((e) => liste(e.material).length).map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, posten: e.material, geschuetzt: !!e.geschuetzt }));
    material = T("material", { ...welt.material, bedarfe }, materialPruefen);
  }

  const projekt = M ? projektDomaene(engagements, welt.modell) : null;
  const inventar = M ? inventarDomaene(engagements, welt.modell) : null, anfahrt = M ? anfahrtDomaene(engagements, welt.modell) : null;
  const jeEngagement = engagements.map((e) => {
    const d = {
      personal: personal.verdikte.find((v) => v.engagementId === e.engagementId) || null,
      fahrzeug: fahrzeug ? fahrzeug.verdikte.find((v) => v.engagementId === e.engagementId) || null : null,
      bett: betten ? betten.verdikte.find((v) => v.engagementId === e.engagementId) || null : null,
      material: material ? material.verdikte.find((v) => v.engagementId === e.engagementId) || null : null,
      ...(projekt ? { projekt: projekt.get(e.engagementId) || null } : {}),
      ...(inventar && inventar.has(e.engagementId) ? { inventar: inventar.get(e.engagementId) } : {}),
      ...(anfahrt && anfahrt.has(e.engagementId) ? { anfahrt: anfahrt.get(e.engagementId) } : {}),
    };
    const zustaende = Object.values(d).filter(Boolean).map((v) => v.zustand);
    const zustand = schlechtester(zustaende);
    const posten = liste(e.posten).reduce((n, x) => n + (Number(x.anzahl) || 0), 0);
    const gefordert = posten * (e.segment.bis - e.segment.von);
    const fehlend = Object.entries(d).flatMap(([dom, v]) => (v ? v.fehlend.map((f) => ({ domaene: dom, ...f })) : []));
    // les vrais trous : une place libre (capacité, R-C) n'est pas un lit manquant, c'est une confirmation à obtenir
    const bettGedeckt = d.bett && d.bett.personenNaechte && d.bett.personenNaechte.fehlt === 0;
    const luecken = fehlend.filter((f) => !(f.domaene === "bett" && bettGedeckt));
    const offen = Object.entries(d).filter(([, v]) => v && v.zustand === ZUSTAND.ZU_BESTAETIGEN).map(([dom]) => dom);
    const blockiert = Object.entries(d).filter(([, v]) => v && v.zustand === ZUSTAND.NICHT_MOEGLICH).map(([dom]) => dom);
    return {
      engagementId: e.engagementId, baustelle: e.baustelle, segment: { ...e.segment }, geschuetzt: !!e.geschuetzt, zustand, domaene: d,
      blockiert, offen, fehlend, luecken,
      minuten: { gefordert, bereit: zustand === ZUSTAND.BEREIT ? gefordert : 0, bedingt: zustand === ZUSTAND.ZU_BESTAETIGEN ? gefordert : 0, exponiert: zustand === ZUSTAND.NICHT_MOEGLICH ? gefordert : 0,
        // 6.7 / 9.4 : une équipe touchée par une OU plusieurs causes (manques de n'importe quel domaine) compte une fois
        betroffen: luecken.length ? gefordert : 0, ursachen: [...new Set(luecken.map((f) => f.domaene))].length },
    };
  });
  const sum = (k) => jeEngagement.reduce((n, x) => n + x.minuten[k], 0);
  const summe = { minutenGefordert: sum("gefordert"), minutenBereit: sum("bereit"), minutenBedingt: sum("bedingt"), minutenExponiert: sum("exponiert"), minutenBetroffen: sum("betroffen"),
    minutenIndividuell: personal.summe.minutenBesetzbar };
  summe.text = `${stundenText(summe.minutenBereit)} bereit, ${stundenText(summe.minutenBedingt)} unter Bedingungen, ${stundenText(summe.minutenExponiert)} nicht möglich (von ${stundenText(summe.minutenGefordert)})`;
  return { kopie: true, schreibt: false, jeEngagement, summe, personal, fahrzeug, betten, material,
    ...(M ? { modell: { mandat: M.mandat, auftraegeGelesen: M.auftraegeGelesen, projekt: [...projekt.values()] } } : {}),
    zuteilungen: [...personal.zuteilungen, ...(fahrzeug ? fahrzeug.zuteilungen : []), ...(betten ? betten.zuteilungen : []), ...(material ? material.zuteilungen : [])] };
}

/** Une copie du monde avec des changements : { plusRessourcen, ohneRessourcen, plusEngagements, ohneEngagements, plusFahrzeuge, ohneFahrzeuge, aendern(welt) }. */
export function variante(welt, aenderung = {}) {
  const w = kopie(welt);
  const a = aenderung || {};
  w.personal = w.personal || {};
  w.personal.ressourcen = [...liste(w.personal.ressourcen).filter((r) => !liste(a.ohneRessourcen).includes(r.id)), ...kopie(liste(a.plusRessourcen))];
  w.engagements = [...liste(w.engagements).filter((e) => !liste(a.ohneEngagements).includes(e.engagementId)), ...kopie(liste(a.plusEngagements))];
  if (w.fahrzeug) w.fahrzeug.fahrzeuge = [...liste(w.fahrzeug.fahrzeuge).filter((f) => !liste(a.ohneFahrzeuge).includes(f.id)), ...kopie(liste(a.plusFahrzeuge))];
  if (typeof a.aendern === "function") a.aendern(w);
  return w;
}
