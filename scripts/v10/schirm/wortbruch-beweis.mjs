// ============================================================
//  LA PREUVE DE LA CAUSE — CE QUE CE BANC ÉTABLIT, ET CE QU'IL N'ÉTABLIT PAS.
//
//  13.09.2026. Le correctif affirme une chose précise sur le NAVIGATEUR :
//  « overflow-wrap:anywhere rend la largeur minimale d'une pastille égale à UN
//  CARACTÈRE, si bien que n'importe quelle colonne étroite peut l'écraser
//  lettre par lettre ; break-word garde la largeur du PLUS LONG MOT, que la
//  mise en page doit alors lui concéder. »
//
//  CETTE AFFIRMATION SE MESURE, et c'est tout l'objet de ce fichier. On demande
//  au navigateur la largeur min-content du même jeton sous les deux valeurs,
//  avec la VRAIE feuille de l'app et sa VRAIE pile de polices.
//
//  CE QUE CE BANC NE PROUVE PAS, ET IL FAUT LE DIRE. Il ne prouve pas qu'aucun
//  mot ne se coupe nulle part dans l'application. Une première version de ce
//  fichier a essayé, sur une matrice reconstruite de toutes pièces : elle a
//  rendu ROUGE alors que le correctif est juste, parce que le montage n'était
//  pas l'écran — `.wchip` y était `display:inline`, où `max-width` ne
//  s'applique même pas. Une position ne se mesure qu'à l'écran (règle de cette
//  maison, payée en n°301 et n°438) : l'absence de coupure se mesure donc par
//  la sonde `rz-kein-wortbruch`, sur les écrans réels, après déploiement.
//
//  usage : node scripts/v10/schirm/wortbruch-beweis.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { mitSchleuse } from "../moteur/schleuse.mjs";
import { css, FONT_STACK } from "../../../src/styles.js";

/** Le mot de la capture de le propriétaire. Sans accent : ce fichier mesure des
 *  largeurs, pas un encodage. */
const MOT = "GESPERRT FUR BUP";

const html = (surcharge) => `<!doctype html><html lang="de"><head><meta charset="utf-8">
<style>${css}</style>
<style>
  body{margin:0;padding:20px;background:#fff;font-family:${FONT_STACK}}
  ${surcharge}
</style></head><body>
  <span class="wchip" id="jeton">${MOT}</span>
</body></html>`;

/** La largeur MINIMALE que le jeton réclame, demandée au navigateur lui-même.
 *  Le clone passe en `inline-block` : `width:min-content` ne s'applique pas à
 *  un élément `inline`, et la première version de ce banc s'y est trompée. */
const MIN_CONTENT = () => {
  const j = document.getElementById("jeton");
  const c = j.cloneNode(true);
  c.removeAttribute("id");
  c.style.display = "inline-block";
  c.style.width = "min-content";
  c.style.position = "absolute";
  c.style.visibility = "hidden";
  document.body.appendChild(c);
  const w = Math.round(c.getBoundingClientRect().width);
  c.remove();
  const s = getComputedStyle(j);
  return { min_content: w, wrap: s.overflowWrap, police: s.fontSize + " " + s.fontFamily.split(",")[0] };
};

async function navigateur() {
  try {
    const p = join(homedir(), "JosanV10", "chrome-pool.json");
    if (existsSync(p)) {
      const k = JSON.parse(readFileSync(p, "utf8"));
      const r = await fetch(`http://127.0.0.1:${k.port}/ws?profil=BEWEIS-WORTBRUCH`).then((x) => x.json());
      if (r && r.ws) return { b: await puppeteer.connect({ browserWSEndpoint: r.ws, protocolTimeout: 120000 }), pool: true };
    }
  } catch { /* le pool est une commodite, pas une dependance */ }
  return { b: await puppeteer.launch({ executablePath: chromePfad(), headless: "new", args: ["--no-sandbox"] }), pool: false };
}

