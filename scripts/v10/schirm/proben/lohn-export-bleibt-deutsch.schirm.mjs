// ============================================================
//  SCHIRM · R01 · A8 (LES SIX LANGUES) — LA MOITIÉ « FICHIERS ».
//
//  ORIGINE : dossier R01, rubrique A8, verbatim — « Les écrans du Lohn
//  dans les six langues ; les FICHIERS restent dans la langue du
//  Steuerberater (un export traduit serait un défaut) ; les libellés de
//  Lohnarten à l'écran contre ceux du fichier. »
//
//  CE QUE CETTE SONDE PROUVE, À L'ÉCRAN, EN PRODUCTION : les fichiers
//  CSV et DATEV du Lohn-Monat (module) portent leurs en-têtes EXACTS,
//  en allemand, tels que `src/modules/lohn/logic.js` les écrit en dur
//  (`csvMonat` l.619, `csvDatev` l.701 — relu le 03.09.2026 ; ils
//  étaient l.578 et l.646 quand cette sonde est née) — interception du
//  téléchargement réel par CDP (même méthode que n°377, scripts/v10/tmp/
//  n377-dateien-legacy.mjs), pas une lecture de code : un banc n'est pas
//  un navigateur. Lecture seule, aucun export ne modifie la paie.
//
//  03.09.2026 — Q49 : L'EN-TÊTE DU CSV DU MOIS A GAGNÉ UNE COLONNE.
//  Les agents du 02.09 ont ajouté `Rundung` entre `Auszahlung` et les
//  colonnes de vermerk (logic.js l.619 : « l'Auszahlung porte seule
//  l'arrondi, et la colonne Rundung dit de combien »). La sonde portait
//  encore l'en-tête d'avant et le comparait par `startsWith(… + ";")` :
//  elle restait VERTE en étant AVEUGLE à la colonne neuve, et serait
//  restée verte si `Rundung` avait porté un nom traduit. L'en-tête se
//  compare désormais en DEUX verdicts exacts — le tronc des colonnes
//  fixes, puis la queue `VERMERK_SPALTEN` (n°231/n°240) — pour qu'un
//  écart nomme SA colonne au lieu d'un préfixe qui passe.
//
//  03.09.2026 — LA CÉCITÉ DE LANGUE DE L'INSTRUMENT, ET SA CORRECTION.
//  La contre-épreuve d'écran attendait le toast littéral « DATEV-Export
//  erstellt ». Or ce toast passe par `tt()` (LohnBereich.jsx l.331) : en
//  français l'écran dit « Exportation DATEV créée », et la sonde rendait
//  ROUGE — une cécité d'instrument prise pour un défaut d'application,
//  exactement la faute que garde v10.die-sonde-waehlt-ihren-monat-bevor-
//  sie-liest. La langue affichée était déjà LUE (`langueEcran`) et
//  n'était utilisée par AUCUNE assertion. Elle gouverne désormais
//  l'attendu, via la table des six langues relevée dans src/i18n.auto.js.
//  C'est aussi ce qui rend la preuve plus forte : le même geste produit
//  un toast TRADUIT et un fichier ALLEMAND — les deux surfaces ne
//  prennent pas la même route, et on le montre sans toucher `app:ui`.
//
//  POURQUOI CETTE SONDE NE BASCULE TOUJOURS PAS LA LANGUE — ET CE QUI A
//  CHANGÉ AU-DESSUS D'ELLE. L'en-tête d'avant disait « le contrat
//  interdit d'assumer ce risque ». CE N'EST PLUS L'ÉTAT DU DROIT :
//  le propriétaire a tranché le 02.09.2026 (Q24) que la bascule SE JOUE en
//  production, à trois conditions écrites au MANDAT DE A8 de
//  docs/AUTOPILOT/V10/TESTPROGRAMM.md et gardées par
//  src/__tests__/v10.das-mandat-von-a8-steht-geschrieben.test.js :
//    1. sur le PROFIL DE CAMPAGNE (compte de rôle du coffre DPAPI),
//       jamais sur le compte de le propriétaire ;
//    2. la valeur d'origine RELUE avant, REMISE dans un `finally` quoi
//       qu'il arrive — ce que font déjà scripts/v10/oeil/r07- et
//       r08-a8-sechs-sprachen-probe.mjs (K-0219 / K-0228) ;
//    3. AUCUNE donnée métier touchée.
//  Le fait technique reste vrai et vaut d'être relu avant d'écrire ce
//  geste : la langue vit dans UNE SEULE clé GLOBALE `app:ui`, chargée
//  par src/legacy/App.jsx (l.592 et l.713) et persistée par
//  `spiegelSchreiben` (l.765) — un blob SERVEUR partagé par toute la
//  maison, pas une préférence de navigateur ni de profil. Si cette sonde
//  ne joue pas la bascule, ce n'est donc plus par interdit de doctrine
//  mais parce qu'écrire `app:ui` est une ÉCRITURE EN PRODUCTION, et que
//  le tick d'adaptation qui tient ce fichier n'en a pas le droit. La
//  moitié « écran traduit contre fichier allemand » reste donc OUVERTE
//  ici, et son chemin est balisé : les deux sondes de l'Œil ci-dessus
//  en portent le patron exact (relire, basculer, restaurer en finally).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { freigabeFrageBeantworten } from "./_lohn-freigabe-frage.mjs";

