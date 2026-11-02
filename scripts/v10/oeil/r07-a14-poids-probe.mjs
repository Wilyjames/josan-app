// ============================================================
//  V10 · R07 — A14 : LE POIDS. Soixante-neuf dossiers fois cinq types ;
//  la grille (WER IST NICHT PLANBAR, ÜBERSICHT — ALLE MITARBEITER ×
//  DOKUMENTTYPEN) et son interaction restent VIVES a l'echelle reelle de
//  production (l'etalon n325 : l'assistant nomme ses ecartes, il ne
//  gele pas — ici verifie sur l'ecran Dokumente & Scheine).
//
//  LECTURE SEULE STRICTE : aucun document, aucun type, aucun regime
//  touche — cette rubrique MESURE le rendu et l'interaction de lecture
//  sur les donnees REELLES des 69 (doctrine de l'entree 165 du Wortlaut,
//  jamais de bascule/creation/suppression ici).
//
//  CONTOURNEMENT ASSUME (K-0130, meme mecanisme que K-0142/K-0151/K-0166) :
//  connexion directe (compte de role "master", coffre DPAPI) dans un
//  contexte EPHEMERE — le couloir profil-R07/MAITRE reste sans session.
//
//  03.09.2026 — TROIS CECITES D'INSTRUMENT ENLEVEES (nuit des 32 mesureurs /
//  45 reparateurs, registre K-1452..K-1524) :
//    · les titres de section se lisaient par `(...||{}).innerText.includes()`,
//      qui leve DANS la page des qu'une .sec est sans titre : l'erreur rendue
//      ne nommait alors ni l'ecran ni la section ;
//    · l'attente du menu sortait MUETTE au bout de 60 s — la sonde mesurait
//      un ecran qui n'etait pas venu, et Q06/Q41 (profil inconnu → « konto »
//      + KEIN_PROFIL_TEXT) ressortait deguise en « onglet introuvable » ;
//    · une section ABSENTE se lisait comme une grille vide, et le verdict
//      accusait l'application de ce que l'instrument n'avait pas vu.
//  Ce que la sonde ne sait toujours pas juger seule est nomme, jamais devine.
//
//  Usage : node scripts/v10/oeil/r07-a14-poids-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function stabil(page, { maxS = 30, minMs = 800 } = {}) {
  const t0 = Date.now();
  await new Promise((r) => setTimeout(r, minMs));
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await page.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await new Promise((r) => setTimeout(r, 1000));
  }
  return { ms: Date.now() - t0, laenge: avant, ruhig: calme >= 2 };
}

