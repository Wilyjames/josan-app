// ============================================================
//  V10 · R08 — TEST 13 : EXPORT EXCEL (BAUKASTEN) ET PDF DU PLAN,
//  JOUES A L'ECRAN (dossier R08, "CE QUI RESTE" : TEST 13 non
//  entierement joue -- creation/copie deja mesurees par K-0102, mais
//  l'export jamais).
//
//  GESTE : role master (deja connu de ce Revier, coffre DPAPI), PLANUNG
//  -> Wochenplan -> recherche P-R08-BAUSTELLE (semis persistant, K-0073
//  et suivants) -> ouverture du detail -> plan-toolbar.
//  1) "Excel (Baukasten)" : clic, mesure du toast (succes/echec), et
//     capture reelle du telechargement via CDP Page.setDownloadBehavior
//     (le fichier existe-t-il, sa taille est-elle non nulle, son
//     extension est-elle .xlsx).
//  2) "Plan als PDF" : clic, capture du nouvel onglet ouvert par
//     window.open (ecoute sur targetcreated), lecture de son titre et
//     de son contenu (le nom de la Baustelle P-R08-BAUSTELLE y figure).
//  3) Zero ecriture en base : les deux exports sont des lectures pures
//     (aucun bouton "planifier" ni "supprimer" touche).
//
//  ------------------------------------------------------------
//  MISE A JOUR 03.09.2026 (tick d'adaptation « oeil-54 ») :
//  · le champ de recherche du Wochenplan passe par tt() (six langues) —
//    on le vise par la STRUCTURE (`.fsearch-bar input`, App.jsx l.4188),
//    le placeholder allemand n'est plus qu'un filet, et la sonde dit par
//    quel chemin elle a trouve le champ ;
//  · TROIS CATCH MUETS avalaient une erreur : la resolution du popup
//    (`catch { resolve(null) }` faisait passer un onglet qui a leve pour
//    un popup bloque), la capture d'image du popup et sa fermeture. Ils
//    posent tous leur motif dans `constats` maintenant ;
//  · l'ecouteur `targetcreated` et son minuteur de 6 s n'etaient jamais
//    demontes : la sonde restait vivante apres son dernier constat ;
//  · le dossier de telechargement temporaire n'etait jamais rendu — il
//    s'accumulait sous %TEMP% a chaque passage. Efface en `finally` ;
//  · `warten` etait recopie depuis gemeinsam.mjs ; il en vient.
//  ------------------------------------------------------------
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir, tmpdir } from "node:os";
import { mkdtempSync, readdirSync, statSync, rmSync } from "node:fs";
import { chromePfad, warten, klickText, wartenAufMenue } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

// 03.09.2026 — helper duplique retire : `klickText` de gemeinsam.mjs fait
// exactement cela (meme tri « le plus petit element cliquable »).
const klickTexte = (p, txt, o = {}) => klickText(p, txt, o);

// 03.09.2026 — meme correction que dans r08-porte-schicht-probe.mjs : le
// placeholder est traduit (tt), la structure ne l'est pas.
async function chercherBaustelle(p, valeur) {
  return p.evaluate((placeholderBit, val) => {
    const parStructure = document.querySelector(".fsearch-bar input:not([type=date])");
    const parTexte = [...document.querySelectorAll("input")]
      .find((i) => (i.placeholder || "").includes(placeholderBit));
    const inp = parStructure || parTexte;
    if (!inp) return { ok: false, chemin: null };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, chemin: parStructure ? "structure .fsearch-bar" : "placeholder allemand" };
  }, "Suchen — Baustelle", valeur);
}

