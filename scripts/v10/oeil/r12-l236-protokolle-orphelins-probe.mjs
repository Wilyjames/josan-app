// ============================================================
//  V10 · R12 — L.236, LE RESTANT : `protokolle` SURVIT-IL À LA CASCADE ?
//
//  docs/TEST-ULTIME/RETEST-QUEUE.md l.236 (CONFIRME-ECRAN, n°390) : la partie
//  `dokumente` a été rejouée à l'écran le 28.08 (n°390, corrigée en
//  dbca8d26, orpheline confirmée disparue). La partie `protokolle` restait
//  « NON rejouée à l'écran ... non prouvé pour cette collection » — le banc
//  (n390-das-auto-ging-die-papiere-blieben.test.js, 2e test) la prouve
//  corrigée AU BANC seulement (un banc n'est pas un navigateur).
//
//  GESTE : véhicule P-R12-PROTORPHAN créé, un VRAI protocole Übernahme signé
//  dessus (signature au doigt, mitarbeiter P-R01-VOLLZEIT, permis valable —
//  fixture partagée de TEST72/K-0124), le véhicule supprimé (boîte à mot
//  LÖSCHEN), puis lecture du CORPS MÊME de l'écriture réseau (PATCH
//  app_state, key=state:fuhrpark) que ce clic produit : le protokolle
//  créé survit-il, orphelin, à la disparition du fahrzeugId ?
//
//  Usage : node scripts/v10/oeil/r12-l236-protokolle-orphelins-probe.mjs
//
//  03.09.2026 (tick oeil-90 — l'instrument corrigé, l'application intacte) :
//  ① LE SOL SE REND TOUJOURS, MÊME QUAND LA MESURE ÉCHOUE. Le véhicule
//     n'était supprimé que sur le chemin heureux : une erreur après sa
//     création le laissait VIVANT en production. Ce n'est pas une crainte,
//     c'est l'accident déjà payé — P-R12-ORPHAN survivant à sa sonde, et
//     r12-nettoyage-orphan-vehicule.mjs écrit pour le retirer à la main.
//     Le geste de suppression est désormais UN SEUL (`loeschenGeste`),
//     employé par la mesure ET par le rattrapage en `finally`, qui DIT ce
//     qu'il a fait (`nachreinigung`).
//  ② LE MOT DE CONFIRMATION PASSE PAR tt() — SIX LANGUES.
//     FuhrparkBereich.jsx l.240 demande `wort: tt("LÖSCHEN")` ;
//     Bestaetigen.jsx (l.118/124) l'affiche en <b> et le pose en
//     placeholder. Le figer en allemand rendait « champ introuvable » sur
//     tout écran non allemand — une cécité d'instrument qui aurait accusé
//     l'application. On LIT le mot demandé, puis on le tape.
//  ③ AUCUN CATCH MUET. Le corps d'une écriture illisible était avalé en
//     silence : la sonde aurait alors conclu « aucune écriture » — un
//     défaut de l'application — pour une capture manquée. Les corps
//     illisibles sont comptés et rendus (`corpsIllisibles`).
//  ④ Les erreurs de console et le nombre d'écritures ne sont plus
//     recueillis sur le seul chemin heureux : ils partent en `finally`,
//     donc ils existent le jour où ils expliquent l'échec.
//  ⑤ Les délais fixes passent par `warten` (gemeinsam.mjs) : une sonde ne
//     réécrit pas chez elle un helper partagé.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-PROTORPHAN";
const MA_GUELTIG = "P-R01-VOLLZEIT";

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

const rapport = { am: new Date().toISOString(), fehler: null };
const ecritures = [];
// 03.09.2026 — hors du `try` : le `finally` doit pouvoir rendre le sol et
// rendre compte, y compris quand la mesure meurt en chemin.
const console_ = [];
let corpsIllisibles = 0;
let page = null;

/**
 * LE GESTE DE SUPPRESSION, ÉCRIT UNE SEULE FOIS — la mesure (étape 3) et le
 * rattrapage du `finally` s'en servent tous les deux. Il ne juge rien et
 * n'attend aucune écriture : c'est l'appelant qui mesure.
 * Rend { ok, absent, mot, motif }.
 */
