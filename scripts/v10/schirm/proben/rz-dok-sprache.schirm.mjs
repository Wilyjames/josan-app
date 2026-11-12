// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — L'ÉCRAN DE LA DOCUMENTATION PARLE LA LANGUE
//  DE CELUI QUI LE REGARDE (preuve n°10 du développeur, 11.09.2026).
//
//  CE QU'ELLE PROUVE : sous une langue qui n'est pas l'allemand, le titre et
//  le sous-titre de l'écran sont traduits, et il ne reste AUCUN allemand
//  résiduel — mesuré comme le développeur l'a demandé : le texte de l'écran
//  ne contient ni le titre allemand ni le mot « Zeitraum ».
//
//  POURQUOI CE N'EST PAS UN COMPTE DE MITARBEITER QUI LA JOUE. La consigne
//  offrait deux voies. Lu dans le monde (`src/__tests__/vt2609/welt/datensatz.json`) :
//  les QUINZE Mitarbeiter portent bien une langue (m01 de, m02 tr, m03 fr,
//  m04 en, m05 de, m06 ro, m07 pl, m08 fr, m09 tr, m10 de, m11 en, m12 ro,
//  m13 pl, m14 de, m15 tr), mais AUCUN des quinze profils de bureau
//  (`profile[]`) n'en porte : le champ `sprache` n'existe pas chez eux. Et
//  l'écran Dokumentation est une vue de DISPOSITION (`roles.js#STATS_BASE`) :
//  la coquille du Mitarbeiter (`.maapp` / `nav.tabbar`) ne l'offre nulle part.
//  Un compte mNN ne peut donc pas atteindre cet écran. On prend la seconde
//  voie que la consigne autorise : un profil de bureau, et le SÉLECTEUR DE
//  LANGUE de l'écran.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · App.jsx l.2964 : au pied du tiroir, `<select className="lang-sel no-print"
//     value={ui.lang||"de"} …>` alimenté par `LANGS` (i18n.js l.7 :
//     de · fr · en · tr · pl · ro) ; l.3035 : le même sélecteur en haut de la
//     barre (`select.mbt-lang.m-dup`), masqué sous petit écran.
//   · App.jsx l.1255 : `setUi` applique la langue ET l'écrit
//     (`spiegelSchreiben("app:ui", v)`). CE QUE CETTE RECETTE ÉCRIT DONC :
//     la clef d'affichage `app:ui` (kollisionsText.js l.47 : « Anzeige-
//     Einstellungen »), deux fois — la langue d'essai, puis la valeur d'AVANT,
//     relue à l'écran. C'est la seule porte que l'application offre pour
//     changer la langue ; aucune donnée de métier n'est touchée, et la remise
//     en état est mesurée (`sprache_zurueck`). Dit ici pour que le pupitre le
//     sache : c'est le seul écart de ce jeu de recettes à la règle « aucune
//     écriture hors envoi et hors droit ».
//   · i18n.js l.2743 `setActiveLang` pose aussi `document.documentElement.lang`
//     (n°348) : la recette le mesure, sans en faire un verdict.
//   · i18n.auto.js (section fr) porte les trois mots qui comptent :
//     « DOKUMENTATION DER ABTEILUNG » → « DOCUMENTATION DU SERVICE »,
//     « Zeitraum » → « Période », et le long sous-titre « Alles, was in diesem
//     Zeitraum getan wurde: … » → « Tout ce qui a été fait pendant cette
//     période : … ». Sans cette dernière entrée, le mot « Zeitraum » resterait
//     à l'écran par le sous-titre : c'est exactement ce que la mesure attrape.
//   · CE QUI NE SE TRADUIT PAS, ET C'EST VOULU : le nom du fichier
//     (`dokuDateiname`, logic.js l.238 — « une pièce, pas un affichage » ;
//     `tagLabel` l.113 reste allemand à dessein). La recette vérifie qu'il ne
//     bouge pas d'une langue à l'autre.
//
//  Se joue sous profil-vt2609-verwaltung (ou tout autre profil de bureau,
//  `JOSAN_V10_DOK_ROLLE`), horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-verwaltung
//      --filtre rz-dok-sprache
// ============================================================
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen, schreibungenAbwarten,
  enthaelt, warten,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = process.env.JOSAN_V10_DOK_ROLLE || "Verwaltung";
/** La langue d'essai. « fr » parce que le monde y a deux hommes (m03, m08) et
 *  que le dictionnaire fr porte les trois entrées qui comptent. */
const PROBE_SPRACHE = process.env.JOSAN_V10_DOK_SPRACHE || "fr";

