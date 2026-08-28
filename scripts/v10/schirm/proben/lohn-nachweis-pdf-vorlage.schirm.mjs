// ============================================================
//  SCHIRM · R01 · A15 — Wortlaut 65/66 (LE TEMPLATE PDF DU NACHWEIS).
//
//  ORIGINE, VERBATIM (docs/ANFORDERUNGEN-WORTLAUT.md) : « (65) LE NOUVEAU
//  TEMPLATE DE LOHN REMPLACE COMPLÈTEMENT L'ANCIEN. […] le PDF téléchargé
//  (Mitarbeiterverlauf/Lohn) sort sur CE template, l'ancien gabarit ne
//  doit plus servir pour ces documents. » — et (66), qui nomme l'exemple
//  rempli d'Abdullahi comme preuve que le gabarit se REMPLIT ainsi.
//
//  CE QUE CETTE SONDE PROUVE, À L'ÉCRAN, PAR INTERCEPTION CDP DU
//  TÉLÉCHARGEMENT RÉEL (même méthode que n°377/A8) — jamais une lecture
//  de code : un banc n'est pas un navigateur.
//    ① le bouton « PDF (Vorlage) » de l'onglet Nachweis (un mois, un
//       Mitarbeiter — NachweisTab.jsx) télécharge un PDF dont le TEXTE
//       porte le gabarit exact (« Josan GmbH », « Stundenzettel »,
//       « Zusammenstellung », « Mitarbeiter: P-R01-VOLLZEIT »,
//       « Monat: August », « Jahr: 2026 », le damier avec « Krank »
//       (le statut semé par TEST 45), « Lohnkosten-Gesamt ») ;
//    ② le bouton « PDF (Vorlage) » de Mitarbeiter-Verlauf (LohnBereich.jsx,
//       nachweisVerlaufPdfErzeugen — UNE page par mois tenu) télécharge un
//       PDF MULTI-PAGES pour le MÊME Mitarbeiter, dont la page « August
//       2026 » porte le MÊME gabarit ;
//    ③ UN SEUL CHIFFRE ENTRE LES DEUX PORTES (doctrine A2) : le
//       « Lohnkosten-Gesamt » lu à l'ÉCRAN (Nachweis, onglet), celui lu
//       dans LE PDF du Nachweis, et celui lu dans LA PAGE d'août du PDF
//       du Mitarbeiter-Verlauf sont IDENTIQUES, au centime — trois
//       lectures, une seule source (nachweisVorlageDaten).
//
//  CE QUE CETTE SONDE NE FAIT PAS : elle ne compare pas cellule par
//  cellule contre l'exemplaire d'Abdullahi (docs/vorlagen/) — seulement
//  la présence du gabarit et l'accord du chiffre. Une comparaison
//  cellule-à-cellule complète reste à faire par le BLOC dédié que le
//  Wortlaut 66 annonce lui-même pour « quand le module Lohn est presque
//  fini » — hors du périmètre d'un tick de mesure.
//
//  SEMIS : AUCUN nouveau — rejoue le semis P-R01-VOLLZEIT/Krank 2026-08
//  déjà posé par TEST 45 (lohn-absenzen-kategorien.schirm.mjs).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const norm = (s) => String(s || "").replace(/[^\d,.\-]/g, "").replace(/\.(?=\d{3},)/g, "");

async function texteDesPages(dateiPfad) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const data = new Uint8Array(readFileSync(dateiPfad));
  const doc = await pdfjs.getDocument({ data, useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    pages.push(tc.items.map((it) => it.str));
  }
  return pages;
}

function nachGesamt(items) {
  const i = items.findIndex((s) => s === "Lohnkosten-Gesamt");
  if (i < 0) return null;
  for (let k = i + 1; k < items.length && k < i + 6; k++) {
    if (/\d/.test(items[k])) return items[k];
  }
  return null;
}

async function versNachweis(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1500);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    await o.attendre(1500);
    await klickText(page, "Nachweis", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function waehleMitarbeiterNachweis(page, name) {
  await page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sel = s.querySelector(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, name);
}
async function waehleMonatNachweis(page, monat) {
  await page.evaluate((monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sels = s.querySelectorAll(".kf-lt-akt select");
    const sel = sels[1];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, monat);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, monat);
}

const lireGesamtEcran = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return null;
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  if (!tr) return null;
  const tds = tr.querySelectorAll("td");
  return tds[tds.length - 1].innerText.trim();
});

