// ============================================================
//  V10 · R07 — A11 (L'ARGENT) : les couts des Schulungen avec statut
//  paye (Wortlaut 72 point 3) et l'inventaire PSA (Wortlaut 27) : chaque
//  cout a sa ligne, jouee a l'ecran en production.
//
//  Le geste : (1) une Schulung jetable avec Kosten + statut offen->bezahlt,
//  verifiee sur l'ecran ET dans le storage, la somme "Kosten gesamt" qui
//  suit ; (2) un article PSA jetable, une Bestellung livree — le stock
//  monte ET une Kostenposition "psa_kleidung" nait avec sa propre ligne
//  dans l'onglet KOSTEN, comptee dans le Gesamt. Nettoyage complet a la
//  fin (contre-epreuve).
//
//  CONTOURNEMENT ASSUME (K-0130/K-0143, re-confirme le 28.08 : couloir
//  profil-R07 fraichement derive, ecran de connexion) : connexion DIRECTE
//  par compte de role "master" (coffre DPAPI), contexte EPHEMERE — meme
//  geste que r07-a6-repetition-probe.mjs et r07-a9-ecran-matrice-probe.mjs
//  (K-0142, K-0151). Contexte ephemere = AUCUN profil sur disque : rien a
//  donner en chemin, donc rien a donner en RELATIF (K-0997 ne mord pas
//  ici ; une sonde qui derive un couloir le donnerait absolu sous
//  ~/JosanV10/couloirs).
//
//  ADAPTATION 03.09.2026 (tick oeil-27, apres la nuit des 32 mesureurs +
//  45 reparateurs : 245 defauts, 73 graves, registre K-1452..K-1524,
//  regles closes par K-1542). QUATRE DEFAUTS DE L'INSTRUMENT corriges ici,
//  aucun de l'application :
//   · « bestand === 15 » et « bestand_avant: 5 » etaient ecrits a la main
//     (5 semes + 10 commandes). Ils se DERIVENT du semis reel : la sonde
//     ne peut plus etre verte pour un mauvais motif, ni rouge parce qu'un
//     semis a change.
//   · la ligne KOSTEN etait cherchee sur « 88,20 » et sur le nom
//     "R07-A11-KETTE-ARTIKEL" recopie DANS l'evaluate — deux copies muettes
//     des constantes du haut. Elles sont passees en argument, et le montant
//     est formate a l'allemande depuis BESTELLUNG_BETRAG.
//   · cet evaluate recevait un parametre `quelleId` que personne ne lui
//     passait : un argument mort qui faisait croire a un filtre.
//   · le nettoyage vivait DANS le try : toute erreur apres la creation
//     laissait la Schulung, l'artikel PSA, sa Bestellung et sa
//     Kostenposition en PRODUCTION — et la course suivante mourait sur
//     « existe deja — sonde non jetable ». Le sol se rend maintenant dans
//     un `finally`, idempotent, et le rapport DIT ce qui a ete rendu.
//
//  Usage : node scripts/v10/oeil/r07-a11-argent-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";
import { klick, stabil, text, bild, fehler } from "../fahrer.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const SCHULUNG_THEMA = "P-R07-A11-KETTE-SCHULUNG";
const SCHULUNG_MA = "P-R01-VOLLZEIT";
const ARTIKEL_NOM = "P-R07-A11-KETTE-ARTIKEL";
const SCHULUNG_KOSTEN = 123.45;
const BESTELLUNG_BETRAG = 88.20;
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

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function lireVerwaltung(page) {
  return page.evaluate(async () => {
    const rep = await window.storage.get("state:verwaltung", true);
    return rep && rep.value ? JSON.parse(rep.value) : {};
  });
}

function confirmerModal(page, motTexte) {
  return page.evaluate((mot) => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return false;
    const btn = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes(mot));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  }, motTexte);
}

function trouverLigne(page, texteCol1) {
  return page.evaluate((t) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(t));
    return tr ? tr.innerText.replace(/\n/g, " · ") : null;
  }, texteCol1);
}

function kostenGesamtSchulung(page) {
  return page.evaluate(() => {
    const pill = [...document.querySelectorAll(".conf-pill")].find((p) => (p.innerText || "").includes("Kosten gesamt"));
    return pill ? pill.innerText : null;
  });
}

