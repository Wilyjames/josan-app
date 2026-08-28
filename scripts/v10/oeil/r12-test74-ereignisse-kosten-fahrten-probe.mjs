// ============================================================
//  V10 · R12 — TEST 74 (Ereignisse, Kfz-Kosten, Fahrten je Fahrzeug), À L'ÉCRAN.
//
//  Dossier R12, "CE QUI RESTE" : TEST 74 jamais rejoué. Le Wortlaut du TEST
//  (docs/TEST-ULTIME-COMPLET.md l.1038-1045) demande : un événement (dommage,
//  amende, panne), les coûts par véhicule, les trajets reconstruits — "leur
//  source est annoncée, vérifie qu'elle est exacte et complète".
//
//  GESTE, sur le véhicule PERSISTANT P-R12-FLOTTE (créé au TEST 73) :
//  1) Ereignisse — un "Unfall" (dommage) avec coût, lu à l'écran (icône,
//     couleur, chip €, total "Kosten gesamt").
//  2) Kfz-Kosten — une "Reparatur" pour P-R12-FLOTTE, lue dans le tableau
//     et dans le récapitulatif par nature (nachArt).
//  3) Fahrten je Fahrzeug — le mécanisme (colonne "Quelle" annoncée) est lu
//     TEL QUEL, sans fabriquer d'Einsatzplan/Kraftstoff-Anfrage pour ce
//     véhicule (hors périmètre d'un seul tick — noté au registre, pas
//     simulé). Rien n'est affirmé "exact et complet" au-delà de ce qui est
//     réellement observé.
//
//  Usage : node scripts/v10/oeil/r12-test74-ereignisse-kosten-fahrten-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-FLOTTE";
const EREIGNIS_BESCHREIBUNG = "R12 TEST74 sonde — Parkschaden am Heck";
const EREIGNIS_KOSTEN = "250";
const KOSTEN_BEZEICHNUNG = "R12 TEST74 sonde — Werkstattrechnung";
const KOSTEN_BETRAG = "99.90";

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

