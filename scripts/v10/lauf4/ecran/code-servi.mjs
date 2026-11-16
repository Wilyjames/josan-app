// ============================================================
//  LAUF 4 · ÉCRAN · LES ANCRES DU CODE SERVI.
//
//  Journal du 26.11 (prod index-_QzisGY6.js = train 17 = 4fcff129a) : la
//  couverture minimale choisissait des gestes dont l'ancre d'action n'existe
//  que sur la branche (HEAD) ou nulle part — elle ne regardait jamais le code
//  que la copie figée sert. Ces gestes tombaient BLOCKED « ancre absente » et
//  bloquaient leurs dépendants `nach`.
//
//  Une ancre est PRÉSENTE dans le code servi quand son nom y paraît comme
//  littéral (chaîne entre guillemets, hors src/diagnose et hors tests), ou
//  quand un préfixe d'au moins quatre caractères l'y BÂTIT : template
//  `\`préfixe${…}\`` ou concaténation `"préfixe" + var`
//  (`"ma-chat.fil." + f.konvId`, MaChatSchichten.jsx:212). Sans cette règle,
//  material.verfolgung-tab-*, ma-chat.fil.* et schreibrecht.* seraient
//  accusés à tort (mesure du 26.11).
//
//  La révision servie se lit dans CODE-SERVI.json (à côté du Drehbuch) ou se
//  passe par `--code-servi <rev>`. Rien ne s'y devine : le manifeste de la
//  copie figée porte l'arbre QUI A FIGÉ, pas celui qui a construit le paquet.
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../geste-schema.mjs";
import { ankerResolution } from "./seite.mjs";
import { schritteFuer, schritteAufloesen, familienAufloesen, trockenAnker, angebotsAnker } from "./schritte.mjs";
import { rezeptFuerGeste } from "./rezepte.mjs";

export const CODE_SERVI_DATEI = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "CODE-SERVI.json");

const LITERAL = /["'`]([A-Za-z][A-Za-z0-9_.:-]{1,80})["'`]/g;
const TEMPLATE = /`([A-Za-z][A-Za-z0-9_.:-]{3,80})\$\{/g;
const KONKAT = /["']([A-Za-z][A-Za-z0-9_.:-]{3,80})["']\s*\+/g;

/** La table d'un texte de source : { literale: Set, praefixe: Set }. PURE. */
export function ankerTabelleAus(texte) {
  const literale = new Set(), praefixe = new Set();
  const s = String(texte || "");
  for (const m of s.matchAll(LITERAL)) literale.add(m[1]);
  for (const m of s.matchAll(TEMPLATE)) praefixe.add(m[1]);
  for (const m of s.matchAll(KONKAT)) praefixe.add(m[1]);
  return { literale, praefixe };
}

/** La table du code à une révision (git grep, sans extraire l'arbre). */
export function codeServiLesen(rev, { racine = RACINE } = {}) {
  const args = ["-C", racine, "grep", "-h", "-o", "-E"];
  const pfade = ["--", "src", ":(exclude)src/diagnose", ":(exclude)**/__tests__/**", ":(exclude)**/*.test.*"];
  const lauf = (re) => {
    try { return execFileSync("git", [...args, re, rev, ...pfade], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }); }
    catch (e) { if (e.status === 1) return ""; throw e; }
  };
  const texte = [
    lauf("[\"'`][A-Za-z][A-Za-z0-9_.:-]{1,80}[\"'`]"),
    lauf("`[A-Za-z][A-Za-z0-9_.:-]{3,80}\\$\\{"),
    lauf("[\"'][A-Za-z][A-Za-z0-9_.:-]{3,80}[\"'][[:space:]]*\\+"),
  ].join("\n");
  const t = ankerTabelleAus(texte);
  return { ...t, rev, da: t.literale.size > 0 };
}

/** La révision servie : `--code-servi`, sinon CODE-SERVI.json, sinon null (aucun filtre). */
export function codeServiRev(arg = null, datei = CODE_SERVI_DATEI) {
  if (arg === "aus") return null;
  if (arg) return arg;
  if (!existsSync(datei)) return null;
  try { return JSON.parse(readFileSync(datei, "utf8")).rev || null; } catch { return null; }
}

/** Une ancre nommée est-elle dans le code servi ? */
export function ankerImServi(name, tabelle) {
  const s = String(name || "");
  if (!s || !tabelle) return true;
  if (tabelle.literale.has(s)) return true;
  for (const p of tabelle.praefixe) if (s.startsWith(p)) return true;
  return false;
}

/**
 * Les NOMS d'ancre qu'un pas ou une ancre de geste désigne : le nom seul
 * (résolu par ANKER-RESOLUTION, comme le joueur), ou les `data-anker` /
 * `data-testid` d'un sélecteur écrit. Un sélecteur sans attribut nommé ne
 * rend rien : il ne se juge pas sur le code.
 */
export function ankerNamen(anker, resolution = ankerResolution()) {
  const a = String(anker || "").trim();
  if (!a || a.includes("${")) return [];
  if (/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(a)) {
    const r = resolution && Array.isArray(resolution[a]) && resolution[a].length ? resolution[a] : [a];
    return r.flatMap((x) => (/^[A-Za-z][A-Za-z0-9_.:-]*$/.test(x) ? [x] : ankerNamen(x, {})));
  }
  const out = [];
  for (const m of a.matchAll(/\[data-(?:anker|testid)\s*=\s*["']([^"'$]+)["']\]/g)) out.push(m[1]);
  return out;
}

/**
 * Les ancres d'ACTION d'un geste absentes du code servi : les pas joués
 * jusqu'à l'action comprise (trockenAnker), `rezept.anker`, et l'ancre qui
 * offre l'action d'un essai interdit. Rend [] quand tout est là.
 */
export function aktionsAnkerFehlend(g, tabelle, { katalog = null } = {}) {
  if (!tabelle) return [];
  const gefunden = schritteFuer(g, katalog, rezeptFuerGeste);
  let pas = [];
  if (gefunden) {
    try { pas = schritteAufloesen(gefunden.schritte, g.eingabe); }
    catch { pas = familienAufloesen(gefunden.schritte, g.eingabe).schritte; }
  }
  // `rezept.anker` ne compte que sans pas : avec des pas, le joueur ne le vise pas.
  const roh = [...trockenAnker(pas).geprueft, ...(!pas.length && g.rezept && Array.isArray(g.rezept.anker) ? g.rezept.anker : [])];
  const angebot = angebotsAnker(pas);
  if (angebot) roh.push(angebot);
  const namen = [...new Set(roh.flatMap((x) => ankerNamen(x)))];
  return namen.filter((n) => !ankerImServi(n, tabelle));
}
