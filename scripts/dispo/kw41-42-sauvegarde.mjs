// ============================================================
//  LE PAS 1 DE LA CLAUSE 377 — LA SAUVEGARDE, AVANT TOUT LE RESTE.
//
//  « on supprime mais avant on sauvegarde » (le propriétaire, 07.10.2026). Ce script
//  est le « avant ». Il lit l'état d'un monde pour les deux semaines du 05.10
//  et du 12.10, l'écrit dans un fichier daté hors de l'application, le RELIT
//  depuis ce fichier et compte ce qu'il a relu. Une sauvegarde qu'on n'a pas
//  relue n'est pas une sauvegarde : c'est un fichier dont on espère qu'il
//  contient quelque chose.
//
//  CE FICHIER N'A AUCUNE FONCTION D'ÉCRITURE, et c'est voulu : il n'y a pas
//  d'`update`, pas d'`insert`, pas de drapeau `--anwenden`. On ne peut donc pas
//  lui faire abîmer un monde en se trompant d'argument. La suppression est le
//  pas 3 et vivra dans son propre fichier, calqué sur l'outil éprouvé du 16.09
//  (`scripts/v10/balayage/excel-import-zuruecknehmen.mjs`) : deux temps, photo
//  relue, compare-and-swap, trace au Verlauf, chemin de retour.
//
//  CE QU'IL LIT, ET DANS CET ORDRE.
//    ① `plan:index`, pour trouver les ÉTIQUETTES des deux semaines au lieu de
//       les deviner. Le format d'une étiquette (« 05.10-11.10.26 ») n'est pas
//       celui d'un onglet du classeur (« 05.10.26-11.10.26 ») : deviner aurait
//       lu une clé qui n'existe pas et rendu « semaine vide », ce qui est le
//       mensonge le plus dangereux possible ici — une sauvegarde vide suivie
//       d'une suppression.
//    ② `plan:week:<étiquette>` pour chacune des deux.
//
//  LES TROIS ÉTATS, parce qu'ils ne veulent pas dire la même chose :
//    · la clé est ABSENTE de la base : la semaine n'a jamais été écrite ;
//    · la clé existe et porte `blocks: []` : la semaine a été VIDÉE ;
//    · la clé existe et porte des Kästen : il y a quelque chose à sauvegarder.
//  Un outil qui rendrait « 0 Kasten » pour les trois ferait disparaître la
//  différence entre « rien à perdre » et « je n'ai pas trouvé la clé ».
//
//  USAGE
//    node scripts/dispo/kw41-42-sauvegarde.mjs --welt=prod
//    node scripts/dispo/kw41-42-sauvegarde.mjs --welt=staging
//
//  Le monde est OBLIGATOIRE et sans valeur par défaut : une sauvegarde du
//  mauvais monde est pire qu'une absence de sauvegarde, parce qu'elle rassure.
//
//  OÙ IL DOIT ÊTRE LANCÉ. `sql-mondes.mjs` lit l'adresse des deux mondes dans
//  le `.env` DU DÉPÔT où il se trouve. Un worktree fraîchement créé n'en a pas
//  — `.env` est ignoré par git — et l'outil refuse alors proprement
//  (« aucune référence de projet », code 2) au lieu de prétendre que le monde
//  est vide. Mesuré le 07.10 dans `%TEMP%/josan-inv`. Il se lance donc depuis
//  l'arbre principal, ou avec `VITE_SUPABASE_URL_PRODUKTION` /
//  `VITE_SUPABASE_URL_STAGING` dans l'environnement. Le jeton, lui, se lit
//  tout seul et ne s'imprime jamais.
//
//  Codes de sortie : 0 la sauvegarde est écrite, relue et comptée ; 1 une des
//  deux semaines n'a pas pu être sauvegardée et la suite s'arrête ; 2 l'accès
//  ou les arguments sont en cause, et rien n'a été lu.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";   // QCM F8 (Inhaber 30.10.2026) : eine Produktions-Sicherung liegt AUSSERHALB des Depots
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
//  LA BASE GARDE LA FORME COMPACTE, PAS LA FORME DÉPLIÉE, et c'est la
//  quatrième fois de la journée qu'une forme supposée me prend. `plan:week:*`
//  porte le produit de `packWeek` : un Kasten y a les clés `a, rn, t, d, p, m`
//  et ses jours sont des TABLEAUX de positions, pas des objets `uhrzeit`,
//  `pers[].perDay[]`. Compté sans déplier, le staging rendait « 48 Kästen,
//  0 personne, 0 matériel » — des chiffres qui ne lèvent aucune erreur et qui
//  auraient fait écrire « il n'y a rien à perdre » juste avant une suppression.
//  Ce n'est pas le code qui a sonné l'alarme, c'est le ZÉRO invraisemblable.
import { unpackWeek } from "../../src/lib/woche.js";