// ============================================================
//  L ECLUSE, ET POURQUOI ELLE N EST PAS UNE FORMALITE ICI.
//
//  Decision de le propriétaire du 29.08 : les mesureurs restent, mais un seul Chrome
//  vit a la fois. La machine a 7,2 Go ; pool plein, il en reste 0,17 de libres,
//  et le worker qui manque de memoire RENONCE A L ECRAN pour lire le code —
//  neuf rubriques ont ainsi ete rendues vertes sans avoir jamais ete jouees.
//  Ce fichier ouvre un navigateur : il passe donc par l ecluse comme les
//  autres. Le banc v10.ecluse-navigateur l a rappele, et il avait raison.
// ============================================================
// Le porteur se nomme par son PID : deux mesureurs homonymes se rendraient
// le jeton l un de l autre, et l ecluse ne garderait plus rien.
const MOI = `wortbruch-beweis-${process.pid}`;
let code = 0;
const prise = await mitSchleuse("CHROME", MOI, async () => {
const { b, pool } = await navigateur();
try {
  const page = await b.newPage();
  await page.setViewport({ width: 900, height: 600, deviceScaleFactor: 1 });

  await page.setContent(html(""), { waitUntil: "domcontentloaded" });
  await new Promise((r) => setTimeout(r, 300));
  const apres = await page.evaluate(MIN_CONTENT);

  await page.setContent(html(".wchip{overflow-wrap:anywhere}"), { waitUntil: "domcontentloaded" });
  await new Promise((r) => setTimeout(r, 300));
  const avant = await page.evaluate(MIN_CONTENT);

  // Le plus long mot, isolé, pour dire à quoi la largeur du correctif correspond.
  await page.setContent(html(""), { waitUntil: "domcontentloaded" });
  const motSeul = await page.evaluate((m) => {
    const j = document.getElementById("jeton");
    j.textContent = m.split(" ").sort((a, x) => x.length - a.length)[0];
    const c = j.cloneNode(true);
    c.style.display = "inline-block"; c.style.width = "max-content";
    c.style.position = "absolute"; c.style.visibility = "hidden";
    document.body.appendChild(c);
    const w = Math.round(c.getBoundingClientRect().width);
    c.remove();
    return w;
  }, MOT);

  console.log(`feuille reelle (${css.length} caracteres), police ${apres.police}, jeton « ${MOT} »`);
  console.log("");
  console.log(`② TEMOIN POSITIF — overflow-wrap:anywhere  : largeur minimale ${avant.min_content} px`);
  console.log(`① AVEC LE CORRECTIF — overflow-wrap:break-word : largeur minimale ${apres.min_content} px`);
  console.log(`   (le plus long mot seul, « GESPERRT », mesure ${motSeul} px)`);
  console.log("");

  // Le temoin doit VOIR le defaut, sinon l'instrument ne prouve rien.
  const temoinParle = avant.min_content < motSeul;
  // Et le correctif doit reclamer la place du mot entier.
  const corrige = apres.min_content >= motSeul;
  if (!temoinParle) { console.log("BEWEIS: SANS VALEUR — sous « anywhere » la largeur minimale n'est pas tombee sous celle du mot : l'instrument ne sait pas regarder."); code = 2; }
  else if (!corrige) { console.log("BEWEIS: ROUGE — sous « break-word » la boite ne reclame toujours pas la place du mot entier."); code = 1; }
  else {
    console.log("BEWEIS: VERT — sous « anywhere » la pastille accepte d'etre reduite bien en dessous de son mot");
    console.log(`        (${avant.min_content} px pour un mot qui en mesure ${motSeul}) ; sous « break-word » elle reclame`);
    console.log(`        ${apres.min_content} px, soit la place du mot entier. La cause du defaut est bien celle-la.`);
    console.log("        Reste a mesurer a l'ECRAN, apres deploiement : c'est la sonde rz-kein-wortbruch.");
  }
} finally {
  if (pool) await b.disconnect(); else await b.close();
}
});
if (!prise.genommen) {
  console.log("BEWEIS: SANS MESURE — l ecluse CHROME n est pas venue (" + (prise.grund || "occupee") + "). Rien n a ete ouvert, rien n est prouve.");
  code = 2;
}
process.exit(code);