//  AUDIT DU 08.10.2026 (lot 2), relu dans App.jsx. Depuis le 12.09 (ordre de
//  le propriétaire) la langue ne se règle plus au pied du tiroir mais dans la barre
//  du haut, et depuis la clause 459 ce sélecteur est une JosanWahl
//  (`<JosanWahl className="mbt-lang">`, options LANGS de i18n.js :
//  « Deutsch », « Français », …). `select.lang-sel` et `select.mbt-lang`
//  n'existent plus : la recette ne trouvait aucun sélecteur. PIÈGE ÉVITÉ :
//  la classe `lang-sel` est encore portée par le sélecteur de POLICE
//  (`lang-sel schrift-sel`) ; viser `.lang-sel` aurait changé la police au
//  lieu de la langue. On vise `.jw.mbt-lang`, et l'ancien `select.lang-sel`
//  ne reste qu'en repli s'il revenait. La valeur interne d'une option
//  JosanWahl n'est pas dans le DOM : le code de langue se déduit du libellé,
//  par la table de la maison recopiée ici.
const LANG_LABEL = { de: "Deutsch", fr: "Français", en: "English", tr: "Türkçe", pl: "Polski", ro: "Română" };
const codeVon = (label) => Object.keys(LANG_LABEL).find((k) => LANG_LABEL[k] === String(label || "").trim()) || null;

/** Le bouton de langue de la barre du haut, ouvert (`auf` vrai) ou refermé.
 *  Rend le libellé affiché, ou null s'il manque. */
const sprachKnopf = (page, auf) => page.evaluate((auf) => {
  const k = document.querySelector(".jw.mbt-lang .jw-knopf");
  if (!k) return null;
  if ((k.getAttribute("aria-expanded") === "true") !== auf) k.click();
  return String((k.querySelector(".jw-wert") || {}).textContent || "").trim();
}, auf);

/** Le sélecteur de langue de la maison (barre du haut). */
const spracheLesen = async (page) => {
  const nativ = await page.evaluate(() => {
    const s = document.querySelector("select.lang-sel") || document.querySelector("select.mbt-lang");
    if (!s) return null;
    return { wert: s.value, wo: s.className, angeboten: [...s.options].map((o) => o.value),
      htmlLang: document.documentElement ? document.documentElement.lang : null };
  });
  if (nativ) return nativ;
  const label = await sprachKnopf(page, true);
  if (label === null) return null;
  await warten(300);
  const texte = await page.evaluate(() => [...document.querySelectorAll(".jw-blatt .jw-zeile")]
    .map((z) => String((z.querySelector(".jw-zeile-t") || z).textContent || "").trim()));
  await sprachKnopf(page, false);
  await warten(200);
  return {
    wert: codeVon(label),
    wo: "jw mbt-lang",
    angeboten: texte.map(codeVon).filter(Boolean),
    htmlLang: await page.evaluate(() => (document.documentElement ? document.documentElement.lang : null)),
  };
};

const spracheSetzen = async (page, wert) => {
  const nativ = await page.evaluate((w) => {
    const s = document.querySelector("select.lang-sel") || document.querySelector("select.mbt-lang");
    if (!s) return null;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(s, w);
    s.dispatchEvent(new Event("change", { bubbles: true }));
    return s.value === w;
  }, wert);
  if (nativ !== null) { await warten(2500); return nativ; }
  const ziel = LANG_LABEL[wert];
  if (!ziel || (await sprachKnopf(page, true)) === null) return false;
  await warten(300);
  const geklickt = await page.evaluate((ziel) => {
    const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")]
      .find((x) => String((x.querySelector(".jw-zeile-t") || x).textContent || "").trim() === ziel);
    if (!z) return false;
    z.click();
    return true;
  }, ziel);
  if (!geklickt) { await sprachKnopf(page, false); return false; }
  await warten(2500);
  return (await sprachKnopf(page, false)) === ziel;
};

