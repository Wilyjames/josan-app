// ============================================================
//  V10 · SONDE l.21 (R11, Wortlaut 163) — la cloche DISPO nomme le motif
//  exact « seit über 7 Tagen draußen (Einsatz läuft noch) », et la cloche
//  PERSONNELLE d'Alex Nguefack (temoin T12-C, Einsatz encore ouvert) n'en
//  dit RIEN. Lecture seule, profil Administrator, aucun geste ecrit.
//
//  Le motif est celui de l'app, relu dans src cette nuit :
//  src/modules/material/logic.js l.1520 (`seit über ${RADAR_TAGE} Tagen
//  draußen`) et les bancs n305/n308/n309/n357 qui le figent. La cloche
//  elle-meme : src/modules/notifications/components/NotificationBell.jsx
//  — <button class="nbell">, l'ombre .nbell-ov, le panneau .nbell-panel.
//
//  03.09 — CE QUE CETTE SONDE N'EST PAS. Depuis la nuit du 02-03.09, un
//  defaut se prouve par un src/**/__tests__/agenten-<territoire>-*.test.js
//  en `it.fails(...)` : le test PASSE tant que le defaut vit, et se
//  RETOURNE en `it(...)` a la reparation (245 defauts releves, 73 graves,
//  K-1452..K-1524 ; regles closes par K-1542). Cette sonde reste ce
//  qu'elle a toujours ete : le RELEVE a l'ecran, celui qu'aucun test
//  unitaire ne peut faire — matiere a ecrire l'it.fails, jamais sa preuve.
// ============================================================
import { join, dirname } from "node:path";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { ecran, klick, text, bild, stabil, schliessen, fehler } from "../fahrer.mjs";

// 03.09 — LES IMAGES S'ANCRENT AU DEPOT, JAMAIS A `process.cwd()`.
// Lancee depuis C:/WINDOWS/system32 (le cas normal d'un tick), la sonde
// ecrivait ses trois JPEG sous system32/scripts/v10/tmp — ou mourait en
// ENOENT. Meme famille que K-0997 : le chemin se calcule depuis
// import.meta.url, et le dossier est cree avant la premiere image.
const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TMP = join(repo, "scripts", "v10", "tmp");
mkdirSync(TMP, { recursive: true });

const R = { am: new Date().toISOString(), fehler: null };
let p = null;

/** Ouvre la cloche et rend son panneau — le meme geste pour les deux
 *  vues, ecrit une fois. Rend `{ ouverte, panneau }` : une cloche qui
 *  n'existe pas et une cloche vide ne se confondent plus. */
async function cloche() {
  const avant = await p.evaluate(() => {
    const b = document.querySelector("button.nbell");
    return b ? b.innerText.trim() : null;
  });
  const ouverte = await p.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (!b) return false;
    b.click(); return true;
  });
  await stabil(p, { maxS: 10 });
  const panneau = await p.evaluate(() => {
    const pnl = document.querySelector(".nbell-panel");
    return pnl ? pnl.innerText : null;
  });
  return { avant, ouverte, panneau };
}

/** 03.09 — LE SOL SE REND APRES CHAQUE OUVERTURE, DANS UN `finally`.
 *  L'ancienne version refermait le panneau de la DISPO, puis laissait
 *  celui d'Alex GRAND OUVERT en sortant : la sonde suivante du tick
 *  heritait d'un ecran couvert par l'ombre .nbell-ov, ou tout `klick()`
 *  tombe sur l'overlay et rend false sans bruit. */
async function fermerCloche() {
  await p.evaluate(() => { const ov = document.querySelector(".nbell-ov"); if (ov) ov.click(); })
    .catch((e) => { R.fermetureRatee = String(e).slice(0, 160); });
  await stabil(p, { maxS: 5 });
}

