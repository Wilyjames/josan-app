// ============================================================
//  08.12.2026 · M3 · « LE CIRCUIT DES UNTERKUNFT NE LIT PAS L'EINSATZTABELLE ».
//  Clé `unterkunft:plan_kreis_1208` (AUS) — fiche
//  docs/schalter/unterkunft-plan-kreis-1208.md. Pur, sans React ni magasin :
//  le veilleur (UnterkunftWaechter) appelle, le banc lit tel quel.
//
//  D2 — UNE RÉSERVATION N'ÉTEIGNAIT PAS LE BESOIN. La cloche « Unterkunft-
//       Bedarf offen » ne comptait comme places que les Zuordnungen : un homme
//       DÉJÀ logé (une Belegung sur ses jours, la 🏠 du plan — `maUnterkunftAm`)
//       restait « ohne Unterkunft ». Sous la clé : les places vues sont
//       max(places prévues, hommes logés sur TOUS leurs jours à venir) — la
//       règle de `koepfeAm` (max de geplant et des Belegungen) : un homme logé
//       dans une maison réservée ne compte pas deux fois, un homme logé hors
//       réservation éteint son propre besoin, et un homme logé à moitié de
//       ses jours a encore besoin.
//  D3 — LA CLOCHE IGNORAIT L'ADRESSE DU KASTEN. Elle ne lisait que le carnet
//       des Stammdaten ; les écrans lisent d'abord le Kasten (`einsatzAdresse`,
//       kwBelegung.js). Sous la clé : même résolution. L'adresse du Kasten d'un
//       chantier est la PREMIÈRE non vide d'un jour compté (semaines → Kästen →
//       jours, dans l'ordre lu) ; le serveur suit la même règle
//       (`_uk_js_einsatz_adresse`, migration 20261208010200).
//  D1 (veilleur) — `bedarfFolgeDossiers` : la case de l'Einsatzleiter vaut
//       pour le couple (personne, chantier) ; les séjours planifiés ENSUITE
//       n'avaient aucun clic pour partir. Sous la clé, les jours qu'aucune
//       décision (même reprise) ne couvre partent au manager.
// ============================================================
import { dayDate, isoDay } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { bedarfJeBaustelle, maUnterkunftAm } from "./logic.js";
import { ukBedarfGlockenId, UK_BEDARF_LESER, UK_BEDARF_TYP } from "./glocken.js";
import { einsatzAdresse } from "./kwBelegung.js";
import { bedarfAufenthalte, bedarfRest, bedarfDossierVomPlan, BEDARF_VOM_PLAN_AKTEUR } from "./planBedarf.js";
export { PLAN_KREIS_SCHALTER, planKreisAn } from "./planKreisSchalter.js";

/** `planEintraegeAb` (glocken.js) — même lecture du plan, même clé de
 *  personne (le nom de la cellule, abgerechnet sinon gemeldet) — plus les
 *  JOURS de chaque homme et l'adresse du Kasten de chaque chantier.
 *  @returns {{ eintraege: Object<string, Array<{name,start,tage}>>, kastenAdr: Object<string,string> }} */
export function planEintraegeKreis(weeks = [], mitarbeiter = [], ab = "") {
  const je = {};
  const kastenAdr = {};
  const startVon = (n) => {
    const m = (mitarbeiter || []).find((x) => x && gleicherName(x.name, n));
    return (m && m.start) || "";
  };
  for (const w of weeks || [])
    for (const b of (w && w.blocks) || [])
      for (let d = 0; d < 7; d++) {
        const titel = (b.titles && b.titles[d]) || "";
        if (!titel) continue;
        const dd = dayDate(w.monday, d);
        const iso = dd ? isoDay(dd) : "";
        if (ab && iso && iso < ab) continue;
        if (niemandVorOrt((b.days && b.days[d] && b.days[d].status) || "")) continue;
        if (!clean(kastenAdr[titel]) && clean(b.addr)) kastenAdr[titel] = clean(b.addr);
        for (const p of b.pers || []) {
          const pd = p.perDay && p.perDay[d];
          const name = pd && (pd.abgerechnet || pd.gemeldet);
          if (!name) continue;
          const m = (je[titel] = je[titel] || new Map());
          const e = m.get(name) || { name, start: startVon(name), tage: [], maId: "" };
          if (iso && !e.tage.includes(iso)) e.tage.push(iso);
          if (!e.maId) e.maId = clean(pd.abgerechnet ? pd.abMaId : pd.maId);   // revue (7) : l'identifiant de la cellule (effektiveZelle), le premier non vide
          m.set(name, e);
        }
      }
  const eintraege = Object.fromEntries(Object.entries(je).map(([k, m]) => [k,
    [...m.values()].map((e) => ({ ...e, tage: [...e.tage].sort() }))]));
  return { eintraege, kastenAdr };
}

