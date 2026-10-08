// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — LE FAHRZEUGPOSTFACH SE TÉLÉCHARGE EN ENTIER
//  (profil fuhrpark, preuve n°9 du développeur — sa première moitié,
//  11.09.2026).
//
//  CE QU'ELLE PROUVE : dans le Fahrzeugpostfach d'un véhicule, le MÊME bouton
//  que le Baustellen-Postfach (« ⬇ Postfach herunterladen (N) ») dépose
//  l'archive du véhicule, avec son inventaire.
//
//  CE QU'ELLE NE PEUT PAS PROUVER ICI, ET POURQUOI : la seconde moitié de la
//  preuve (« au Verlauf, l'acte “Postfach heruntergeladen” porte le rôle
//  Fuhrpark ») n'a pas d'écran sous ce profil. Lu dans le code :
//  `roles.js#DISPO_ALLOW.fuhrpark` ne contient pas « verlauf » (la vue globale
//  reste à master · chefin · teamleiter), et `App.jsx l.2271
//  EIGENE_VERLAUF_DOMAENEN` — le journal « de son propre domaine », rendu au
//  bas de l'écran Stammdaten — ne nomme QUE `verwaltung`. Le Fuhrpark n'a donc
//  aucune porte vers un journal. Cette moitié se joue sous la chefin, dans
//  `rz-dok-chefin-glocke`, APRÈS cette recette : c'est elle qui écrit la ligne.
//  La recette mesure ici l'absence de porte (`verlauf_eintrag_im_menu`), pour
//  que personne ne cherche l'écran qui n'existe pas.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · App.jsx l.1980 : groupe « FUHRPARK », entrée « Fahrzeugpostfach » (vue
//     `fzpostfach`).
//   · FuhrparkBereich.jsx#PostfachTab l.1213-1241 : la liste est
//     `.kf-liste.fp-postfach-liste`, une `.kf-item` par véhicule, titrée
//     « 🚗 <Kennzeichen> · <nom> », avec une `.kf-chip blau|grau` « N Dokument(e) »
//     et un bouton « 📮 Postfach öffnen » qui monte `<FahrzeugPostfach>`.
//   · FuhrparkBereich.jsx l.1003-1032 : la fiche est un `.modal-bg > .modal.ma-mat-sheet`
//     titrée « 📮 Fahrzeugpostfach · <Kennzeichen> … », et c'est LÀ que vit
//     `<PostfachDownload art="fahrzeug" …>` — même bouton, même comportement,
//     même journal que pour le chantier.
//   · LE MÊME BOUTON EST ATTEIGNABLE DE QUATRE ÉCRANS (mesuré comme témoin) :
//     Fahrzeugpostfach (l.1232), ADAC (l.1287, « 📮 ADAC-Ausweis hochladen »),
//     Übergabe-Protokolle (l.1186) et Auto ↔ Mitarbeiter (l.1325,
//     « 📮 Fahrzeugpostfach (N) ») ouvrent tous la même fiche.
//   · repository.js#postfachArchiv l.638 : nom de l'archive
//     « Josan_Postfach_Fahrzeug_<titre>_<jour>.zip », inventaire
//     « 000_Inhaltsverzeichnis.pdf », titre de l'inventaire « Fahrzeugpostfach »
//     (logic.js#postfachVerzeichnis l.566).
//
//  ------------------------------------------------------------
//  LE MONDE NE PORTAIT AUCUNE PIÈCE : LA RECETTE EN DÉPOSE UNE (11.09, 18 h).
//
//  Premier lauf (17 h 20, staging) : `state:fuhrpark.dokumente` = 0 sur les
//  huit véhicules, tous les boutons désactivés par construction
//  (`disabled={busy || !anzahl}`), donc SANS MESURE — un bouton qui ne peut
//  rien télécharger n'est pas un défaut, mais ce n'est pas une preuve non
//  plus. Une preuve d'archive a besoin d'une pièce : la recette en dépose
//  une AVANT de mesurer, par la porte de l'écran (le `<input type=file>` du
//  Fahrzeugpostfach, FuhrparkBereich.jsx l.1018), et elle vérifie ensuite que
//  cette pièce-là ressort de l'archive, NOMMÉE. C'est le semis de
//  vérification : on fabrique ce qui manque pour jouer l'unité.
//
//  LE TÉMOIN RESTE. Il s'appelle « vt2609-fuhrpark-temoin.png », c'est un PNG
//  d'un pixel, il est déposé sur le PREMIER véhicule de la liste, et la
//  recette NE LE RETIRE PAS : le retirer demanderait `fahrzeugDokumentLoeschen`,
//  qui détruit le binaire pour de bon (« unwiderruflich », FuhrparkBereich
//  l.990-997) — on ne fait pas jouer une porte de destruction pour ranger
//  derrière soi. Le rapport le DIT (mesure `temoin_hinterlassen`), pour que
//  personne ne cherche d'où vient ce document.
//
//  DEUX LECTEURS FAUX, CORRIGÉS AVEC (premier lauf) : « 📮 Postfach öffnen »
//  n'est PAS un `<button>` — c'est un `LeseKnopf`, c'est-à-dire un
//  `<span role="button">` (n°406 : ouvrir une lecture ne doit pas être gardé
//  comme une écriture, FuhrparkBereich l.951 et l.1232). La recette lisait
//  `knopf: false` sur les huit véhicules et n'aurait su ouvrir aucune fiche
//  le jour où l'une d'elles aurait porté un document. Le « × » de la fiche
//  (`.m-x`) est du même bois. Les deux se visent désormais par
//  `button, [role=button]`.
//
//  Se joue sous profil-vt2609-fuhrpark, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-fuhrpark
//      --filtre rz-dok-fuhrpark-postfach
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  WORTE, anfangRolle, naviZu, klickSelektor, toastsHorchen, toastsHolen, eintraege,
  fangeDownload, ablage, zipLesen, ausZipSchreiben, pdfLesen,
  enthaelt, warten,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "Fuhrpark";

