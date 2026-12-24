// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LES ÉPINGLES DE LA SCÈNE : les maisons de la ville où quelque chose attend
//  CE profil. PUR. Ce sont les Sachen que la Lage compte (« Bei dir liegen 38 Sachen » : les lignes du Kompass,
//  kern/bestand.js#zahlenVon), rangées par maison au lieu de l'urgence ou du sujet. Vingt fois « LN fehlt » est UNE ligne, donc
//  une fois ici aussi ; deux lignes racontées par la même carte aussi. La somme des épingles ne dépasse donc jamais ce nombre.
//   · la maison d'une chose = le lieu, dans la ville, du métier qui la porte (planspielFassung/direkt/motoren/hilfen.js#ORT) ;
//   · son nom = celui de la ville (planspielFassung/direkt/form/hausListe.js) ;
//   · une chose dont le métier n'a pas de maison (la paie) n'a pas d'épingle : elle reste dans la liste ;
//   · un clic montre exactement ces choses : `ortSachen` rend les mêmes lignes (Start.jsx) ;
//   · quatre épingles au plus ; les autres maisons ne sont pas ajoutées à une autre, elles sont dans la liste.
//  Liste pas lue, ou une source encore en route : [] — aucune épingle, jamais un 0 ni un nombre provisoire.
// ============================================================
import { regelVon } from "../../../lib/entscheidungen.js";
import { ORT } from "../../planspielFassung/direkt/motoren/hilfen.js";
import { HAUS_LISTE } from "../../planspielFassung/direkt/form/hausListe.js";
import { einheitVon } from "../../zwillingNeu/kern/liste.js";
import { tonVon } from "../../zwillingNeu/kern/ton.js";
import { bestandDer } from "./liste.js";

export const ORTE_MAX = 4;
const s = (x) => String(x ?? "").trim(), L = (x) => (Array.isArray(x) ? x : []);

/** Le métier qui porte une chose : celui que la liste nomme (`dran`, sinon `bei`), sinon celui de sa règle, sinon ce profil. */
export function traegerVon(e, profil) {
  const r = e && e.regel ? regelVon(e.regel) : null;
  return s(e && e.dran) || s(e && e.bei) || s(r && r.besitzer) || s(profil);
}

/** La maison de la ville d'une chose : son identifiant (« einsatzleitung », « fuhrpark » …) ou null. */
export function hausVon(e, profil) {
  const haus = ORT[traegerVon(e, profil)];
  return haus && HAUS_LISTE[haus] ? haus : null;
}

const nummern = (e) => [e.id, ...L(e.ids)].map((i) => s(i).toLowerCase());

/** Les Sachen de la Lage : [{ eintraege, rot }] — une par ligne du Kompass, avec les choses de la liste qui la racontent. Sans lignes (un banc) : chaque chose, comme `zahlenVon`. */
export function sachenVon(liste) {
  const l = L(liste && liste.eintraege).filter(Boolean), rot = (e) => tonVon(e) === "rot";   // ce qui presse : la règle de la liste (kern/ton.js), pas une autre
  if (!Array.isArray(liste && liste.zeilen)) return l.map((e) => ({ eintraege: [e], rot: rot(e) }));
  const nach = new Map(), reihe = new Map(), aus = [];
  for (const e of l) for (const i of nummern(e)) if (!nach.has(i)) nach.set(i, e);
  for (const z of liste.zeilen) {
    const da = [...new Set(L(z).map((i) => nach.get(i)).filter(Boolean))]; if (!da.length) continue;
    let x = da.map((e) => reihe.get(e)).find(Boolean); if (!x) { x = { eintraege: [], rot: false }; aus.push(x); }
    for (const e of da) if (!reihe.has(e)) { reihe.set(e, x); x.eintraege.push(e); x.rot = x.rot || rot(e); }
  }
  return aus;
}

/** Les Sachen rangées par maison : Map maison → [{ eintraege, rot }], dans l'ordre de la liste. */
function jeHaus(liste, profil) {
  const je = new Map();
  if (!bestandDer(liste)) return je;
  for (const x of sachenVon(liste)) {
    const haus = hausVon(x.eintraege[0], profil);
    if (haus) je.set(haus, [...(je.get(haus) || []), x]);
  }
  return je;
}

/** @returns [{ id, name, zahl, rot, aktiv }] — au plus ORTE_MAX, la maison où cela presse le plus d'abord (elle seule `aktiv`). */
export function orteVon(liste, profil, max = ORTE_MAX) {
  return [...jeHaus(liste, profil)].map(([id, l]) => ({ id, name: HAUS_LISTE[id].n, zahl: l.length, rot: l.filter((x) => x.rot).length }))
    .sort((a, b) => b.rot - a.rot || b.zahl - a.zahl || a.name.localeCompare(b.name, "de"))
    .slice(0, Math.max(0, max)).map((x, i) => ({ ...x, aktiv: i === 0 }));
}

/** Ce qu'une épingle ouvre : { id, name, sachen } — autant de lignes que son nombre ; une maison sans rien : null. */
export function ortSachen(liste, profil, haus) {
  const l = haus ? jeHaus(liste, profil).get(haus) : null;
  return l && l.length ? { id: haus, name: HAUS_LISTE[haus].n, sachen: l } : null;
}

/** Une ligne qui réunit plusieurs choses : le sujet de la liste (`liste.gruppen`, pour kern/Karten.jsx#ZnGruppe), avec ses seuls cas à elle ; ils se déplient sur place. */
export function ortGruppe(liste, eintraege) {
  const e = eintraege[0], g = L(liste && liste.gruppen).find((x) => x && x.regel === e.regel) || { regel: e.regel, thema: e.was, geste: e.geste };
  const anzahl = eintraege.reduce((n, x) => n + (Number(x.anzahl) || 1), 0);
  return { ...g, anzahl, einheit: einheitVon(anzahl), ids: eintraege.flatMap((x) => [x.id, ...L(x.ids)]), staende: undefined, ziel: { view: "lage" } };
}