const pw = geheimnis();
const dlDir = mkdtempSync(join(tmpdir(), "r08-t13-export-"));
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { excel: null, pdf: null, erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  const cdp = await page.createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dlDir });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  // 03.09.2026 — l'attente du menu vient de gemeinsam.mjs (meme fait attendu,
  // pas de 500 ms au lieu de 1 s, et une absence NOMMEE).
  const dedans = await wartenAufMenue(page, 40);
  if (!dedans) throw new Error("connexion master : le menu ne s'est jamais rendu en 40 s");

  // ---------- Wochenplan : ouvrir le detail de P-R08-BAUSTELLE ----------
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);

  const okSearch = await chercherBaustelle(page, NOM_TEST);
  constats.champ_de_recherche = okSearch;
  if (!okSearch.ok) throw new Error("champ de recherche introuvable (ni .fsearch-bar input, ni un placeholder allemand)");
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

  const surToolbar = await page.evaluate(() => !!document.querySelector(".plan-toolbar"));
  if (!surToolbar) throw new Error("plan-toolbar introuvable — l'ecran attendu n'est pas rendu");
  await bild(page, "r08-t13-a-toolbar-avant.jpeg");

  // ---------- 1) Excel (Baukasten) ----------
  const avantFichiers = new Set(readdirSync(dlDir));
  const clicExcel = await klickTexte(page, "Excel (Baukasten)");
  if (!clicExcel) throw new Error("bouton Excel (Baukasten) introuvable");
  await warten(600);
  // Les toasts se lisent DANS `.toasts .toast` (App.jsx l.1086), jamais dans
  // le corps entier de la page — un body.innerText large reprend aussi le
  // libelle du bouton lui-meme, qui matche n'importe quel motif large.
  const ligneToastExcel = await page.evaluate(() => {
    const t = [...document.querySelectorAll(".toasts .toast")].map((e) => e.innerText.trim());
    return t.find((l) => /Excel/i.test(l)) || t[0] || null;
  });
  await warten(1400);

  let fichierExcel = null;
  for (let i = 0; i < 10 && !fichierExcel; i++) {
    const apres = readdirSync(dlDir).filter((f) => !avantFichiers.has(f) && !f.endsWith(".crdownload"));
    if (apres.length) fichierExcel = apres[0];
    else await warten(500);
  }
  const tailleExcel = fichierExcel ? statSync(join(dlDir, fichierExcel)).size : 0;
  constats.excel = {
    bouton_trouve: true,
    toast_ligne: ligneToastExcel,
    toast_succes: /erstellt/i.test(ligneToastExcel || ""),
    toast_echec: /fehlgeschlagen/i.test(ligneToastExcel || ""),
    fichier_telecharge: fichierExcel,
    fichier_extension_xlsx: fichierExcel ? fichierExcel.endsWith(".xlsx") : false,
    fichier_taille_octets: tailleExcel,
  };
  await bild(page, "r08-t13-b-apres-excel.jpeg");

  // ---------- 2) Plan als PDF ----------
  // 03.09.2026 — LE CATCH MUET EST LEVE. `catch { resolve(null) }` rendait
  // un onglet qui avait LEVE indiscernable d'un popup jamais ouvert : la
  // sonde ecrivait alors « popup_ouverte: false » et le lecteur suivant
  // cherchait un bloqueur de pop-ups qui n'existait pas. Le motif est pose.
  // L'ecouteur et son minuteur sont demontes : la sonde ne survit plus a
  // son dernier constat.
  let popup = null;
  let minuteur = null;
  let popupResolve = () => {};
  const surPopup = new Promise((resolve) => { popupResolve = resolve; });
  const surTarget = async (target) => {
    try { popupResolve(await target.page()); }
    catch (e) { constats.pdf_popup_erreur = String((e && e.message) || e); popupResolve(null); }
  };
  ctx.once("targetcreated", surTarget);
  const clicPdf = await klickTexte(page, "Plan als PDF");
  if (!clicPdf) throw new Error("bouton Plan als PDF introuvable");
  const minuterie = new Promise((r) => { minuteur = setTimeout(() => r(null), 6000); });
  popup = await Promise.race([surPopup, minuterie]);
  clearTimeout(minuteur);
  ctx.off?.("targetcreated", surTarget);

  if (popup) {
    await warten(1200);
    let titrePopup = null, textePopup = "";
    try { titrePopup = await popup.title(); }
    catch (e) { constats.pdf_titre_erreur = String((e && e.message) || e); }
    try { textePopup = await popup.evaluate(() => document.body.innerText); }
    catch (e) { constats.pdf_texte_erreur = String((e && e.message) || e); }
    try { await bild(popup, "r08-t13-c-pdf-popup.jpeg"); }
    catch (e) { constats.pdf_image_erreur = String((e && e.message) || e); }
    constats.pdf = {
      bouton_trouve: true,
      popup_ouverte: true,
      titre_popup: titrePopup,
      // Un texte qu'on n'a PAS pu lire n'est pas un texte qui ne contient rien :
      // le verdict le dit au lieu de rendre `false` comme si c'etait mesure.
      contient_nom_baustelle: (constats.pdf_texte_erreur)
        ? "non mesurable — la lecture du popup a leve"
        : (textePopup.includes(NOM_TEST) || /Einsatzplan/i.test(titrePopup || "")),
      extrait: textePopup.slice(0, 300),
    };
    try { await popup.close(); }
    catch (e) { constats.pdf_fermeture_erreur = String((e && e.message) || e); }
  } else {
    const toastApres = await texte(page);
    const lignePopupBloque = toastApres.split("\n").find((l) => /Pop-ups erlauben/i.test(l)) || null;
    constats.pdf = {
      bouton_trouve: true,
      popup_ouverte: false,
      toast_popup_bloque: lignePopupBloque,
    };
  }

} catch (err) {
  constats.fehler = String(err && err.stack || err);
  process.exitCode = 1;
} finally {
  // 03.09.2026 — le sol est rendu : le navigateur, ET le dossier de
  // telechargement temporaire, qui restait sous %TEMP% a chaque passage
  // (un .xlsx par mesure, jamais efface). Aucun catch n'est muet : si le
  // menage echoue, le rapport le porte.
  await nav.close().catch((e) => { constats.fermeture_navigateur = String((e && e.message) || e); });
  try { rmSync(dlDir, { recursive: true, force: true }); }
  catch (e) { constats.menage_dossier_temp = String((e && e.message) || e); }
  console.log(JSON.stringify(constats, null, 2));
}