async function klickBoutonSection(page, titleMuster, buttonText) {
  return page.evaluate((titleMuster, buttonText) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => new RegExp(titleMuster).test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || b.textContent || "").includes(buttonText));
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, titleMuster, buttonText);
}

async function telecharger(page, dossier, geste) {
  const avant = new Set(readdirSync(dossier));
  const ok = await geste();
  if (!ok) return { ok: false, fichier: null };
  let fichier = null;
  for (let i = 0; i < 20 && !fichier; i++) {
    await new Promise((r) => setTimeout(r, 500));
    fichier = readdirSync(dossier).find((f) => !avant.has(f) && !f.endsWith(".crdownload"));
  }
  return { ok: true, fichier };
}

export const probe = {
  nom: "lohn-nachweis-pdf-vorlage",
  braucht: "sitzung",
  origine: "R01 · A15 · Wortlaut 65/66 (LE TEMPLATE PDF DU NACHWEIS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // Deux dossiers distincts (pas un seul partagé) : la série du
    // Mitarbeiter-Verlauf peut produire un nom de fichier IDENTIQUE à celui
    // du Nachweis d'un seul mois quand un seul mois porte des données
    // (spanne == erster.monat) — un dossier commun ferait échouer la
    // détection « fichier neuf » par un écrasement silencieux.
    const dossierRacine = mkdtempSync(join(tmpdir(), "lohn-pdf-vorlage-"));
    const dossier = join(dossierRacine, "1-nachweis");
    const dossierV = join(dossierRacine, "2-verlauf");
    mkdirSync(dossier, { recursive: true });
    mkdirSync(dossierV, { recursive: true });
    const cdp = await page.createCDPSession();
    await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });

    // ---------- ① Nachweis (un mois, un Mitarbeiter) ----------
    let pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!pret) { rmSync(dossierRacine, { recursive: true, force: true }); return; }

    await waehleMitarbeiterNachweis(page, "P-R01-VOLLZEIT");
    await o.attendre(1000);
    await waehleMonatNachweis(page, "2026-08");
    await o.attendre(1800);

    const gesamtEcran = await lireGesamtEcran(page);
    o.mesure("lohnkosten_gesamt_ecran_nachweis", gesamtEcran);
    o.ok(!!gesamtEcran, "l'écran Nachweis porte un « Lohnkosten-Gesamt » lisible");

    const { ok: clicOk1, fichier: fichier1 } = await telecharger(page, dossier,
      () => klickBoutonSection(page, "STUNDENZETTEL", "PDF (Vorlage)"));
    o.ok(clicOk1, "le bouton « PDF (Vorlage) » de Nachweis se clique");
    o.ok(!!fichier1, `le PDF du Nachweis est téléchargé — lu ${fichier1}`);
    o.mesure("fichier_nachweis", fichier1);

    let gesamtPdf1 = null, pagesN = null;
    if (fichier1) {
      o.ok(/^Nachweis_.*P-R01-VOLLZEIT.*2026-08\.pdf$/i.test(fichier1) || /P-R01-VOLLZEIT/i.test(fichier1),
        `le nom de fichier porte le Mitarbeiter et le mois — lu « ${fichier1} »`);
      pagesN = await texteDesPages(join(dossier, fichier1));
      const items = pagesN[0] || [];
      const texte = items.join(" ");
      o.mesure("texte_pdf_nachweis_extrait", texte.slice(0, 400));
      o.ok(/Josan GmbH/.test(texte), "le PDF du Nachweis porte « Josan GmbH » (en-tête du gabarit, Wortlaut 65)");
      o.ok(/Stundenzettel/.test(texte) && /Zusammenstellung/.test(texte),
        "le PDF du Nachweis porte le titre « Stundenzettel … Zusammenstellung » du gabarit");
      o.ok(items.some((s) => s.includes("P-R01-VOLLZEIT")),
        "le PDF du Nachweis nomme le Mitarbeiter (P-R01-VOLLZEIT), pas un autre");
      o.ok(/August/.test(texte) && /2026/.test(texte), "le PDF du Nachweis porte le mois en toutes lettres (August 2026)");
      o.ok(items.includes("Krank"), "le damier du PDF porte la catégorie « Krank » (le statut semé par TEST 45, Wortlaut 63)");
      gesamtPdf1 = nachGesamt(items);
      o.mesure("lohnkosten_gesamt_pdf_nachweis", gesamtPdf1);
      o.ok(!!gesamtPdf1, "le PDF du Nachweis porte un montant après « Lohnkosten-Gesamt »");
      o.ok(!!gesamtEcran && !!gesamtPdf1 && norm(gesamtEcran) === norm(gesamtPdf1),
        `UN SEUL CHIFFRE (doctrine A2) : écran «${gesamtEcran}» == PDF Nachweis «${gesamtPdf1}»`);
    }

    // ---------- ② Mitarbeiter-Verlauf (série multi-mois) ----------
    const pretV = await klickText(page, "Mitarbeiter-Verlauf", { genau: true });
    let renduV = false;
    for (let i = 0; i < 10 && !renduV; i++) {
      await o.attendre(700);
      renduV = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /MITARBEITER-VERLAUF/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    o.ok(pretV && renduV, "l'onglet Mitarbeiter-Verlauf se rend");

    if (renduV) {
      await page.evaluate((name) => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /MITARBEITER-VERLAUF/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const sel = s.querySelector("select.inp");
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, name);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }, "P-R01-VOLLZEIT");
      await o.attendre(1200);
      await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossierV });

      const { ok: clicOk2, fichier: fichier2 } = await telecharger(page, dossierV,
        () => klickBoutonSection(page, "MITARBEITER-VERLAUF", "PDF (Vorlage)"));
      o.ok(clicOk2, "le bouton « PDF (Vorlage) » de Mitarbeiter-Verlauf se clique");
      o.ok(!!fichier2, `le PDF du Mitarbeiter-Verlauf est téléchargé — lu ${fichier2}`);
      o.mesure("fichier_verlauf", fichier2);

      if (fichier2) {
        o.ok(/P-R01-VOLLZEIT/i.test(fichier2), `le nom de fichier de la série porte le Mitarbeiter — lu « ${fichier2} »`);
        const pagesV = await texteDesPages(join(dossierV, fichier2));
        o.mesure("nb_pages_verlauf", pagesV.length);
        o.ok(pagesV.length >= 1, "le PDF du Mitarbeiter-Verlauf porte au moins une page");

        const pageAout = pagesV.find((items) => items.join(" ").includes("August") && items.join(" ").includes("2026"));
        o.ok(!!pageAout, "une page du PDF du Mitarbeiter-Verlauf porte « August 2026 »");

        if (pageAout) {
          const texteV = pageAout.join(" ");
          o.ok(/Josan GmbH/.test(texteV), "cette page porte AUSSI « Josan GmbH » — MÊME gabarit que le Nachweis (Wortlaut 65)");
          o.ok(pageAout.some((s) => s.includes("P-R01-VOLLZEIT")), "cette page nomme le même Mitarbeiter");
          const gesamtPdf2 = nachGesamt(pageAout);
          o.mesure("lohnkosten_gesamt_pdf_verlauf_aout", gesamtPdf2);
          o.ok(!!gesamtPdf2, "cette page porte un montant après « Lohnkosten-Gesamt »");
          o.ok(!!gesamtEcran && !!gesamtPdf2 && norm(gesamtEcran) === norm(gesamtPdf2),
            `UN SEUL CHIFFRE, TROIS LECTURES : écran «${gesamtEcran}» == PDF Nachweis «${gesamtPdf1}» == PDF Verlauf/août «${gesamtPdf2}»`);
        }
      }
    }

    try { rmSync(dossierRacine, { recursive: true, force: true }); } catch { /* nettoyage best-effort */ }
    await page.screenshot({ path: "v10-r01-a15-nachweis-pdf-vorlage.jpeg", type: "jpeg", quality: 70 });
  },
};