export const probe = {
  nom: "rz-dok-sprache",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuve 10 : l'écran traduit, sans allemand résiduel",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    const nav = await zumDokumentation(page, o);
    o.ok(nav.ok, `écran « ${WORTE.menuGruppe} › ${WORTE.menuEintrag} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;

    // ---------- l'écran en allemand, pour avoir un avant ----------
    const deutsch = await schirmLesen(page);
    o.mesure("schirm_deutsch", deutsch);
    if (!deutsch) { o.ok(false, "la section 📘 de la Dokumentation est rendue"); return; }
    o.ok(deutsch.titel === WORTE.titel, `en allemand le titre est « ${WORTE.titel} » (lu : « ${deutsch.titel} »)`);
    o.ok(enthaelt(deutsch.volltext, WORTE.zeitraum), `en allemand l'écran porte bien le mot « ${WORTE.zeitraum} »`);

    const vorher = await spracheLesen(page);
    o.mesure("sprache_vorher", vorher);
    o.ok(!!vorher, "le sélecteur de langue de la maison est là (JosanWahl `.mbt-lang`, barre du haut)");
    if (!vorher) return;
    o.ok((vorher.angeboten || []).includes(PROBE_SPRACHE),
      `la langue d'essai « ${PROBE_SPRACHE} » est offerte (lu : ${JSON.stringify(vorher.angeboten)})`);

    // ---------- la langue d'essai ----------
    let zurueck = null;
    try {
      o.ok(await spracheSetzen(page, PROBE_SPRACHE), `la langue passe à « ${PROBE_SPRACHE} »`);
      await warten(1500);
      const anders = await schirmLesen(page);
      const lang = await spracheLesen(page);
      o.mesure("schirm_fremdsprache", anders);
      o.mesure("html_lang", lang && lang.htmlLang);
      o.ok(!!anders, "l'écran se rend toujours dans l'autre langue");
      if (anders) {
        o.ok(anders.titel === WORTE.frTitel,
          `le titre est traduit : « ${WORTE.frTitel} » (lu : « ${anders.titel} »)`);
        o.ok(enthaelt(anders.volltext, WORTE.frZeitraum),
          `le mot « ${WORTE.frZeitraum} » remplace « ${WORTE.zeitraum} » (sous-titre et libellés)`);
        o.ok(!enthaelt(anders.volltext, WORTE.titel),
          `aucun allemand résiduel ① : le texte de l'écran ne contient plus « ${WORTE.titel} »`);
        o.ok(!enthaelt(anders.volltext, WORTE.zeitraum),
          `aucun allemand résiduel ② : le texte de l'écran ne contient plus « ${WORTE.zeitraum} »`
          + ` (c'est le sous-titre « Alles, was in diesem Zeitraum getan wurde: … » qui le porterait ;`
          + ` texte lu : « ${String(anders.volltext || "").slice(0, 300)} »)`);
        o.ok(anders.untertitel !== deutsch.untertitel,
          `le sous-titre a bien changé de langue (lu : « ${String(anders.untertitel || "").slice(0, 120)} »)`);
        const boutons = [anders.knoepfe && anders.knoepfe.anzeigen, anders.knoepfe && anders.knoepfe.pdf]
          .filter(Boolean).map((k) => k.text);
        o.mesure("knoepfe_fremdsprache", boutons);
        o.ok(boutons.some((t) => enthaelt(t, WORTE.frAnzeigen)) || boutons.some((t) => enthaelt(t, WORTE.frPdf)),
          `les boutons aussi sont traduits (lu : ${JSON.stringify(boutons)})`);
        // Ce qui NE doit PAS bouger : le nom du fichier est une pièce, pas un affichage.
        o.mesure("dateiname_fremdsprache", anders.dateiname);
        o.ok(anders.dateiname === deutsch.dateiname,
          `le nom du fichier ne change pas avec la langue (« ${deutsch.dateiname} » → « ${anders.dateiname} »)`);
        // Mesure sans verdict : la puce du rôle (`DROLE_LABEL[drole]`) est rendue
        // SANS tt() dans le composant — elle reste donc en allemand par construction.
        o.mesure("rollen_chip_fremdsprache", anders.rollenChip);
      }
    } finally {
      // ---------- le nettoyage : la langue d'avant, et on le PROUVE ----------
      const rendu = await spracheSetzen(page, vorher.wert);
      await warten(1200);
      const wieder = await schirmLesen(page);
      zurueck = { gesetzt: rendu, wert: (await spracheLesen(page) || {}).wert, titel: wieder && wieder.titel };
      o.mesure("sprache_zurueck", zurueck);
      o.ok(rendu && wieder && wieder.titel === WORTE.titel,
        `la langue d'avant est rendue (« ${vorher.wert} ») et l'écran redit « ${WORTE.titel} » (lu : « ${wieder && wieder.titel} »)`);
      const ruhe = await schreibungenAbwarten(page, 90);
      o.mesure("schreibungen_abgewartet", ruhe);
      o.ok(ruhe.ok, `l'écriture de la préférence d'affichage est partie avant de rendre la main (${ruhe.sekunden}s)`);
    }
  },
};
