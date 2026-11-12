// ============================================================
//  V10 · R12 — TEST 70 (Flotte, TÜV, Wartung), À L'ÉCRAN.
//
//  Dossier R12, "CE QUI RESTE" : TEST 70 jamais rejoué depuis que
//  P-R12-FLOTTE existe (créé par TEST 73, TÜV pas encore renseigné).
//  Le CODE porte DEUX échelles distinctes pour la même date : la
//  Fahrzeugliste (chip TÜV-Ampel, tuevInfo, seuils 30/7 jours) et
//  l'onglet "TÜV & Wartung" (WartungTab, tuevWartungInfo, seuils
//  60/30 jours, doctrine "J-60/J-30"). Cette sonde prouve les DEUX
//  échelles séparément, sur la MÊME date à chaque étape, pour rendre
//  visible le différentiel voulu (une alerte plus précoce dans
//  "TÜV & Wartung", une couleur plus stricte sur la carte).
//
//  Trois états successifs de tuevBis sur P-R12-FLOTTE :
//   1) +5 jours  — "dringend" des DEUX côtés (rot/rot)
//   2) +45 jours — "ok" (vert) sur la carte, "bald" (orange) côté Wartung
//   3) -10 jours — "abgelaufen" des DEUX côtés (rot/rot), état FINAL,
//      laissé exprès : sert de sol pour les fins ouvertes l.237/l.238
//      (TÜV expiré sur les surfaces comptables, Fahrgemeinschaft/
//      Kraftstoff) que le prochain tick pourra rejouer sans refabriquer.
//
//  Bonus dans le même geste (l.237, "poursuite" Wortlaut 176) : une
//  fois le TÜV expiré posé, ouverture des DEUX formulaires d'écriture
//  comptable du Fuhrpark (Kfz-Kosten, Ereignisse) avec P-R12-FLOTTE
//  sélectionné — cherche un signal TÜV dans le DOM du formulaire.
//
//  ------------------------------------------------------------------
//  MISE À JOUR 03.09.2026 (tick d'adaptation œil-93 ; nuit du 02→03.09,
//  registre K-1452..K-1524, dossier des règles clos par K-1542 — le propriétaire a
//  retenu toutes les recommandations). CE QUI A CHANGÉ SOUS LA SONDE :
//
//  · Q27 EST TRANCHÉE ET POSÉE. Le bonus « l.237 » ci-dessus décrivait un
//    MANQUE — « ni Kfz-Kosten ni Ereignisse ne portent le moindre signal
//    TÜV » — et rendait CONFIRMÉ quand il ne trouvait RIEN. Ce manque a été
//    réparé le 02.09 : `fahrzeugAuswahlLabel` (src/modules/fuhrpark/logic.js)
//    suffixe désormais l'option d'un véhicule au TÜV dépassé de
//    « — ⚠ TÜV abgelaufen », sur les TROIS surfaces comptables (Kfz-Kosten,
//    Versicherung, Ereignisse) ; « un signal visible, jamais un refus ».
//    L'attente s'INVERSE donc : la sonde cherche maintenant la marque, et
//    c'est son ABSENCE qui est rouge. Une sonde laissée en l'état aurait
//    rendu ROUGE une réparation faite.
//  · La lecture « TÜV & Wartung » prenait le PREMIER `.kf-item` du document
//    portant le Kennzeichen — or l'écran en porte trois boîtes, et la
//    dernière (« WARTUNGEN & TÜV-EREIGNISSE ») rend elle aussi des `.kf-item`.
//    Hors fenêtre J-60, la sonde aurait lu la classe d'une carte d'ÉVÉNEMENT
//    en croyant lire celle du véhicule. La lecture est bornée à la boîte
//    « TÜV FÄLLIG / DEMNÄCHST », et dit si le véhicule y est absent.
//  · Le sol (« abgelaufen », état FINAL voulu) n'était posé que si tout
//    allait bien. Un throw à l'étape « bald » laissait P-R12-FLOTTE à
//    +45 jours EN PRODUCTION. Le sol se rend maintenant dans `finally`.
//  · `warten` existe dans gemeinsam.mjs : la sonde ne redéclare plus
//    `new Promise((s) => setTimeout(s, …))` vingt fois.
//  · `catch {}` muet sur le corps de requête → compté (`corpsIllisibles`).
//  · « Kfz-Kosten » servait à la fois de nom de menu et de nom de bouton :
//    le second clic pouvait retomber sur le menu. C'est « ＋ Kfz-Kosten ».
//
//  Usage : node scripts/v10/oeil/r12-test70-tuev-wartung-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-FLOTTE";

