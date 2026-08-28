// ============================================================
//  V10 · R01 · A12 (LE TEMPS) — LE DERNIER BORD OUVERT : UNE SCHICHT A
//  CHEVAL SUR MINUIT, AU BORD DU MOIS.
//
//  DEJA MIS DE COTE DEUX FOIS POUR SATURATION MACHINE (K-0174/K-0175,
//  K-0176-K-0177 puis re-verifications sans tentative, KAMPAGNE-
//  STAND.json revier_stand.R01). CE TICK MESURE LA MACHINE AVANT TOUT
//  GESTE (0 chrome.exe concurrent, contre 7-20 lors des echecs
//  precedents) puis lance un canary de connexion (r01-a12-canary.mjs,
//  8,4 s pour se connecter — contre des timeouts de 60 s+ auparavant) :
//  la classe de blocage a disparu, la tentative reprend.
//
//  LE FAIT CHERCHE (recon deja ecrite par le tick precedent, non
//  rejouee) : src/lib/lohn.js attribue toute la duree d'une Schicht au
//  jour DECLARE du Kasten (monthKey(e.date)) et calcule la duree avec
//  `if(brut<=0)brut+=1440` quand l'heure de fin est plus petite que
//  l'heure de debut — donc une Schicht 23:00→07:00 posee sur le DERNIER
//  jour d'un mois devrait compter ENTIEREMENT dans CE mois, et ne rien
//  laisser dans le mois suivant. Ce tick le MESURE a l'ecran, il ne le
//  corrige pas (mandat de mesure).
//
//  LE JOUR CHOISI : lundi 31.08.2026 (le 31 aout 2026 EST un lundi —
//  verifie par calcul de date, pas suppose), donc le premier jour
//  d'une semaine neuve — aucune collision avec une semaine deja semee
//  par une campagne anterieure.
//
//  SECURITE (Wortlaut 174) : une Baustelle NEUVE et dediee
//  (P-R01-A12-MITTERNACHT, jamais reutilisee par un autre TEST), un
//  seul Mitarbeiter-test (P-R01-VOLLZEIT), contexte de navigateur
//  EPHEMERE (jamais le profil partage), connexion directe par compte
//  de role (coffre DPAPI) — memes mecanismes deja prouves fiables par
//  K-0155-K-0158/K-0168-K-0169 (A7, le sous-bord 401).
//
//  Usage : node scripts/v10/oeil/r01-a12-schicht-mitternacht-monatsgrenze-probe.mjs [capture.jpeg]
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const MA = "P-R01-VOLLZEIT";
const BAUSTELLE = "P-R01-A12-MITTERNACHT";
const MONTAG = "2026-08-31";
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const dit = (k, v) => console.log(k + " :: " + JSON.stringify(v));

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
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  return dedans;
}

const setzeInput = (sel, wert) => {
  const el = document.querySelector(sel);
  if (!el) return false;
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, wert);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (el.blur) el.blur();
  return el.value === wert;
};

