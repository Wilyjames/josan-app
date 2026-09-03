// ============================================================
//  V10 · n°370 — LA PAIE DU MOIS, LUE A L'ECRAN, PAR ROLE.
//
//  POURQUOI CETTE SONDE EXISTE. Le dossier du n°370 exige un troisieme
//  fait, apres « la faille est fermee » et « le taux s'ecrit du bon
//  cote » : « la paie d'aout d'un P-R01-* est au centime identique avant
//  et apres ». La sonde d'ecriture le tentait au passage, avec deux
//  delais fixes (4,5 s puis 4 s) — et rendait des lignes VIDES, AVANT le
//  geste comme apres. Un delai fixe est faux deux fois (lecon du pilote
//  officiel) : ici il etait trop court, et la sonde a cru mesurer une
//  paie alors qu'elle mesurait un ecran pas encore rendu.
//
//  ELLE NE FAIT QUE LIRE. Aucune ecriture en production, jamais : ni un
//  taux, ni une heure, ni une validation. Elle ouvre Lohn (automatisch),
//  attend que l'ecran se TAISE, et rend le tableau tel quel.
//
//  03.09.2026, K-1414 · ELLE CHOISIT SON MOIS AVANT DE LIRE. Elle notait le
//  libelle du mois (`BÜRO-STUNDEN · <mois>`) et n'en faisait RIEN : le jour
//  ou l'ecran n'ouvre pas sur le mois attendu, « identique au centime »
//  compare deux mois differents — une cecite d'instrument prise pour un fait.
//  Mesure faite ce jour dans src : l'onglet Büro porte son PROPRE mois,
//  `useState(monthKey(new Date()))` servi par un `input[type=month]`
//  (src/modules/lohn/components/BueroTab.jsx:33 et :255 — les lignes disaient
//  :27 et :170, l'ecran a grandi le matin des 31 regles) — et NON la barre
//  `.mp` du Lohn-Monat. L'outil partage scripts/v10/schirm/lohn-monat-suchen.mjs
//  recule dans la barre `.mp` : il ne mord pas ici, le geste vit donc en clair
//  plus bas. Le mois voulu se lit A L'HORLOGE (K-1417), jamais en dur.
//
//  03.09.2026, MATIN (Q15 / Q16) · LE BANDEAU QU'ELLE CHERCHAIT N'EXISTE PLUS.
//  `gesperrt_hinweis` cherchait « Beträge nicht sichtbar … (lohn.select) ».
//  Cette phrase n'est plus rendue par aucun ecran : Q16 a decide que les euros
//  du suivi restent lisibles a l'Einsatzleitung, et le bandeau ne nomme plus
//  `lohn.select` — il dit « Stundensätze bleiben der Lohnbuchhaltung
//  vorbehalten… » (BueroTab.jsx:123, rendu :450). Une sonde qui cherche une
//  phrase morte rend « false » pour toujours : elle ne mesure plus rien, et son
//  faux tranquille passe pour une mesure. Elle cherche donc les DEUX — la
//  neuve, et l'ancienne comme temoin d'un deploiement en retard — et compte les
//  « — » que `betragZeigen` (:132) pose la ou les heures existent et le taux
//  n'est pas lisible. Un « — » n'est pas un zero : c'est la distinction meme
//  que le n°392 a posee.
//
//  Usage : node scripts/v10/oeil/n370-lohn-monat-lesen.mjs --rolle lohn
//          [--monat 2026-09]   defaut : le mois courant, lu a l'horloge
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const iR = process.argv.indexOf("--rolle");
const ROLLE = iR > 0 ? process.argv[iR + 1] : "lohn";
// 03.09.2026 · LE MOIS SE LIT A L'HORLOGE. Aucune date en dur ici : le mois
// courant est calcule au lancement, et `--monat 2026-08` ne sert qu'a
// re-mesurer un mois passe a la main. Format `YYYY-MM`, celui de
// `input[type=month]` — insensible a la langue de l'ecran (six langues).
const iM = process.argv.indexOf("--monat");
const jetzt = new Date();
const MONAT = iM > 0 && /^\d{4}-\d{2}$/.test(process.argv[iM + 1] || "")
  ? process.argv[iM + 1]
  : jetzt.getFullYear() + "-" + String(jetzt.getMonth() + 1).padStart(2, "0");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const konto = ROLLEN.find((r) => r.drole === ROLLE);
