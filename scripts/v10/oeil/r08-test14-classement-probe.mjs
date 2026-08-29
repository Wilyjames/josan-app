// ============================================================
//  V10 · R08 — TEST 14 : LE CLASSEMENT PAR QUALIFICATION, JOUE A L'ECRAN
//  (Wortlaut 30, RESERVE l.267 du dossier R08 : « le volet CLASSEMENT
//  de l'entree 30 n'a rien a departager avec le terrain actuel »).
//
//  CONDITION DE SORTIE ECRITE PAR LA RESERVE : semer une ligne Funktion
//  (ex. « 150 SA ») sur un jour actif de P-R08-BAUSTELLE ET une
//  qualification Sakra sur UN SEUL des six P-R01-*, puis rouvrir
//  l'Assistent — le qualifie doit sortir en tete, les cinq autres
//  doivent reculer SANS disparaitre (SCHEIN_GEWICHT = -400, jamais une
//  exclusion dure).
//
//  GESTE : role master (Stammdaten + Wochenplan dans la meme session).
//  1) Stammdaten -> Nachweise & Zertifikate : quali "Sakra-Schein" sur
//     P-R01-VOLLZEIT (maId w3a8s42, connu du prealable R07).
//  2) Wochenplan -> P-R08-BAUSTELLE -> Kasten "Samstag" -> + Mitarbeiter
//     -> Funktion "150 SA" sur la ligne neuve (aucun nom pose).
//  3) Assistent : releve brut du panneau .frei-list (comme
//     r08-test14-assistent-probe.mjs), puis lecture du message
//     "X ohne Schein ausgeblendet" / presence ou non des cinq autres.
//  4) Nettoyage : ligne Funktion retiree, quali retiree, sol relu.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const QUALI_NOM = "Sakra-Schein (R08 probe)";
const CANDIDAT_NOM = "P-R01-TEILZEIT80"; // P-R01-VOLLZEIT est deja EINGEPLANT en fixture permanente sur ce Kasten (K-0089) — jamais "libre", donc jamais classable

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label", genau = false } = {}) {
  return p.evaluate((txt, tag, genau) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && (genau ? t === txt : t.includes(txt));
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag, genau);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { avant: null, apres: null, nettoye: false, erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
  }
  if (!dedans) throw new Error("connexion master : le menu ne s'est jamais rendu");

  // ---------- 1) Stammdaten : poser la qualification ----------
  await klickTexte(page, "VERWALTUNG");
  await warten(500);
  await klickTexte(page, "Stammdaten", { genau: false });
  await warten(1200);
  const surStamm = await texte(page);
  if (!/NACHWEISE|Stammdaten/i.test(surStamm)) throw new Error("l'ecran Stammdaten ne s'est pas rendu");

  const dejaPosee = await page.evaluate((nom) => document.body.innerText.includes(nom), QUALI_NOM);
  if (!dejaPosee) {
    const zertOk = await page.evaluate((candidat, qualiNom) => {
      const hdr = [...document.querySelectorAll("*")].find((e) => (e.textContent || "").trim() === "NACHWEISE & ZERTIFIKATE JE MITARBEITER");
      const sec = hdr ? hdr.closest("section.sec") : null;
      if (!sec) return "section introuvable";
      const sel = sec.querySelector("select.inp");
      if (!sel) return "select maId introuvable";
      const opt = [...sel.options].find((o) => o.textContent.includes(candidat));
      if (!opt) return "candidat absent du select";
      sel.value = opt.value;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      const inp = sec.querySelector("input.inp[placeholder]");
      if (!inp) return "champ Bezeichnung introuvable";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, qualiNom);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return "ok";
    }, CANDIDAT_NOM, QUALI_NOM);
    if (zertOk !== "ok") throw new Error("pose de la qualification : " + zertOk);
    await warten(300);
    await bild(page, "r08-t14c-a-quali-formulaire.jpeg");
    const clic = await klickTexte(page, "Speichern", { tag: "button" });
    if (!clic) throw new Error("bouton Speichern introuvable pour la qualification");
    await warten(1000);
  }
  const qualiVisible = await page.evaluate((nom) => document.body.innerText.includes(nom), QUALI_NOM);
  constats.quali_posee = qualiVisible;
  await bild(page, "r08-t14c-b-quali-posee.jpeg");

  // ---------- 2) Wochenplan : poser la Funktion sur une ligne neuve ----------
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable");
  await warten(1200);

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);

  // Avant : etat de l'Assistent SANS la Funktion posee (temoin).
  const clic0 = await klickTexte(page, "Assistent", { tag: "button" });
  if (!clic0) throw new Error("clic Assistent (avant) a echoue");
  await warten(1000);
  const releveAvant = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    // n409 (29.08) : le temoin AVANT compte ses pastilles lui aussi. K-0190
    // avait mesure 16 pastilles avant la Funktion et 12 apres — c'est CE
    // differentiel qui prouvait le masquage, et c'est lui qu'il faut pouvoir
    // remesurer apres correctif. Un temoin qui ne rend qu'un texte tronque a
    // 1500 caracteres ne peut pas etre compare a un releve qui compte.
    const pills = [...panneau.querySelectorAll(".team-pill")];
    return { texte: panneau.innerText.slice(0, 1500),
      total_pills: pills.length,
      pills: pills.map((e) => (e.innerText || "").replace(/\n/g, " | ").trim()) };
  });
  constats.avant = releveAvant;
  await bild(page, "r08-t14c-c-assistent-avant-funktion.jpeg");
  // refermer
  await klickTexte(page, "Assistent", { tag: "button" });
  await warten(500);

  const ajoute = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button.btn-addp")].find((b) => (b.innerText || "").includes("Mitarbeiter"));
    if (!btn) return "bouton + Mitarbeiter introuvable";
    btn.click(); return "ok";
  });
  if (ajoute !== "ok") throw new Error(ajoute);
  await warten(600);

  const fnOk = await page.evaluate(() => {
    const sels = [...document.querySelectorAll("select.k2-in.cell")].filter((s) => [...s.options].some((o) => o.value.startsWith("150 ")));
    // la ligne neuve est la DERNIERE de la table du jour ouvert
    const sel = sels[sels.length - 1];
    if (!sel) return "select Funktion (150) introuvable";
    const opt = [...sel.options].find((o) => o.value.startsWith("150 "));
    if (!opt) return "option 150 SA introuvable";
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok:" + opt.value;
  });
  if (!String(fnOk).startsWith("ok")) throw new Error("pose Funktion 150 : " + fnOk);
  constats.funktion_posee = fnOk;
  await warten(500);
  await bild(page, "r08-t14c-d-funktion-150-posee.jpeg");

  // ---------- 3) Assistent, apres la Funktion ----------
  const clic = await klickTexte(page, "Assistent", { tag: "button" });
  if (!clic) throw new Error("clic Assistent (apres) a echoue");
  await warten(1000);
  await bild(page, "r08-t14c-e-assistent-apres.jpeg");

  const releveApres = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    const pills = [...panneau.querySelectorAll(".team-pill")];
    return {
      total_pills: pills.length,
      pills: pills.map((p) => (p.innerText || "").replace(/\n/g, " | ").trim()),
      texte_complet: panneau.innerText.slice(0, 2500),
    };
  });
  if (!releveApres) throw new Error("panneau .frei-list absent apres clic (apres)");
  constats.apres = releveApres;

  const contientQualifie = releveApres.texte_complet.includes(CANDIDAT_NOM);
  // n409 : DEUX vocabulaires, et on mesure les deux. Celui d'AVANT
  // (« ausgeblendet » = masques) doit avoir disparu de l'ecran ; celui
  // d'APRES (« nachgereiht » = reclasses) doit etre la, avec sa puce sur
  // chaque ligne reculee. Chercher seulement le nouveau laisserait un ecran
  // muet passer pour un ecran corrige.
  const mentionAusgeblendet = /ausgeblendet/.test(releveApres.texte_complet);
  const mentionNachgereiht = /nachgereiht/.test(releveApres.texte_complet);
  const LES_SIX = ["P-R01-VOLLZEIT", "P-R01-TEILZEIT80", "P-R01-TZ80-OHNE-Z",
    "P-R01-GERING36", "P-R01-WERKSTUDENT", "P-R01-BUERO"];
  const contientAutres = LES_SIX.filter((n) => n !== CANDIDAT_NOM)
    .filter((n) => releveApres.texte_complet.includes(n));
  const avantNoms = LES_SIX.filter((n) => (constats.avant && constats.avant.texte || "").includes(n));
  // 29.08 : la puce est rendue en MAJUSCULES par la CSS (« 🎓 OHNE SCHEIN »).
  // Une recherche sensible a la casse comptait zero marque sur un ecran qui en
  // portait trois — l'instrument aurait fait passer un ecran CORRECT pour muet.
  const pillsSansSchein = (releveApres.pills || []).filter((t) => /ohne Schein/i.test(t));
  constats.analyse = {
    qualifie_present: contientQualifie,
    qualifie_en_tete: releveApres.pills[0] ? releveApres.pills[0].includes(CANDIDAT_NOM) : null,
    mention_ohne_schein_ausgeblendet: mentionAusgeblendet,
    mention_nachgereiht: mentionNachgereiht,
    pills_avant: constats.avant && constats.avant.total_pills,
    pills_apres: releveApres.total_pills,
    fixtures_nommees_avant: avantNoms,
    autres_candidats_encore_visibles: contientAutres,
    pills_marquees_ohne_schein: pillsSansSchein.length,
  };

  // ---------- 4) Nettoyage ----------
  const suppr = await page.evaluate(() => {
    const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
    const derniere = rows[rows.length - 1];
    if (!derniere) return "ligne introuvable";
    const btn = derniere.querySelector("button.edp-del");
    if (!btn) return "bouton suppression introuvable";
    btn.click(); return "ok";
  });
  await warten(600);
  await bild(page, "r08-t14c-f-funktion-nettoyee.jpeg");

  await klickTexte(page, "VERWALTUNG");
  await warten(500);
  await klickTexte(page, "Stammdaten", { genau: false });
  await warten(1200);
  // ON RESELECTIONNE LE CANDIDAT AVANT DE CONCLURE. Sans ce geste, l'ecran ne
  // rend AUCUNE ligne de ce dossier et « introuvable » veut dire « pas
  // affiche », jamais « efface ». Puis on boucle : la campagne peut en avoir
  // pose plusieurs (une par tick qui a rate son nettoyage).
  await page.evaluate((candidat) => {
    const hdr = [...document.querySelectorAll("*")].find((e) => (e.textContent || "").trim() === "NACHWEISE & ZERTIFIKATE JE MITARBEITER");
    const sec = hdr ? hdr.closest("section.sec") : null;
    const sel = sec && sec.querySelector("select.inp");
    const opt = sel && [...sel.options].find((o) => o.textContent.includes(candidat));
    if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); }
  }, CANDIDAT_NOM);
  await warten(1200);
  const tours = [];
  for (let tour = 1; tour <= 6; tour++) {
    const restantes = await page.evaluate((nom) =>
      [...document.querySelectorAll("div.drow")].filter((r) => (r.innerText || "").includes(nom)).length, QUALI_NOM);
    tours.push(restantes);
    if (!restantes) break;
    await page.evaluate((nom) => {
      const row = [...document.querySelectorAll("div.drow")].find((r) => (r.innerText || "").includes(nom));
      const btn = row && row.querySelector("button.edp-del");
      if (btn) btn.click();
    }, QUALI_NOM);
    await warten(1500);
  }
  const supprQuali = "lignes vues a chaque tour: " + tours.join(" -> ");
  const qualiPartie = (await page.evaluate((nom) =>
    [...document.querySelectorAll("div.drow")].filter((r) => (r.innerText || "").includes(nom)).length, QUALI_NOM)) === 0;
  constats.nettoye = { ligne_funktion: suppr, quali: supprQuali, quali_disparue: qualiPartie };
  await bild(page, "r08-t14c-g-quali-nettoyee.jpeg");

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
