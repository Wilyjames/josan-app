// ============================================================
//  V10 · R08 — TEST 15 : ADRESSES ET ENTFERNUNGS-MATRIX.
//
//  Joue les trois clauses de TEST 15 qui sont sûres, ISOLÉES, sans jamais
//  toucher au bouton « Matrix füllen » (RESERVE délibérée, K-0102/K-0116 :
//  ce bouton parcourt les 69 Mitarbeiter × 14 Baustellen réels — hors
//  portée d'un tick MESURE isolé) :
//
//   ① étalon n175 — « le nom du chantier n'est pas envoyé au géocodeur » :
//      le formulaire « Neue Unterkunft » avec un nom de Baustelle qui ne
//      correspond à AUCUNE adresse enregistrée doit REFUSER avec un motif
//      nommé ("Für diese Baustelle ist keine Adresse hinterlegt"), jamais
//      silencieusement géocoder ce nom.
//   ② étalon n174 — « une adresse introuvable est nommée, pas silencieuse » :
//      une adresse de logement absurde vers P-R08-BAUSTELLE (adresse réelle,
//      posée au tick K-0073) doit rendre "Adresse nicht gefunden — km bitte
//      von Hand eintragen", jamais un chiffre inventé.
//   ③ le cas positif — « le calcul de km d'une Unterkunft vers sa
//      Baustelle » fonctionne : adresse valide + P-R08-BAUSTELLE rend un
//      nombre de km au moment de la saisie.
//
//  ZÉRO ÉCRITURE : les trois sous-tests jouent sur le FORMULAIRE DE
//  CRÉATION (state local `form`/`setForm` de UnterkunftHaeuser.jsx), jamais
//  sur « Anlegen ». Aucune Unterkunft n'est créée, donc rien à nettoyer —
//  même doctrine que TEST 14 (K-0076) : l'assistant est ouvert, rien n'est
//  planifié.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const BAUSTELLE_VALIDE = "P-R08-BAUSTELLE";
const BAUSTELLE_INEXISTANTE = "P-R08-BAUSTELLE-SANS-ADRESSE-CONNUE";
const ADRESSE_VALIDE = "Marktplatz 1, 68159 Mannheim, Deutschland";
const ADRESSE_ABSURDE = "zzqxv-lieu-qui-nexiste-pas-93820, Nulle Part";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });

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

// Lit les toasts PENDANT qu'ils vivent (2600ms, App.jsx) — jamais après.
async function guetterToast(p, { maxMs = 3200, pasMs = 150 } = {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const txt = await p.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => t.textContent).join(" | "));
    if (txt) return txt;
    await warten(pasMs);
  }
  return "";
}

