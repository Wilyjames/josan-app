// Outil du couloir A11Y-TUTO — preuve par navigateur que la feuille P87 est inerte sous AUS.
//
// A QUOI CA SERT
//   Une feuille CSS nouvelle est censee ne rien changer tant que son interrupteur est AUS.
//   Un banc jsdom ne peut pas le prouver : jsdom n'a pas de moteur de mise en page.
//   Cet outil mesure le rendu REEL (chromium) sur plusieurs largeurs, trois fois :
//     1. le gabarit du gel seul                        -> la reference
//     2. le gabarit du gel + la feuille, sans attribut -> doit etre IDENTIQUE a 1 (AUS)
//     3. le gabarit du gel + la feuille, avec attribut -> l'effet attendu de EIN
//   Le point 3 est la contre-epreuve : sans elle, une feuille VIDE passerait le point 2.
//
//   ATTENTION, LE PIEGE QUI A FAIT TOMBER LA PREMIERE VERSION DE CET OUTIL :
//   la feuille P87 n'agit QUE par variables CSS (--fs-*, --side-w*, --gross-faktor,
//   --tabellen-faktor) et SEULEMENT a partir de 1600 px. Mesurer six proprietes
//   standard sur quatre largeurs dont aucune >= 1600 px donnait "AUS identique"
//   sur toute la ligne — une preuve vide. Il faut donc lire les VARIABLES, et
//   distinguer les largeurs ou EIN doit agir de celles ou il doit se taire.
//   C'est aussi la promesse ecrite de la feuille : "Unter 1600px bleibt alles
//   Pixel fuer Pixel wie bisher" — l'outil la verifie dans les deux sens.
//
//   DEUXIEME PIEGE, trouve en construisant l'outil : sous 1600 px, EIN change bien
//   deux choses, --gross-faktor et --tabellen-faktor, de "" a "1". Ce n'est PAS une
//   rupture de la promesse : ce sont les variables internes de la feuille, posees a
//   la valeur neutre, et aucune propriete de rendu ni aucune --fs-*/--side-w/--t-*
//   ne bouge. D'ou deux familles de mesures :
//     - RENDU      : ce qui se voit. EIN doit s'en abstenir sous 1600 px.
//     - PLOMBERIE  : les variables internes. Exclues de cette comparaison, mais
//                    PAS ignorees : l'outil exige qu'elles valent la valeur neutre
//                    sous 1600 px. Exclure sans verifier serait se mentir.
//                    Le controle ne porte que sur les variables que la feuille
//                    DEFINIT vraiment au-dessus du seuil : une feuille sans
//                    plomberie n'est pas fautive, elle est juste sans plomberie.
//   Les deux familles entrent dans la comparaison AUS : sans l'attribut, la feuille
//   ne doit rien poser du tout, plomberie comprise.
//
// USAGE
//   node travail/M4/outils-A11Y-TUTO/preuve-aus-egal-gel.mjs \
//        --depot /home/user/josan-app --gel <sha-du-gel> \
//        [--candidat <branche-ou-sha>] [--brouillon <dossier>]
//        [--feuille <chemin|absolu>] [--exporte <nom>] [--attribut <attribut>]
//   Se lance depuis n'importe ou ; playwright et chromium viennent du depot indique.
//   --candidat : la ref qui PORTE la feuille (p.ex. m4/t41-a11y-p87-schalter-1114).
//                Sans elle, la feuille est lue dans l'arbre de travail — ce qui echoue
//                si l'arbre est sur un autre couloir que celui du lot.
//
// POUR UNE AUTRE FEUILLE QUE P87
//   --feuille src/styles/ma-feuille.js --exporte CSS_MA_FEUILLE --attribut 'data-xxx=""'
//   Si elle agit sur d'autres selecteurs, les ajouter a SELECTEURS et au gabarit MAQUETTE,
//   et revoir le seuil des TAILLES (attendEffet) : il est propre a chaque feuille.

import { execSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const arg = (nom, defaut) => {
  const i = process.argv.indexOf(nom);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : defaut;
};
const DEPOT = resolve(arg("--depot", process.cwd()));
const GEL = arg("--gel", null);
const CANDIDAT = arg("--candidat", null);
const BROUILLON = arg("--brouillon", null) || mkdtempSync(join(tmpdir(), "preuve-aus-"));

const FEUILLE = {
  chemin: arg("--feuille", "src/styles/responsive-gesamt.js"),
  exporte: arg("--exporte", "CSS_RESPONSIVE_GESAMT"),
};
const ATTRIBUT = arg("--attribut", 'data-r311=""');
const GABARIT = "src/styles.js";
const SELECTEURS = [".k-tag", ".table-scroll", "body", "html"];
// les proprietes standard, PUIS les variables par lesquelles la feuille agit vraiment
const PROPRIETES = ["font-size", "line-height", "overflow-x", "min-height", "padding", "margin"];
const VAR_RENDU = ["--fs-xxs", "--fs-md", "--fs-2xl", "--side-w", "--side-w-eng", "--t-text", "--t-titel"];
const VAR_PLOMBERIE = ["--gross-faktor", "--tabellen-faktor"];
const PLOMBERIE_NEUTRE = "1";   // la valeur que la plomberie doit prendre sous le seuil
// attendEffet : vrai la ou la feuille annonce qu'elle agit (>= 1600 px),
//               faux la ou elle promet de ne RIEN changer.
const TAILLES = [
  { w: 2560, h: 1440, attendEffet: true },
  { w: 1920, h: 1080, attendEffet: true },
  { w: 1600, h: 900,  attendEffet: true },
  { w: 1440, h: 900,  attendEffet: false },
  { w: 1024, h: 768,  attendEffet: false },
  { w: 390,  h: 844,  attendEffet: false },
  { w: 320,  h: 568,  attendEffet: false },
];

if (!GEL) { console.error("Il manque --gel <sha> : le gabarit de reference se lit dans le gel, pas dans l'arbre de travail."); process.exit(2); }

// playwright se resout depuis le depot, pas depuis le dossier courant
const { chromium } = await import(join(DEPOT, "node_modules/playwright/index.mjs"));

// Le gabarit tel qu'il est DANS LE GEL : c'est lui la reference, pas la tete d'aujourd'hui.
// On ne peut pas extraire le seul fichier : styles.js importe ses voisins par chemin relatif
// (styles/tokens.js ...). Il faut donc l'arbre entier du gel -> un arbre de travail detache,
// en lecture seule, retire a la fin meme en cas d'echec.
const ARBRE = join(BROUILLON, "arbre-du-gel");
execSync(`git -C ${JSON.stringify(DEPOT)} worktree add --detach ${JSON.stringify(ARBRE)} ${JSON.stringify(GEL)}`,
  { shell: "/bin/bash", stdio: "pipe" });
const retirerArbre = () => {
  try { execSync(`git -C ${JSON.stringify(DEPOT)} worktree remove --force ${JSON.stringify(ARBRE)}`, { shell: "/bin/bash", stdio: "pipe" }); } catch {}
};
process.on("exit", retirerArbre);
const gabaritGel = join(ARBRE, GABARIT);

// styles.js exporte le gabarit en clair : on prend la plus longue chaine exportee
const plusLongueChaine = async (p) => {
  const m = await import("file://" + p);
  let best = "";
  for (const v of Object.values(m)) if (typeof v === "string" && v.length > best.length) best = v;
  if (!best) throw new Error(`aucune chaine exportee par ${p} — le gabarit a change de forme, l'outil est a revoir`);
  return best;
};

const gel = await plusLongueChaine(gabaritGel);

// La feuille se lit sur la ref qui la porte. L'arbre de travail est souvent sur une
// autre branche : sans --candidat, l'import tombe en ERR_MODULE_NOT_FOUND et c'est normal.
let racineFeuille = DEPOT;
if (CANDIDAT) {
  const ARBRE2 = join(BROUILLON, "arbre-du-candidat");
  execSync(`git -C ${JSON.stringify(DEPOT)} worktree add --detach ${JSON.stringify(ARBRE2)} ${JSON.stringify(CANDIDAT)}`,
    { shell: "/bin/bash", stdio: "pipe" });
  process.on("exit", () => {
    try { execSync(`git -C ${JSON.stringify(DEPOT)} worktree remove --force ${JSON.stringify(ARBRE2)}`, { shell: "/bin/bash", stdio: "pipe" }); } catch {}
  });
  racineFeuille = ARBRE2;
}
// resolve, pas join : un --feuille absolu doit pouvoir pointer hors du depot
const mod = await import("file://" + resolve(racineFeuille, FEUILLE.chemin));
const feuille = mod[FEUILLE.exporte];
if (typeof feuille !== "string" || feuille.length === 0) throw new Error(`${FEUILLE.chemin} n'exporte pas ${FEUILLE.exporte} comme chaine non vide (bonne ref dans --candidat ?)`);
const avec = gel + "\n" + feuille;

const MAQUETTE = (css, attr) =>
  `<!doctype html><html ${attr}><head><meta name=viewport content="width=device-width">` +
  `<style>${css}</style></head><body><div class="shell"><div class="main">` +
  `<div class="k-tag">09.11</div><div class="table-scroll"><table><tr><td>x</td></tr></table></div>` +
  `</div></div></body></html>`;

const b = await chromium.launch();
const mesure = async (css, attr, w, h) => {
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.setContent(MAQUETTE(css, attr));
  const r = await pg.evaluate(([sels, props, varRendu, varPlomb]) => {
    const rendu = {}, plomberie = {};
    for (const s of sels) {
      const e = document.querySelector(s); if (!e) continue;
      const c = getComputedStyle(e);
      rendu[s] = props.map((p) => `${p}=${c.getPropertyValue(p)}`)
        .concat(varRendu.map((v) => `${v}=${c.getPropertyValue(v).trim()}`)).join("|");
      plomberie[s] = varPlomb.map((v) => `${v}=${c.getPropertyValue(v).trim()}`).join("|");
    }
    return { rendu, plomberie };
  }, [SELECTEURS, PROPRIETES, VAR_RENDU, VAR_PLOMBERIE]);
  await pg.close();
  return r;
};

const tout = (m) => JSON.stringify(m.rendu) + "##" + JSON.stringify(m.plomberie);

// Quelle plomberie cette feuille pose-t-elle REELLEMENT ? On regarde sous EIN a la
// plus grande largeur ou elle est censee agir. Ce qu'elle n'y definit pas, on ne
// l'exigera pas ailleurs : sinon l'outil rougit pour une feuille d'un autre lot.
const PLOMBERIE_REELLE = new Set();
{
  const grande = TAILLES.filter((t) => t.attendEffet).sort((x, y) => y.w - x.w)[0] || TAILLES[0];
  const vue = await mesure(avec, ATTRIBUT, grande.w, grande.h);
  for (const v of Object.values(vue.plomberie))
    for (const bout of v.split("|")) {
      if (!bout.includes("=")) continue;
      const nom = bout.slice(0, bout.indexOf("="));
      const val = bout.slice(bout.indexOf("=") + 1);
      if (val !== "") PLOMBERIE_REELLE.add(nom);
    }
}

let fautesAus = 0, effetsManquants = 0, effetsIndus = 0, plomberieFolle = 0;
const lignes = [];
for (const { w, h, attendEffet } of TAILLES) {
  const a = await mesure(gel, "", w, h);              // le gel seul
  const c = await mesure(avec, "", w, h);             // gel + feuille, AUS
  const d = await mesure(avec, ATTRIBUT, w, h);       // gel + feuille, EIN

  // AUS : rien du tout, plomberie comprise.
  const memeAus = tout(a) === tout(c);
  if (!memeAus) fautesAus++;

  // EIN : seul le RENDU compte pour la promesse des largeurs.
  const bougeRendu = JSON.stringify(c.rendu) !== JSON.stringify(d.rendu);
  if (attendEffet && !bougeRendu) effetsManquants++;
  if (!attendEffet && bougeRendu) effetsIndus++;

  // La plomberie n'est pas ignoree : sous le seuil, celle que la feuille definit
  // vraiment (vue au-dessus du seuil) doit valoir le neutre.
  let plombOk = true, plombVue = 0;
  if (!attendEffet) {
    for (const [sel, v] of Object.entries(d.plomberie)) {
      for (const bout of v.split("|")) {
        if (!bout.includes("=")) continue;
        const [nom, val] = [bout.slice(0, bout.indexOf("=")), bout.slice(bout.indexOf("=") + 1)];
        if (!PLOMBERIE_REELLE.has(nom)) continue;   // la feuille ne la pose pas : rien a exiger
        plombVue++;
        if (val !== PLOMBERIE_NEUTRE) plombOk = false;
      }
    }
    if (!plombOk) plomberieFolle++;
  }

  const verdictEin = attendEffet
    ? (bougeRendu ? "oui (attendu)" : "NON — attendu a cette largeur")
    : (bougeRendu ? "OUI — INDU, la feuille promet de se taire ici" : "non (attendu)");
  const noteP = attendEffet ? "" : (plombVue === 0 ? " · plomberie : aucune a verifier"
                                                    : ` · plomberie au neutre : ${plombOk ? "oui" : "NON"}`);
  const l = `${String(w).padStart(4)}x${h} · AUS identique au gel : ${memeAus ? "oui" : "NON"} · EIN change le rendu : ${verdictEin}${noteP}`;
  lignes.push(l);
  console.log(l);
}
await b.close();

writeFileSync(join(BROUILLON, "preuve.txt"), lignes.join("\n") + "\n");
let sorti = 0;
if (fautesAus > 0) { console.error(`ECHEC : sous AUS le rendu s'ecarte du gel sur ${fautesAus} taille(s) — la feuille n'est pas inerte.`); sorti = 1; }
if (effetsManquants > 0) { console.error(`ECHEC de la contre-epreuve : EIN ne change rien sur ${effetsManquants} largeur(s) ou il devrait agir — la preuve AUS ne vaudrait rien.`); sorti = 1; }
if (effetsIndus > 0) { console.error(`ECHEC : EIN change le RENDU sur ${effetsIndus} largeur(s) ou la feuille promet de ne rien changer.`); sorti = 1; }
if (plomberieFolle > 0) { console.error(`ECHEC : sous le seuil, la plomberie de la feuille ne vaut pas ${PLOMBERIE_NEUTRE} sur ${plomberieFolle} largeur(s).`); sorti = 1; }
if (sorti) process.exit(1);
const n = TAILLES.length, nEffet = TAILLES.filter((t) => t.attendEffet).length;
console.log(`PREUVE sur ${n} largeurs : sous AUS, rien ne bouge (plomberie comprise) ; sous EIN, le rendu change sur les ${nEffet} largeurs >= 1600 px, sur aucune autre, et la plomberie y reste au neutre. Detail : ${join(BROUILLON, "preuve.txt")}`);
