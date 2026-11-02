// ============================================================
//  V10 · R12 — TEST 72 (Übergabe-Protokolle), À L'ÉCRAN.
//
//  Dossier R12, "CE QUI RESTE" : TEST 72 jamais rejoué. Porte 3 du
//  Wortlaut 170 (protokollAnlegen, art:uebernahme) était "VÉRIFIÉE AU
//  CODE SEULEMENT" (repository.js l.441-445) — jamais vue refuser NI
//  accepter à l'écran, contrairement aux portes 1 (Zuordnung SOFORT) et
//  2 (Neue Periode) déjà closes.
//
//  GESTE, CÔTÉ FUHRPARK-MANAGER (ZuordnungTab, "Auto ↔ Mitarbeiter") :
//  ① Führerschein-Datenbank : poser une fiche VALABLE sur un Mitarbeiter
//     P-* déjà existant (P-R01-VOLLZEIT, sol commun à la campagne,
//     Wortlaut 174/175 — jamais eu de fiche jusqu'ici, mesuré ce tick).
//  ② Un véhicule PERSISTANT P-R12-PROTOKOLL, dédié à ce protocole — PAS
//     P-R12-FLOTTE, dont le TÜV a été délibérément laissé "abgelaufen"
//     (K-0082, sol pour l.237/l.238) : le toucher aurait cassé ce sol.
//  ③ Cycle complet Übernahme → Rückgabe pour P-R01-VOLLZEIT (permis
//     valable) : toast, écriture réseau, signature sur le pad.
//  ④ Le MÊME geste pour P-R01-TEILZEIT80 (aucune fiche Führerschein) :
//     le bouton "Übernahme verbindlich unterschreiben" doit être
//     DISABLED — la porte se lit AVANT le clic, pas après un refus.
//  ⑤ Entrée 6 (upload à la Zuordnung) : "Übergabeprotokoll hochladen"
//     dans le Fahrzeugpostfach, catégorie préselectionnée.
//
//  CE QUE CETTE SONDE NE PROUVE PAS : le chemin RÉEL du QR self-service
//  (selbst=true, scan → connexion PROPRE du Mitarbeiter). L'app route
//  CHAQUE compte par son rôle Supabase (`profiles.role`) — un Mitarbeiter
//  a besoin de SON PROPRE compte email/mot de passe lié à mitarbeiter_id,
//  qui n'existe pour AUCUN P-* aujourd'hui (seuls les 5 comptes de rôle
//  administratifs de rollen-konten.mjs existent). Fabriquer ce compte est
//  un prealable neuf, hors du périmètre de ce tick — noté comme fin
//  ouverte plutôt que présenté comme prouvé.
//
//  03.09.2026 — ADAPTATION DE L'INSTRUMENT (quatre défauts, tous dans la
//  sonde, aucun dans l'app) :
//   ① `FS_BIS = "2029-12-31"` était une date GRAVÉE pour dire « valable ». Le
//     banc v10.keine-sonde-friert-ein-datum-ein (02.09) a nommé cette faute
//     par l'autre bout : une date en dur finit toujours par tomber du mauvais
//     côté de l'horloge, et la sonde rougit alors sans qu'une ligne de l'app
//     ait bougé. La validité se pose désormais depuis `new Date()`.
//   ② La fiche Führerschein n'était jugée « déjà là » que sur `Nr. ≠ —`. La
//     colonne « Gültig bis » (4ᵉ cellule) n'était pas lue : une fiche PÉRIMÉE
//     passait donc pour bonne, et le refus tombait plus tard, au bouton, sous
//     un motif qui accusait l'app. La date se relit à l'horloge, et la fiche
//     se repose si elle a expiré.
//   ③ Trois `[...].find(…).click()` sans garde : bouton absent = « Cannot read
//     properties of undefined », un ROUGE illisible là où l'écran avait une
//     chose simple à dire.
//   ④ LE SOL NE SE RENDAIT PAS. Une erreur survenue ENTRE l'Übernahme et la
//     Rückgabe laissait P-R12-PROTOKOLL assigné jusqu'au run suivant (§2bis le
//     nettoyait alors, mais après coup et sans que personne le sache). Une
//     Rückgabe de rattrapage part maintenant dans le `finally`, et ce qu'elle
//     a pu faire — ou pas — est dit dans le rapport (`solRendu`).
//
//  Usage : node scripts/v10/oeil/r12-test72-protokoll-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-PROTOKOLL";
const MA_GUELTIG = "P-R01-VOLLZEIT";
const MA_OHNE_FS = "P-R01-TEILZEIT80";
const FS_NR = "P-R12-FS-0001";

