// ============================================================
//  V10 · R08 — A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT), ETAPES 2/3/4 :
//  BESTAETIGUNG, DURCHFUEHRUNG ET BILANZ, JOUEES A L'ECRAN, EN UNE SEULE
//  SESSION NAVIGATEUR CONTINUE (lecon de K-0448/K-0463 : jamais reprendre
//  entre deux sessions/rechargements separes sur un fixture partage).
//
//  CONSTAT PREALABLE (02.09, tick d'origine) : la Bestaetigung fermee par K-0384 a ete
//  PERDUE — K-0448 a detruit puis recree le Kasten Samstag de
//  P-R08-BAUSTELLE en testant le chemin OK de l'entree 28, et sa
//  restauration n'a repose QUE le Kasten et son adresse, jamais le
//  personnel (verifie ce tick : #k2-detail Samstag = 0 nom). Ce script
//  REJOUE donc la chaine depuis la pose, pas seulement Durchfuehrung/
//  Bilanz.
//
//  GESTE : role einsatzleiter (coffre DPAPI). PLANUNG -> Wochenplan ->
//  P-R08-BAUSTELLE -> Samstag -> + Mitarbeiter -> P-R01-VOLLZEIT.
//  KOMMUNIKATION -> Bestaetigungen -> Rueckmeldung erfassen -> Grund ->
//  la ligne Schicht precise (jamais "Ganze Woche", lecon K-0384) -> OK.
//  KOMMUNIKATION -> Durchfuehrung -> Alle -> la ligne -> Durchgefuehrt.
//  PLANUNG -> Wochenbilanz -> lecture du nom.
//
//  Usage : node scripts/v10/oeil/r08-a2-durchfuehrung-bilanz-probe.mjs
//
//  ADAPTATION 03.09.2026 (nuit, tick oeil-45), apres les 32 mesureurs et
//  les 45 reparateurs du 02.09 (245 defauts, 73 graves, K-1452..K-1524 ;
//  dossier des regles clos par K-1542) :
//   · Q25 — « + Mitarbeiter » NE PRE-CHOISIT PLUS de nom (la carte de la
//     mosaique affiche desormais « (offen) », App.jsx l. 2127). La ligne
//     ajoutee arrive donc VIDE : la sonde ne prend plus le champ par un
//     calcul d'indice (`inps[length - 2]`, faux des qu'une autre ligne
//     existait), elle prend le DERNIER champ « gemeldet » RESTE VIDE et
//     refuse d'ecraser un nom pose par quelqu'un d'autre.
//   · Le champ « Suchen — Baustelle » etait pose sans verifier qu'il
//     existe : absent, l'evaluate levait un TypeError anonyme au lieu de
//     nommer la cause.
//   · Le jeton d'ecluse n'etait rendu que par le gestionnaire `exit` ; il
//     l'est aussi dans le `finally`, avec une fermeture de navigateur qui
//     ne peut plus garder le Chrome verrouille pour la nuit.
//   · Les captures s'ecrivaient sous process.cwd() (chemin relatif, meme
//     famille que K-0997) : elles sont ancrees sur le depot.
//   · Le script sortait en 0 meme quand le verdikt etait faux : il pose
//     desormais process.exitCode.
//  Aucune date en dur ici : la semaine lue est celle de l'ecran (banc
//  v10.keine-sonde-friert-ein-datum-ein).
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// L'ECLUSE DU NAVIGATEUR (29.08) : un seul Chrome vit a la fois. Nom
// unique par processus, jeton rendu meme si la sonde meurt mal.
const MOI_CHROME = `r08-a2-bilanz-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// 03.09 (oeil-45) : les captures s'ecrivaient la ou le shell se trouvait.
// Elles sont ancrees sur le depot par import.meta.url — jamais un chemin
// relatif (K-0997 : R08/ et UserswilfrJosanV10profil/ nes de cet oubli).
const ici = dirname(fileURLToPath(import.meta.url));
const BILDER = join(ici, "..", "..", "..", "docs", "AUTOPILOT", "V10");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_BAUSTELLE = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";
const GRUND = "Nacherfassung durch Einsatzleitung — R08 A2 (K-0474 Fortsetzung)";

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
const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 })
  .catch(() => { /* une capture ratee n'annule pas une mesure reussie */ });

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

async function setzeFeld(p, selecteur, valeur) {
  return p.evaluate((sel, val) => {
    const inp = document.querySelector(sel);
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, selecteur, valeur);
}

const pw = geheimnis();
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}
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
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  // ---------- ETAPE 1bis : REPOSER LE CANDIDAT (Bestaetigung K-0384 perdue) ----------
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);
  // 03.09 (oeil-45) : sans ce garde-fou, un champ de recherche renomme
  // faisait lever un TypeError anonyme dans la page ; on nomme la cause.
  const rechercheOk = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_BAUSTELLE);
  constats.recherche_baustelle = rechercheOk;
  if (!rechercheOk) throw new Error("champ « Suchen — Baustelle » introuvable au Wochenplan");
  await warten(1200);

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_BAUSTELLE);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);

  const felderAvant = await page.evaluate(() => document.querySelectorAll('#k2-detail input[list="k2-manames"]').length);
  constats.felder_avant_pose = felderAvant;
  await bild(page, "r08-a2-a-kasten-avant-pose.jpeg");

  if (felderAvant === 0) {
    const ligneAjoutee = await klickTexte(page, "+ Mitarbeiter", { genau: false });
    constats.ligne_ajoutee = ligneAjoutee;
    if (!ligneAjoutee) throw new Error("bouton + Mitarbeiter introuvable");
    await warten(900);
    // Q25 (02.09) : « + Mitarbeiter » ne pre-choisit plus de nom — la
    // ligne naît VIDE et la carte de la mosaique affiche « (offen) ».
    // L'ancien `inps[inps.length - 2]` supposait que la derniere paire
    // (gemeldet, abgerechnet) etait forcement la ligne neuve : faux des
    // qu'une autre ligne existe, et cela ECRASAIT un nom deja pose. On
    // prend le dernier champ « gemeldet » RESTE VIDE, jamais un plein.
    const nomOk = await page.evaluate((val) => {
      const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
      const gemeldet = inps.filter((_, i) => i % 2 === 0); // gemeldet, puis abgerechnet
      const vides = gemeldet.filter((i) => !(i.value || "").trim());
      const inp = vides[vides.length - 1];
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, val);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("blur", { bubbles: true }));
      return true;
    }, CANDIDAT);
    constats.nom_pose_ok = nomOk;
    if (!nomOk) throw new Error("aucun champ « Gemeldet als » VIDE apres « + Mitarbeiter » "
      + "(Q25 : la ligne devrait naitre vide, la carte affichant « (offen) »)");
    await warten(1500);
  } else {
    constats.deja_pose = true;
  }

  const releve = await page.evaluate((val) => {
    const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
    const inp = inps.find((i) => i.value === val);
    return { nom_present: !!inp };
  }, CANDIDAT);
  constats.pose_verifiee = releve;
  await bild(page, "r08-a2-b-kasten-apres-pose.jpeg");
  if (!releve.nom_present) throw new Error(`${CANDIDAT} absent du Kasten apres la pose — la porte a-t-elle refuse ?`);

  await klickTexte(page, "Zuklappen", { genau: false });
  await warten(500);

  // ---------- ETAPE 2 : BESTAETIGUNG (cible la ligne Schicht precise) ----------
  await klickTexte(page, "KOMMUNIKATION");
  await warten(500);
  await klickTexte(page, "Bestätigungen", { genau: false });
  await warten(1500);

  const panelOuvert = await page.evaluate((nom) => {
    const zeilen = [...document.querySelectorAll(".ub-item, .ub-row, li, div")].filter((e) =>
      (e.innerText || "").includes(nom) && (e.querySelector && e.querySelector("button")));
    return zeilen.length;
  }, CANDIDAT);
  constats.candidats_bestaetigung_trouves = panelOuvert;

  const boutonRepondre = await page.evaluate((nom) => {
    const boutons = [...document.querySelectorAll("button")].filter((b) => (b.innerText || "").includes("Rückmeldung erfassen"));
    // Le bouton est proche du bloc qui nomme le candidat.
    const cible = boutons.find((b) => {
      let node = b;
      for (let i = 0; i < 6 && node; i++) { node = node.parentElement; if (node && (node.innerText || "").includes(nom)) return true; }
      return false;
    });
    if (!cible) return false;
    cible.scrollIntoView({ block: "center" }); cible.click(); return true;
  }, CANDIDAT);
  constats.bouton_rueckmeldung_erfassen = boutonRepondre;
  if (!boutonRepondre) throw new Error(`bouton "Rückmeldung erfassen" introuvable pour ${CANDIDAT}`);
  await warten(800);

  const grundOk = await page.evaluate((baustelle, grund) => {
    const inp = [...document.querySelectorAll("input.inp")].find((i) => (i.placeholder || "").includes("Grund"));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, grund);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, NOM_BAUSTELLE, GRUND);
  constats.grund_saisi = grundOk;
  await bild(page, "r08-a2-c-bestaetigung-panel.jpeg");

  const cliqueLigneSchicht = await page.evaluate((baustelle) => {
    const lignes = [...document.querySelectorAll(".ub-erf-s")];
    const cible = lignes.find((l) => (l.innerText || "").includes(baustelle));
    if (!cible) return { trouve: false, lignes_vues: lignes.map((l) => l.innerText.slice(0, 120)) };
    const bouton = cible.querySelector("button.bst-ok.mini");
    if (!bouton || bouton.disabled) return { trouve: true, bouton_dispo: false, texte_ligne: cible.innerText };
    bouton.click();
    return { trouve: true, bouton_dispo: true, texte_ligne: cible.innerText };
  }, NOM_BAUSTELLE);
  constats.confirmation_ligne = cliqueLigneSchicht;
  if (!cliqueLigneSchicht.trouve) throw new Error(`aucune ligne Schicht ${NOM_BAUSTELLE} dans le panneau de reponse`);
  if (!cliqueLigneSchicht.bouton_dispo) throw new Error(`bouton de confirmation de la ligne desactive ou introuvable : ${JSON.stringify(cliqueLigneSchicht)}`);
  await warten(1200);
  await bild(page, "r08-a2-d-bestaetigung-apres-clic.jpeg");

  // La Rueckmeldung erfasst par un role stellvertretend n'ecrit PAS encore
  // state:conf — elle attend sa VALIDATION par l'Einsatzleitung (section 2
  // du board, "WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG").
  const validation = await page.evaluate((nom, baustelle) => {
    const lignes = [...document.querySelectorAll(".ub-rk")];
    const cible = lignes.find((l) => (l.innerText || "").includes(nom) && (l.innerText || "").includes(baustelle));
    if (!cible) return { trouve: false, lignes_vues: lignes.map((l) => l.innerText.slice(0, 200)) };
    const bouton = [...cible.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Validieren"));
    if (!bouton || bouton.disabled) return { trouve: true, bouton_dispo: false, texte: cible.innerText };
    bouton.click();
    return { trouve: true, bouton_dispo: true, texte: cible.innerText };
  }, CANDIDAT, NOM_BAUSTELLE);
  constats.validation_rueckmeldung = validation;
  if (!validation.trouve) throw new Error(`aucune Rueckmeldung en attente de validation pour ${CANDIDAT}/${NOM_BAUSTELLE}`);
  if (!validation.bouton_dispo) throw new Error(`bouton Validieren & übernehmen indisponible : ${JSON.stringify(validation)}`);

  // La validation ecrit en base de facon asynchrone (await dans erfasse()/
  // validiere()) : attendre le toast OU la disparition de la ligne, jamais
  // un delai fixe — un delai trop court fait relire un ecrit pas encore
  // flushe (piege rencontre en ecrivant ce script : 1,5s fixe => faux echec).
  let ligneDisparue = false;
  for (let i = 0; i < 15 && !ligneDisparue; i++) {
    await warten(1000);
    ligneDisparue = await page.evaluate((nom, baustelle) =>
      ![...document.querySelectorAll(".ub-rk")].some((l) => l.innerText.includes(nom) && l.innerText.includes(baustelle)),
      CANDIDAT, NOM_BAUSTELLE);
  }
  constats.validation_ligne_disparue = ligneDisparue;
  await bild(page, "r08-a2-d2-bestaetigung-validee.jpeg");
  if (!ligneDisparue) throw new Error("la Rueckmeldung reste en attente de validation apres 15s — validation non appliquee");

  // Rechargement complet, meme lecon que pour Durchfuehrung plus bas :
  // ne jamais conclure sur l'etat du composant en place.
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(2500);
  await klickTexte(page, "KOMMUNIKATION");
  await warten(500);
  await klickTexte(page, "Bestätigungen", { genau: false });
  await warten(1500);
  const bestaetigungApresReload = await page.evaluate((nom, baustelle) => {
    const items = [...document.querySelectorAll("[class]")].filter((e) =>
      (e.innerText || "").includes(nom) && (e.innerText || "").includes(baustelle) && (e.innerText || "").length < 400);
    const plusPetit = items.sort((a, b) => a.innerText.length - b.innerText.length)[0];
    return { texte: plusPetit ? plusPetit.innerText.slice(0, 300) : null,
      encore_en_attente_validation: document.body.innerText.includes(nom) &&
        [...document.querySelectorAll(".ub-rk")].some((l) => l.innerText.includes(nom) && l.innerText.includes(baustelle)) };
  }, CANDIDAT, NOM_BAUSTELLE);
  constats.bestaetigung_apres_reload = bestaetigungApresReload;
  await bild(page, "r08-a2-d3-bestaetigung-apres-reload.jpeg");

  // ---------- ETAPE 3 : DURCHFUEHRUNG ----------
  await klickTexte(page, "KOMMUNIKATION");
  await warten(500);
  await klickTexte(page, "Durchführung", { genau: false });
  await warten(1500);
  await klickTexte(page, "Alle", { genau: true });
  await warten(800);

  const avantStatut = await page.evaluate((nom, baustelle) => {
    const items = [...document.querySelectorAll(".kf-item")];
    const cible = items.find((it) => it.innerText.includes(nom) && it.innerText.includes(baustelle));
    if (!cible) return { trouve: false };
    const chip = cible.querySelector(".kf-chip");
    return { trouve: true, texte: cible.innerText.slice(0, 300),
      classe: cible.className, chip_texte: chip ? chip.innerText.trim() : null };
  }, CANDIDAT, NOM_BAUSTELLE);
  constats.ligne_avant_durchfuehrung = avantStatut;
  await bild(page, "r08-a2-e-durchfuehrung-avant.jpeg");
  if (!avantStatut.trouve) throw new Error(`ligne ${CANDIDAT}/${NOM_BAUSTELLE} introuvable au board Durchfuehrung`);

  if (!avantStatut.classe.includes("gruen")) {
    const clicOk = await page.evaluate((nom, baustelle) => {
      const items = [...document.querySelectorAll(".kf-item")];
      const cible = items.find((it) => it.innerText.includes(nom) && it.innerText.includes(baustelle));
      if (!cible) return false;
      const bouton = [...cible.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Durchgeführt"));
      if (!bouton) return false;
      bouton.click(); return true;
    }, CANDIDAT, NOM_BAUSTELLE);
    constats.clic_durchgefuehrt = clicOk;
    if (!clicOk) throw new Error("bouton ✓ Durchgeführt introuvable sur la ligne cible");
    await warten(1500);
  }

  await bild(page, "r08-a2-f-durchfuehrung-apres.jpeg");

  // Rechargement complet — jamais conclure sur l'etat du composant en place.
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(2500);
  await klickTexte(page, "KOMMUNIKATION");
  await warten(500);
  await klickTexte(page, "Durchführung", { genau: false });
  await warten(1500);
  await klickTexte(page, "Alle", { genau: true });
  await warten(800);
  const apresReload = await page.evaluate((nom, baustelle) => {
    const items = [...document.querySelectorAll(".kf-item")];
    const cible = items.find((it) => it.innerText.includes(nom) && it.innerText.includes(baustelle));
    if (!cible) return { trouve: false };
    const chip = cible.querySelector(".kf-chip");
    return { trouve: true, texte: cible.innerText.slice(0, 300),
      classe_gruen: cible.className.includes("gruen"), chip_texte: chip ? chip.innerText.trim() : null };
  }, CANDIDAT, NOM_BAUSTELLE);
  constats.ligne_apres_reload = apresReload;
  await bild(page, "r08-a2-g-durchfuehrung-apres-reload.jpeg");

  // ---------- ETAPE 4 : WOCHENBILANZ ----------
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenbilanz", { genau: false });
  await warten(1500);

  const ligneBilanz = await page.evaluate((nom) => {
    const body = document.body.innerText;
    const idx = body.indexOf(nom);
    if (idx === -1) return { trouve: false, extrait_body: body.slice(0, 500) };
    return { trouve: true, extrait: body.slice(Math.max(0, idx - 50), idx + 300) };
  }, CANDIDAT);
  constats.bilanz_ligne = ligneBilanz;
  await bild(page, "r08-a2-h-wochenbilanz.jpeg");

  constats.verdikt = {
    pose_confirmee: releve.nom_present,
    bestaetigung_validee_et_persistante: ligneDisparue && !bestaetigungApresReload.encore_en_attente_validation,
    durchfuehrung_erfasst: apresReload.trouve && apresReload.classe_gruen,
    bilanz_nomme_le_candidat: ligneBilanz.trouve,
  };

  // 03.09 (oeil-45) : le script sortait en 0 quand le verdikt etait faux
  // — un moteur qui ne lit que le code de sortie prenait une chaine
  // cassee pour une chaine verte.
  if (!Object.values(constats.verdikt).every(Boolean)) process.exitCode = 1;
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // Le jeton d'ecluse est rendu ICI aussi (pas seulement par le
  // gestionnaire `exit`) : un nav.close() qui leve ne doit pas laisser le
  // Chrome verrouille pour toute la nuit.
  try { await nav.close(); } catch { /* navigateur deja mort */ }
  gib("CHROME", MOI_CHROME);
  console.log(JSON.stringify(constats, null, 2));
}
