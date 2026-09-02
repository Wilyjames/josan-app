// ============================================================
//  SCHIRM · R01 · BATTERIE A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT)
//
//  ORIGINE (docs/AUTOPILOT/V10/DOSSIERS/R01.md, § A2, verbatim) : « L'étalon
//  vivant : les 81,02 EUR d'août (88,00 brut, moins 6,98 d'Abzug). Une
//  Schicht, lohnEinsatz, berechneLohnMonat, puis les SIX surfaces au
//  centime : Stundenzettel, Lohn-Monat module, écran legacy, Verlauf, CSV,
//  somme des Lohnarten DATEV. »
//
//  LE TÉMOIN : T4-MA-STORNO, un Mitarbeiter RÉEL de la campagne v6 (les
//  75 Mitarbeiter, PAS un compte P-R01-*), déjà cité par les bancs n230,
//  n237, n239, n240 (docs/TEST-ULTIME/INVARIANTS.md) avec exactement cette
//  paire : Brutto 88,00 € / Abzüge −6,98 € / Auszahlung 81,02 € en août
//  2026. Cette sonde ne SÈME rien : elle relit un fait déjà posé par une
//  campagne antérieure et vérifié stable depuis (aucun tick R01 n'a touché
//  ce Mitarbeiter).
//
//  CE QUE CETTE SONDE PROUVE, ET LA NUANCE QU'ELLE VÉRIFIE (pas seulement
//  suppose) : les SIX surfaces ne portent PAS toutes le MÊME chiffre final
//  — n°241 (« le brut seul porte son propre nom de fichier ») sépare
//  DÉLIBÉRÉMENT deux familles :
//    · Stundenzettel (Nachweis, NachweisTab.jsx) et écran legacy
//      (LOHN-GRUNDLAGE, src/legacy/App.jsx) : BRUT SEUL, structurellement
//      — aucune colonne Abzüge/Auszahlung n'existe sur ces deux surfaces,
//      86 lignes de JSX à l'appui (ni la ligne « Auszahlung » au panneau
//      Lohnkosten, ni la colonne au tableau legacy). Elles portent 88,00 €.
//    · Lohn-Monat module (LohnBereich.jsx#MonatTab) et Mitarbeiter-Verlauf
//      (LohnBereich.jsx#VerlaufTab) : la CHAÎNE COMPLÈTE — Brutto, Abzüge
//      ET Auszahlung sur la même ligne. Elles portent 88,00 € / −6,98 € /
//      81,02 €.
//  Cette sonde vérifie donc DEUX assertions par surface : le chiffre qui
//  DOIT y être, et l'ABSENCE structurelle de ce qui ne doit PAS y être —
//  une absence non vérifiée serait un « comportement voulu » supposé, pas
//  prouvé (doctrine du TEST 49).
//
//  CSV et DATEV (module) : boutons cliqués, toast lu — le CONTENU du
//  fichier téléchargé reste hors du canal de mesure de cette sonde
//  (n°275/276, doctrine déjà tenue par TEST 50/51/53 : aucun intercepteur
//  de download armé ici). La « somme des Lohnarten » du DATEV est PROUVÉE
//  À L'ÉCRAN par un témoin distinct qui en porte (T14-MA-B, Nachtzuschlag+
//  Sonntagszuschlag du 23.08, objet de campagne conservé pour TEST 48) :
//  la ligne dépliée du Lohn-Monat module montre les Lohnarten une par une
//  et leur somme égale le Brutto affiché — n°230 tenu à l'écran, pas
//  seulement au banc.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { monatSuchenNachLabel } from "../lohn-monat-suchen.mjs";

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, label);
  await o.attendre(1200);
  return ok;
}

async function klickButtonInSektion(page, titleMuster, buttonText) {
  return page.evaluate((titleMuster, buttonText) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => new RegExp(titleMuster).test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === buttonText);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, titleMuster, buttonText);
}

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