async function loeschenGeste(p, kz) {
  const ouvert = await p.evaluate((k) => {
    const carte = [...document.querySelectorAll(".kf-item")]
      .find((c) => ((c.querySelector(".kf-item-t") || {}).innerText || "").includes(k));
    if (!carte) return { ok: false, absent: true, motif: "carte '" + k + "' introuvable" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Löschen"));
    if (!btn) return { ok: false, absent: false, motif: "bouton 'Löschen' introuvable sur la carte '" + k + "'" };
    btn.click();
    return { ok: true };
  }, kz);
  if (!ouvert.ok) return ouvert;
  await warten(500);
  // Le mot demandé est LU (tt, six langues), jamais supposé allemand.
  const mot = await p.evaluate(() => {
    const modal = document.querySelector(".modal");
    if (!modal) return { ok: false, motif: "boite de confirmation absente" };
    const inp = [...modal.querySelectorAll("input.inp")].filter((i) => (i.placeholder || "").trim()).pop();
    if (!inp) return { ok: false, motif: "champ du mot de confirmation introuvable" };
    const m = (inp.placeholder || "").trim();
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, m);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, mot: m };
  });
  if (!mot.ok) return { ok: false, absent: false, motif: mot.motif };
  await warten(300);
  const confirme = await p.evaluate(() => {
    const btn = [...document.querySelectorAll(".modal .m-actions button.btn-prim")].find((b) => !b.disabled);
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!confirme) return { ok: false, absent: false, mot: mot.mot, motif: "bouton de confirmation introuvable ou desactive (mot '" + mot.mot + "' refuse ?)" };
  return { ok: true, mot: mot.mot };
}

/** Le rattrapage : ce que le `finally` fait quand la mesure n'a pas rendu
 *  son sol. Il ne lève jamais — il rend son compte rendu. */
