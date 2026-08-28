// ============================================================
//  V10 · R08 — TEST 23 : TEAM VOM VORTAG (étalon n189, "qui n'est pas
//  repris porte son nom") REJOUÉ SUR LE SOL FRAIS DE LA CAMPAGNE V10.
//
//  Le défaut n189 (refus muet de teamVomVortag) est déjà CORRIGÉ et
//  clos en v6 (docs/TEST-ULTIME/SZENARIEN.md), preuve gardée avec un
//  témoin RÉEL (T4-MA-STORNO) — interdit ici (PREREQUIS du dossier R08 :
//  ne JAMAIS déplacer un homme réel). Ce tick rejoue le MÊME mécanisme
//  avec un sol 100% P-*, sans rien fabriquer qui touche l'argent.
//
//  DÉCLENCHEUR DU REFUS, choisi sans toucher aux congés/Verfügbarkeit
//  (P-* n'ont pas de compte de connexion propre, Mitarbeiter-Ansicht du
//  master est en lecture seule — K-0083) : une SCHULUNG (Verwaltung >
//  Personal & Kosten > Schulungen), créable par un rôle admin SANS le
//  concours du Mitarbeiter, couvrant exactement le jour cible. La porte
//  (`darfEingeplantWerden`) refuse alors avec le motif "in Schulung".
//
//  SEMIS : Samstag de P-R08-BAUSTELLE porte P-R01-VOLLZEIT (jour source,
//  jamais modifié par les tenants d'autres dossiers d'après K-0083/89).
//  Sonntag (jour cible, vide) reçoit une Schulung sur la MÊME personne,
//  couvrant exactement sa date lue à l'écran (`.wm-range`, jamais
//  devinée). Puis clic sur « 👥 Team vom Vortag » du Sonntag : le
//  toast doit NOMMER P-R01-VOLLZEIT et son motif, pas rester muet.
//
//  NETTOYAGE : Schulung supprimée, ligne Sonntag retirée si apparue,
//  Sonntag désactivé si activé par ce tick, ligne Samstag retirée si
//  ajoutée par ce tick — sol revérifié identique à l'avant.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";
const THEMA = "P-R08-TEST23-SCHULUNG-SPERRE";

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

function setterNatif(tagName) {
  return tagName === "SELECT"
    ? Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set
    : Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
}

async function jourIndex(p, nomJour) {
  return p.evaluate((nom) => {
    const blocs = [...document.querySelectorAll("#k2-detail .k2-day")];
    return blocs.findIndex((b) => (b.querySelector(".k2-dn")?.textContent || "").trim() === nom);
  }, nomJour);
}