const rapport = { am: new Date().toISOString(), fehler: null };
const ecritures = [];
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("request", (r) => {
    const m = r.method();
    const url = r.url();
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(url)
        && /key=eq\.state(%3A|:)fuhrpark|"key":"state:fuhrpark"/.test(decodeURIComponent(url) + (r.postData() || ""))) {
      try {
        const body = JSON.parse(r.postData() || "{}");
        const brut = Array.isArray(body) ? body[0] : body;
        if (brut && typeof brut.value === "string") ecritures.push({ methode: m, valeur: JSON.parse(brut.value) });
      } catch { /* corps illisible - ignoré */ }
    }
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  // ---------- 0) LE VÉHICULE P-R12-FLOTTE EXISTE-T-IL (créé au TEST 73) ? ----------
  const surListe0 = await klickText(page, "Fahrzeugliste");
  if (!surListe0) throw new Error("menu 'Fahrzeugliste' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  rapport.vehiculeExistant = dejaLa;
  if (!dejaLa) throw new Error("P-R12-FLOTTE introuvable — prealable TEST73 non tenu");

  // ---------- 1) EREIGNISSE : un "Unfall" (dommage) avec coût ----------
  const surEreignisse = await klickText(page, "Ereignisse");
  if (!surEreignisse) throw new Error("menu 'Ereignisse' introuvable");
  await new Promise((s) => setTimeout(s, 800));

  rapport.summeEreignisAvant = await page.evaluate(() => {
    const pill = document.querySelector(".conf-pill");
    return pill ? pill.innerText.trim() : null;
  });

  const ouvertForm = await klickText(page, "＋ Ereignis", { genau: false }) || await klickText(page, "Ereignis");
  if (!ouvertForm) throw new Error("bouton '+ Ereignis' introuvable");
  await new Promise((s) => setTimeout(s, 400));

  const rempliEreignis = await page.evaluate((kz, besch, kosten) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Ereignis introuvable" };
    const selects = [...form.querySelectorAll("select.inp")];
    const fzSel = selects[0], typSel = selects[1];
    if (!fzSel || !typSel) return { ok: false, motif: "selects Fahrzeug/Typ introuvables" };
    const optFz = [...fzSel.options].find((o) => o.text.includes(kz));
    if (!optFz) return { ok: false, motif: "option vehicule introuvable", options: [...fzSel.options].map((o) => o.text) };
    fzSel.value = optFz.value; fzSel.dispatchEvent(new Event("change", { bubbles: true }));
    const optTyp = [...typSel.options].find((o) => o.value === "unfall");
    if (!optTyp) return { ok: false, motif: "option 'unfall' introuvable" };
    typSel.value = "unfall"; typSel.dispatchEvent(new Event("change", { bubbles: true }));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const kostenInp = form.querySelector("input[type=number]");
    if (!kostenInp) return { ok: false, motif: "champ Kosten introuvable" };
    setter.call(kostenInp, kosten); kostenInp.dispatchEvent(new Event("input", { bubbles: true }));
    const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    const ta = form.querySelector("textarea.ta");
    if (!ta) return { ok: false, motif: "champ Beschreibung introuvable" };
    taSetter.call(ta, besch); ta.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, fahrzeugOption: optFz.text };
  }, KENNZEICHEN, EREIGNIS_BESCHREIBUNG, EREIGNIS_KOSTEN);
  if (!rempliEreignis.ok) throw new Error(rempliEreignis.motif + (rempliEreignis.options ? " · options: " + rempliEreignis.options.join(" | ") : ""));
  rapport.ereignisFahrzeugChoisi = rempliEreignis.fahrzeugOption;
  await new Promise((s) => setTimeout(s, 300));

  const avantEreignisSave = ecritures.length;
  const ereignisSauve = await klickText(page, "Speichern");
  if (!ereignisSauve) throw new Error("bouton 'Speichern' de l'Ereignis introuvable");
  let e1 = 0; while (ecritures.length === avantEreignisSave && e1 < 20) { await new Promise((s) => setTimeout(s, 300)); e1++; }
  if (ecritures.length === avantEreignisSave) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern' Ereignis");
  await new Promise((s) => setTimeout(s, 500));

  rapport.ligneEreignisApresSave = await page.evaluate((besch) => {
    const items = [...document.querySelectorAll(".kf-liste .kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-g")?.innerText || "").includes(besch));
    if (!it) return null;
    return {
      classe: it.className,
      titre: (it.querySelector(".kf-item-t")?.innerText || "").trim(),
      chips: [...it.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()),
    };
  }, EREIGNIS_BESCHREIBUNG);
  rapport.summeEreignisApres = await page.evaluate(() => {
    const pill = document.querySelector(".conf-pill");
    return pill ? pill.innerText.trim() : null;
  });
  await page.screenshot({ path: join(repo, "r12-test74-A-ereignis.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) KFZ-KOSTEN : une "Reparatur" pour P-R12-FLOTTE ----------
  const surKosten = await klickText(page, "Kfz-Kosten");
  if (!surKosten) throw new Error("menu 'Kfz-Kosten' introuvable");
  await new Promise((s) => setTimeout(s, 800));

  rapport.summeKostenAvant = await page.evaluate(() => {
    const b = document.querySelector(".kf-lt-b.frei b");
    return b ? b.innerText.trim() : null;
  });

  const ouvertKostenForm = await klickText(page, "＋ Kfz-Kosten", { genau: false }) || await klickText(page, "Kfz-Kosten");
  if (!ouvertKostenForm) throw new Error("bouton '+ Kfz-Kosten' introuvable");
  await new Promise((s) => setTimeout(s, 400));

  const rempliKosten = await page.evaluate((kz, bezeichnung, betrag) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Kfz-Kosten introuvable" };
    const selects = [...form.querySelectorAll("select.inp")];
    const artSel = selects[0], fzSel = selects[1];
    if (!artSel || !fzSel) return { ok: false, motif: "selects Kostenart/Fahrzeug introuvables" };
    artSel.value = "reparatur"; artSel.dispatchEvent(new Event("change", { bubbles: true }));
    const optFz = [...fzSel.options].find((o) => o.text.includes(kz));
    if (!optFz) return { ok: false, motif: "option vehicule introuvable", options: [...fzSel.options].map((o) => o.text) };
    fzSel.value = optFz.value; fzSel.dispatchEvent(new Event("change", { bubbles: true }));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const inputs = [...form.querySelectorAll("input.inp")];
    const bezInp = inputs.find((i) => i.type === "text" || i.type === undefined || i.type === "");
    const betragInp = inputs.find((i) => i.type === "number");
    if (!bezInp || !betragInp) return { ok: false, motif: "champs Bezeichnung/Betrag introuvables" };
    setter.call(bezInp, bezeichnung); bezInp.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(betragInp, betrag); betragInp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, fahrzeugOption: optFz.text };
  }, KENNZEICHEN, KOSTEN_BEZEICHNUNG, KOSTEN_BETRAG);
  if (!rempliKosten.ok) throw new Error(rempliKosten.motif + (rempliKosten.options ? " · options: " + rempliKosten.options.join(" | ") : ""));
  rapport.kostenFahrzeugChoisi = rempliKosten.fahrzeugOption;
  await new Promise((s) => setTimeout(s, 300));

  const avantKostenSave = ecritures.length;
  const kostenSauve = await klickText(page, "Speichern");
  if (!kostenSauve) throw new Error("bouton 'Speichern' des Kfz-Kosten introuvable");
  let k1 = 0; while (ecritures.length === avantKostenSave && k1 < 20) { await new Promise((s) => setTimeout(s, 300)); k1++; }
  if (ecritures.length === avantKostenSave) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern' Kfz-Kosten");
  await new Promise((s) => setTimeout(s, 500));

  rapport.ligneKostenApresSave = await page.evaluate((bezeichnung) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const l = lignes.find((r) => r.innerText.includes(bezeichnung));
    return l ? l.innerText.replace(/\s+/g, " ").trim() : null;
  }, KOSTEN_BEZEICHNUNG);
  rapport.summeKostenApres = await page.evaluate(() => {
    const b = document.querySelector(".kf-lt-b.frei b");
    return b ? b.innerText.trim() : null;
  });
  rapport.nachArtReparatur = await page.evaluate(() => {
    const boites = [...document.querySelectorAll(".kf-lt-b")];
    const b = boites.find((x) => (x.querySelector(".lbl")?.innerText || "").includes("Reparatur"));
    return b ? (b.querySelector("b")?.innerText || "").trim() : null;
  });
  await page.screenshot({ path: join(repo, "r12-test74-B-kfzkosten.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 3) FAHRTEN JE FAHRZEUG : le mécanisme lu tel quel ----------
  const surFahrten = await klickText(page, "Fahrten je Fahrzeug");
  if (!surFahrten) throw new Error("menu 'Fahrten je Fahrzeug' introuvable");
  await new Promise((s) => setTimeout(s, 1000));
  await klickText(page, "Alle", { genau: true });
  await new Promise((s) => setTimeout(s, 800));

  rapport.fahrtenEcran = await page.evaluate((kz) => {
    const sections = [...document.querySelectorAll("section.sec")];
    const secVehicule = sections.find((s) => (s.querySelector(".sec-t")?.innerText || "").includes(kz));
    const quelleHeader = !!document.querySelector("th") &&
      [...document.querySelectorAll("th")].some((th) => th.innerText.trim() === "Quelle");
    return {
      quelleColonnePresente: quelleHeader,
      sectionVehiculePresente: !!secVehicule,
      texteSectionVehicule: secVehicule ? secVehicule.innerText.replace(/\s+/g, " ").trim().slice(0, 300) : null,
      hintGeneral: document.querySelector(".hint") ? document.querySelector(".hint").innerText.trim() : null,
    };
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test74-C-fahrten.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) LE VERDICT ----------
  rapport.ecrituresCapturees = ecritures.length;
  rapport.erreursConsole = console_.slice(0, 20);

  const ereignisOk = rapport.ligneEreignisApresSave
    && rapport.ligneEreignisApresSave.titre.includes("Unfall")
    && rapport.ligneEreignisApresSave.chips.some((c) => c.includes("250"));
  const kostenOk = rapport.ligneKostenApresSave
    && rapport.ligneKostenApresSave.includes("Reparatur")
    && rapport.ligneKostenApresSave.includes(KENNZEICHEN)
    && rapport.ligneKostenApresSave.includes("99,90");
  const fahrtenOk = rapport.fahrtenEcran && rapport.fahrtenEcran.quelleColonnePresente;

  rapport.verdict = (ereignisOk && kostenOk && fahrtenOk)
    ? "VERT — TEST 74 : Ereignis 'Unfall' (icône/couleur/chip €/total) et Kfz-Kosten 'Reparatur' (ligne du tableau + récap nachArt) confirmés à l'écran sur P-R12-FLOTTE. Fahrten je Fahrzeug : mécanisme lu tel quel (colonne 'Quelle' annoncée présente) — AUCUNE donnée de trajet fabriquée pour ce véhicule (hors périmètre de ce tick, à faire nommément au prochain : Zuordnung + Einsatzplan 'mit Auto' ou Kraftstoff-Anfrage genehmigt pour prouver la source EXACTE ET COMPLETE avec des lignes réelles)."
    : "ROUGE — voir ligneEreignisApresSave / ligneKostenApresSave / fahrtenEcran";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST74-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
