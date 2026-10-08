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

  // ------------------------------------------------------------
  //  UNE FAMILLE D'ANCRES S'ÉCRIT UNE FOIS ET VAUT POUR TOUS SES MEMBRES
  //  (08.10.2026, passe ANCRES 3).
  //
  //  CE QUI MANQUAIT. Le menu de l'app porte UNE ancre PAR ENTRÉE :
  //  `data-anker={"menue-eintrag-"+id}` (src/legacy/App.jsx:5262), et la barre
  //  du Mitarbeiter UNE ancre PAR ONGLET (`"ma-tab-"+id`, App.jsx:19327). Ces
  //  ancres existent sur la page, une par vue et une par onglet — mais le
  //  balayage du code ne lit que des LITTÉRAUX, et le littéral écrit ici est
  //  `menue-eintrag-`, qui n'est pas une ancre. Résultat mesuré : les dix-sept
  //  `navg.*` et les neuf `ma-tab.*` du plan de couverture tombaient en
  //  propositions, et une passe précédente a conclu que l'app devait POSER ces
  //  ancres. Elle les pose déjà. C'est l'instrument qui ne les voyait pas.
  //  La règle de la maison : [[lire-la-forme-chez-son-producteur]].
  //
  //  CE QUE L'ON AJOUTE, ET RIEN DE PLUS. Un GABARIT est la partie FIXE d'une
  //  ancre dynamique. On n'en retient que deux formes, et chacune a son motif :
  //    ① le PRÉFIXE — `data-anker={"menue-eintrag-" + x}` : le préfixe nomme
  //       une famille que l'app écrit EXHAUSTIVEMENT (une entrée par vue) ;
  //       une ancre qui le porte avec un reste non vide existe donc bien.
  //    ② le SUFFIXE avec une BASE CONNUE — `data-anker={`${anker}-refus`}`
  //       (NamensWahl.jsx:274) : on ne confirme `k2-gemeldet-refus` que si
  //       `k2-gemeldet` est elle-même une ancre connue des trois sources.
  //       Sans cette condition, le gabarit confirmerait TOUT nom finissant
  //       par `-refus`, et un garde-fou trop large ne garde rien (c'est la
  //       leçon du 08.10 au matin sur ce même fichier, § plus haut).
  //
  //  CE QUE CELA COÛTE, ET IL FAUT LE DIRE. Pour une ancre à gabarit, le sens
  //  « sûr » du garde-fou s'affaiblit : `menue-eintrag-nimportequoi` passerait
  //  pour connue. Le gabarit ne dit donc plus « cette ancre existe », il dit
  //  « cette FAMILLE existe et l'app en écrit un membre par objet ». La
  //  vérification que l'objet existe appartient à la table qui écrit l'ancre
  //  (drehbuch-abdeckung.mjs la tire de l'inventaire de l'app) et à la recette,
  //  à l'écran. Le compte des gabarits s'imprime, pour que ce prix se lise.
  // ------------------------------------------------------------
  const praefixe = new Set();
  const suffixe = new Set();
  for (const f of fichiersJs(join(repo, "src"))) {
    const txt = readFileSync(f, "utf8");
    // `data-anker={"prefix-" + x}` et `data-anker={`prefix-${x}`}`
    for (const m of txt.matchAll(/data-(?:anker|testid)\s*=\s*\{\s*[`"']([a-z][a-z0-9]*(?:[.\-_][a-z0-9]+)*[.\-_])(?:["']\s*\+|\$\{)/g)) {
      // DEUX SÉPARATEURS AU MOINS. Avec un seul, le gabarit `dokument-` (une
      // seule famille du module des fichiers) confirmerait tout nom commençant
      // par « dokument- » : une famille trop large n'en est plus une.
      if (m[1].length >= 5 && (m[1].match(/[.\-_]/g) || []).length >= 2) praefixe.add(m[1]);
    }
    // `data-anker={`${base}-suffix`}`
    for (const m of txt.matchAll(/data-(?:anker|testid)\s*=\s*\{\s*`\$\{[^}]+\}([.\-_][a-z0-9]+(?:[.\-_][a-z0-9]+)*)`\s*\}/g)) {
      if (m[1].length >= 4) suffixe.add(m[1]);
    }
  }
  const gabarit = { praefixe: [...praefixe].sort(), suffixe: [...suffixe].sort() };
  quellen.gabarit = gabarit.praefixe.length + gabarit.suffixe.length;
  return { set, quellen, gabarit };
}

/**
 * Une ancre est-elle connue de l'app — soit nommément, soit par la FAMILLE
 * que l'app écrit (voir le § des gabarits ci-dessus) ?
 * @param {string} a       l'ancre attendue par un geste
 * @param {Set}    set     les ancres nommément connues
 * @param {object} gabarit { praefixe, suffixe } — absent, aucune famille ne joue
 */
export function ankerBekannt(a, set, gabarit) {
  if (set.has(a)) return true;
  if (!gabarit) return false;
  for (const p of gabarit.praefixe) {
    if (a.length > p.length && a.startsWith(p)) return true;
  }
  for (const s of gabarit.suffixe) {
    if (!a.endsWith(s)) continue;
    const basis = a.slice(0, -s.length);
    if (basis && set.has(basis)) return true;
  }
  return false;
}

/**
 * Sépare, pour chaque geste, les ancres confirmées des ancres proposées.
 * Modifie les gestes en place (c'est le même objet que le Drehbuch écrit) et
 * rend le compte, pour que le générateur l'imprime.
 */
export function ankerPruefen(tage, ankerSet, gabarit = null) {
  let bestaetigt = 0;
  const vorschlaege = new Map();   // ancre proposée → les gestes qui la portent
  for (const t of Object.values(tage)) {
    for (const g of t.gesten) {
      if (!g.anker || !g.anker.length) continue;
      const ok = [], vor = [];
      for (const a of g.anker) (ankerBekannt(a, ankerSet, gabarit) ? ok : vor).push(a);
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
