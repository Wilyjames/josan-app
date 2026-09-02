// ============================================================
//  V10 · R12 · A1 — CE QUE LE KRAFTSTOFF-MANAGER VOIT VRAIMENT
//  SUR LES TROIS SURFACES DU TEST 73.
//
//  D'OU VIENT CETTE SONDE. Le konstat K-0074 a prouve a l'ecran, en
//  profil master, que les trois portes du TEST 73 ecrivent : ADAC-Tab,
//  Versicherung-Tab, Fahrzeugpostfach (deux chemins d'entree). Le
//  konstat K-0115 a prouve la matrice des roles du Fuhrpark, mais sur
//  TROIS vues seulement (Fahrzeugliste, Fuehrerscheine, TUEV) — et il
//  a lui-meme laisse ouvert, verbatim : « les huit autres vues fz*
//  (protocole/postfach/ADAC/versicherung/...) qui partagent le MEME
//  mecanisme de garde mais n'ont pas ete cliquees individuellement —
//  risque juge faible ». Un risque JUGE faible n'est pas un fait
//  MESURE (loi anti-simplification). Cette sonde le mesure, exactement
//  sur les trois surfaces que K-0074 vient de rendre vivantes.
//
//  CE QUE LE WORTLAUT DEMANDE, VERBATIM (entree 23) : « Le
//  KRAFTSTOFF-MANAGER a acces COMPLET au FUHRPARK, mais en LECTURE
//  SEULE (nur lesen) : il VOIT TOUT (vehicules, Zuordnungen,
//  TUEV/Wartung, Ereignisse, Fahrten, Versicherungen, Kfz-Kosten,
//  Postfach, Fuehrerscheine, ADAC, protocoles) et ne peut RIEN
//  modifier. » DEUX moities, pas une : VOIT TOUT *et* NE MODIFIE RIEN.
//  K-0115 n'avait mesure que la seconde.
//
//  LE MECANISME LU (FuhrparkBereich.jsx l.1440-1469) : si nurLesen,
//  TOUT le contenu est enveloppe dans <fieldset disabled>. Un fieldset
//  desactive neutralise TOUS les controles de formulaire descendants —
//  y compris ceux qui ne font qu'OUVRIR une lecture. Les documents du
//  Fahrzeugpostfach ne vivent QUE dans la boite modale
//  <FahrzeugPostfach>, et cette boite ne s'ouvre QUE par le <button>
//  « Postfach oeffnen ». D'ou l'hypothese que cette sonde va trancher
//  a l'ecran, jamais dans le code.
//
//  TROIS SURFACES × DEUX ROLES (le differentiel : le meme ecran, la
//  meme donnee, un role qui ecrit et un role qui lit) :
//    · fuhrpark   — FUHRPARK_SCHREIBT le nomme → pas de fieldset
//    · kraftstoff — Wortlaut 23 → fieldset disabled + bandeau
//
//  AUCUNE MUTATION : la sonde clique des boutons d'OUVERTURE et lit le
//  DOM rendu. Elle n'ecrit rien, ne televerse rien, ne supprime rien.
//  Le vehicule lu est P-R12-FLOTTE, materiel de campagne persistant
//  cree par K-0074 (il RESTE, il n'est pas seme puis efface).
//
//  --- 03.09.2026, tick d'ADAPTATION (nuit des 32 mesureurs, registre
//  K-1452..K-1524 ; dossier des regles clos par K-1542). Ce que ce tick
//  a corrige DANS L'INSTRUMENT, sans rien changer a ce qu'il mesure :
//    · K-0997 — le profil Chrome jetable vivait dans `tmpdir()`. Un
//      profil de navigateur se donne en chemin ABSOLU sous
//      ~/JosanV10/couloirs (profil-couloir.mjs l.34) et se RETIRE
//      apres usage ; un couloir qui reste est nomme dans le rapport.
//    · L'attente en dur `new Promise((s) => setTimeout(s, n))` etait
//      recopiee huit fois alors que gemeinsam.mjs exporte deja
//      `warten(ms)` (l.292). Un seul endroit ou l'attente est ecrite.
//    · SONDE QUI NE POUVAIT PAS ROUGIR : le fichier se terminait sur un
//      `console.log` et sortait TOUJOURS avec le code 0 — un differentiel
//      casse (kraftstoff qui ecrit, ou qui ne voit plus rien) passait
//      pour un succes aupres du moteur. Le verdict deja calcule dans
//      `rapport.urteil` commande maintenant le code de sortie.
//
//  Usage : node scripts/v10/oeil/r12-a1-postfach-adac-versicherung-lesen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const FLOTTE = "P-R12-FLOTTE";
// K-0997 : chemin ABSOLU, sous les couloirs de la maison, jamais tmpdir.
const couloir = (marke) => join(homedir(), "JosanV10", "couloirs", "r12-lesen-" + marke + "-" + process.pid);
const couloirsRestants = [];
function couloirRaeumen(marke) {
  for (let essai = 1; essai <= 5; essai++) {
    const p = couloir(marke) + "-" + essai;
    try {
      rmSync(p, { recursive: true, force: true });
    } catch (e) {
      couloirsRestants.push({ pfad: p, fehler: String((e && e.message) || e).slice(0, 160) });
    }
  }
}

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
  let derniere = null;
  for (let essai = 1; essai <= 5; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
        userDataDir: couloir(marke) + "-" + essai,
        args: ["--no-first-run", "--no-sandbox"],
        defaultViewport: { width: 1440, height: 1100 },
      });
    } catch (e) {
      derniere = e;
      console.log("  lancement Chrome, essai " + essai + "/5 : " + String(e).slice(0, 110));
      await warten(6000);
    }
  }
  // La CAUSE se transmet : un « ne se lance pas » sans raison ne se repare pas.
  throw new Error("Chrome ne se lance pas apres 5 essais — derniere cause : "
    + String((derniere && derniere.message) || derniere).slice(0, 200));
}