// 03.09.2026 (Q06/Q41) : un profil INCONNU n'ouvre pas le menu master, il ouvre
// « konto » et y ecrit KEIN_PROFIL_TEXT (src/lib/roles.js l.501). Sans ce
// temoin, la sonde attendait « Mein Konto » soixante secondes EN SILENCE puis
// mourait plus loin sur « onglet 'Dokumente & Scheine' introuvable » — une
// phrase qui accuse l'ecran quand c'est le COMPTE qui n'a pas de profil.
const KEIN_PROFIL_TEXT = "Kein Profil hinterlegt";

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // 03.09.2026 : le clic passait par `document.querySelector(...).click()` NU —
  // bouton absent, l'erreur qui remonte est un « Cannot read properties of
  // null » sans sujet. On dit ce qui manque. L'ecran de connexion passe ses
  // chaines par tt() (six langues) : on vise la FORME, jamais un libelle.
  const envoiOk = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!envoiOk) throw new Error("bouton d'envoi du formulaire de connexion introuvable (form button[type=submit])");
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  let menuVu = false;
  for (let i = 0; i < 60 && !menuVu; i++) {
    const vu = await page.evaluate((sansProfil) => {
      const t = document.body.innerText;
      return { menu: t.includes("Mein Konto"), sansProfil: t.includes(sansProfil) };
    }, KEIN_PROFIL_TEXT);
    if (vu.sansProfil) {
      throw new Error("le compte de role 'master' ouvre « konto » avec KEIN_PROFIL_TEXT (Q06/Q41) — "
        + "aucun profil ne lui est rattache ; rien de ce qui suit ne mesurerait Dokumente & Scheine");
    }
    menuVu = vu.menu;
    if (!menuVu) await new Promise((s) => setTimeout(s, 1000));
  }
  // La boucle sortait MUETTE au bout de 60 s : la sonde continuait a mesurer
  // un ecran qui n'etait pas venu. Elle rend desormais ce qu'elle a vu.
  return { menu_vu: menuVu };
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const rapport = { am: new Date().toISOString(), console: [] };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.console.push("PAGEERROR " + String(e).slice(0, 300)));

  rapport.anmeldung = await anmelden(page, master.mail, pw);
  if (!rapport.anmeldung.menu_vu)
    throw new Error("le menu lateral (« Mein Konto ») n'est pas rendu apres 60 s — l'ecran n'est pas venu, "
      + "rien de ce qui suit ne mesurerait la grille");

  const t0 = Date.now();
  const okNav = await page.evaluate(() => {
    const clic = (lbl) => {
      const els = [...document.querySelectorAll("button,a,li,div,span")];
      const cible = els.find((e) => (e.innerText || "").trim() === lbl);
      if (!cible) return false;
      cible.click();
      return true;
    };
    return clic("Dokumente & Befähigungen");
  });
  if (!okNav) throw new Error("onglet 'Dokumente & Scheine' introuvable au menu");
  const stab1 = await stabil(page);
  rapport.premier_rendu_ms = Date.now() - t0;
  rapport.stabil_1 = stab1;

  const lecture = await page.evaluate(() => {
    const secs = [...document.querySelectorAll(".sec")];
    // 03.09.2026 : `(s.querySelector(".sec-t") || {}).innerText.includes(...)`
    // levait un TypeError DANS la page des qu'une seule .sec du DOM n'avait pas
    // de titre — le tick rendait alors « ERREUR : Cannot read properties of
    // undefined », qui ne nomme ni l'ecran ni la section manquante. Le titre se
    // lit par une chaine toujours definie, et l'ABSENCE de section se dit.
    const titre = (s) => ((s && s.querySelector(".sec-t")) || {}).innerText || "";
    const secGesperrt = secs.find((s) => titre(s).includes("WER IST NICHT PLANBAR"));
    const secUebersicht = secs.find((s) => titre(s).includes("ÜBERSICHT"));
    const badgeTxt = secGesperrt ? titre(secGesperrt) : null;
    const badgeN = badgeTxt ? parseInt((badgeTxt.match(/\((\d+)\)/) || [])[1], 10) : null;
    const items = secGesperrt ? [...secGesperrt.querySelectorAll(".kf-liste .kf-item.rot")] : [];
    const items_detail = items.map((it) => {
      const nom = (it.querySelector(".kf-item-t") || {}).innerText || "";
      const gruende = (it.querySelector(".kf-item-g") || {}).innerText || "";
      const nMotifs = gruende ? gruende.split(" · ").filter(Boolean).length : 0;
      return { nom, nMotifs, gruende_vide: !gruende.trim() };
    });
    const tbl = secUebersicht ? secUebersicht.querySelector("table.tbl") : null;
    const lignesTable = tbl ? tbl.querySelectorAll("tbody tr").length : 0;
    const colonnesTypen = tbl ? tbl.querySelectorAll("thead th").length - 1 : 0;
    const chipsGesperrtDansTable = tbl ? [...tbl.querySelectorAll("tbody tr .kf-chip.rot")].length : 0;
    return {
      badgeTxt, badgeN,
      items_ecran: items.length,
      items_avec_motifs_vides: items_detail.filter((d) => d.gruende_vide).length,
      motifs_par_personne: [...new Set(items_detail.map((d) => d.nMotifs))].sort((a, b) => a - b),
      lignesTable, colonnesTypen, chipsGesperrtDansTable,
      // Une section absente n'est pas « zero ligne » : on le DIT, sinon un
      // ecran non rendu se lit comme une grille vide et le verdict accuse
      // l'application (03.09.2026).
      section_nicht_planbar_trouvee: !!secGesperrt,
      section_uebersicht_trouvee: !!secUebersicht,
    };
  });
  rapport.lecture = lecture;
  await page.screenshot({ path: join(repo, "r07-a14-01-grille.jpeg"), type: "jpeg", quality: 70 });

  // --- Interaction sous charge : cliquer une ligne NON-PAR-DEFAUT de la
  //     matrice (K-0079/note_adoption du 28.08 : la ligne 0 est deja le
  //     Mitarbeiter selectionne par defaut -- un clic dessus est un no-op
  //     legitime, pas une preuve d'interaction. La ligne 2 force un VRAI
  //     changement de selection, mesure ici pour la premiere fois). ---
  const avantSel = await page.evaluate(() => {
    const sel = document.querySelector(".sec select.inp");
    return sel ? sel.value : null;
  });
  const t1 = Date.now();
  const clicLigneOk = await page.evaluate(() => {
    const secs = [...document.querySelectorAll(".sec")];
    const titre = (s) => ((s && s.querySelector(".sec-t")) || {}).innerText || "";
    const secUebersicht = secs.find((s) => titre(s).includes("ÜBERSICHT"));
    const tr = secUebersicht ? secUebersicht.querySelector("table.tbl tbody tr:nth-child(2)") : null;
    if (!tr) return false;
    tr.click();
    return true;
  });
  const stab2 = clicLigneOk ? await stabil(page, { maxS: 15 }) : null;
  const apresSel = clicLigneOk ? await page.evaluate(() => {
    const sel = document.querySelector(".sec select.inp");
    return sel ? sel.value : null;
  }) : null;
  rapport.interaction = {
    clic_deuxieme_ligne_ok: clicLigneOk,
    reponse_ms: clicLigneOk ? Date.now() - t1 : null,
    stabil_apres_clic: stab2,
    kasten_ouvert: clicLigneOk ? await page.evaluate(() => document.body.innerText.includes("UNTERLAGENKASTEN")) : null,
    selection_avant: avantSel,
    selection_apres: apresSel,
    selection_a_change: !!(avantSel && apresSel && avantSel !== apresSel),
  };
  await page.screenshot({ path: join(repo, "r07-a14-02-unterlagenkasten.jpeg"), type: "jpeg", quality: 70 });

  rapport.erreurs_console = rapport.console.slice();
  // lignesTable compte TOUS les Mitarbeiter (planbar + non-planbar) : la table
  // ÜBERSICHT rend une ligne par personne, le badge ne compte que les
  // non-planbar. lignesTable >= badgeN est donc la seule relation garantie —
  // l'egalite stricte etait vraie tant qu'aucun Mitarbeiter-test P-* planbar
  // n'existait, plus depuis le 27.08 (Wortlaut 174/175, 6 comptes P-R01-*
  // documentes et donc planbar) — confirme, BAUJOURNAL.md l.2870, stable
  // depuis le 22.08 (n334).
  rapport.verdict = (
    lecture.section_nicht_planbar_trouvee
    && lecture.section_uebersicht_trouvee
    && lecture.badgeN != null
    && lecture.items_ecran === lecture.badgeN
    && lecture.lignesTable >= lecture.badgeN
    && lecture.chipsGesperrtDansTable === lecture.badgeN
    && lecture.items_avec_motifs_vides === 0
    && rapport.interaction.clic_deuxieme_ligne_ok
    && rapport.interaction.kasten_ouvert
    && rapport.interaction.selection_a_change
    && rapport.console.length === 0
  ) ? "VERT" : "A_EXAMINER";
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = rapport.console.slice();
  rapport.verdict = "ERREUR";
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R07-A14-POIDS.json"), JSON.stringify(rapport, null, 1), "utf8");
  await nav.close();
}
