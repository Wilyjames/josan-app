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
//
//  03.09.2026 — TICK D'ADAPTATION « oeil-66 », après la nuit des 32 agents
//  de mesure / 45 agents de réparation (245 défauts, 73 graves confirmés,
//  registre K-1452..K-1524 ; dossier des règles clos par K-1542). Trois
//  défauts de l'INSTRUMENT corrigés, mesurés contre src/ tel qu'il est
//  cette nuit :
//
//  1) LE SOL N'ÉTAIT RENDU QU'EN CAS DE SUCCÈS. Le nettoyage ⑤ vivait à la
//     fin du `try` : tout `throw` posé entre ③ (création de la Schulung) et
//     ⑤ laissait EN PRODUCTION la Schulung P-R08-TEST23-SCHULUNG-SPERRE et
//     la ligne Samstag. Ce n'est pas une hypothèse : le fichier voisin
//     r08-test23-nettoyage.mjs n'existe QUE parce que c'est arrivé une
//     fois. Le nettoyage vit désormais dans `nettoyen()`, appelé depuis le
//     `finally`, et rend son propre compte-rendu (`constats.nettoyage`).
//  2) `setterNatif()` était mort ET faux : jamais appelé, et il lisait
//     `window` depuis le processus Node — un appel aurait levé
//     ReferenceError. Supprimé.
//  3) `klickTexte`/`warten` recopiaient `klickText`/`warten` de
//     ../gemeinsam.mjs (qui attend en plus 800 ms après un clic réussi).
//     On importe au lieu de recopier.
//
//  VÉRIFIÉ CONTRE src/ LE 03.09 (lecture seule) : `.wm-range` =
//  `${tt(DAYS[0])} ${fmt(mon)} – ${tt(DAYS[6])} ${fmtJahr(sun)}` (App.jsx
//  l.2102 ; `fmtJahr` rend « 07.09.2026 » en de-DE, l.2098) ; `.toasts
//  .toast` vit 2600 ms (App.jsx l.422) ; `edp-del`, `btn-addp`, `daychip`,
//  `k2-dn`, `input[list="k2-manames"]` intacts ; « ＋ Schulung » (＋ pleine
//  chasse) VerwaltungBereich.jsx l.553 ; la suppression d'une Schulung
//  appelle `frage()` SANS `wort:` (l.538) — « OK, löschen » suffit, aucun
//  mot à taper. Q25 : `btn-addp` (« + Mitarbeiter ») ne pré-choisit plus
//  100 SI et la carte peut afficher « (offen) » — la sonde ne juge que le
//  NOM, elle n'a donc rien à changer là.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
// 03.09 — on IMPORTE les gestes communs (K-1452.. : un helper recopié
// vieillit tout seul et ment ensuite sur l'écran qu'il croit lire).
import { chromePfad, klickText, warten } from "../gemeinsam.mjs";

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

// 03.09 — les captures partaient dans le CWD de l'appelant : deux lancements
// depuis deux dossiers différents laissaient deux jeux d'images introuvables.
// Elles atterrissent désormais toujours au même endroit, en chemin ABSOLU
// (même leçon que K-0997 sur les profils Chrome donnés en relatif).
const BILDER = join(homedir(), "JosanV10", "bilder");
mkdirSync(BILDER, { recursive: true });
const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });

// 03.09 — `klickTexte` recopiait `klickText` de gemeinsam.mjs. On garde la
// signature locale (l'appelant passe la page en 1er) et on délègue.
const klickTexte = (p, txt, opts = {}) => klickText(p, txt, opts);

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

// ============================================================
//  03.09 — CE QUE CE TICK A ÉCRIT EN PRODUCTION, ET QUI DOIT PARTIR
//  MÊME SI LA MESURE MEURT (K-1452.. : « restaurer TOUJOURS dans un
//  finally »). Ces trois drapeaux vivent HORS du try, sinon le `finally`
//  ne saurait pas quoi défaire.
// ============================================================
let page = null;
let ligneSamstagAjouteeParCeTick = false;
let sonntagActiveParCeTick = false;
let schulungCreeeParCeTick = false;
let nettoyageFait = false;

/** Défait, dans l'ordre inverse de la pose, tout ce que ce tick a écrit.
 *  Idempotent : il relit l'écran au lieu de croire un index gardé, et
 *  chaque geste manqué est NOMMÉ dans le rapport au lieu d'être avalé. */
