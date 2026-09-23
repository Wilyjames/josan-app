// ============================================================
//  LE LAUF DU BLOC BE : jouer les 469 fonctions des 191 pages, une par une.
//
//  POURQUOI CE LANCEUR EXISTE (ordre de Wilfrid, 14.09.2026 : « SEITEN-
//  ABDECKUNG · 191 SEITEN doit etre tout vert et joue »). Le registre des
//  191 pages se colorait avec les gestes du Drehbuch des quatorze jours.
//  Ce Drehbuch raconte une entreprise qui tourne ; il ne visite pas les 469
//  fonctions du document d Abbildung. D ou 301 lignes grises, dont une part
//  n etait pas une absence de jeu mais une absence de MOT commun entre le
//  titre de la fonction et le texte du geste.
//
//  Le lauf BE ne raconte rien. Il prend la liste de travail (BE-PLAN.json,
//  dressee par be-plan.mjs a partir du document lui-meme), la donne a une
//  recette par profil, et chaque geste rendu NOMME la fonction qu il vient
//  de jouer et de relire a l ecran (gesteErgebnis, sixieme argument). La
//  couverture se fait alors par identite : un vert porte le nom de la
//  recette qui l a joue, jamais un mot partage par hasard.
//
//  CE QU IL NE FAIT PAS. Il ne juge pas : la recette seule decide PASS,
//  FAIL ou BLOCKED, et seulement sur ce que l ecran RELIT. Il n ecrit rien
//  dans la base : le staging se joue a l ecran comme le reste de la
//  campagne (REZEPTE §4.1 et §4.2 — jamais la production, jamais de SQL).
//
//  USAGE
//    node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark --liste
//    node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark
//    node scripts/v10/kampagne/be-lauf.mjs --profil mitarbeiter --spieler m01 --anker mitarbeiter-psa,mitarbeiter-chat
// ============================================================
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { rezeptSpielen } from "./spielen.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const PLAN = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json");
const REGISTRE = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE");

/** Le profil du DOCUMENT n est pas toujours un compte : « mitarbeiter »
 *  designe quinze hommes. Le joueur par defaut de chaque profil, donc le
 *  profil Chrome sous lequel le lanceur ouvre la maison. */
export const SPIELER_VON_PROFIL = {
  mitarbeiter: "m01", einsatzleiter: "einsatzleiter", gf: "chefin", teamleiter: "teamleiter",
  lohn: "lohn", verwaltung: "verwaltung", material: "material", fuhrpark: "fuhrpark",
  kraftstoff: "kraftstoff", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
  statistiker: "statistiker", lnb: "lnb", projektmanager: "projektmanager", master: "master",
};

const arg = (nom, defaut = null) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : defaut;
};
const drapeau = (nom) => process.argv.includes(`--${nom}`);

/** Les fonctions du plan qui reviennent a ce profil, dans l ordre des pages. */
export function planLesen({ profil, anker = null }) {
  const plan = JSON.parse(readFileSync(PLAN, "utf8"));
  let zeilen = plan.zeilen.filter((z) => z.profil === profil);
  if (anker) {
    const gewollt = new Set(String(anker).split(",").map((s) => s.trim()).filter(Boolean));
    zeilen = zeilen.filter((z) => gewollt.has(z.anker));
  }
  return zeilen.sort((a, b) => (a.pdf || 0) - (b.pdf || 0));
}

/** Le dernier verdict deja inscrit pour chaque ancre de ce profil.
 *
 *  POURQUOI. Un lauf de quarante fonctions ne se rejoue pas en entier pour
 *  trois rouges : on rejoue les trois. Et le rejeu doit lire le DERNIER
 *  verdict, jamais le premier, sinon un defaut repare le matin resterait
 *  rouge le soir. Le registre est en append : c est l horloge de la ligne
 *  qui tranche, comme au registre de la campagne. */
export function schonGespielt(profil) {
  const datei = join(REGISTRE, `BEWEIS-BE-${profil}.jsonl`);
  const nach = new Map();
  if (!existsSync(datei)) return nach;
  for (const l of readFileSync(datei, "utf8").split("\n")) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    const anker = (o.ref && o.ref.anker) || (o.be || [])[0];
    if (!anker) continue;
    const alt = nach.get(anker);
    if (alt && String(alt.zeit || "") > String(o.zeit || "")) continue;
    nach.set(anker, o);
  }
  return nach;
}

