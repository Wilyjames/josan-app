// ============================================================
//  B12 · LES PERSONNES DU MONDE VT2609 DÉSIGNÉES PAR LEUR RÔLE
//
//  POURQUOI. Règle dure du programme : aucun nom de personne dans le dépôt.
//  Le monde d'essai VT2609 nommait quinze Mitarbeiter et quatorze profils de
//  bureau par leur prénom et leur nom ; ces noms se recopiaient ensuite dans
//  tout ce qui dérive du monde — relevés du Drehbuch, gestes, registres.
//
//  CE QUE CE SCRIPT FAIT. Il remplace chaque nom de personne par son RÔLE,
//  partout dans le périmètre déclaré plus bas :
//    · un profil de bureau  → son métier, pris dans NAMEN (kontrollen.mjs) ;
//    · un Mitarbeiter       → « Mitarbeiter <n> », n = le numéro de son compte
//                             (m01 → 1), donc stable et relisible.
//
//  CE SCRIPT NE CONTIENT AUCUN NOM DE PERSONNE, ET C'EST VOULU : il n'a
//  qu'une table de RÔLES (NAMEN, importée — une seule table pour tout le
//  LAUF 4) et il DÉRIVE les noms à remplacer du monde lui-même. Écrire la
//  table « ancien nom → rôle » dans un fichier suivi aurait gardé dans le
//  dépôt précisément ce que B12 en retire.
//
//  LE MONDE N'EST PAS PURGÉ, ET C'EST CE QUI REND CE SCRIPT REJOUABLE
//  (décision M4 du 14.11 : B12 = le texte du plan, le monde reste tel quel).
//  datensatz.json garde donc les noms, le script y lit sa table à chaque fois,
//  et rejouer est idempotent : les fichiers déjà purgés ne portent plus aucun
//  nom à remplacer, les autres sont corrigés.
//
//  CE QU'IL FAUT SAVOIR AVANT DE L'ÉTENDRE. Règle n°159 de la maison
//  (src/lib/verlauf.js:317) : le journal nomme LA PERSONNE ; un rôle passé par
//  l'appelant ne la remplace pas. M4 tient deux rouges ouverts EXPRÈS là où le
//  journal enregistre un rôle (banc/pruefer.mjs:124-128) — « les absorber
//  serait éteindre le défaut au lieu de le montrer ». Mettre un libellé de
//  rôle dans une colonne de personne va donc CONTRE cette règle, et un libellé
//  mal choisi éteint le défaut sans bruit : la comparaison est exacte après
//  normalisation (gleicherName), si bien que « Fuhrpark » laisse le rouge
//  vivant mais « Fuhrpark-Manager » l'aurait rendu vert. Les libellés de NAMEN
//  ont été vérifiés un à un contre ce piège. Toute addition à cette table doit
//  l'être aussi.
//
//  HORS PÉRIMÈTRE, par décision du programme (B12 ne les nomme pas) : les
//  instantanés de preuve docs/AUTOPILOT/**/SCHNAPPSCHUSS-*.json et les autres
//  artefacts datés qui dérivent du monde (≈ 452 000 occurrences). Ils se
//  refont quand leur producteur tourne ; les régénérer ici produirait un diff
//  de 1 198 fichiers en pleine construction parallèle. Sujet suivi à part.
//  Hors périmètre aussi, et pour toujours : l'Impressum (mention légale).
//
//  USAGE
//    node scripts/v10/lauf4/namen-rollen.mjs --pruefen   (dit, n'écrit rien)
//    node scripts/v10/lauf4/namen-rollen.mjs             (écrit)
// ------------------------------------------------------------
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { NAMEN } from "./kontrollen.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const WELT = join(RACINE, "src", "__tests__", "vt2609", "welt", "datensatz.json");
const DREHBUCH = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "drehbuch");

/** Le numéro de compte d'un Mitarbeiter : « m01 » → 1. */
export const maNummer = (id) => {
  const m = /^m(\d+)$/.exec(String(id || ""));
  return m ? Number(m[1]) : null;
};
/** Son libellé : « Mitarbeiter 1 ». */
export const maLabel = (id) => {
  const n = maNummer(id);
  return n === null ? null : `Mitarbeiter ${n}`;
};
/** La forme attendue d'un Mitarbeiter purgé — le banc la relit. */
export const MA_FORM = /^Mitarbeiter \d+$/;
/**
 * La part « personne » du nom d'un profil : « VT2609 GF · Bettina Rau » → la
 * part après le point médian. Le monde garde cette forme après la purge (la
 * part devient un métier), parce que d'autres lectures s'appuient dessus.
 */
