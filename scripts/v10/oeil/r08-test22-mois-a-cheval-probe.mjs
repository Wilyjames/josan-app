// ============================================================
//  V10 · R08 — TEST 22 (PLANIFICATION LONGUE DUREE), VOLET RESTANT :
//  UNE SEMAINE A CHEVAL SUR DEUX MOIS DE LA MEME ANNEE.
//
//  K-0102 a deja prouve le cas Nouvel An (deux ANNEES) et l'extension
//  sans fin de la Wochen-Uebersicht (entree 62). Ce qui reste, nomme
//  dans le dossier : "semaines a cheval sur deux mois" (un cas PLUS
//  COURANT que le Nouvel An, jamais isole a part) et "tenue quand le
//  plan devient gros" (le rendu de l'Uebersicht une fois etendue).
//
//  RIEN DE REEL N'EST TOUCHE : la semaine ciblee est une semaine FUTURE
//  VIDE (comme K-0102), creee par le clic prevu par l'ecran (Wortlaut
//  62 : "un clic cree la semaine et l'ouvre"). Aucun Mitarbeiter, aucune
//  Baustelle reelle, aucun bouton Matrix fuellen.
//
//  OUTILLAGE REPARE (main suivant K-0190) : la premiere version passait
//  par fahrer.mjs/ecran(), qui suppose une session DEJA VIVANTE dans le
//  profil MAITRE (JosanV10/profil) — morte au moment de ce tick (ecran
//  de connexion rendu au lieu du menu). Reecrit sur le meme patron que
//  r08-test14-classement-probe.mjs : connexion directe par le compte de
//  role master (coffre DPAPI rollen-konten.credential.xml), contexte
//  Chrome temporaire et isole, jamais le profil partage.
//
//  ---- ADAPTATION DU 03.09.2026 (tick oeil-63, apres K-1452..K-1542) ----
//   1. CE QUE CETTE SONDE LAISSE DERRIERE ELLE EST DIT. Elle CREE une
//      semaine (le clic du Wortlaut 62 EST l'ecriture mesuree) et ne peut
//      pas la retirer : l'ecran n'offre aucun « supprimer la semaine ».
//      C'etait vrai avant, ce n'etait ecrit nulle part. Le constat porte
//      desormais `semaine_creee_non_retiree` : une trace en production
//      qui ne se dit pas est une trace qu'on croit ne pas avoir laissee.
//   2. AUCUNE DATE EN DUR, ET CELA SE VERIFIE : la semaine visee se
//      CHERCHE dans la barre du futur, jamais un mois nomme d'avance.
//      Le format lu est celui de `weekTagFor` (src/lib/dates.js l.11 :
//      « 17.08-23.08.26 » — jour+mois du lundi, puis jour+mois+ANNEE du
//      dimanche, n°191) et l'en-tete celui de `weekLabel` (l.33 :
//      « KW 38 · 14.09-20.09.26 »). Les deux relus le 03.09.2026.
//   3. HELPERS PARTAGES : `warten`, le clic par texte et l'attente du
//      menu viennent de scripts/v10/gemeinsam.mjs. Trois copies du meme
//      geste, c'etaient trois endroits ou le corriger.
//   4. LA NAVIGATION A UNE BORNE (60 s), comme chez sa jumelle
//      r08-test16-ruhezeit-probe.mjs : une sonde qui n'en pose pas herite
//      des 30 s par defaut et meurt sur une production lente sans savoir
//      dire pourquoi.
//
//  ---- ADAPTATION DU 03.09.2026, MATIN (tick oeil-zeit-geld) ----
//   5. LES IMAGES PARTAIENT DANS LE DOSSIER COURANT (famille K-0997, deja
//      payee par les sondes soeurs r08-test16 et r12-test74). `bild(page,
//      "r08-t22-a-....jpeg")` ecrit LA OU LE PROCESSUS A ETE LANCE : depuis
//      le moteur c'est la racine du depot, depuis un tick c'est ailleurs, et
//      les trois captures d'un meme passage finissaient dans trois maisons
//      differentes. Elles vont desormais, en chemin ABSOLU, dans
//      docs/AUTOPILOT/V10/bilder — comme celles des sondes soeurs.
//   6. LA CASE « ＋ KW » SE VISAIT PAR UN MOT QUI PASSE PAR tt(). App.jsx
//      l.5489 ecrit `{tt("＋ KW")}{isoWeek(z.monday)}<small>{z.tag}</small>` :
//      le texte de l'en-tete change avec la langue de l'ecran, et la sonde
//      rendait alors « aucune semaine future » sur une Wochen-Übersicht
//      parfaite (leçon K-1414 : une sonde aveugle accuse l'application). Ce
//      qui NE se traduit PAS, c'est le signe « ＋ » et le weekTag lui-meme
//      (« 17.08-23.08.26 », `weekTagFor`, src/lib/dates.js l.20). On vise
//      donc « ＋ » + un weekTag lisible, et le compte des colonnes SANS
//      « ＋ » est rapporte pour qu'un zero se lise pour ce qu'il est.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, wartenAufMenue } from "../gemeinsam.mjs";

