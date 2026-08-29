// ============================================================
//  V10 · R01 · A1 — LA MATRICE DES RÔLES : QUI ÉCRIT, QUI CLÔTURE.
//
//  rollen-probe.mjs (28.08) a déjà prouvé la moitié d'A1 : qui LIT — les
//  cinq rôles se connectent et le menu n'offre les vues de paie qu'à
//  ceux que DISPO_ALLOW nomme. Cette sonde prend la moitié restante :
//  qui ÉCRIT, qui CLÔTURE — À L'ÉCRAN, structurellement, SANS RIEN
//  MUTER. Aucun clic sur un input, aucune case cochée : elle lit
//  seulement `readOnly`/`disabled`/la présence des commandes, exactement
//  ce que lib/roles.js promet en code (LohnSaetze n'a pas de garde par
//  rôle ; LohnMonatView#toggleAb non plus — seul le menu, filtré par
//  DISPO_ALLOW, décide qui ATTEINT l'écran).
//
//  MATRICE COMPLÈTE (28.08, suite de K-0099) : K-0099 n'avait joué que
//  lohn et einsatzleiter. Ce tick ajoute master et chefin (DISPO_ALLOW
//  les nomme aux côtés de lohn : "loehne","lohnmonat","lohn","lohnauto"
//  — même attendu ECRIT+CLOTURE) et verwaltung (DISPO_ALLOW ne lui donne
//  AUCUNE de ces quatre vues — attendu AUCUNE-VUE, distinct du cas
//  LECTURE-SEULE d'einsatzleiter qui reçoit au moins lohnauto).
//
//  POURQUOI AUCUNE MUTATION ICI : le Grundlohn des semis P-R01-* est,
//  au moment où ce tick joue, sous investigation active (n°370, tick de
//  jugement séparé — dossier N370-SERRURE-DER-LOEHNE.md) sur CETTE MÊME
//  machine (chrome.exe / node.exe multiples vus au tick). Éditer un
//  taux maintenant risquerait de percuter cette mesure en cours. Cette
//  sonde ne touche donc À AUCUN moment app:stammdaten ni state:lohn% —
//  elle lit la STRUCTURE du DOM, jamais une valeur de paie.
//
//  CE QU'ELLE NE FAIT PAS : le réseau (une écriture refusée par l'écran
//  mais acceptée par la base est un défaut de sécurité — n°370 a déjà
//  établi que app:stammdaten n'est couvert par AUCUNE serrure lohn.select
//  pour la LECTURE ; l'écriture réseau reste à mesurer par un futur tick,
//  au travers d'un geste aussi prudent que celui de TEST 43, jamais par
//  un PATCH brut sur un blob qui porte les 69 salariés réels). La
//  Lohn-Freigabe verrouillée (bandeau documents/Klärung) reste aussi
//  hors de cette sonde — elle ne dépend pas du rôle mais des documents.
//
//  CE FICHIER N'EST PAS UNE SONDE, ET IL A COUTE UNE JOURNEE DE MESURE
//  (29.08, en jugeant K-0087). Il vivait dans schirm/proben/ sous le
//  suffixe .schirm.mjs, donc SCHIRM l'importait a chaque lauf — et sa
//  derniere ligne, `process.exit(...)`, TUAIT SCHIRM au milieu de sa
//  course, avec le code 0. Depuis le 28.08 14:50, aucun lauf non filtre
//  n'est donc alle au bout : cinq sondes jouees sur trente-cinq, aucun
//  rapport ecrit, et un « vert » impeccable rendu a la Porte. Il n'offre
//  d'ailleurs aucun `export const probe` : ce n'en a jamais ete une.
//  Il vit desormais dans schirm/laeufe/ — les LAUFS autonomes, qu'on
//  lance a la main et qui ont le droit de decider de leur code de
//  sortie ; SCHIRM ne les importe pas.
//
//  Usage : node scripts/v10/schirm/laeufe/lohn-a1-schreibrecht-cloture-rollen.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad } from "../../gemeinsam.mjs";
import { ROLLEN } from "../../oeil/rollen-konten.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const repo = dirname(dirname(dirname(dirname(fileURLToPath(import.meta.url)))));

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

async function naviLancen(marke) {
  for (let essai = 1; essai <= 5; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
        userDataDir: join(tmpdir(), "v10-a1-" + marke + "-" + process.pid + "-" + essai),
        args: ["--no-first-run", "--no-sandbox"],
        defaultViewport: { width: 1440, height: 1000 },
      });
    } catch (e) {
      console.log("  lancement Chrome, essai " + essai + "/5 : " + String(e).slice(0, 110));
      await new Promise((s) => setTimeout(s, 6000));
    }
  }
  throw new Error("Chrome ne se lance pas apres 5 essais");
}