/** Un geste du lauf BE : son identite EST l ancre de la fonction. */
export function gesteVon(z, tag, profil) {
  return {
    id: `BE|${profil}|${z.anker}`,
    tag,
    profil,
    familie: "be",
    text: z.titel,
    ref: { anker: z.anker, seite: z.pdf },
    be: [z.anker],
    params: { anker: z.anker, seite: z.pdf, art: z.art, komponenten: z.komponenten, tore: z.tore },
  };
}

if (process.argv[1] && /be-lauf\.mjs$/.test(process.argv[1])) {
  const PROFIL = arg("profil");
  if (!PROFIL) { console.error("il manque --profil <nom du document> (mitarbeiter, fuhrpark, master…)"); process.exit(2); }
  const SPIELER = arg("spieler", SPIELER_VON_PROFIL[PROFIL] || PROFIL);
  const TAG = arg("tag", "2026-10-07");
  const UHR = arg("uhr", `${TAG}T10:00:00+02:00`);
  const REZEPT = arg("rezept", `rz-be-${PROFIL}`);
  let zeilen = planLesen({ profil: PROFIL, anker: arg("anker") });
  if (!zeilen.length) { console.error(`aucune fonction pour le profil « ${PROFIL} » dans ${PLAN}`); process.exit(2); }
  if (drapeau("nur-offen")) {
    const deja = schonGespielt(PROFIL);
    const vorher = zeilen.length;
    zeilen = zeilen.filter((z) => !(deja.get(z.anker) && deja.get(z.anker).statut === "PASS"));
    console.log(`--nur-offen : ${vorher - zeilen.length} fonction(s) deja PASS laissees de cote, ${zeilen.length} a rejouer`);
    if (!zeilen.length) { console.log(`${PROFIL} : tout est deja PASS`); process.exit(0); }
  }
  const gesten = zeilen.map((z) => gesteVon(z, TAG, PROFIL));

  if (drapeau("liste")) {
    console.log(`${zeilen.length} fonction(s) du profil ${PROFIL} — recette ${REZEPT}, joueur ${SPIELER}`);
    for (const z of zeilen) console.log(`  S${String(z.pdf).padStart(3)}  ${z.art.padEnd(7)} ${z.anker.padEnd(44)} ${z.titel}`);
    process.exit(0);
  }

  console.log(`▶ ${REZEPT} sous ${SPIELER} (profil du document : ${PROFIL}) : ${gesten.length} fonction(s), horloge ${UHR}`);
  const r = rezeptSpielen({ tag: TAG, profil: SPIELER, rezept: REZEPT, gesten, uhr: UHR });
  mkdirSync(REGISTRE, { recursive: true });
  const datei = join(REGISTRE, `BEWEIS-BE-${PROFIL}.jsonl`);
  // 23.09.2026 — `--register-nur PASS,FAIL` : le Vorspiel du conducteur
  // (be-treiben, « le mois de l horloge doit etre ouvert ») rejoue
  // chefin-monat-oeffnen AVANT chaque tour. Quand le mois est deja ouvert, la
  // recette rend BLOCKED « rien a rouvrir » : c est l etat sain du monde, pas
  // un verdict sur la fonction, et l inscrire ecraserait le PASS obtenu le
  // jour ou le mois etait vraiment clos (dernier verdict par ancre gagne).
  // Seuls les statuts nommes entrent au registre ; sans le drapeau, tout entre.
  // `--ausgabe <fichier>` depose les lignes ENTIERES (lu compris) pour que le
  // conducteur juge sur le fait relu, pas sur 180 caracteres de motif.
  const registerNur = arg("register-nur")
    ? new Set(String(arg("register-nur")).split(",").map((s) => s.trim()).filter(Boolean)) : null;
  for (const l of r.lignes) if (!registerNur || registerNur.has(l.statut)) appendFileSync(datei, JSON.stringify(l) + "\n");
  if (arg("ausgabe")) writeFileSync(arg("ausgabe"), JSON.stringify(r.lignes, null, 1), "utf8");
  let pass = 0;
  for (const l of r.lignes) {
    if (l.statut === "PASS") pass++;
    console.log(`   ${l.statut.padEnd(7)} ${String(l.ref && l.ref.anker || l.id).padEnd(44)} ${String(l.text).slice(0, 60)}${l.statut !== "PASS" ? "  — " + String(l.grund).slice(0, 180) : ""}`);
  }
  console.log(`   registre : ${datei}`);
  console.log(`${pass}/${r.lignes.length} PASS`);
  process.exit(pass === r.lignes.length ? 0 : 1);
}
