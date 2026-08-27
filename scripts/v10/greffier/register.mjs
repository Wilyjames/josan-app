// ============================================================
//  V10 · LES REGISTRES DU GREFFIER (concept 6.2 et 11) — BIBLIOTHEQUE.
//
//  « Le Greffier gagne quatre registres : le registre des derives, le
//  journal de Voraussicht, le livre des jugements, et le referentiel de
//  l'Oeil. Tous suivent la discipline des registres de campagne :
//  append only quand il le faut, index qui fait foi, bancs d'unicite,
//  la lecon des collisions de numeros apprise deux fois. »
//
//  Le referentiel de l'Oeil existe deja (OEIL-MANIFEST.json, tenu par
//  l'instrument). Les trois autres vivent ici, en JSONL append only :
//  une ligne = une entree, jamais reecrite, jamais supprimee. L'id est
//  monotone par registre (D-0001, V-0001, U-0001) et la bibliotheque
//  REFUSE le doublon et le saut en arriere — c'est le banc d'unicite
//  incorpore a l'ecriture, pas un controle apres coup.
//
//  QUI ECRIT : les organes de la phase D (Confronteur, Vigile, Juge).
//  La bibliotheque ne juge rien : elle tient le registre.
// ============================================================

import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// Le banc ecrit dans un bac a sable (JOSAN_V10_REGISTER_DIR) : les
// registres reels ne recoivent JAMAIS une entree d'essai.
const DOSSIER = process.env.JOSAN_V10_REGISTER_DIR
  || join(repo, "docs", "AUTOPILOT", "V10", "REGISTER");

export const REGISTER = {
  deriven: { datei: "DERIVEN.jsonl", praefix: "D" },      // famille (iv) : le livre ment sur le monde
  voraussicht: { datei: "VORAUSSICHT.jsonl", praefix: "V" }, // famille (v) : le futur casse une promesse
  urteile: { datei: "URTEILE.jsonl", praefix: "U" },      // famille (vi) : la regle rate sa prediction
  // Le moteur (KONZEPT-MOTEUR, fige 27.08) : les CONSTATS de la ronde —
  // ce que les couloirs A/B/C ont vu et que la serie doit juger. Meme
  // discipline : append only, schluessel dedouble, le Greffier seul ecrit.
  konstate: { datei: "KONSTATE.jsonl", praefix: "K" },
};

const chemin = (nom) => {
  const r = REGISTER[nom];
  if (!r) throw new Error(`Registre inconnu : ${nom} (connus : ${Object.keys(REGISTER).join(", ")})`);
  return join(DOSSIER, r.datei);
};

/** Lit toutes les entrees d'un registre, dans l'ordre d'ecriture. */
export function liesRegister(nom) {
  const p = chemin(nom);
  if (!existsSync(p)) return [];
  return readFileSync(p, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

/** Le prochain id monotone (D-0001, D-0002, ...). L'index qui fait foi
 *  est le FICHIER lui-meme : on relit avant de numeroter, jamais un
 *  compteur en memoire — la lecon des collisions, apprise deux fois. */
export function naechsteId(nom) {
  const { praefix } = REGISTER[nom] || {};
  if (!praefix) throw new Error(`Registre inconnu : ${nom}`);
  const alle = liesRegister(nom);
  const max = alle.reduce((m, e) => {
    const n = parseInt(String(e.id || "").split("-")[1], 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${praefix}-${String(max + 1).padStart(4, "0")}`;
}

/** Ajoute une entree. L'id est attribue ICI (jamais par l'appelant) ;
 *  le doublon de `schluessel` (la clef metier du fait, si fournie et
 *  encore OUVERTE) est refuse : une derive deja au registre ne se
 *  re-declare pas, elle se met a jour par une entree de CLOTURE qui la
 *  cite. Append only : on n'efface rien, on ecrit la suite. */
export function schreibeEintrag(nom, eintrag = {}) {
  if (!eintrag || typeof eintrag !== "object") throw new Error("Entree vide.");
  if (eintrag.id) throw new Error("L'id est attribue par le registre, jamais par l'appelant.");
  const alle = liesRegister(nom);
  if (eintrag.schluessel) {
    const offen = new Map();
    for (const e of alle) {
      if (e.schluessel) {
        if (e.art === "clot") offen.delete(e.schluessel);
        else offen.set(e.schluessel, e.id);
      }
    }
    if (eintrag.art !== "clot" && offen.has(eintrag.schluessel))
      throw new Error(`Deja au registre, ouvert : ${eintrag.schluessel} (${offen.get(eintrag.schluessel)}). `
        + "Une entree de cloture (art:'clot') le citera ; jamais un doublon.");
    if (eintrag.art === "clot" && !offen.has(eintrag.schluessel))
      throw new Error(`Rien a clore : ${eintrag.schluessel} n'est pas ouvert.`);
  }
  mkdirSync(DOSSIER, { recursive: true });
  const komplett = { id: naechsteId(nom), am: new Date().toISOString(), ...eintrag };
  appendFileSync(chemin(nom), JSON.stringify(komplett) + "\n", "utf8");
  return komplett;
}

/** Les faits encore OUVERTS d'un registre (clefs jamais closes). */
export function offeneEintraege(nom) {
  const offen = new Map();
  for (const e of liesRegister(nom)) {
    if (!e.schluessel) continue;
    if (e.art === "clot") offen.delete(e.schluessel);
    else offen.set(e.schluessel, e);
  }
  return [...offen.values()];
}

/** Le banc d'unicite, rejouable a froid : ids uniques et monotones,
 *  aucune ligne illisible. Rend la liste des fautes (vide = sain). */
export function pruefeRegisterIntegritaet(nom) {
  const fautes = [];
  const p = chemin(nom);
  if (!existsSync(p)) return fautes;
  const vus = new Set();
  let dernier = 0;
  for (const [i, ligne] of readFileSync(p, "utf8").split("\n").filter(Boolean).entries()) {
    let e;
    try { e = JSON.parse(ligne); } catch { fautes.push(`ligne ${i + 1} illisible`); continue; }
    if (!e.id) { fautes.push(`ligne ${i + 1} sans id`); continue; }
    if (vus.has(e.id)) fautes.push(`id en collision : ${e.id}`);
    vus.add(e.id);
    const n = parseInt(String(e.id).split("-")[1], 10);
    if (!(n > dernier)) fautes.push(`id non monotone : ${e.id} apres ${dernier}`);
    dernier = Math.max(dernier, n || 0);
  }
  return fautes;
}
