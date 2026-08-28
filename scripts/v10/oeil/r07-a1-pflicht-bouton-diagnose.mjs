// ============================================================
//  V10 · R07 — DIAGNOSTIC v2 du "bouton bascule Pflicht introuvable"
//  (K-0112/K-0113, sonde zurueguestellt). v1 (ce meme fichier, non
//  committe, rejoue 28.08) a deja montre que le bouton Pflicht n'est
//  JAMAIS atteint : c'est la CREATION du type (etape "Speichern") qui
//  ne persiste pas sous la session verwaltung — reseauApresCreation
//  reste a typPresent:false apres un clic "Speichern" qui rend true.
//  Ce diagnostic v2 capture ce que v1 n'a jamais regarde : le TOAST
//  (le formulaire ne se ferme QUE si vw.dokumentTypSpeichern reussit,
//  VerwaltungBereich.jsx l.260-266) et les erreurs console, pour
//  trancher defaut reel vs artefact de sonde (residu du tick mort mal
//  purge avant la creation, cause de duplicate-name la plus probable).
//
//  Usage : node scripts/v10/oeil/r07-a1-pflicht-bouton-diagnose.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const TYP_NOM = "P-R07-A1-KETTE-PRUEFTYP";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

async function pause(ms) { await new Promise((s) => setTimeout(s, ms)); }

/** Lit l'etat reseau du type jetable — poll jusqu'a un etat STABLE (pas
 *  un delai fixe) : jusqu'a `maxMs`, deux lectures consecutives egales. */
async function etatTyp(page, maxMs = 4000) {
  let avant = null, calme = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const now = await page.evaluate(async (nom) => {
      const rep = await window.storage.get("state:verwaltung", true);
      const v = rep && rep.value ? JSON.parse(rep.value) : {};
      const t = (v.dokumentTypen || []).find((x) => x.name === nom);
      return { typPresent: !!t, typId: t ? t.id : null, total: (v.dokumentTypen || []).length };
    }, TYP_NOM);
    const soit = JSON.stringify(now);
    calme = (soit === avant) ? calme + 1 : 0;
    avant = soit;
    if (calme >= 2) return now;
    await pause(300);
  }
  return JSON.parse(avant);
}