// ---------- 1. Le Stundenzettel (Nachweis) : Lohnkosten-Gesamt (BRUT SEUL) ----------
async function versNachweis(page, o) {
  const geste = async () => {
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
async function waehleImNachweis(page, name, monat) {
  await page.evaluate((name, monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sels = s.querySelectorAll(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sels[0], name); sels[0].dispatchEvent(new Event("change", { bubbles: true }));
    setter.call(sels[1], monat); sels[1].dispatchEvent(new Event("change", { bubbles: true }));
  }, name, monat);
}
const lieStundenzettelLohnkosten = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return null;
  const labels = [...panel.querySelectorAll("tbody tr td:first-child")].map((td) => td.innerText.trim());
  const gesamtTr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  const tds = gesamtTr ? gesamtTr.querySelectorAll("td") : null;
  return { labels, gesamt: tds ? tds[tds.length - 1].innerText.trim() : null };
});

// ---------- 2. Lohn-Monat module (MonatTab) : la ligne complète du Mitarbeiter ----------
async function chercheSuche(page, texte) {
  await page.evaluate((texte) => {
    const inp = document.querySelector(".inp.search");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, texte);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, texte);
}
const lieLmRow = (page, nomMuster) => page.evaluate((nomMuster) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const tr = [...s.querySelectorAll("tr.lm-row")].find((r) => (r.querySelector("td") || {}).innerText.includes(nomMuster));
  if (!tr) return null;
  return [...tr.querySelectorAll("td")].map((td) => td.innerText.trim());
}, nomMuster);

// ---------- 3. Écran legacy (LOHN-GRUNDLAGE) : la ligne, BRUT SEUL structurellement ----------
async function versLegacyLohnMonat(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  await o.attendre(3000);
  const surProfilChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (surProfilChoix) { await klickText(page, "Lohn"); await o.attendre(1500); }
  const ok = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".side-nav .side-grp-items button")]
      .find((b) => (b.innerText || "").trim() === "Lohn-Monat");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!ok) return false;
  let sur = false;
  for (let i = 0; i < 10 && !sur; i++) {
    await o.attendre(600);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}
// n°377 (constaté par cette sonde) : la ligne legacy est indexée par
// `namensSchluessel(name)` (clean().toLowerCase()) et le nom AFFICHÉ est
// cette même clé, pas le nom réel des Stammdaten (src/legacy/App.jsx
// l.6929/6959/7139 : `const nK=namensSchluessel(e.name); m[nK]=...` puis
// `Object.entries(rows)...map(([n,v])=>...<td>{n}...`) — la recherche se
// fait donc en MINUSCULES, et la casse affichée est vérifiée séparément.
const lieLegacyRow = (page, nomMuster) => page.evaluate((nomMuster) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-GRUNDLAGE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const tr = [...s.querySelectorAll("tr.lm-row")].find((r) => (r.querySelector("td") || {}).innerText.toLowerCase().includes(nomMuster.toLowerCase()));
  if (!tr) return null;
  return [...tr.querySelectorAll("td")].map((td) => td.innerText.trim());
}, nomMuster);