// Les deux champs du formulaire « + Neue Unterkunft », scopés à SA carte
// (jamais une carte de logement existant en édition, si un autre worker en
// a une ouverte au même instant — lecon « arbre partagé »).
async function champNeueUnterkunft(p, labelTxt, val) {
  return p.evaluate((labelTxt, val) => {
    const cartes = [...document.querySelectorAll(".uk-karte")];
    const carte = cartes.find((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft"));
    if (!carte) return false;
    const label = [...carte.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith(labelTxt));
    const inp = label?.querySelector("input");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return inp.value === val;
  }, labelTxt, val);
}

async function champNeueUnterkunftLire(p, labelTxt) {
  return p.evaluate((labelTxt) => {
    const cartes = [...document.querySelectorAll(".uk-karte")];
    const carte = cartes.find((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft"));
    const label = [...(carte?.querySelectorAll("label") || [])].find((l) => (l.textContent || "").trim().startsWith(labelTxt));
    return label?.querySelector("input")?.value ?? null;
  }, labelTxt);
}

async function klickKmBerechnen(p) {
  return p.evaluate(() => {
    const cartes = [...document.querySelectorAll(".uk-karte")];
    const carte = cartes.find((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft"));
    const btn = [...(carte?.querySelectorAll("button") || [])].find((b) => (b.textContent || "").includes("km berechnen"));
    if (!btn) return false;
    btn.click(); return true;
  });
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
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

  await klickTexte(page, "Unterkunft", { genau: false });
  await warten(1200);
  await klickTexte(page, "Unterkünfte", { genau: false });
  await warten(1000);
  await bild(page, "r08-t15-a-unterkuenfte-ouvert.jpeg");

  const carteExiste = await page.evaluate(() =>
    [...document.querySelectorAll(".uk-karte")].some((c) => (c.querySelector(".uk-kopf")?.textContent || "").includes("Neue Unterkunft")));
  if (!carteExiste) throw new Error("carte « Neue Unterkunft » introuvable");

  // ---- ① ÉTALON n175 : Baustelle sans adresse enregistrée → refus nommé ----
  await champNeueUnterkunft(page, "Adresse", ADRESSE_VALIDE);
  await champNeueUnterkunft(page, "Baustelle", BAUSTELLE_INEXISTANTE);
  await warten(300);
  await bild(page, "r08-t15-b-avant-clic-baustelle-inconnue.jpeg");
  if (!(await klickKmBerechnen(page))) throw new Error("bouton km berechnen introuvable (sous-test 1)");
  const toast1 = await guetterToast(page);
  constats.soustest1_baustelle_inexistante = {
    toast: toast1,
    km_field_apres: await champNeueUnterkunftLire(page, "km"),
  };
  await bild(page, "r08-t15-c-apres-clic-baustelle-inconnue.jpeg");

  // ---- ② ÉTALON n174 : adresse de logement introuvable → refus nommé ----
  await champNeueUnterkunft(page, "Adresse", ADRESSE_ABSURDE);
  await champNeueUnterkunft(page, "Baustelle", BAUSTELLE_VALIDE);
  await warten(300);
  await bild(page, "r08-t15-d-avant-clic-adresse-absurde.jpeg");
  if (!(await klickKmBerechnen(page))) throw new Error("bouton km berechnen introuvable (sous-test 2)");
  const toast2 = await guetterToast(page);
  constats.soustest2_adresse_absurde = {
    toast: toast2,
    km_field_apres: await champNeueUnterkunftLire(page, "km"),
  };
  await bild(page, "r08-t15-e-apres-clic-adresse-absurde.jpeg");

  // ---- ③ LE CAS POSITIF : adresse valide + Baustelle valide → un km ----
  await champNeueUnterkunft(page, "Adresse", ADRESSE_VALIDE);
  await champNeueUnterkunft(page, "Baustelle", BAUSTELLE_VALIDE);
  await warten(300);
  await bild(page, "r08-t15-f-avant-clic-cas-positif.jpeg");
  if (!(await klickKmBerechnen(page))) throw new Error("bouton km berechnen introuvable (sous-test 3)");
  const toast3 = await guetterToast(page);
  constats.soustest3_cas_positif = {
    toast: toast3,
    km_field_apres: await champNeueUnterkunftLire(page, "km"),
  };
  await bild(page, "r08-t15-g-apres-clic-cas-positif.jpeg");

  // ---- VÉRIFICATIONS ----
  constats.n175_confirme = /keine Adresse hinterlegt|nicht gefunden/i.test(toast1)
    && !constats.soustest1_baustelle_inexistante.km_field_apres;
  constats.n174_confirme = /Adresse nicht gefunden/i.test(toast2)
    && !constats.soustest2_adresse_absurde.km_field_apres;
  constats.cas_positif_confirme = /Entfernung berechnet/i.test(toast3)
    && !!constats.soustest3_cas_positif.km_field_apres
    && Number(constats.soustest3_cas_positif.km_field_apres) > 0;

  // ---- ZÉRO ÉCRITURE : jamais « Anlegen » cliqué, le formulaire local
  // suffit — un rechargement de la page suffit à tout remettre à vide.
  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