/** L'homme dort-il quelque part CHACUN de ses jours ? Sans jour, non. Une
 *  Belegung le trouve par son nom (la règle de `maUnterkunftAm`) ou, s'il en
 *  porte un, par l'identifiant de la cellule du plan (revue (7) : une Belegung
 *  qui ne porte que `maId` ne répondait jamais au nom). */
export function belegtAnAllenTagen(unterkuenfte, name, tage, maId = "") {
  const t = Array.isArray(tage) ? tage.filter(Boolean) : [];
  const id = clean(maId);
  return t.length > 0 && t.every((x) => !!maUnterkunftAm(unterkuenfte, name, x) || (!!id && !!maUnterkunftAm(unterkuenfte, id, x)));
}

/** `bedarfGlocken` sous la clé (D2 + D3) : mêmes ids, mêmes lecteurs, même
 *  titre, même forme de texte — « Plätze vorgesehen » dit les places VUES. */
export function bedarfGlockenKreis({ weeks = [], mitarbeiter = [], buch = {}, zuordnungen = [],
  unterkuenfte = [], regeln = null, heute = "", tt = (x) => x } = {}) {
  const lot = [], sollIds = [], befunde = [];
  const { eintraege, kastenAdr } = planEintraegeKreis(weeks, mitarbeiter, heute);
  for (const baustelle of Object.keys(eintraege).sort()) {
    const b = bedarfJeBaustelle({ baustelle, von: heute, bis: "",
      eintraege: eintraege[baustelle] || [],
      baustellenAdr: einsatzAdresse(kastenAdr[baustelle] || "", buch || {}, baustelle) || "",
      zuordnungen, unterkuenfte, regeln });
    const belegt = b.mitBedarf.filter((p) => belegtAnAllenTagen(unterkuenfte, p.name, p.tage, p.maId)).length;
    const vorgesehen = Math.max(b.gedeckt, belegt);
    const fehlt = Math.max(0, b.mitBedarf.length - vorgesehen);
    if (!(fehlt > 0)) continue;
    befunde.push({ ...b, belegt, vorgesehen, fehlt });
    for (const drole of UK_BEDARF_LESER) {
      const id = ukBedarfGlockenId(drole, baustelle);
      sollIds.push(id);
      lot.push({ id, an: "dispo:" + drole, typ: UK_BEDARF_TYP, prioritaet: "warnung",
        titel: tt("Unterkunft-Bedarf offen"),
        text: `${baustelle}: ${b.mitBedarf.length} ${tt(b.mitBedarf.length === 1 ? "Person mit Bedarf" : "Personen mit Bedarf")}, `
          + `${vorgesehen} ${tt("Plätze vorgesehen")} — ${fehlt} ${tt("ohne Unterkunft")}`,
        ziel: { view: "unterkunft" } });
    }
  }
  return { lot, sollIds, befunde };
}

/** D1 · LE VEILLEUR : pour chaque case cochée (marque de l'Einsatzleiter), les
 *  séjours à venir que NULLE décision ne couvre — reprises comprises : on ne
 *  repose pas ce qu'une personne a retiré — et où l'homme n'est pas déjà logé
 *  chaque jour. Rend les dossiers A15 à poser (rien n'est écrit ici).
 *  @returns {object[]} */
export function bedarfFolgeDossiers({ weeks = [], marken = [], dossiers = [], unterkuenfte = [],
  heute = "", akteur = BEDARF_VOM_PLAN_AKTEUR } = {}) {
  const raus = [];
  const bekannt = [...(Array.isArray(dossiers) ? dossiers : [])];
  for (const m of Array.isArray(marken) ? marken : []) {
    const name = clean(m && m.mitarbeiterName);
    const bs = clean(m && m.baustelle);
    if (!name || !bs) continue;
    const ref = { maId: clean(m.mitarbeiterId), name };
    for (const a of bedarfAufenthalte({ weeks, name, baustelle: bs, ab: heute })) {
      const rest = bedarfRest(bekannt, ref, bs, a, { mitZurueckgenommen: true });
      if (!rest) continue;
      const tage = a.tage.filter((t) => rest.von <= t && t <= rest.bis);
      if (!tage.length || belegtAnAllenTagen(unterkuenfte, name, tage, ref.maId)) continue;
      const d = bedarfDossierVomPlan({ maId: ref.maId, name, baustelle: bs, tag: rest.von,
        tage, nachtSchicht: a.nachtSchicht, akteur });
      if (!d) continue;
      raus.push(d);
      bekannt.push(d);   // deux séjours du même homme ne se recouvrent pas : la liste se tient à jour
    }
  }
  return raus;
}