async function nettoyen() {
  const n = { lignes_sonntag_retirees: 0, sonntag_desactive: false, ligne_samstag_retiree: false, schulung_supprimee: null, ennuis: [] };
  if (!page) { n.ennuis.push("pas de page : rien à défaire"); return n; }
  try {
    // Revenir au plan quoi qu'il arrive : le tick a pu mourir ailleurs.
    await klickTexte(page, "PLANUNG");
    await warten(500);
    await klickTexte(page, "Wochenplan");
    await warten(1200);
    const chercherIci = async (valeur) => page.evaluate((placeholderBit, val) => {
      const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    }, "Suchen — Baustelle", valeur);
    await chercherIci(NOM_TEST);
    await warten(1200);
    await page.evaluate((nom) => {
      const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
      const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
      (avecHeure || cartes[0])?.click();
    }, NOM_TEST);
    await warten(1000);

    const iSoN = await jourIndex(page, "Sonntag");
    if (iSoN >= 0) {
      // Borne dure : au plus 6 lignes retirées, et on s'arrête dès qu'un
      // tour ne retire rien (jamais de boucle qui attend un écran).
      for (let k = 0; k < 6; k++) {
        const reste = await page.evaluate((i) => {
          const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
          const inp = [...(bloc?.querySelectorAll('input[list="k2-manames"]') || [])].find((x) => x.value);
          if (!inp) return false;
          inp.closest("tr")?.querySelector(".edp-del")?.click();
          return true;
        }, iSoN);
        if (!reste) break;
        n.lignes_sonntag_retirees++;
        await warten(700);
      }
    }
    if (sonntagActiveParCeTick) {
      n.sonntag_desactive = await page.evaluate(() => {
        const so = [...document.querySelectorAll("#k2-detail .k2-days .daychip")]
          .find((b) => (b.textContent || "").trim() === "So" && b.className.includes("on"));
        if (!so) return false;
        so.click(); return true;
      });
      await warten(800);
    }
    if (ligneSamstagAjouteeParCeTick) {
      const iSa2 = await jourIndex(page, "Samstag");
      if (iSa2 >= 0) {
        n.ligne_samstag_retiree = await page.evaluate((i) => {
          const row = document.querySelectorAll("#k2-detail .k2-day")[i]?.querySelector('input[list="k2-manames"]')?.closest("tr");
          const del = row?.querySelector(".edp-del");
          if (!del) return false;
          del.click(); return true;
        }, iSa2);
        await warten(700);
      }
    }
    await bild(page, "r08-t23-f-apres-nettoyage-plan.jpeg");

    // La Schulung : on la cherche TOUJOURS, même si ce tick croit ne pas
    // l'avoir créée — un tick antérieur mort en route a pu la laisser.
    await klickTexte(page, "PERSONAL & KOSTEN");
    await warten(500);
    await klickTexte(page, "Schulungen", { genau: false });
    await warten(1000);
    for (let essai = 0; essai < 3; essai++) {
      const presente = await page.evaluate((thema) => [...document.querySelectorAll(".tbl tbody tr")].some((r) => (r.innerText || "").includes(thema)), THEMA);
      if (!presente) { n.schulung_supprimee = true; break; }
      const amorce = await page.evaluate((thema) => {
        const row = [...document.querySelectorAll(".tbl tbody tr")].find((r) => (r.innerText || "").includes(thema));
        const btn = row ? [...row.querySelectorAll("button.linkbtn")].find((b) => b.textContent.includes("🗑")) : null;
        if (!btn) return false;
        btn.click(); return true;
      }, THEMA);
      if (!amorce) { n.ennuis.push("corbeille de la Schulung introuvable"); n.schulung_supprimee = false; break; }
      await warten(800);
      // VerwaltungBereich.jsx l.538 : `frage()` SANS `wort:` — pas de mot à
      // taper, « OK, löschen » (Bestaetigen.jsx l.151, libellé par défaut).
      if (!(await klickTexte(page, "OK, löschen"))) { n.ennuis.push("bouton « OK, löschen » introuvable (essai " + (essai + 1) + ")"); }
      await warten(1200);
      n.schulung_supprimee = !(await page.evaluate((thema) => [...document.querySelectorAll(".tbl tbody tr")].some((r) => (r.innerText || "").includes(thema)), THEMA));
      if (n.schulung_supprimee) break;
    }
    if (n.schulung_supprimee === false) {
      n.ennuis.push("SCHULUNG « " + THEMA + " » ENCORE EN PRODUCTION — lancer scripts/v10/oeil/r08-test23-nettoyage.mjs");
    }
    await bild(page, "r08-t23-g-schulung-supprimee.jpeg");
  } catch (e) {
    // Jamais avalé : un nettoyage manqué est un FAIT du rapport.
    n.ennuis.push(String((e && e.message) || e));
  }
  nettoyageFait = true;
  return n;
}

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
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
  // 03.09 — le drapeau se lève AVANT tout autre geste : à partir d'ici, le
  // `finally` a quelque chose à défaire même si la suite meurt.
  schulungCreeeParCeTick = !!ligneSchulung || apresSchulungCount > avantSchulungCount;
  constats.schulung_creee_par_ce_tick = schulungCreeeParCeTick;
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
  // 03.09 — il vit dans `nettoyen()` (hors du try) et NE LÈVE JAMAIS : une
  // confirmation manquée devient un fait du rapport, pas un `throw` qui
  // laisserait la Schulung debout. Le `finally` le rappelle si on n'est
  // jamais arrivé jusqu'ici.
  constats.nettoyage = await nettoyen();
  constats.schulung_supprimee = constats.nettoyage.schulung_supprimee;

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

} catch (e) {
  constats.erreur = String(e && e.message || e);
  process.exitCode = 1;
} finally {
  // 03.09 — LE SOL SE REND ICI, TOUJOURS. Si la mesure est morte avant ⑤,
  // c'est le seul endroit qui défait ce qu'elle avait écrit.
  if (!nettoyageFait) {
    constats.nettoyage_de_secours = await nettoyen();
    if (constats.schulung_supprimee === undefined) {
      constats.schulung_supprimee = constats.nettoyage_de_secours.schulung_supprimee;
    }
  }
  constats.sol_rendu = {
    schulung_creee_par_ce_tick: schulungCreeeParCeTick,
    ligne_samstag_ajoutee_par_ce_tick: ligneSamstagAjouteeParCeTick,
    sonntag_active_par_ce_tick: sonntagActiveParCeTick,
    schulung_supprimee: constats.schulung_supprimee ?? null,
  };
  if (schulungCreeeParCeTick && constats.schulung_supprimee !== true) process.exitCode = 1;
  await nav.close();
  console.log(JSON.stringify(constats, null, 2));
}