/** L'ecran se TAIT — jamais un delai fixe (doctrine de fahrer.mjs, que
 *  cette sonde ne peut pas reutiliser telle quelle : fahrer.mjs garde le
 *  profil PERSISTANT du couloir, et un compte de role exige sa propre
 *  session, son propre Chrome, son propre userDataDir jetable). */
async function stabil(page, { maxS = 30, minMs = 800 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await page.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(1000);
  }
  return calme >= 2;
}

async function vueOeffnen(page, label) {
  const ok = await page.evaluate((l) => {
    const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
      .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === l
        || (e.innerText || "").trim() === l);
    if (!c) return false; c.click(); return true;
  }, label);
  if (ok) await stabil(page);
  return ok;
}

const pw = geheimnis();
const CIBLES = [
  { drole: "fuhrpark", attendu: "ECRIT" },
  { drole: "kraftstoff", attendu: "LECTURE-SEULE" },
];
const rapport = { am: new Date().toISOString(), fahrzeug: FLOTTE, rollen: {} };
const bilder = [];

for (const cible of CIBLES) {
  const r = ROLLEN.find((x) => x.drole === cible.drole);
  if (!r) { rapport.rollen[cible.drole] = { fehler: "role absent de ROLLEN" }; continue; }
  const nav = await naviLancen(cible.drole);
  const detail = { attendu: cible.attendu, konsole: [] };
  try {
    const page = await nav.newPage();
    page.on("console", (m) => { if (m.type() === "error") detail.konsole.push(m.text().slice(0, 200)); });
    await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await warten(2500);
    await page.focus("input[type=email]");
    await page.keyboard.sendCharacter(r.mail);
    await page.focus("input[type=password]");
    await page.keyboard.sendCharacter(pw);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    let dedans = false;
    for (let i = 0; i < 25 && !dedans; i++) {
      await warten(900);
      dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
    }
    if (!dedans) throw new Error("connexion n'aboutit pas");
    let ancre = false;
    for (let i = 0; i < 60 && !ancre; i++) {
      ancre = await page.evaluate(() => {
        const t = document.body.innerText || "";
        return !t.includes("WIRD GELADEN") && t.includes("Fahrzeugpostfach");
      });
      if (!ancre) await warten(1000);
    }
    if (!ancre) throw new Error("menu jamais rendu (entree Fahrzeugpostfach absente)");

    // ---- SURFACE 1 · FAHRZEUGPOSTFACH -------------------------------
    if (!await vueOeffnen(page, "Fahrzeugpostfach")) throw new Error("menu Fahrzeugpostfach introuvable");
    detail.postfach = await page.evaluate((kz) => {
      const main = document.querySelector("main") || document.body;
      const t = main.innerText || "";
      const carte = [...main.querySelectorAll(".kf-item")].find((e) => (e.innerText || "").includes(kz)) || null;
      // n°406, apres correctif : la porte de LECTURE du Postfach n'est plus
      // un <button> (le garde d'ecriture l'avalait) mais un role=button.
      // Le selecteur accepte les DEUX formes, pour que cette sonde puisse
      // etre rejouee sur un build d'avant comme d'apres.
      const bouton = carte ? [...carte.querySelectorAll("button,[role=button]")].find((b) => (b.innerText || "").includes("Postfach")) : null;
      return {
        bandeau_nur_lesen: /Nur-Lese-Zugriff/.test(t),
        fieldset_disabled: !!main.querySelector("fieldset[disabled]"),
        vehicule_visible: !!carte,
        // `innerText` rend le texte TEL QU'AFFICHE : la pastille est en
        // majuscules par la feuille de style (« 2 DOKUMENT(E) »). Une
        // lecture sensible a la casse rendait `null` et donnait a croire
        // que la pastille manquait — elle etait la, le premier lauf le
        // montre en image.
        chip_compte_documents: carte ? ((carte.innerText.match(/(\d+)\s+dokument/i) || [])[1] || null) : null,
        carte_texte_rendu: carte ? carte.innerText.replace(/\s+/g, " ").trim().slice(0, 160) : null,
        bouton_ouvrir_present: !!bouton,
        // Ce que la porte de lecture EST, pas seulement si elle est la :
        // `disabled` ne veut rien dire sur un role=button, et il valait
        // deja `false` sur le <button> d'avant alors que le clic ne
        // faisait rien (le garde etait sur le fieldset ANCETRE).
        bouton_ouvrir_balise: bouton ? bouton.tagName.toLowerCase() : null,
        bouton_ouvrir_disabled: bouton ? !!bouton.disabled : null,
      };
    }, FLOTTE);
    // Le geste : cliquer « Postfach oeffnen » et regarder si la boite s'ouvre.
    await page.evaluate((kz) => {
      const main = document.querySelector("main") || document.body;
      const carte = [...main.querySelectorAll(".kf-item")].find((e) => (e.innerText || "").includes(kz));
      const b = carte && [...carte.querySelectorAll("button,[role=button]")].find((x) => (x.innerText || "").includes("Postfach"));
      if (b) { b.scrollIntoView({ block: "center" }); b.click(); }
    }, FLOTTE);
    await stabil(page);
    detail.postfach.apres_clic = await page.evaluate(() => {
      const boite = document.querySelector(".modal-bg");
      const t = boite ? (boite.innerText || "") : "";
      // Le correctif n°406 OUVRE une boite qui, pour le role kraftstoff,
      // ne s'ouvrait jamais. Ce qu'il ouvre n'avait donc encore JAMAIS ete
      // regarde : la boite porte, elle aussi, des gestes d'ECRITURE
      // (televerser, supprimer). Rendre la lecture sans re-verifier ce
      // qu'on rend accessible avec elle, ce serait reparer une moitie du
      // Wortlaut 23 en cassant l'autre. On lit donc, DEDANS, l'etat reel
      // des commandes d'ecriture — `disabled` porte ici une vraie
      // reponse, car ce sont de VRAIS <button> sous le fieldset ancetre.
      const bt = (n) => boite ? [...boite.querySelectorAll("button")].find((b) => (b.innerText || "").includes(n)) : null;
      const upl = bt("Dokument hochladen"), sup = bt("🗑");
      // LIRE L'ETAT REEL, PAS L'ATTRIBUT. La propriete `.disabled` d'un
      // <button> ne reflete que SON PROPRE attribut : elle rend `false`
      // meme quand un <fieldset disabled> ANCETRE rend le bouton
      // totalement inerte. C'est `:disabled` — la pseudo-classe CSS —
      // qui porte l'etat herite, et donc le FAIT. Les deux sont rendus
      // ici cote a cote pour que le rapport ne puisse plus tromper.
      const etat = (e) => e ? { attribut: !!e.disabled, reellement_inerte: e.matches(":disabled") } : null;
      return {
        boite_ouverte: !!boite,
        documents_lisibles: boite ? [...boite.querySelectorAll(".kf-item .kf-item-t")].map((e) => (e.innerText || "").trim()) : [],
        bouton_oeffnen_visible: /Öffnen/.test(t),
        dedans_hochladen: etat(upl),
        dedans_loeschen: etat(sup),
        dedans_select_art: etat(boite ? boite.querySelector("select.inp") : null),
      };
    });
    // LE GESTE QUI TRANCHE, jamais l'attribut seul : cliquer VRAIMENT la
    // corbeille d'un document, dans la boite que le correctif n°406 vient
    // d'ouvrir. Si le garde tient, rien ne se passe ; s'il ne tient pas,
    // la question « Dokument wirklich entfernen ? » s'affiche — et on la
    // REFUSE par Echap. Aucune suppression n'est jamais confirmee : le
    // document reste, le sol n'est pas touche.
    detail.postfach.corbeille_cliquee = await page.evaluate(() => {
      const boite = document.querySelector(".modal-bg");
      const b = boite && [...boite.querySelectorAll("button")].find((x) => (x.innerText || "").includes("🗑"));
      if (!b) return { bouton_absent: true };
      b.click();
      return { bouton_absent: false };
    });
    await warten(1800);
    detail.postfach.corbeille_cliquee.frage_apparue = await page.evaluate(() =>
      /wirklich/i.test(document.body.innerText || ""));
    await page.keyboard.press("Escape");
    await warten(800);
    detail.postfach.corbeille_cliquee.documents_apres = await page.evaluate(() => {
      const boite = document.querySelector(".modal-bg");
      return boite ? [...boite.querySelectorAll(".kf-item .kf-item-t")].map((e) => (e.innerText || "").trim()) : [];
    });
    bilder.push("r12-lesen-" + cible.drole + "-A-postfach.jpeg");
    await page.screenshot({ path: join(repo, bilder[bilder.length - 1]), type: "jpeg", quality: 70 });
    await page.evaluate(() => { const x = document.querySelector(".modal-bg .m-x"); if (x) x.click(); });
    await stabil(page);

    // ---- SURFACE 2 · ADAC -------------------------------------------
    if (!await vueOeffnen(page, "ADAC")) throw new Error("menu ADAC introuvable");
    detail.adac = await page.evaluate((kz) => {
      const main = document.querySelector("main") || document.body;
      const carte = [...main.querySelectorAll(".kf-item")].find((e) => (e.innerText || "").includes(kz)) || null;
      const txt = carte ? (carte.innerText || "") : "";
      const bt = (n) => carte ? [...carte.querySelectorAll("button")].find((b) => (b.innerText || "").includes(n)) : null;
      const bearb = bt("Bearbeiten"), upl = bt("ADAC-Ausweis");
      return {
        bandeau_nur_lesen: /Nur-Lese-Zugriff/.test(main.innerText || ""),
        fieldset_disabled: !!main.querySelector("fieldset[disabled]"),
        vehicule_visible: !!carte,
        numero_adac_lisible: /P-R12-ADAC-001/.test(txt),
        validite_lisible: /2027/.test(txt),
        // `.disabled` ne dit que l'attribut propre ; `:disabled` porte
        // l'etat HERITE du <fieldset disabled> ancetre — le seul qui
        // dise si le controle est reellement inerte.
        bouton_bearbeiten: bearb ? { attribut: !!bearb.disabled, reellement_inerte: bearb.matches(":disabled") } : null,
        bouton_ausweis_hochladen: upl ? { attribut: !!upl.disabled, reellement_inerte: upl.matches(":disabled") } : null,
      };
    }, FLOTTE);
    bilder.push("r12-lesen-" + cible.drole + "-B-adac.jpeg");
    await page.screenshot({ path: join(repo, bilder[bilder.length - 1]), type: "jpeg", quality: 70 });

    // ---- SURFACE 3 · VERSICHERUNG ------------------------------------
    if (!await vueOeffnen(page, "Versicherung")) throw new Error("menu Versicherung introuvable");
    detail.versicherung = await page.evaluate((kz) => {
      const main = document.querySelector("main") || document.body;
      const t = main.innerText || "";
      const ligne = [...main.querySelectorAll("table.tbl tbody tr")].find((tr) => (tr.innerText || "").includes(kz)) || null;
      const ajout = [...main.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Versicherung") && (b.innerText || "").includes("＋"));
      return {
        bandeau_nur_lesen: /Nur-Lese-Zugriff/.test(t),
        fieldset_disabled: !!main.querySelector("fieldset[disabled]"),
        ligne_visible: !!ligne,
        numero_contrat_lisible: ligne ? /P-R12-VERS-001/.test(ligne.innerText || "") : false,
        // `tagLbl` rend une date COURTE (jj.mm.aa) : chercher « 2026 » y
        // etait un faux rouge de sonde, rouge pour les DEUX roles — donc
        // jamais un ecart de droit. On lit la forme reellement rendue.
        periode_lisible: ligne ? /\d{2}\.\d{2}\.\d{2}.*→.*\d{2}\.\d{2}\.\d{2}/.test(ligne.innerText || "") : false,
        ligne_texte_rendu: ligne ? ligne.innerText.replace(/\s+/g, " ").trim().slice(0, 160) : null,
        bouton_ajouter: ajout ? { attribut: !!ajout.disabled, reellement_inerte: ajout.matches(":disabled") } : null,
      };
    }, FLOTTE);
    bilder.push("r12-lesen-" + cible.drole + "-C-versicherung.jpeg");
    await page.screenshot({ path: join(repo, bilder[bilder.length - 1]), type: "jpeg", quality: 70 });
  } catch (e) {
    detail.fehler = String(e).slice(0, 250);
  } finally {
    // Le navigateur ET son couloir se rendent, meme quand la sonde meurt.
    await nav.close().catch((e2) => { detail.schliessen_fehler = String((e2 && e2.message) || e2).slice(0, 160); });
    couloirRaeumen(cible.drole);
  }
  rapport.rollen[cible.drole] = detail;
  console.log("  " + cible.drole.padEnd(12) + " " + (detail.fehler || "trois surfaces lues"));
}

// ---- LE JUGEMENT, ecrit par la sonde, pas par le lecteur -------------
const k = rapport.rollen.kraftstoff || {}, f = rapport.rollen.fuhrpark || {};
rapport.urteil = {
  differentiel_postfach: {
    fuhrpark_ouvre_la_boite: f.postfach && f.postfach.apres_clic ? f.postfach.apres_clic.boite_ouverte : null,
    fuhrpark_documents: f.postfach && f.postfach.apres_clic ? f.postfach.apres_clic.documents_lisibles : null,
    kraftstoff_ouvre_la_boite: k.postfach && k.postfach.apres_clic ? k.postfach.apres_clic.boite_ouverte : null,
    kraftstoff_documents: k.postfach && k.postfach.apres_clic ? k.postfach.apres_clic.documents_lisibles : null,
  },
  moitie_ne_modifie_rien: k.postfach && k.adac && k.versicherung
    ? (k.postfach.fieldset_disabled && k.adac.fieldset_disabled && k.versicherung.fieldset_disabled
       && k.postfach.bandeau_nur_lesen && k.adac.bandeau_nur_lesen && k.versicherung.bandeau_nur_lesen)
    : null,
  moitie_voit_tout: k.postfach && k.adac && k.versicherung
    ? {
      adac: !!(k.adac.numero_adac_lisible && k.adac.validite_lisible),
      versicherung: !!(k.versicherung.numero_contrat_lisible && k.versicherung.periode_lisible),
      postfach_documents: !!(k.postfach.apres_clic && k.postfach.apres_clic.documents_lisibles.length > 0),
    }
    : null,
  // La contrepartie du correctif n°406 : la boite qu'il vient d'ouvrir
  // ne doit RIEN laisser ecrire au role en lecture seule.
  dedans_la_boite_rien_ne_secrit: k.postfach && k.postfach.apres_clic && k.postfach.apres_clic.boite_ouverte
    ? {
      hochladen_inerte: !!(k.postfach.apres_clic.dedans_hochladen || {}).reellement_inerte,
      loeschen_inerte: !!(k.postfach.apres_clic.dedans_loeschen || {}).reellement_inerte,
      select_art_inerte: !!(k.postfach.apres_clic.dedans_select_art || {}).reellement_inerte,
      // Le fait, pas l'attribut : la corbeille cliquee n'a pose aucune
      // question, donc n'a rien enclenche, et les documents sont tous la.
      corbeille_sans_effet: !!(k.postfach.corbeille_cliquee
        && k.postfach.corbeille_cliquee.frage_apparue === false
        && (k.postfach.corbeille_cliquee.documents_apres || []).length
           === (k.postfach.apres_clic.documents_lisibles || []).length),
    }
    : null,
  // Le TEMOIN de non-regression du K-0074 : ce que le role qui ECRIT
  // lit encore des trois portes mesurees le matin du 28.08.
  k0074_non_regression: f.postfach && f.adac && f.versicherung
    ? {
      chip_adac: !!(f.adac.numero_adac_lisible && f.adac.validite_lisible),
      ligne_versicherung: !!(f.versicherung.numero_contrat_lisible && f.versicherung.periode_lisible),
      // Les DEUX chemins d'entree de K-0074 ont depose un document chacun :
      // deux documents encore listes = les deux portes tiennent toujours.
      postfach_deux_documents: !!(f.postfach.apres_clic && f.postfach.apres_clic.documents_lisibles.length >= 2),
    }
    : null,
};
rapport.bilder = bilder;
if (couloirsRestants.length) rapport.couloirs_non_rendus = couloirsRestants;
const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A1-POSTFACH-ADAC-VERSICHERUNG-LESEN.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));

