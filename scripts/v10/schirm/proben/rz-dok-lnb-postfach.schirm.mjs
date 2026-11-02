// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — LE BAUSTELLEN-POSTFACH SE TÉLÉCHARGE EN ENTIER
//  (profil lnb, preuve n°8 du développeur, 11.09.2026).
//
//  CE QU'ELLE PROUVE : « ⬇ Postfach herunterladen (N) » dépose une VRAIE
//  archive (signature « PK\x03\x04 »), qui contient « 000_Inhaltsverzeichnis.pdf »,
//  et dont l'inventaire porte une DATE sur chaque ligne « Tankbeleg » — pas
//  un « — ».
//
//  POURQUOI CETTE DERNIÈRE MESURE EXISTE (lu dans le code, BaustellenPostfach.jsx) :
//  `postfachKraftstoff` (dateien/logic.js l.244) ne rend PAS de `ts`. L'écran
//  lisait `b.ts` — `undefined` sur CHAQUE Tankbeleg — et l'inventaire affichait
//  « — » dans sa colonne Datum sans que rien ne le signale, parce que les
//  lignes LN, elles, portaient une date : la colonne n'était donc jamais
//  « vide sur toute la liste » et échappait à l'avertissement de `tabelleAus`
//  (logic.js l.300). C'est le garde-fou qui cache le manque, en plus petit.
//
//  LE LAUF DU 11.09 À 17 h 36 A RENDU ROUGE, ET IL AVAIT RAISON DEUX FOIS.
//   ① L'APP. Le correctif du matin est allé chercher l'horodatage à SA source,
//     le magasin du carburant — et il y a lu `x.ts`, c'est-à-dire le MÊME champ
//     absent, un cran plus loin : un Beleg porte `createdAt` (kraftstoff/
//     repository.js : `belegEinreichen`, `belegFreigeben`,
//     `tankbelegDirektAnlegen`), jamais `ts` ; les `ts` de ce magasin
//     appartiennent aux révisions et aux Zuordnungen. La date vient désormais
//     de `datumVon` (dokumentation/logic.js), la règle de la maison pour « le
//     premier champ de date renseigné d'un enregistrement » — ts · datum · am ·
//     erstelltAm · createdAt · … · von. Un banc le verrouille sans navigateur :
//     src/modules/dateien/__tests__/agenten-11-09-tankbeleg-datum-im-postfach.test.js.
//   ② L'INSTRUMENT. `itemsNach` prenait l'item qui suit « Tankbeleg » ; entre
//     deux cellules, jsPDF-autotable émet un item de séparation qui ne contient
//     qu'une espace. Le rapport disait donc « dates lues : [""] » là où la pièce
//     portait « — » : le défaut était réel, la mesure ne le NOMMAIT pas. Les
//     items blancs sont écartés, et la recette relève maintenant les quatre
//     cellules qui suivent l'Art — de quoi relire la ligne entière.
//  La recette relit exactement cela, DANS le PDF.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · App.jsx l.1967 : groupe « PLANUNG », entrée « Baustellen-Postfach »
//     (vue `postfach`, au socle `STATS_BASE` — donc offerte au profil lnb).
//   · BaustellenPostfach.jsx l.917-934 : le chantier se choisit dans un
//     `select.inp.w-text` (label « 🗂 Baustelle »), avec un champ de recherche
//     à côté ; l.958-960 : le bouton du module y est monté avec
//     `stuecke={postfachStuecke}` — LN (l.549), Tankbelege (l.567, `art:
//     tt("Tankbeleg")`), photos (l.573).
//   · DokumentationBereich.jsx#PostfachDownload l.213-245 : le bouton porte
//     « ⬇ Postfach herunterladen » + « (N) » quand N > 0, et il est
//     `disabled={busy || !anzahl}` — un Postfach vide n'offre RIEN à cliquer,
//     ce n'est pas une panne. Le toast de succès : « ✓ Postfach heruntergeladen
//     — N Datei(en) », plus « · N ohne Datei im Speicher » s'il en manque.
//   · repository.js#postfachArchiv l.638 : l'inventaire part AVEC l'archive
//     sous le nom « 000_Inhaltsverzeichnis.pdf » ; le nom de l'archive est
//     « Josan_Postfach_Baustelle_<titre>_<jour>.zip » ; chaque pièce est
//     renommée `NNN_<nom>` (logic.js#archivName l.540) ; l'acte est journalisé
//     « postfach_heruntergeladen » avec le rôle de celui qui l'emporte.
//   · logic.js#postfachVerzeichnis l.560 : les colonnes de l'inventaire sont
//     Nr. · Datei · Art · Datum · Hinterlegt von · Bemerkung — dans cet ordre.
//     C'est pourquoi la recette lit l'item de texte qui SUIT « Tankbeleg » :
//     dans un tableau jsPDF-autotable, une cellule est un item, ligne à ligne.
//   · zip.js : l'archive est écrite par `fflate` quand elle répond, sinon par
//     l'écrivain « stored » de la maison. La recette lit donc avec `fflate`
//     (présente en node_modules, 0.8.3) et retombe sur le répertoire central
//     lu à la main — jamais « illisible » là où la maison a su écrire.
//
//  CE QU'ELLE ÉCRIT DANS LE MONDE : rien du métier. Le téléchargement
//  journalise « Postfach heruntergeladen » — c'est la trace de l'acte, voulue
//  par le module, et c'est elle que la preuve n°9 relit au Verlauf.
//
//  Se joue sous profil-vt2609-lnb, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-lnb
//      --filtre rz-dok-lnb-postfach
// ============================================================
import {
  WORTE, anfangRolle, naviZu, klickSelektor, feldSetzen, toastsHolen,
  fangeDownload, ablage, zipLesen, ausZipSchreiben, pdfLesen, itemsNach,
  enthaelt, warten,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "LN-Management";
const DATUM_RE = /^\d{2}\.\d{2}\.\d{4}$/;

//  AUDIT DU 08.10.2026 (lot 2), relu dans BaustellenPostfach.jsx : le
//  sélecteur « 🗂 Baustelle » est une JosanWahl depuis la clause 459
//  (`<JosanWahl className="inp w-text">` dans `.plan-toolbar label.lbl`).
//  `select.inp` n'existe plus : la recette rendait « aucun sélecteur » sur un
//  écran qui en offrait un. Ses lignes ne vivent dans le DOM que feuille
//  ouverte ; la valeur interne (la clé du chantier) n'y est pas, on vise donc
//  une ligne par son RANG, et on relit le bouton après le choix.
/** Le bouton de la liste des chantiers, ouvert (`auf` vrai) ou refermé. */
const baustellenKnopf = (page, auf) => page.evaluate((auf) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const l = [...document.querySelectorAll(".plan-toolbar label.lbl")]
    .find((x) => x.querySelector(".jw-knopf") && /Baustelle/i.test(n(x.textContent)));
  const k = l ? l.querySelector(".jw-knopf") : null;
  if (!k || k.disabled) return null;
  if ((k.getAttribute("aria-expanded") === "true") !== auf) { k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); }
  return n((k.querySelector(".jw-wert") || {}).textContent);
}, auf);

