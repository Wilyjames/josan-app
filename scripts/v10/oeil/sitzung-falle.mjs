// ============================================================
//  V10 · LE PIEGE DU n°379 — LE FAIT SE REJOUE A LA DEMANDE.
//
//  Le defaut vivait sur le profil V10 par accident : un jeton reste sur
//  le disque quand l'app ne pouvait plus s'en servir. On ne l'attend
//  pas — on le POSE, sur un profil JETABLE, jamais sur celui de le propriétaire
//  ni sur celui de la campagne.
//
//  LE PIEGE : un profil neuf recoit sur son disque une cle
//  `sb-<ref>-auth-token` parfaitement lisible — access_token present,
//  expires_at dans une heure, refresh_token present — donc
//  `sitzungBefund` dira « vivante » et l'ancien garde s'arretait la. Le
//  jeton, lui, ne vaut rien : l'app rend le formulaire de connexion, et
//  dit meme « Deine Sitzung ist abgelaufen ». C'est exactement « le
//  jeton survit a la session ».
//
//  CE SCRIPT EXISTE PARCE QUE scripts/v10/tmp/ EST DANS .gitignore : la
//  mecanique du tick n378 n'a pas survecu a son tick, et le n379 a du la
//  reecrire. Elle vit ici, en clair, rejouable par la marche suivante.
//
//  Gestes :
//    --falle                pose le piege (et prouve qu'il tient au disque)
//    --lesen                lit l'ecran a 3 s, 8 s, 15 s, 25 s + le garde
//    --coffre               lance le coffre sur le profil piege
//    --beweis <fichier>     traverse la porte du profil et capture l'app
//    --echt-profil          joue le geste sur le PROFIL REEL V10 (jamais de piege)
//    --raeumen              efface le profil jetable
//
//  Le secret ne passe jamais par ici : seul le coffre le touche, et il
//  n'imprime que VERT ou ROUGE.
//
//  03.09.2026 — TROIS CORRECTIONS D'INSTRUMENT (tick oeil-12) :
//   · `--lesen` et `--beweis` rendent le sol dans un `finally` : la fenetre
//     se fermait en DERNIERE ligne, et toute panne avant elle laissait un
//     Chrome vivant sur le profil, donc le geste suivant mort-ne.
//   · `--coffre` ne mange plus la panne : stderr et le message du lancement
//     entrent dans le compte rendu, a cote du code.
//   · les profils se donnent en chemin ABSOLU (K-0997) : le piege sous
//     `tmpdir()`, le profil reel sous `~/JosanV10` — jamais un chemin
//     relatif, qui a deja fabrique `R08/` et `UserswilfrJosanV10profil/` a la
//     racine du depot.
//  Les selecteurs de ce fichier ont ete confrontes a src ce jour :
//  `.side-grp-h` existe (src/legacy/App.jsx:1375 et :1640).
// ============================================================
import puppeteer from "puppeteer-core";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { chromePfad, klickText, sitzungAmSchirm, schirmLesen, schirmDeutung, sitzungBefund, speicherSchluessel, warten } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const args = process.argv.slice(2);
const geste = args[0] || "--lesen";
const ECHT_PROFIL = args.includes("--echt-profil");

const FALLE = join(tmpdir(), "v10-n379-falle");
const PROFIL = ECHT_PROFIL ? join(homedir(), "JosanV10", "profil") : FALLE;
// La reference du projet Supabase, telle que l'app la porte (src/supabase.js).
// Elle n'est pas un secret : la cle publiable est concue pour etre exposee.
const CLE = "sb-uvtruhrykxkvjutbzkup-auth-token";
const dit = (k, v) => console.log(k + " :: " + JSON.stringify(v));

async function fenetre(profil) {
  mkdirSync(profil, { recursive: true });
  // Fenetre REELLE : une session qui vit dans une fenetre visible peut
  // etre absente d'un headless lance sur le meme profil, et seul un
  // Chrome visible recoit le Ctrl+V du coffre (n°181).
  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: false, userDataDir: profil,
    defaultViewport: null, args: ["--no-first-run", "--window-size=1280,900"],
  });
  const [page] = await nav.pages();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  return { nav, page };
}

if (geste === "--raeumen") {
  rmSync(FALLE, { recursive: true, force: true });
  dit("piege_efface", FALLE);
  process.exit(0);
}