// 03.09.2026 (5) — chemin ABSOLU pour les images (K-0997).
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const BILDER = join(REPO, "docs", "AUTOPILOT", "V10", "bilder");
mkdirSync(BILDER, { recursive: true });

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

async function stabil(p, { maxS = 30, minMs = 800 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(1000);
  }
  return calme >= 2;
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);   // 03.09.2026 : borne dite, pas heritee
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  if (!(await wartenAufMenue(page, 45))) throw new Error("connexion master : le menu ne s'est jamais rendu");

  await klickText(page, "PLANUNG");
  await warten(500);
  const t0av = Date.now();
  const clicUebersicht = await klickText(page, "Wochen-Übersicht", { genau: false });
  constats.clic_uebersicht = clicUebersicht;
  await stabil(page);
  constats.premier_rendu_ms = Date.now() - t0av;
  await bild(page, "r08-t22-a-ubersicht-avant.jpeg");
  const t0 = await texte(page);
  constats.texte_apercu = t0.slice(0, 300);
  if (!/Wochen-Übersicht|Übersicht ·/.test(t0) && !/KW\d/.test(t0)) {
    throw new Error("l'ecran Wochen-Übersicht ne s'est pas rendu");
  }

  // 03.09.2026 (6) — LE « ＋ » ET LE weekTag, PAS LE MOT TRADUIT. « ＋ KW »
  // passe par tt() (App.jsx l.5489) ; « 17.08-23.08.26 » ne passe par rien
  // (weekTagFor, src/lib/dates.js l.20). Les colonnes SANS « ＋ » sont
  // comptees a part : un zero de futur se distingue alors d'une cecite.
  const lireZukunft = () => page.evaluate(() => {
    const ths = [...document.querySelectorAll("th.kwcol")];
    const tag = /\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}/;
    const futur = [], passe = [];
    ths.forEach((th) => {
      const texte = (th.innerText || "").replace(/\n/g, " ").trim();
      // Le bouton « … +12 » est une colonne kwcol sans weekTag : il n'est
      // ni une semaine future, ni une semaine existante.
      if (!tag.test(texte)) return;
      (texte.includes("＋") ? futur : passe).push({ texte });
    });
    return { futur, nPasse: passe.length, nColonnes: ths.length };
  });

  let lu = await lireZukunft();
  let zuk = lu.futur;
  constats.zukunft_initiale = {
    nombre: zuk.length, textes: zuk.map((z) => z.texte),
    semaines_existantes: lu.nPasse, colonnes_kwcol: lu.nColonnes,
  };

  // Cherche une case "JJ.MM-JJ.MM.AA" a cheval sur DEUX MOIS DE LA MEME
  // ANNEE : les deux MM different, mais AUCUN saut 12->01 (deja teste
  // par K-0102, exclu ici expres pour isoler ce cas-ci).
  const parseSmall = (z) => {
    const m = z.texte.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (!m) return null;
    const [, jd, md, jf, mf, aa] = m;
    return { jd, md, jf, mf, aa };
  };
  const moisACheval = (z) => {
    const p = parseSmall(z);
    if (!p) return false;
    return p.md !== p.mf && !(p.md === "12" && p.mf === "01");
  };

  let essais = 0;
  while (!zuk.some(moisACheval) && essais < 8) {
    const clique = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("th.kwcol")].find((th) => (th.innerText || "").includes("+12"));
      if (!btn) return false;
      btn.click(); return true;
    });
    if (!clique) break;
    await stabil(page);
    lu = await lireZukunft();
    zuk = lu.futur;
    essais++;
  }
  constats.extension_weitere_wochen = { clics: essais, nombre_apres: zuk.length, a_trouve_un_a_cheval: zuk.some(moisACheval) };
  await bild(page, "r08-t22-b-ubersicht-etendue.jpeg");

  const cible = zuk.find(moisACheval);
  // 03.09.2026 (6) — L'ECHEC DIT CE QU'IL A VU. Un « rien trouve » muet se lit
  // comme un defaut de l'application ; ici c'est presque toujours la sonde qui
  // n'a pas su lire (langue de l'ecran, colonnes non etendues).
  if (!cible) {
    throw new Error("aucune semaine future a cheval sur deux mois (hors Nouvel An) dans la plage etendue"
      + ` — ${zuk.length} colonne(s) « ＋ », ${lu.nPasse} semaine(s) existante(s), `
      + `${lu.nColonnes} colonnes kwcol au total, ${essais} clic(s) sur « … +12 ». `
      + "Textes lus : " + zuk.slice(0, 8).map((z) => z.texte).join(" | "));
  }
  constats.semaine_ciblee = cible.texte;
  const petitAvant = parseSmall(cible);
  constats.mois_attendus = { debut: petitAvant.md, fin: petitAvant.mf, annee: petitAvant.aa };

  const clicCree = await page.evaluate((texteCible) => {
    const th = [...document.querySelectorAll("th.kwcol")].find((t) => (t.innerText || "").replace(/\n/g, " ").trim() === texteCible);
    if (!th) return false;
    th.click(); return true;
  }, cible.texte);
  if (!clicCree) throw new Error("clic sur la case '+ KW' ciblee a echoue");
  // 03.09.2026 — L'ECRITURE EST DITE AU MOMENT OU ELLE A LIEU : ce clic
  // cree une semaine VIDE qui reste en production (aucun geste d'ecran ne
  // la retire). Elle est nommee ici pour qu'un lecteur du rapport sache
  // exactement ce que la mesure a coute.
  constats.semaine_creee_non_retiree = cible.texte;
  await stabil(page);
  await bild(page, "r08-t22-c-semaine-creee-ouverte.jpeg");

  // ---- L'EN-TETE DIT LE VRAI (n164, meme etalon que K-0102, cas mois) ----
  const entete = await page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    const opt = sel ? sel.selectedOptions[0] : null;
    return opt ? opt.textContent.trim() : null;
  });
  constats.entete_semaine_creee = entete;
  constats.entete_format_ok = !!(entete && /^KW\s*\d{1,2}\s*·\s*\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/.test(entete));
  if (entete) {
    const m = entete.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (m) {
      const [, jd, md, jf, mf, aa] = m;
      constats.entete_mois_coherent_avec_uebersicht =
        md === petitAvant.md && mf === petitAvant.mf && aa === petitAvant.aa;
    }
  }

  // ---- Semaine reellement VIDE, cree par le clic (A5) ----
  const blocs = await page.evaluate(() => document.querySelectorAll(".wm-card").length);
  constats.blocs_dans_semaine_creee = blocs;

  constats.verdict = (constats.entete_format_ok && constats.entete_mois_coherent_avec_uebersicht) ? "VERT" : "A_EXAMINER";
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // Le constat se dit dans le `finally` : meme morte en chemin, la sonde
  // doit pouvoir nommer la semaine qu'elle a creee (03.09.2026).
  console.log(JSON.stringify(constats, null, 2));
  await nav.close();
}
