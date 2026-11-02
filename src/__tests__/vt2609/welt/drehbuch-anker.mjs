// ============================================================
//  VT2609 · UNE ANCRE SE VÉRIFIE CHEZ CELUI QUI L'ÉCRIT (08.10.2026)
//
//  POURQUOI CE FICHIER EXISTE. Les maillons des quatorze chaînes portent
//  chacun l'ancre attendue à l'écran (mission du Drehbuch v3, point 4). Une
//  ancre ÉCRITE À LA MAIN est une promesse : si elle n'existe pas dans l'app,
//  la recette la cherchera et ne la trouvera jamais, et le rouge accusera
//  l'application d'un défaut qui est dans le Drehbuch. Mesuré le 08.10 sur la
//  première écriture des chaînes : sur 130 ancres, 5 seulement figuraient au
//  registre de couverture — les 125 autres étaient soit de VRAIES ancres de
//  l'app d'un autre registre (`wochenplan.zeile`, `kasten.tag-duplizieren`,
//  `dossier.tor`, `josan-band`), soit des noms que j'avais formés moi-même
//  (`monatsabschluss.lohn`, `statistik.kosten`, `qm-uebersicht`).
//  La règle de la maison : [[couverture-par-ancre-pas-par-mot]] et
//  [[un-mot-se-verifie-chez-celui-qui-le-lit]].
//
//  CE QUE CE FICHIER FAIT. Il construit l'ensemble des ancres que l'app écrit
//  VRAIMENT, en TROIS sources indépendantes, puis il sépare, pour chaque
//  geste, les ancres CONFIRMÉES des ancres seulement PROPOSÉES :
//    1. `src/diagnose/seiten-abdeckung.json`     — la colonne `anker` ;
//    2. `src/diagnose/schirme-nach-abbildung.json` — les `tueren[].anker` et
//       les ancres des recettes du registre P5 ;
//    3. le CODE lui-même — tous les littéraux de `src/**/*.{js,jsx}` qui ont
//       la forme d'une ancre. C'est la source la plus forte, parce qu'elle est
//       celle que la page porte ; les deux registres sont des photos.
//
//  CE QUE « CONFIRMÉE » VEUT DIRE EXACTEMENT, ET CE QU'IL NE VEUT PAS DIRE.
//  La troisième source est PERMISSIVE : elle dit que la chaîne de caractères
//  EXISTE dans le code de l'application, pas qu'elle y est posée comme ancre.
//  Une ancre confirmée n'est donc pas une ancre prouvée à l'écran — seule la
//  recette, à l'écran, la prouve. L'inverse, en revanche, est sûr : une ancre
//  que ces trois sources ne connaissent pas n'existe nulle part, et la
//  chercher serait perdre un verdict. C'est ce sens-là, et pas l'autre, qui
//  rend ce garde-fou utile.
//
//  CE QU'IL NE FAIT PAS. Il ne corrige pas une ancre et n'en invente aucune :
//  une ancre qu'aucune des trois sources ne connaît reste écrite, mais sous le
//  champ `ankerVorschlag` et jamais sous `anker`. Une recette ne cherchera donc
//  jamais une ancre qui n'existe pas, et la liste des propositions est le
//  travail qui reste (la fenêtre des recettes nomme l'ancre réelle, ou l'app
//  la pose). Un manque nommé vaut mieux qu'un vert menteur.
// ============================================================
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

/** La forme d'une ancre de la maison : des minuscules, des chiffres, des
 *  points, des tirets et des tirets bas, et au moins un séparateur — pour ne
 *  pas ramasser tous les mots du code. */
const FORME = /^[a-z][a-z0-9]*(?:[.\-_][a-z0-9]+)+$/;

//  L'ARBRE DES BANCS N'EST PAS L'APP, ET IL SE CONFIRMAIT LUI-MÊME.
//  Première mesure du 08.10 : six de mes propres inventions (`monatsabschluss.lohn`,
//  `statistik.kosten`, `zeiterfassung.tabelle`, `nav-lupe`, `qm-uebersicht`,
//  `lohn-monat`) sortaient CONFIRMÉES. La cause : `src/__tests__` est sous
//  `src`, et les fichiers de ce Drehbuch-ci y vivent — le balayage lisait mes
//  propres littéraux et les déclarait « connus de l'app ». Un instrument qui se
//  relit lui-même ne prouve rien ([[une-marque-se-choisit-la-ou-elle-manque]]).
//  On ne balaye donc que l'APPLICATION : ni les bancs, ni les instruments.
const IGNORIERT = new Set(["node_modules", "__tests__", "__mocks__", "diagnose"]);

