// ============================================================
//  V10 · R07 — A1 (droits du lieu), v3. Reprend r07-a1-droits-dokumente-
//  probe.mjs (K-0112/K-0113 : verdict A_EXAMINER, "bouton bascule Pflicht
//  introuvable" pour verwaltung) avec UNE seule correction de methode :
//  un POLL RESEAU STABLE (deux lectures identiques de suite, jusqu'a 8s)
//  apres chaque ecriture, au lieu d'un delai fixe de 500ms. Le diagnostic
//  v2 (r07-a1-pflicht-bouton-diagnose.mjs) a deja montre que la creation
//  d'un Dokumenttyp peut mettre plusieurs secondes a devenir visible au
//  re-GET meme dans la MEME session — jamais mesure au dela de 4s avant
//  ce tick. Verite serveur (service_role, hors app) confirmee separement :
//  l'ecriture laissee par v2 avait bien atterri en base (juste lente a
//  se relire). Ce tick tranche si le meme delai suffit pour boucler toute
//  la chaine creation->Pflicht->retour->suppression sous verwaltung.
//
//  Usage : node scripts/v10/oeil/r07-a1-droits-dokumente-probe-v3.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const TYP_NOM = "P-R07-A1-KETTE-PRUEFTYP";
const VUES_PERSONAL = ["Dokumente & Scheine", "Schulungen", "Urlaub", "Kosten", "PSA & Kleidung", "Medizin. Unterlagen"];
const ATTENDU = { master: true, chefin: true, verwaltung: true, lohn: false, einsatzleiter: false };

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

async function pause(ms) { await new Promise((s) => setTimeout(s, ms)); }

async function naviLancen(marke) {
  for (let essai = 1; essai <= 5; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
        userDataDir: join(tmpdir(), "v10-r07-a1v3-" + marke + "-" + process.pid + "-" + essai),
        args: ["--no-first-run", "--no-sandbox"],
        defaultViewport: { width: 1440, height: 1000 },
      });
    } catch (e) {
      console.log("  lancement Chrome, essai " + essai + "/5 : " + String(e).slice(0, 110));
      await pause(6000);
    }
  }
  throw new Error("Chrome ne se lance pas apres 5 essais");
}

async function connecter(nav, mail, pw) {
  const page = await nav.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await pause(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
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
  if (!ancre) throw new Error("menu jamais rendu (ancre Mein Konto/Showroom absente)");
  return page;
}

async function lireMenu(page) {
  return page.evaluate((vues) => {
    const boutons = [...document.querySelectorAll(".side-nav button")].map((b) => (b.innerText || "").trim());
    const presents = vues.filter((v) => boutons.includes(v));
    return { boutons_total: boutons.length, vues_presentes: presents, vues_absentes: vues.filter((v) => !presents.includes(v)) };
  }, VUES_PERSONAL);
}

async function lireReseauVerwaltung(page) {
  return page.evaluate(async () => {
    try {
      const rep = await window.storage.get("state:verwaltung", true);
      if (!rep || !rep.value) return { recu: false };
      const v = JSON.parse(rep.value);
      const typesMedicaux = new Set((v.dokumentTypen || []).filter((t) => t.kategorie === "medizinisch").map((t) => t.id));
      const docsMedicaux = (v.maDokumente || []).filter((d) => typesMedicaux.has(d.typId) && !d.deletedAt);
      return {
        recu: true, signes: rep.value.length,
        dokumentTypenAnzahl: (v.dokumentTypen || []).length, maDokumenteAnzahl: (v.maDokumente || []).length,
        medizinischZugriffeAnzahl: (v.medizinischZugriffe || []).length, dokumentsMedicauxLisibles: docsMedicaux.length,
        exempleDocMedical: docsMedicaux[0] ? { mitarbeiterId: docsMedicaux[0].mitarbeiterId, typId: docsMedicaux[0].typId, ablaufAm: docsMedicaux[0].ablaufAm } : null,
      };
    } catch (e) { return { recu: false, erreur: String(e).slice(0, 200) }; }
  });
}

/** POLL STABLE : jusqu'a maxMs, deux lectures reseau consecutives egales
 *  sur (typPresent,typPflicht,total) avant de conclure. */
async function lireStorageStable(page, maxMs = 8000) {
  let avant = null, calme = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const now = await page.evaluate(async (nomTyp) => {
      const repV = await window.storage.get("state:verwaltung", true);
      const v = repV && repV.value ? JSON.parse(repV.value) : {};
      const typ = (v.dokumentTypen || []).find((t) => t.name === nomTyp);
      return { dokumentTypenAnzahl: (v.dokumentTypen || []).length, typPresent: !!typ, typPflicht: typ ? !!typ.pflicht : null };
    }, TYP_NOM);
    const soit = JSON.stringify(now);
    calme = (soit === avant) ? calme + 1 : 0;
    avant = soit;
    if (calme >= 2) return { ...now, tempsMs: Date.now() - t0, stable: true };
    await pause(300);
  }
  return { ...JSON.parse(avant), tempsMs: maxMs, stable: false };
}

