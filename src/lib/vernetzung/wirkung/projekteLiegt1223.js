// ============================================================
//  P3-PROJEKT-AUTO, lot 3 (23.12.2026) — UN NACHTRAG QUI DORT EST DIT, UNE FOIS PAR ÉTAT.
//  Chargé seulement par projekte.js (clé vernetzung:wirkung_projekte_1217). La règle est celle de l'écran (nachtragUebersicht) :
//  genehmigt et pas abgerechnet depuis 7 jours ; in Prüfung ou erfasst depuis 14 jours.
//  Une proposition dans « Aufträge des Zwillings » (niveau 2 au plus) : aucune écriture dans les projets, aucune cloche, aucun mail,
//  aucune facture. Pas pour « erfasst » avec montant et Nachweis : l'ordre « in Prüfung » le demande déjà.
//  Verworfen → plus redit tant que l'état ne change pas. Le brouillon porte le numéro, l'état et le jour, jamais le montant.
// ============================================================
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { hatNachweis, nachtragUebersicht } from "../../../modules/projekte/nachtrag.js";
import { berlinTagPlus, heuteIso } from "../../dates.js";
import { darfNachtrag } from "./projekteAuto1223.js";

const txt = (v) => (v == null ? "" : String(v).trim());
export const LIEGT_GESTE = "pj.projekte.ablauf.nachtragKreislauf.nachtragLiegt";
const WAS = Object.freeze({ genehmigt: "genehmigt, nicht abgerechnet", pruefung: "in Prüfung", erfasst: "erfasst" });

export const LIEGT_GESTEN = Object.freeze([Object.freeze({
  id: LIEGT_GESTE, ablauf: "projekte.ablauf.nachtragKreislauf", schritt: "projekte.nachtragStatusSetzen", text: "Nachtrag liegt: bitte weiterführen",
  entwurf: (c) => (txt(c.id) ? { id: txt(c.id), nr: txt(c.nr), stand: txt(c.stand), seit: txt(c.seit) } : {}),
  deckel: 2, deckelGrund: "Prüfen, Entscheiden und Abrechnen macht nur ein Mensch",
})]);

export const LIEGT_AUSLOESER = Object.freeze([{ id: LIEGT_GESTE, geste: LIEGT_GESTE, async finden(cache) {
  if (!darfNachtrag()) return [];
  if (!cache.has("pj:nachtraege")) cache.set("pj:nachtraege", projekteRepository.nachtraege());
  const l = await cache.get("pj:nachtraege");
  const alle = new Map((Array.isArray(l) ? l : []).filter((n) => n && txt(n.id)).map((n) => [n.id, n]));
  const heute = heuteIso();
  return nachtragUebersicht([...alle.values()], { heute }).liegenGeblieben
    .map((x) => ({ x, n: alle.get(x.id) })).filter(({ n }) => !(n.status === "erfasst" && +n.betrag > 0 && hatNachweis(n)))
    .map(({ x, n }) => ({ schluessel: `pj.nachtragLiegt:${txt(n.id)}:${n.status}`,
      ctx: { id: txt(n.id), nr: txt(n.nr), stand: WAS[n.status], seit: berlinTagPlus(heute, -x.tage) } }));
} }]);