function fichiersJs(racine, out = []) {
  for (const nom of readdirSync(racine)) {
    const chemin = join(racine, nom);
    const st = statSync(chemin);
    if (st.isDirectory()) { if (!IGNORIERT.has(nom)) fichiersJs(chemin, out); continue; }
    if (/\.(js|jsx|mjs)$/.test(nom) && !/\.test\.(js|jsx|mjs)$/.test(nom)) out.push(chemin);
  }
  return out;
}

/** L'ensemble des ancres que l'app écrit vraiment, en trois sources. */
export function ankerWelt(repo) {
  const set = new Set();
  const quellen = { abdeckung: 0, p5: 0, code: 0 };

  const abd = join(repo, "src", "diagnose", "seiten-abdeckung.json");
  if (existsSync(abd)) {
    for (const z of JSON.parse(readFileSync(abd, "utf8")).zeilen || []) {
      if (z.anker) { set.add(z.anker); quellen.abdeckung += 1; }
    }
  }

  const p5 = join(repo, "src", "diagnose", "schirme-nach-abbildung.json");
  if (existsSync(p5)) {
    const j = JSON.parse(readFileSync(p5, "utf8"));
    // ON NE RAMASSE QUE CE QUI EST SOUS UNE CLEF `anker`, et rien d'autre.
    // Une première écriture descendait dans TOUTES les valeurs du registre :
    // elle avalait les identifiants d'écran (`nav-lupe`, `qm-uebersicht`), les
    // morceaux de titres et les chemins de fichiers, et déclarait « connues »
    // des ancres que l'app n'écrit nulle part. 12 719 « ancres » au lieu de
    // quelques milliers, et six de mes propres inventions confirmées à tort
    // (`monatsabschluss.lohn`, `statistik.kosten`, `zeiterfassung.tabelle`…).
    // Un garde-fou trop large ne garde rien.
    const ankerHolen = (x) => {
      if (!x) return;
      if (Array.isArray(x)) { for (const y of x) ankerHolen(y); return; }
      if (typeof x !== "object") return;
      for (const [k, v] of Object.entries(x)) {
        if (k === "anker" || k === "ankern") {
          for (const a of Array.isArray(v) ? v : [v]) {
            if (typeof a === "string" && FORME.test(a)) { set.add(a); quellen.p5 += 1; }
          }
          continue;
        }
        ankerHolen(v);
      }
    };
    ankerHolen(j.schirme);
    for (const a of Array.isArray(j.gemeinsameWirtAnker) ? j.gemeinsameWirtAnker : []) {
      if (typeof a === "string" && FORME.test(a)) { set.add(a); quellen.p5 += 1; }
    }
  }

  for (const f of fichiersJs(join(repo, "src"))) {
    const txt = readFileSync(f, "utf8");
    for (const m of txt.matchAll(/["'`]([a-z][a-z0-9]*(?:[.\-_][a-z0-9]+)+)["'`]/g)) {
      if (FORME.test(m[1])) { set.add(m[1]); quellen.code += 1; }
    }
  }
  return { set, quellen };
}

/**
 * Sépare, pour chaque geste, les ancres confirmées des ancres proposées.
 * Modifie les gestes en place (c'est le même objet que le Drehbuch écrit) et
 * rend le compte, pour que le générateur l'imprime.
 */
export function ankerPruefen(tage, ankerSet) {
  let bestaetigt = 0;
  const vorschlaege = new Map();   // ancre proposée → les gestes qui la portent
  for (const t of Object.values(tage)) {
    for (const g of t.gesten) {
      if (!g.anker || !g.anker.length) continue;
      const ok = [], vor = [];
      for (const a of g.anker) (ankerSet.has(a) ? ok : vor).push(a);
      bestaetigt += ok.length;
      if (ok.length) g.anker = ok; else delete g.anker;
      if (vor.length) {
        g.ankerVorschlag = vor;
        for (const a of vor) {
          if (!vorschlaege.has(a)) vorschlaege.set(a, []);
          vorschlaege.get(a).push(`${t.datum}|${g.profil}${g.kette ? `|${g.kette} ${g.maillon}` : ""}`);
        }
      }
    }
  }
  return { bestaetigt, vorschlaege };
}
