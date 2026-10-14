// ============================================================
//  LAUF 4 · K7 · PORTER LES RÉSOLUS DE LA TABLE DANS LE DREHBUCH (14.10.2026).
//
//  LA TABLE PROPOSE, LA POSE SIGNE, CE MODULE PORTE. `ANKER-LECTEUR-K7.json`
//  tranche 159 noms de lecteur ; le train 63 l'a signée en rejouant sa preuve
//  (`leser-anker.mjs --pruefen` : 68 résolus, 91 à poser, 0 faute, 0 dérive).
//  Ce module écrit dans le Drehbuch les RÉSOLUS, et EUX SEULS : il ne touche
//  jamais une ligne « ancre à poser », jamais un autre lot que ceux de K7,
//  jamais un champ autre que `lesen[].anker` et son `ankerQuelle`.
//
//  CE QU'IL REFUSE DE PORTER, ET POURQUOI C'EST LE POINT DÉLICAT.
//  Cinq des 68 ne sont pas des ancres mais des PRÉFIXES : l'app construit
//  l'ancre (`data-anker={"antrag." + a.id}`), et le relevé n'en garde que le
//  littéral, qui se termine par « . » ou « - ». Écrire ce préfixe nu dans un
//  geste donnerait `[data-anker="antrag."]`, qui ne trouve RIEN. Et l'écrire en
//  sélecteur de préfixe (`[data-anker^="antrag."]`) trouverait TOUTES les
//  cartes sans distinguer la bonne : c'est le FAUX COUVERT que le registre
//  signé du LAUF 3 a refusé pour les 17 ancres `navg.*` (note_navg), et que
//  j'ai invoqué moi-même contre l'onglet unique dans la passerelle du chat. On
//  ne se contredit pas d'un fichier à l'autre : ces cinq restent dehors, et la
//  règle qui les écarte est MÉCANIQUE (le littéral finit par « . » ou « - »),
//  pas un jugement au cas par cas.
//
//  TROIS SE PORTENT EN SÉLECTEUR CSS, et c'est une première dans ce champ.
//  Le registre du LAUF 3 note une classe « classe .lm-det » : c'est sa prose à
//  lui, pas ce que le joueur consomme. `selektorVon` (la maison,
//  scripts/v10/schirm/proben/_hauswahl.mjs:76) laisse passer un sélecteur tel
//  quel dès que `istSelektor` le reconnaît (`^[.#[]`), et l'idiome est déjà
//  celui des recettes (`ecran/schritte.mjs:207`). On écrit donc `.chat-abt-karte`
//  et `[data-uw-stand]`, la forme que le joueur sait lire, et non la prose du
//  registre.
//
//  `--pruefen` dit ce qui changerait et sort 1 si l'arbre n'est pas déjà porté ;
//  `--tragen` écrit.
//
//  LE FORMAT SE RELIT, IL NE SE SUPPOSE PAS. Les fichiers de jour ne portent PAS
//  tous la même indentation : sur mes deux lots, 19 sont à un espace et 9 à
//  deux. Écrire tout le monde à un espace reformatait neuf fichiers de fond en
//  comble pour y changer trois lignes — un diff illisible, et une revue
//  impossible. On RETROUVE donc l'indentation de chaque fichier en rejouant son
//  propre aller-retour, et si aucune ne le rend au bit près, on REFUSE de
//  l'écrire plutôt que de le reformater en silence.
// ============================================================
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE, DREHBUCH_DIR } from "./geste-schema.mjs";
import { LOTS_K7, dateienFuer } from "./leser-anker.mjs";

/** Un littéral qui finit par « . » ou « - » est un PRÉFIXE, pas une ancre. */
export const istPraefix = (a) => /[.\-]$/.test(String(a || ""));

/** La prose du registre (« classe .x », « attribut [data-y] ») vers le sélecteur
 *  que `selektorVon` laisse passer tel quel. */
export function alsSelektor(anker) {
  const a = String(anker || "").trim();
  const k = /^(?:classe|klasse)\s+(\.[A-Za-z][\w-]*)$/.exec(a);
  if (k) return k[1];
  const t = /^attribut\s+(\[[a-z0-9-]+\])$/.exec(a);
  if (t) return t[1];
  return a;
}

