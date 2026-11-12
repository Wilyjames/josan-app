// ============================================================
//  V10 · L'EXECUTEUR BORNE (concept 10.2) — le cadre, version 1.
//
//  « Les actes que la loi determine entierement s'accomplissent seuls.
//  Trois conditions absolues : l'acte figure sur une LISTE BLANCHE
//  decidee par le propriétaire, entree par entree ; il est signe du systeme,
//  trace au Verlauf avec la regle qui le fonde, et REVERSIBLE ; tout
//  cas ambigu remonte a un humain. »
//
//  LES INTERDITS SONT DEFINITIFS, graves ici et prouves au banc :
//  jamais d'argent, jamais de droits, jamais de message disciplinaire
//  ni de notation, jamais le Wortlaut, jamais les reglages
//  d'exploitation. Un interdit REFUSE MEME SI la liste blanche le
//  portait : la liste ne peut pas autoriser ce que la doctrine
//  interdit (concept 13).
//
//  LA LISTE BLANCHE NAIT VIDE (WEISSLISTE.json) : elle appartient a
//  le propriétaire, entree par entree (concept 15). Tant qu'elle est vide,
//  l'Executeur refuse TOUT — c'est sa preuve de vie, pas son echec.
// ============================================================

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));

/** Les categories INTERDITES — definitives (concept 10.2 et 13). */
export const VERBOTENE_KATEGORIEN = [
  "geld",            // jamais d'argent : virement, remboursement, prix
  "rechte",          // jamais les droits : conges, contrats, habilitations
  "disziplin",       // jamais un message disciplinaire ni une notation
  "wortlaut",        // jamais la loi
  "betriebsregelung", // jamais les reglages d'exploitation
];

export function weissliste() {
  const p = join(ici, "WEISSLISTE.json");
  if (!existsSync(p)) return [];
  try { return JSON.parse(readFileSync(p, "utf8")); } catch { return []; }
}

/** LA DECISION D'EXECUTION — pure, testable, et c'est TOUT ce que ce
 *  cadre decide. Il ne porte AUCUN handler : executer viendra acte par
 *  acte, quand le propriétaire aura liste. Reponse : { erlaubt, grund } ou
 *  { erlaubt: false, an_menschen: true, grund } pour l'ambigu. */
export function darfAusfuehren(akt = {}, liste = weissliste()) {
  if (!akt || !akt.art)
    return { erlaubt: false, grund: "acte sans nom — rien ne s'execute sans identite" };
  if (VERBOTENE_KATEGORIEN.includes(akt.kategorie))
    return { erlaubt: false, grund: `categorie interdite (${akt.kategorie}) — definitif, la liste blanche ne peut pas l'autoriser` };
  const eintrag = (liste || []).find((e) => e && e.art === akt.art);
  if (!eintrag)
    return { erlaubt: false, grund: `hors liste blanche — la liste appartient a le propriétaire, entree par entree` };
  if (VERBOTENE_KATEGORIEN.includes(eintrag.kategorie))
    return { erlaubt: false, grund: `l'entree de la liste porte une categorie interdite (${eintrag.kategorie}) — la doctrine prime` };
  if (!akt.regel)
    return { erlaubt: false, grund: "aucune regle du Wortlaut ne fonde l'acte — un acte sans loi ne s'execute pas" };
  if (!akt.umkehr)
    return { erlaubt: false, grund: "aucun chemin de retour declare — un acte irreversible n'est pas un acte de l'Executeur" };
  if (akt.unklar)
    return { erlaubt: false, an_menschen: true, grund: "cas ambigu — il remonte a un humain, c'est la troisieme condition absolue" };
  return { erlaubt: true, grund: `liste blanche : ${eintrag.art} — fonde par ${akt.regel}, reversible par ${akt.umkehr}` };
}