const consoleMsgs = [];
const pw = geheimnis();
const r = ROLLEN.find((x) => x.drole === "verwaltung");
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
  userDataDir: join(tmpdir(), "v10-r07-a1-diag2-" + process.pid),
  args: ["--no-first-run", "--no-sandbox"],
  defaultViewport: { width: 1440, height: 1000 },
});
const rapport = {};
try {
  const page = await nav.newPage();
  page.on("console", (m) => { if (m.type() === "error") consoleMsgs.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => consoleMsgs.push("PAGEERROR " + String(e).slice(0, 300)));
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await pause(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(r.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 20 && !dedans; i++) { await pause(900); dedans = await page.evaluate(() => !document.querySelector("input[type=password]")); }
  if (!dedans) throw new Error("connexion n'aboutit pas");
  let ancre = false;
  for (let i = 0; i < 60 && !ancre; i++) {
    ancre = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
    if (!ancre) await pause(1000);
  }
  if (!ancre) throw new Error("menu jamais rendu");

  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-grp-h")].find((e) => (e.innerText || "").includes("PERSONAL"));
    if (b) b.click();
  });
  await pause(300);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-nav button")].find((e) => (e.innerText || "").trim() === "Dokumente & Scheine");
    if (b) b.click();
  });
  await pause(800);

  rapport.avant = await etatTyp(page);

  // Purge du residu par l'ECRAN si un tick precedent l'a laisse, avec
  // CONFIRMATION reseau (poll) que la suppression a bien atteint le
  // storage AVANT de recreer le meme nom — c'est le pas que v1 a saute.
  if (rapport.avant.typPresent) {
    const purge = await page.evaluate((nom) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
      if (!sec) return "section introuvable";
      const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((rr) => ((rr.querySelector("td.b") || {}).innerText || "").includes(nom));
      if (!tr) return "ligne introuvable";
      const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return "bouton loeschen introuvable";
      btn.click(); return null;
    }, TYP_NOM);
    rapport.purgePreliminaire = purge;
    if (!purge) {
      await pause(500);
      await page.evaluate(() => {
        const modal = document.querySelector(".modal-bg .modal");
        const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
        if (btn && !btn.disabled) btn.click();
      });
      rapport.apresPurge = await etatTyp(page);
      if (rapport.apresPurge.typPresent) throw new Error("purge preliminaire n'a jamais atteint le storage — sonde non jetable, rien tente ensuite");
    }
  }

  // Creation propre, avec capture du toast juste apres le clic Speichern
  // (les toasts de App.jsx s'auto-detruisent a 2600 ms — VerwaltungBereich
  // ne ferme le formulaire QUE si vw.dokumentTypSpeichern reussit).
  const clicOuvrir = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "＋ Typ");
    if (!b) return false; b.click(); return true;
  });
  rapport.clicOuvrirTyp = clicOuvrir;
  await pause(400);
  const nomOk = await page.evaluate((nom) => {
    const inp = document.querySelector(".kf-item.blau input.inp");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true })); return true;
  }, TYP_NOM);
  rapport.saisieNom = nomOk;
  const katOk = await page.evaluate(() => {
    const sel = document.querySelector(".kf-item.blau select");
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "sonstiges"); sel.dispatchEvent(new Event("change", { bubbles: true })); return true;
  });
  rapport.selectionKategorie = katOk;
  const saveOk = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "Speichern");
    if (!b) return false; b.click(); return true;
  });
  rapport.clicSpeichern = saveOk;

  // Capture du toast pendant sa fenetre de vie (poll rapide, 100ms, sur
  // 3 s — le toast peut apparaitre puis disparaitre avant tout delai fixe).
  rapport.toastCapture = null;
  for (let i = 0; i < 30 && !rapport.toastCapture; i++) {
    const t = await page.evaluate(() => {
      const el = document.querySelector(".toasts .toast");
      return el ? { texte: el.textContent, classe: el.className } : null;
    });
    if (t) rapport.toastCapture = t;
    await pause(100);
  }
  rapport.formuliareEncoreOuvertApres = await page.evaluate(() => !!document.querySelector(".kf-item.blau input.inp"));

  rapport.reseauApresCreation = await etatTyp(page);
  rapport.consoleErreurs = consoleMsgs.slice();

  rapport.tableauApresCreation = await page.evaluate((nom) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return { secPresente: false };
    const rows = [...sec.querySelectorAll("table.tbl tbody tr")];
    const ligne = rows.find((rr) => ((rr.querySelector("td.b") || {}).innerText || "").includes(nom));
    return { secPresente: true, lignesTotal: rows.length, ligneTrouvee: !!ligne, tousLesNoms: rows.map((rr) => (rr.querySelector("td.b") || {}).innerText || "?") };
  }, TYP_NOM);

  // Si la creation a fini par persister (retry propre, cette fois), on
  // va jusqu'au bouton Pflicht et on nettoie ; sinon rien a nettoyer,
  // le formulaire ouvert/vide ne laisse aucun etat ecrit.
  if (rapport.reseauApresCreation.typPresent) {
    rapport.rechercheBoutonPflicht = await page.evaluate((nom) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
      const tr = sec ? [...sec.querySelectorAll("table.tbl tbody tr")].find((rr) => ((rr.querySelector("td.b") || {}).innerText || "").includes(nom)) : null;
      if (!tr) return { ligne: false };
      const tds = tr.querySelectorAll("td");
      const btn = tds[2] ? tds[2].querySelector("button") : null;
      return { ligne: true, boutonTrouve: !!btn, boutonTexte: btn ? btn.innerText.trim() : null };
    }, TYP_NOM);
    const cleanupClic = await page.evaluate((nom) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
      const tr = sec ? [...sec.querySelectorAll("table.tbl tbody tr")].find((rr) => ((rr.querySelector("td.b") || {}).innerText || "").includes(nom)) : null;
      if (!tr) return "ligne introuvable";
      const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return "bouton loeschen introuvable";
      btn.click(); return null;
    }, TYP_NOM);
    rapport.cleanupClic = cleanupClic;
    if (!cleanupClic) {
      await pause(500);
      await page.evaluate(() => {
        const modal = document.querySelector(".modal-bg .modal");
        const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
        if (btn && !btn.disabled) btn.click();
      });
      rapport.cleanupApres = await etatTyp(page);
    }
  } else {
    // Le formulaire (ouvert, avec le nom deja saisi) est referme sans
    // sauver, pour laisser l'ecran de verwaltung PROPRE au sortir de la
    // sonde (aucune ligne fantome, aucune saisie en cours abandonnee).
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "Abbrechen");
      if (b) b.click();
    });
  }

  await page.screenshot({ path: "r07-a1-diagnose-v2.jpeg", type: "jpeg", quality: 70 });
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
  rapport.consoleErreurs = consoleMsgs.slice();
} finally {
  await nav.close().catch(() => {});
}
console.log(JSON.stringify(rapport, null, 1));