// Lit les toasts PENDANT qu'ils vivent (2600ms, App.jsx) — jamais après.
async function guetterToast(p, { maxMs = 2800, pasMs = 150 } = {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const txt = await p.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => t.textContent).join(" | "));
    if (txt) return txt;
    await warten(pasMs);
  }
  return "";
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

  const chercher = async (valeur) => page.evaluate((placeholderBit, val) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", valeur);

  const ouvrirDetail = async () => page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);

  // ---- ① NAVIGATION INITIALE : lire la date EXACTE du Sonntag depuis .wm-range ----
  await klickTexte(page, "PLANUNG");
  await warten(600);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);
  if (!(await chercher(NOM_TEST))) throw new Error("champ de recherche introuvable");
  await warten(1200);

  const range = await page.evaluate(() => document.querySelector(".wm-range")?.textContent || "");
  constats.wm_range_lu = range;
  // Format : "Montag DD.MM – Sonntag DD.MM.YYYY"
  const mSo = range.match(/Sonntag\s+(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (!mSo) throw new Error("date du Sonntag introuvable dans .wm-range : " + range);
  const [, jj, mm, aaaa] = mSo;
  const soIso = `${aaaa}-${mm.padStart(2, "0")}-${jj.padStart(2, "0")}`;
  constats.sonntag_iso = soIso;

  if (!(await ouvrirDetail())) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);
  await bild(page, "r08-t23-a-detail-avant.jpeg");

  const iSaAvant = await jourIndex(page, "Samstag");
  const iSoAvant = await jourIndex(page, "Sonntag");
  constats.sol_avant = {
    samstag_present: iSaAvant >= 0,
    sonntag_actif_avant: iSoAvant >= 0,
  };
  if (iSaAvant < 0) throw new Error("bloc Samstag introuvable");

  // ---- ② POSER LE CANDIDAT SUR SAMSTAG (jour source) ----
  const dejaLigneSa = await page.evaluate((i) => !!document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]'), iSaAvant);
  let ligneSamstagAjouteeParCeTick = false;
  if (!dejaLigneSa) {
    await page.evaluate((i) => { document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector(".btn-addp")?.click(); }, iSaAvant);
    ligneSamstagAjouteeParCeTick = true;
    await warten(800);
  }
  constats.ligne_samstag_ajoutee_par_ce_tick = ligneSamstagAjouteeParCeTick;
  const nomOkSa = await page.evaluate((i, val) => {
    const inp = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]');
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return inp.value === val;
  }, iSaAvant, CANDIDAT);
  constats.porte_a_accepte_le_nom_samstag = nomOkSa;
  await warten(1000);
  await bild(page, "r08-t23-b-samstag-pose.jpeg");

  // ---- ③ CRÉER LA SCHULUNG (Verwaltung, sans le concours du Mitarbeiter) ----
  await klickTexte(page, "PERSONAL & KOSTEN");
  await warten(500);
  await klickTexte(page, "Schulungen", { genau: false });
  await warten(1000);
  const avantSchulungCount = await page.evaluate(() => document.querySelectorAll(".tbl tbody tr").length);
  constats.schulungen_count_avant = avantSchulungCount;

  if (!(await klickTexte(page, "＋ Schulung"))) throw new Error("bouton ＋ Schulung introuvable");
  await warten(600);

  const themaOk = await page.evaluate((val) => {
    const label = [...document.querySelectorAll("label.lbl")].find((l) => (l.textContent || "").startsWith("Thema"));
    const inp = label?.querySelector("input");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return inp.value === val;
  }, THEMA);
  constats.thema_saisi = themaOk;

  const maSelectOk = await page.evaluate((nom) => {
    const label = [...document.querySelectorAll("label.lbl")].find((l) => (l.textContent || "").startsWith("Mitarbeiter"));
    const sel = label?.querySelector("select");
    const opt = sel ? [...sel.options].find((o) => o.textContent.trim() === nom) : null;
    if (!sel || !opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
    return sel.value === opt.value;
  }, CANDIDAT);
  constats.mitarbeiter_selectionne = maSelectOk;

  const vonOk = await page.evaluate((val) => {
    const label = [...document.querySelectorAll("label.lbl")].find((l) => (l.textContent || "").startsWith("Von"));
    const inp = label?.querySelector("input[type=date]");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
    return inp.value === val;
  }, soIso);
  const bisOk = await page.evaluate((val) => {
    const label = [...document.querySelectorAll("label.lbl")].find((l) => (l.textContent || "").startsWith("Bis"));
    const inp = label?.querySelector("input[type=date]");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
    return inp.value === val;
  }, soIso);
  constats.von_saisi = vonOk; constats.bis_saisi = bisOk;
  await bild(page, "r08-t23-c-schulung-formulaire.jpeg");

  if (!(await klickTexte(page, "Speichern", { genau: true }))) throw new Error("bouton Speichern (Schulung) introuvable");
  await warten(1200);
  const apresSchulungCount = await page.evaluate(() => document.querySelectorAll(".tbl tbody tr").length);
  constats.schulungen_count_apres = apresSchulungCount;
  const ligneSchulung = await page.evaluate((nom, thema) => {
    const rows = [...document.querySelectorAll(".tbl tbody tr")];
    const row = rows.find((r) => (r.innerText || "").includes(thema) && (r.innerText || "").includes(nom));
    return row ? row.innerText.replace(/\s+/g, " ").trim() : null;
  }, CANDIDAT, THEMA);
  constats.ligne_schulung_creee = ligneSchulung;
  await bild(page, "r08-t23-d-schulung-creee.jpeg");

  // ---- ④ RETOUR AU PLAN, ACTIVER SONNTAG, TEAM VOM VORTAG ----
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  await chercher(NOM_TEST);
  await warten(1200);
  if (!(await ouvrirDetail())) throw new Error("impossible de rouvrir le detail apres la Schulung");
  await warten(1000);

  let sonntagActiveParCeTick = false;
  let iSo = await jourIndex(page, "Sonntag");
  if (iSo < 0) {
    const soActive = await page.evaluate(() => {
      const btns = [...document.querySelectorAll("#k2-detail .k2-days .daychip")];
      const so = btns.find((b) => (b.textContent || "").trim() === "So");
      if (!so) return false;
      so.click(); return true;
    });
    if (!soActive) throw new Error("daychip Sonntag introuvable");
    sonntagActiveParCeTick = true;
    await warten(1000);
    iSo = await jourIndex(page, "Sonntag");
  }
  constats.sonntag_active_par_ce_tick = sonntagActiveParCeTick;
  if (iSo < 0) throw new Error("bloc Sonntag introuvable apres activation");

  // DIAGNOSTIC (avant le clic) : le Sonntag porte-t-il deja un residu —
  // nom ou fonction non vides — qui expliquerait "Zeilen schon besetzt"
  // par une non-ecrasement CORRECT plutot que par un refus muet de la porte ?
  const sonntagAvantClic = await page.evaluate((i) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const lignes = [...(bloc?.querySelectorAll("tr") || [])];
    return lignes.map((tr) => {
      const nomInp = tr.querySelector('input[list="k2-manames"]');
      const fnInp = tr.querySelector("select, input.k2-fn");
      return { nom: nomInp ? nomInp.value : null, fonction: fnInp ? fnInp.value : null, html: tr.innerText.replace(/\s+/g, " ").trim().slice(0, 120) };
    });
  }, iSo);
  constats.sonntag_lignes_avant_clic = sonntagAvantClic;

  // Team vom Vortag est un bouton PAR JOUR : on cible celui du bloc Sonntag.
  await page.evaluate((i) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const btn = [...(bloc?.querySelectorAll("button") || [])].find((b) => (b.textContent || "").includes("Team vom Vortag"));
    if (btn) btn.click();
  }, iSo);
  const toastTexte = await guetterToast(page);
  constats.toast_team_vom_vortag = toastTexte;
  await bild(page, "r08-t23-e-apres-clic-team-vortag.jpeg");

  const ligneSonntagApres = await page.evaluate((i) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const inp = bloc?.querySelector('input[list="k2-manames"]');
    return inp ? inp.value : null;
  }, iSo);
  constats.ligne_sonntag_apres_refus = ligneSonntagApres;
  constats.candidat_refuse_confirme = ligneSonntagApres !== CANDIDAT;
  constats.toast_nomme_le_candidat = toastTexte.includes(CANDIDAT);
  constats.toast_nomme_schulung = /schulung/i.test(toastTexte);

  // ---- ⑤ NETTOYAGE : Sonntag, Samstag, Schulung, dans cet ordre ----
  const ligneSoAAjoute = await page.evaluate((i) => !!document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]')?.value, iSo);
  if (ligneSoAAjoute) {
    await page.evaluate((i) => {
      const row = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]')?.closest("tr");
      row?.querySelector(".edp-del")?.click();
    }, iSo);
    await warten(700);
  }
  if (sonntagActiveParCeTick) {
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll("#k2-detail .k2-days .daychip")];
      const so = btns.find((b) => (b.textContent || "").trim() === "So" && b.className.includes("on"));
      so?.click();
    });
    await warten(800);
  }
  if (ligneSamstagAjouteeParCeTick) {
    const iSa2 = await jourIndex(page, "Samstag");
    await page.evaluate((i) => {
      const row = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]')?.closest("tr");
      row?.querySelector(".edp-del")?.click();
    }, iSa2);
    await warten(700);
  } else {
    // La ligne existait déjà : on remet SEULEMENT le champ nom à vide si CE
    // tick l'avait rempli (nomOkSa vrai et la ligne était vide avant nous —
    // cas non attendu ici puisque dejaLigneSa impliquerait un nom déjà posé,
    // donc rien à faire). Rien à faire dans le cas normal.
  }
  await bild(page, "r08-t23-f-apres-nettoyage-plan.jpeg");

  // Supprimer la Schulung créée
  await klickTexte(page, "PERSONAL & KOSTEN");
  await warten(500);
  await klickTexte(page, "Schulungen", { genau: false });
  await warten(1000);
  const supprOk = await page.evaluate((thema) => {
    const rows = [...document.querySelectorAll(".tbl tbody tr")];
    const row = rows.find((r) => (r.innerText || "").includes(thema));
    const btn = row ? [...row.querySelectorAll("button.linkbtn")].find((b) => b.textContent.includes("🗑")) : null;
    if (!btn) return false;
    btn.click(); return true;
  }, THEMA);
  constats.suppression_schulung_amorcee = supprOk;
  await warten(800);
  if (!(await klickTexte(page, "OK, löschen"))) throw new Error("confirmation de suppression Schulung introuvable");
  await warten(1000);
  const schulungRestante = await page.evaluate((thema) => [...document.querySelectorAll(".tbl tbody tr")].some((r) => (r.innerText || "").includes(thema)), THEMA);
  constats.schulung_supprimee = !schulungRestante;
  await bild(page, "r08-t23-g-schulung-supprimee.jpeg");

  // ---- ⑥ RE-VÉRIFICATION FINALE : sol identique à l'avant ----
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  await chercher(NOM_TEST);
  await warten(1200);
  const solApresMosaik = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    return cartes.map((c) => c.innerText.slice(0, 200));
  }, NOM_TEST);
  constats.sol_apres_mosaik = solApresMosaik;
  await bild(page, "r08-t23-h-sol-final.jpeg");

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