// Le TRONC des colonnes fixes, dans l'ordre où src/modules/lohn/logic.js
// les écrit (relu le 03.09.2026). `Rundung` est la colonne de Q49.
const ENTETE_CSV_MONAT = "Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung;Rundung";
const ENTETE_CSV_DATEV = "Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag";
// La QUEUE commune aux deux fichiers — src/modules/abschluss/logic.js l.313
// (`VERMERK_SPALTEN`, n°231 puis n°240). Elle est en queue exprès : un
// lecteur positionnel (l'import du Steuerberater) garde ses colonnes 1..n.
const ENTETE_VERMERK = "MonatStatus;MonatAbschlussBrutto;MonatAbweichung;MonatAbschlussAuszahlung;MonatAbweichungAuszahlung";
// 10.09.2026 (VT10F) : depuis les decisions du 05.09 (629f83a2, src/modules/lohn/
// logic.js), le DATEV porte DEUX colonnes de plus en queue — la Freigabe du
// mois. Le CSV du mois, lui, ne les porte pas. Une sonde mesure la regle
// NOUVELLE, jamais l'ancienne.
const ENTETE_VERMERK_DATEV = ENTETE_VERMERK + ";FreigabeGeprueft;OhneFreigabe";

// ------------------------------------------------------------
//  03.09.2026 — L'ATTENDU DE L'ÉCRAN SUIT LA LANGUE DE L'ÉCRAN.
//  Les six langues de l'app (src/i18n.js l.7 : de, fr, en, tr, pl, ro),
//  et le toast de l'export DATEV dans chacune (src/i18n.auto.js). Cette
//  table est le SEUL endroit de la sonde qui parle une autre langue que
//  l'allemand : les FICHIERS, eux, n'en connaissent qu'une — c'est tout
//  le propos de A8.
// ------------------------------------------------------------
const TOAST_DATEV = {
  de: "DATEV-Export erstellt",
  fr: "Exportation DATEV créée",
  en: "DATEV export created",
  tr: "DATEV dışa aktarımı oluşturuldu",
  pl: "Utworzono eksport DATEV",
  ro: "Exportul DATEV a fost creat",
};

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

// ------------------------------------------------------------
//  03.09.2026 — DEUX ATTENTES EN DUR VALAIENT « LE FICHIER EST ÉCRIT ».
//  Chrome pose d'abord un `.crdownload` et ne le renomme qu'à la fin :
//  lire le dossier après 2 000 ms fixes pouvait rendre TROIS entrées
//  (dont une tronquée) et faire rougir « deux fichiers interceptés » —
//  encore une cécité d'instrument. On attend le FAIT (deux fichiers
//  finis, de taille non nulle), borné, et on dit ce qu'on a vu au bout.
// ------------------------------------------------------------
async function attendreFichiers(o, dossier, combien, { max = 24, pas = 500 } = {}) {
  const finis = () => readdirSync(dossier)
    .filter((f) => !/\.crdownload$/i.test(f))
    .filter((f) => { try { return statSync(join(dossier, f)).size > 0; } catch { return false; } });
  let noms = finis();
  for (let i = 0; i < max && noms.length < combien; i++) {
    await o.attendre(pas);
    noms = finis();
  }
  return noms;
}

