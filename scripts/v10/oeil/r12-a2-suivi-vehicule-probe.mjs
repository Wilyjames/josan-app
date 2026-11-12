// ============================================================
//  V10 · R12 — RUBRIQUE A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT), À L'ÉCRAN.
//
//  Le dossier R12 (bataille, III) demande UN véhicule suivi : assigné,
//  protocole, kilomètres, coûts, échéance TÜV — "chaque date lue par ce
//  qui doit la lire" (étalons n329-n331). Jusqu'ici, ce fil était
//  ÉCLATÉ sur DEUX véhicules distincts : P-R12-FLOTTE (TÜV, Ereignisse,
//  Kfz-Kosten — TEST 70/73/74) et P-R12-PROTOKOLL (Zuordnung + protocole
//  signé — TEST 72).
//
//  CORRECTION DE PLAN (28.08, tick de MESURE qui a adopté cette sonde) :
//  la PREMIÈRE version de cette sonde visait P-R12-FLOTTE et échouait
//  systématiquement à la Zuordnung SOFORT ("aucune écriture 'state:
//  fuhrpark'"). Lu à la source (FuhrparkBereich.jsx#tuZuordnen,
//  logic.js#fahrzeugNutzungssperre, n°289) : CE N'EST PAS UN DÉFAUT.
//  P-R12-FLOTTE porte un TÜV délibérément "abgelaufen" (sol pour
//  l.237/l.238, K-0082) — et n°289 REFUSE toute Zuordnung sur un
//  véhicule au TÜV expiré (seul le retrait, mitarbeiterId="", reste
//  permis). Vouloir "un seul véhicule" en réutilisant P-R12-FLOTTE sans
//  toucher son TÜV est donc IMPOSSIBLE par construction : la sonde
//  demandait à l'écran de désobéir à une règle que le dossier lui-même
//  cite (170/289 sont la même famille, refus documenté par sperre).
//
//  Cette sonde ferme donc la boucle sur P-R12-PROTOKOLL (déjà libre de
//  toute sperre TÜV — créé sans TÜV renseigné, TEST 72), en lui donnant
//  UNE échéance TÜV valable (posée une seule fois, hors fenêtre
//  d'isolation) puis en y rejouant Zuordnung + Protokoll + Kfz-Kosten +
//  Ereignisse SUR LE MÊME véhicule. P-R12-FLOTTE garde son rôle propre
//  (TÜV abgelaufen, l.237/l.238) sans être touché ici.
//
//  GESTE, sur P-R12-PROTOKOLL, profil master :
//  0) Poser une échéance TÜV valable (+90 jours) si absente — UNE FOIS,
//     hors mesure d'isolation (Fahrzeugliste → Bearbeiten, comme TEST70).
//  1) Lire le chip TÜV APRÈS ce préalable (référence de l'isolation).
//  2) Zuordnung SOFORT (porte 1 du Wortlaut 170, déjà close ailleurs) :
//     assigner P-R01-VOLLZEIT (permis valable) comme "Aktueller Fahrer
//     (sofort)".
//  3) Protokoll (unterschreiben) → Übernahme : Kilometerstand + zustand +
//     signature, cycle complet jusqu'au toast "übernommen".
//  4) Ajouter, SUR CE MÊME véhicule : un Ereignis (Unfall) et un Kfz-
//     Kosten (Reparatur) frais — jamais posés sur P-R12-PROTOKOLL avant.
//  5) Relire le chip TÜV — DOIT être identique au §1 : la Zuordnung, le
//     protocole, le coût et l'événement ne touchent jamais ce champ
//     (isolation des dates, n329-n331 sous une charge de champs neuve).
//  6) Rückgabe (km suivant), pour rendre le véhicule libre — sol rendu,
//     comme à la clôture de TEST 72.
//
//  ADAPTATION DU 03.09.2026 (tick oeil-78), trois faits neufs :
//  a) LE SOL EST RENDU DANS UN finally, plus a la fin du chemin heureux :
//     le §6 (Rückgabe) reste le geste noble, mais toute casse entre le §2
//     et lui laissait P-R12-PROTOKOLL assigne — et la sonde suivante
//     s'arretait sur son propre garde-fou « sol sale ». Le retrait est
//     permis meme sous sperre TÜV (n°289), donc la restauration ne peut
//     pas buter sur la regle qu'elle-meme cite plus haut.
//  b) Q27 (02.09, decisions retenues par le propriétaire) : les <select> de
//     Kfz-Kosten / Versicherung / Ereignisse portent desormais le suffixe
//     « — ⚠ TÜV abgelaufen » sur le vehicule concerne. Les recherches
//     d'option de cette sonde se font par `o.text.includes(kennzeichen)`,
//     donc elles traversent ce suffixe sans changer — verifie ce soir,
//     note ici pour que personne ne les « repare » en egalite stricte.
//  c) le compteur d'ecritures REST ne mange plus les corps illisibles en
//     silence (rapport.corpsIllisibles) : c'est LUI qui decide de tous
//     les « aucune ecriture state:fuhrpark apres … » du script.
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
const KENNZEICHEN = "P-R12-PROTOKOLL";
const MA_GUELTIG = "P-R01-VOLLZEIT";
const EREIGNIS_BESCHREIBUNG = "R12 A2 sonde — Parkschaden Beifahrertür";
const EREIGNIS_KOSTEN = "180";
const KOSTEN_BEZEICHNUNG = "R12 A2 sonde — Ölwechsel";
const KOSTEN_BETRAG = "64.50";