/** Ce que la table signée demande d'écrire : nom -> { anker, quelle }. */
export function zuTragen(tabelle) {
  const karte = new Map(), draussen = [];
  for (const z of tabelle.zeilen || []) {
    if (z.proposition !== "resolu") continue;
    const roh = (z.anker || [])[0];
    if (!roh) { draussen.push({ nom: z.nom, n: z.n, grund: "aucune ancre nommée" }); continue; }
    if (istPraefix(roh)) { draussen.push({ nom: z.nom, n: z.n, anker: roh, grund: "préfixe : l'app construit l'ancre, le littéral n'en est que le début" }); continue; }
    // UN SÉLECTEUR N'EST PAS PORTABLE AUJOURD'HUI, et c'est une MESURE, pas un
    //  avis. `selektorVon` (la maison) laisserait passer `.chat-abt-karte` tel
    //  quel — mais le répétiteur à sec de K9 et le banc ⑩ de `woche3` résolvent
    //  une ancre contre le RELEVÉ LITTÉRAL, pas par `selektorVon`. Essai fait :
    //  porter ces trois-là rend DEUX gestes du 14.12 non verts au répétiteur
    //  (ANKER_FEHLT) alors qu'ils l'étaient. Porter une ancre qui rend un geste
    //  MOINS jouable est le contraire du but. La table a raison — l'app porte
    //  bien ces prises — et le port a tort de les écrire : les deux énoncés ne
    //  parlent pas de la même chose, et aucun des deux ne se dédit.
    if (/^(?:classe|klasse)\s|^attribut\s/.test(roh)) {
      draussen.push({ nom: z.nom, n: z.n, anker: roh, grund: "prise réelle mais non portable : le répétiteur à sec et le banc ⑩ résolvent au relevé littéral, pas par selektorVon — mesuré, deux gestes du 14.12 deviennent ANKER_FEHLT" });
      continue;
    }
    const p = (z.preuveVerifiee || []).find((x) => x.anker === roh) || null;
    if (!p || !p.quelle) { draussen.push({ nom: z.nom, n: z.n, anker: roh, grund: "preuve non rejouée" }); continue; }
    karte.set(z.nom, { anker: alsSelektor(roh), quelle: p.rendu ? `${p.quelle} (rendu ${p.rendu})` : p.quelle });
  }
  return { karte, draussen };
}

/** Porte (ou mesure) les résolus. Rend le compte, sans jamais toucher un autre lot. */
export function tragen(karte, { schreiben = false, lots = LOTS_K7, dir = DREHBUCH_DIR } = {}) {
  let citations = 0, dateien = 0;
  const parNom = new Map(), verweigert = [];
  for (const datei of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const m = datei.match(/^(\d{4}-\d{2}-\d{2})\.([a-z0-9]+)\.json$/);
    if (!m || !lots.includes(m[2])) continue;
    const pfad = join(dir, datei);
    const roh = readFileSync(pfad, "utf8");
    const j = JSON.parse(roh);
    let einzug = null;
    for (const k of [1, 2, 3, 4]) if (`${JSON.stringify(j, null, k)}\n` === roh) { einzug = k; break; }
    let n = 0;
    for (const g of j.gesten || []) {
      for (const l of Array.isArray(g.lesen) ? g.lesen : []) {
        if (!l || typeof l.anker !== "string") continue;
        const z = karte.get(l.anker);
        if (!z) continue;
        // IDEMPOTENT, ET C'EST LE PIÈGE DES TABLES GELÉES. Cinq des résolus se
        // résolvent vers EUX-MÊMES (`chefin-digest` -> « chefin-digest », posé
        // par `D4_ANKER`) : le nom ne change pas, seule la preuve s'ajoute. Si
        // on compte « à porter » tout ce qui porte un nom connu, ces cinq-là ne
        // sont jamais faits et `--pruefen` ne retombe jamais à zéro. Ce qui
        // reste à faire est donc : l'ancre diffère, OU la preuve manque.
        if (l.anker === z.anker && l.ankerQuelle === z.quelle) continue;
        parNom.set(l.anker, (parNom.get(l.anker) || 0) + 1);
        l.anker = z.anker;
        l.ankerQuelle = z.quelle;
        n++;
      }
    }
    if (!n) continue;
    if (einzug === null) { verweigert.push(`${datei} : aucune indentation ne le rend au bit près — non écrit, pour ne pas le reformater`); continue; }
    citations += n; dateien++;
    if (schreiben) writeFileSync(pfad, `${JSON.stringify(j, null, einzug)}\n`);
  }
  return { citations, dateien, parNom, verweigert };
}

if (process.argv[1] && process.argv[1].endsWith("leser-anker-tragen.mjs")) {
  const tab = JSON.parse(readFileSync(dateienFuer(LOTS_K7).tabelle, "utf8"));
  const { karte, draussen } = zuTragen(tab);
  const schreiben = process.argv.includes("--tragen");
  const r = tragen(karte, { schreiben });
  console.log(`LAUF 4 · porter les résolus : ${karte.size} nom(s) portable(s), ${draussen.length} laissé(s) dehors ; ${r.citations} citation(s) ${schreiben ? "portée(s)" : "à porter"} sur ${r.dateien} fichier(s).`);
  for (const d of draussen) console.log(`  DEHORS ${d.nom} (${d.n} citations) — ${d.grund}${d.anker ? ` : « ${d.anker} »` : ""}`);
  for (const v of r.verweigert) console.error(`  REFUSÉ ${v}`);
  if (r.verweigert.length) process.exit(1);
  if (schreiben) process.exit(0);
  // `--pruefen` : 0 quand l'arbre porte déjà tout ce que la table demande.
  process.exit(r.citations ? 1 : 0);
}