if (!konto) throw new Error("role inconnu : " + ROLLE);
const pw = geheimnis();
const html = await (await fetch("https://josan-cockpit.de/")).text();
const bundle = (html.match(/src="(\/assets\/index-[^"]+\.js)"/) || [])[1];
console.log("bundle servi : " + bundle + "  ·  role : " + ROLLE);

process.on("unhandledRejection", (e) => console.log("rejet ignore : " + String(e).slice(0, 90)));
// 03.09.2026 (K-0997) — le couloir de profil vit sous la RESERVE, en chemin
// ABSOLU : ~/JosanV10/couloirs. Il partait dans `tmpdir()`, hors du balayage
// des couloirs, comme celui qui a fabrique R08/ a la racine du depot.
const COULOIRE_STALL = join(homedir(), "JosanV10", "couloirs");
mkdirSync(COULOIRE_STALL, { recursive: true });
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
  userDataDir: join(COULOIRE_STALL, "v10-n370-monat-" + ROLLE + "-" + process.pid),
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});
const page = await nav.newPage();
const konsole = [];
page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));

/** L'attente qui ECOUTE : on rend la main quand l'ecran s'est tu deux
 *  mesures de suite (meme longueur de texte), jamais sur un delai fixe. */
async function stabil({ maxS = 40, minMs = 700 } = {}) {
  let vor = -1, gleich = 0;
  for (let i = 0; i < (maxS * 1000) / minMs; i++) {
    await new Promise((s) => setTimeout(s, minMs));
    const n = await page.evaluate(() => (document.body.innerText || "").length);
    if (n === vor && n > 0) { if (++gleich >= 2) return n; } else { gleich = 0; vor = n; }
  }
  return vor;
}

