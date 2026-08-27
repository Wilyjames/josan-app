// ============================================================
//  SCHIRM · TEST 53 (LOHN-MONAT, MONATSABSCHLUSS ET DATEV) — la porte
//  de sortie du dossier R01.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.822-829, verbatim — « Clôture
//  un mois. Vérifie : le récapitulatif du mois · l'export DATEV (séparé
//  bureau/chantier) · ce qui est verrouillé après clôture · ce qui reste
//  modifiable · la réouverture si elle existe, avec sa trace. »
//
//  CE QUE CETTE SONDE PROUVE, ET CE QU'ELLE NE FAIT PAS :
//  Les CINQ portes d'export (CSV/DATEV du module, CSV/DATEV de l'écran
//  legacy LOHN-GRUNDLAGE, DATEV du Büro) et l'accord au centime
//  Lohnarten=Brutto (n°230, n°241) sont déjà un BANC clos (UNIT/KETTE,
//  n241-zwei-tueren-ein-dateiname.test.js) — cette sonde ne le rejoue
//  pas, elle prouve à l'ÉCRAN, en production, que les cinq boutons
//  existent, se cliquent sans erreur et que la PORTE (MonatsAbschluss)
//  LIT correctement l'état du mois qu'elle exporte (n°231 : « la porte
//  lit l'abschluss »). Le CONTENU des fichiers téléchargés reste hors
//  du canal de mesure de cette sonde (n°275/276, doctrine déjà tenue
//  par TEST 50/51 : aucun intercepteur de download armé ici).
//
//  CE QUE CETTE SONDE NE FAIT JAMAIS : cliquer « Monat schließen » ou
//  « Monat wieder öffnen » sur un mois RÉEL. Fermer le mois en cours
//  (2026-08) est une action financière et de droits qui touche la paie
//  de tous les Mitarbeiter réels — les deux interdits définitifs du
//  contrat du worker (« jamais l'argent... touchés »). La clôture comme
//  DROIT (fenêtres, qui peut, la réouverture avec sa trace) est exercée
//  À FOND dans la frontière R5, pas ici — le dossier R01 ne prouve que
//  la PORTE D'EXPORT respecte ce que R5 établit. Cette sonde se borne
//  donc à LIRE l'état de clôture (mois courant : offen ; mois passés :
//  geschlossen s'il en existe, jamais actionné) — jamais à l'écrire.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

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

// Les toasts s'EMPILENT (tableau, chacun 2600ms) — deux clics rapprochés
// laissent DEUX .toast en même temps dans le DOM. Le dernier ajouté (donc
// le dernier du DOM, l'ordre suit [...t, neuf]) est celui du clic qui vient
// d'avoir lieu ; querySelector seul aurait pris le PREMIER (le plus vieux).
const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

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

// ---------- Le récapitulatif du module (ligne « Summe ») ----------
const liesModulRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monat = (s.querySelector(".mp-l") || {}).innerText || null;
  const sum = s.querySelector("tr.st-sum");
  const tds = sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const banniereFreigabe = [...s.querySelectorAll(".hint")].map((h) => h.innerText);
  return { monat, tds, banniereFreigabe };
});

// ---------- Le récapitulatif de l'écran legacy LOHN-GRUNDLAGE ----------
const liesLegacyRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-GRUNDLAGE/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const titre = (s.querySelector(".sec-t") || {}).innerText || null;
  const sum = s.querySelector("tr.totrow2");
  const tds = sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  return { titre, tds };
});

// ---------- Le panneau MONATSABSCHLUSS (la porte de clôture) ----------
const liesAbschluss = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const chip = (s.querySelector(".sec-h .wchip") || {}).innerText || null;
  const punkte = [...s.querySelectorAll(".drow")].map((d) => ({
    label: (d.querySelector(".b.w150") || {}).innerText || null,
    marque: (d.querySelector("span") || {}).innerText || null,
  }));
  const boutons = [...s.querySelectorAll("button")].map((b) => b.innerText.trim());
  const geschlossenPhoto = s.innerText.includes("Netto-Stunden") ? s.querySelector(".kf-lt-betraege").innerText : null;
  return { chip, punkte, boutons, geschlossenPhoto };
});

