// ============================================================
//  V10 · R07 — DIAGNOSTIC du "bouton bascule Pflicht introuvable"
//  (K-0112/K-0113, sonde zurueckgestellt). Ne mesure PAS un defaut :
//  determine si le selecteur de r07-a1-droits-dokumente-probe.mjs vise
//  juste (defaut reel cote verwaltung) ou est un artefact (mauvais
//  selecteur / etat DOM inattendu au moment du clic).
//
//  Usage : node scripts/v10/oeil/r07-a1-pflicht-bouton-diagnose.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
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

async function stabil(page, ms = 400) { await new Promise((s) => setTimeout(s, ms)); }

const pw = geheimnis();
const r = ROLLEN.find((x) => x.drole === "verwaltung");
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
  userDataDir: join(tmpdir(), "v10-r07-a1-diag-" + process.pid),
  args: ["--no-first-run", "--no-sandbox"],
  defaultViewport: { width: 1440, height: 1000 },
});
const rapport = {};
try {
  const page = await nav.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await stabil(page, 2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(r.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 20 && !dedans; i++) { await stabil(page, 900); dedans = await page.evaluate(() => !document.querySelector("input[type=password]")); }
  if (!dedans) throw new Error("connexion n'aboutit pas");
  let ancre = false;
  for (let i = 0; i < 60 && !ancre; i++) {
    ancre = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
    if (!ancre) await stabil(page, 1000);
  }
  if (!ancre) throw new Error("menu jamais rendu");

  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-grp-h")].find((e) => (e.innerText || "").includes("PERSONAL"));
    if (b) b.click();
  });
  await stabil(page, 300);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-nav button")].find((e) => (e.innerText || "").trim() === "Dokumente & Scheine");
    if (b) b.click();
  });
  await stabil(page, 800);

  // Etat AVANT tout geste : le type existe-t-il deja (residu du tick precedent) ?
  rapport.avant = await page.evaluate(async (nom) => {
    const rep = await window.storage.get("state:verwaltung", true);
    const v = JSON.parse(rep.value);
    const t = (v.dokumentTypen || []).find((x) => x.name === nom);
    return { typPresent: !!t, typId: t ? t.id : null, total: (v.dokumentTypen || []).length };
  }, TYP_NOM);

  // Si le residu existe deja depuis le tick mort, on le nettoie par l'ECRAN
  // (jamais un canal a cote) avant de rejouer le geste propre.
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
      await stabil(page, 400);
      await page.evaluate(() => {
        const modal = document.querySelector(".modal-bg .modal");
        const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
        if (btn && !btn.disabled) btn.click();
      });
      await stabil(page, 600);
    }
  }

  // Creation propre.
  const clicOuvrir = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "＋ Typ");
    if (!b) return false; b.click(); return true;
  });
  rapport.clicOuvrirTyp = clicOuvrir;
  await stabil(page, 400);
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
  await stabil(page, 800);

  // ETAT JUSTE APRES SAUVEGARDE, avant toute recherche du bouton Pflicht :
  // le reseau A-T-IL ecrit le type ? le TABLEAU l'affiche-t-il deja ?
  rapport.reseauApresCreation = await page.evaluate(async (nom) => {
    const rep = await window.storage.get("state:verwaltung", true);
    const v = JSON.parse(rep.value);
    const t = (v.dokumentTypen || []).find((x) => x.name === nom);
    return { typPresent: !!t, typId: t ? t.id : null, total: (v.dokumentTypen || []).length };
  }, TYP_NOM);

  rapport.tableauApresCreation = await page.evaluate((nom) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return { secPresente: false };
    const rows = [...sec.querySelectorAll("table.tbl tbody tr")];
    const ligne = rows.find((rr) => ((rr.querySelector("td.b") || {}).innerText || "").includes(nom));
    return {
      secPresente: true,
      lignesTotal: rows.length,
      ligneTrouvee: !!ligne,
      ligneHTML: ligne ? ligne.outerHTML.slice(0, 800) : null,
      tousLesNoms: rows.map((rr) => (rr.querySelector("td.b") || {}).innerText || "?"),
    };
  }, TYP_NOM);

  // La recherche EXACTE du script original, pour reproduire l'echec.
  rapport.rechercheOriginale = await page.evaluate((nom) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return { sec: false };
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((rr) => ((rr.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return { sec: true, ligne: false };
    const tds = tr.querySelectorAll("td");
    const btn = tds[2] ? tds[2].querySelector("button") : null;
    return { sec: true, ligne: true, nbTd: tds.length, td2HTML: tds[2] ? tds[2].outerHTML : null, boutonTrouve: !!btn };
  }, TYP_NOM);

  await page.screenshot({ path: "r07-a1-diagnose.jpeg", type: "jpeg", quality: 70 });

  // Nettoyage : on retire le type jetable qu'on vient de creer, par l'ECRAN.
  const cleanupClic = await page.evaluate((nom) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return "section introuvable";
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((rr) => ((rr.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return "ligne introuvable";
    const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return "bouton loeschen introuvable";
    btn.click(); return null;
  }, TYP_NOM);
  rapport.cleanupClic = cleanupClic;
  if (!cleanupClic) {
    await stabil(page, 400);
    await page.evaluate(() => {
      const modal = document.querySelector(".modal-bg .modal");
      const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
      if (btn && !btn.disabled) btn.click();
    });
    await stabil(page, 600);
    rapport.cleanupApres = await page.evaluate(async (nom) => {
      const rep = await window.storage.get("state:verwaltung", true);
      const v = JSON.parse(rep.value);
      return { typPresent: !!(v.dokumentTypen || []).find((x) => x.name === nom) };
    }, TYP_NOM);
  }
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
} finally {
  await nav.close().catch(() => {});
}
console.log(JSON.stringify(rapport, null, 1));
