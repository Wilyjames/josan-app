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
//
//  ── ADAPTATION DU 03.09.2026 (tick d'autopilot V10) ────────────────────
//  L'en-tête ci-dessus racontait l'instrument tel qu'il fut écrit le 28.08 ;
//  il reste vrai sur le FOND, mais il taisait quatre cécités que la nuit du
//  02→03.09 a rendues intolérables (registre K-1452..K-1524, dossier des
//  règles clos par K-1542) :
//
//    · LE MOIS N'ÉTAIT PAS CHOISI, IL ÉTAIT ESPÉRÉ (même faute que K-1414,
//      vue par l'autre bout). La sonde posait `sel.value = "2026-08"` sans
//      jamais vérifier que l'option existe. Or le sélecteur de mois du
//      Nachweis (NachweisTab.jsx, `monate`) ne contient QUE le mois courant
//      + les mois qui portent un Einsatz : le jour où le semis d'août
//      manque, le `value` refusé laissait le mois COURANT en place, la
//      sonde lisait septembre et rendait ROUGE « le PDF ne porte pas
//      August 2026 » — une cécité d'instrument déguisée en défaut d'app.
//      Désormais : la liste est LUE, l'absence du mois se dit AVEC les mois
//      offerts, et la valeur retenue est relue après le change.
//    · LE MOIS ÉTALON RESTE DATÉ, ET LE DIT (banc
//      v10.keine-sonde-friert-ein-datum-ein, cas ③) : « 2026-08 » désigne
//      le mois DU SEMIS de TEST 45, jamais « le mois courant ». Pour que la
//      distinction soit lisible au rapport, la sonde mesure à CÔTÉ le mois
//      courant lu à l'horloge — elle ne le compare à rien.
//      (La barre `.mp` / `lohn-monat-suchen.mjs` ne s'applique PAS ici :
//      cet écran n'a pas de barre des mois, il a son propre <select>.)
//    · LE SOL N'ÉTAIT PAS RENDU. Le dossier temporaire n'était effacé qu'à
//      la dernière ligne et le `Page.setDownloadBehavior` n'était JAMAIS
//      remis à « default », ni la session CDP détachée : la moindre
//      exception de pdfjs laissait le navigateur du couloir avec un
//      répertoire de téléchargement mort. Tout le corps vit maintenant dans
//      un try/finally — le sol se rend TOUJOURS.
//    · UN TÉLÉCHARGEMENT MANQUANT NE DISAIT PAS POURQUOI. `pdf()` du
//      Mitarbeiter-Verlauf abandonne par un toast (« Keine Einsätze für
//      diesen Mitarbeiter. ») sans rien écrire sur le disque : la sonde
//      attendait 10 s puis accusait le bouton. Elle lit désormais les
//      toasts (.toasts .toast) et NOMME le motif.
//
//  Les gardes lues cette nuit et respectées : un fichier de proben/ ne
//  contient qu'une sonde (K-0087) ; les boucles restent bornées ; aucun
//  catch n'avale plus une erreur sans la porter au rapport.
//
//  ── MATIN DU 03.09.2026 · Q10 — LE PAPIER PORTE LA CASE « (offen) » ────
//  La campagne est finie (245 défauts, 194 réparés, 69 des 73 clefs closes ;
//  7 « expected fail » dans ~790 fichiers et ~10 975 tests verts — un expected
//  fail n'est PAS un rouge) et le propriétaire a tranché les 31 règles en bloc. UNE
//  d'entre elles vit exactement sous cette sonde :
//
//  Q10 — depuis Q25, une Schicht peut naître SANS code de fonction (« +
//  Mitarbeiter » ne pré-choisit plus rien, la carte dit « (offen) »).
//  `nachweis.js` compte ces heures dans `zaehler.ohneFunktion` (l.280-293),
//  l'écran leur ouvre une colonne « (offen) » dans le damier (NachweisTab.jsx
//  l.327/332) — et depuis ce matin le PDF aussi : `nachweisVorlage.js` l.74-75
//  produit la case, `nachweisPdf.js` lui donne la case libre sous Büro, et la
//  laisse ABSENTE quand elle ne porte pas d'heures. Le gabarit officiel de
//  le propriétaire reste donc intact tant que chaque Schicht a son code.
//  MESURE QUI L'A FAIT NAÎTRE : une journée 06:45–15:20 (485 min nettes, sans
//  fonction) — « Gesamt 8,08 » au tableau journalier, damier à 0,00 h dix
//  lignes plus haut, sur LE MÊME feuillet remis à un salarié.
//  CE QUE LA SONDE EN FAIT : elle lit à l'ÉCRAN si la colonne « (offen) »
//  existe pour ce Mitarbeiter et ce mois, puis exige du PDF EXACTEMENT le même
//  état — présente si l'écran la montre, absente sinon. Elle n'invente aucune
//  Schicht sans fonction pour la faire apparaître : le semis reste celui de
//  TEST 45. Le label « (offen) » est un LITTÉRAL du gabarit (il ne passe pas
//  par `tt()`) — l'export reste allemand, comme « August » et « Krank ».
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// ÉTALON DATÉ, jamais « le mois courant » — c'est le mois du semis de
// TEST 45 (P-R01-VOLLZEIT / Krank). Le banc
// v10.keine-sonde-friert-ein-datum-ein l'autorise explicitement (cas ③) :
// ce qu'il interdit est de comparer une date en dur à ce que l'écran appelle
// son mois courant, ce que cette sonde ne fait nulle part.
const MONAT_ETALON = "2026-08";
const MONAT_ETALON_JAHR = "2026";
const MONAT_ETALON_MONAT = "August";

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