//  `--welt=prod` est le mot que les outils de balayage emploient ; la table des
//  références, elle, s'appelle `production`. La correspondance est écrite ici
//  une fois, au lieu d'être devinée à chaque appel.
const REF_NAME = { prod: "production", staging: "staging" };

const APP_STATE = "public.app_state";
const INDEX_KEY = "plan:index";
//  Les deux semaines, par leur LUNDI. L'étiquette se cherche dans l'index :
//  elle n'est pas calculée ici.
const MONTAGE = ["05.10", "12.10"];

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const txt = (v) => String(v == null ? "" : v).trim();

//  `sql` prend le NOM du monde (« production » / « staging »), pas sa
//  référence : il résout la référence lui-même. Passer la référence rend
//  « monde « sbiw… » inconnu », un message qui accuse le monde alors que c'est
//  l'appel qui est mal formé. Mesuré le 07.10, et c'est pourquoi le nom
//  circule ici de bout en bout.
async function schluesselLesen(welt, key) {
  const l = await sql(welt, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
  if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible : l'API n'a pas rendu de lignes`);
  return l.length ? { value: l[0].value, version: l[0].version } : null;
}

const jsonOderNull = (v) => {
  if (v == null) return null;
  if (typeof v === "object") return v;
  try { return JSON.parse(v); } catch { return null; }
};

//  Le compte des DEUX grandeurs, la même règle que partout ailleurs dans cette
//  campagne : les lignes sont les `zeile` distinctes PLUS les Kästen qui n'en
//  portent pas (`schichtSpuren.js` rend `k<index>` en repli).
function zaehlen(weekKompakt) {
  //  On déplie avec la fonction de la maison, jamais à la main.
  let week;
  try { week = unpackWeek(weekKompakt || {}); }
  catch (e) { return { fehler: `la semaine n'a pas pu être dépliée : ${e && e.message ? e.message : e}` }; }
  const blocks = (week && week.blocks) || [];
  const zeilen = new Set();
  let ohneZeile = 0, personen = 0, mitIdentifikator = 0, material = 0;
  for (const b of blocks) {
    const z = txt(b && (b.zeile || b.zl));
    if (z) zeilen.add(z); else ohneZeile += 1;
    let idHier = false;
    for (const p of (b && b.pers) || []) {
      for (const x of (p && p.perDay) || []) {
        if (txt(x && x.gemeldet) || txt(x && x.abgerechnet)) personen += 1;
        if (txt(x && x.maId) || txt(x && x.abMaId)) idHier = true;
      }
    }
    if (idHier) mitIdentifikator += 1;
    material += ((b && b.mat) || []).filter((m) => txt(m && m.name)).length;
  }
  return {
    kaesten: blocks.length,
    zeilenDistinkt: zeilen.size, kaestenOhneZeile: ohneZeile, zeilen: zeilen.size + ohneZeile,
    personen, material,
    //  LA SIGNATURE DE LA SEMAINE (règle de `excel-import-zuruecknehmen.mjs`) :
    //  un identifiant Mitarbeiter ne peut venir que de l'écran, jamais du
    //  lecteur du classeur.
    kaestenMitIdentifikator: mitIdentifikator,
    vonDerDispoUnberuehrt: mitIdentifikator === 0,
  };
}

async function main() {
  const arg = process.argv.slice(2).find((a) => a.startsWith("--welt="));
  const welt = arg ? arg.slice("--welt=".length) : "";
  if (!["prod", "staging"].includes(welt)) {
    console.error([
      "REFUS : le monde est obligatoire et n'a pas de valeur par défaut.",
      "  node scripts/dispo/kw41-42-sauvegarde.mjs --welt=prod",
      "  node scripts/dispo/kw41-42-sauvegarde.mjs --welt=staging",
      "  Une sauvegarde du mauvais monde est pire qu'une absence de sauvegarde,",
      "  parce qu'elle rassure.",
    ].join("\n"));
    process.exit(2);
  }

  //  Le NOM du monde, tel que `sql` l'attend, et la référence seulement pour
  //  vérifier d'avance qu'elle existe : sans elle, la première requête lèverait
  //  un message qui accuse le monde au lieu du `.env` manquant.
  const weltName = REF_NAME[welt];
  if (!refs[weltName]) {
    console.error([
      `REFUS : aucune référence de projet pour « ${weltName} ».`,
      `  sql-mondes.mjs connaît : ${Object.keys(refs).filter((k) => refs[k]).join(", ") || "aucune"}.`,
      "  La référence se lit dans le .env du dépôt ; sans elle, rien n'est lu.",
    ].join("\n"));
    process.exit(2);
  }

  //  ① L'INDEX D'ABORD : les étiquettes se LISENT, elles ne se calculent pas.
  let index;
  try { index = await schluesselLesen(weltName, INDEX_KEY); }
  catch (e) {
    console.error(`REFUS : ${INDEX_KEY} n'a pas pu être lue.\n  ${e && e.message ? e.message : e}`);
    process.exit(2);
  }
  if (!index) {
    console.error(`REFUS : ${INDEX_KEY} est ABSENTE du monde « ${welt} ». Sans index, aucune étiquette ne peut être trouvée, et deviner une clé rendrait « semaine vide » sur une semaine pleine.`);
    process.exit(2);
  }
  const idx = jsonOderNull(index.value);
  const tags = Array.isArray(idx) ? idx : (idx && Array.isArray(idx.tags) ? idx.tags : null);
  if (!tags) {
    console.error([
      `REFUS : ${INDEX_KEY} ne porte pas de liste d'étiquettes reconnaissable.`,
      `  Lu : ${idx && typeof idx === "object" ? `un objet aux clés ${Object.keys(idx).slice(0, 8).join(", ")}` : typeof idx}.`,
    ].join("\n"));
    process.exit(2);
  }

  const gesucht = MONTAGE.map((mo) => {
    const treffer = tags.map(String).filter((t) => t.startsWith(`${mo}-`));
    return { montag: mo, tag: treffer[0] || null, mehrfach: treffer.length > 1 ? treffer : null };
  });
  const ohneTag = gesucht.filter((g) => !g.tag);
  if (ohneTag.length) {
    console.error([
      "REFUS : une étiquette de semaine n'est pas dans l'index.",
      ...ohneTag.map((g) => `  lundi ${g.montag} : aucune étiquette ne commence par « ${g.montag}- »`),
      `  Index lu : ${tags.length} étiquette(s). Rien n'est sauvegardé, parce qu'une`,
      "  sauvegarde partielle suivie d'une suppression perdrait l'autre semaine.",
    ].join("\n"));
    process.exit(2);
  }

  //  ② LES DEUX SEMAINES.
  const wochen = [];
  for (const g of gesucht) {
    const key = `plan:week:${g.tag}`;
    let roh;
    try { roh = await schluesselLesen(weltName, key); }
    catch (e) {
      console.error(`REFUS : ${key} n'a pas pu être lue.\n  ${e && e.message ? e.message : e}`);
      process.exit(2);
    }
    //  LES TROIS ÉTATS, distingués et non aplatis.
    if (!roh) { wochen.push({ tag: g.tag, key, stand: "nicht_in_der_basis", version: null, week: null }); continue; }
    const w = jsonOderNull(roh.value);
    if (!w) { wochen.push({ tag: g.tag, key, stand: "unlesbar", version: roh.version, week: null, roh: String(roh.value).slice(0, 200) }); continue; }
    const blocks = (w && w.blocks) || [];
    wochen.push({
      tag: g.tag, key, version: roh.version,
      stand: blocks.length ? "gelesen" : "gelesen_und_leer",
      week: w,
    });
  }

  const ziel = sicherungZiel(`CLAUSE-377-SAUVEGARDE-${welt}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);   // QCM F8 : hors du dépôt
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, JSON.stringify({
    was: "Clause 377, pas 1 — la sauvegarde des KW 41 et 42 avant toute suppression",
    wann: new Date().toISOString(), welt, indexVersion: index.version,
    wochen,
  }, null, 2), "utf8");

  //  ③ LA RELECTURE. On ne compte PAS ce qu'on vient d'avoir en mémoire : on
  //  compte ce que le FICHIER rend, parce que c'est lui qui servira si tout le
  //  reste tourne mal.
  let zurueck;
  try { zurueck = JSON.parse(readFileSync(ziel, "utf8")); }
  catch (e) {
    console.error(`REFUS : la sauvegarde vient d'être écrite mais ne se relit pas.\n  ${ziel}\n  ${e && e.message ? e.message : e}`);
    process.exit(1);
  }

  const zeilen = [], probleme = [];
  for (const w of zurueck.wochen || []) {
    if (w.stand === "gelesen" || w.stand === "gelesen_und_leer") {
      const z = zaehlen(w.week);
      zeilen.push({ tag: w.tag, stand: w.stand, version: w.version, ...z });
      if (z.fehler) probleme.push(`${w.tag} : ${z.fehler}`);
      if (w.stand === "gelesen_und_leer") probleme.push(`${w.tag} : la clé existe mais la semaine est VIDE (déjà vidée) — rien à supprimer, et rien à réimporter par-dessus`);
      //  UN ZÉRO INVRAISEMBLABLE N'EST PAS UN ZÉRO. Des Kästen sans une seule
      //  personne ET sans un seul matériel sur toute la semaine : ou la semaine
      //  est une coquille, ou on lit la mauvaise forme. Dans les deux cas,
      //  personne ne doit supprimer sur la foi de ce chiffre.
      if (!z.fehler && z.kaesten > 0 && z.personen === 0 && z.material === 0)
        probleme.push(`${w.tag} : ${z.kaesten} Kästen mais AUCUNE personne et AUCUN matériel — chiffre invraisemblable. Soit la semaine est une coquille, soit la forme lue n'est pas la bonne. Rien ne se supprime sur ce compte.`);
    } else {
      zeilen.push({ tag: w.tag, stand: w.stand, version: w.version, kaesten: null });
      probleme.push(`${w.tag} : ${w.stand === "nicht_in_der_basis" ? "la clé n'est PAS dans la base" : "la valeur est illisible"} — ce n'est pas « zéro Kasten », c'est une absence, et elle se comprend avant d'aller plus loin`);
    }
  }

  console.log(JSON.stringify({ welt, sauvegarde: ziel, wochen: zeilen, probleme }, null, 2));
  console.log([
    "",
    "LA SIGNATURE DE CHAQUE SEMAINE, qui décide de la forme de la question à le propriétaire :",
    ...zeilen.map((z) => z.kaesten == null
      ? `  · ${z.tag} : pas de semaine à juger (${z.stand})`
      : `  · ${z.tag} : ${z.kaestenMitIdentifikator} Kasten sur ${z.kaesten} portent un identifiant Mitarbeiter — ${z.vonDerDispoUnberuehrt ? "personne n'a travaillé dans l'écran sur cette semaine" : "quelqu'un a travaillé dans l'écran : à montrer nommément"}`),
    "",
    "Le pas 2 se joue maintenant sur ce fichier :",
    `  node scripts/dispo/gelebtes-nennen.mjs "${ziel}"`,
  ].join("\n"));

  process.exit(probleme.length ? 1 : 0);
}

main().catch((e) => {
  console.error(`REFUS : ${e && e.message ? e.message : e}`);
  process.exit(2);
});