export const probe = {
  nom: "lohn-monatsabschluss-datev",
  braucht: "sitzung",
  origine: "R01 · TEST 53 (LOHN-MONAT, MONATSABSCHLUSS ET DATEV)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 1. Le module « Lohn (automatisch) » → Lohn-Monat ----------
    let pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » (module) se rend");
    if (!pret) return;

    const modul = await liesModulRecap(page);
    o.mesure("modul_recap_courant", modul);
    o.ok(!!modul && Array.isArray(modul.tds) && modul.tds.length === 9,
      `le récapitulatif du mois (ligne « Summe ») porte ses 9 colonnes (Mitarbeiter, Einsätze, Netto h, Grundlohn, Zuschläge, Brutto, Abzüge, Auszahlung, —) — lu ${JSON.stringify(modul && modul.tds)}`);

    // ---------- 2. La PORTE lit l'état du mois courant : « offen » ----------
    const abschlussAvant = await liesAbschluss(page);
    o.mesure("abschluss_mois_courant", abschlussAvant);
    o.ok(!!abschlussAvant, "le panneau MONATSABSCHLUSS se rend sous le récapitulatif");
    o.ok(!!abschlussAvant && !/^✓/.test(abschlussAvant.chip || ""),
      `le mois courant n'est PAS clôturé (chip ≠ « ✓ geschlossen ») — lu ${JSON.stringify(abschlussAvant && abschlussAvant.chip)}`);
    o.ok(!!abschlussAvant && abschlussAvant.boutons.some((b) => /schließen/i.test(b)),
      `la porte de clôture existe (« Monat schließen » ou « Trotzdem schließen ») — jamais cliquée par cette sonde (action financière réelle, hors périmètre R01) — lu ${JSON.stringify(abschlussAvant && abschlussAvant.boutons)}`);

    // ---------- 3. Les DEUX portes d'export du module : CSV et DATEV ----------
    const csvOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "CSV");
    o.ok(csvOk, "le bouton « CSV » (module) se clique");
    await o.attendre(1200);
    const toastCsv = await liesToast(page);
    o.mesure("toast_csv_modul", toastCsv);
    o.ok(!!toastCsv && /CSV exportiert/.test(toastCsv.texte) && !/err/.test(toastCsv.type),
      `l'export CSV du module se déclenche sans erreur — lu ${JSON.stringify(toastCsv)}`);

    const datevOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "DATEV");
    o.ok(datevOk, "le bouton « DATEV » (module) se clique");
    await o.attendre(1200);
    const toastDatev = await liesToast(page);
    o.mesure("toast_datev_modul", toastDatev);
    o.ok(!!toastDatev && /DATEV-Export erstellt/.test(toastDatev.texte) && !/err/.test(toastDatev.type),
      `l'export DATEV du module se déclenche sans erreur — lu ${JSON.stringify(toastDatev)}`);

    // ---------- 4. Le Büro : sa PROPRE porte DATEV, séparée du chantier (n°143/n°238) ----------
    const surBuero = await segment(page, o, "Büro");
    o.ok(surBuero, "l'onglet « Büro » se rend");
    const datevBueroOk = await klickButtonInSektion(page, "BÜRO-STUNDEN", "⬇ DATEV (Büro)");
    o.ok(datevBueroOk, "le bouton « DATEV (Büro) » se clique — porte distincte du chantier");
    await o.attendre(1200);
    const toastBuero = await liesToast(page);
    o.mesure("toast_datev_buero", toastBuero);
    o.ok(!!toastBuero && /DATEV-Export Büro erzeugt|Keine validierten Bürostunden/.test(toastBuero.texte) && !/err/.test(toastBuero.type),
      `l'export DATEV du Büro se déclenche sans erreur (fichier produit, ou motif « aucune heure validée » — jamais une exception) — lu ${JSON.stringify(toastBuero)}`);

    // ---------- 5. L'écran legacy « Lohn-Monat » (LOHN-GRUNDLAGE) — rechargement franc pour éviter la collision de libellé avec l'onglet du module (leçon TEST 51) ----------
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    // Un rechargement franc retombe sur l'écran de choix de profil (Team-Modus),
    // pas directement sur la barre latérale — il faut d'abord reprendre un rôle
    // (le même geste que naviLohnAutomatisch : « Lohn » cible ici le bouton de
    // rôle « Lohnbuchhaltung », seul candidat sur cet écran).
    const surProfilChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
    if (surProfilChoix) {
      await klickText(page, "Lohn");
      await o.attendre(1500);
    }
    const legacyOk = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".side-nav .side-grp-items button")]
        .find((b) => (b.innerText || "").trim() === "Lohn-Monat");
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.ok(legacyOk, "l'entrée de la barre latérale « Lohn-Monat » (écran legacy) se clique");
    let surLegacy = false;
    for (let i = 0; i < 10 && !surLegacy; i++) {
      await o.attendre(600);
      surLegacy = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    o.ok(surLegacy, "l'écran « LOHN-GRUNDLAGE » (legacy) se rend");
    if (surLegacy) {
      const legacy = await liesLegacyRecap(page);
      o.mesure("legacy_recap_courant", legacy);
      o.ok(!!legacy && Array.isArray(legacy.tds) && legacy.tds.length === 8,
        `le récapitulatif legacy (ligne « Summe ») porte ses 8 colonnes (sans Abzüge/Auszahlung — n°241 : cet écran est le BRUT seul) — lu ${JSON.stringify(legacy && legacy.tds)}`);

      // Le même mois, la même Brutto (colonne 6 du module = index 5 zéro-indexé,
      // colonne 6 du legacy = index 5 aussi) — les deux écrans lisent le même calcul.
      if (modul && modul.tds && legacy && legacy.tds) {
        o.mesure("brutto_module_vs_legacy", { module: modul.tds[5], legacy: legacy.tds[5] });
        o.ok(modul.tds[5] === legacy.tds[5],
          `le Brutto du module et de l'écran legacy, pour le même mois, sont IDENTIQUES — lu module=${modul.tds[5]} legacy=${legacy.tds[5]}`);
      }

      // ---------- 6. Les DEUX portes d'export legacy : CSV et DATEV, noms distincts du module (n°241) ----------
      // Ces deux boutons vivent dans le `.plan-toolbar` de l'écran, PAS dans la
      // section `<Sec>` LOHN-GRUNDLAGE elle-même — klickButtonInSektion (qui ne
      // cherche que dans section.sec) les manque ; klickText global les trouve.
      const csvLegacyOk = await klickText(page, "CSV exportieren", { genau: true });
      o.ok(csvLegacyOk, "le bouton « CSV exportieren » (legacy) se clique");
      await o.attendre(1800);
      const toastCsvLegacy = await liesToast(page);
      o.mesure("toast_csv_legacy", toastCsvLegacy);
      o.ok(!!toastCsvLegacy && /CSV exportiert/.test(toastCsvLegacy.texte) && !/err/.test(toastCsvLegacy.type),
        `l'export CSV de l'écran legacy se déclenche sans erreur — lu ${JSON.stringify(toastCsvLegacy)}`);

      const datevLegacyOk = await klickText(page, "DATEV-Export", { genau: true });
      o.ok(datevLegacyOk, "le bouton « DATEV-Export » (legacy) se clique");
      await o.attendre(1800);
      const toastDatevLegacy = await liesToast(page);
      o.mesure("toast_datev_legacy", toastDatevLegacy);
      o.ok(!!toastDatevLegacy && /DATEV-Export erstellt/.test(toastDatevLegacy.texte) && !/err/.test(toastDatevLegacy.type),
        `l'export DATEV de l'écran legacy se déclenche sans erreur — lu ${JSON.stringify(toastDatevLegacy)}`);
    }
    await page.screenshot({ path: "v10-r01-test53-legacy-lohn-grundlage.jpeg", type: "jpeg", quality: 70 });

    // ---------- 7. Un mois PASSÉ, déjà clôturé s'il en existe — LECTURE SEULE. Jamais « schließen », jamais « öffnen » : ce sont des mois réels. ----------
    pret = await naviLohnAutomatisch(page, o);
    if (pret) {
      let trouve = null;
      for (let i = 0; i < 6 && !trouve; i++) {
        const recule = await page.evaluate(() => {
          const btns = [...document.querySelectorAll(".mp button")];
          const prev = btns[0];
          if (!prev || prev.disabled) return false;
          prev.click();
          return true;
        });
        if (!recule) break;
        await o.attendre(1500);
        const ab = await liesAbschluss(page);
        const mLabel = await page.evaluate(() => (document.querySelector(".mp-l") || {}).innerText || null);
        if (ab && /^✓/.test(ab.chip || "")) trouve = { mois: mLabel, ab };
      }
      o.mesure("mois_clos_trouve", trouve);
      if (trouve) {
        o.ok(!trouve.ab.boutons.some((b) => /schließen/i.test(b)),
          `un mois clôturé (${trouve.mois}) ne propose PLUS « Monat schließen » — verrouillé, lu boutons=${JSON.stringify(trouve.ab.boutons)}`);
        o.ok(trouve.ab.boutons.some((b) => /wieder öffnen/i.test(b)),
          `un mois clôturé propose « Monat wieder öffnen » (réversible, avec motif) — JAMAIS cliqué par cette sonde (mois réel) — lu boutons=${JSON.stringify(trouve.ab.boutons)}`);
        o.ok(!!trouve.ab.geschlossenPhoto,
          `la photo du mois clos (Mitarbeiter/Netto-Stunden/Brutto) reste lisible — lu ${JSON.stringify(trouve.ab.geschlossenPhoto)}`);
        await page.screenshot({ path: "v10-r01-test53-mois-clos.jpeg", type: "jpeg", quality: 70 });
      } else {
        o.mesure("mois_clos_absent_motif", "aucun des mois parcourus en arrière n'est clôturé — rien à observer en lecture seule sur ce point, non actionné par cette sonde");
      }
    }

    await page.screenshot({ path: "v10-r01-test53-lohn-monat-datev.jpeg", type: "jpeg", quality: 70 });
  },
};
