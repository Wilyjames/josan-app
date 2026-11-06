// ============================================================
//  LE FICHIER DE SECOURS DU VERLAUF (06.11.2026, relecture R6 tour 3, m-5/m-6).
//
//  Quand une trace ne peut pas être posée par la porte de l'app
//  (verlauf_anhaengen) APRÈS des écritures faites, l'outil garde la trace
//  COMPLÈTE dans un fichier de secours, HORS du dépôt (JOSAN_SICHERUNG_DIR,
//  exigé avant toute écriture), puis rc 1. Ce fichier :
//   · ne contient AUCUN nom : une fiche créée n'y est que son id (le nom est
//     relu dans app:stammdaten au moment de la recopie) ;
//   · porte un nom que PROD_SICHERUNG reconnaît (« -SECOURS- ») et que
//     .gitignore couvre (VERLAUF-SECOURS-*.json, tous les mondes) ;
//   · se recopie par scripts/reparatur/r6-verlauf-nachtragen.mjs
//     --aus-secours=<fichier> (essai à blanc par défaut, idempotent par l'id),
//     JAMAIS par une écriture à la main dans state:eventlog.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, basename, resolve } from "node:path";
import process from "node:process";
import { ORDNER_ENV, imDepot, sicherungZiel } from "./sicherungAblage.mjs";

export const SECOURS_PRAEFIX = "VERLAUF-SECOURS";
export const secoursName = (weltKurz, ts) => `${SECOURS_PRAEFIX}-${weltKurz}-${ts}.json`;
/** Les champs d'une trace qui peuvent porter un nom de personne, par aktion. */
export const NAMENSFELDER = Object.freeze({ mitarbeiter_angelegt: Object.freeze(["nachher"]) });

/** Une trace SANS nom : le champ nominatif devient null, et l'on garde de quoi le relire (l'id de la fiche). */
export function secoursEintrag(e) {
  const felder = NAMENSFELDER[e && e.aktion] || [];
  if (!felder.length) return e;
  const out = { ...e };
  for (const f of felder) out[f] = null;
  const fiche = (e.details && e.details.id) || e.ref;
  out.namenAus = { quelle: "app:stammdaten", fiche: String(fiche), felder };
  return out;
}

/**
 * Le dossier des sauvegardes, EXIGÉ avant toute écriture : sans JOSAN_SICHERUNG_DIR,
 * ou s'il est dans le dépôt, un texte de refus (l'outil sort en rc 2) ; sinon null.
 */
export function sicherungsOrdnerFehlt({ env = process.env, wurzel = process.cwd() } = {}) {
  const dir = env[ORDNER_ENV];
  if (!dir || !String(dir).trim()) return `REFUS : ${ORDNER_ENV} n'est pas posé. Les sauvegardes et le fichier de secours du Verlauf vont HORS du dépôt, dans ce dossier ; sans lui, rien n'est écrit.`;
  if (imDepot(resolve(String(dir)), wurzel)) return `REFUS : ${ORDNER_ENV} désigne un dossier DANS le dépôt. Rien n'est écrit.`;
  return null;
}

/**
 * Écrit le fichier de secours (hors du dépôt) et imprime sur stderr ce qu'il faut pour
 * le recopier — ids et aktions seulement, aucun nom. Rend le chemin.
 */
export function secoursSchreiben({ weltKurz, ts, werkzeug, akteur, photo, fehler, spuren, env = process.env, wurzel = process.cwd() }) {
  const ziel = sicherungZiel(secoursName(weltKurz, ts), { env, wurzel });
  if (imDepot(ziel, wurzel)) throw new Error(`le fichier de secours tomberait dans le dépôt (${ziel}) : refusé`);
  mkdirSync(dirname(ziel), { recursive: true });
  const eintraege = spuren.map(secoursEintrag);
  writeFileSync(ziel, JSON.stringify({ am: new Date().toISOString(), welt: weltKurz, werkzeug, akteur, photo, fehler, spuren: eintraege }, null, 2), "utf8");
  console.error(`${fehler}\n  La trace COMPLÈTE (sans nom : les fiches par leur id) est gardée dans ${ziel} :`);
  for (const e of eintraege) console.error(`    · ${e.id} ${e.aktion}`);
  console.error(`  R6 recopiera depuis ce fichier : node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=${weltKurz} --aus-secours=${ziel}   (essai à blanc : il dit le --erwartet exact, les traces déjà en base en moins — au plus ${eintraege.length} ; puis --erwartet=<n du plan> --akteur=${akteur} --anwenden)`);
  return ziel;
}

export const istSecours = (datei) => basename(String(datei || "")).startsWith(`${SECOURS_PRAEFIX}-`);