if (geste === "--falle") {
  if (ECHT_PROFIL) { console.log("REFUS · un piege ne se pose JAMAIS sur le profil reel."); process.exit(2); }
  const a = await fenetre(FALLE);
  await a.page.evaluate((cle, exp) => {
    localStorage.setItem(cle, JSON.stringify({
      access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.n379-falle.n379-falle",
      token_type: "bearer", expires_in: 3600, expires_at: exp,
      refresh_token: "n379-falle-refresh",
      user: { id: "00000000-0000-0000-0000-000000000000", email: "falle@n379.invalid" },
    }));
  }, CLE, Math.floor(Date.now() / 1000) + 3600);
  dit("falle_posee", sitzungBefund(await speicherSchluessel(a.page)));
  await a.nav.close();          // fermeture propre : Chrome ecrit son leveldb
  await warten(1500);
  // On rouvre pour PROUVER que le disque porte bien le piege — sans quoi
  // « pose » ne serait qu'une intention.
  const b = await fenetre(FALLE);
  dit("jeton_relu_du_disque", sitzungBefund(await speicherSchluessel(b.page)));
  await b.nav.close();
  process.exit(0);
}

if (geste === "--lesen") {
  const { nav, page } = await fenetre(PROFIL);
  // 03.09.2026 · LE SOL SE REND TOUJOURS. `nav.close()` etait la derniere
  // ligne du geste : une lecture d'ecran qui casse (ou un profil deja pris)
  // laissait une fenetre Chrome VIVANTE sur le profil — et le geste suivant
  // mourait sur « the browser is already running for … ». La fermeture vit
  // desormais dans un `finally`, et la panne repart en code 1, nommee.
  let code = 0;
  try {
    dit("profil", PROFIL);
    // LES QUATRE LECTURES DU CONSTAT : 3 s, 8 s, 15 s, 25 s — la MEME
    // instance, jamais relancee (troisieme moitie du n°379 : relancer un
    // navigateur par geste fait tourner le refresh_token, et la mesure
    // n'est plus reproductible).
    const t0 = Date.now();
    for (const s of [3, 8, 15, 25]) {
      while (Date.now() - t0 < s * 1000) await warten(200);
      dit(`ecran_${s}s`, { zustand: schirmDeutung(await schirmLesen(page)), sekunden: s });
    }
    dit("jeton_du_disque", sitzungBefund(await speicherSchluessel(page)));
    dit("garde_n379", await sitzungAmSchirm(page, { sekunden: 40 }));
    if (args[1] && !args[1].startsWith("--")) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", args[1]), type: "jpeg", quality: 70 });
  } catch (e) {
    code = 1;
    dit("panne_lesen", String(e).slice(0, 220));
  } finally {
    await nav.close().catch((e) => dit("fermeture", String(e).slice(0, 120)));
  }
  process.exit(code);
}

if (geste === "--coffre") {
  // 03.09.2026 · LA PANNE DU COFFRE SE NOMME. Le `catch` ne gardait que
  // `stdout` : un coffre qui ne demarre pas (node absent, fichier introuvable)
  // rendait « code 1, dit: "" » — un ROUGE muet, impossible a distinguer d'un
  // coffre qui a parle et refuse. On garde aussi stderr et le message, en les
  // bornant. Le secret ne passe jamais par la : le coffre n'imprime que son
  // verdict.
  let sortie = "", stderr = "", code = 0, panne = null;
  try { sortie = execFileSync("node", [join(ici, "sitzung-coffre.mjs"), "--profil", PROFIL], { encoding: "utf8" }); }
  catch (e) {
    sortie = String((e && e.stdout) || "");
    stderr = String((e && e.stderr) || "").trim().slice(0, 300);
    panne = e && e.status == null ? String(e.message || e).slice(0, 200) : null;
    code = (e && e.status) || 1;
  }
  dit("coffre", { profil: PROFIL, code, dit: sortie.trim(), stderr, panne });
  process.exit(code);
}

// LA FRONTIERE (Wortlaut 176) : une session NEE n'est pas une session qui
// TRAVAILLE. On traverse la porte du profil (A5 : une porte se traverse,
// elle ne se contourne pas) et on lit l'app derriere.
if (geste === "--beweis") {
  const { nav, page } = await fenetre(PROFIL);
  // 03.09.2026 · meme raison qu'au `--lesen` : la fenetre se ferme dans un
  // `finally`, jamais en derniere ligne d'un chemin qui peut casser avant.
  // `.side-grp-h` est bien le bouton des groupes du menu (verifie ce jour :
  // src/legacy/App.jsx:1375 et :1640, src/styles.js:1323).
  let code = 1;
  try {
    const r = await sitzungAmSchirm(page, { sekunden: 40, aufProfilwahl: (p) => klickText(p, "Lohn") });
    dit("garde_apres_traversee", { zustand: r.zustand, lebt: r.lebt, sekunden: r.sekunden, porte: r.profilwahlDurchschritten });
    dit("groupes_du_menu", await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim())));
    if (args[1] && !args[1].startsWith("--")) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", args[1]), type: "jpeg", quality: 70 });
    code = r.lebt && r.zustand === "angemeldet" ? 0 : 1;
  } catch (e) {
    dit("panne_beweis", String(e).slice(0, 220));
  } finally {
    await nav.close().catch((e) => dit("fermeture", String(e).slice(0, 120)));
  }
  process.exit(code);
}

console.log(`geste inconnu : ${geste}`);
process.exit(2);