const rapport = { rolle: ROLLE, am: new Date().toISOString(), bundle };
try {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await stabil();
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(konto.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // 03.09.2026 · le bouton absent se NOMME. `querySelector(...).click()` sur
  // un ecran de connexion qui a bouge rendait « Cannot read properties of
  // null » — une panne d'instrument deguisee en panne d'app.
  await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) throw new Error("bouton de connexion introuvable (form button[type=submit])");
    b.click();
  });
  let dedans = false;
  for (let i = 0; i < 40 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion de " + konto.mail + " n'aboutit pas");
  await stabil();

  // 03.09.2026 · `[data-view]` et `[data-v]` n'existent NULLE PART dans src
  // (verifie ce jour, `grep -rn "data-view" src/` : aucune ligne). Seul le
  // libelle ouvrait donc la vue ; l'attribut mort partait en promesse. Le
  // menu est bati sur des libelles passes par `tt` (src/legacy/App.jsx:1294),
  // et c'est ce libelle qu'on cherche.
  const ouvert = await page.evaluate(() => {
    const c = [...document.querySelectorAll("button,a,li")]
      .find((e) => /^\s*Lohn\s*\(automatisch\)\s*$/i.test(e.innerText || ""));
    if (!c) return false;
    c.click(); return true;
  });
  rapport.lohnauto_gefunden = ouvert;
  await stabil();

  const ongOk = await page.evaluate(() => {
    const o = [...document.querySelectorAll("button,a,li,[role=tab]")]
      .find((e) => /^\s*B(ü|ue)ro\s*(🏢)?\s*$/i.test((e.innerText || "").trim()));
    if (!o) return false;
    o.click(); return true;
  });
  rapport.buero_tab_geklickt = ongOk;
  await stabil();

  // ---- LE MOIS, CHOISI AVANT LA LECTURE (K-1414, 03.09.2026).
  // L'onglet Büro tient son mois dans un `input[type=month]` (BueroTab.jsx:170).
  // On lit d'abord OU l'ecran a atterri, puis on le pose sur le mois voulu —
  // et seulement s'il differe. Poser une valeur sur un champ controle par
  // React demande le setter natif + un evenement `input` : sans lui React
  // reecrit son ancienne valeur au rendu suivant, et la sonde croirait avoir
  // choisi. Ce n'est PAS une ecriture en production : le mois est un etat
  // d'ecran, rien ne part vers la base.
  rapport.monat_soll = MONAT;
  rapport.monat_wahl = await page.evaluate((soll) => {
    const inp = document.querySelector("input[type=month]");
    if (!inp) return { feld: false, vorher: null, nachher: null };
    const vorher = inp.value;
    if (vorher === soll) return { feld: true, vorher, nachher: vorher, gesetzt: false };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, soll);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { feld: true, vorher, nachher: inp.value, gesetzt: true };
  }, MONAT);
  if (rapport.monat_wahl.gesetzt) await stabil();
  rapport.monat_gewaehlt = await page.evaluate(() => {
    const inp = document.querySelector("input[type=month]");
    return inp ? inp.value : null;
  });
  // Le verdict de l'instrument sur lui-meme : si le mois lu n'est pas le mois
  // voulu, tout ce qui suit parle d'un AUTRE mois — le rapport le dit, il ne
  // laisse pas le lecteur le deviner.
  rapport.monat_stimmt = rapport.monat_gewaehlt === MONAT;

  const t = await page.evaluate(() => document.body.innerText || "");
  const i = t.indexOf("MITARBEITER");
  rapport.tabelle = i >= 0 ? t.slice(i, i + 1400) : null;
  rapport.spalten_euro = /Baustelle \(€\)/i.test(t) && /B(ü|ue)ro \(€\)/i.test(t);
  // 03.09 (Q16) : le bandeau NEUF, l'ancien comme temoin, et les tirets.
  rapport.vorbehalt_hinweis = /Stundens(ä|ae)tze bleiben der Lohnbuchhaltung vorbehalten/.test(t);
  rapport.altes_band = /Betr(ä|ae)ge nicht sichtbar/.test(t);
  rapport.betrag_unbekannt = (t.match(/(^|\t)—(\t|$)/gm) || []).length;
  rapport.monat = (t.match(/B(?:Ü|ü|UE)RO-STUNDEN\s*·\s*([^\n]+)/) || [])[1] || null;
  rapport.konsole = konsole;
  await page.screenshot({ path: join(repo, "docs/AUTOPILOT/V10/v10-n370-monat-" + ROLLE + ".jpeg"), type: "jpeg", quality: 72 });
  console.log("colonnes euro : " + rapport.spalten_euro + " · bandeau Q16 : " + rapport.vorbehalt_hinweis
    + (rapport.altes_band ? " ⚠ ANCIEN BANDEAU (lohn.select) ENCORE SERVI" : "")
    + " · montants « — » : " + rapport.betrag_unbekannt
    + " · mois voulu " + MONAT + " · mois ouvert " + rapport.monat_gewaehlt
    + (rapport.monat_stimmt ? "" : "  ⚠ MOIS NON ATTEINT — la lecture ci-dessous parle d'un autre mois")
    + " · libelle : " + rapport.monat);
  console.log("--- TABLEAU ---\n" + (rapport.tabelle || "(MITARBEITER introuvable)"));
  console.log("console : " + konsole.length + " erreur(s)");
} catch (e) {
  rapport.fehler = String(e).slice(0, 300);
  console.log("ERREUR : " + rapport.fehler);
} finally {
  // 03.09.2026 · le navigateur se ferme MEME si l'ecriture du rapport casse :
  // un `writeFileSync` qui echoue (dossier absent, disque plein) laissait un
  // Chrome headless vivant, et le couloir suivant mourait sur « browser is
  // already running ». Les deux gestes sont donc separes, le second inconditionnel.
  try {
    writeFileSync(join(repo, "docs/AUTOPILOT/V10/N370-MONAT-" + ROLLE.toUpperCase() + ".json"),
      JSON.stringify(rapport, null, 1), "utf8");
  } catch (e) { console.log("rapport NON ecrit : " + String(e).slice(0, 200)); }
  await nav.close().catch((e) => console.log("fermeture du navigateur : " + String(e).slice(0, 120)));
}