/** Les chantiers offerts par le sélecteur de l'écran (`value` = rang). */
const baustellenLesen = async (page) => {
  const vorher = await baustellenKnopf(page, true);
  if (vorher === null) return null;
  await warten(300);
  const texte = await page.evaluate(() => [...document.querySelectorAll(".jw-blatt .jw-zeile")]
    .map((z) => String((z.querySelector(".jw-zeile-t") || z).textContent || "").replace(/\s+/g, " ").trim()));
  await baustellenKnopf(page, false);
  await warten(200);
  return { anzahl: texte.length, gewaehlt: vorher,
    optionen: texte.map((text, i) => ({ value: i, text })).filter((o) => o.text && o.text !== "Keine Treffer") };
};

/** Le bouton du Postfach, tel que l'écran le rend en ce moment. */
const knopfLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll("button")].find((x) => /Postfach herunterladen|Postfach/i.test(n(x.innerText)) && /⬇/.test(n(x.innerText)));
  if (!b) return null;
  const m = /\((\d+)\)/.exec(n(b.innerText));
  return { text: n(b.innerText), aus: !!b.disabled, anzahl: m ? Number(m[1]) : 0, titel: n(b.getAttribute("title")) };
});

/** Le chantier posé dans le sélecteur, par son rang ; vrai seulement si le
 *  bouton relit ensuite le texte de la ligne choisie. */
