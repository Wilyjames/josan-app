// ============================================================
//  V10 · R07 — NETTOYAGE D'URGENCE apres r07-a11-argent-probe.mjs :
//  le semis P-R07-A11-KETTE-ARTIKEL (+ sa Bestellung, + sa Kostenposition
//  "psa_kleidung" liee) est reste EN PRODUCTION apres l'echec du tick
//  precedent ("bouton loeschen (Bestellung) introuvable" — le selecteur
//  cherchait le mot "geliefert" en minuscule dans innerText, or
//  .kf-chip{text-transform:uppercase} rend "GELIEFERT" : un defaut du
//  SCRIPT, pas de l'app — la ligne existait bien, le texte visible ne
//  correspondait simplement pas casse pour casse).
//
//  Ce script ne cherche plus AUCUN texte de statut : il retrouve
//  l'artikel par son NOM (unique, jetable), sa Bestellung par son
//  artikelId, et supprime les deux (la Bestellung d'abord — repository.js
//  l.642-654 purge sa Kostenposition liee dans le meme geste).
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";
import { klick, stabil, text, bild, fehler } from "../fahrer.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ARTIKEL_NOM = "P-R07-A11-KETTE-ARTIKEL";
// userDataDir DEDIE + REPRISE (lecon n370, K-0081) : sur un poste qui porte
// plusieurs workers Chrome a la fois, le lancement peut echouer meme sur un
// dossier tout neuf — ce tick l'a mesure trois fois de suite, RAM libre a
// 0,49 Go/7,21 Go au moment du constat. Ce n'est pas un verdict sur l'app :
// on reprend, sur un NOUVEAU nom a chaque essai, jusqu'a 8 fois.
async function navLancer() {
  for (let essai = 1; essai <= 8; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
        userDataDir: join(tmpdir(), "v10-r07-a11-nettoyage-" + randomUUID()),
        args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
      });
    } catch (e) {
      console.log("lancement de Chrome, essai " + essai + "/8 : " + String(e).slice(0, 140));
      await new Promise((s) => setTimeout(s, 10000));
    }
  }
  throw new Error("Chrome ne se lance pas apres 8 essais");
}
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

async function lireVerwaltung(page) {
  return page.evaluate(async () => {
    const rep = await window.storage.get("state:verwaltung", true);
    return rep && rep.value ? JSON.parse(rep.value) : {};
  });
}

function confirmerModal(page, motTexte) {
  return page.evaluate((mot) => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return false;
    const btn = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes(mot));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  }, motTexte);
}

process.on("unhandledRejection", (e) => {
  console.log("rejet non rattrape, ignore pendant la reprise : " + String(e).slice(0, 140));
});

let nav, page;
const rapport = { am: new Date().toISOString(), etapes: [] };
function bildSur(nom) { return bild(nom, page).catch(() => {}); }

try {
  const pw = geheimnis();
  const master = ROLLEN.find((r) => r.drole === "master");
  nav = await navLancer();
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
  await anmelden(page, master.mail, pw);
  const t0 = await text(page);
  if (!t0.includes("Mein Konto")) throw new Error("session absente");

  await klick("PERSONAL & KOSTEN", { p: page });
  await klick("PSA & Kleidung", { p: page });
  await stabil(page, { minMs: 400 });

  const avant = await lireVerwaltung(page);
  const artikel = (avant.psaArtikel || []).find((a) => a.name === ARTIKEL_NOM);
  const bestellungen = (avant.psaBestellungen || []).filter((b) => b.artikelId === (artikel || {}).id);
  const kostenLiees = (avant.kostenPositionen || []).filter((k) => bestellungen.some((b) => b.kostenId === k.id) || (k.bezeichnung || "").includes(ARTIKEL_NOM));
  rapport.trouve = { artikel: !!artikel, nb_bestellungen: bestellungen.length, nb_kosten_liees: kostenLiees.length, bestellungen: bestellungen.map((b) => ({ id: b.id, status: b.status, kostenId: b.kostenId })) };
  await bildSur("r07-a11-nettoyage-00-avant.jpeg");

  for (const b of bestellungen) {
    const clicOk = await page.evaluate((artNom, bid) => {
      const rows = [...document.querySelectorAll("table.tbl tbody tr")].filter((r) => (r.innerText || "").includes(artNom));
      // Ligne de Bestellung : distincte de la ligne d'article (celle-ci a une colonne "Lieferant"/statut, pas de "Stück").
      const tr = rows.find((r) => !(r.innerText || "").includes("Stück"));
      if (!tr) return false;
      const btn = [...tr.querySelectorAll("button.linkbtn")].find((x) => (x.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM, b.id);
    rapport.etapes.push({ pas: "clic_supprimer_bestellung_" + b.id, ok: clicOk });
    if (clicOk) {
      await stabil(page, { minMs: 300 });
      const conf = await confirmerModal(page, "löschen") || await confirmerModal(page, "OK");
      rapport.etapes.push({ pas: "confirme_supprimer_bestellung_" + b.id, ok: conf });
      await stabil(page, { minMs: 500 });
    }
  }

  if (artikel) {
    const clicArtOk = await page.evaluate((nom) => {
      const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
      if (!tr) return false;
      const btn = [...tr.querySelectorAll("button.linkbtn")].find((x) => (x.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM);
    rapport.etapes.push({ pas: "clic_supprimer_artikel", ok: clicArtOk });
    if (clicArtOk) {
      await stabil(page, { minMs: 300 });
      const conf = await confirmerModal(page, "löschen") || await confirmerModal(page, "OK");
      rapport.etapes.push({ pas: "confirme_supprimer_artikel", ok: conf });
      await stabil(page, { minMs: 500 });
    }
  }

  await bildSur("r07-a11-nettoyage-01-apres.jpeg");
  const apres = await lireVerwaltung(page);
  rapport.final = {
    artikel_absent: !(apres.psaArtikel || []).some((a) => a.name === ARTIKEL_NOM),
    bestellung_absente: !(apres.psaBestellungen || []).some((b) => b.artikelId === (artikel || {}).id),
    kosten_absente: !(apres.kostenPositionen || []).some((k) => (k.bezeichnung || "").includes(ARTIKEL_NOM)),
  };
  rapport.verdict = Object.values(rapport.final).every(Boolean) ? "NETTOYE" : "RESTE_A_NETTOYER";
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  if (nav) { try { await nav.close(); } catch {} }
}