async function nachreinigen(p, kz) {
  try {
    const surListe = await klickText(p, "Fahrzeugliste");
    if (!surListe) return { ok: false, motif: "menu 'Fahrzeugliste' introuvable pour le rattrapage" };
    await warten(900);
    const g = await loeschenGeste(p, kz);
    if (g.absent) return { ok: true, dejaPropre: true };
    if (!g.ok) return { ok: false, motif: g.motif };
    await warten(1500);
    const reste = await p.evaluate((k) =>
      [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(k)), kz);
    return { ok: !reste, carteEncoreVisible: reste, mot: g.mot };
  } catch (e) {
    return { ok: false, motif: String((e && e.message) || e) };
  }
}

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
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
      } catch {
        // 03.09.2026 — AUCUN CATCH MUET. Un corps illisible avalé en silence
        // devient « aucune écriture après le geste », c'est-à-dire un défaut
        // imputé à l'application pour une capture manquée. On le COMPTE.
        corpsIllisibles++;
      }
    }
  });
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

  // ---------- 1) LE VÉHICULE P-R12-PROTORPHAN (créé si absent) ----------
  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  await warten(800);
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  if (dejaLa) throw new Error("le véhicule '" + KENNZEICHEN + "' existe déjà — un run précédent n'a pas rendu son sol."
    + " Le retirer d'abord : node scripts/v10/oeil/r12-nettoyage-orphan-vehicule.mjs " + KENNZEICHEN);
  const ouvertForm = await klickText(page, "Fahrzeug hinzufügen");
  if (!ouvertForm) throw new Error("bouton 'Fahrzeug hinzufügen' introuvable");
  await warten(400);
  const rempli = await page.evaluate((kz) => {
    const inp = document.querySelector("input[placeholder='GG-JS 123']");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, kz);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, KENNZEICHEN);
  if (!rempli) throw new Error("champ 'Kennzeichen' introuvable");
  const avantCreation = ecritures.length;
  const sauve1 = await page.evaluate(() => {
    const inp = document.querySelector("input[placeholder='GG-JS 123']");
    const form = inp && inp.closest(".kf-item.blau");
    const btn = form && [...form.querySelectorAll("button")].find((b) => b.innerText.includes("Speichern"));
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!sauve1) throw new Error("bouton 'Speichern' du formulaire véhicule introuvable");
  await warten(1500);
  if (ecritures.length === avantCreation) throw new Error("aucune écriture 'state:fuhrpark' après la création du véhicule");
  const apresCreation = ecritures[ecritures.length - 1].valeur;
  const vehicule = (apresCreation.fahrzeuge || []).find((f) => f.kennzeichen === KENNZEICHEN);
  if (!vehicule) throw new Error("véhicule '" + KENNZEICHEN + "' absent de l'écriture après création");
  rapport.fahrzeugId = vehicule.id;
  rapport.debugDoublonsKennzeichen = apresCreation.fahrzeuge.filter((f) => f.kennzeichen === KENNZEICHEN).map((f) => f.id);
  rapport.debugProtokolleOrphelinsPreexistants = (apresCreation.protokolle || [])
    .filter((p) => p.kennzeichen === KENNZEICHEN).map((p) => ({ id: p.id, fahrzeugId: p.fahrzeugId, art: p.art }));
  await page.screenshot({ path: join(repo, "l236b-A-vehicule-cree.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) UN VRAI PROTOCOLE ÜBERNAHME, SIGNÉ (P-R01-VOLLZEIT) ----------
  const surProtokolle = await klickText(page, "Übergabe-Protokolle");
  if (!surProtokolle) throw new Error("menu 'Übergabe-Protokolle' introuvable");
  await warten(800);
  const ouvrirProtokoll = () => page.evaluate((kz) => {
    // ATTENTION (constaté le 28.08 sur cette même sonde) : dans
    // ProtokollTab, `.kf-lt-akt` (les boutons) est un DESCENDANT de
    // `.kf-item` (voir FuhrparkBereich.jsx l.810-823), PAS un frère sous un
    // conteneur plus large — chercher dans `carte.parentElement` ratisse
    // TOUTE la liste et clique le bouton du PREMIER véhicule listé, pas
    // celui qu'on vient de créer. On cherche STRICTEMENT dans `carte`.
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte véhicule introuvable" };
    const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Protokoll unterschreiben"));
    if (!btn) return { ok: false, motif: "bouton 'Protokoll unterschreiben' introuvable", boutons: [...carte.querySelectorAll("button")].map((b) => b.innerText) };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  const openRes = await ouvrirProtokoll();
  if (!openRes.ok) throw new Error(openRes.motif + " · " + JSON.stringify(openRes.boutons || []));
  await warten(400);
  // GARDE-FOU (payé le 28.08 — deux écritures parties sur le mauvais
  // véhicule avant que cette vérification n'existe) : le modal ouvert
  // doit bien porter NOTRE plaque, jamais supposé.
  const modalKz = await page.evaluate(() => document.querySelector(".modal .modal-h b")?.innerText || null);
  if (!modalKz || !modalKz.includes(KENNZEICHEN)) throw new Error("GARDE-FOU : le modal ouvert porte '" + modalKz + "', pas '" + KENNZEICHEN + "' — mauvaise carte ciblée, ABANDON avant toute écriture");
  rapport.artAOuverture = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);

  // Le formulaire s'est ouvert par défaut sur "Rückgabe" plutôt que
  // "Übernahme" pour un véhicule TOUT JUSTE créé — inattendu, hors mesure de
  // ce tick. On force le bon onglet via le toggle explicite plutôt que de
  // dépendre du défaut, pour isoler la mesure de l.236 (protokolle) de ce
  // fait annexe non instruit ici.
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".modal .seg2 button")].find((b) => b.innerText.includes("Übernahme"));
    if (btn && !btn.className.includes("on")) btn.click();
  });
  await warten(300);
  rapport.artApresToggle = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);

  const selMa = await page.evaluate((nom) => {
    const inp = document.querySelector(".modal input[list='fz-prot-ma']");
    if (!inp) return { ok: false, motif: "champ Mitarbeiter introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, MA_GUELTIG);
  if (!selMa.ok) throw new Error(selMa.motif);
  await warten(400);

  const champs = await page.evaluate((km, zustand) => {
    const form = document.querySelector(".modal .fp-form");
    if (!form) return { ok: false, motif: "formulaire protocole introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const kmInp = form.querySelector("input[type=number]");
    if (kmInp) { setter.call(kmInp, km); kmInp.dispatchEvent(new Event("input", { bubbles: true })); }
    const zustandInp = [...form.querySelectorAll("input.inp")].find((i) => (i.placeholder || "").includes("sauber"));
    if (zustandInp) { setter.call(zustandInp, zustand); zustandInp.dispatchEvent(new Event("input", { bubbles: true })); }
    const checks = [...form.querySelectorAll(".fz-prot-check input[type=checkbox]")];
    if (checks[0] && !checks[0].checked) checks[0].click();
    if (checks[1] && !checks[1].checked) checks[1].click();
    return { ok: true };
  }, "12000", "sauber, sonde l.236/protokolle-orphelins");
  if (!champs.ok) throw new Error(champs.motif);

  // Signature au doigt — PointerEvent dispatchés EN PAGE (page.mouse ne
  // produit aucun pointerdown/move exploitable sur ce canvas, diagnostic
  // du 28.08 déjà consigné dans r12-test72-protokoll-probe.mjs).
  const sigRes = await page.evaluate(() => {
    const canvas = document.querySelector(".modal .signatur-pad");
    if (!canvas) return { ok: false, motif: "canvas de signature introuvable" };
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return { ok: false, motif: "canvas sans dimensions" };
    const dispatch = (type, x, y, buttons) => canvas.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true,
      button: 0, buttons, clientX: r.left + x, clientY: r.top + y,
    }));
    dispatch("pointerdown", 10, r.height / 2, 1);
    for (let i = 1; i <= 6; i++) dispatch("pointermove", 10 + i * (r.width - 20) / 6, r.height / 2 + (i % 2 ? -18 : 18), 1);
    dispatch("pointerup", r.width - 10, r.height / 2, 0);
    return { ok: true };
  });
  if (!sigRes.ok) throw new Error(sigRes.motif);
  await warten(300);
  rapport.signatureTexte = await page.evaluate(() => document.querySelector(".modal .signatur-fuss .fns")?.innerText || null);

  const avantUebernahme = ecritures.length;
  const clicOk = await page.evaluate(() => {
    const artOn = document.querySelector(".modal .seg2 button.on")?.innerText || null;
    const btns = [...document.querySelectorAll(".modal button.btn-prim")].map((b) => b.innerText);
    const btn = [...document.querySelectorAll(".modal button.btn-prim")].find((b) => b.innerText.includes("Übernahme verbindlich unterschreiben"));
    if (!btn || btn.disabled) return { ok: false, disabled: btn ? btn.disabled : null, artOn, btns };
    btn.click();
    return { ok: true };
  });
  if (!clicOk.ok) throw new Error("bouton Übernahme introuvable ou désactivé (disabled=" + clicOk.disabled + ", artOn=" + clicOk.artOn + ", btns=" + JSON.stringify(clicOk.btns) + ") — permis manquant pour " + MA_GUELTIG + " ?");
  let u = 0; let toastVu = null;
  while (ecritures.length === avantUebernahme && u < 50) {
    await warten(300);
    if (!toastVu) toastVu = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
    u++;
  }
  if (ecritures.length === avantUebernahme) throw new Error("aucune écriture après l'Übernahme (toast vu pendant l'attente : " + toastVu + ")");
  await warten(400);
  rapport.toastUebernahme = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);

  const apresUebernahme = ecritures[ecritures.length - 1].valeur;
  const protokoll = (apresUebernahme.protokolle || []).find((p) => p.fahrzeugId === vehicule.id);
  if (!protokoll) {
    rapport.debugEcrituresApresUebernahme = ecritures.slice(avantUebernahme).map((e) => ({
      methode: e.methode, nProtokolle: (e.valeur.protokolle || []).length,
      dernierProtokoll: (e.valeur.protokolle || []).slice(-1)[0] || null,
      nFahrzeuge: (e.valeur.fahrzeuge || []).length,
    }));
    throw new Error("aucun protokoll trouvé avec fahrzeugId=" + vehicule.id + " dans l'écriture après Übernahme");
  }
  rapport.protokollId = protokoll.id;
  await page.screenshot({ path: join(repo, "l236b-B-protokoll-signe.jpeg"), type: "jpeg", quality: 85 });

  const fermerModal = () => page.evaluate(() => { document.querySelector(".modal .m-x")?.click(); });
  await fermerModal();
  await warten(400);

  // ---------- 3) SUPPRIMER LE VÉHICULE (boîte à mot LÖSCHEN) ----------
  const surListe2 = await klickText(page, "Fahrzeugliste");
  if (!surListe2) throw new Error("retour 'Fahrzeugliste' impossible");
  await warten(800);

  // 03.09.2026 — UN SEUL GESTE DE SUPPRESSION (loeschenGeste, en tête de
  // fichier) : le même que celui du rattrapage en `finally`. Il lit le mot de
  // confirmation que la boîte demande au lieu de le figer en allemand.
  const avantSuppr = ecritures.length;
  const geste = await loeschenGeste(page, KENNZEICHEN);
  if (!geste.ok) throw new Error(geste.motif);
  rapport.motDeConfirmation = geste.mot;
  let attentesSuppr = 0;
  while (ecritures.length === avantSuppr && attentesSuppr < 20) { await warten(300); attentesSuppr++; }
  if (ecritures.length === avantSuppr) throw new Error("aucune écriture après la suppression");
  await warten(1500);
  await page.screenshot({ path: join(repo, "l236b-C-apres-suppression.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) LE VERDICT ----------
  const apresSuppression = ecritures[ecritures.length - 1].valeur;
  const vehiculeEncore = (apresSuppression.fahrzeuge || []).some((f) => f.id === vehicule.id);
  const protokollEncore = (apresSuppression.protokolle || []).find((p) => p.id === protokoll.id);

  rapport.vehiculeSupprime = !vehiculeEncore;
  rapport.protokollOrphelinPersiste = !!protokollEncore;
  rapport.protokollOrphelin = protokollEncore || null;

  rapport.verdict = (!vehiculeEncore && !!protokollEncore)
    ? "ROUGE — l.236 (protokolle) TOUJOURS ORPHELIN à l'écran : le véhicule disparaît, son protokolle survit dans la même écriture réseau que 'Löschen' — le correctif dbca8d26 (banc vert) n'est pas (encore) servi par cette production."
    : (!vehiculeEncore && !protokollEncore)
      ? "VERT — l.236 (protokolle) CONFIRMÉ CLOS À L'ÉCRAN : le protokolle disparaît avec le véhicule, dans la même écriture réseau que 'Löschen' — le correctif dbca8d26 tient en production."
      : "INCONCLUANT — le véhicule n'a pas été supprimé par le geste, voir 'ecritures'";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // 03.09.2026 — LE SOL SE REND TOUJOURS. Une sonde qui CRÉE un véhicule en
  // production et meurt en chemin laisse un orphelin vivant : c'est
  // exactement l'accident du 28.08 (P-R12-ORPHAN), qui a coûté un script de
  // nettoyage à la main. Tant que la mesure n'a pas prouvé la suppression, on
  // la refait ici — et on DIT ce qu'on a fait, y compris l'échec.
  if (page && rapport.vehiculeSupprime !== true) {
    rapport.nachreinigung = await nachreinigen(page, KENNZEICHEN);
    if (rapport.nachreinigung && rapport.nachreinigung.ok !== true) {
      rapport.solNonRendu = "ATTENTION : le vehicule '" + KENNZEICHEN + "' peut etre reste VIVANT en production."
        + " Le retirer avec : node scripts/v10/oeil/r12-nettoyage-orphan-vehicule.mjs " + KENNZEICHEN;
    }
  }
  // Recueillis ici : sur le seul chemin heureux, ils manquaient le jour où
  // ils expliquent l'échec.
  rapport.ecrituresCapturees = ecritures.length;
  rapport.corpsIllisibles = corpsIllisibles;
  rapport.erreursConsole = console_.slice(0, 20);
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-L236-PROTOKOLLE-ORPHELINS-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