function isoDansNJours(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
const DATE_TUEV_VALABLE = isoDansNJours(90);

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

const rapport = { am: new Date().toISOString(), fehler: null, corpsIllisibles: [] };
const ecritures = [];

// 03.09.2026 (tick ADAPTATION oeil-78) : `page` etait enferme dans le try
// et la Rückgabe — l'unique geste qui rend le sol — etait la DERNIERE ligne
// du chemin heureux. Toute casse entre la Zuordnung SOFORT et elle laissait
// P-R12-PROTOKOLL assigne, et la sonde suivante s'arretait d'elle-meme sur
// « sol sale, a nettoyer avant de rejouer ». Une sonde qui ecrit rend
// TOUJOURS le sol, dans un finally. Le retrait reste permis meme sous
// sperre TÜV (logic.js#fahrzeugNutzungssperre, n°289 : seul l'ASSIGNER est
// refuse), donc cette restauration ne peut pas se heurter a la regle.
let page = null;
let assigne = false;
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
      // 03.09.2026 (tick ADAPTATION oeil-78) : ce catch etait MUET. Or ce
      // compteur d'ecritures est le temoin de TOUTE la sonde (« aucune
      // ecriture state:fuhrpark apres … ») : un corps illisible faisait
      // rougir un geste pourtant reussi, sans jamais dire pourquoi.
      } catch (e) {
        rapport.corpsIllisibles.push({ methode: m, motif: String((e && e.message) || e).slice(0, 200), corps: (r.postData() || "").slice(0, 200) });
      }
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

  // ---------- 0) FAHRZEUGLISTE : le véhicule, et une échéance TÜV valable si absente ----------
  const surListe = await klickText(page, "Fahrzeugliste");
  if (!surListe) throw new Error("menu 'Fahrzeugliste' introuvable");
  // Attendre la carte PRECISE, pas juste "au moins une carte rendue" : sous
  // charge (plusieurs sondes en parallele), la liste se peuple par vagues et
  // un "length > 0" trop tot rendait un faux "introuvable" (28.08, mesure).
  await wartenAuf(page, () => document.querySelectorAll(".kf-item-t").length > 0, 15, 400);
  let dejaLa = false;
  for (let i = 0; i < 30 && !dejaLa; i++) {
    dejaLa = await page.evaluate((kz) =>
      [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
    if (!dejaLa) await warten(400);
  }
  rapport.vehiculeExistant = dejaLa;
  if (!dejaLa) throw new Error("P-R12-PROTOKOLL introuvable — préalable TEST72 non tenu");

  rapport.tuevChipAvantPose = await lireChipCarteFahrzeugliste(KENNZEICHEN);
  if (!rapport.tuevChipAvantPose) {
    const ouvert = await page.evaluate((kz) => {
      const cartes = [...document.querySelectorAll(".kf-item")];
      const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
      if (!carte) return { ok: false, motif: "carte introuvable" };
      const btn = [...carte.querySelectorAll("button")].find((b) => b.innerText.includes("Bearbeiten"));
      if (!btn) return { ok: false, motif: "bouton 'Bearbeiten' introuvable" };
      btn.click();
      return { ok: true };
    }, KENNZEICHEN);
    if (!ouvert.ok) throw new Error("pose TÜV : " + ouvert.motif);
    await warten(400);
    const rempli = await page.evaluate((val) => {
      const forms = [...document.querySelectorAll(".kf-item.blau")];
      const form = forms.find((f) => f.querySelector("input[type=date]"));
      if (!form) return { ok: false, motif: "formulaire d'édition introuvable" };
      const inp = form.querySelector("input[type=date]");
      if (!inp) return { ok: false, motif: "champ 'TÜV bis' introuvable" };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, val);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return { ok: true };
    }, DATE_TUEV_VALABLE);
    if (!rempli.ok) throw new Error(rempli.motif);
    await warten(300);
    const avantPose = ecritures.length;
    const sauve = await page.evaluate(() => {
      const forms = [...document.querySelectorAll(".kf-item.blau")];
      const form = forms.find((f) => f.querySelector("input[type=date]"));
      const btn = form && [...form.querySelectorAll("button")].find((b) => b.innerText.trim() === "Speichern");
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (!sauve) throw new Error("bouton 'Speichern' (pose TÜV) introuvable");
    let p = 0; while (ecritures.length === avantPose && p < 25) { await warten(300); p++; }
    if (ecritures.length === avantPose) throw new Error("aucune écriture 'state:fuhrpark' après la pose du TÜV");
    await warten(500);
  }
  rapport.tuevDatePosee = DATE_TUEV_VALABLE;

  // ---------- 1) LE CHIP TÜV, RÉFÉRENCE DE L'ISOLATION (après le préalable) ----------
  rapport.tuevChipAvant = await lireChipCarteFahrzeugliste(KENNZEICHEN);
  if (!rapport.tuevChipAvant) throw new Error("chip TÜV introuvable après le préalable — sol inattendu");

  // ---------- 2) AUTO ↔ MITARBEITER : Zuordnung SOFORT (P-R01-VOLLZEIT) ----------
  const surZuordnung = await klickText(page, "Auto ↔ Mitarbeiter");
  if (!surZuordnung) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  let vues = 0;
  for (let i = 0; i < 20 && vues === 0; i++) { await warten(700); vues = await page.evaluate(() => document.querySelectorAll(".kf-item").length); }
  if (vues === 0) throw new Error("aucune carte rendue sous 'Auto ↔ Mitarbeiter'");

  rapport.zuordnungAvant = await lireCarteZuordnung(KENNZEICHEN);
  if (!rapport.zuordnungAvant) throw new Error("carte P-R12-PROTOKOLL introuvable sous 'Auto ↔ Mitarbeiter'");
  if (!rapport.zuordnungAvant.chips.some((c) => /niemand zugeordnet/i.test(c))) {
    throw new Error("P-R12-PROTOKOLL n'est pas libre au départ (chip: " + JSON.stringify(rapport.zuordnungAvant.chips) + ") — sol sale, à nettoyer avant de rejouer");
  }
  rapport._sperreAvantGeste = await page.evaluate((kz) => {
    const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return carte ? (carte.querySelector(".kf-abl")?.innerText || null) : null;
  }, KENNZEICHEN);
  if (rapport._sperreAvantGeste) throw new Error("P-R12-PROTOKOLL porte une sperre inattendue avant le geste : " + rapport._sperreAvantGeste);

  // le drapeau se leve AVANT l'ecriture : si le change part et que la
  // lecture d'apres casse, le finally doit quand meme rendre le sol.
  assigne = true;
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

  let z = 0; while (ecritures.length === avantZuordnung && z < 50) { await warten(300); z++; }
  if (ecritures.length === avantZuordnung) {
    rapport.diagnosticEchecZuordnung = {
      toastPendant: await page.evaluate(() => document.querySelector(".toast, [class*=toast]")?.innerText.trim() || null),
      selectValeurActuelle: await page.evaluate((kz) => {
        const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
        const sel = carte && [...carte.querySelectorAll(".kf-lt-form select.inp")].find((s) => !s.closest(".fp-periode-form"));
        return sel ? { value: sel.value, disabled: sel.disabled, texteSelectionne: sel.options[sel.selectedIndex]?.text } : null;
      }, KENNZEICHEN),
    };
    await page.screenshot({ path: join(repo, "r12-a2-diag-echec-zuordnung.jpeg"), type: "jpeg", quality: 85 });
    throw new Error("aucune écriture 'state:fuhrpark' après la Zuordnung SOFORT");
  }
  // le compteur d'écritures REST bouge avant que React n'ait re-rendu la
  // carte (le fetch précède le refetch) — on attend que la CARTE elle-même
  // porte le nom choisi, jamais un délai fixe (BAUJOURNAL R07/K-0118).
  let reconv0 = false;
  for (let i = 0; i < 15 && !reconv0; i++) {
    reconv0 = await page.evaluate((kz, nom) => {
      const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
      return !!carte && [...carte.querySelectorAll(".kf-chip")].some((c) => c.innerText.includes(nom));
    }, KENNZEICHEN, MA_GUELTIG);
    if (!reconv0) await warten(300);
  }
  rapport.zuordnungApresReconvergee = reconv0;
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

  // ---------- 4) EREIGNIS (Unfall) et KFZ-KOSTEN (Reparatur), FRAIS, SUR LE MÊME VÉHICULE ----------
  await fermerModal();
  await warten(300);
  const surEreignisse = await klickText(page, "Ereignisse");
  if (!surEreignisse) throw new Error("menu 'Ereignisse' introuvable");
  await warten(800);
  const ouvertEreignisForm = await klickText(page, "＋ Ereignis", { genau: false }) || await klickText(page, "Ereignis");
  if (!ouvertEreignisForm) throw new Error("bouton '+ Ereignis' introuvable");
  await warten(400);
  const rempliEreignis = await page.evaluate((kz, besch, kosten) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Ereignis introuvable" };
    const selects = [...form.querySelectorAll("select.inp")];
    const fzSel = selects[0], typSel = selects[1];
    if (!fzSel || !typSel) return { ok: false, motif: "selects Fahrzeug/Typ introuvables" };
    const optFz = [...fzSel.options].find((o) => o.text.includes(kz));
    if (!optFz) return { ok: false, motif: "option vehicule introuvable", options: [...fzSel.options].map((o) => o.text) };
    fzSel.value = optFz.value; fzSel.dispatchEvent(new Event("change", { bubbles: true }));
    const optTyp = [...typSel.options].find((o) => o.value === "unfall");
    if (!optTyp) return { ok: false, motif: "option 'unfall' introuvable" };
    typSel.value = "unfall"; typSel.dispatchEvent(new Event("change", { bubbles: true }));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const kostenInp = form.querySelector("input[type=number]");
    if (!kostenInp) return { ok: false, motif: "champ Kosten introuvable" };
    setter.call(kostenInp, kosten); kostenInp.dispatchEvent(new Event("input", { bubbles: true }));
    const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    const ta = form.querySelector("textarea.ta");
    if (!ta) return { ok: false, motif: "champ Beschreibung introuvable" };
    taSetter.call(ta, besch); ta.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, fahrzeugOption: optFz.text };
  }, KENNZEICHEN, EREIGNIS_BESCHREIBUNG, EREIGNIS_KOSTEN);
  if (!rempliEreignis.ok) throw new Error(rempliEreignis.motif + (rempliEreignis.options ? " · options: " + rempliEreignis.options.join(" | ") : ""));
  rapport.ereignisFahrzeugChoisi = rempliEreignis.fahrzeugOption;
  await warten(300);

  const avantEreignisSave = ecritures.length;
  const ereignisSauve = await klickText(page, "Speichern");
  if (!ereignisSauve) throw new Error("bouton 'Speichern' de l'Ereignis introuvable");
  let e1 = 0; while (ecritures.length === avantEreignisSave && e1 < 20) { await warten(300); e1++; }
  if (ecritures.length === avantEreignisSave) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern' Ereignis");
  await warten(500);

  rapport.ligneEreignisApresSave = await page.evaluate((besch) => {
    const items = [...document.querySelectorAll(".kf-liste .kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-g")?.innerText || "").includes(besch));
    if (!it) return null;
    return { titre: (it.querySelector(".kf-item-t")?.innerText || "").trim(), chips: [...it.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()) };
  }, EREIGNIS_BESCHREIBUNG);
  await page.screenshot({ path: join(repo, "r12-a2-C1-ereignis.jpeg"), type: "jpeg", quality: 85 });

  const surKosten = await klickText(page, "Kfz-Kosten");
  if (!surKosten) throw new Error("menu 'Kfz-Kosten' introuvable");
  await warten(800);
  const ouvertKostenForm = await klickText(page, "＋ Kfz-Kosten", { genau: false }) || await klickText(page, "Kfz-Kosten");
  if (!ouvertKostenForm) throw new Error("bouton '+ Kfz-Kosten' introuvable");
  await warten(400);
  const rempliKosten = await page.evaluate((kz, bezeichnung, betrag) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Kfz-Kosten introuvable" };
    const selects = [...form.querySelectorAll("select.inp")];
    const artSel = selects[0], fzSel = selects[1];
    if (!artSel || !fzSel) return { ok: false, motif: "selects Kostenart/Fahrzeug introuvables" };
    artSel.value = "reparatur"; artSel.dispatchEvent(new Event("change", { bubbles: true }));
    const optFz = [...fzSel.options].find((o) => o.text.includes(kz));
    if (!optFz) return { ok: false, motif: "option vehicule introuvable", options: [...fzSel.options].map((o) => o.text) };
    fzSel.value = optFz.value; fzSel.dispatchEvent(new Event("change", { bubbles: true }));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const inputs = [...form.querySelectorAll("input.inp")];
    const bezInp = inputs.find((i) => i.type === "text" || i.type === undefined || i.type === "");
    const betragInp = inputs.find((i) => i.type === "number");
    if (!bezInp || !betragInp) return { ok: false, motif: "champs Bezeichnung/Betrag introuvables" };
    setter.call(bezInp, bezeichnung); bezInp.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(betragInp, betrag); betragInp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, fahrzeugOption: optFz.text };
  }, KENNZEICHEN, KOSTEN_BEZEICHNUNG, KOSTEN_BETRAG);
  if (!rempliKosten.ok) throw new Error(rempliKosten.motif + (rempliKosten.options ? " · options: " + rempliKosten.options.join(" | ") : ""));
  rapport.kostenFahrzeugChoisi = rempliKosten.fahrzeugOption;
  await warten(300);

  const avantKostenSave = ecritures.length;
  const kostenSauve = await klickText(page, "Speichern");
  if (!kostenSauve) throw new Error("bouton 'Speichern' des Kfz-Kosten introuvable");
  let k1 = 0; while (ecritures.length === avantKostenSave && k1 < 20) { await warten(300); k1++; }
  if (ecritures.length === avantKostenSave) throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern' Kfz-Kosten");
  await warten(500);

  rapport.ligneKostenApresSave = await page.evaluate((bezeichnung) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const l = lignes.find((r) => r.innerText.includes(bezeichnung));
    return l ? l.innerText.replace(/\s+/g, " ").trim() : null;
  }, KOSTEN_BEZEICHNUNG);
  await page.screenshot({ path: join(repo, "r12-a2-C2-kosten.jpeg"), type: "jpeg", quality: 85 });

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
  const ereignisOk = !!rapport.ligneEreignisApresSave && rapport.ligneEreignisApresSave.titre.includes("Unfall");
  const kostenOk = !!rapport.ligneKostenApresSave && rapport.ligneKostenApresSave.includes(KOSTEN_BEZEICHNUNG);
  const tuevIsoleOk = rapport.tuevChipAvant && rapport.tuevChipApres && rapport.tuevChipAvant === rapport.tuevChipApres;
  const rueckgabeOk = rapport.toastRueckgabe && /zurückgegeben/i.test(rapport.toastRueckgabe)
    && rapport.zuordnungFinale && rapport.zuordnungFinale.chips.some((c) => /niemand zugeordnet/i.test(c));

  rapport.verdict = (zuordnungOk && uebernahmeOk && ereignisOk && kostenOk && tuevIsoleOk && rueckgabeOk)
    ? "VERT — A2 : P-R12-PROTOKOLL suivi de bout en bout SUR LE MÊME véhicule — Zuordnung SOFORT (P-R01-VOLLZEIT), Übernahme signée (km " + KM_UEBERNAHME + "), Ereignis (Unfall) et Kfz-Kosten (Reparatur) posés frais et relus, chip TÜV IDENTIQUE avant/après (isolation des dates confirmée, n329-n331 tiennent aussi sous charge de champs neuve), Rückgabe rendant le véhicule libre (sol rendu). P-R12-FLOTTE (TÜV abgelaufen, l.237/l.238) n'a pas été touché : n°289 refuse toute Zuordnung sur un véhicule au TÜV expiré, et réutiliser P-R12-FLOTTE aurait exigé de violer cette règle — constat, pas défaut."
    : "ROUGE — voir zuordnungOk/uebernahmeOk/ereignisOk/kostenOk/tuevIsoleOk/rueckgabeOk dans le detail du rapport";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // ---------- LE SOL SE REND ICI, TOUJOURS (03.09.2026, oeil-78) ----------
  // Chemin heureux : la Rückgabe a deja libere le vehicule, `dejaLibre`
  // le dit et rien n'est ecrit. Chemin casse : on referme la modale, on
  // revient sur « Auto ↔ Mitarbeiter » et on remet le select a « niemand ».
  if (assigne && page) {
    try {
      try { await page.evaluate(() => { document.querySelector(".modal .m-x")?.click(); }); }
      catch (eM) { rapport.corpsIllisibles.push({ etape: "fermeture modale (finally)", motif: String((eM && eM.message) || eM).slice(0, 200) }); }
      await warten(300);
      await klickText(page, "Auto ↔ Mitarbeiter");
      await wartenAuf(page, () => document.querySelectorAll(".kf-item").length > 0, 20, 400);
      const rendu = await page.evaluate((kz) => {
        const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
        if (!carte) return { ok: false, motif: "carte introuvable" };
        const sel = [...carte.querySelectorAll(".kf-lt-form select.inp")].find((s) => !s.closest(".fp-periode-form"));
        if (!sel) return { ok: false, motif: "select 'Aktueller Fahrer (sofort)' introuvable" };
        if (sel.value === "") return { ok: true, dejaLibre: true };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, "");
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, dejaLibre: false };
      }, KENNZEICHEN);
      // wartenAuf (gemeinsam) ne passe aucun argument a la page : ici le
      // Kennzeichen doit voyager, donc boucle BORNEE explicite (20 x 500 ms).
      let libre = false;
      for (let i = 0; i < 20 && !libre; i++) {
        libre = await page.evaluate((kz) => {
          const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
          const sel = carte && [...carte.querySelectorAll(".kf-lt-form select.inp")].find((s) => !s.closest(".fp-periode-form"));
          return !!sel && sel.value === "";
        }, KENNZEICHEN);
        if (!libre) await warten(500);
      }
      rapport.solRenduDansFinally = { ...rendu, libre };
      if (!libre) rapport.solSale = KENNZEICHEN + " est reste assigne — A NETTOYER A LA MAIN avant de rejouer.";
    } catch (e2) {
      rapport.solRenduDansFinally = { ok: false, motif: String((e2 && e2.message) || e2) };
      rapport.solSale = KENNZEICHEN + " : la restauration elle-meme a echoue — A NETTOYER A LA MAIN.";
    }
  }
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A2-SUIVI-VEHICULE-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