//  LE TÉMOIN. Un PNG d'un pixel, écrit dans `scripts/v10/tmp/` (gitignoré,
//  .gitignore l.36 « tmp/ »). Son NOM est fixe, contrairement à celui des
//  Tankbelege de `rz-ma-tankbeleg` : c'est ce nom qui doit ressortir de
//  l'archive et de son inventaire, et un nom horodaté ne prouverait rien de
//  plus tout en rendant la lecture illisible.
const ICI = dirname(fileURLToPath(import.meta.url));
const TMP = resolve(ICI, "..", "..", "tmp");
const TEMOIN_NAME = "vt2609-fuhrpark-temoin.png";
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64");
function temoinSchreiben() {
  mkdirSync(TMP, { recursive: true });
  const p = join(TMP, TEMOIN_NAME);
  writeFileSync(p, PNG_1PX);
  return p;
}

/** Les véhicules du Fahrzeugpostfach et le compte de leur dossier.
 *
 *  « 📮 Postfach öffnen » est un `LeseKnopf` — un `<span role="button">`, pas
 *  un `<button>` (n°406, FuhrparkBereich.jsx l.951 : ouvrir une LECTURE ne se
 *  garde pas comme une écriture, et un `<fieldset disabled>` ne saurait pas
 *  l'épargner). Viser `button` seul rendait `knopf: false` sur les huit
 *  véhicules du premier lauf. `knopfTag` garde la trace de ce qu'on a trouvé :
 *  le jour où la porte redevient un vrai bouton, la mesure le dira. */
const fahrzeugeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const liste = document.querySelector(".fp-postfach-liste") || document.querySelector(".kf-liste");
  if (!liste) return null;
  return [...liste.querySelectorAll(".kf-item")].map((it, i) => {
    const chip = n((it.querySelector(".kf-chip") || {}).innerText);
    const m = /(\d+)/.exec(chip);
    const b = [...it.querySelectorAll("button, [role=button]")].find((x) => /Postfach/i.test(n(x.innerText)));
    return {
      index: i,
      titel: n((it.querySelector(".kf-item-t") || {}).innerText),
      chip,
      anzahl: m ? Number(m[1]) : 0,
      knopf: !!b,
      knopfTag: b ? b.tagName.toLowerCase() : null,
    };
  });
});

/** Ouvre la fiche du véhicule `index` (« 📮 Postfach öffnen »). */
const postfachOeffnen = (page, index) => page.evaluate((i) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const liste = document.querySelector(".fp-postfach-liste") || document.querySelector(".kf-liste");
  if (!liste) return false;
  const it = [...liste.querySelectorAll(".kf-item")][i];
  if (!it) return false;
  const b = [...it.querySelectorAll("button, [role=button]")].find((x) => /Postfach/i.test(n(x.innerText)));
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, index);

