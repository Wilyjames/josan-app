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
//  ADAPTATION 03.09.2026 (nuit du 02 au 03 ; 32 agents de mesure, 245
//  defauts dont 73 graves — registre K-1452..K-1524, dossier des regles
//  K-1525 clos par K-1542). QUATRE defauts de l'INSTRUMENT corriges ici,
//  aucun d'eux dans l'app :
//   ① L'ATTENTE DU BLOCAGE ETAIT FAUSSE. La sonde exigeait que
//     « WER IST NICHT PLANBAR » CROISSE des qu'un type devient Pflicht.
//     Or le regime par defaut est `nur_abgelaufen`
//     (src/modules/verwaltung/logic.js l.118-127, defaut n°181) : un type
//     Pflicht que PERSONNE ne possede ne bloque personne — l'app a
//     raison, et l'instrument la declarait ROUGE. Le regime se LIT
//     desormais dans `app:stammdaten` avant de juger, et l'attente suit
//     le regime en vigueur.
//   ② LE SOL N'ETAIT PAS RENDU. Si la bascule ou la relecture echouait
//     entre la creation et la suppression, le type jetable RESTAIT en
//     production. La chaine d'ecriture vit maintenant dans un try/finally
//     qui repurge toujours, et DIT ce que la repurge a fait.
//   ③ LE BOUTON PFLICHT ETAIT PRIS PAR SA POSITION (`td[2]`). Il se prend
//     par ce qu'il EST : le bouton de la ligne qui n'est ni ✎ ni 🗑
//     (VerwaltungBereich.jsx l.326-338) — insensible a une colonne de
//     plus et aux six langues (le libelle passe par tt).
//   ④ PROFIL CHROME (K-0997) : chemin ABSOLU sous ~/JosanV10/couloirs,
//     jamais tmpdir, et le couloir est efface apres chaque role.
//
//  Usage : node scripts/v10/oeil/r07-a1-droits-dokumente-probe-v3.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const TYP_NOM = "P-R07-A1-KETTE-PRUEFTYP";
const VUES_PERSONAL = ["Dokumente & Befähigungen", "Schulungen", "Urlaub", "Kosten", "PSA & Kleidung", "Medizin. Unterlagen"];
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

// K-0997 (29.08) : un profil Chrome se donne TOUJOURS en chemin ABSOLU sous
// ~/JosanV10/couloirs — les chemins relatifs avaient fabrique R08/ et
// UserswilfrJosanV10profil/ a la racine du depot.
const couloirDe = (marke) => join(homedir(), "JosanV10", "couloirs", "sonde-r07-a1v3-" + marke + "-" + process.pid);