try {
  p = await ecran({ profil: "Administrator" });

  // ---- 1. Radar : le temoin T12-C est-il toujours arme, meme motif ? ----
  R.clicMaterial = await klick("Material", { p });
  R.clicBestandRadar = await klick("Bestand & Radar", { p });
  await stabil(p);
  const texteRadar = await text(p);
  R.radar = {
    titreRadarTrouve: /RÜCKGABE-RADAR/i.test(texteRadar),
    ligneT12C: (texteRadar.match(/P-TEST40-Kegel[^\n]*T12-C[^\n]*/) || [null])[0],
    motifAlter: /P-TEST40-Kegel[\s\S]{0,120}letzter Stand älter als 7 Tage/.test(texteRadar),
    contientBeendetSurT12C: /P-TEST40-Kegel[\s\S]{0,200}(beendet|vorbei)/i.test(texteRadar),
  };
  await bild(join(TMP, "r11-l21-radar.jpeg"), p);

  // ---- 2. La cloche DISPO (Administrator = master, voit tout) ----
  try {
    const d = await cloche();
    R.clocheDispoAvant = d.avant;
    R.clocheDispoOuverte = d.ouverte;
    R.panneauDispo = d.panneau;
    R.dispo_motif_present = !!(d.panneau
      && /P-TEST40-Kegel[\s\S]{0,200}seit über 7 Tagen draußen \(Einsatz läuft noch\)/.test(d.panneau));
    await bild(join(TMP, "r11-l21-cloche-dispo.jpeg"), p);
  } finally { await fermerCloche(); }

  // ---- 3. MITARBEITER-ANSICHT -> Alex Nguefack : sa cloche PERSONNELLE ----
  R.clicMitarbeiterAnsicht = await klick("MITARBEITER-ANSICHT", { p });
  await stabil(p);
  R.clicAlex = await klick("Alex Nguefack", { p });
  await stabil(p);
  await bild(join(TMP, "r11-l21-alex-vue.jpeg"), p);

  try {
    const a = await cloche();
    R.clocheAlexAvant = a.avant;
    R.clocheAlexOuverte = a.ouverte;
    R.panneauAlex = a.panneau;
    R.alex_mentionne_T12C = !!(a.panneau && /(T12-C|P-TEST40-Kegel)/.test(a.panneau));
    await bild(join(TMP, "r11-l21-cloche-alex.jpeg"), p);
  } finally { await fermerCloche(); }

  R.erreursConsole = fehler.slice(0, 10);

  // ---- LE VERDICT ----
  //
  // 03.09 — LE TEMOIN ETAIT AVEUGLE, ET LA MOITIE DE LA PREUVE MANQUAIT.
  // Deux fautes dans l'ancien `gruen` :
  //  ① `!R.alex_mentionne_T12C` etait compte comme une preuve MEME quand
  //     `clicMitarbeiterAnsicht` ou `clicAlex` avaient rendu false. Un
  //     clic rate donne exactement le meme « Alex n'en dit rien » qu'une
  //     cloche d'Alex reellement muette : la sonde rendait vert sans
  //     jamais avoir vu la vue d'Alex. Un panneau ABSENT (null) ne prouve
  //     rien non plus — il faut l'avoir LU pour dire qu'il se tait.
  //  ② `dispo_motif_present`, le fait que cette sonde existe pour
  //     mesurer, n'entrait pas dans le verdict.
  R.temoinAtteint = !!(R.clicMaterial && R.clicBestandRadar
    && R.clicMitarbeiterAnsicht && R.clicAlex
    && R.clocheDispoOuverte && R.clocheAlexOuverte
    && typeof R.panneauDispo === "string" && typeof R.panneauAlex === "string");
  R.gruen = !!(R.temoinAtteint
    && R.radar.motifAlter && !R.radar.contientBeendetSurT12C
    && R.dispo_motif_present
    && !R.alex_mentionne_T12C
    && R.erreursConsole.length === 0);
  if (!R.temoinAtteint) {
    R.warum = "TEMOIN NON ATTEINT — un clic ou une cloche a rate : ce n'est PAS "
      + "« Alex se tait », c'est « on n'a pas vu Alex ». A redeposer en konstat, jamais en bericht.";
  }
} catch (e) {
  R.fehler = String((e && e.stack) || e);
  R.gruen = false;
} finally {
  await schliessen();
  console.log(JSON.stringify(R, null, 1));
  process.exit(R.gruen ? 0 : 1);
}