// 03.09 — DÉFAUT ① : la validité du permis se POSE depuis l'horloge du run.
// Cinq ans devant : assez pour que le sol reste utilisable d'un tick à
// l'autre, jamais une date qui vieillit dans le fichier.
const MAINTENANT = new Date();
const HEUTE_ISO = MAINTENANT.toISOString().slice(0, 10);
const FS_BIS = (() => {
  const d = new Date(MAINTENANT.getTime());
  d.setFullYear(d.getFullYear() + 5);
  return d.toISOString().slice(0, 10);
})();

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

const tmp = mkdtempSync(join(tmpdir(), "r12-test72-"));
const fichierProt = join(tmp, "r12-uebergabeprotokoll.pdf");
writeFileSync(fichierProt, "%PDF-1.4\n%R12 TEST72 protokoll sonde\n", "utf8");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = {
  am: MAINTENANT.toISOString(), fehler: null,
  // 03.09 : la validité POSÉE par ce run se dit, pour que la relecture du JSON
  // sache ce qui a été écrit dans le sol au lieu de le supposer.
  gesetzteDaten: { fuehrerscheinBis: FS_BIS, gemessenAm: HEUTE_ISO },
  corpsIllisibles: 0,
};
const ecritures = [];
// 03.09 — DÉFAUT ④ : de l'Übernahme écrite jusqu'à la Rückgabe écrite, le sol
// est SALE. Ce drapeau porte cet intervalle, et le `finally` s'en sert.
let solAssigne = false;
let rendreLeSol = null;   // posé dès que la page et ses gestes existent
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
      } catch (e) {
        // 03.09 : ce catch etait MUET. Une ecriture au corps illisible se
        // comptait alors comme « aucune ecriture », et la sonde accusait
        // l'ecran d'un silence qui etait le sien.
        rapport.corpsIllisibles++;
        if (!rapport.premierCorpsIllisible) rapport.premierCorpsIllisible = String(e && e.message || e).slice(0, 200);
      }
    }
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // 03.09 — DÉFAUT ③ : sans ce garde, un formulaire absent sortait « Cannot
  // read properties of null » au lieu de nommer ce qui manquait à l'écran.
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!soumis) throw new Error("bouton de soumission du formulaire de connexion introuvable");
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  // ---------- 1) LE VÉHICULE P-R12-PROTOKOLL (créé si absent) ----------
  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  await new Promise((s) => setTimeout(s, 800));
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  rapport.vehiculeDejaExistant = dejaLa;
  if (!dejaLa) {
    const ouvertForm = await klickText(page, "Fahrzeug hinzufügen");
    if (!ouvertForm) throw new Error("bouton 'Fahrzeug hinzufügen' introuvable");
    await new Promise((s) => setTimeout(s, 400));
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
    await new Promise((s) => setTimeout(s, 1500));
    if (ecritures.length === avantCreation) throw new Error("aucune écriture 'state:fuhrpark' après la création du véhicule");
  }

  // ---------- 2) FÜHRERSCHEIN-DATENBANK : fiche valable pour P-R01-VOLLZEIT ----------
  const surZuordnung = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuordnung) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) {
    await new Promise((s) => setTimeout(s, 700));
    vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length);
  }
  if (vues === 0) throw new Error("aucune carte rendue sous 'Auto ↔ Mitarbeiter'");

  // 03.09 — DÉFAUT ② : la 4ᵉ colonne du tableau (« Gültig bis »,
  // FuhrparkBereich.jsx l.611) n'était pas lue. Une fiche PÉRIMÉE portait un
  // numéro, donc passait pour bonne, et le refus tombait plus tard au bouton
  // sous un motif qui accusait l'app. On lit la date, et on la compare à
  // l'horloge du run — jamais à une date écrite ici.
  const dejaFs = await page.evaluate((nom) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const ligne = lignes.find((l) => (l.querySelector("td.b")?.innerText || "") === nom);
    if (!ligne) return { trouve: false };
    const cells = [...ligne.querySelectorAll("td")].map((c) => c.innerText.trim());
    return { trouve: true, nr: cells[1], klasse: cells[2], gueltigBis: cells[3], statut: cells[4] };
  }, MA_GUELTIG);
  dejaFs.gueltigJetzt = /^\d{4}-\d{2}-\d{2}$/.test(dejaFs.gueltigBis || "")
    ? dejaFs.gueltigBis >= HEUTE_ISO : false;
  rapport.fuehrerscheinAvant = dejaFs;

  if (!dejaFs.trouve) throw new Error(`ligne Führerschein-Datenbank introuvable pour ${MA_GUELTIG} (recherche vide ?)`);

  // Fiche absente OU expirée : dans les deux cas elle se (re)pose.
  rapport.fuehrerscheinNeuGesetzt = dejaFs.nr === "—" || !dejaFs.gueltigJetzt;
  if (rapport.fuehrerscheinNeuGesetzt) {
    const ouvertEdit = await page.evaluate((nom) => {
      const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
      const ligne = lignes.find((l) => (l.querySelector("td.b")?.innerText || "") === nom);
      const btn = ligne && ligne.querySelector("button.linkbtn");
      if (!btn) return false;
      btn.click();
      return true;
    }, MA_GUELTIG);
    if (!ouvertEdit) throw new Error("bouton d'édition Führerschein introuvable pour " + MA_GUELTIG);
    await new Promise((s) => setTimeout(s, 300));

    const rempliFs = await page.evaluate((nr, bis) => {
      const form = document.querySelector(".kf-item.blau .fp-form");
      if (!form) return { ok: false, motif: "formulaire Führerschein introuvable" };
      const inputs = [...form.querySelectorAll("input.inp")];
      const nrInp = inputs.find((i) => i.type === "text" || i.type === "" || i.type === undefined);
      const bisInp = inputs.find((i) => i.type === "date");
      if (!nrInp || !bisInp) return { ok: false, motif: "champs Nr./Gültig bis introuvables" };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(nrInp, nr); nrInp.dispatchEvent(new Event("input", { bubbles: true }));
      setter.call(bisInp, bis); bisInp.dispatchEvent(new Event("input", { bubbles: true }));
      return { ok: true };
    }, FS_NR, FS_BIS);
    if (!rempliFs.ok) throw new Error(rempliFs.motif);

    const avantFsSave = ecritures.length;
    const fsSauve = await page.evaluate(() => {
      const form = document.querySelector(".kf-item.blau .fp-form");
      const conteneur = form && form.closest(".kf-item.blau");
      const btn = conteneur && [...conteneur.querySelectorAll("button")].find((b) => b.innerText.trim() === "Speichern");
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (!fsSauve) throw new Error("bouton 'Speichern' du Führerschein introuvable");
    let f = 0; while (ecritures.length === avantFsSave && f < 20) { await new Promise((s) => setTimeout(s, 300)); f++; }
    if (ecritures.length === avantFsSave) throw new Error("aucune écriture après 'Speichern' Führerschein");
    await new Promise((s) => setTimeout(s, 400));
  }
  await page.screenshot({ path: join(repo, "r12-test72-A-fuehrerschein.jpeg"), type: "jpeg", quality: 85 });

  // ---------- Fonctions utilitaires pour le protocole ----------
  const ouvrirProtokoll = async () => {
    const ok = await page.evaluate((kz) => {
      const cartes = [...document.querySelectorAll(".kf-item")];
      const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
      if (!carte) return { ok: false, motif: "carte véhicule introuvable", cartesVues: cartes.map((c) => c.querySelector(".kf-item-t")?.innerText || "?") };
      // Les boutons Protokoll/Postfach/QR sont des FRÈRES de la .kf-item (sibling
      // .kf-lt-akt sous le même <div key={f.id}>), pas des descendants de la carte.
      const conteneur = carte.parentElement || carte;
      const btn = [...conteneur.querySelectorAll("button")].find((b) => b.innerText.includes("Protokoll (unterschreiben)"));
      if (!btn) return { ok: false, motif: "bouton 'Protokoll (unterschreiben)' introuvable", boutons: [...conteneur.querySelectorAll("button")].map((b) => b.innerText) };
      btn.click();
      return { ok: true };
    }, KENNZEICHEN);
    if (!ok.ok) throw new Error(ok.motif + " · " + JSON.stringify(ok.boutons || ok.cartesVues || []));
    await new Promise((s) => setTimeout(s, 400));
  };

  const setMitarbeiter = async (nom) => page.evaluate((nom) => {
    const inp = document.querySelector(".modal input[list='fz-prot-ma']");
    if (!inp) return { ok: false, motif: "champ Mitarbeiter introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, nom);

  const lireOkrow = () => page.evaluate(() => {
    const el = document.querySelector(".modal .okrow");
    return el ? { texte: el.innerText.trim(), warte: el.className.includes("warte") } : null;
  });

  const remplirChamps = async ({ km, zustand, bedingungen = false, schaeden = false }) => page.evaluate((km, zustand, bedingungen, schaeden) => {
    const form = document.querySelector(".modal .fp-form");
    if (!form) return { ok: false, motif: "formulaire protocole introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const kmInp = form.querySelector("input[type=number]");
    if (kmInp) { setter.call(kmInp, km); kmInp.dispatchEvent(new Event("input", { bubbles: true })); }
    const zustandInp = [...form.querySelectorAll("input.inp")].find((i) => (i.placeholder || "").includes("sauber"));
    if (zustandInp) { setter.call(zustandInp, zustand); zustandInp.dispatchEvent(new Event("input", { bubbles: true })); }
    const checks = [...form.querySelectorAll(".fz-prot-check input[type=checkbox]")];
    if (bedingungen && checks[0] && !checks[0].checked) checks[0].click();
    if (schaeden && checks[1] && !checks[1].checked) checks[1].click();
    return { ok: true };
  }, km, zustand, bedingungen, schaeden);

  // page.mouse (CDP Input.dispatchMouseEvent) n'a produit AUCUN pointerdown/move
  // exploitable sur ce canvas (diagnostic du 28.08 : signaturFuss reste au texte
  // par défaut après le tracé) — on dispatche donc les PointerEvent EN PAGE,
  // directement sur l'élément, pour que React les reçoive à coup sûr.
  const dessinerSignature = async () => {
    const dessine = await page.evaluate(() => {
      const canvas = document.querySelector(".modal .signatur-pad");
      if (!canvas) return { ok: false, motif: "canvas de signature introuvable" };
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return { ok: false, motif: "canvas de signature sans dimensions", r: { w: r.width, h: r.height } };
      const dispatch = (type, x, y, buttons) => canvas.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true,
        button: 0, buttons, clientX: r.left + x, clientY: r.top + y,
      }));
      dispatch("pointerdown", 10, r.height / 2, 1);
      for (let i = 1; i <= 6; i++) dispatch("pointermove", 10 + i * (r.width - 20) / 6, r.height / 2 + (i % 2 ? -18 : 18), 1);
      dispatch("pointerup", r.width - 10, r.height / 2, 0);
      return { ok: true };
    });
    if (!dessine.ok) throw new Error(dessine.motif + " " + JSON.stringify(dessine.r || {}));
    await new Promise((s) => setTimeout(s, 200));
    return page.evaluate(() => document.querySelector(".modal .signatur-fuss .fns")?.innerText || null);
  };

  const boutonEtat = (libelleContient) => page.evaluate((libelle) => {
    const btn = [...document.querySelectorAll(".modal button.btn-prim")].find((b) => b.innerText.includes(libelle));
    return btn ? { trouve: true, disabled: btn.disabled, texte: btn.innerText.trim() } : { trouve: false };
  }, libelleContient);

  const fermerModal = () => page.evaluate(() => {
    const btn = document.querySelector(".modal .m-x");
    if (btn) btn.click();
  });

  // 03.09 — DÉFAUT ③ : trois `[...].find(…).click()` nus vivaient ici. Bouton
  // absent = « Cannot read properties of undefined », et le rouge ne disait
  // NI quel bouton NI ce que le modal montrait à sa place. Un seul geste,
  // gardé, qui nomme ce qu'il n'a pas trouvé.
  const cliquerBtnPrim = async (libelle) => {
    const r = await page.evaluate((lib) => {
      const boutons = [...document.querySelectorAll(".modal button.btn-prim")];
      const btn = boutons.find((b) => b.innerText.includes(lib));
      if (!btn) return { ok: false, vus: boutons.map((b) => b.innerText.trim()) };
      btn.click();
      return { ok: true, warDisabled: btn.disabled };
    }, libelle);
    if (!r.ok) throw new Error(`bouton « ${libelle} » introuvable dans le modal · boutons vus: ${JSON.stringify(r.vus)}`);
    return r;
  };

  // 03.09 — DÉFAUT ④ : LE SOL SE REND, ET DANS UN `finally`. Entre l'Übernahme
  // écrite et la Rückgabe écrite, P-R12-PROTOKOLL est assigné ; une erreur
  // dans cet intervalle le laissait ainsi jusqu'au run suivant — §2bis le
  // nettoyait, mais après coup, et le rapport n'en disait rien. Ce geste est
  // le MÊME que celui du §2bis, posé ici pour que le `finally` puisse
  // l'appeler ; il ne jette jamais : il RAPPORTE.
  rendreLeSol = async () => {
    await ouvrirProtokoll();
    const art = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
    if (!art || !art.includes("Rückgabe")) return `rien à rendre (le formulaire est en « ${art} »)`;
    const sel = await setMitarbeiter(MA_GUELTIG);
    if (!sel.ok) return "ÉCHEC — " + sel.motif;
    await new Promise((s) => setTimeout(s, 300));
    const ch = await remplirChamps({ km: "12401", zustand: "rattrapage — sol rendu au finally (TEST72)" });
    if (!ch.ok) return "ÉCHEC — " + ch.motif;
    await dessinerSignature();
    const avant = ecritures.length;
    await cliquerBtnPrim("Rückgabe verbindlich unterschreiben");
    let n = 0;
    while (ecritures.length === avant && n < 50) { await new Promise((s) => setTimeout(s, 300)); n++; }
    if (ecritures.length === avant) return "ÉCHEC — aucune écriture après la Rückgabe de rattrapage : le sol RESTE assigné";
    solAssigne = false;
    return "rendu — Rückgabe de rattrapage écrite";
  };

  // `aktion()` (hooks.js l.23-31) déclenche invalidateQueries mais ne
  // l'ATTEND pas : rouvrir tout de suite après une écriture relit parfois le
  // fp resté en cache le temps du refetch. On ferme et réessaie jusqu'à ce
  // que la carte reflète VRAIMENT le nouvel art — modal laissé OUVERT sur le
  // dernier essai (réussi ou non), pour que l'appelant lise le diagnostic.
  const reouvrirJusqua = async (artAttendu, essais = 12) => {
    let vu = null;
    for (let r = 0; r < essais; r++) {
      if (r > 0) await new Promise((s) => setTimeout(s, 500));
      await ouvrirProtokoll();
      vu = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
      if (vu === artAttendu) return { ok: true, vu };
      await fermerModal();
    }
    return { ok: false, vu };
  };

  // ---------- 2bis) HYGIÈNE DU SOL : un run précédent peut avoir laissé le
  // véhicule ASSIGNÉ (Rückgabe jamais confirmée écrite — latence Supabase
  // mesurée le 28.08, cf. les fenêtres élargies plus bas). Le sceau du
  // Wortlaut 174/175 dit que le sol RESTE : on le REND propre ici plutôt que
  // de constater un faux défaut sur un formulaire ouvert en Rückgabe.
  await ouvrirProtokoll();
  const artAvantHygiene = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
  rapport.artAvantHygiene = artAvantHygiene;
  if (artAvantHygiene && artAvantHygiene.includes("Rückgabe")) {
    // « Mitarbeiter ist Pflicht » vaut aussi pour la Rückgabe (logic.js l.591) ;
    // ce probe n'assigne jamais que MA_GUELTIG (MA_OHNE_FS est toujours refusé
    // avant écriture), donc le reposer ici est sûr.
    const selHygiene = await setMitarbeiter(MA_GUELTIG);
    if (!selHygiene.ok) throw new Error(selHygiene.motif);
    await new Promise((s) => setTimeout(s, 300));
    const champsHygiene = await remplirChamps({ km: "12399", zustand: "hygiène du sol — remise à zéro avant TEST72" });
    if (!champsHygiene.ok) throw new Error(champsHygiene.motif);
    rapport.signatureHygieneTexte = await dessinerSignature();
    const avantHygiene = ecritures.length;
    await cliquerBtnPrim("Rückgabe verbindlich unterschreiben");
    let h = 0; let toastHygienePendant = null;
    while (ecritures.length === avantHygiene && h < 50) {
      await new Promise((s) => setTimeout(s, 300));
      if (!toastHygienePendant) toastHygienePendant = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
      h++;
    }
    if (ecritures.length === avantHygiene) {
      rapport.diagnosticApresEchecHygiene = { toastVuPendantAttente: toastHygienePendant };
      throw new Error("hygiène du sol : aucune écriture après la Rückgabe de nettoyage");
    }
    await fermerModal();
    const reconv = await reouvrirJusqua("➡ Übernahme");
    rapport.hygieneReconvergeApres = reconv.ok ? "confirmé libre" : `TOUJOURS "${reconv.vu}" après relecture`;
    if (!reconv.ok) throw new Error("hygiène du sol : le véhicule reste assigné après la Rückgabe de nettoyage (refetch pas encore reconvergé)");
  }
  // Sinon (artAvantHygiene déjà "➡ Übernahme") : le modal ouvert au §2bis est
  // déjà dans le bon état, rien à refaire.

  // ---------- 3) CYCLE POSITIF : P-R01-VOLLZEIT (permis valable) ----------
  const artInitiale = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
  rapport.artInitiale = artInitiale;
  if (artInitiale !== "➡ Übernahme") throw new Error("le véhicule n'est pas libre après l'hygiène du sol (art=" + artInitiale + ")");
  const sel1 = await setMitarbeiter(MA_GUELTIG);
  if (!sel1.ok) throw new Error(sel1.motif);
  await new Promise((s) => setTimeout(s, 400));
  rapport.okrowGueltig = await lireOkrow();

  const champs1 = await remplirChamps({ km: "12345", zustand: "sauber, Testfahrt R12/TEST72", bedingungen: true, schaeden: true });
  if (!champs1.ok) throw new Error(champs1.motif);
  rapport.signatureGueltigTexte = await dessinerSignature();
  const etatBtnUebernahme = await boutonEtat("Übernahme verbindlich unterschreiben");
  rapport.boutonUebernahmeGueltig = etatBtnUebernahme;
  if (!etatBtnUebernahme.trouve) throw new Error("bouton Übernahme introuvable pour le permis valable");
  if (etatBtnUebernahme.disabled) throw new Error("bouton Übernahme DISABLED alors que le permis est valable — inattendu");

  rapport.signaturePadEtatAvantClic = await page.evaluate(() => document.querySelector(".modal .signatur-fuss .fns")?.innerText || null);
  const avantUebernahme = ecritures.length;
  await cliquerBtnPrim("Übernahme verbindlich unterschreiben");
  // Le toast d'erreur s'auto-efface au bout de 2600ms (App.jsx l.421-422) : le
  // lire seulement APRÈS la boucle l'aurait toujours manqué. On le guette
  // PENDANT l'attente, à chaque pas. Fenêtre à 15s (mesuré le 28.08 : le
  // round-trip Supabase a occasionnellement dépassé 7.5s sous charge locale).
  let u1 = 0; let toastVuPendantAttente = null;
  while (ecritures.length === avantUebernahme && u1 < 50) {
    await new Promise((s) => setTimeout(s, 300));
    if (!toastVuPendantAttente) toastVuPendantAttente = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
    u1++;
  }
  if (ecritures.length === avantUebernahme) {
    rapport.diagnosticApresEchecUebernahme = await page.evaluate(() => ({
      modalPresent: !!document.querySelector(".modal"),
      toast: document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null,
      signaturFuss: document.querySelector(".modal .signatur-fuss .fns")?.innerText || null,
    }));
    rapport.diagnosticApresEchecUebernahme.toastVuPendantAttente = toastVuPendantAttente;
    throw new Error("aucune écriture après l'Übernahme (permis valable)");
  }
  // À partir d'ICI le sol est SALE : le drapeau porte l'intervalle jusqu'à la
  // Rückgabe, et le `finally` s'en sert (défaut ④).
  solAssigne = true;
  await new Promise((s) => setTimeout(s, 400));
  rapport.toastUebernahme = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
  await page.screenshot({ path: join(repo, "r12-test72-B-uebernahme.jpeg"), type: "jpeg", quality: 85 });

  // Rückgabe pour rendre le véhicule libre (hygiène du sol partagé).
  // Chaque ouvrirProtokoll() remonte un modal FRAIS (nouveau montage React) :
  // le champ Mitarbeiter y repart VIDE, il ne se souvient pas de qui a fait
  // l'Übernahme juste avant. « Mitarbeiter ist Pflicht » (logic.js l.591)
  // s'applique aussi à la Rückgabe — le reposer est le geste du Manager, pas
  // un oubli de l'app. Le refetch (invalidateQueries, non attendu par
  // hooks.js) peut aussi ne pas avoir reconvergé : on réessaie.
  const reconvApresUebernahme = await reouvrirJusqua("↩ Rückgabe");
  rapport.artApresUebernahme = reconvApresUebernahme.vu;
  if (!reconvApresUebernahme.ok) throw new Error(`le formulaire reste en "${reconvApresUebernahme.vu}" après l'Übernahme (refetch pas encore reconvergé)`);
  const selRueckgabe = await setMitarbeiter(MA_GUELTIG);
  if (!selRueckgabe.ok) throw new Error(selRueckgabe.motif);
  await new Promise((s) => setTimeout(s, 300));
  const champs2 = await remplirChamps({ km: "12400", zustand: "sauber, retour R12/TEST72" });
  if (!champs2.ok) throw new Error(champs2.motif);
  rapport.signatureRueckgabeTexte = await dessinerSignature();
  const avantRueckgabe = ecritures.length;
  const btnRueckgabe = await boutonEtat("Rückgabe verbindlich unterschreiben");
  rapport.boutonRueckgabe = btnRueckgabe;
  if (!btnRueckgabe.trouve) throw new Error("bouton Rückgabe introuvable");
  await cliquerBtnPrim("Rückgabe verbindlich unterschreiben");
  // Meme latence variable qu'a l'Uebernahme (round-trip Supabase) : fenetre
  // alignee a 15s, toast guette PENDANT l'attente (auto-efface a 2600ms).
  let u2 = 0; let toastVuRueckgabePendant = null;
  while (ecritures.length === avantRueckgabe && u2 < 50) {
    await new Promise((s) => setTimeout(s, 300));
    if (!toastVuRueckgabePendant) toastVuRueckgabePendant = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
    u2++;
  }
  if (ecritures.length === avantRueckgabe) {
    rapport.diagnosticApresEchecRueckgabe = await page.evaluate(() => ({
      modalPresent: !!document.querySelector(".modal"),
      toast: document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null,
      signaturFuss: document.querySelector(".modal .signatur-fuss .fns")?.innerText || null,
    }));
    rapport.diagnosticApresEchecRueckgabe.toastVuPendantAttente = toastVuRueckgabePendant;
    throw new Error("aucune écriture après la Rückgabe");
  }
  solAssigne = false;   // le sol est rendu par le cycle lui-même
  await new Promise((s) => setTimeout(s, 400));
  rapport.toastRueckgabe = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
  await page.screenshot({ path: join(repo, "r12-test72-C-rueckgabe.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) CYCLE NÉGATIF : P-R01-TEILZEIT80 (aucun Führerschein) ----------
  await ouvrirProtokoll();
  rapport.artAvantRefus = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
  const sel2 = await setMitarbeiter(MA_OHNE_FS);
  if (!sel2.ok) throw new Error(sel2.motif);
  await new Promise((s) => setTimeout(s, 400));
  rapport.okrowSansPermis = await lireOkrow();
  const champs3 = await remplirChamps({ km: "1", zustand: "sonde n332/n333 — refus attendu", bedingungen: true, schaeden: true });
  if (!champs3.ok) throw new Error(champs3.motif);
  await dessinerSignature();
  const avantTentativeRefus = ecritures.length;
  const etatBtnRefus = await boutonEtat("Übernahme verbindlich unterschreiben");
  rapport.boutonUebernahmeSansPermis = etatBtnRefus;
  // Tentative de clic MALGRÉ le disabled : la porte doit tenir même forcée.
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".modal button.btn-prim")].find((b) => b.innerText.includes("Übernahme verbindlich unterschreiben"));
    if (btn) btn.click();
  });
  await new Promise((s) => setTimeout(s, 500));
  rapport.ecrituresApresTentativeRefus = ecritures.length - avantTentativeRefus;
  await page.screenshot({ path: join(repo, "r12-test72-D-refus-sans-permis.jpeg"), type: "jpeg", quality: 85 });
  await fermerModal();
  await new Promise((s) => setTimeout(s, 300));

  // ---------- 5) ENTRÉE 6 : upload du protocole PAPIER à la Zuordnung ----------
  const ouvertPapier = await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte véhicule introuvable (papier)" };
    const conteneur = carte.parentElement || carte;
    const btn = [...conteneur.querySelectorAll("button")].find((b) => b.innerText.includes("Übergabeprotokoll hochladen"));
    if (!btn) return { ok: false, motif: "bouton 'Übergabeprotokoll hochladen' introuvable", boutons: [...conteneur.querySelectorAll("button")].map((b) => b.innerText) };
    btn.click();
    return { ok: true };
  }, KENNZEICHEN);
  if (!ouvertPapier.ok) throw new Error(ouvertPapier.motif);
  await new Promise((s) => setTimeout(s, 500));
  rapport.categoriePreselectionnee = await page.evaluate(() => document.querySelector(".modal select.inp")?.value || null);
  const inputFichier = await page.$(".modal input[type=file]");
  if (!inputFichier) throw new Error("input[type=file] introuvable (papier)");
  const avantUpload = ecritures.length;
  await inputFichier.uploadFile(fichierProt);
  let up = 0; while (ecritures.length === avantUpload && up < 20) { await new Promise((s) => setTimeout(s, 300)); up++; }
  if (ecritures.length === avantUpload) throw new Error("aucune écriture après l'upload du protocole papier");
  await new Promise((s) => setTimeout(s, 400));
  rapport.documentsApresUploadPapier = await page.evaluate(() =>
    [...document.querySelectorAll(".modal .kf-item")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 6));
  await page.screenshot({ path: join(repo, "r12-test72-E-papier-protokoll.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 6) LE VERDICT ----------
  const derniereEcriture = ecritures[ecritures.length - 1]?.valeur || {};
  const vehicule = (derniereEcriture.fahrzeuge || []).find((f) => f.kennzeichen === KENNZEICHEN);
  rapport.etatFinalVehicule = vehicule ? { id: vehicule.id, mitarbeiterId: vehicule.mitarbeiterId } : null;
  rapport.protokolleDuVehicule = (derniereEcriture.protokolle || []).filter((p) => p.kennzeichen === KENNZEICHEN)
    .map((p) => ({ art: p.art, maName: p.maName, selbstAbholung: p.selbstAbholung }));
  rapport.erreursConsole = console_.slice(0, 20);

  const positifOk = rapport.okrowGueltig && rapport.okrowGueltig.warte === false
    && !rapport.boutonUebernahmeGueltig.disabled
    && rapport.toastUebernahme && /übernommen/i.test(rapport.toastUebernahme)
    && rapport.toastRueckgabe && /zurückgegeben/i.test(rapport.toastRueckgabe);
  const negatifOk = rapport.okrowSansPermis && rapport.okrowSansPermis.warte === true
    && rapport.boutonUebernahmeSansPermis.disabled === true
    && rapport.ecrituresApresTentativeRefus === 0;
  const papierOk = rapport.categoriePreselectionnee === "uebergabeprotokoll"
    && rapport.documentsApresUploadPapier && rapport.documentsApresUploadPapier.length > 0;
  const vehiculeLibreALaFin = rapport.etatFinalVehicule && rapport.etatFinalVehicule.mitarbeiterId === null;

  rapport.verdict = (positifOk && negatifOk && papierOk && vehiculeLibreALaFin)
    ? "VERT — TEST 72 : cycle Übernahme→Rückgabe signé (P-R01-VOLLZEIT, permis valable), refus tenu au bouton DISABLED (P-R01-TEILZEIT80, sans permis, zéro écriture même en forçant le clic), upload Übergabeprotokoll papier à la Zuordnung (entrée 6) — tous confirmés à l'écran sur P-R12-PROTOKOLL, véhicule rendu libre."
    : "ROUGE — voir positifOk/negatifOk/papierOk/vehiculeLibreALaFin dans le detail du rapport";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // 03.09 — DÉFAUT ④ : le sol se rend AVANT de fermer le navigateur, et ce
  // qu'on a pu (ou pas) faire est dit. Ce rattrapage ne masque pas l'erreur
  // d'origine : elle reste dans `fehler`.
  if (solAssigne && rendreLeSol) {
    try { rapport.solRendu = await rendreLeSol(); }
    catch (e) { rapport.solRendu = "ÉCHEC du rattrapage — " + String(e && e.message || e).slice(0, 200); }
  } else {
    rapport.solRendu = solAssigne ? "ÉCHEC — sol assigné avant que le geste de rattrapage existe" : "rien à rendre";
  }
  await nav.close();
  // L'atelier temporaire aussi : un mkdtemp par run restait sur le disque.
  try { rmSync(tmp, { recursive: true, force: true }); }
  catch (e) { rapport.tmpNichtGeraeumt = String(e && e.message || e).slice(0, 200); }
  if (!rapport.verdict) rapport.verdict = "ROUGE — sortie par l'erreur : " + (rapport.fehler || "motif non nomme");
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST72-PROTOKOLL-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