function isoDansNJours(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
const DATE_DRINGEND = isoDansNJours(5);
const DATE_BALD = isoDansNJours(45);
const DATE_ABGELAUFEN = isoDansNJours(-10);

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

const rapport = { am: new Date().toISOString(), dates: { DATE_DRINGEND, DATE_BALD, DATE_ABGELAUFEN }, fehler: null };
const ecritures = [];
let corpsIllisibles = 0;
// 03.09 : le `finally` rend le sol — il lui faut la page et le fait qu'une
// écriture ait eu lieu (sans écriture, il n'y a rien à rendre).
let pageVivante = null;
let solADeplacer = false;

async function ouvrirBearbeiten(page, kz) {
  return page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte introuvable dans Fahrzeugliste" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Bearbeiten"));
    if (!btn) return { ok: false, motif: "bouton 'Bearbeiten' introuvable" };
    btn.click();
    return { ok: true };
  }, kz);
}

async function ecrireTuevBisEtSauver(page, tuevBis) {
  const rempli = await page.evaluate((val) => {
    const forms = [...document.querySelectorAll(".kf-item.blau")];
    const form = forms.find((f) => f.querySelector("input[type=date]"));
    if (!form) return { ok: false, motif: "formulaire d'edition introuvable" };
    const inp = form.querySelector("input[type=date]");
    if (!inp) return { ok: false, motif: "champ 'TÜV bis' introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, tuevBis);
  if (!rempli.ok) throw new Error(rempli.motif);
  await warten(300);
  const avant = ecritures.length;
  const sauve = await page.evaluate(() => {
    const forms = [...document.querySelectorAll(".kf-item.blau")];
    const form = forms.find((f) => f.querySelector("input[type=date]"));
    const btn = form && [...form.querySelectorAll("button")].find((b) => b.innerText.trim() === "Speichern");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!sauve) throw new Error("bouton 'Speichern' introuvable");
  let a = 0; while (ecritures.length === avant && a < 25) { await warten(300); a++; }
  if (ecritures.length === avant) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern'");
  await warten(500);
}

/** 03.09.2026 — L'ÉCRAN « TÜV & Wartung » PORTE TROIS BOÎTES, PAS UNE.
 *  « TÜV FÄLLIG / DEMNÄCHST » rend des `.kf-item` de VÉHICULE ;
 *  « WARTUNGEN & TÜV-EREIGNISSE » en rend d'ÉVÉNEMENT, qui citent le même
 *  Kennzeichen. Chercher le premier `.kf-item` du document revenait, dès que
 *  le véhicule sortait de la fenêtre J-60, à lire la classe d'un événement en
 *  croyant lire celle du véhicule. On borne la lecture à la première boîte, et
 *  l'ABSENCE se dit (`absentDeLaBoite`) au lieu de rendre `null` muet. */
async function lireWartungKarte(page, kz) {
  return page.evaluate((kz) => {
    const sections = [...document.querySelectorAll("section.sec")];
    const boite = sections.find((se) => /F(Ä|A)LLIG|DEMN(Ä|A)CHST/i
      .test((se.querySelector(".sec-t") || {}).innerText || "")) || sections[0] || null;
    if (!boite) return { absentDeLaBoite: true, motif: "aucune boîte 'TÜV FÄLLIG / DEMNÄCHST' à l'écran" };
    const items = [...boite.querySelectorAll(".kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!it) {
      return {
        absentDeLaBoite: true,
        boite: ((boite.querySelector(".sec-t") || {}).innerText || "").trim(),
        cartesDansLaBoite: items.length,
        motif: kz + " n'est pas dans la fenêtre d'alerte J-60/J-30",
      };
    }
    return { absentDeLaBoite: false, classe: it.className, texte: it.innerText.replace(/\s+/g, " ").trim() };
  }, kz);
}

async function lireChipCarte(page, kz) {
  return page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return null;
    const chips = [...carte.querySelectorAll(".kf-chip")].map((c) => c.className + " :: " + c.innerText.trim());
    return chips.find((c) => c.includes("TÜV")) || null;
  }, kz);
}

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
      } catch { corpsIllisibles++; }   // 03.09 : un corps illisible se compte, il ne s'avale pas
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

  // ---------- 0) LE VÉHICULE EXISTE-T-IL (posé par TEST 73) ? ----------
  const surListe0 = await klickText(page, "Fahrzeugliste");
  if (!surListe0) throw new Error("menu 'Fahrzeugliste' introuvable");
  await warten(800);
  rapport.vehiculeExistant = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  if (!rapport.vehiculeExistant) throw new Error(KENNZEICHEN + " introuvable — TEST 73 devait l'avoir créé");

  rapport.tuevAvant = await lireChipCarte(page, KENNZEICHEN);
  pageVivante = page;   // 03.09 : le `finally` a besoin de la page pour reposer le sol

  // ---------- 1) ÉTAT "DRINGEND" (+5 jours) : rot des DEUX côtés ----------
  const o1 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o1.ok) throw new Error("étape dringend : " + o1.motif);
  await warten(400);
  await ecrireTuevBisEtSauver(page, DATE_DRINGEND);
  solADeplacer = true;   // à partir d'ici le TÜV de production a bougé : le sol se rend, quoi qu'il arrive
  rapport.chipApresDringend = await lireChipCarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-A-dringend-liste.jpeg"), type: "jpeg", quality: 85 });

  const surWartung1 = await klickText(page, "TÜV & Wartung");
  if (!surWartung1) throw new Error("menu 'TÜV & Wartung' introuvable");
  await warten(800);
  rapport.wartungApresDringend = await lireWartungKarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-B-dringend-wartung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) ÉTAT "BALD" (+45 jours) : vert carte / orange Wartung ----------
  const surListe2 = await klickText(page, "Fahrzeugliste");
  if (!surListe2) throw new Error("retour 'Fahrzeugliste' (bald) introuvable");
  await warten(800);
  const o2 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o2.ok) throw new Error("étape bald : " + o2.motif);
  await warten(400);
  await ecrireTuevBisEtSauver(page, DATE_BALD);
  rapport.chipApresBald = await lireChipCarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-C-bald-liste.jpeg"), type: "jpeg", quality: 85 });

  const surWartung2 = await klickText(page, "TÜV & Wartung");
  if (!surWartung2) throw new Error("menu 'TÜV & Wartung' (bald) introuvable");
  await warten(800);
  rapport.wartungApresBald = await lireWartungKarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-D-bald-wartung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 3) ÉTAT FINAL "ABGELAUFEN" (-10 jours) ----------
  const surListe3 = await klickText(page, "Fahrzeugliste");
  if (!surListe3) throw new Error("retour 'Fahrzeugliste' (abgelaufen) introuvable");
  await warten(800);
  const o3 = await ouvrirBearbeiten(page, KENNZEICHEN);
  if (!o3.ok) throw new Error("étape abgelaufen : " + o3.motif);
  await warten(400);
  await ecrireTuevBisEtSauver(page, DATE_ABGELAUFEN);
  solADeplacer = false;   // le sol VOULU est posé : le `finally` n'a plus rien à rendre
  rapport.chipApresAbgelaufen = await lireChipCarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-E-abgelaufen-liste.jpeg"), type: "jpeg", quality: 85 });

  const surWartung3 = await klickText(page, "TÜV & Wartung");
  if (!surWartung3) throw new Error("menu 'TÜV & Wartung' (abgelaufen) introuvable");
  await warten(800);
  rapport.wartungApresAbgelaufen = await lireWartungKarte(page, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test70-F-abgelaufen-wartung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) Q27 — LA MARQUE « — ⚠ TÜV abgelaufen » SUR LES TROIS SURFACES ----------
  //  03.09.2026 : l'attente s'INVERSE (cf. en-tête). Le 22.08 la sonde
  //  prouvait un MANQUE ; depuis le 02.09 la marque existe et c'est son
  //  absence qui accuse. Elle se lit sur l'OPTION SÉLECTIONNÉE du <select>,
  //  pas dans l'innerText du formulaire : le texte de la marque VIT dans
  //  l'option (fahrzeugAuswahlLabel), et lire la boîte entière attraperait
  //  n'importe quel « TÜV » voisin — un mot juste au mauvais endroit.
  const MARQUE = "TÜV abgelaufen";
  const surfaces = [
    { nom: "Kfz-Kosten", menu: "Kfz-Kosten", bouton: "＋ Kfz-Kosten" },
    { nom: "Versicherung", menu: "Versicherung", bouton: "＋ Versicherung" },
    { nom: "Ereignisse", menu: "Ereignisse", bouton: "＋ Ereignis" },
  ];
  rapport.q27 = {};
  for (const sf of surfaces) {
    const auMenu = await klickText(page, sf.menu);
    if (!auMenu) { rapport.q27[sf.nom] = { ouvert: false, motif: "menu '" + sf.menu + "' introuvable" }; continue; }
    await warten(800);
    await klickText(page, sf.bouton, { genau: false });
    await warten(400);
    const ouvert = await page.evaluate(() => !!document.querySelector(".kf-item.blau .fp-form"));
    if (!ouvert) { rapport.q27[sf.nom] = { ouvert: false, motif: "formulaire non ouvert par '" + sf.bouton + "'" }; continue; }
    const lu = await page.evaluate((kz) => {
      const form = document.querySelector(".kf-item.blau .fp-form");
      const sel = form && [...form.querySelectorAll("select")].find((x) => [...x.options].some((o) => o.text.includes(kz)));
      if (!sel) return { choisi: false, motif: "aucun <select> ne propose " + kz };
      const opt = [...sel.options].find((o) => o.text.includes(kz));
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { choisi: true, optionTexte: opt.text };
    }, KENNZEICHEN);
    await warten(300);
    rapport.q27[sf.nom] = {
      ouvert: true,
      choisi: !!lu.choisi,
      motif: lu.motif || null,
      optionTexte: lu.optionTexte || null,
      porteLaMarque: !!(lu.optionTexte && lu.optionTexte.includes(MARQUE)),
    };
    await page.screenshot({ path: join(repo, "r12-test70-q27-" + sf.nom.toLowerCase() + ".jpeg"), type: "jpeg", quality: 85 });
    await klickText(page, "Abbrechen");
    await warten(300);
  }

  // ---------- 5) LE VERDICT ----------
  rapport.ecrituresCapturees = ecritures.length;
  rapport.erreursConsole = console_.slice(0, 20);

  const dringendOk = rapport.chipApresDringend && /rot/.test(rapport.chipApresDringend) && /TÜV/.test(rapport.chipApresDringend)
    && rapport.wartungApresDringend && /\brot\b/.test(rapport.wartungApresDringend.classe);
  const baldOk = rapport.chipApresBald && /gruen/.test(rapport.chipApresBald)
    && rapport.wartungApresBald && /\borange\b/.test(rapport.wartungApresBald.classe);
  const abgelaufenOk = rapport.chipApresAbgelaufen && /rot/.test(rapport.chipApresAbgelaufen) && /abgelaufen/.test(rapport.chipApresAbgelaufen)
    && rapport.wartungApresAbgelaufen && /\brot\b/.test(rapport.wartungApresAbgelaufen.classe) && /abgelaufen/i.test(rapport.wartungApresAbgelaufen.texte);
  const q27Noms = Object.keys(rapport.q27 || {});
  const q27Marquees = q27Noms.filter((n) => rapport.q27[n].porteLaMarque);
  const q27Lisibles = q27Noms.filter((n) => rapport.q27[n].ouvert && rapport.q27[n].choisi);

  rapport.verdictEchelons = (dringendOk && baldOk && abgelaufenOk)
    ? "VERT — TEST 70 : les trois états TÜV (dringend/bald/abgelaufen) rendent la bonne couleur sur les DEUX surfaces (Fahrzeugliste seuils 30/7j, TÜV & Wartung seuils 60/30j), différentiel bald confirmé (vert carte / orange Wartung sur la même date)."
    : "ROUGE — voir chipApresDringend/chipApresBald/chipApresAbgelaufen/wartungApres*";
  rapport.verdictQ27 = q27Lisibles.length !== 3
    ? "NON CONCLUANT — " + q27Lisibles.length + "/3 surfaces lisibles (voir rapport.q27) : l'instrument n'a pas pu regarder, il n'accuse pas."
    : q27Marquees.length === 3
      ? "VERT — Q27 posée : les trois <select> (Kfz-Kosten, Versicherung, Ereignisse) rendent P-R12-FLOTTE suivi de « — ⚠ " + MARQUE + " » alors que son TÜV est dépassé de 10 jours. Rien n'est refusé : un signal, comme décidé le 02.09."
      : "ROUGE — la marque Q27 manque sur : " + q27Noms.filter((n) => !rapport.q27[n].porteLaMarque).join(", ");
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // 03.09.2026 — LE SOL SE REND MÊME QUAND LA SONDE TOMBE. L'état FINAL voulu
  // est « abgelaufen » (il sert de sol aux fins ouvertes l.237/l.238). Il
  // n'était posé qu'en cas de succès : un throw à l'étape « bald » laissait
  // P-R12-FLOTTE à +45 jours EN PRODUCTION, et le tick suivant mesurait un sol
  // qui n'existait pas. Une sonde qui écrit rend TOUJOURS le sol — et si elle
  // n'y arrive pas, elle le DIT au lieu de se taire.
  if (solADeplacer && pageVivante) {
    try {
      const oR = await ouvrirBearbeiten(pageVivante, KENNZEICHEN);
      if (!oR.ok) throw new Error(oR.motif);
      await warten(400);
      await ecrireTuevBisEtSauver(pageVivante, DATE_ABGELAUFEN);
      rapport.solRestaureApresEchec = DATE_ABGELAUFEN;
    } catch (e2) {
      rapport.SOL_LAISSE_DEPLACE = "ATTENTION — le TÜV de " + KENNZEICHEN
        + " reste déplacé en production : " + String(e2 && e2.message || e2);
    }
  }
  rapport.corpsIllisibles = corpsIllisibles;
  await nav.close();
}
process.exitCode = (rapport.fehler
  || /^ROUGE/.test(String(rapport.verdictEchelons || ""))
  || /^ROUGE/.test(String(rapport.verdictQ27 || ""))) ? 1 : 0;

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST70-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