const baustelleWaehlen = async (page, value) => {
  if ((await baustellenKnopf(page, true)) === null) return false;
  await warten(300);
  const text = await page.evaluate((i) => {
    const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")][i];
    if (!z || z.disabled) return null;
    const t = String((z.querySelector(".jw-zeile-t") || z).textContent || "").replace(/\s+/g, " ").trim();
    z.click();
    return t;
  }, value);
  if (text === null) { await baustellenKnopf(page, false); return false; }
  await warten(1800);
  const gelesen = await baustellenKnopf(page, false);
  return gelesen === text;
};

export const probe = {
  nom: "rz-dok-lnb-postfach",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuve 8 : l'archive du Baustellen-Postfach, son inventaire, et la date des Tankbelege",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    const nav = await naviZu(page, o, "PLANUNG", WORTE.menuPostfach);
    o.mesure("navigation", nav);
    o.ok(nav.ok, `écran « PLANUNG › ${WORTE.menuPostfach} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await warten(2500);

    const baustellen = await baustellenLesen(page);
    o.mesure("baustellen", baustellen);
    o.ok(!!baustellen && baustellen.optionen.length > 0,
      `le sélecteur de chantier offre des entrées (lu : ${baustellen ? baustellen.optionen.length : "aucun sélecteur"})`);
    if (!baustellen || !baustellen.optionen.length) return;

    // ---------- quel Postfach porte quelque chose ? ----------
    const balayage = [];
    for (const opt of baustellen.optionen) {
      if (!(await baustelleWaehlen(page, opt.value))) { balayage.push({ ...opt, fehler: "sélecteur non posé" }); continue; }
      const k = await knopfLesen(page);
      balayage.push({ value: opt.value, text: opt.text, knopf: k });
    }
    o.mesure("postfaecher", balayage);
    const mitStuecken = balayage.filter((b) => b.knopf && b.knopf.anzahl > 0 && !b.knopf.aus)
      .sort((x, y) => y.knopf.anzahl - x.knopf.anzahl);
    if (!mitStuecken.length) {
      o.ohneMessung(`aucun des ${balayage.length} chantiers n'a de pièce dans son Postfach : le bouton est`
        + " désactivé par construction (disabled = busy ou anzahl nul, DokumentationBereich.jsx l.240) et il n'y a"
        + ` rien à télécharger. Comptes lus : ${JSON.stringify(balayage.map((b) => b.text + ": " + (b.knopf ? b.knopf.anzahl : "?")).slice(0, 10))}`);
      return;
    }
    const ziel = mitStuecken[0];
    o.mesure("gewaehltes_postfach", ziel);
    o.ok(await baustelleWaehlen(page, ziel.value), `le chantier « ${ziel.text} » est ouvert (${ziel.knopf.anzahl} pièce(s))`);
    await warten(1200);

    const knopf = await knopfLesen(page);
    o.mesure("knopf", knopf);
    o.ok(!!knopf && !knopf.aus, `le bouton « ⬇ ${WORTE.postfachKnopf} (${ziel.knopf.anzahl}) » est actif (lu : « ${knopf && knopf.text} »)`);
    o.ok(!!knopf && enthaelt(knopf.text, WORTE.postfachKnopf),
      `le bouton porte son libellé et son compte (lu : « ${knopf && knopf.text} »)`);

    // ---------- le téléchargement ----------
    await toastsHolen(page).catch(() => []);
    const ordner = ablage("lnb-postfach");
    const fang = await fangeDownload(page, o, {
      ordner, mindestens: 1, sekunden: 180,
      tun: () => klickSelektor(page, "button", { text: WORTE.postfachKnopf }),
    });
    o.mesure("download", fang);
    o.ok(fang.ok, `le .zip arrive dans ${ordner}${fang.ok ? ` en ${fang.dauer_s}s` : " — " + fang.grund + " · toasts : " + JSON.stringify(fang.toasts)}`);
    if (!fang.ok) return;

    const datei = fang.dateien[0];
    o.mesure("datei", datei);
    o.ok(/^Josan_Postfach_Baustelle_.*\.zip$/.test(datei.name),
      `le fichier porte le nom que la porte promet (lu : « ${datei.name} »)`);
    const toastOk = (fang.toasts || []).some((t) => enthaelt(t.text, WORTE.postfachToast));
    o.mesure("toasts_nach_download", fang.toasts);
    o.ok(toastOk, `le toast « ✓ ${WORTE.postfachToast} — N ${"Datei(en)"} » paraît (lu : ${JSON.stringify((fang.toasts || []).map((t) => t.text))})`);

    // ---------- l'archive ----------
    const zip = await zipLesen(`${ordner}/${datei.name}`);
    o.mesure("zip", { groesse: zip.groesse, pk: zip.pk, motor: zip.motor, namen: zip.namen, fehler: zip.fehler });
    o.ok(zip.pk, `l'archive commence par la signature « PK\\x03\\x04 » (lu : ${zip.pk}, ${zip.groesse} octets)`);
    o.ok((zip.namen || []).includes(WORTE.verzeichnisDatei),
      `l'archive contient « ${WORTE.verzeichnisDatei} » (entrées : ${JSON.stringify(zip.namen)})`);
    o.ok((zip.namen || []).length >= 2,
      `l'archive porte l'inventaire ET au moins une pièce (lu : ${(zip.namen || []).length} entrées pour ${ziel.knopf.anzahl} pièce(s) annoncée(s) — une pièce dont le binaire a disparu reste une LIGNE de l'inventaire, jamais un fichier vide)`);

    // ---------- l'inventaire, et la colonne Datum des Tankbelege ----------
    const pfad = ausZipSchreiben(zip, WORTE.verzeichnisDatei, ordner);
    o.mesure("verzeichnis_pfad", pfad);
    if (!pfad) {
      o.ohneMessung(`l'inventaire n'a pas pu être extrait (moteur de lecture « ${zip.motor} ») :`
        + " son contenu n'est pas mesuré, seul son NOM l'est.");
      return;
    }
    const lu = await pdfLesen(pfad);
    o.mesure("verzeichnis_pdf", { groesse: lu.groesse, kopf: lu.kopf, seiten: lu.seitenZahl || 0, fehler: lu.fehler,
      textAnfang: String(lu.text || "").slice(0, 500) });
    o.ok(lu.kopf.slice(0, 4) === "%PDF", `l'inventaire est un vrai PDF (en-tête « ${lu.kopf} »)`);
    if (lu.fehler) { o.ok(false, `le texte de l'inventaire se lit (pdfjs) — ${lu.fehler}`); return; }
    o.ok(enthaelt(lu.text, WORTE.verzeichnisTitel),
      `l'inventaire porte son tableau « ${WORTE.verzeichnisTitel} »`);

    const tankzeilen = itemsNach(lu, WORTE.tankbeleg);
    o.mesure("tankbeleg_zeilen", tankzeilen);
    if (!tankzeilen.length) {
      o.ohneMessung(`ce Postfach ne porte aucune ligne « ${WORTE.tankbeleg} » : la colonne Datum des Tankbelege`
        + ` n'a rien à dire ici. Arts lus dans l'inventaire : ${JSON.stringify([...new Set((lu.seiten || []).flat())].slice(0, 25))}`);
      return;
    }
    const ohneDatum = tankzeilen.filter((z) => !z.danach || !DATUM_RE.test(String(z.danach).trim()));
    o.mesure("tankbeleg_ohne_datum", ohneDatum);
    // Le « — » de `tabelleAus` est le mot de la cellule VIDE : le nommer à part
    // sépare « la date manque » de « je ne lis pas la bonne colonne ».
    const nurStrich = ohneDatum.filter((z) => String(z.danach || "").trim() === "—").length;
    o.ok(ohneDatum.length === 0,
      `la colonne Datum est renseignée sur les ${tankzeilen.length} ligne(s) « ${WORTE.tankbeleg} » de l'inventaire`
      + ` (dates lues : ${JSON.stringify(tankzeilen.map((z) => z.danach))}`
      + ` ; lignes entières : ${JSON.stringify(tankzeilen.map((z) => z.zellen))}`
      + (nurStrich
        ? ` ; ${nurStrich} cellule(s) à « — » : c'est le mot de la cellule VIDE (tabelleAus), donc la date du Beleg n'est pas arrivée jusqu'à la pièce — le défaut du 11.09 revenu`
        : "")
      + ")");
  },
};