export const probe = {
  nom: "lohn-export-bleibt-deutsch",
  braucht: "sitzung",
  origine: "R01 · A8 (LES SIX LANGUES) — la moitié « fichiers »",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // La langue COURANTE de l'app, lue avant tout geste (jamais supposée) —
    // c'est la garantie que ce que la sonde va lire dans les fichiers vaut
    // pour la langue affichée AU MOMENT du test, quelle qu'elle soit.
    // 03.09.2026 : le sélecteur visait aussi `.lang-sel.ma-lang`, qui est
    // celui du DOSSIER d'un Mitarbeiter (App.jsx l.9107) et ne dit pas la
    // langue de l'interface. On ne lit que les deux barres de l'app.
    const langueEcran = await page.evaluate(() => {
      const sel = document.querySelector(".lang-sel.lg-lang, .lang-sel.no-print:not(.ma-lang), .mbt-lang");
      return sel ? sel.value : null;
    });
    o.mesure("langue_interface_au_moment_du_test", langueEcran);

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » (module) se rend");
    if (!pret) return;

    // 03.09.2026 — LE MOIS SE LIT, IL NE SE SUPPOSE PAS (K-1414/K-1417).
    // Cette sonde n'appelle PAS lohn-monat-suchen.mjs, et c'est délibéré :
    // elle ne cherche aucun témoin daté, et l'en-tête d'un export ne dépend
    // pas du mois (logic.js l.619/l.701 l'écrit avant la première ligne).
    // Mais un rapport qui ne nomme pas le mois qu'il a exporté est illisible
    // le lendemain : on LIT le libellé de la barre (`.mp .mp-l`, LohnBereich
    // l.413) et le mois de l'horloge, et on les CONSIGNE tous les deux.
    // Aucune assertion ne les compare — la barre porte toujours le mois
    // courant (K-1417) mais atterrit sur le dernier mois QUI A DES DONNÉES.
    const moisEcran = await page.evaluate(() => {
      const l = document.querySelector(".mp .mp-l");
      return l ? l.innerText.trim() : null;
    });
    o.mesure("mois_ouvert_a_l_ecran", moisEcran);
    o.mesure("mois_de_l_horloge", new Date().toISOString().slice(0, 7));

    const dossier = mkdtempSync(join(tmpdir(), "lohn-export-de-"));
    const cdp = await page.createCDPSession();
    let fichiers = {};
    let noms = [];
    try {
      await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });

      const csvOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "CSV");
      o.ok(csvOk, "le bouton « CSV » (module) se clique");
      const datevOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "DATEV");
      o.ok(datevOk, "le bouton « DATEV » (module) se clique");
      // Décision 27 (05.09) : des lignes sans Lohn-Freigabe → la porte DATEV
      // demande « Datei jetzt erstellen ». Sans réponse : ni fichier, ni toast.
      o.mesure("frage_freigabe_datev", await freigabeFrageBeantworten(page));

      noms = await attendreFichiers(o, dossier, 2);
      for (const f of noms) {
        const txt = readFileSync(join(dossier, f), "utf8");
        const lignes = txt.split(/\r?\n/).filter(Boolean);
        fichiers[f] = { entete: lignes[0] || null, lignes: lignes.length - 1 };
      }
    } finally {
      // Le sol se rend TOUJOURS : la page repart sur le comportement de
      // téléchargement par défaut et la session CDP se referme, même si
      // une lecture au-dessus a jeté. Sans cela, la sonde suivante hérite
      // d'un dossier de téléchargement qui n'existe plus.
      try { await cdp.send("Page.setDownloadBehavior", { behavior: "default" }); }
      catch (e) { o.mesure("restauration_download_behavior_echouee", String(e && e.message)); }
      try { await cdp.detach(); }
      catch (e) { o.mesure("detachement_cdp_echoue", String(e && e.message)); }
      // Un nettoyage qui échoue laisse un dossier dans %TEMP% : ce n'est pas
      // une rougeur, mais ça se DIT — un catch muet est une perte de fait.
      try { rmSync(dossier, { recursive: true, force: true }); }
      catch (e) { o.mesure("nettoyage_dossier_temp_echoue", String(e && e.message)); }
    }
    o.mesure("fichiers_interceptes", fichiers);

    o.ok(noms.length === 2, `deux fichiers interceptés (CSV du mois + DATEV) — lu ${JSON.stringify(noms)}`);

    const csvNom = noms.find((n) => !/DATEV/i.test(n));
    const datevNom = noms.find((n) => /DATEV/i.test(n));

    // Les noms portent le mois (lohnDateiname, src/lib/export/brand.js l.142 :
    // `Josan_Lohn_AAAA-MM.csv`). Les deux fichiers d'un même geste doivent
    // parler du MÊME mois — sinon la comparaison qui suit compare deux photos.
    const clefMois = (n) => { const m = /(\d{4}-\d{2})/.exec(n || ""); return m ? m[1] : null; };
    o.mesure("mois_des_fichiers", { csv: clefMois(csvNom), datev: clefMois(datevNom) });
    o.ok(!!clefMois(csvNom) && clefMois(csvNom) === clefMois(datevNom),
      `les deux fichiers du même geste portent le même mois — CSV «${clefMois(csvNom)}», DATEV «${clefMois(datevNom)}»`);

    // ---- L'EN-TÊTE DU CSV DU MOIS, EN DEUX VERDICTS EXACTS ----
    const enteteCsv = csvNom ? (fichiers[csvNom].entete || "") : null;
    const troncCsv = enteteCsv === null ? null : enteteCsv.split(";").slice(0, 11).join(";");
    const queueCsv = enteteCsv === null ? null : enteteCsv.split(";").slice(11).join(";");
    o.ok(troncCsv === ENTETE_CSV_MONAT,
      `le CSV du mois porte SES colonnes fixes en allemand exact, quelle que soit la langue affichée (${langueEcran}) — attendu «${ENTETE_CSV_MONAT}», lu «${troncCsv}»`);
    // Décision 27 (05.09, logic.js FREIGABE_VERMERK_SPALTE) : un CSV AMPUTÉ
    // (des lignes sans Freigabe) porte UNE colonne de plus en queue, « Freigabe » ;
    // un mois entièrement freigegeben (ou vide) ne la porte pas. Les deux sont justes.
    o.ok(queueCsv === ENTETE_VERMERK || queueCsv === ENTETE_VERMERK + ";Freigabe",
      `le CSV du mois porte la queue VERMERK_SPALTEN exacte (n°231/n°240, « ;Freigabe » en plus seulement sur un fichier amputé) — attendu «${ENTETE_VERMERK}[;Freigabe]», lu «${queueCsv}»`);

    // ---- L'EN-TÊTE DU DATEV, MÊME EXIGENCE ----
    const enteteDatev = datevNom ? (fichiers[datevNom].entete || "") : null;
    const troncDatev = enteteDatev === null ? null : enteteDatev.split(";").slice(0, 8).join(";");
    const queueDatev = enteteDatev === null ? null : enteteDatev.split(";").slice(8).join(";");
    o.ok(troncDatev === ENTETE_CSV_DATEV,
      `le DATEV du mois porte SES colonnes fixes en allemand exact, quelle que soit la langue affichée (${langueEcran}) — attendu «${ENTETE_CSV_DATEV}», lu «${troncDatev}»`);
    o.ok(queueDatev === ENTETE_VERMERK_DATEV,
      `le DATEV du mois porte la queue VERMERK_SPALTEN exacte (n°231/n°240, + Freigabe 05.09) — attendu «${ENTETE_VERMERK_DATEV}», lu «${queueDatev}»`);

    // La contre-épreuve à l'écran, dans la MÊME minute : le toast du même
    // geste passe par tt() (LohnBereich.jsx l.331) — preuve que l'ÉCRAN et le
    // FICHIER ne prennent pas la même route, sans changer la langue globale.
    // 03.09.2026 : l'attendu suit la langue LUE plus haut. Langue inconnue
    // (les deux sélecteurs absents de cet écran) : on accepte n'importe
    // laquelle des six — une sonde ne rougit pas de sa propre cécité.
    const toast = await page.evaluate(() => {
      const ts = [...document.querySelectorAll(".toast")];
      const t = ts[ts.length - 1];
      return t ? t.innerText : null;
    });
    o.mesure("dernier_toast_ecran", toast);
    const attendus = TOAST_DATEV[langueEcran] ? [TOAST_DATEV[langueEcran]] : Object.values(TOAST_DATEV);
    o.ok(!!toast && attendus.some((a) => toast.includes(a)),
      `le TOAST de confirmation (surface ÉCRAN, tt()) parle du même geste, DANS LA LANGUE AFFICHÉE (${langueEcran || "inconnue"}) — attendu ${JSON.stringify(attendus)}, lu «${toast}»`);

    await page.screenshot({ path: "v10-r01-a8-export-deutsch.jpeg", type: "jpeg", quality: 70 });
  },
};
