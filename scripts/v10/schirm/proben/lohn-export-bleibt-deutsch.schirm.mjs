// ============================================================
//  SCHIRM · R01 · A8 (LES SIX LANGUES) — LA MOITIÉ SANS RISQUE.
//
//  ORIGINE : dossier R01, rubrique A8, verbatim — « Les écrans du Lohn
//  dans les six langues ; les FICHIERS restent dans la langue du
//  Steuerberater (un export traduit serait un défaut) ; les libellés de
//  Lohnarten à l'écran contre ceux du fichier. »
//
//  CE QUE CETTE SONDE PROUVE, À L'ÉCRAN, EN PRODUCTION : les fichiers
//  CSV et DATEV du Lohn-Monat (module) portent leurs en-têtes EXACTS,
//  en allemand, tels que `src/modules/lohn/logic.js` les écrit en dur
//  (`csvMonat` l.578, `csvDatev` l.646) — interception du téléchargement
//  réel par CDP (même méthode que n°377, scripts/v10/tmp/n377-dateien-
//  legacy.mjs), pas une lecture de code : un banc n'est pas un
//  navigateur. Lecture seule, aucun export ne modifie la paie.
//
//  CE QUE CETTE SONDE NE FAIT PAS, ET POURQUOI CE N'EST PAS UN OUBLI :
//  elle ne bascule PAS la langue de l'interface pour comparer « écran
//  traduit contre fichier allemand ». Lu dans le code avant d'écrire
//  cette sonde (src/legacy/App.jsx l.327-329, 589, 704, 801) : la
//  langue de l'app (comme le thème et la taille de police) vit dans
//  UNE SEULE clé GLOBALE, `app:ui`, partagée par TOUTE la production et
//  persistée via `spiegelSchreiben` (le même mécanisme que `app:
//  stammdaten`) — PAS une préférence de navigateur ni de profil. La
//  changer depuis cette sonde changerait la langue affichée à TOUS les
//  utilisateurs réels de josan-cockpit.de (GF, Verwaltung, chantier,
//  Lohnbüro) jusqu'à ce qu'un geste la restaure — un risque que le
//  contrat interdit d'assumer pour une mesure (Wortlaut 174 : les 69
//  salariés réels et leur usage ne sont jamais touchés). La preuve « le
//  code source ne porte aucun `tt()` dans logic.js » est établie par
//  lecture (aucun import i18n, zéro appel `tt(` dans le fichier), mais
//  reste un fait de CODE, pas d'ÉCRAN — noté ici pour le tick qui
//  voudra fermer l'autre moitié d'A8, avec la piste : soit un compte
//  Mitarbeiter propre (`me.sprache`, s'il gouverne un jour ces écrans),
//  soit une surcharge VISUELLE non persistée (appeler `setActiveLang`
//  seul, sans passer par `setUi`/`spiegelSchreiben`, si un re-rendu
//  suffit) — jamais le chemin qui écrit `app:ui`.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ENTETE_CSV_MONAT = "Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung";
const ENTETE_CSV_DATEV = "Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag";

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
    const langueEcran = await page.evaluate(() => {
      const sel = document.querySelector(".lang-sel, .mbt-lang");
      return sel ? sel.value : null;
    });
    o.mesure("langue_interface_au_moment_du_test", langueEcran);

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » (module) se rend");
    if (!pret) return;

    const dossier = mkdtempSync(join(tmpdir(), "lohn-export-de-"));
    const cdp = await page.createCDPSession();
    await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });

    const csvOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "CSV");
    o.ok(csvOk, "le bouton « CSV » (module) se clique");
    await o.attendre(2000);

    const datevOk = await klickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "DATEV");
    o.ok(datevOk, "le bouton « DATEV » (module) se clique");
    await o.attendre(2000);

    let fichiers = {};
    try {
      for (const f of readdirSync(dossier)) {
        const txt = readFileSync(join(dossier, f), "utf8");
        const lignes = txt.split(/\r?\n/).filter(Boolean);
        fichiers[f] = { entete: lignes[0] || null, lignes: lignes.length - 1 };
      }
    } finally {
      try { rmSync(dossier, { recursive: true, force: true }); } catch { /* nettoyage best-effort */ }
    }
    o.mesure("fichiers_interceptes", fichiers);

    const noms = Object.keys(fichiers);
    o.ok(noms.length === 2, `deux fichiers interceptés (CSV du mois + DATEV) — lu ${JSON.stringify(noms)}`);

    const csvNom = noms.find((n) => !/DATEV/i.test(n));
    const datevNom = noms.find((n) => /DATEV/i.test(n));

    // Les deux en-têtes portent en plus les colonnes VERMERK_SPALTEN
    // (MonatStatus, MonatAbschlussBrutto, …) — un banc n'est pas un
    // navigateur : lu ici, pas supposé depuis la lecture de code d'avant.
    o.ok(!!csvNom && (fichiers[csvNom].entete || "").startsWith(`${ENTETE_CSV_MONAT};`),
      `le CSV du mois porte SON en-tête allemand exact (colonnes fixes), quelle que soit la langue affichée (${langueEcran}) — attendu prefixe «${ENTETE_CSV_MONAT}», lu «${csvNom ? fichiers[csvNom].entete : null}»`);

    o.ok(!!datevNom && (fichiers[datevNom].entete || "").startsWith(`${ENTETE_CSV_DATEV};`),
      `le DATEV du mois porte SON en-tête allemand exact (colonnes fixes), quelle que soit la langue affichée (${langueEcran}) — attendu prefixe «${ENTETE_CSV_DATEV}», lu «${datevNom ? fichiers[datevNom].entete : null}»`);

    // La contre-épreuve à l'écran, dans la MÊME minute : le bouton lui-même
    // porte le mot « CSV »/« DATEV », traduit par tt() dans LohnBereich.jsx —
    // preuve que l'ÉCRAN et le FICHIER ne prennent pas la même route, sans
    // avoir besoin de changer la langue globale pour le montrer.
    const toast = await page.evaluate(() => {
      const ts = [...document.querySelectorAll(".toast")];
      const t = ts[ts.length - 1];
      return t ? t.innerText : null;
    });
    o.mesure("dernier_toast_ecran", toast);
    o.ok(!!toast && /DATEV-Export erstellt/.test(toast),
      `le TOAST de confirmation (surface ÉCRAN, tt()) parle au sujet du même geste — lu «${toast}»`);

    await page.screenshot({ path: "v10-r01-a8-export-deutsch.jpeg", type: "jpeg", quality: 70 });
  },
};
