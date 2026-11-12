// ============================================================
//  V10 · R12 — TEST 74 (complement) — FAHRTEN JE FAHRZEUG : la colonne
//  "Quelle" est-elle prouvée AILLEURS en production (un vehicule avec
//  au moins une fahrt reelle) ? Sonde LECTURE SEULE, aucune ecriture.
//
//  Motif : le premier passage (r12-test74-ereignisse-kosten-fahrten-
//  probe.mjs) a lu P-R12-FLOTTE seul, qui n'a aucune fahrt (0 Einsatzplan
//  "mit Auto", 0 Kraftstoff-Anfrage genehmigt) — la table (et donc son
//  en-tete "Quelle") ne se rend QUE si fahrten.length > 0 (code :
//  FuhrparkBereich.jsx, FahrtenTab). Un ROUGE issu de la ne prouve rien :
//  ce complement regarde TOUS les vehicules, periode "Alle", pour voir
//  si le mecanisme est visible ailleurs.
//
//  ------------------------------------------------------------
//  03.09.2026 — CE QUE CE TICK A CORRIGE DANS L'INSTRUMENT.
//
//  1) LA CECITE DE CASSE (lecon K-0098). `enTetes.includes("Quelle")` etait
//     FAUX sur un ecran parfait : innerText applique le text-transform:
//     uppercase du CSS, et l'en-tete se lit « QUELLE ». La sonde soeur
//     r12-test74-rejeu-lecture-probe.mjs avait deja paye cette lecon ; celle-ci
//     la portait encore. La comparaison se fait desormais SANS CASSE.
//  2) L'ECLUSE DU NAVIGATEUR (decision de le propriétaire du 29.08) manquait : ce
//     lanceur figurait a la liste gelee LANCEURS-SANS-ECLUSE.json parce qu'il
//     est ne avant la regle. Cette liste "ne doit que retrecir" — il prend
//     l'ecluse comme les lanceurs neufs, et la rend TOUJOURS (finally).
//  3) UN COMPTEUR D'ECRITURES. L'en-tete promettait « aucune ecriture » sans
//     rien mesurer : une sonde de lecture qui ecrit est une sonde qui ment.
//     Les PATCH/POST app_state sont comptes et le verdict s'y arrete.
//  4) Les erreurs console sont relevees (elles etaient jetees).
//  5) L'attente dupliquee `new Promise(setTimeout)` cede la place a `warten`
//     de scripts/v10/gemeinsam.mjs — un seul helper, un seul endroit.
//
//  Aucune date n'est gravee ici : la periode lue est « Alle », donc la sonde
//  ne depend d'aucun mois et n'a pas a reculer dans la barre des mois.
//
//  Usage : node scripts/v10/oeil/r12-test74-fahrten-quelle-scan-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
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

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

// L'ECLUSE : un seul Chrome a la fois, sous un nom unique par processus.
const MOI_CHROME = `r12-test74-scan-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), lectureSeule: true, fehler: null };
const ecritures = [];
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  // Une sonde de lecture qui ecrit est une sonde qui ment : le compteur doit
  // finir a ZERO, et le verdict le dit (ajout du 03.09).
  page.on("request", (r) => {
    const m = r.method();
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(r.url())) {
      ecritures.push({ methode: m, url: r.url().slice(0, 160) });
    }
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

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

  const surFahrten = await klickText(page, "Fahrten je Fahrzeug");
  if (!surFahrten) throw new Error("menu 'Fahrten je Fahrzeug' introuvable");
  await warten(1000);
  if (!await klickText(page, "Alle", { genau: true })) {
    // 03.09 : l'ancien code cliquait « Alle » sans regarder le retour. Si le
    // segment n'est pas la, la sonde lit la periode « Tag » en croyant lire
    // « Alle » et conclut a un vide qui n'existe pas. Un ecran non pose se dit.
    throw new Error("segment de periode 'Alle' introuvable — la lecture porterait sur une autre periode");
  }
  await warten(1200);
  rapport.periodeLue = await page.evaluate(() => {
    const seg = document.querySelector(".seg2 button.on");
    const chip = document.querySelector("section.sec .kf-chip.grau");
    return { boutonActif: seg ? seg.innerText.trim() : null, zeitraumChip: chip ? chip.innerText.trim() : null };
  });

  rapport.vehicules = await page.evaluate(() => {
    const sections = [...document.querySelectorAll("section.sec")].slice(1); // 0 = le récap global
    return sections.map((s) => {
      const titre = (s.querySelector(".sec-t")?.innerText || "").trim();
      const table = s.querySelector("table.tbl");
      const enTetes = table ? [...table.querySelectorAll("th")].map((th) => th.innerText.trim()) : [];
      const lignes = table
        ? [...table.querySelectorAll("tbody tr")].map((tr) =>
            [...tr.querySelectorAll("td")].map((td) => td.innerText.replace(/\s+/g, " ").trim()))
        : [];
      const hint = s.querySelector(".hint")?.innerText.trim() || null;
      // SANS CASSE (lecon K-0098) : le CSS rend l'en-tete « QUELLE ».
      return {
        titre,
        quelleColonnePresente: enTetes.some((t) => t.toLowerCase() === "quelle"),
        enTetes, lignes: lignes.slice(0, 5), hint,
      };
    });
  });
  rapport.totalVehicules = rapport.vehicules.length;
  rapport.vehiculesAvecFahrten = rapport.vehicules.filter((v) => v.lignes.length > 0).length;
  rapport.ecrituresAppState = ecritures.length;
  rapport.erreursConsole = console_.slice(0, 20);
  await page.screenshot({ path: join(repo, "r12-test74-D-fahrten-scan-alle.jpeg"), type: "jpeg", quality: 80, fullPage: true });

  const preuveQuelle = rapport.vehicules.find((v) => v.quelleColonnePresente && v.lignes.length > 0);
  const sansEcriture = ecritures.length === 0;
  rapport.verdict = !sansEcriture
    ? `ROUGE (instrument) — sonde de LECTURE, et pourtant ${ecritures.length} ecriture(s) app_state emise(s) : la mesure ne vaut rien tant que ce n'est pas explique.`
    : preuveQuelle
      ? `VERT (complement) — la colonne "Quelle" est prouvée ailleurs en production : ${preuveQuelle.titre}, ${preuveQuelle.lignes.length} ligne(s) lue(s), valeurs de source réellement affichées (⛽ Anfrage / 🗓 Einsatzplan). Le vide sur P-R12-FLOTTE (0 fahrt) n'est pas un défaut : la table ne se rend que si fahrten.length > 0 (code lu, comportement volontaire).`
      : `NEUTRE — aucun véhicule de la production ne porte de fahrt sur la période "Alle" au moment de la sonde (${rapport.totalVehicules} véhicules, 0 avec lignes) : le mécanisme "Quelle" ne peut être prouvé qu'au CODE (src/modules/fuhrpark/components/FuhrparkBereich.jsx, FahrtenTab — l'en-tête "Quelle" et la cellule ⛽ Anfrage / 🗓 Einsatzplan) et par l'état vide correct, pas par une lecture positive à l'écran ce tick.`;
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // Le sol se rend TOUJOURS : meme si nav.close() jette, l'ecluse est lachee.
  try { await nav.close(); } finally { gib("CHROME", MOI_CHROME); }
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST74-FAHRTEN-SCAN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