async function lireGesperrt(page) {
  return page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("WER IST NICHT PLANBAR"));
    const items = sec ? [...sec.querySelectorAll(".kf-item")] : [];
    return { gesperrt_total: items.length, gesperrt_avec_motif_typ: items.filter((it) => (it.innerText || "").includes(nomTyp)).length };
  }, TYP_NOM);
}

async function ouvrirDokumente(page) {
  const okGrp = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-grp-h")].find((e) => (e.innerText || "").includes("PERSONAL"));
    if (!b) return false; b.click(); return true;
  });
  if (!okGrp) throw new Error("groupe PERSONAL & KOSTEN introuvable pour verwaltung");
  await pause(300);
  const okItem = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".side-nav button")].find((e) => (e.innerText || "").trim() === "Dokumente & Scheine");
    if (!b) return false; b.click(); return true;
  });
  if (!okItem) throw new Error("bouton Dokumente & Scheine introuvable pour verwaltung");
  await pause(800);
}

async function purgerResidu(page) {
  const avant = await lireStorageStable(page, 4000);
  if (!avant.typPresent) return avant;
  const purge = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    const tr = sec ? [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp)) : null;
    if (!tr) return "ligne introuvable";
    const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return "bouton loeschen introuvable";
    btn.click(); return null;
  }, TYP_NOM);
  if (purge) throw new Error("purge preliminaire : " + purge);
  await pause(500);
  await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (btn && !btn.disabled) btn.click();
  });
  const apres = await lireStorageStable(page, 8000);
  if (apres.typPresent) throw new Error("purge preliminaire n'a jamais atteint le storage");
  return apres;
}

async function creerTyp(page) {
  const okOuvrir = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "＋ Typ");
    if (!b) return false; b.click(); return true;
  });
  if (!okOuvrir) throw new Error("clic '＋ Typ' a echoue");
  await pause(300);
  const nomOk = await page.evaluate((nom) => {
    const inp = document.querySelector(".kf-item.blau input.inp");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true })); return true;
  }, TYP_NOM);
  if (!nomOk) throw new Error("saisie du nom du type a echoue");
  const katOk = await page.evaluate(() => {
    const sel = document.querySelector(".kf-item.blau select");
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "sonstiges"); sel.dispatchEvent(new Event("change", { bubbles: true })); return true;
  });
  if (!katOk) throw new Error("selection Kategorie 'sonstiges' a echoue");
  const saveOk = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((e) => (e.innerText || "").trim() === "Speichern");
    if (!b) return false; b.click(); return true;
  });
  if (!saveOk) throw new Error("clic 'Speichern' (creation type) a echoue");
  // Attend la FERMETURE du formulaire (preuve de succes cote UI), jusqu'a 8s.
  let ferme = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 8000 && !ferme) {
    ferme = await page.evaluate(() => !document.querySelector(".kf-item.blau input.inp"));
    if (!ferme) await pause(300);
  }
  return { formulaireFermeMs: ferme ? Date.now() - t0 : null };
}

async function basculerPflicht(page) {
  let clique = false, tentative = 0;
  let dernierMotif = null;
  while (!clique && tentative < 10) {
    tentative += 1;
    const ok = await page.evaluate((nomTyp) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
      if (!sec) return "section introuvable";
      const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
      if (!tr) return "ligne introuvable";
      const btn = tr.querySelectorAll("td")[2].querySelector("button");
      if (!btn) return "bouton introuvable";
      btn.click(); return true;
    }, TYP_NOM);
    if (ok === true) { clique = true; break; }
    dernierMotif = ok;
    await pause(500);
  }
  if (!clique) throw new Error("bascule Pflicht : " + dernierMotif + " (apres " + tentative + " tentatives)");
  return { tentatives: tentative };
}

