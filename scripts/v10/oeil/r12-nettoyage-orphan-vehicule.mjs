// ============================================================
//  V10 · R12 — NETTOYAGE : un second P-R12-ORPHAN était resté vivant.
//
//  La sonde r12-cascade-orphelins-probe.mjs a raté la capture de sa
//  propre écriture de création lors d'un essai (le compteur d'écritures
//  n'avait pas bougé après le délai fixe de 1500 ms, alors que
//  l'écriture avait fini par partir un peu plus tard) : le véhicule
//  P-R12-ORPHAN (id 1ebdf1b6-088f-4d90-840e-15904134d050) est resté créé
//  et jamais supprimé, contrairement à l'intention du geste. Ce script
//  ne fait qu'UNE chose : le supprimer, sans rien créer. Il ne porte
//  aucun document ni protocole (créé puis jamais utilisé) : sa
//  suppression ne laisse aucun orphelin neuf.
//
//  03.09.2026 (tick oeil-90) — CE QUI A CHANGÉ, ET POURQUOI :
//  ① LA PLAQUE EST UN ARGUMENT, plus une constante. Le même accident
//     guette toute sonde de la famille R12 qui crée un véhicule
//     (P-R12-PROTORPHAN pour l.236) : un seul outil de rattrapage vaut
//     mieux qu'un script recopié par plaque. Défaut : P-R12-ORPHAN.
//  ② LE MOT DE CONFIRMATION PASSE PAR tt() — SIX LANGUES.
//     FuhrparkBereich.jsx l.240 demande `wort: tt("LÖSCHEN")` et
//     Bestaetigen.jsx (l.118/124) l'affiche en <b> ET le pose en
//     placeholder. Le figer en allemand (`input[placeholder='LÖSCHEN']`)
//     faisait rendre « champ introuvable » sur tout écran non allemand :
//     une cécité d'instrument déguisée en panne d'application. On LIT le
//     mot que la boîte demande, puis on le tape.
//  ③ LA BRANCHE MORTE EST PARTIE : le titre d'une carte est
//     `🚗 KENNZEICHEN · nom` (FuhrparkBereich.jsx l.135) — l'égalité
//     stricte avec « KZ · KZ » ne pouvait jamais être vraie.
//  ④ « DÉJÀ PROPRE » EST UN FAIT RENDU PAR LE GESTE, pas une phrase
//     française relue au chausse-pied par une expression régulière.
//  ⑤ LE RAPPORT S'ÉCRIT (writeFileSync était importé et jamais employé)
//     et porte un `verdict` : un nettoyage qui n'a rien nettoyé doit le
//     dire, et le contrôle final tranche seul.
//  ⑥ Les délais fixes passent par `warten` (gemeinsam.mjs) : le geste
//     n'a aucune raison de réécrire chez lui un helper partagé.
//
//  Usage : node scripts/v10/oeil/r12-nettoyage-orphan-vehicule.mjs [KENNZEICHEN]
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// La plaque à retirer : donnée en argument, sinon l'orphelin d'origine.
const KENNZEICHEN = (process.argv[2] || "P-R12-ORPHAN").trim();

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), kennzeichen: KENNZEICHEN, fehler: null };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  await warten(1000);

  const ouvertSuppr = await page.evaluate((kz) => {
    // Le titre vaut « 🚗 KENNZEICHEN · nom » (FuhrparkBereich.jsx l.135) :
    // on cherche la plaque DANS le titre, jamais une égalité stricte.
    const carte = [...document.querySelectorAll(".kf-item")]
      .find((c) => ((c.querySelector(".kf-item-t") || {}).innerText || "").includes(kz));
    if (!carte) return { ok: false, absent: true, motif: "carte '" + kz + "' introuvable - deja nettoyee" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Löschen"));
    if (!btn) return { ok: false, absent: false, motif: "bouton 'Löschen' introuvable sur la carte '" + kz + "'" };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  rapport.dejaPropre = ouvertSuppr.absent === true;
  if (!ouvertSuppr.ok) {
    rapport.motif = ouvertSuppr.motif;
    // Une carte présente dont le bouton manque n'est PAS « déjà propre » :
    // c'est un fait à instruire, et il doit lever.
    if (!rapport.dejaPropre) throw new Error(ouvertSuppr.motif);
  } else {
    await warten(500);
    const motTape = await page.evaluate(() => {
      const modal = document.querySelector(".modal");
      if (!modal) return { ok: false, motif: "boite de confirmation absente" };
      // Bestaetigen.jsx : le champ du mot porte le mot LUI-MEME en
      // placeholder (l.124) ; c'est le seul champ de la boite a en avoir un
      // quand aucune saisie libre n'est demandee. On le lit au lieu de le
      // supposer allemand.
      const inp = [...modal.querySelectorAll("input.inp")].filter((i) => (i.placeholder || "").trim()).pop();
      if (!inp) return { ok: false, motif: "champ du mot de confirmation introuvable" };
      const mot = (inp.placeholder || "").trim();
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, mot);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return { ok: true, mot };
    });
    if (!motTape.ok) throw new Error(motTape.motif);
    rapport.motDeConfirmation = motTape.mot;
    await warten(300);
    const confirme = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".modal .m-actions button.btn-prim")].find((b) => !b.disabled);
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (!confirme) throw new Error("bouton de confirmation introuvable ou desactive (mot '" + motTape.mot + "' refuse ?)");
    await warten(1500);
    rapport.supprime = true;
  }

  rapport.controleFinal = await page.evaluate((kz) => {
    const encore = [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz));
    return { carteEncoreVisible: encore };
  }, KENNZEICHEN);
  // Le nom du fichier ne ment plus sur l'objet nettoye (il disait « l236 »
  // pour toute plaque).
  await page.screenshot({ path: join(repo, "r12-nettoyage-" + KENNZEICHEN + "-final.jpeg"), type: "jpeg", quality: 85 });

  rapport.verdict = rapport.controleFinal.carteEncoreVisible
    ? "ROUGE — " + KENNZEICHEN + " est ENCORE visible dans la Fahrzeugliste apres le geste : le nettoyage n'a pas eu lieu, ne pas le declarer fait."
    : rapport.dejaPropre
      ? "DEJA PROPRE — aucune carte " + KENNZEICHEN + " n'existait : rien a supprimer, rien n'a ete ecrit."
      : "VERT — " + KENNZEICHEN + " supprime, la carte a disparu de la Fahrzeugliste.";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-NETTOYAGE-ORPHAN-VEHICULE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