function setInputValue(page, selector, valeur) {
  return page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
    return true;
  }, selector, valeur);
}

/** Le montant tel que l'ecran allemand l'ecrit (1234.5 -> « 1.234,50 »).
 *  03.09.2026 (oeil-27) : la sonde cherchait « 88,20 » en dur — une copie
 *  muette de BESTELLUNG_BETRAG, fausse au premier changement de montant. */
function montantDe(v) {
  return v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

let nav, page;
// 03.09.2026 (oeil-27) : hisses au module pour que le `finally` puisse
// rendre le sol meme quand le try meurt au milieu d'une ecriture.
let artikelCree = null, bestCree = null, schulungCreee = false, rendu = false;
const rapport = { am: new Date().toISOString(), etapes: [] };
function bildSur(nom) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

/** LE SOL RENDU — 03.09.2026 (oeil-27). Supprime la Bestellung (qui fait
 *  tomber sa Kostenposition en cascade, verwaltung/repository.js), puis
 *  l'artikel PSA, puis la Schulung. Idempotent : ce qui n'existe plus rend
 *  simplement `false`. Ne jette jamais — il RAPPORTE. */
async function nettoyer(pourquoi) {
  const trace = { pourquoi };
  try {
    trace.nav_psa = await klick("PSA & Kleidung", { p: page });
    await stabil(page, { minMs: 300 });
    // La ligne de l'ARTIKEL porte le meme nom : le statut discrimine la
    // commande, sinon le 🗑 tombe sur l'artikel et laisse la Bestellung.
    trace.bestellung_cliquee = await page.evaluate((artNom) => {
      const tr = [...document.querySelectorAll("table.tbl tbody tr")]
        .find((r) => (r.innerText || "").includes(artNom)
          && ((r.innerText || "").includes("geliefert") || (r.innerText || "").includes("offen")));
      const btn = tr && [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM);
    if (trace.bestellung_cliquee) {
      await stabil(page, { minMs: 300 });
      trace.bestellung_confirmee = await confirmerModal(page, "löschen");
      await stabil(page, { minMs: 400 });
    }
    trace.artikel_clique = await page.evaluate((nom) => {
      const tr = [...document.querySelectorAll("table.tbl tbody tr")]
        .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
      const btn = tr && [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM);
    if (trace.artikel_clique) {
      await stabil(page, { minMs: 300 });
      trace.artikel_confirme = await confirmerModal(page, "löschen");
      await stabil(page, { minMs: 400 });
    }
    if (schulungCreee) {
      trace.nav_schulungen = await klick("Schulungen", { p: page });
      await stabil(page, { minMs: 300 });
      trace.schulung_cliquee = await page.evaluate((thema) => {
        const tr = [...document.querySelectorAll("table.tbl tbody tr")]
          .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(thema));
        const btn = tr && [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
        if (!btn) return false;
        btn.click();
        return true;
      }, SCHULUNG_THEMA);
      if (trace.schulung_cliquee) {
        await stabil(page, { minMs: 300 });
        trace.schulung_confirmee = await confirmerModal(page, "löschen") || await confirmerModal(page, "OK");
        await stabil(page, { minMs: 400 });
      }
    }
    const vwFinal = await lireVerwaltung(page);
    trace.contre_epreuve = {
      artikel_absent: !(vwFinal.psaArtikel || []).some((a) => a.name === ARTIKEL_NOM),
      bestellung_absente: !bestCree || !(vwFinal.psaBestellungen || []).some((b) => b.id === bestCree.id),
      kosten_psa_absente: !bestCree || !(vwFinal.kostenPositionen || []).some((k) => k.quelleId === bestCree.id),
      schulung_absente: !(vwFinal.schulungen || []).some((s) => s.thema === SCHULUNG_THEMA),
    };
    trace.ok = Object.values(trace.contre_epreuve).every(Boolean);
  } catch (e) {
    // Jamais avale : de la production sale se LIT dans le rapport.
    trace.erreur = String((e && e.message) || e);
    trace.ok = false;
  }
  return trace;
}

try {
  const pw = geheimnis();
  const master = ROLLEN.find((r) => r.drole === "master");
  if (!master) throw new Error("compte de role 'master' introuvable");
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
  });
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => fehler.push("PAGEERROR " + String(e).slice(0, 300)));
  await anmelden(page, master.mail, pw);

  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  // ============================================================
  //  VOLET 1 — SCHULUNG : KOSTEN + STATUT PAYE (Wortlaut 72.3)
  // ============================================================
  const okNavSch = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Schulungen", { p: page });
  if (!okNavSch) throw new Error("navigation 'Schulungen' a echoue");
  await stabil(page, { minMs: 400 });

  const avantVw = await lireVerwaltung(page);
  if ((avantVw.schulungen || []).some((s) => s.thema === SCHULUNG_THEMA)) throw new Error(SCHULUNG_THEMA + " existe deja — sonde non jetable");
  const gesamtAvant = await kostenGesamtSchulung(page);
  rapport.schulung_avant = { gesamt_ecran: gesamtAvant, nb_schulungen: (avantVw.schulungen || []).length };

  const okOuvrir = await klick("＋ Schulung", { genau: true, p: page });
  if (!okOuvrir) throw new Error("clic '+ Schulung' a echoue");
  await stabil(page, { minMs: 300 });

  const von = isoDansNJours(180);
  const themaOk = await page.evaluate((thema) => {
    const inputs = [...document.querySelectorAll(".kf-item.blau input.inp")];
    const inp = inputs[0];
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, thema);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, SCHULUNG_THEMA);
  if (!themaOk) throw new Error("saisie du Thema a echoue");

  const maOk = await page.evaluate((nom) => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")].find((s) => [...s.options].some((o) => o.textContent.trim() === nom));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim() === nom);
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, SCHULUNG_MA);
  if (!maOk) throw new Error("selection du Mitarbeiter (" + SCHULUNG_MA + ") a echoue");

  const datesOk = await page.evaluate((v) => {
    const dates = [...document.querySelectorAll('.kf-item.blau input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], v); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], v); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, von);
  if (!datesOk) throw new Error("saisie von/bis a echoue");

  const kostenOk = await page.evaluate((montant) => {
    const inp = [...document.querySelectorAll('.kf-item.blau input[type="number"]')][0];
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, String(montant));
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, SCHULUNG_KOSTEN);
  if (!kostenOk) throw new Error("saisie des Kosten a echoue");

  const bezahltAvantSaisie = await page.evaluate(() => {
    const sels = [...document.querySelectorAll(".kf-item.blau select")];
    const sel = sels.find((s) => [...s.options].some((o) => o.value === "offen"));
    return sel ? sel.value : null;
  });

  await bildSur("r07-a11-01-schulung-formulaire.jpeg");
  const saveOk = await klick("Speichern", { genau: true, p: page });
  if (!saveOk) throw new Error("clic 'Speichern' (Schulung) a echoue");
  await stabil(page, { minMs: 400 });

  const apresCreationVw = await lireVerwaltung(page);
  const creee = (apresCreationVw.schulungen || []).find((s) => s.thema === SCHULUNG_THEMA);
  schulungCreee = !!creee; // le sol devient du a partir d'ici
  const ligneEcran = await trouverLigne(page, "🎓 " + SCHULUNG_THEMA);
  const gesamtApresCreation = await kostenGesamtSchulung(page);
  await bildSur("r07-a11-02-schulung-creee.jpeg");
  rapport.schulung_creation = {
    bezahlt_defaut_formulaire: bezahltAvantSaisie,
    storage: creee ? { kosten: creee.kosten, bezahlt: creee.bezahlt, von: creee.von, bis: creee.bis, maId: creee.mitarbeiterId } : null,
    ligne_ecran: ligneEcran,
    gesamt_ecran: gesamtApresCreation,
  };
  rapport.etapes.push({
    pas: "schulung_creee_kosten_offen",
    ok: !!creee && Math.abs((+creee.kosten || 0) - SCHULUNG_KOSTEN) < 0.001 && creee.bezahlt === "offen"
      && !!ligneEcran && ligneEcran.includes(SCHULUNG_KOSTEN.toFixed(2).replace(".", ",")) && ligneEcran.includes("bezahlt?"),
  });

  const clicPayeOk = await klick("offen — bezahlt?", { p: page });
  if (!clicPayeOk) throw new Error("clic 'offen — bezahlt?' introuvable");
  await stabil(page, { minMs: 400 });
  const apresPayeVw = await lireVerwaltung(page);
  const payee = (apresPayeVw.schulungen || []).find((s) => s.thema === SCHULUNG_THEMA);
  const ligneApresPaye = await trouverLigne(page, "🎓 " + SCHULUNG_THEMA);
  await bildSur("r07-a11-03-schulung-payee.jpeg");
  rapport.schulung_bascule_payee = {
    storage_bezahlt: payee ? payee.bezahlt : null,
    ligne_ecran: ligneApresPaye,
  };
  rapport.etapes.push({
    pas: "schulung_bascule_offen_vers_bezahlt",
    ok: payee && payee.bezahlt === "bezahlt" && !!ligneApresPaye && ligneApresPaye.includes("✓") && ligneApresPaye.includes("bezahlt") && !ligneApresPaye.includes("bezahlt?"),
  });

  // Nettoyage Schulung — cycle complet cree -> paye -> supprime (loi anti-simplification).
  const clicSuppSchulungOk = await page.evaluate((thema) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(thema));
    if (!tr) return false;
    const btn = [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, SCHULUNG_THEMA);
  if (!clicSuppSchulungOk) throw new Error("bouton loeschen (Schulung) introuvable");
  await stabil(page, { minMs: 300 });
  const confSuppSchulung = await confirmerModal(page, "löschen") || await confirmerModal(page, "OK");
  if (!confSuppSchulung) throw new Error("confirmation de suppression (Schulung) impossible");
  await stabil(page, { minMs: 400 });

  const apresSuppressionVw = await lireVerwaltung(page);
  // Le sol n'est rendu que si le storage le DIT — jamais parce qu'on a cliqué.
  schulungCreee = (apresSuppressionVw.schulungen || []).some((s) => s.thema === SCHULUNG_THEMA);
  const gesamtApresSuppression = await kostenGesamtSchulung(page);
  await bildSur("r07-a11-04-schulung-supprimee.jpeg");
  rapport.schulung_nettoyage = {
    encore_presente: (apresSuppressionVw.schulungen || []).some((s) => s.thema === SCHULUNG_THEMA),
    gesamt_ecran_avant: gesamtAvant, gesamt_ecran_apres: gesamtApresSuppression,
  };
  rapport.etapes.push({ pas: "schulung_contre_epreuve", ok: !rapport.schulung_nettoyage.encore_presente && gesamtApresSuppression === gesamtAvant });

  // ============================================================
  //  VOLET 2 — PSA & KLEIDUNG : INVENTAIRE DES COUTS (Wortlaut 27)
  // ============================================================
  // Le groupe "PERSONAL & KOSTEN" reste deploye depuis la navigation
  // precedente (accordion) — un second clic sur l'en-tete le REFERMERAIT ;
  // on clique directement le sous-item, comme le ferait un utilisateur.
  const okNavPsa = await klick("PSA & Kleidung", { p: page });
  if (!okNavPsa) throw new Error("navigation 'PSA & Kleidung' a echoue");
  await stabil(page, { minMs: 400 });

  const avantVwPsa = await lireVerwaltung(page);
  if ((avantVwPsa.psaArtikel || []).some((a) => a.name === ARTIKEL_NOM)) throw new Error(ARTIKEL_NOM + " existe deja — sonde non jetable");
  rapport.psa_avant = { nb_artikel: (avantVwPsa.psaArtikel || []).length, nb_kosten: (avantVwPsa.kostenPositionen || []).length };

  const okOuvrirArt = await klick("＋ PSA-Artikel", { genau: true, p: page });
  if (!okOuvrirArt) throw new Error("clic '+ PSA-Artikel' a echoue");
  await stabil(page, { minMs: 300 });
  await page.evaluate((nom) => {
    const inp = [...document.querySelectorAll(".kf-item.blau input.inp")][0];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, ARTIKEL_NOM);
  await page.evaluate(() => {
    const inputs = [...document.querySelectorAll('.kf-item.blau input[type="number"]')];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inputs[0], "5"); inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(inputs[1], "2"); inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
  });
  await bildSur("r07-a11-05-psa-artikel-formulaire.jpeg");
  const saveArtOk = await klick("Speichern", { genau: true, p: page });
  if (!saveArtOk) throw new Error("clic 'Speichern' (PSA-Artikel) a echoue");
  await stabil(page, { minMs: 400 });

  const vwApresArtikel = await lireVerwaltung(page);
  artikelCree = (vwApresArtikel.psaArtikel || []).find((a) => a.name === ARTIKEL_NOM);
  const ligneArtikel = await trouverLigne(page, "🦺 " + ARTIKEL_NOM);
  await bildSur("r07-a11-06-psa-artikel-cree.jpeg");
  rapport.psa_artikel_cree = { storage: artikelCree ? { bestand: artikelCree.bestand, mindest: artikelCree.mindest } : null, ligne_ecran: ligneArtikel };
  rapport.etapes.push({ pas: "psa_artikel_cree", ok: !!artikelCree && +artikelCree.bestand === 5 && +artikelCree.mindest === 2 && !!ligneArtikel });

  const okOuvrirBest = await klick("＋ Bestellung", { genau: true, p: page });
  if (!okOuvrirBest) throw new Error("clic '+ Bestellung' a echoue");
  await stabil(page, { minMs: 300 });
  const artikelSelOk = await page.evaluate((nom) => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")][0];
    const opt = [...sel.options].find((o) => o.textContent.trim() === nom);
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, ARTIKEL_NOM);
  if (!artikelSelOk) throw new Error("selection de l'artikel dans la Bestellung a echoue");
  await page.evaluate((menge, lieferant, betrag) => {
    const inputs = [...document.querySelectorAll(".kf-item.blau input.inp")];
    const setterI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setterI.call(inputs[0], String(menge)); inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    setterI.call(inputs[1], lieferant); inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
    const nb = [...document.querySelectorAll('.kf-item.blau input[type="number"]')];
    setterI.call(nb[1], String(betrag)); nb[1].dispatchEvent(new Event("input", { bubbles: true }));
  }, 10, "R07-A11-Testlieferant", BESTELLUNG_BETRAG);
  await bildSur("r07-a11-07-bestellung-formulaire.jpeg");
  const saveBestOk = await klick("Speichern", { genau: true, p: page });
  if (!saveBestOk) throw new Error("clic 'Speichern' (Bestellung) a echoue");
  await stabil(page, { minMs: 400 });

  const vwApresBest = await lireVerwaltung(page);
  bestCree = (vwApresBest.psaBestellungen || []).find((b) => b.artikelId === artikelCree.id);
  rapport.psa_bestellung_creee = bestCree ? { menge: bestCree.menge, betrag: bestCree.betrag, status: bestCree.status } : null;
  rapport.etapes.push({ pas: "psa_bestellung_creee_offen", ok: !!bestCree && +bestCree.menge === 10 && Math.abs(+bestCree.betrag - BESTELLUNG_BETRAG) < 0.001 && bestCree.status === "offen" });
  if (!bestCree) throw new Error("la Bestellung jetable n'est pas apparue au storage — la suite mesurerait le neant");

  // 03.09.2026 (oeil-27) : le seuil se DERIVE du semis reel, il ne s'ecrit
  // plus (« 15 » etait 5+10 fige a la main).
  const BESTAND_AVANT = +artikelCree.bestand || 0;
  const BESTAND_ATTENDU = BESTAND_AVANT + (+bestCree.menge || 0);

  const clicLivrerOk = await klick("geliefert", { p: page });
  if (!clicLivrerOk) throw new Error("clic '📦 geliefert' introuvable");
  await stabil(page, { minMs: 300 });
  const confLivrer = await confirmerModal(page, "Buchen");
  if (!confLivrer) throw new Error("confirmation de livraison ('Buchen') impossible");
  await stabil(page, { minMs: 500 });

  const vwApresLivraison = await lireVerwaltung(page);
  const artikelApresLivraison = (vwApresLivraison.psaArtikel || []).find((a) => a.id === artikelCree.id);
  const bestApresLivraison = (vwApresLivraison.psaBestellungen || []).find((b) => b.id === bestCree.id);
  const kostenLiee = (vwApresLivraison.kostenPositionen || []).find((k) => k.quelleId === bestCree.id);
  const ligneArtikelApres = await trouverLigne(page, "🦺 " + ARTIKEL_NOM);
  await bildSur("r07-a11-08-bestellung-livree.jpeg");
  rapport.psa_livraison = {
    bestand_avant: BESTAND_AVANT, bestand_attendu: BESTAND_ATTENDU,
    bestand_apres_storage: artikelApresLivraison ? +artikelApresLivraison.bestand : null,
    bestellung_status: bestApresLivraison ? bestApresLivraison.status : null,
    kosten_liee: kostenLiee ? { kategorie: kostenLiee.kategorie, betrag: kostenLiee.betrag, bezeichnung: kostenLiee.bezeichnung } : null,
    ligne_ecran_artikel: ligneArtikelApres,
  };
  rapport.etapes.push({
    pas: "psa_livraison_stock_et_cout",
    ok: !!artikelApresLivraison && +artikelApresLivraison.bestand === BESTAND_ATTENDU
      && bestApresLivraison && bestApresLivraison.status === "geliefert"
      && !!kostenLiee && kostenLiee.kategorie === "psa_kleidung" && Math.abs(+kostenLiee.betrag - BESTELLUNG_BETRAG) < 0.001
      && !!ligneArtikelApres && ligneArtikelApres.includes(String(BESTAND_ATTENDU)),
  });

  // -------- Vérification côté onglet KOSTEN : la ligne psa_kleidung existe --------
  const okNavKosten = await klick("Kosten", { p: page, genau: true });
  if (!okNavKosten) throw new Error("navigation 'Kosten' a echoue");
  await stabil(page, { minMs: 400 });
  // 03.09.2026 (oeil-27) : le nom de l'artikel etait RECOPIE dans
  // l'evaluate (et un parametre `quelleId` mort y trainait). Il est passe
  // en argument depuis la constante du haut — une seule verite.
  const ligneKostenEcran = await page.evaluate((artNom) => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr")];
    return rows.map((r) => r.innerText.replace(/\n/g, " · ")).find((t) => t.includes("PSA-Bestellung") && t.includes(artNom));
  }, ARTIKEL_NOM);
  await bildSur("r07-a11-09-onglet-kosten.jpeg");
  const montantAttendu = montantDe(BESTELLUNG_BETRAG);
  rapport.kosten_onglet_ligne = ligneKostenEcran || null;
  rapport.kosten_montant_attendu = montantAttendu;
  rapport.etapes.push({ pas: "kosten_onglet_montre_la_ligne_psa", ok: !!ligneKostenEcran && ligneKostenEcran.includes(montantAttendu) });

  // -------- NETTOYAGE : la Bestellung d'abord (cascade sa Kostenposition,
  // verwaltung/repository.js), puis l'article. Chemin normal ; le `finally`
  // le rejoue si la course meurt avant d'y arriver. --------
  rapport.nettoyage = await nettoyer("chemin_normal");
  await bildSur("r07-a11-10-nettoyage-psa.jpeg");
  rendu = rapport.nettoyage.ok;
  rapport.contre_epreuve_finale = rapport.nettoyage.contre_epreuve || null;
  rapport.etapes.push({ pas: "contre_epreuve_finale_rien_ne_reste", ok: !!rapport.nettoyage.ok });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  // 03.09.2026 (oeil-27) : LE SOL SE REND ICI, quoi qu'il soit arrive au
  // milieu. Sans ce bloc, une Schulung payee, un artikel PSA, sa Bestellung
  // et sa Kostenposition survivaient a toute erreur en PRODUCTION, et la
  // course suivante mourait sur « existe deja — sonde non jetable ».
  if (!rendu && page && (artikelCree || schulungCreee)) {
    rapport.nettoyage_de_secours = await nettoyer("apres_erreur");
  }
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A11-ARGENT.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  // Le catch ne « rate » plus en silence : un Chrome qui survit affame les
  // autres mesureurs, la raison doit se LIRE.
  if (nav) { try { await nav.close(); } catch (e) { rapport.fermeture_echec = String((e && e.message) || e); } }
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
}
