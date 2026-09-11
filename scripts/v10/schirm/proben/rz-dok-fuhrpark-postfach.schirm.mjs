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
//  CE QUE LE MONDE PORTAIT AU 11.09 (WELT-VOLL-DUMP.json, 09:40) :
//  `state:fuhrpark.dokumente` = 0 sur huit véhicules. Si rien n'a été déposé
//  d'ici au lauf, TOUS les boutons seront désactivés (`disabled={busy ||
//  !anzahl}`) : la recette rend alors SANS MESURE en nommant ce qu'elle a
//  balayé — un bouton qui ne peut rien télécharger n'est pas un défaut, et un
//  vert sur du vide n'est pas un vert.
//
//  Se joue sous profil-vt2609-fuhrpark, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-fuhrpark
//      --filtre rz-dok-fuhrpark-postfach
// ============================================================
import {
  WORTE, anfangRolle, naviZu, klickSelektor, toastsHolen, eintraege,
  fangeDownload, ablage, zipLesen, ausZipSchreiben, pdfLesen,
  enthaelt, warten,
} from "./_rz-dok-gemeinsam.mjs";

const ROLLE = "Fuhrpark";

/** Les véhicules du Fahrzeugpostfach et le compte de leur dossier. */
const fahrzeugeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const liste = document.querySelector(".fp-postfach-liste") || document.querySelector(".kf-liste");
  if (!liste) return null;
  return [...liste.querySelectorAll(".kf-item")].map((it, i) => {
    const chip = n((it.querySelector(".kf-chip") || {}).innerText);
    const m = /(\d+)/.exec(chip);
    return {
      index: i,
      titel: n((it.querySelector(".kf-item-t") || {}).innerText),
      chip,
      anzahl: m ? Number(m[1]) : 0,
      knopf: !![...it.querySelectorAll("button")].find((b) => /Postfach/i.test(n(b.innerText))),
    };
  });
});

/** Ouvre la fiche du véhicule `index` (bouton « 📮 Postfach öffnen »). */
const postfachOeffnen = (page, index) => page.evaluate((i) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const liste = document.querySelector(".fp-postfach-liste") || document.querySelector(".kf-liste");
  if (!liste) return false;
  const it = [...liste.querySelectorAll(".kf-item")][i];
  if (!it) return false;
  const b = [...it.querySelectorAll("button")].find((x) => /Postfach/i.test(n(x.innerText)));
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
  origine: "Wortlaut n°189 (11.09.2026) · preuve 9 : l'archive du Fahrzeugpostfach (la ligne de Verlauf se lit sous la chefin)",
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

    const mitDokumenten = fahrzeuge.filter((f) => f.anzahl > 0).sort((x, y) => y.anzahl - x.anzahl);
    if (!mitDokumenten.length) {
      o.ohneMessung(`aucun des ${fahrzeuge.length} véhicules ne porte de document dans son Postfach`
        + " (le bouton de téléchargement est alors désactivé par construction, DokumentationBereich.jsx l.240) :"
        + ` rien à télécharger, rien à prouver. Comptes lus : ${JSON.stringify(fahrzeuge.map((f) => f.titel + " → " + f.chip))}`);
      return;
    }
    const ziel = mitDokumenten[0];
    o.mesure("gewaehltes_fahrzeug", ziel);
    o.ok(await postfachOeffnen(page, ziel.index), `la fiche de « ${ziel.titel} » s'ouvre (${ziel.anzahl} document(s))`);
    await warten(1500);

    const fiche = await fahrzeugFicheLesen(page);
    o.mesure("fiche", fiche);
    o.ok(!!fiche, "la fiche du Fahrzeugpostfach est montée (.modal-bg > .modal)");
    if (!fiche) return;
    o.ok(!!fiche.knopf && !fiche.knopf.aus,
      `la fiche porte le bouton « ⬇ ${WORTE.postfachKnopf} (${ziel.anzahl}) », actif (lu : ${JSON.stringify(fiche.knopf)})`);
    if (!fiche.knopf || fiche.knopf.aus) return;
    o.ok(enthaelt(fiche.knopf.text, WORTE.postfachKnopf),
      `c'est bien le même bouton que le Baustellen-Postfach (lu : « ${fiche.knopf.text} »)`);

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