export const personTeil = (nom) => {
  const i = String(nom || "").lastIndexOf("·");
  return i < 0 ? null : String(nom).slice(i + 1).trim();
};
/** Les métiers admis dans cette part, plus celui que le monde portait déjà. */
export const ROLLEN_LABEL = Object.freeze([...Object.values(NAMEN), "Proprietaire"]);

/**
 * La table « nom de personne → rôle », DÉRIVÉE du monde. Vide quand le monde
 * est déjà purgé : rien à remplacer, le rejeu est un non-geste.
 */
export function tabelle(weltPfad = WELT) {
  const welt = JSON.parse(readFileSync(weltPfad, "utf8"));
  const t = new Map();
  for (const p of welt.profile || []) {
    const part = personTeil(p.name);
    if (part && !ROLLEN_LABEL.includes(part) && NAMEN[p.id]) t.set(part, NAMEN[p.id]);
  }
  for (const m of welt.mitarbeiter || []) {
    const l = maLabel(m.id);
    if (l && m.name && !MA_FORM.test(m.name)) t.set(m.name, l);
  }
  return t;
}

/**
 * Le périmètre : le Drehbuch et les gestes RELEVÉS, rien d'autre.
 *
 * HORS PÉRIMÈTRE, ET C'EST VOULU :
 *  · le monde (datensatz.json, generieren.mjs) — il reste la source de la
 *    table, et les mondes d'essai semés par les bancs doivent rester cohérents
 *    avec lui (décision M4) ;
 *  · les bancs qui écrivent un nom en dur — même raison : leur monde local
 *    sème ce que le monde porte. Les purger pendant que le monde garde ses
 *    noms rendrait ces bancs incohérents, pas plus propres.
 */
export function perimetre() {
  const f = [
    join(RACINE, "docs", "AUTOPILOT", "VT2609", "DREHBUCH-14-TAGE.json"),
    join(RACINE, "docs", "AUTOPILOT", "VT2609", "DREHBUCH-14-TAGE.md"),
  ];
  // les gestes RELEVÉS du Drehbuch : tout sauf « .kontrolle.json », qui est
  // fabriqué par kontrollen.mjs et se régénère.
  if (existsSync(DREHBUCH)) {
    for (const n of readdirSync(DREHBUCH).sort()) {
      if (/\.(v3|woche3|stoerung|regression|deckung)\.json$/.test(n)) f.push(join(DREHBUCH, n));
    }
  }
  return f.filter((p) => existsSync(p));
}

/** Le remplacement sur un texte : les noms les plus longs d'abord. */
export function ersetze(texte, t) {
  let out = texte;
  for (const nom of [...t.keys()].sort((a, b) => b.length - a.length)) {
    out = out.split(nom).join(t.get(nom));
  }
  return out;
}

export function lauf({ pruefen = false } = {}) {
  const t = tabelle();
  const fichiers = perimetre();
  const touches = [];
  let total = 0;
  for (const p of fichiers) {
    const avant = readFileSync(p, "utf8");
    const apres = ersetze(avant, t);
    if (apres === avant) continue;
    let n = 0;
    for (const nom of t.keys()) n += avant.split(nom).length - 1;
    total += n;
    touches.push({ fichier: p.slice(RACINE.length + 1), occurrences: n });
    if (!pruefen) writeFileSync(p, apres, "utf8");
  }
  return { noms: t.size, fichiers: fichiers.length, touches, total };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const pruefen = process.argv.includes("--pruefen");
  const r = lauf({ pruefen });
  console.log(`B12 · namen-rollen : ${r.noms} nom(s) dérivé(s) du monde ; ${r.fichiers} fichier(s) au périmètre ; ` +
    `${r.touches.length} ${pruefen ? "à changer" : "changés"} ; ${r.total} occurrence(s).`);
  for (const x of r.touches) console.log(`  ${String(x.occurrences).padStart(5)}  ${x.fichier}`);
  if (r.noms === 0) console.log("  (table vide : le monde est déjà purgé, le rejeu est un non-geste)");
}