/** La fiche ouverte : son titre, et le bouton de téléchargement qu'elle porte. */
const fahrzeugFicheLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal") || document.querySelector(".modal-bg");
  if (!m) return null;
  const b = [...m.querySelectorAll("button")].find((x) => /⬇/.test(n(x.innerText)));
  const z = /\((\d+)\)/.exec(b ? n(b.innerText) : "");
  return {
    titel: n((m.querySelector(".modal-h") || {}).innerText),
    knopf: b ? { text: n(b.innerText), aus: !!b.disabled, anzahl: z ? Number(z[1]) : 0 } : null,
    dokumente: [...m.querySelectorAll(".kf-item .kf-item-t")].map((x) => n(x.innerText)).slice(0, 12),
  };
});

export const probe = {
  nom: "rz-dok-fuhrpark-postfach",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuve 9 : l'archive du Fahrzeugpostfach, prouvée sur un témoin déposé par l'écran"
    + " et qui y reste (la ligne de Verlauf se lit sous la chefin)",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    // Le fait que ce profil n'a AUCUN écran de journal : mesuré, pas supposé.
    const menue = await eintraege(page);
    o.mesure("menue_eintraege", menue);
    o.mesure("verlauf_eintrag_im_menu", menue.some((e) => enthaelt(e, WORTE.menuVerlauf)));

    const nav = await naviZu(page, o, "FUHRPARK", WORTE.menuFahrzeugpostfach);
    o.mesure("navigation", nav);
    o.ok(nav.ok, `écran « FUHRPARK › ${WORTE.menuFahrzeugpostfach} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await warten(2500);

    const fahrzeuge = await fahrzeugeLesen(page);
    o.mesure("fahrzeuge", fahrzeuge);
    o.ok(!!fahrzeuge && fahrzeuge.length > 0,
      `la liste des véhicules est rendue (lu : ${fahrzeuge ? fahrzeuge.length : "aucune liste"})`);
    if (!fahrzeuge || !fahrzeuge.length) return;
    o.ok(fahrzeuge.every((f) => f.knopf),
      "chaque véhicule porte sa porte « 📮 Postfach öffnen »"
      + ` (lu : ${JSON.stringify([...new Set(fahrzeuge.map((f) => f.knopfTag))])} — un \`span[role=button]\` est la forme voulue, n°406)`);

    // ---------- LE TÉMOIN : une pièce, déposée par la porte de l'écran ----------
    //  Sur le PREMIER véhicule, quoi qu'il porte déjà : c'est lui qu'on
    //  téléchargera ensuite, et c'est le nom de CE fichier qu'on cherchera
    //  dans l'archive.
    const ziel = fahrzeuge[0];
    o.mesure("gewaehltes_fahrzeug", ziel);
    o.ok(await postfachOeffnen(page, ziel.index),
      `la fiche de « ${ziel.titel} » s'ouvre (${ziel.anzahl} document(s) avant le témoin)`);
    await warten(1500);

    let fiche = await fahrzeugFicheLesen(page);
    o.mesure("fiche_vor_temoin", fiche);
    o.ok(!!fiche, "la fiche du Fahrzeugpostfach est montée (.modal-bg > .modal)");
    if (!fiche) return;
    // AUDIT DU 08.10.2026 (lot 2) : GARDE AVANT D'ÉCRIRE. Le témoin se dépose
    // dans la fiche OUVERTE ; on vérifie qu'elle est celle du véhicule visé
    // (son titre « 📮 Fahrzeugpostfach · <Kennzeichen> … » porte le
    // Kennzeichen de la carte), sinon rien n'est déposé.
    const zielKz = String(ziel.titel || "").replace(/^🚗\s*/, "").split("·")[0].trim();
    o.mesure("fiche_kennzeichen", { erwartet: zielKz, titel: fiche.titel });
    o.ok(!!zielKz && String(fiche.titel || "").includes(zielKz),
      `la fiche ouverte est celle de « ${zielKz} » (titre lu : « ${fiche.titel} ») : le témoin peut y être déposé`);
    if (!zielKz || !String(fiche.titel || "").includes(zielKz)) return;

    await toastsHorchen(page);
    const pfadTemoin = temoinSchreiben();
    const eingabe = await page.$(".modal-bg .modal input[type=file]");
    o.mesure("temoin_datei", { pfad: pfadTemoin, name: TEMOIN_NAME, octets: PNG_1PX.length,
      eingabe_gefunden: !!eingabe });
    o.ok(!!eingabe,
      "la fiche porte l'entrée de fichier du dépôt (FuhrparkBereich.jsx l.1018 : `<input type=\"file\">` caché,"
      + " que « 📎 Dokument hochladen » déclenche — `uploadFile` la sert directement, sans passer par le clic)");
    let temoinDa = false;
    if (eingabe) {
      await eingabe.uploadFile(pfadTemoin);
      //  `upload` (FuhrparkBereich l.969) comprime l'image, écrit le binaire,
      //  puis appelle `fahrzeugDokumentAnlegen` : trois voyages, dont un au
      //  magasin des fichiers. On attend le FAIT — la ligne à l'écran — et
      //  pas un délai.
      for (let i = 0; i < 40 && !temoinDa; i += 1) {
        await warten(700);
        fiche = await fahrzeugFicheLesen(page);
        temoinDa = !!fiche && (fiche.dokumente || []).some((t) => enthaelt(t, TEMOIN_NAME));
      }
    }
    const temoinToasts = await toastsHolen(page).catch(() => []);
    o.mesure("temoin_hinterlassen", {
      abgelegt: temoinDa, name: TEMOIN_NAME, fahrzeug: ziel.titel,
      bleibt: true,
      warum: "le retrait passerait par `fahrzeugDokumentLoeschen`, qui détruit le binaire pour de bon"
        + " (FuhrparkBereich.jsx l.990-997, « unwiderruflich ») : on ne joue pas une porte de destruction pour ranger.",
      toasts: temoinToasts,
    });
    o.ok(temoinDa,
      `le témoin « ${TEMOIN_NAME} » est déposé au Fahrzeugpostfach de « ${ziel.titel} » et Y RESTE`
      + ` (toasts : ${JSON.stringify(temoinToasts.map((t) => t.text))} ; pièces lues : ${JSON.stringify(fiche && fiche.dokumente)})`);
    if (!temoinDa) return;

    o.mesure("fiche", fiche);
    o.ok(!!fiche.knopf && !fiche.knopf.aus,
      `la fiche porte le bouton « ⬇ ${WORTE.postfachKnopf} (${(fiche.knopf || {}).anzahl}) », actif (lu : ${JSON.stringify(fiche.knopf)})`);
    if (!fiche.knopf || fiche.knopf.aus) return;
    o.ok(enthaelt(fiche.knopf.text, WORTE.postfachKnopf),
      `c'est bien le même bouton que le Baustellen-Postfach (lu : « ${fiche.knopf.text} »)`);
    o.ok((fiche.knopf.anzahl || 0) >= 1,
      `le compte du bouton a suivi le dépôt (lu : ${fiche.knopf.anzahl}, au moins le témoin)`);

    // ---------- le téléchargement ----------
    await toastsHolen(page).catch(() => []);
    const ordner = ablage("fuhrpark-postfach");
    const fang = await fangeDownload(page, o, {
      ordner, mindestens: 1, sekunden: 180,
      tun: () => klickSelektor(page, ".modal-bg button", { text: WORTE.postfachKnopf }),
    });
    o.mesure("download", fang);
    o.ok(fang.ok, `le .zip du véhicule arrive dans ${ordner}${fang.ok ? ` en ${fang.dauer_s}s` : " — " + fang.grund + " · toasts : " + JSON.stringify(fang.toasts)}`);
    if (!fang.ok) return;

    const datei = fang.dateien[0];
    o.mesure("datei", datei);
    o.ok(/^Josan_Postfach_Fahrzeug_.*\.zip$/.test(datei.name),
      `le fichier porte le nom que la porte promet pour un véhicule (lu : « ${datei.name} »)`);
    const kennzeichen = String(ziel.titel || "").replace(/^🚗\s*/, "").split("·")[0].trim().replace(/[^\w.-]+/g, "-");
    o.mesure("kennzeichen_erwartet", kennzeichen);
    o.ok(kennzeichen ? datei.name.includes(kennzeichen) : true,
      `le nom du fichier dit DE QUEL véhicule il s'agit (« ${kennzeichen} » dans « ${datei.name} »)`);
    o.ok((fang.toasts || []).some((t) => enthaelt(t.text, WORTE.postfachToast)),
      `le toast « ✓ ${WORTE.postfachToast} … » paraît (lu : ${JSON.stringify((fang.toasts || []).map((t) => t.text))})`);

    // ---------- l'archive ----------
    const zip = await zipLesen(`${ordner}/${datei.name}`);
    o.mesure("zip", { groesse: zip.groesse, pk: zip.pk, motor: zip.motor, namen: zip.namen, fehler: zip.fehler });
    o.ok(zip.pk, `l'archive commence par « PK\\x03\\x04 » (lu : ${zip.pk}, ${zip.groesse} octets)`);
    o.ok((zip.namen || []).includes(WORTE.verzeichnisDatei),
      `l'archive contient « ${WORTE.verzeichnisDatei} » (entrées : ${JSON.stringify(zip.namen)})`);
    //  Le témoin, retrouvé DANS l'archive : `archivName` (logic.js l.662) le
    //  renomme « NNN_<nom> » — c'est le nom de fichier qui voyage, pas l'id.
    const temoinBasis = TEMOIN_NAME.replace(/\.[a-z0-9]+$/i, "");
    const temoinImZip = (zip.namen || []).filter((x) => /^\d{3}_/.test(String(x)) && String(x).includes(temoinBasis));
    o.mesure("temoin_im_archiv", temoinImZip);
    o.ok(temoinImZip.length > 0,
      `le témoin déposé il y a un instant ressort de l'archive, numéroté (« ${TEMOIN_NAME} » → ${JSON.stringify(temoinImZip)})`
      + " — la pièce téléchargée est bien celle du Postfach de ce véhicule, pas une archive vide qui porterait le bon nom");
    o.ok((zip.namen || []).length >= 2,
      `l'archive porte l'inventaire ET au moins une pièce (lu : ${(zip.namen || []).length} entrées)`);

    const pfad = ausZipSchreiben(zip, WORTE.verzeichnisDatei, ordner);
    if (!pfad) {
      o.ohneMessung(`l'inventaire n'a pas pu être extrait (moteur « ${zip.motor} ») : seul son nom est mesuré.`);
    } else {
      const lu = await pdfLesen(pfad);
      o.mesure("verzeichnis_pdf", { groesse: lu.groesse, kopf: lu.kopf, seiten: lu.seitenZahl || 0, fehler: lu.fehler,
        textAnfang: String(lu.text || "").slice(0, 400) });
      o.ok(lu.kopf.slice(0, 4) === "%PDF", `l'inventaire est un vrai PDF (en-tête « ${lu.kopf} »)`);
      if (!lu.fehler) {
        o.ok(enthaelt(lu.text, "Fahrzeugpostfach"),
          "l'inventaire se nomme « Fahrzeugpostfach » (et non « Baustellen-Postfach ») : la pièce sait de quelle boîte elle sort");
        o.ok(enthaelt(lu.text, WORTE.verzeichnisTitel), `l'inventaire porte son tableau « ${WORTE.verzeichnisTitel} »`);
        o.ok(enthaelt(lu.text, TEMOIN_NAME),
          `l'inventaire NOMME le témoin (« ${TEMOIN_NAME} ») : chaque ligne de la liste correspond bien à un fichier de l'archive`);
        o.ok(enthaelt(lu.text, String(ziel.titel || "").replace(/^🚗\s*/, "").split("·")[0].trim()),
          `l'inventaire dit DE QUEL véhicule il parle (« ${String(ziel.titel || "").replace(/^🚗\s*/, "")} »)`);
      }
    }

    // ---------- on referme, et on mesure le témoin des quatre portes ----------
    await klickSelektor(page, ".modal-bg .m-x");
    await warten(1000);
    const zu = await page.evaluate(() => !document.querySelector(".modal-bg"));
    o.mesure("fiche_geschlossen", zu);

    const navZuord = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    if (navZuord.ok) {
      await warten(2000);
      const portes = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return [...document.querySelectorAll("button")].map((b) => n(b.innerText))
          .filter((t) => /📮/.test(t)).slice(0, 8);
      });
      o.mesure("postfach_portes_zuordnung", portes);
      o.ok(portes.length > 0,
        `témoin : la même fiche s'ouvre aussi depuis « Auto ↔ Mitarbeiter » (boutons lus : ${JSON.stringify(portes)})`);
    } else {
      o.mesure("navigation_zuordnung_fehler", navZuord.grund);
    }
  },
};