// ---- LE VERDICT COMMANDE LE CODE DE SORTIE ---------------------------
// 03.09.2026 : la sonde sortait toujours en 0, meme quand le differentiel
// etait casse — le moteur la lisait donc comme verte quoi qu'elle mesure.
// Les DEUX moities du Wortlaut 23 doivent tenir, et la boite ouverte par
// le correctif n°406 ne doit rien laisser ecrire.
const u = rapport.urteil;
const vt = u.moitie_voit_tout;
const rd = u.dedans_la_boite_rien_ne_secrit;
const rouges = [];
if (k.fehler) rouges.push("kraftstoff : " + k.fehler);
if (f.fehler) rouges.push("fuhrpark : " + f.fehler);
if (u.moitie_ne_modifie_rien !== true) rouges.push("moitie « ne modifie rien » non prouvee");
if (!vt || !vt.adac || !vt.versicherung || !vt.postfach_documents) rouges.push("moitie « voit tout » non prouvee");
if (!rd || !rd.hochladen_inerte || !rd.loeschen_inerte || !rd.select_art_inerte || !rd.corbeille_sans_effet) {
  rouges.push("dans la boite du n°406, une commande d'ecriture n'est pas inerte");
}
if (u.k0074_non_regression && Object.values(u.k0074_non_regression).some((x) => x !== true)) {
  rouges.push("regression cote fuhrpark (temoin K-0074)");
}
console.log(rouges.length === 0
  ? "VERT · kraftstoff voit les trois surfaces et n'y ecrit rien ; le temoin K-0074 tient."
  : "ROUGE · " + rouges.length + " ecart(s) : " + rouges.join(" | "));
process.exit(rouges.length === 0 ? 0 : 1);
