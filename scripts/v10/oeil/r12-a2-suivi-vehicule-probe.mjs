// ============================================================
//  V10 · R12 — RUBRIQUE A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT), À L'ÉCRAN.
//
//  Le dossier R12 (bataille, III) demande UN véhicule suivi : assigné,
//  protocole, kilomètres, coûts, échéance TÜV — "chaque date lue par ce
//  qui doit la lire" (étalons n329-n331). Jusqu'ici, ce fil était
//  ÉCLATÉ sur DEUX véhicules distincts : P-R12-FLOTTE (TÜV, Ereignisse,
//  Kfz-Kosten — TEST 70/73/74) et P-R12-PROTOKOLL (Zuordnung + protocole
//  signé — TEST 72). A2 exige qu'un SEUL véhicule porte les DEUX à la
//  fois : cette sonde ferme la boucle SUR P-R12-FLOTTE, sans toucher son
//  TÜV "abgelaufen" (sol délibéré pour l.237/l.238, K-0082).
//
//  GESTE, sur P-R12-FLOTTE, profil master (Auto ↔ Mitarbeiter) :
//  1) Lire le chip TÜV de la carte Fahrzeugliste AVANT tout geste.
//  2) Zuordnung SOFORT (porte 1 du Wortlaut 170, déjà close ailleurs) :
//     assigner P-R01-VOLLZEIT (permis valable, sol commun à la
//     campagne) comme "Aktueller Fahrer (sofort)".
//  3) Protokoll (unterschreiben) → Übernahme : Kilometerstand + zustand +
//     signature, cycle complet jusqu'au toast "übernommen".
//  4) Relire, SUR LE MÊME véhicule : Kfz-Kosten (Reparatur 99,90€,
//     posée au TEST 74) et Ereignisse (Unfall 250€, TEST 74) — toujours
//     là, à côté de la Zuordnung et du protocole tout neufs.
//  5) Relire le chip TÜV — DOIT être identique au §1 : la Zuordnung et
//     le protocole ne touchent jamais ce champ (isolation des dates).
//  6) Rückgabe (km suivant), pour rendre le véhicule libre — sol rendu,
//     comme les autres sondes R12.
//
//  Usage : node scripts/v10/oeil/r12-a2-suivi-vehicule-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue, warten, wartenAuf } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-FLOTTE";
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
      } catch { /* corps illisible - ignoré */ }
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

  // ---------- helpers ----------
  const lireChipCarteFahrzeugliste = async (kz) => page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return null;
    const chips = [...carte.querySelectorAll(".kf-chip")].map((c) => c.className + " :: " + c.innerText.trim());
    return chips.find((c) => c.includes("TÜV")) || null;
  }, kz);

  const lireCarteZuordnung = async (kz) => page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return null;
    const chips = [...carte.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim());
    return { chips };
  }, kz);

  // ---------- 1) FAHRZEUGLISTE : le véhicule et son chip TÜV, AVANT ----------
  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  // poll jusqu'a stabilite (>=1 carte rendue, jamais un delai fixe -- BAUJOURNAL R07/K-0118) :
  await wartenAuf(page, () => document.querySelectorAll(".kf-item-t").length > 0, 15, 400);
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  rapport.vehiculeExistant = dejaLa;
  if (!dejaLa) throw new Error("P-R12-FLOTTE introuvable — préalable TEST70/73/74 non tenu");
  rapport.tuevChipAvant = await lireChipCarteFahrzeugliste(KENNZEICHEN);

  // ---------- 2) AUTO ↔ MITARBEITER : Zuordnung SOFORT (P-R01-VOLLZEIT) ----------
  const surZuordnung = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuordnung) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) { await warten(700); vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length); }
  if (vues === 0) throw new Error("aucune carte rendue sous 'Auto ↔ Mitarbeiter'");

  rapport.zuordnungAvant = await lireCarteZuordnung(KENNZEICHEN);
  if (!rapport.zuordnungAvant) throw new Error("carte P-R12-FLOTTE introuvable sous 'Auto ↔ Mitarbeiter'");
  if (!rapport.zuordnungAvant.chips.some((c) => c.includes("niemand zugeordnet"))) {
    throw new Error("P-R12-FLOTTE n'est pas libre au départ (chip: " + JSON.stringify(rapport.zuordnungAvant.chips) + ") — sol sale, à nettoyer avant de rejouer");
  }

  const avantZuordnung = ecritures.length;
  const selectionSofort = await page.evaluate((kz, nom) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { ok: false, motif: "carte introuvable" };
    const sel = [...carte.querySelectorAll(".kf-lt-form select.inp")].find((s) => !s.closest(".fp-periode-form"));
    if (!sel) return { ok: false, motif: "select 'Aktueller Fahrer (sofort)' introuvable" };
    const opt = [...sel.options].find((o) => o.text.includes(nom));
    if (!opt) return { ok: false, motif: "option introuvable", options: [...sel.options].map((o) => o.text) };
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, optionTexte: opt.text };
  }, KENNZEICHEN, MA_GUELTIG);
  if (!selectionSofort.ok) throw new Error(selectionSofort.motif + (selectionSofort.options ? " · options: " + selectionSofort.options.join(" | ") : ""));
  rapport.optionSofortChoisie = selectionSofort.optionTexte;

  let z = 0; while (ecritures.length === avantZuordnung && z < 30) { await warten(300); z++; }
  if (ecritures.length === avantZuordnung) throw new Error("aucune écriture 'state:fuhrpark' après la Zuordnung SOFORT");
  await warten(500);
  rapport.toastZuordnung = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
  rapport.zuordnungApres = await lireCarteZuordnung(KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-a2-A-zuordnung.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 3) PROTOKOLL (unterschreiben) → ÜBERNAHME ----------
  const ouvrirProtokoll = async () => {
    const ok = await page.evaluate((kz) => {
      const cartes = [...document.querySelectorAll(".kf-item")];
      const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
      if (!carte) return { ok: false, motif: "carte véhicule introuvable" };
      const conteneur = carte.parentElement || carte;
      const btn = [...conteneur.querySelectorAll("button")].find((b) => b.innerText.includes("Protokoll (unterschreiben)"));
      if (!btn) return { ok: false, motif: "bouton 'Protokoll (unterschreiben)' introuvable", boutons: [...conteneur.querySelectorAll("button")].map((b) => b.innerText) };
      btn.click();
      return { ok: true };
    }, KENNZEICHEN);
    if (!ok.ok) throw new Error(ok.motif + " · " + JSON.stringify(ok.boutons || []));
    await warten(400);
  };

  const setMitarbeiter = async (nom) => page.evaluate((nom) => {
    const inp = document.querySelector(".modal input[list='fz-prot-ma']");
    if (!inp) return { ok: false, motif: "champ Mitarbeiter introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, nom);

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

  // dispatch EN PAGE (diagnostic du 28.08, K-0096) : page.mouse (CDP) ne
  // produit aucun pointerdown/move exploitable sur ce canvas.
  const dessinerSignature = async () => {
    const dessine = await page.evaluate(() => {
      const canvas = document.querySelector(".modal .signatur-pad");
      if (!canvas) return { ok: false, motif: "canvas de signature introuvable" };
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return { ok: false, motif: "canvas de signature sans dimensions" };
      const dispatch = (type, x, y, buttons) => canvas.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true,
        button: 0, buttons, clientX: r.left + x, clientY: r.top + y,
      }));
      dispatch("pointerdown", 10, r.height / 2, 1);
      for (let i = 1; i <= 6; i++) dispatch("pointermove", 10 + i * (r.width - 20) / 6, r.height / 2 + (i % 2 ? -18 : 18), 1);
      dispatch("pointerup", r.width - 10, r.height / 2, 0);
      return { ok: true };
    });
    if (!dessine.ok) throw new Error(dessine.motif);
    await warten(200);
    return page.evaluate(() => document.querySelector(".modal .signatur-fuss .fns")?.innerText || null);
  };

  const boutonEtat = (libelleContient) => page.evaluate((libelle) => {
    const btn = [...document.querySelectorAll(".modal button.btn-prim")].find((b) => b.innerText.includes(libelle));
    return btn ? { trouve: true, disabled: btn.disabled, texte: btn.innerText.trim() } : { trouve: false };
  }, libelleContient);

  const fermerModal = () => page.evaluate(() => { document.querySelector(".modal .m-x")?.click(); });

  const reouvrirJusqua = async (artAttendu, essais = 12) => {
    let vu = null;
    for (let r = 0; r < essais; r++) {
      if (r > 0) await warten(500);
      await ouvrirProtokoll();
      vu = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
      if (vu === artAttendu) return { ok: true, vu };
      await fermerModal();
    }
    return { ok: false, vu };
  };

  await ouvrirProtokoll();
  const artInitial = await page.evaluate(() => document.querySelector(".modal .seg2 button.on")?.innerText || null);
  rapport.artInitial = artInitial;
  if (artInitial !== "➡ Übernahme") throw new Error("le véhicule n'est pas en état 'Übernahme' après la Zuordnung SOFORT (art=" + artInitial + ") — sol inattendu");

  const sel1 = await setMitarbeiter(MA_GUELTIG);
  if (!sel1.ok) throw new Error(sel1.motif);
  await warten(400);
  const KM_UEBERNAHME = "50000";
  const champs1 = await remplirChamps({ km: KM_UEBERNAHME, zustand: "sauber, R12 A2 suivi de bout en bout", bedingungen: true, schaeden: true });
  if (!champs1.ok) throw new Error(champs1.motif);
  rapport.signatureTexteUebernahme = await dessinerSignature();
  const etatBtnUebernahme = await boutonEtat("Übernahme verbindlich unterschreiben");
  rapport.boutonUebernahme = etatBtnUebernahme;
  if (!etatBtnUebernahme.trouve) throw new Error("bouton Übernahme introuvable");
  if (etatBtnUebernahme.disabled) throw new Error("bouton Übernahme DISABLED alors que le permis est valable — inattendu");

  const avantUebernahme = ecritures.length;
  await page.evaluate(() => [...document.querySelectorAll(".modal button.btn-prim")]
    .find((b) => b.innerText.includes("Übernahme verbindlich unterschreiben")).click());
  let u1 = 0; let toastVuPendant = null;
  while (ecritures.length === avantUebernahme && u1 < 50) {
    await warten(300);
    if (!toastVuPendant) toastVuPendant = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
    u1++;
  }
  if (ecritures.length === avantUebernahme) {
    rapport.diagnosticEchecUebernahme = { toastVuPendant };
    throw new Error("aucune écriture après l'Übernahme");
  }
  await warten(400);
  rapport.toastUebernahme = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
  await page.screenshot({ path: join(repo, "r12-a2-B-uebernahme.jpeg"), type: "jpeg", quality: 85 });

  const derniereApresUebernahme = ecritures[ecritures.length - 1]?.valeur || {};
  rapport.protokolleApresUebernahme = (derniereApresUebernahme.protokolle || [])
    .filter((p) => p.kennzeichen === KENNZEICHEN).map((p) => ({ art: p.art, km: p.km, maName: p.maName }));

  // ---------- 4) KFZ-KOSTEN et EREIGNISSE, RELUS SUR LE MÊME VÉHICULE ----------
  await fermerModal();
  await warten(300);
  const surKosten = await klickText(page, "Kfz-Kosten");
  if (!surKosten) throw new Error("menu 'Kfz-Kosten' introuvable");
  await warten(800);
  rapport.kostenTest74TouchoursLa = await page.evaluate((kz) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const l = lignes.find((r) => r.innerText.includes("R12 TEST74 sonde") && r.innerText.includes(kz));
    return l ? l.innerText.replace(/\s+/g, " ").trim() : null;
  }, KENNZEICHEN);

  const surEreignisse = await klickText(page, "Ereignisse");
  if (!surEreignisse) throw new Error("menu 'Ereignisse' introuvable");
  await warten(800);
  rapport.ereignisTest74ToujoursLa = await page.evaluate((besch) => {
    const items = [...document.querySelectorAll(".kf-liste .kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-g")?.innerText || "").includes(besch));
    return it ? { titre: (it.querySelector(".kf-item-t")?.innerText || "").trim(), chips: [...it.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()) } : null;
  }, "R12 TEST74 sonde");
  await page.screenshot({ path: join(repo, "r12-a2-C-kosten-ereignisse.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 5) LE CHIP TÜV, RELU — DOIT ÊTRE IDENTIQUE AU §1 ----------
  const surListe2 = await klickText(page, "Fahrzeugliste");
  if (!surListe2) throw new Error("menu 'Fahrzeugliste' introuvable (relecture)");
  await wartenAuf(page, () => document.querySelectorAll(".kf-item-t").length > 0, 15, 400);
  rapport.tuevChipApres = await lireChipCarteFahrzeugliste(KENNZEICHEN);

  // ---------- 6) RÜCKGABE — sol rendu (véhicule libre) ----------
  const surZuordnung2 = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuordnung2) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable (retour)");
  await warten(800);
  const reconv = await reouvrirJusqua("↩ Rückgabe");
  rapport.artApresUebernahmeReconverge = reconv.ok ? "confirmé assigné" : `TOUJOURS "${reconv.vu}" — refetch pas reconvergé`;
  if (!reconv.ok) throw new Error("le formulaire ne montre pas 'Rückgabe' après l'Übernahme (refetch pas encore reconvergé)");
  const selR = await setMitarbeiter(MA_GUELTIG);
  if (!selR.ok) throw new Error(selR.motif);
  await warten(300);
  const champsR = await remplirChamps({ km: "50050", zustand: "sauber, retour R12 A2" });
  if (!champsR.ok) throw new Error(champsR.motif);
  rapport.signatureTexteRueckgabe = await dessinerSignature();
  const avantRueckgabe = ecritures.length;
  const btnR = await boutonEtat("Rückgabe verbindlich unterschreiben");
  if (!btnR.trouve) throw new Error("bouton Rückgabe introuvable");
  await page.evaluate(() => [...document.querySelectorAll(".modal button.btn-prim")]
    .find((b) => b.innerText.includes("Rückgabe verbindlich unterschreiben")).click());
  let r2 = 0; let toastRueckgabePendant = null;
  while (ecritures.length === avantRueckgabe && r2 < 50) {
    await warten(300);
    if (!toastRueckgabePendant) toastRueckgabePendant = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
    r2++;
  }
  if (ecritures.length === avantRueckgabe) {
    rapport.diagnosticEchecRueckgabe = { toastRueckgabePendant };
    throw new Error("aucune écriture après la Rückgabe");
  }
  await warten(400);
  rapport.toastRueckgabe = await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null);
  await fermerModal();
  await warten(400);
  rapport.zuordnungFinale = await lireCarteZuordnung(KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-a2-D-rueckgabe-sol-rendu.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 7) LE VERDICT ----------
  rapport.erreursConsole = console_.slice(0, 20);
  const zuordnungOk = rapport.toastZuordnung && /Zuordnung gespeichert/i.test(rapport.toastZuordnung)
    && rapport.zuordnungApres && rapport.zuordnungApres.chips.some((c) => c.includes(MA_GUELTIG));
  const uebernahmeOk = rapport.toastUebernahme && /übernommen/i.test(rapport.toastUebernahme)
    && rapport.protokolleApresUebernahme.some((p) => p.art === "uebernahme" && String(p.km) === KM_UEBERNAHME);
  const kostenEreignisOk = !!rapport.kostenTest74TouchoursLa && !!rapport.ereignisTest74ToujoursLa;
  const tuevIsoleOk = rapport.tuevChipAvant && rapport.tuevChipApres && rapport.tuevChipAvant === rapport.tuevChipApres;
  const rueckgabeOk = rapport.toastRueckgabe && /zurückgegeben/i.test(rapport.toastRueckgabe)
    && rapport.zuordnungFinale && rapport.zuordnungFinale.chips.some((c) => c.includes("niemand zugeordnet"));

  rapport.verdict = (zuordnungOk && uebernahmeOk && kostenEreignisOk && tuevIsoleOk && rueckgabeOk)
    ? "VERT — A2 : P-R12-FLOTTE suivi de bout en bout SUR LE MÊME véhicule — Zuordnung SOFORT (P-R01-VOLLZEIT), Übernahme signée (km " + KM_UEBERNAHME + "), Kfz-Kosten et Ereignisse du TEST74 relus intacts à côté, chip TÜV IDENTIQUE avant/après (isolation des dates confirmée, n329-n331 tiennent aussi sous charge de champs), Rückgabe rendant le véhicule libre (sol rendu)."
    : "ROUGE — voir zuordnungOk/uebernahmeOk/kostenEreignisOk/tuevIsoleOk/rueckgabeOk dans le detail du rapport";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A2-SUIVI-VEHICULE-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
