// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · betten.js — LES NUITÉES-PERSONNES NUIT PAR NUIT, ET LE RETRAIT D'UN LIT (7.4, 7.8, R42, R43).
//   · Une nuitée D est couverte quand anreise ≤ D < abreise (arrivée incluse, départ exclu : kern aufenthaltNaechte).
//     Un séjour qui se termine à l'arrivée ne couvre rien. Une réservation annulée est exclue.
//   · Un lit nommé n'est attribué qu'UNE fois par nuit ; le second occupant reste à traiter (conflit nommé).
//   · Une réservation sans répartition nominative fournit de la CAPACITÉ, jamais une PREUVE d'affectation.
//   · Seulement les logements DÉJÀ ENREGISTRÉS : aucune API externe (externeSuche, ukBedarf.js:110, reste éteinte).
//     Un manque produit une tâche de recherche (suchAuftrag) et le verdict « zu_bestaetigen » ; Josan ne réserve jamais.
//   La faisabilité « lits » détaillée appartient à R-C (v2/ressourcen) : ceci est l'interface locale du lot L5, à aligner.
//  PUR : kern seulement.
// ============================================================
import { aufenthaltNaechte, nacht, plusTage, verdikt } from "../kern/index.js";
import { DOMAENE } from "./modell.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 * @param o.bedarf    { engagementId, personen: [id], anreise, abreise, ort? }   nuits requises par personne
 * @param o.buchungen [{ id, hausId, bettId?, person?, anreise, abreise, storniert?, plaetze? }]
 *                    person absente = réservation sans répartition nominative (capacité `plaetze`, défaut 1)
 * @param o.ohneBetten lits (bettId) ou maisons (hausId) retirés — toutes leurs nuits tombent
 */
export function naechteDecken({ bedarf = {}, buchungen = [], ohneBetten = [], quellen = {} } = {}) {
  const naechte = aufenthaltNaechte(bedarf.anreise, bedarf.abreise);
  const personen = liste(bedarf.personen).map(txt).filter(Boolean);
  const weg = new Set(liste(ohneBetten).map(txt));
  const gueltig = liste(buchungen).filter((b) => b && !b.storniert && !weg.has(txt(b.bettId)) && !weg.has(txt(b.hausId)));
  const ausgeschlossen = liste(buchungen).filter((b) => b && b.storniert).map((b) => b.id);
  const entfallen = liste(buchungen).filter((b) => b && !b.storniert && (weg.has(txt(b.bettId)) || weg.has(txt(b.hausId))));
  const zeilen = [], konflikte = [];
  let gedeckt = 0, kapazitaetNurOhneName = 0;
  for (const d of naechte) {
    const deckt = (b) => aufenthaltNaechte(b.anreise, b.abreise).includes(d);
    const bettNacht = new Map(), personNacht = new Map();   // un lit = une personne ; une personne = un lit, par nuit
    for (const b of gueltig.filter((x) => txt(x.person) && deckt(x)).sort((x, y) => txt(x.id).localeCompare(txt(y.id)))) {
      const bett = txt(b.bettId) || `${txt(b.hausId)}#${b.id}`, p = txt(b.person);
      if (personNacht.has(p)) continue;
      if (bettNacht.has(bett)) { konflikte.push({ nacht: d, bett, schon: bettNacht.get(bett), person: p, buchung: b.id }); continue; }
      bettNacht.set(bett, p); personNacht.set(p, b.id);
    }
    for (const p of personen) {
      const beleg = personNacht.get(p) || null;
      zeilen.push({ nacht: d, person: p, gedeckt: !!beleg, buchung: beleg });
      if (beleg) gedeckt += 1;
    }
    const ohneName = gueltig.filter((b) => !txt(b.person) && deckt(b)).reduce((s2, b) => s2 + (Number.isInteger(b.plaetze) ? b.plaetze : 1), 0);
    kapazitaetNurOhneName += Math.min(ohneName, zeilen.filter((z) => z.nacht === d && !z.gedeckt).length);
  }
  const noetig = naechte.length * personen.length;
  const offen = noetig - gedeckt;
  const fehlendNaechte = [...new Set(zeilen.filter((z) => !z.gedeckt).map((z) => z.nacht))];
  const s = naechte.length ? nacht(naechte[0]).segment : null;
  const v = s && bedarf.engagementId ? verdikt({
    engagementId: bedarf.engagementId, segment: s, domaene: `${DOMAENE}:bett`, quellen,
    zustand: offen === 0 ? "bereit" : "zu_bestaetigen",
    fehlend: fehlendNaechte.map((d) => ({ typ: "bett", segment: nacht(d).segment, anzahl: zeilen.filter((z) => z.nacht === d && !z.gedeckt).length })),
    gruende: offen === 0 ? [{ code: "NAECHTE_GEDECKT", text: `Alle ${noetig} Übernachtungen belegt.`, quelle: "unterkunft" }]
      : [{ code: "NAECHTE_OFFEN", text: `${gedeckt} von ${noetig} Übernachtungen belegt, ${offen} noch zu klären.${kapazitaetNurOhneName ? ` ${kapazitaetNurOhneName} davon hätten Platz in einer Buchung ohne Namen — Zuordnung noch nicht belegt.` : ""}`, quelle: "unterkunft" }],
  }) : null;
  return {
    noetig, gedeckt, offen, zeilen, konflikte, ausgeschlossen, entfallen: entfallen.map((b) => b.id),
    kapazitaetOhneName: kapazitaetNurOhneName, fehlendNaechte, verdikt: v,
    suchAuftrag: offen > 0 ? suchAuftrag(bedarf, zeilen.filter((z) => !z.gedeckt)) : null,
  };
}

/**
 * La tâche de recherche (aucune réservation, aucun appel externe). Les liens sont produits par le lecteur
 * lesen/suchauftrag.js avec les fonctions EXISTANTES suchLinks / suchFiche (unterkunft/entscheidung.js:772, :789).
 */
export function suchAuftrag(bedarf, offen) {
  const n = [...new Set(offen.map((z) => z.nacht))].sort();
  const personen = Math.max(1, ...n.map((d) => offen.filter((z) => z.nacht === d).length));
  return { art: "bett_suchen", ort: txt(bedarf.ort), anreise: n[0], abreise: n.length ? plusTage(n[n.length - 1], 1) : null,
    naechte: n.length, personen, zustand: "zu_bestaetigen", text: `Bett suchen: ${n.length} ${n.length === 1 ? "Nacht" : "Nächte"} für ${personen} ${personen === 1 ? "Person" : "Personen"}. Josan bucht nicht selbst — du bestätigst die Buchung.` };
}