const pw = geheimnis();
const CIBLES = [
  { drole: "lohn", attendu: "ECRIT+CLOTURE" },
  { drole: "master", attendu: "ECRIT+CLOTURE" },
  { drole: "chefin", attendu: "ECRIT+CLOTURE" },
  { drole: "einsatzleiter", attendu: "LECTURE-SEULE" },
  { drole: "verwaltung", attendu: "AUCUNE-VUE" },
];
const rapport = { am: new Date().toISOString(), rollen: {} };
let rouges = 0;

for (const cible of CIBLES) {
  const r = ROLLEN.find((x) => x.drole === cible.drole);
  const nav = await naviLancen(cible.drole);
  let verdict = "?", detail = {};
  try {
    const page = await nav.newPage();
    await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await new Promise((s) => setTimeout(s, 2500));
    await page.focus("input[type=email]");
    await page.keyboard.sendCharacter(r.mail);
    await page.focus("input[type=password]");
    await page.keyboard.sendCharacter(pw);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    let dedans = false;
    for (let i = 0; i < 20 && !dedans; i++) {
      await new Promise((s) => setTimeout(s, 900));
      dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
    }
    if (!dedans) throw new Error("connexion n'aboutit pas");
    // attend l'ancre de menu complet (meme discipline que rollen-probe, n387)
    let ancre = false;
    for (let i = 0; i < 60 && !ancre; i++) {
      ancre = await page.evaluate(() => {
        const t = document.body.innerText;
        return t.includes("Mein Konto") && t.includes("Showroom");
      });
      if (!ancre) await new Promise((s) => setTimeout(s, 1000));
    }
    if (!ancre) throw new Error("menu jamais rendu (ancre Mein Konto/Showroom absente)");

    if (cible.attendu === "ECRIT+CLOTURE") {
      // --- STUNDENLÖHNE : un input de taux existe-t-il, EDITABLE (pas
      //     readOnly/disabled) ? On ne le touche pas — on lit son etat.
      const clicOuvert = await page.evaluate(() => {
        const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
          .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "loehne"
            || /^\s*Stundenl(ö|oe)hne\s*$/i.test(e.innerText || ""));
        if (!c) return false; c.click(); return true;
      });
      if (!clicOuvert) throw new Error(`menu Stundenloehne introuvable pour le role ${cible.drole}`);
      await new Promise((s) => setTimeout(s, 3500));
      const loehne = await page.evaluate(() => {
        const inputs = [...document.querySelectorAll("table.tbl.loehne tbody input")];
        const rows = [...document.querySelectorAll("table.tbl.loehne tbody tr")].length;
        return {
          table_presente: !!document.querySelector("table.tbl.loehne"),
          lignes: rows,
          inputs_total: inputs.length,
          inputs_editables: inputs.filter((i) => !i.readOnly && !i.disabled).length,
        };
      });
      detail.stundenloehne = loehne;

      // --- LOHN-MONAT : la case "abgerechnet" existe-t-elle, cliquable ?
      const clicMonat = await page.evaluate(() => {
        const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
          .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "lohnmonat"
            || /^\s*Lohn-Monat\s*$/i.test(e.innerText || ""));
        if (!c) return false; c.click(); return true;
      });
      if (!clicMonat) throw new Error(`menu Lohn-Monat introuvable pour le role ${cible.drole}`);
      await new Promise((s) => setTimeout(s, 3500));
      const monat = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll("label.chk input[type=checkbox]")];
        const datev = [...document.querySelectorAll("button")].some((b) => /DATEV-Export/i.test(b.innerText || ""));
        const csv = [...document.querySelectorAll("button")].some((b) => /CSV exportieren/i.test(b.innerText || ""));
        return {
          cases_abgerechnet: boxes.length,
          cases_cliquables: boxes.filter((b) => !b.disabled).length,
          bouton_datev_present: datev,
          bouton_csv_present: csv,
        };
      });
      detail.lohnmonat = monat;

      const ok = loehne.table_presente && loehne.inputs_editables > 0
        && monat.cases_abgerechnet > 0 && monat.cases_cliquables === monat.cases_abgerechnet
        && monat.bouton_datev_present && monat.bouton_csv_present;
      verdict = ok ? "vert " : "ROUGE";
      detail.motif = ok
        ? `Stundenloehne: ${loehne.inputs_editables}/${loehne.inputs_total} inputs editables sur ${loehne.lignes} lignes · Lohn-Monat: ${monat.cases_cliquables}/${monat.cases_abgerechnet} cases abgerechnet cliquables, DATEV+CSV presents`
        : `ecart structurel — voir detail`;
    } else if (cible.attendu === "LECTURE-SEULE") {
      // einsatzleiter : lohnauto EN LECTURE — aucune saisie, aucune validation.
      const clicOuvert = await page.evaluate(() => {
        const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
          .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "lohnauto"
            || /^\s*Lohn\s*\(automatisch\)\s*$/i.test(e.innerText || ""));
        if (!c) return false; c.click(); return true;
      });
      if (!clicOuvert) throw new Error(`menu Lohn (automatisch) introuvable pour le role ${cible.drole}`);
      await new Promise((s) => setTimeout(s, 3500));
      const surface = await page.evaluate(() => {
        const zone = document.querySelector("main") || document.body;
        return {
          inputs_texte_nombre: zone.querySelectorAll("input[type=text], input[type=number]").length,
          checkboxes: zone.querySelectorAll("input[type=checkbox]").length,
          menu_porte_loehne: [...document.querySelectorAll("[data-view],[data-v]")]
            .some((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "loehne"),
          menu_porte_lohnmonat: [...document.querySelectorAll("[data-view],[data-v]")]
            .some((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "lohnmonat"),
          menu_porte_lohn: [...document.querySelectorAll("[data-view],[data-v]")]
            .some((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "lohn"),
        };
      });
      detail.lohnauto = surface;
      const ok = surface.inputs_texte_nombre === 0 && surface.checkboxes === 0
        && !surface.menu_porte_loehne && !surface.menu_porte_lohnmonat && !surface.menu_porte_lohn;
      verdict = ok ? "vert " : "ROUGE";
      detail.motif = ok
        ? "lohnauto sans aucune saisie/validation, et Stundenloehne/Lohn-Monat/Lohnabrechnungen absents du menu"
        : "ecart structurel — voir detail";
    } else {
      // verwaltung : AUCUNE vue de paie — ni saisie, ni meme le suivi lecture
      // seule que recoit einsatzleiter. Le menu ne doit porter NI lohnauto,
      // NI loehne, NI lohnmonat, NI lohn — l'absence EST le resultat attendu,
      // jamais une erreur de sonde (distinct du cas LECTURE-SEULE ci-dessus).
      const menu = await page.evaluate(() => {
        const vues = [...document.querySelectorAll("[data-view],[data-v]")]
          .map((e) => e.getAttribute("data-view") || e.getAttribute("data-v"));
        return {
          menu_porte_lohnauto: vues.includes("lohnauto"),
          menu_porte_loehne: vues.includes("loehne"),
          menu_porte_lohnmonat: vues.includes("lohnmonat"),
          menu_porte_lohn: vues.includes("lohn"),
          texte_mentionne_lohn: /\bLohn\b/i.test(document.body.innerText || ""),
        };
      });
      detail.menu = menu;
      const ok = !menu.menu_porte_lohnauto && !menu.menu_porte_loehne
        && !menu.menu_porte_lohnmonat && !menu.menu_porte_lohn;
      verdict = ok ? "vert " : "ROUGE";
      detail.motif = ok
        ? "aucune vue de paie dans le menu (lohnauto/loehne/lohnmonat/lohn tous absents)"
        : "ecart structurel — une vue de paie est atteignable — voir detail";
    }
  } catch (e) {
    verdict = "ROUGE"; detail = { fehler: String(e).slice(0, 200) };
  } finally { await nav.close(); }
  if (verdict.trim() === "ROUGE") rouges += 1;
  rapport.rollen[cible.drole] = { attendu: cible.attendu, verdict: verdict.trim(), ...detail };
  console.log(`  ${verdict} ${cible.drole.padEnd(14)} ${detail.motif || detail.fehler || ""}`);
}

console.log(JSON.stringify(rapport, null, 1));
console.log(rouges === 0
  ? "VERT · lohn/master/chefin ecrivent+cloturent structurellement, einsatzleiter est en lecture pure, verwaltung n'a aucune vue de paie."
  : `ROUGE · ${rouges}/${CIBLES.length} role(s) en ecart.`);
process.exit(rouges === 0 ? 0 : 1);
