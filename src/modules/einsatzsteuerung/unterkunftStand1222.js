// ============================================================
//  V2 · §4.2 [T09] (clé concept:v2_parcours_1222) — « Plan senden » : les lits PROUVÉS et les nuits manquantes.
//  Concept : « Conserver l'avertissement. Afficher les lits prouvés et les nuits manquantes. Réserver le statut “prêt” aux
//  besoins obligatoires vérifiés. »
//
//  Aucune seconde règle : qui a besoin d'un lit, et s'il en a un, vient de `ukBedarf` et `maHausStatus` (l'écran Bedarf). Ici on
//  compte par nuit (une nuit par jour planifié, comme le Bedarf) et on ne tient un lit pour prouvé que si, cette nuit-là,
//  la maison n'est pas pleine au-delà de ses places et que le lit nommé n'a pas un autre occupant.
//  PUR. Aucune adresse, aucun montant en sortie.
// ============================================================
import { ukBedarf } from "../unterkunft/ukBedarf.js";
import { maHausStatus, belegungAm } from "../unterkunft/logic.js";
import { kwVon } from "../gemeinsam/modulNavigation.js";
import { clean, gleicherName } from "../../lib/format.js";

const RANG = { ohne: 0, bewiesen: 1, pruefen: 2, fehlt: 3 };

/** Ce que vaut le lit d'une personne une nuit : "bewiesen", ou "pruefen" quand la maison ou le lit est pris deux fois. */
function bettStand(r, datum) {
  const u = r.unterkunft, b = r.belegung;
  if (!u || !b) return "pruefen";
  const alle = belegungAm(u, datum);
  const plaetze = Number(u.plaetze) || 0;
  if (plaetze > 0 && alle.length > plaetze) return "pruefen";
  const bett = clean(b.bett).toLowerCase();
  if (bett && alle.some((x) => x !== b && clean(x.bett).toLowerCase() === bett && !(x.maId && x.maId === b.maId) && !gleicherName(x.name, b.name))) return "pruefen";
  return "bewiesen";
}

/** Pourquoi une nuit reste à vérifier : le mot qu'on lit à l'écran, jamais « prüfen » tout seul (24.12., point 15 : « prüfen: 116 »). */
function warumPruefen(r, p) {
  if (r.stufe === "vorhanden") return "Bett doppelt belegt";
  if (r.stufe === "andere_baustelle") return "Bett auf einer anderen Baustelle";
  const f = p.fehlt || [];
  return f.includes("Startadresse") ? "Startadresse fehlt" : f.some((x) => /Startadresse$/.test(x)) ? "Postleitzahl der Startadresse fehlt" : f.length ? "Adresse der Baustelle fehlt" : "Entfernung nicht berechnet";
}

/**
 * @returns null (pas de semaine) | { naechte: { noetig, bewiesen, pruefen, fehlt }, personen: [{ name, baustelle, fehlt:[iso], pruefen:[iso], gruende:[mot] }],
 *   gruende: [{ text, personen }] (le plus fréquent d'abord), bereit }
 *   `bereit` : au moins un besoin, et chaque nuit nécessaire prouvée. Personne n'a besoin d'un lit : bereit = false, noetig = 0.
 */
export function unterkunftStand({ week = null, unterkuenfte = [], mitarbeiter = [], baustellenAdr = {}, regeln = null } = {}) {
  if (!week || !week.monday) return null;
  const kw = kwVon(week.monday instanceof Date ? week.monday : new Date(week.monday));
  if (!kw) return null;
  const haeuser = unterkuenfte || [], leute = mitarbeiter || [];
  const lage = ukBedarf({ kw, weeks: [week], unterkuenfte: haeuser, mitarbeiter: leute, baustellenAdr: baustellenAdr || {}, regeln });
  const naechte = new Map();   // « personne|jour » : une personne sur deux Kästen le même jour dort une fois
  for (const p of lage.personen) {
    const ma = leute.find((x) => x && gleicherName(x.name, p.name)) || null;
    for (const iso of p.tage) {
      const r = maHausStatus({ maStart: (ma && ma.start) || "", baustellenAdr: p.baustellenAdresse, unterkuenfte: haeuser, maIdOderName: p.name, datum: iso, baustelle: p.baustelle, regeln });
      const stand = r.stufe === "fehlt" ? "fehlt" : r.stufe === "nicht_notwendig" ? "ohne" : r.stufe === "vorhanden" ? bettStand(r, iso) : "pruefen";
      const k = `${p.name}|${iso}`, da = naechte.get(k);
      if (!da || RANG[stand] > RANG[da.stand]) naechte.set(k, { name: p.name, baustelle: p.baustelle, iso, stand, grund: stand === "pruefen" ? warumPruefen(r, p) : null });
    }
  }
  const z = { noetig: 0, bewiesen: 0, pruefen: 0, fehlt: 0 };
  const je = new Map();
  for (const n of naechte.values()) {
    if (n.stand === "ohne") continue;
    z.noetig++; z[n.stand]++;
    if (n.stand === "bewiesen") continue;
    const x = je.get(n.name) || { name: n.name, baustelle: n.baustelle, fehlt: [], pruefen: [], gruende: [] };
    x[n.stand].push(n.iso); if (n.grund && !x.gruende.includes(n.grund)) x.gruende.push(n.grund); je.set(n.name, x);
  }
  const zahl = new Map();
  for (const p of je.values()) for (const g of p.gruende) zahl.set(g, (zahl.get(g) || 0) + 1);
  const gruende = [...zahl].map(([text, personen]) => ({ text, personen })).sort((a, b) => b.personen - a.personen || a.text.localeCompare(b.text));
  return { gruende, naechte: z, personen: [...je.values()].map((p) => ({ ...p, fehlt: p.fehlt.sort(), pruefen: p.pruefen.sort() })), bereit: z.noetig > 0 && z.bewiesen === z.noetig };
}
