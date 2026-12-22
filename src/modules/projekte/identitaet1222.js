// ============================================================
//  V2 · §5.4 IDENTITÉ ET CONTINUITÉ (22.12.2026, clé concept:v2_identitaet_1222).
//
//  Concept : « Une copie reçoit une identité distincte et une référence à son origine. Un homonyme […] ne suffit jamais à
//  fusionner deux objets. Si le rapprochement est ambigu, la fiche indique les candidats autorisés, la pièce manquante et la
//  fonction chargée de lever le doute. Les quantités concernées demeurent […] non attribuées jusqu'à résolution. »
//
//  Avant : une Schicht que DEUX projets réclament allait au premier de la liste, en silence (`proj.find(gehoertZuProjekt)`).
//  AN : elle ne va à aucun, sauf si sa Projekt-Nr. désigne un seul Los. AUS : la première, comme hier.
//  `gehoertZuProjekt` et `projektIst` (l'argent du projet, manuel) ne changent pas.
//  PUR : ni React, ni réseau.
// ============================================================
import { identitaetAn } from "../../lib/tagMarken.js";
import { sidIndex } from "../../lib/schichtId.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { gehoertZuProjekt } from "./logic.js";
import { einsatzProjektLos } from "./einsatzProjekt.js";

export { identitaetAn };

const passt = (p, e) => { try { return gehoertZuProjekt(p, e); } catch { return false; } };

/** Deux projets au moins réclament-ils cette Schicht sans qu'un Los tranche ? Toujours faux sous AUS. */
export function projektUnklar(alle, e) {
  if (!identitaetAn()) return false;
  const liste = Array.isArray(alle) ? alle : [];
  return liste.filter((p) => passt(p, e)).length > 1 && einsatzProjektLos(e, liste).art !== "los";
}

/**
 * Le projet d'une Schicht parmi `kandidaten`. `alle` : tous les projets lus — l'ambiguïté se juge contre eux, pas contre le
 * sous-ensemble du calcul (un projet sans Soll réclame la Schicht autant qu'un autre). AUS : le premier qui répond.
 */
export function projektFuer(kandidaten, e, alle = kandidaten) {
  const erste = kandidaten.find((p) => passt(p, e)) || null;
  if (!erste || !identitaetAn()) return erste;
  const liste = Array.isArray(alle) ? alle : kandidaten;
  if (liste.filter((p) => passt(p, e)).length < 2) return erste;
  const r = einsatzProjektLos(e, liste);
  return r.art === "los" && kandidaten.includes(r.projekt) ? r.projekt : null;
}

/** La semaine : Schichten et heures dont le projet (ou le Los) est ambigu. null sous AUS ou sans lecture. */
export function nichtZugeordnet(week, projekte) {
  if (!identitaetAn() || !week || !Array.isArray(week.blocks) || !Array.isArray(projekte)) return null;
  let schichten = 0, minuten = 0, ohneZeit = 0;
  for (const e of weekEinsaetze(week)) {
    if (!e || istKeinName(e.name) || /Ausfall/.test((e.wirk && e.wirk.label) || "")) continue;
    if (einsatzProjektLos(e, projekte).art !== "mehrdeutig") continue;
    schichten++;
    const net = Number(e.net) || 0;
    if (net > 0) minuten += net; else ohneZeit++;
  }
  return { schichten, stunden: Math.round(minuten / 6) / 10, ohneZeit };
}

const DD = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

/**
 * D'où vient cette Schicht copiée ? null : pas une copie (ou copiée avant la clé : rien n'est deviné).
 *  { art: "gefunden", datum, baustelle } · { art: "nicht_gelesen" } (pas de plan lu) · { art: "nicht_gefunden" } (pas dans les semaines lues).
 */
export function herkunftVon(D, weeks) {
  const sid = clean(D && D.marken && D.marken.ursprung);
  if (!sid || !identitaetAn()) return null;
  if (!Array.isArray(weeks)) return { art: "nicht_gelesen" };
  const o = sidIndex(weeks).get(sid);
  if (!o) return { art: "nicht_gefunden" };
  const w = weeks.find((x) => x && x.tag === o.weekTag);
  const tag = dayDate(w.monday, o.d);
  const titel = (w.blocks[o.bi] || {}).titles || [];
  return { art: "gefunden", datum: tag ? DD(isoDay(tag)) : "", baustelle: clean(titel[o.d]) || clean(titel.find(Boolean)) };
}