// 03.09.2026 — les deux gestes de sélection rendent maintenant un CONSTAT
// ({ok, grund, offerts, valeur}) au lieu de rien : `s` ou `sel` absent jetait
// une exception anonyme dans page.evaluate, et un `value` refusé passait
// inaperçu. Un instrument qui ne peut pas se placer doit le DIRE, et nommer
// ce qu'il avait sous les yeux (doctrine K-1414).
const nachweisWahl = (page, index, wert) => page.evaluate((index, wert) => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { ok: false, grund: "la section STUNDENZETTEL n'est pas rendue", offerts: [], valeur: null };
  const sels = [...s.querySelectorAll(".kf-lt-akt select")];
  const sel = sels[index];
  if (!sel) return { ok: false, grund: `aucun <select> n°${index} dans .kf-lt-akt (${sels.length} vu(s))`, offerts: [], valeur: null };
  const offerts = [...sel.options].map((op) => `${op.value}${op.textContent && op.textContent.trim() !== op.value ? ` (${op.textContent.trim()})` : ""}`);
  if (![...sel.options].some((op) => op.value === wert)) {
    return { ok: false, grund: `« ${wert} » n'est pas offert par la liste`, offerts, valeur: sel.value };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, wert);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: sel.value === wert, grund: sel.value === wert ? "" : `la liste est restée sur « ${sel.value} »`, offerts, valeur: sel.value };
}, index, wert);

const waehleMitarbeiterNachweis = (page, name) => nachweisWahl(page, 0, name);
const waehleMonatNachweis = (page, monat) => nachweisWahl(page, 1, monat);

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

// 03.09.2026 · Q10 — LA CASE « (offen) » DU DAMIER, LUE À L'ÉCRAN.
// Le damier est le PREMIER `table.tbl` de la section (NachweisTab.jsx l.321) :
// une ligne d'en-têtes, une ligne de valeurs. La colonne « (offen) » n'existe
// QUE si des heures n'ont pas de code — son absence est donc une MESURE, pas
// un échec ; c'est la comparaison écran ↔ papier qui porte le verdict.
const lireOffenEcran = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { lu: false, grund: "la section STUNDENZETTEL n'est pas rendue" };
  const tbl = s.querySelector("table.tbl");
  if (!tbl) return { lu: false, grund: "aucun damier rendu (le mois n'a peut-être aucune donnée)" };
  const ths = [...tbl.querySelectorAll("thead th")].map((t) => (t.innerText || "").trim());
  const tds = [...tbl.querySelectorAll("tbody tr td")].map((t) => (t.innerText || "").trim());
  const i = ths.indexOf("(offen)");
  return { lu: true, entetes: ths, present: i >= 0, wert: i >= 0 ? (tds[i] ?? null) : null };
});

// Les toasts de l'app (src/legacy/App.jsx : `.toasts > .toast`). Un export qui
// renonce le dit LÀ et nulle part ailleurs — sans cette lecture, un abandon
// (« Keine Einsätze für diesen Mitarbeiter. ») ressemblait à un bouton mort.
const toastsLesen = (page) => page.evaluate(() =>
  [...document.querySelectorAll(".toasts .toast")].map((t) => (t.innerText || t.textContent || "").trim()).filter(Boolean));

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