async function verlauf(page) {
  const t0 = Date.now();
  const role = ROLLEN.find((r) => r.drole === "master");
  const pw = geheimnis();
  const konsole = [];
  page.on("console", (m) => konsole.push(m.text()));

  const ok = await anmelden(page, role.mail, pw);
  dit("connexion_ok", ok);
  if (!ok) return { verdict: "BLOQUE", motif: "connexion" };

  let sideNavPret = false;
  for (let i = 0; i < 30 && !sideNavPret; i++) {
    await warten(700);
    sideNavPret = await page.evaluate(() => !!document.querySelector(".side-nav"));
  }
  dit("side_nav_pret", sideNavPret);
  if (!sideNavPret) return { verdict: "BLOQUE", motif: "side-nav n'apparait pas apres connexion" };

  {
    // ---------- 1) WOCHENPLAN : atteindre/creer la semaine du 31.08.2026 ----------
    let toolbarPret = false;
    for (let essai = 0; essai < 3 && !toolbarPret; essai++) {
      await klickText(page, "Wochenplan", { genau: true });
      for (let i = 0; i < 15 && !toolbarPret; i++) {
        await warten(700);
        toolbarPret = await page.evaluate(() => !!document.querySelector(".plan-toolbar"));
      }
    }
    dit("wochenplan_rendu", toolbarPret);
    if (!toolbarPret) return { verdict: "BLOQUE", motif: "Wochenplan ne se rend pas" };

    const dateReglee = await page.evaluate(setzeInput, ".addweek input[type=date]", MONTAG);
    dit("date_addweek_reglee", dateReglee);
    await klickText(page, "+ Woche");
    await warten(1500);

    const semaineOk = await page.evaluate(() => {
      const sel = document.querySelector(".wp select");
      if (!sel) return false;
      const opt = [...sel.options].find((o) => /31\.08/.test(o.textContent));
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return sel.value === opt.value;
    });
    dit("semaine_31_08_selectionnee", semaineOk);
    if (!semaineOk) return { verdict: "BLOQUE", motif: "semaine du 31.08.2026 introuvable/non selectionnable" };
    await warten(800);

    // ---------- 2) LA BAUSTELLE : REPRENDRE SI DEJA POSEE, SINON LA CREER ----------
    // IDEMPOTENCE (leçon payée ce tick) : un tick precedent avait deja pose
    // et confirme (partiellement) cette Baustelle avant d'echouer sur la
    // navigation Bestätigungen — relancer addB() sans verifier aurait
    // recree un DOUBLON (deja arrive trois fois de suite avant que le
    // nettoyage par cascade ne remette le sol a plat).
    const dejaPosee = await page.evaluate((titre) =>
      [...document.querySelectorAll(".wm-card")].filter((c) => c.innerText.includes(titre)).length, BAUSTELLE);
    dit("kasten_deja_present_avant_geste", dejaPosee);

    if (dejaPosee === 0) {
      await page.evaluate(() => document.querySelector(".plan-toolbar button.btn-dark")?.click());
      let k2Pret = false;
      for (let i = 0; i < 15 && !k2Pret; i++) {
        await warten(500);
        k2Pret = await page.evaluate(() => !!document.querySelector("#k2-detail .k2-name"));
      }
      dit("kasten_ouvert", k2Pret);
      if (!k2Pret) return { verdict: "BLOQUE", motif: "le detail du Kasten ne s'ouvre pas" };

      const titreOk = await page.evaluate(setzeInput, "#k2-detail .k2-name", BAUSTELLE);
      dit("titre_baustelle_pose", titreOk);

      await page.evaluate(() => document.querySelectorAll("#k2-detail .k2-days button.daychip")[0]?.click());
      await warten(600);
      const jourOuvert = await page.evaluate(() => !!document.querySelector("#k2-detail .k2-day"));
      dit("lundi_ouvert", jourOuvert);
      if (!jourOuvert) return { verdict: "BLOQUE", motif: "le jour Lundi ne s'active pas" };

      const zeitAvant = await page.evaluate(() => document.querySelector("#k2-detail .k2-day .k2-in.t")?.value);
      dit("uhrzeit_par_defaut", zeitAvant);
      const zeitOk = await page.evaluate(setzeInput, "#k2-detail .k2-day .k2-in.t", "23:00-07:00");
      dit("uhrzeit_23_07_posee", zeitOk);

      await page.evaluate(() => document.querySelector("#k2-detail .k2-day .btn-addp")?.click());
      await warten(600);
      const ligneOuverte = await page.evaluate(() => !!document.querySelector("#k2-detail .k2-team tbody tr"));
      dit("ligne_mitarbeiter_ouverte", ligneOuverte);
      if (!ligneOuverte) return { verdict: "BLOQUE", motif: "aucune ligne Mitarbeiter apres + Mitarbeiter" };

      const fonctionParDefaut = await page.evaluate(() => document.querySelector("#k2-detail .k2-team tbody tr td:nth-child(1) select")?.value);
      dit("fonction_par_defaut", fonctionParDefaut);

      const nomPose = await page.evaluate(setzeInput, "#k2-detail .k2-team tbody tr td:nth-child(2) input", MA);
      dit("nom_ecrit_dans_le_champ", nomPose);
      await warten(1200);
      const nomTient = await page.evaluate(() => document.querySelector("#k2-detail .k2-team tbody tr td:nth-child(2) input")?.value);
      dit("nom_apres_reaction_app", nomTient);

      const refusToast = await page.evaluate(() => {
        const ts = [...document.querySelectorAll(".toast")];
        const t = ts[ts.length - 1];
        return t ? t.innerText : null;
      });
      dit("dernier_toast_apres_affectation", refusToast);

      if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-1-kasten-" + process.argv[2]), type: "jpeg", quality: 70 });

      if (!nomTient || nomTient !== MA) return { verdict: "REFUSE_A_LA_SAISIE", motif: refusToast || "nom non retenu", uhrzeit: zeitOk };

      await page.evaluate(() => document.querySelector("#k2-detail .k2-close")?.click());
      await warten(800);
    }

    // ---------- 3) BESTAETIGUNG : Ruckmeldung erfassen -> Validieren ----------
    // LECON (ce tick, DOM dumpe en direct) : chaque entree de menu est
    // <button><svg/><span>Label</span>{badge>0&&<i class=badge>N</i>}</button>
    // — un badge nombre COLLE au label rend klickText({genau:true}) aveugle
    // (« Bestätigungen1 » != « Bestätigungen »), et sans genau, le tri par
    // longueur de klickText a deja mordu une fois sur un autre bouton court.
    // On cible donc le <span> EXACT, jamais le bouton entier ni son badge :
    // .side-grp-h pour le groupe (accordeon, TOUJOURS dans le DOM, juste
    // masque par CSS quand ferme), .side-grp-items button pour l'entree.
    await page.evaluate(() => {
      const h = [...document.querySelectorAll(".side-grp-h")]
        .find((x) => ((x.querySelector("span") || {}).textContent || "").trim() === "KOMMUNIKATION");
      if (h) h.click();
    });
    await warten(700);
    let ubPret = false;
    for (let essai = 0; essai < 4 && !ubPret; essai++) {
      await page.evaluate(() => {
        const b = [...document.querySelectorAll(".side-grp-items button")]
          .find((x) => ((x.querySelector("span") || {}).textContent || "").trim() === "Bestätigungen");
        if (b) b.click();
      });
      for (let i = 0; i < 15 && !ubPret; i++) {
        await warten(700);
        ubPret = await page.evaluate(() => !!document.querySelector(".ub"));
      }
    }
    dit("bestaetigungen_rendu", ubPret);
    if (!ubPret) {
      const diag = await page.evaluate(() => ({
        titre: document.title,
        sideNav: !!document.querySelector(".side-nav"),
        texteMenu: [...document.querySelectorAll(".side-nav *")].map((e) => (e.innerText || "").trim()).filter(Boolean).slice(0, 40),
        corpsExtrait: (document.body.innerText || "").slice(0, 300),
      }));
      dit("diagnostic_bestaetigungen_absent", diag);
      if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-diag-" + process.argv[2]), type: "jpeg", quality: 70 });
      return { verdict: "BLOQUE", motif: "Bestätigungen ne se rend pas" };
    }

    const zeileOuverte = await page.evaluate((ma) => {
      const rows = [...document.querySelectorAll(".ub-row")];
      const row = rows.find((r) => (r.querySelector(".ub-name b") || {}).textContent === ma);
      if (!row) return "absent";
      const btn = [...row.querySelectorAll("button")].find((b) => /Rückmeldung erfassen/.test(b.textContent));
      if (!btn) return "sans_bouton";
      btn.click();
      return "ok";
    }, MA);
    dit("panneau_rueckmeldung_ouvert", zeileOuverte);
    if (zeileOuverte !== "ok") return { verdict: "BLOQUE", motif: "ligne " + MA + " introuvable dans WER HAT NICHT BESTÄTIGT: " + zeileOuverte };
    await warten(600);

    await page.evaluate(setzeInput, ".ub-erf input.inp", "Sonde R01 A12 — Schicht à cheval sur minuit/mois, semis de campagne");
    const bestaetigt = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".ub-erf .bst-ok")].find((b) => /Ganze Woche bestätigt/.test(b.textContent));
      if (!btn || btn.disabled) return false;
      btn.click();
      return true;
    });
    dit("ganze_woche_bestaetigt_clique", bestaetigt);
    if (!bestaetigt) return { verdict: "BLOQUE", motif: "bouton 'Ganze Woche bestätigt' absent ou desactive" };
    await warten(1500);

    const valide = await page.evaluate((ma) => {
      const rows = [...document.querySelectorAll(".ub-rk")];
      const row = rows.find((r) => (r.querySelector(".ub-rk-main b") || {}).textContent === ma);
      if (!row) return "absent";
      const btn = [...row.querySelectorAll("button")].find((b) => /Validieren.*übernehmen/.test(b.textContent));
      if (!btn) return "sans_bouton";
      btn.click();
      return "ok";
    }, MA);
    dit("validierung_einsatzleitung", valide);
    if (valide !== "ok") return { verdict: "BLOQUE", motif: "ligne " + MA + " introuvable dans VALIDIERUNG EINSATZLEITUNG: " + valide };
    await warten(1500);

    if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-2-bestaetigt-" + process.argv[2]), type: "jpeg", quality: 70 });

    // ---------- 4) LECTURE : Nachweis d'aout ET de septembre pour P-R01-VOLLZEIT ----------
    const versNachweis = async () => {
      await klickText(page, "Lohn");
      await warten(1200);
      await klickText(page, "Lohn (automatisch)", { genau: true });
      await warten(1200);
      await klickText(page, "Nachweis", { genau: true });
      for (let i = 0; i < 12; i++) {
        await warten(700);
        const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
          .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
        if (ok) return true;
      }
      return false;
    };
    const nachweisPret = await versNachweis();
    dit("nachweis_rendu", nachweisPret);
    if (!nachweisPret) return { verdict: "BLOQUE", motif: "Nachweis ne se rend pas" };

    await page.evaluate((ma) => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const sel = s.querySelector(".kf-lt-akt select");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, ma);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }, MA);
    await warten(1000);

    const lireJournalier = (monatCible) => page.evaluate((monatCible) => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      if (!s) return null;
      const sels = s.querySelectorAll(".kf-lt-akt select");
      const monatSel = sels[1];
      const options = monatSel ? [...monatSel.querySelectorAll("option")].map((o) => o.value) : [];
      if (monatCible && options.includes(monatCible)) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(monatSel, monatCible);
        monatSel.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return { options };
    }, monatCible);

    const aoutInfo = await lireJournalier("2026-08");
    dit("mois_disponibles_avant_choix_aout", aoutInfo && aoutInfo.options);
    await warten(1200);

    const lireTableauEtGesamt = () => page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
      const tr = panel ? [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt") : null;
      const gesamt = tr ? tr.querySelectorAll("td")[tr.querySelectorAll("td").length - 1].innerText.trim() : null;
      const journalier = [...s.querySelectorAll(".table-scroll table")].find((t) => {
        const th = t.querySelector("thead th");
        return th && th.innerText.trim().toUpperCase() === "TAG";
      });
      const lignes = journalier ? [...journalier.querySelectorAll("tbody tr")].map((r) => [...r.querySelectorAll("td")].map((td) => td.innerText.trim())) : null;
      return { gesamt, lignes };
    });

    const aoutTableau = await lireTableauEtGesamt();
    dit("aout_2026_gesamt_et_lignes", aoutTableau);

    await lireJournalier("2026-09");
    await warten(1200);
    const septTableau = await lireTableauEtGesamt();
    dit("septembre_2026_gesamt_et_lignes", septTableau);

    if (process.argv[2]) await page.screenshot({ path: join(repo, "docs", "AUTOPILOT", "V10", "v10-r01-a12-3-nachweis-" + process.argv[2]), type: "jpeg", quality: 70 });

    const ligneAout31 = aoutTableau && aoutTableau.lignes ? aoutTableau.lignes.find((l) => /31\./.test(l[0] || "")) : null;
    const septALaLigne = septTableau && septTableau.lignes ? septTableau.lignes.some((l) => /^0?1\./.test(l[0] || "")) : false;
    const septHasNaN = septTableau && septTableau.gesamt ? /NaN|undefined/i.test(septTableau.gesamt) : false;

    return {
      verdict: "MESURE",
      ligne_31_08_dans_aout: ligneAout31,
      aout_gesamt: aoutTableau && aoutTableau.gesamt,
      septembre_gesamt: septTableau && septTableau.gesamt,
      septembre_porte_une_ligne_le_01: septALaLigne,
      septembre_nan_ou_undefined: septHasNaN,
      erreurs_console: konsole.filter((l) => /error|Error/.test(l)).slice(0, 10),
      ms_total: Date.now() - t0,
    };
  }
}

async function main() {
  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1500, height: 1050 },
  });
  let sortie;
  try {
    const ctx = await nav.createBrowserContext();
    const page = await ctx.newPage();
    sortie = await verlauf(page);
  } catch (e) {
    sortie = { verdict: "ERREUR", motif: String(e).slice(0, 500) };
  } finally {
    await nav.close();
  }
  dit("VERDICT", sortie);
  process.exitCode = sortie.verdict === "MESURE" ? 0 : 1;
}

main().catch((e) => { console.error("ERREUR", String(e).slice(0, 500)); process.exitCode = 2; });