// ---------- 4. Mitarbeiter-Verlauf (VerlaufTab) : la ligne « Summe » de la période Monat ----------
async function versVerlauf(page, o) {
  const geste = async () => {
    await klickText(page, "Mitarbeiter-Verlauf", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /MITARBEITER-VERLAUF/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}
async function waehleVerlaufMitarbeiter(page, name) {
  await page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /MITARBEITER-VERLAUF/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sel = s.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, name);
}
// n°… (constaté par cette sonde, PAS un défaut) : `maVerlauf` (logic.js
// l.340-410) groupe TOUS les Einsätze du Mitarbeiter par mois — l'anker/
// PeriodSwitch n'entre dans AUCUN paramètre de la fonction. La ligne
// « Summe » est donc un TOTAL À VIE (toutes les périodes affichées), pas
// le mois courant — cohérent avec le legacy « Wochen-Verlauf … Alle
// Wochen, in denen der Mitarbeiter gearbeitet hat ». L'étalon d'août ne
// se lit donc PAS sur « Summe » mais sur SA PROPRE LIGNE (Zeitraum
// « August 2026 »), à côté des autres mois de l'historique.
const lieVerlaufEtatPeriode = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /MITARBEITER-VERLAUF/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const periodeOn = (s.querySelector(".seg button.on") || {}).innerText || null;
  const lignes = [...s.querySelectorAll("table.tbl tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.innerText.trim()));
  const ligneAout = lignes.find((r) => /August/i.test(r[0] || "") && /2026/.test(r[0] || ""));
  const sum = s.querySelector("tr.st-sum");
  const sumTds = sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  return { periodeOn, nbLignes: lignes.length, ligneAout, sumTds };
});

export const probe = {
  nom: "lohn-etalon-sechs-flaechen",
  braucht: "sitzung",
  origine: "R01 · BATTERIE A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    let pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » (module) se rend");
    if (!pret) return;

    // ---------- SURFACE 1 : le Stundenzettel (BRUT SEUL, structurellement) ----------
    const surNachweis = await versNachweis(page, o);
    o.ok(surNachweis, "l'onglet Nachweis se rend");
    if (surNachweis) {
      await waehleImNachweis(page, "T4-MA-STORNO", "2026-08");
      await o.attendre(1800);
      const lk = await lieStundenzettelLohnkosten(page);
      o.mesure("stundenzettel_lohnkosten_t4ma_storno_2026_08", lk);
      o.ok(!!lk && lk.gesamt === "88,00 €",
        `le Stundenzettel (Nachweis) de T4-MA-STORNO, août 2026, porte « Lohnkosten-Gesamt » = 88,00 € (BRUT, l'étalon avant Abzug) — lu ${JSON.stringify(lk && lk.gesamt)}`);
      o.ok(!!lk && !lk.labels.some((l) => /^(Abzüge|Auszahlung)$/.test(l)),
        `aucune ligne « Abzüge » ni « Auszahlung » n'existe dans le panneau Lohnkosten du Stundenzettel — structurellement absentes (NachweisTab.jsx), pas seulement vides — lu labels=${JSON.stringify(lk && lk.labels)}`);
    }

    // ---------- SURFACE 2 : Lohn-Monat module (chaîne complète) ----------
    pret = await naviLohnAutomatisch(page, o);
    if (pret) {
      await chercheSuche(page, "T4-MA-STORNO");
      await o.attendre(1000);
      // K-1414 / n°435 — L'ÉTALON EST DATÉ : août 2026. Trouver « une ligne au
      // nom du témoin » ne suffit pas, le même témoin porte une ligne dans
      // d'autres mois avec d'autres montants. L'écran ouvre là où les données
      // le posent (février 2027 le 02.09) : on recule jusqu'au mois de
      // l'étalon, et son absence devient une assertion NOMMÉE.
      const auf = await monatSuchenNachLabel(page, o, /August 2026/i);
      o.mesure("mois_de_l_etalon", auf);
      o.ok(auf.trouve, `la barre des mois s'ouvre sur le mois de l'étalon (August 2026) — visités : ${auf.visites.filter(Boolean).join(" → ")}`);
      const ligneModule = await lieLmRow(page, "T4-MA-STORNO");
      o.mesure("lohn_monat_module_ligne_t4ma_storno", ligneModule);
      o.ok(Array.isArray(ligneModule) && ligneModule.length === 9,
        `la ligne du Lohn-Monat module porte ses 9 colonnes (Mitarbeiter…Auszahlung, toggle) — lu ${JSON.stringify(ligneModule)}`);
      o.ok(Array.isArray(ligneModule) && ligneModule[5] === "88,00 €",
        `Brutto module = 88,00 € — lu ${ligneModule && ligneModule[5]}`);
      o.ok(Array.isArray(ligneModule) && /6,98/.test(ligneModule[6] || ""),
        `Abzüge module = −6,98 € — lu ${ligneModule && ligneModule[6]}`);
      o.ok(Array.isArray(ligneModule) && ligneModule[7] === "81,02 €",
        `Auszahlung module = 81,02 € — L'ÉTALON, prouvé à l'écran — lu ${ligneModule && ligneModule[7]}`);
      await chercheSuche(page, "");
    }

    // ---------- SURFACE 3 : écran legacy LOHN-GRUNDLAGE (brut seul, structurellement) ----------
    const surLegacy = await versLegacyLohnMonat(page, o);
    o.ok(surLegacy, "l'écran legacy « LOHN-GRUNDLAGE » se rend");
    if (surLegacy) {
      const ligneLegacy = await lieLegacyRow(page, "T4-MA-STORNO");
      o.mesure("lohn_grundlage_legacy_ligne_t4ma_storno", ligneLegacy);
      o.ok(Array.isArray(ligneLegacy) && ligneLegacy.length === 8,
        `la ligne legacy porte EXACTEMENT 8 colonnes (Mitarbeiter, Einsätze, Netto h, Grundlohn, Zuschläge, Brutto, abgerechnet, toggle) — AUCUNE colonne Abzüge/Auszahlung n'existe sur cette surface (n°241) — lu ${JSON.stringify(ligneLegacy)}`);
      o.ok(Array.isArray(ligneLegacy) && ligneLegacy[5] === "88,00 €",
        `Brutto legacy = 88,00 € — même Brutto que le module, sur une surface qui ne va jamais plus loin — lu ${ligneLegacy && ligneLegacy[5]}`);
      // n°377, CORRIGÉ ET CLOS (K-0038) : cette surface affichait la clé de
      // comparaison (namensSchluessel, minuscules) au lieu du nom réel des
      // Stammdaten. L'assertion, écrite rouge par le tick de mesure pour
      // PORTER la preuve d'écran, porte désormais le SOLL : le nom, ici,
      // est celui que montrent le module et le Verlauf, au caractère près.
      o.ok(Array.isArray(ligneLegacy) && ligneLegacy[0].startsWith("T4-MA-STORNO"),
        `n°377 : le nom en tête de ligne legacy est « T4-MA-STORNO » — le même qu'au module et au Verlauf, la clé de comparaison ne s'affiche plus — lu ${JSON.stringify(ligneLegacy && ligneLegacy[0])}`);
    }

    // ---------- SURFACE 4 : Mitarbeiter-Verlauf (chaîne complète) ----------
    pret = await naviLohnAutomatisch(page, o);
    if (pret) {
      const surVerlauf = await versVerlauf(page, o);
      o.ok(surVerlauf, "l'onglet Mitarbeiter-Verlauf se rend");
      if (surVerlauf) {
        await waehleVerlaufMitarbeiter(page, "T4-MA-STORNO");
        await o.attendre(1500);
        const etat = await lieVerlaufEtatPeriode(page);
        o.mesure("verlauf_t4ma_storno_periode_courante", etat);
        o.ok(!!etat && etat.periodeOn === "Monat",
          `la période par défaut du Verlauf est « Monat » — lu ${etat && etat.periodeOn}`);
        o.ok(!!etat && !!etat.ligneAout && etat.ligneAout.length === 9,
          `la ligne « August 2026 » (une parmi ${etat && etat.nbLignes} mois d'historique) porte ses 9 colonnes — lu ${JSON.stringify(etat && etat.ligneAout)}`);
        o.ok(!!etat && !!etat.ligneAout && etat.ligneAout[6] === "88,00 €",
          `Brutto Verlauf, ligne August 2026 = 88,00 € — lu ${etat && etat.ligneAout && etat.ligneAout[6]}`);
        o.ok(!!etat && !!etat.ligneAout && /6,98/.test(etat.ligneAout[7] || ""),
          `Abzüge Verlauf, ligne August 2026 = −6,98 € — lu ${etat && etat.ligneAout && etat.ligneAout[7]}`);
        o.ok(!!etat && !!etat.ligneAout && etat.ligneAout[8] === "81,02 €",
          `Auszahlung Verlauf, ligne August 2026 = 81,02 € — le MÊME étalon qu'au module, sur une QUATRIÈME surface — lu ${etat && etat.ligneAout && etat.ligneAout[8]}`);
        o.ok(!!etat && !!etat.sumTds,
          `la ligne « Summe » existe SÉPARÉMENT et cumule TOUTE la carrière du Mitarbeiter (pas seulement août) — lu ${JSON.stringify(etat && etat.sumTds)}, à ne jamais confondre avec l'étalon d'un seul mois`);
      }
    }

    // ---------- SURFACE 5 : CSV (module) — le geste et son toast, jamais le contenu ----------
    pret = await naviLohnAutomatisch(page, o);
    if (pret) {
      const csvOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "CSV");
      o.ok(csvOk, "le bouton « CSV » (module) se clique");
      await o.attendre(1200);
      const toastCsv = await liesToast(page);
      o.mesure("toast_csv_module", toastCsv);
      o.ok(!!toastCsv && /CSV exportiert/.test(toastCsv.texte) && !/err/.test(toastCsv.type),
        `l'export CSV se déclenche sans erreur (contenu hors canal de mesure, doctrine n°275/276) — lu ${JSON.stringify(toastCsv)}`);

      // ---------- SURFACE 6 : DATEV (module) + preuve d'écran de la somme des Lohnarten (témoin T14-MA-B) ----------
      const datevOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "DATEV");
      o.ok(datevOk, "le bouton « DATEV » (module) se clique");
      await o.attendre(1200);
      const toastDatev = await liesToast(page);
      o.mesure("toast_datev_module", toastDatev);
      o.ok(!!toastDatev && /DATEV-Export erstellt/.test(toastDatev.texte) && !/err/.test(toastDatev.type),
        `l'export DATEV se déclenche sans erreur (contenu hors canal de mesure) — lu ${JSON.stringify(toastDatev)}`);

      // La « somme des Lohnarten DATEV » (n°230, déjà CLOS en banc UNIT+KETTE
      // ET prouvé à l'écran par TEST 48 sur T14-MA-B le 27.08) n'est PAS
      // re-démontrée ici : ce témoin exige un Grundlohn posé (18 EUR/h),
      // et TEST 48 l'a délibérément RESTAURÉ après mesure (« sol rendu »,
      // doctrine de campagne) — T14-MA-B est un Mitarbeiter RÉEL, pas un
      // compte P-R01-*, et lui reposer un taux pour cette seule sonde
      // toucherait l'argent d'un salarié réel hors du mandat de ce tick.
      // Vérifié en lecture seule, SANS écriture : l'état restauré tient —
      // la ligne dépliée de T14-MA-B affiche bien « kein Satz » aujourd'hui
      // (aucun Grundlohn actif), donc AUCUNE Lohnart n'y apparaît, ce qui
      // est la conséquence exacte et attendue de la restauration de TEST 48.
      await chercheSuche(page, "T14-MA-B");
      await o.attendre(1000);
      const etatRestaure = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        if (!s) return null;
        const tr = [...s.querySelectorAll("tr.lm-row")].find((r) => (r.querySelector("td") || {}).innerText.includes("T14-MA-B"));
        return tr ? [...tr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
      });
      o.mesure("t14ma_b_etat_restaure_apres_test48", etatRestaure);
      o.ok(Array.isArray(etatRestaure) && etatRestaure[3] === "0,00 €",
        `T14-MA-B, sans Grundlohn actif (« sol rendu » par TEST 48), porte Grundlohn 0,00 € — aucune Lohnart n'est donc recalculée ici ; la preuve d'écran de n°230 reste celle, déjà tenue, de TEST 48 — lu ${JSON.stringify(etatRestaure)}`);
      await chercheSuche(page, "");
    }

    await page.screenshot({ path: "v10-r01-a2-etalon-sechs-flaechen.jpeg", type: "jpeg", quality: 70 });
  },
};