async function naviLancen(marke) {
  const couloir = couloirDe(marke);
  mkdirSync(couloir, { recursive: true });
  for (let essai = 1; essai <= 5; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
        userDataDir: couloir,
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
  // 03.09 : `avant` peut valoir null si maxMs est trop court pour un seul
  // passage — JSON.parse(null) rendait « null » et la suite plantait sur
  // une propriete de null, loin de la cause. On le DIT.
  if (avant === null) return { dokumentTypenAnzahl: null, typPresent: null, typPflicht: null, tempsMs: maxMs, stable: false, jamais_lu: true };
  return { ...JSON.parse(avant), tempsMs: maxMs, stable: false };
}

/** 03.09 (defaut ① de l'en-tete) — LE REGIME DE BLOCAGE SE LIT, IL NE SE
 *  SUPPOSE PAS. `app:stammdaten` n'est couvert par aucune serrure de
 *  LECTURE (etabli par le n370, K-0103) : la session verwaltung le lit
 *  comme l'app. Regime absent/inconnu => le standard `nur_abgelaufen`,
 *  exactement comme dokumentRegel() (logic.js l.124-127). */
async function lireRegel(page) {
  return page.evaluate(async () => {
    try {
      const rep = await window.storage.get("app:stammdaten", true);
      const sd = rep && rep.value ? JSON.parse(rep.value) : null;
      const r = sd && sd.dokumentRegel;
      return { lu: !!sd, regel: (r === "auch_fehlend" || r === "nur_abgelaufen") ? r : "nur_abgelaufen" };
    } catch (e) { return { lu: false, regel: null, erreur: String(e).slice(0, 200) }; }
  });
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
    const b = [...document.querySelectorAll(".side-nav button")].find((e) => (e.innerText || "").trim() === "Dokumente & Befähigungen");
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

/** 03.09 (defaut ②) — RENDRE LE SOL. Appelee dans un finally : elle ne
 *  jette JAMAIS (une erreur y masquerait la cause reelle), mais elle ne
 *  ravale rien non plus — ce qu'elle n'a pas pu effacer part au rapport. */
async function rendreLeSol(page) {
  try {
    const apres = await purgerResidu(page);
    return { rendu: !apres.typPresent, dokumentTypenAnzahl: apres.dokumentTypenAnzahl };
  } catch (e) {
    return { rendu: false, erreur: String((e && e.message) || e).slice(0, 300) };
  }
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
      // 03.09 (defaut ③) : le bouton Pflicht se prend par ce qu'il EST — le
      // seul bouton de la ligne qui ne soit ni ✎ ni 🗑 (VerwaltungBereich.jsx
      // l.326-338). Son libelle est « · » ou « ⚠ Pflicht » et passe par tt
      // (six langues) ; sa POSITION (td[2]) ne survivrait pas a une colonne.
      const btn = [...tr.querySelectorAll("button")].find((b) => {
        const t = (b.innerText || "").trim();
        return t !== "✎" && t !== "🗑";
      });
      if (!btn) return "bouton Pflicht introuvable dans la ligne";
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
  // 03.09 : un role absent de rollen-konten.mjs plantait plus loin sur
  // « r.mail de undefined » — la cause se dit ici, pas trois etapes apres.
  if (!r || !r.mail) {
    rapport.roles[drole] = { verdict: "ROUGE", erreur: "role absent de rollen-konten.mjs (rejouer rollen-konten.mjs)" };
    rouges += 1;
    console.log("  ROUGE " + drole + " — role absent de rollen-konten.mjs");
    continue;
  }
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
      const regime = await lireRegel(page);
      detail.regime = regime;
      await page.screenshot({ path: join(repo, "r07-a1-v3-verwaltung-01-avant.jpeg"), type: "jpeg", quality: 70 });

      // 03.09 (defaut ②) : entre la creation et la suppression, TOUT ce qui
      // peut echouer laissait le type jetable en production. Le sol se rend
      // desormais dans un finally, et la repurge se DIT dans le rapport.
      let typPose = false;
      try {
        const creation = await creerTyp(page);
        typPose = true;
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
        typPose = !!finalStorage.typPresent;
        const finalGesperrt = await lireGesperrt(page);
        await page.screenshot({ path: join(repo, "r07-a1-v3-verwaltung-03-apres-suppression.jpeg"), type: "jpeg", quality: 70 });

        // 03.09 (defaut ①) : l'attente SUIT le regime en vigueur.
        //  · auch_fehlend : le type Pflicht que personne ne possede bloque
        //    tout le monde — le compte CROIT et chaque bloque porte le motif.
        //  · nur_abgelaufen (standard) : un document seulement MANQUANT ne
        //    bloque personne — le compte ne bouge pas, aucun motif n'apparait.
        const bloqueAttendu = regime.regel === "auch_fehlend"
          ? apresPflichtGesperrt.gesperrt_total > avantGesperrt.gesperrt_total
            && apresPflichtGesperrt.gesperrt_avec_motif_typ === apresPflichtGesperrt.gesperrt_total
          : apresPflichtGesperrt.gesperrt_total === avantGesperrt.gesperrt_total
            && apresPflichtGesperrt.gesperrt_avec_motif_typ === 0;

        detail.chaine = { creation, pflicht1, pflicht2 };
        detail.ecriture = {
          regime_lu: regime.regel !== null,
          creation_ok: apresCreation.typPresent && apresCreation.typPflicht === false,
          pflicht_ecrit_ok: apresPflicht.typPflicht === true,
          pflicht_effet_conforme_au_regime_ok: bloqueAttendu,
          retour_debloque_ok: apresRetour.typPflicht === false && apresRetourGesperrt.gesperrt_total === avantGesperrt.gesperrt_total,
          suppression_ok: !finalStorage.typPresent && finalStorage.dokumentTypenAnzahl === avantStorage.dokumentTypenAnzahl && finalGesperrt.gesperrt_total === avantGesperrt.gesperrt_total,
        };
        detail.temps = { apresCreation: apresCreation.tempsMs, apresPflicht: apresPflicht.tempsMs, apresRetour: apresRetour.tempsMs, finalStorage: finalStorage.tempsMs };
      } finally {
        if (typPose) detail.sol_rendu = await rendreLeSol(page);
      }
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
    // La fermeture peut echouer (Chrome deja mort) : ce n'est pas une mesure,
    // mais on le DIT au lieu de l'avaler en silence.
    await nav.close().catch((e) => { detail.fermeture_navigateur = String(e).slice(0, 120); });
    // K-0997 : le couloir du role part avec lui — pas de profil orphelin.
    try { rmSync(couloirDe(drole), { recursive: true, force: true }); }
    catch (e) { detail.couloir_reste = String(e).slice(0, 120); }
  }
}

rapport.verdict = rouges === 0 ? "VERT" : "A_EXAMINER";
console.log(JSON.stringify(rapport, null, 2));
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R07-A1-DROITS-DOKUMENTE-PROBE-V3.json"), JSON.stringify(rapport, null, 1), "utf8");
process.exit(rouges === 0 ? 0 : 1);