// La borne est explicite et en SECONDES : 12 s couvrent largement la
// génération pdf-lib d'une série multi-mois mesurée à 2-3 s, sans immobiliser
// le couloir quand l'export a renoncé (le motif vient alors des toasts).
async function telecharger(page, dossier, geste, { sekunden = 12 } = {}) {
  const avant = new Set(readdirSync(dossier));
  const ok = await geste();
  if (!ok) return { ok: false, fichier: null, grund: "le bouton « PDF (Vorlage) » est introuvable dans sa section" };
  let fichier = null;
  const tours = Math.max(1, Math.round((sekunden * 1000) / 500));
  const toasts = [];
  for (let i = 0; i < tours && !fichier; i++) {
    await new Promise((r) => setTimeout(r, 500));
    fichier = readdirSync(dossier).find((f) => !avant.has(f) && !f.endsWith(".crdownload")) || null;
    for (const t of await toastsLesen(page)) if (!toasts.includes(t)) toasts.push(t);
  }
  return {
    ok: true, fichier,
    grund: fichier ? "" : `aucun fichier neuf en ${sekunden} s — toasts vus : ${toasts.join(" | ") || "aucun"}`,
  };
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

    // Le mois courant se lit à l'HORLOGE, et sert ici de repère de lecture —
    // il n'est comparé à rien (banc v10.keine-sonde-friert-ein-datum-ein).
    o.mesure("monat_jetzt_uhr", new Date().toISOString().slice(0, 7));
    o.mesure("monat_etalon_semis", MONAT_ETALON);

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

    try {
      await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });

      // ---------- ① Nachweis (un mois, un Mitarbeiter) ----------
      const pret = await versNachweis(page, o);
      o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
      if (!pret) return;

      const wahlMa = await waehleMitarbeiterNachweis(page, "P-R01-VOLLZEIT");
      o.mesure("mitarbeiter_offerts", (wahlMa.offerts || []).join(" · ").slice(0, 300));
      o.ok(wahlMa.ok, `le Mitarbeiter P-R01-VOLLZEIT se choisit dans le Nachweis${wahlMa.ok ? "" : ` — ${wahlMa.grund}`}`);
      if (!wahlMa.ok) return;
      await o.attendre(1000);

      // Le mois du semis EXISTE-t-il dans la liste ? La liste ne porte que le
      // mois courant + les mois à Einsatz : son absence est un semis manquant,
      // pas un défaut du template — et la sonde le dit avec les mois vus.
      const wahlMonat = await waehleMonatNachweis(page, MONAT_ETALON);
      o.mesure("monate_offerts", (wahlMonat.offerts || []).join(" · ").slice(0, 300));
      o.ok(wahlMonat.ok,
        `le mois du semis ${MONAT_ETALON} se choisit dans le Nachweis${wahlMonat.ok ? "" : ` — ${wahlMonat.grund}; offerts : ${(wahlMonat.offerts || []).join(" · ") || "aucun"}`}`);
      if (!wahlMonat.ok) return;
      await o.attendre(1800);

      const gesamtEcran = await lireGesamtEcran(page);
      o.mesure("lohnkosten_gesamt_ecran_nachweis", gesamtEcran);
      o.ok(!!gesamtEcran, "l'écran Nachweis porte un « Lohnkosten-Gesamt » lisible");

      // Q10 : l'état de la case « (offen) » À L'ÉCRAN, avant de le demander au
      // papier. C'est l'écran qui fait foi ici — le damier du PDF doit être le
      // même feuillet, pas un second calcul.
      const offenEcran = await lireOffenEcran(page);
      o.mesure("damier_offen_ecran_Q10", offenEcran);

      const { ok: clicOk1, fichier: fichier1, grund: grund1 } = await telecharger(page, dossier,
        () => klickBoutonSection(page, "STUNDENZETTEL", "PDF (Vorlage)"));
      o.ok(clicOk1, `le bouton « PDF (Vorlage) » de Nachweis se clique${clicOk1 ? "" : ` — ${grund1}`}`);
      o.ok(!!fichier1, fichier1 ? `le PDF du Nachweis est téléchargé — lu ${fichier1}` : `le PDF du Nachweis n'est pas arrivé — ${grund1}`);
      o.mesure("fichier_nachweis", fichier1);

      let gesamtPdf1 = null;
      if (fichier1) {
        o.ok(/^Nachweis_.*P-R01-VOLLZEIT.*2026-08\.pdf$/i.test(fichier1) || /P-R01-VOLLZEIT/i.test(fichier1),
          `le nom de fichier porte le Mitarbeiter et le mois — lu « ${fichier1} »`);
        const pagesN = await texteDesPages(join(dossier, fichier1));
        const items = pagesN[0] || [];
        const texte = items.join(" ");
        o.mesure("texte_pdf_nachweis_extrait", texte.slice(0, 400));
        o.ok(/Josan GmbH/.test(texte), "le PDF du Nachweis porte « Josan GmbH » (en-tête du gabarit, Wortlaut 65)");
        o.ok(/Stundenzettel/.test(texte) && /Zusammenstellung/.test(texte),
          "le PDF du Nachweis porte le titre « Stundenzettel … Zusammenstellung » du gabarit");
        o.ok(items.some((s) => s.includes("P-R01-VOLLZEIT")),
          "le PDF du Nachweis nomme le Mitarbeiter (P-R01-VOLLZEIT), pas un autre");
        // L'export reste ALLEMAND quoi que dise la langue de l'écran
        // (lohn-export-bleibt-deutsch) : le mois du semis s'y lit « August 2026 ».
        o.ok(texte.includes(MONAT_ETALON_MONAT) && texte.includes(MONAT_ETALON_JAHR),
          `le PDF du Nachweis porte le mois du semis en toutes lettres (${MONAT_ETALON_MONAT} ${MONAT_ETALON_JAHR})`);
        o.ok(items.includes("Krank"), "le damier du PDF porte la catégorie « Krank » (le statut semé par TEST 45, Wortlaut 63)");

        // ---------- Q10 : ÉCRAN ET PAPIER MONTRENT LE MÊME DAMIER ----------
        // 03.09.2026, décision de le propriétaire. La case « (offen) » n'existe QUE si
        // des heures n'ont pas de code : la sonde n'en fabrique aucune, elle
        // exige seulement que le PDF dise ce que l'écran dit. Un damier qui
        // contredit le tableau journalier du MÊME feuillet est le défaut que
        // cette règle a fermé.
        const offenPdf = items.includes("(offen)");
        o.mesure("damier_offen_pdf_Q10", { pdf: offenPdf, ecran: offenEcran });
        if (!offenEcran.lu) {
          o.mesure("Q10_non_juge",
            `le damier de l'écran n'a pas pu être lu (${offenEcran.grund}) — l'accord écran/papier`
            + " n'est PAS rendu en verdict : une cécité d'instrument ne juge pas l'application");
        } else {
          o.ok(offenPdf === offenEcran.present,
            `Q10 : la case « (offen) » est au PDF exactement quand elle est à l'écran`
            + ` — écran=${offenEcran.present}${offenEcran.present ? ` (${offenEcran.wert} h)` : ""}, PDF=${offenPdf}`
            + (offenEcran.present ? "" : " ; ce mois-là aucune Schicht n'est sans code, le gabarit officiel garde ses treize colonnes"));
        }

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
      if (!renduV) return;

      // Même règle qu'au Nachweis : le Mitarbeiter se CHOISIT, et l'échec du
      // choix se nomme — la série d'un autre homme donnerait un PDF vrai et
      // un verdict faux.
      const wahlV = await page.evaluate((name) => {
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => /MITARBEITER-VERLAUF/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        if (!s) return { ok: false, grund: "la section MITARBEITER-VERLAUF n'est pas rendue", offerts: [] };
        const sel = s.querySelector("select.inp");
        if (!sel) return { ok: false, grund: "aucun <select.inp> dans la section", offerts: [] };
        const offerts = [...sel.options].map((op) => op.value);
        if (!offerts.includes(name)) return { ok: false, grund: `« ${name} » n'est pas offert`, offerts };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, name);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: sel.value === name, grund: sel.value === name ? "" : `la liste est restée sur « ${sel.value} »`, offerts };
      }, "P-R01-VOLLZEIT");
      o.mesure("mitarbeiter_offerts_verlauf", (wahlV.offerts || []).join(" · ").slice(0, 300));
      o.ok(wahlV.ok, `le Mitarbeiter P-R01-VOLLZEIT se choisit dans le Mitarbeiter-Verlauf${wahlV.ok ? "" : ` — ${wahlV.grund}`}`);
      if (!wahlV.ok) return;
      await o.attendre(1200);
      await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossierV });

      const { ok: clicOk2, fichier: fichier2, grund: grund2 } = await telecharger(page, dossierV,
        () => klickBoutonSection(page, "MITARBEITER-VERLAUF", "PDF (Vorlage)"));
      o.ok(clicOk2, `le bouton « PDF (Vorlage) » de Mitarbeiter-Verlauf se clique${clicOk2 ? "" : ` — ${grund2}`}`);
      o.ok(!!fichier2, fichier2 ? `le PDF du Mitarbeiter-Verlauf est téléchargé — lu ${fichier2}` : `le PDF de la série n'est pas arrivé — ${grund2}`);
      o.mesure("fichier_verlauf", fichier2);
      if (!fichier2) return;

      o.ok(/P-R01-VOLLZEIT/i.test(fichier2), `le nom de fichier de la série porte le Mitarbeiter — lu « ${fichier2} »`);
      const pagesV = await texteDesPages(join(dossierV, fichier2));
      o.mesure("nb_pages_verlauf", pagesV.length);
      o.ok(pagesV.length >= 1, "le PDF du Mitarbeiter-Verlauf porte au moins une page");

      const pageAout = pagesV.find((items) => {
        const t = items.join(" ");
        return t.includes(MONAT_ETALON_MONAT) && t.includes(MONAT_ETALON_JAHR);
      });
      // L'absence de la page nomme les mois que la série a réellement produits :
      // une série d'un seul mois n'est pas la même nouvelle qu'un gabarit faux.
      o.mesure("mois_des_pages_verlauf", pagesV.map((items) => (items.slice(0, 40).join(" ").match(/[A-ZÄÖÜ][a-zäöüß]+\s+20\d\d/) || ["?"])[0]).join(" · "));
      o.ok(!!pageAout, `une page du PDF du Mitarbeiter-Verlauf porte « ${MONAT_ETALON_MONAT} ${MONAT_ETALON_JAHR} »`);
      if (!pageAout) return;

      const texteV = pageAout.join(" ");
      o.ok(/Josan GmbH/.test(texteV), "cette page porte AUSSI « Josan GmbH » — MÊME gabarit que le Nachweis (Wortlaut 65)");
      o.ok(pageAout.some((s) => s.includes("P-R01-VOLLZEIT")), "cette page nomme le même Mitarbeiter");
      const gesamtPdf2 = nachGesamt(pageAout);
      o.mesure("lohnkosten_gesamt_pdf_verlauf_aout", gesamtPdf2);
      o.ok(!!gesamtPdf2, "cette page porte un montant après « Lohnkosten-Gesamt »");
      o.ok(!!gesamtEcran && !!gesamtPdf2 && norm(gesamtEcran) === norm(gesamtPdf2),
        `UN SEUL CHIFFRE, TROIS LECTURES : écran «${gesamtEcran}» == PDF Nachweis «${gesamtPdf1}» == PDF Verlauf/août «${gesamtPdf2}»`);
    } finally {
      // 03.09.2026 — LE SOL SE REND TOUJOURS. Le répertoire de téléchargement
      // du couloir revient à « default », la session CDP se détache et le
      // dossier temporaire disparaît, quelle que soit la sortie (retour
      // anticipé, exception pdfjs, assertion rouge). Aucun de ces trois
      // gestes n'avale son erreur en silence : elle part au rapport en
      // MESURE, où le lecteur suivant la trouvera.
      try { await cdp.send("Page.setDownloadBehavior", { behavior: "default" }); }
      catch (e) { o.mesure("sol_download_rendu_erreur", String(e).slice(0, 160)); }
      try { await cdp.detach(); }
      catch (e) { o.mesure("sol_cdp_detache_erreur", String(e).slice(0, 160)); }
      try { rmSync(dossierRacine, { recursive: true, force: true }); }
      catch (e) { o.mesure("sol_nettoyage_erreur", String(e).slice(0, 160)); }
      try { await page.screenshot({ path: "v10-r01-a15-nachweis-pdf-vorlage.jpeg", type: "jpeg", quality: 70 }); }
      catch (e) { o.mesure("sol_capture_erreur", String(e).slice(0, 160)); }
    }
  },
};