async function supprimerTyp(page) {
  let clicOk = false, tentative = 0, motif = null;
  while (!clicOk && tentative < 10) {
    tentative += 1;
    const ok = await page.evaluate((nomTyp) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
      if (!sec) return "section introuvable";
      const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
      if (!tr) return "ligne introuvable";
      const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return "bouton loeschen introuvable";
      btn.click(); return true;
    }, TYP_NOM);
    if (ok === true) { clicOk = true; break; }
    motif = ok;
    await pause(500);
  }
  if (!clicOk) throw new Error("suppression : " + motif);
  await pause(400);
  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false; btn.click(); return true;
  });
  if (!confirmeOk) throw new Error("confirmation de suppression impossible");
}

const pw = geheimnis();
const rapport = { am: new Date().toISOString(), roles: {} };
let rouges = 0;

for (const drole of Object.keys(ATTENDU)) {
  const r = ROLLEN.find((x) => x.drole === drole);
  const nav = await naviLancen(drole);
  const detail = { attendu_menu: ATTENDU[drole] };
  try {
    const page = await connecter(nav, r.mail, pw);
    detail.menu = await lireMenu(page);
    const menuOk = ATTENDU[drole] ? detail.menu.vues_presentes.length === VUES_PERSONAL.length : detail.menu.vues_presentes.length === 0;
    detail.menu_ok = menuOk;
    detail.reseau = await lireReseauVerwaltung(page);

    if (drole === "verwaltung") {
      await ouvrirDokumente(page);
      const avantStorage = await purgerResidu(page);
      const avantGesperrt = await lireGesperrt(page);
      await page.screenshot({ path: join(repo, "r07-a1-v3-verwaltung-01-avant.jpeg"), type: "jpeg", quality: 70 });

      const creation = await creerTyp(page);
      const apresCreation = await lireStorageStable(page);
      const pflicht1 = await basculerPflicht(page);
      const apresPflicht = await lireStorageStable(page);
      const apresPflichtGesperrt = await lireGesperrt(page);
      await page.screenshot({ path: join(repo, "r07-a1-v3-verwaltung-02-apres-pflicht.jpeg"), type: "jpeg", quality: 70 });

      const pflicht2 = await basculerPflicht(page);
      const apresRetour = await lireStorageStable(page);
      const apresRetourGesperrt = await lireGesperrt(page);

      await supprimerTyp(page);
      const finalStorage = await lireStorageStable(page);
      const finalGesperrt = await lireGesperrt(page);
      await page.screenshot({ path: join(repo, "r07-a1-v3-verwaltung-03-apres-suppression.jpeg"), type: "jpeg", quality: 70 });

      detail.chaine = { creation, pflicht1, pflicht2 };
      detail.ecriture = {
        creation_ok: apresCreation.typPresent && apresCreation.typPflicht === false,
        pflicht_bloque_ok: apresPflicht.typPflicht === true && apresPflichtGesperrt.gesperrt_avec_motif_typ === apresPflichtGesperrt.gesperrt_total && apresPflichtGesperrt.gesperrt_total > avantGesperrt.gesperrt_total,
        retour_debloque_ok: apresRetour.typPflicht === false && apresRetourGesperrt.gesperrt_total === avantGesperrt.gesperrt_total,
        suppression_ok: !finalStorage.typPresent && finalStorage.dokumentTypenAnzahl === avantStorage.dokumentTypenAnzahl && finalGesperrt.gesperrt_total === avantGesperrt.gesperrt_total,
      };
      detail.temps = { apresCreation: apresCreation.tempsMs, apresPflicht: apresPflicht.tempsMs, apresRetour: apresRetour.tempsMs, finalStorage: finalStorage.tempsMs };
    }

    const verdict = detail.menu_ok && (drole !== "verwaltung" || Object.values(detail.ecriture).every(Boolean)) ? "vert " : "ROUGE";
    detail.verdict = verdict;
    if (verdict === "ROUGE") rouges += 1;
    console.log(`  ${verdict} ${drole.padEnd(14)} menu:${detail.menu.vues_presentes.length}/${VUES_PERSONAL.length} reseau_recu:${detail.reseau.recu} docs_medicaux_lisibles:${detail.reseau.dokumentsMedicauxLisibles ?? "-"}`);
  } catch (e) {
    detail.erreur = String((e && e.message) || e);
    detail.verdict = "ROUGE";
    rouges += 1;
    console.log(`  ROUGE ${drole} — ${detail.erreur}`);
  } finally {
    rapport.roles[drole] = detail;
    await nav.close().catch(() => {});
  }
}

rapport.verdict = rouges === 0 ? "VERT" : "A_EXAMINER";
console.log(JSON.stringify(rapport, null, 2));
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R07-A1-DROITS-DOKUMENTE-PROBE-V3.json"), JSON.stringify(rapport, null, 1), "utf8");
process.exit(rouges === 0 ? 0 : 1);
