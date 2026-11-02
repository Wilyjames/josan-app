// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — LA DOCUMENTATION D'UNE SEULE ABTEILUNG
//  (profil material, preuves n°1 et n°2 du développeur, 11.09.2026).
//
//  CE QU'ELLE PROUVE :
//   ① le sélecteur « Abteilung » du profil material n'offre QU'UNE entrée,
//     « 📦 Materialwirtschaft », et aucune autre des quatorze ;
//   ② « 👁 Inhalt anzeigen » monte l'aperçu : ses sections avec leur compte,
//     et la pastille « N Vorgänge im Verlauf » ;
//   ③ (témoin, en plus des deux preuves demandées) la pastille
//     « N aus dem Archiv » sur la période « Jahr » — voir plus bas.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · src/lib/roles.js l.142 : `STATS_BASE` porte « dokumentation », et
//     l.267 `material:[...STATS_BASE,"material","matverfolgung",…]` — le
//     profil atteint donc l'écran ; App.jsx l.2001 : groupe « PROTOKOLL »,
//     entrée « Dokumentation ».
//   · src/modules/dokumentation/logic.js l.150 :
//       { id:"material", label:"Materialwirtschaft", ikone:"📦",
//         domaenen:["material"], profile:["material"] }
//     et `abteilungenFuer` l.196 : hors master/chefin, un profil ne voit que
//     les Abteilungen dont la liste `profile` le nomme. Le sélecteur rend
//     « {ikone} {tt(label)} » (DokumentationBereich.jsx).
//   · src/modules/dokumentation/repository.js l.188-212 : le collecteur
//     `material` rend TROIS sections, et voici leurs titres exacts —
//     « Materialbewegungen », « Rückgaben »,
//     « Administrative Vorgänge (Audit des Moduls) ».
//     ÉCART CONSTATÉ AVEC LA CONSIGNE, dit tout de suite : le développeur
//     annonçait « les quatre sections ». Le code en déclare TROIS ; l'aperçu
//     rend QUATRE tuiles `.kf-item` parce que la PREMIÈRE est l'en-tête
//     (« 📘 Materialwirtschaft · <Zeitraum> » + les pastilles). La recette
//     mesure les deux nombres et n'en invente aucun.
//   · logic.js l.505-510 : la pastille « N aus dem Archiv » n'est rendue que
//     si `ausArchiv > 0`, et le KPI « Davon aus dem Archiv » n'entre dans la
//     pièce qu'à la même condition.
//     POURQUOI LE TÉMOIN EST ICI : le journal vif ne garde que 500 entrées
//     (lib/verlauf.js) ; au relevé du monde du 11.09 (WELT-VOLL-DUMP.json,
//     `state:eventlog_archiv`, 267 entrées) le domaine « material » en porte
//     HUIT, alors que « kraftstoff » n'en porte AUCUNE. La preuve n°5 se joue
//     sous kraftstoff comme le veut la consigne ; ce témoin-ci prouve le même
//     mécanisme là où le monde porte réellement des archives.
//
//  ELLE N'ÉCRIT RIEN : aucun bouton d'envoi, aucun téléchargement, aucune
//  trace de journal (seul `erstellen`/`senden`/`postfachArchiv` journalisent,
//  repository.js l.552/582/638 — `zusammenstellen`, que « Inhalt anzeigen »
//  appelle, ne journalise pas).
//
//  Se joue sous profil-vt2609-material, horloge APRÈS la fenêtre du cahier :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 node scripts/v10/schirm/schirm.mjs
//      --url <staging> --profil C:\Users\wilfr\JosanV10\profil-vt2609-material
//      --filtre rz-dok-material
// ============================================================
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen, keinRecht,
  abteilungWaehlen, zeitraumWaehlen, datumSetzen, inhaltAnzeigen, protokollSetzen,
  KAMPAGNE_TAGE, KAMPAGNE_MONAT, KAMPAGNE_JAHR, dateinameFuer, enthaelt, warten,
} from "./_rz-dok-gemeinsam.mjs";

// ============================================================
//  AUDIT DU 08.10.2026 (lot 1) · L'ORACLE SUIT LE BESTANDSBUCH.
//
//  08.10.2026, tranché par la fenêtre du lauf : Wortlaut 200/201 et décision
//  ⑦ du 12.09 font foi. Les attentes ci-dessus (11.09) lisaient le collecteur
//  d'avant le Buch (repository.js#SAMMLER.material, trois sections) et une
//  liste de trois périodes. Ce qui est lu chez le producteur aujourd'hui :
//   · logic.js l.56 : PERIODEN = tag, woche, monat, jahr ; le sélecteur rend
//     `tt(PERIODE_LABEL[p])` pour chacune (DokumentationBereich.jsx l.268) :
//     QUATRE périodes, « Tag », « Woche », « Monat », « Jahr » ;
//   · repository.js BUECHER.material : la pièce est le Bestandsbuch
//     (buecher/material.js#bestandsbuch), et `zusammenstellen` ne passe plus
//     par SAMMLER. Ses objets dépendent du monde : un par ARTIKEL bougé dans
//     la période ou dehors au début ou à la fin (titre = le nom de l'article),
//     puis, sur fait seulement, « Nach Baustelle: was am Ende noch draußen
//     ist », « Bei Mitarbeitern: was noch nicht zurück ist » et « Geplant im
//     Wochenplan, und was daraus wurde » (jamais sous « Jahr »). Aucun nombre
//     fixe de sections ne se déduit donc du code : la recette exige qu'il y en
//     ait au moins une, que chacune porte son compte, et qu'aucun titre de
//     l'ancien collecteur ne paraisse.
// ============================================================
const PERIODEN_BUCH = ["Tag", "Woche", "Monat", "Jahr"];
const SAMMEL_TITEL_ALT = ["Materialbewegungen", "Rückgaben", "Administrative Vorgänge (Audit des Moduls)"];
const BUCH_GRUPPEN = ["Nach Baustelle: was am Ende noch draußen ist", "Bei Mitarbeitern: was noch nicht zurück ist",
  "Geplant im Wochenplan, und was daraus wurde"];

const ROLLE = "Materialwirtschaft";
/** Le jour du monde sur lequel la période se pose : le premier du cahier
 *  (`DATENSATZ.periode.von`), jamais une date en dur. */
const TAG = process.env.JOSAN_V10_DOK_TAG || KAMPAGNE_TAGE[0];

/** Le compte d'une pastille : « 12 Vorgänge im Verlauf » → 12 ; « 4 » → 4. */
const zahlAus = (s) => {
  const m = /(-?\d+)/.exec(String(s || ""));
  return m ? Number(m[1]) : null;
};

export const probe = {
  nom: "rz-dok-material",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuves 1 et 2 : une seule Abteilung au sélecteur, l'aperçu et ses comptes"
    + " · oracle aligné le 08.10.2026, tranché par la fenêtre du lauf : Wortlaut 200/201 et décision ⑦ du 12.09 font foi"
    + " (quatre périodes, les objets du Bestandsbuch)",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;

    const nav = await zumDokumentation(page, o);
    o.mesure("navigation", nav.nav || null);
    o.ok(nav.ok, `écran « ${WORTE.menuGruppe} › ${WORTE.menuEintrag} » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;

    // ---------- ① une seule Abteilung, et c'est la sienne ----------
    const schirm = await schirmLesen(page);
    o.mesure("schirm", schirm);
    o.ok(!!schirm, "la section 📘 de la Dokumentation est rendue");
    if (!schirm) return;

    // Le cas qu'il ne faut pas confondre avec une panne : la GF a retiré le
    // droit (rz-dok-recht, phase « entzug », non suivie de sa remise).
    if (keinRecht(schirm)) {
      o.ohneMessung("l'écran ne porte AUCUNE Abteilung parce que le droit « dokumentation » a été retiré à ce"
        + " profil : c'est l'écran de la preuve n°11, pas celui des preuves 1 et 2. Rends le droit"
        + " (JOSAN_V10_DOK_PHASE=rueckgabe, profil chefin) puis rejoue cette recette.");
      return;
    }

    const libelles = (schirm.abteilungen || []).map((x) => x.text);
    o.mesure("abteilungen_angeboten", libelles);
    o.ok(libelles.length === 1,
      `le sélecteur « ${WORTE.abteilung} » n'offre qu'UNE Abteilung (lu : ${libelles.length} — ${JSON.stringify(libelles)})`);
    o.ok(libelles[0] === WORTE.abtMaterial,
      `la seule Abteilung offerte est « ${WORTE.abtMaterial} » (lu : « ${libelles[0]} »)`);
    const fremde = [WORTE.abtEinsatz, WORTE.abtBestaetigung, WORTE.abtDurchfuehrung,
      WORTE.abtKraftstoff, WORTE.abtFuhrpark, WORTE.abtLohn, WORTE.abtLn]
      .filter((l) => libelles.includes(l));
    o.ok(fremde.length === 0,
      `aucune Abteilung d'un autre métier n'est offerte (intrus : ${JSON.stringify(fremde)})`);
    o.ok(schirm.abteilungGewaehlt === WORTE.abtMaterial,
      `l'Abteilung choisie d'emblée est la sienne (lu : « ${schirm.abteilungGewaehlt} »)`);
    // Audit lot 1, 08.10.2026, tranché par la fenêtre du lauf : la décision ⑦
    // du 12.09 a ajouté la Woche (logic.js PERIODEN), quatre périodes.
    const periodenLu = (schirm.zeitraeume || []).map((z) => String(z.text || "").trim());
    o.ok(periodenLu.length === PERIODEN_BUCH.length && PERIODEN_BUCH.every((p, i) => periodenLu[i] === p),
      `les quatre périodes de la décision ⑦ sont offertes, dans l'ordre ${JSON.stringify(PERIODEN_BUCH)} (lu : ${JSON.stringify(periodenLu)})`);

    // ---------- ② l'aperçu : les sections et leurs comptes ----------
    await abteilungWaehlen(page, WORTE.abtMaterial);
    o.ok(await datumSetzen(page, TAG), `le jour du monde ${TAG} est posé dans le champ Datum`);
    o.ok(await zeitraumWaehlen(page, "Monat"), "la période « Monat » est choisie (le mois du cahier, pas le jour d'aujourd'hui)");
    await warten(600);

    const kopf = await schirmLesen(page);
    o.mesure("kopfzeile_monat", { hinweise: kopf && kopf.hinweise, dateiname: kopf && kopf.dateiname });
    const erwarteterName = dateinameFuer("Materialwirtschaft", "Monat", KAMPAGNE_MONAT);
    o.ok(!!kopf && kopf.dateiname === erwarteterName,
      `l'écran annonce le nom du fichier AVANT tout téléchargement : « ${erwarteterName} » (lu : « ${kopf && kopf.dateiname} »)`);

    // AUDIT DU 08.10.2026 (lot 2) : la pastille « N Vorgänge im Verlauf » ne
    // naît que case « Vorgangsprotokoll » cochée (décision ⑨ du 12.09) ; la
    // recette la coche avant de lire l'aperçu, et la case reste cochée pour le
    // témoin d'archive de « Jahr ».
    o.ok(await protokollSetzen(page, true), `la case du Vorgangsprotokoll est cochée (sans elle, aucune pastille du journal)`);
    const vor = await inhaltAnzeigen(page, { sekunden: 90 });
    o.mesure("vorschau_monat", vor);
    o.ok(vor.ok, `« 👁 ${WORTE.anzeigen} » monte l'aperçu${vor.ok ? ` en ${vor.dauer_s}s` : " — " + vor.grund}`);
    if (!vor.ok) return;

    const v = vor.vorschau;
    const titres = (v.abschnitte || []).map((s) => s.titel);
    o.mesure("abschnitte", v.abschnitte);
    o.mesure("kacheln_gesamt", 1 + (v.abschnitte || []).length);
    // Audit lot 1 : les objets du Bestandsbuch, dont le nombre suit le monde.
    o.ok(titres.length >= 1,
      `l'aperçu porte au moins un objet du Bestandsbuch, plus la tuile d'en-tête (lu : ${titres.length} — ${JSON.stringify(titres)})`);
    const alteTitel = titres.filter((t) => SAMMEL_TITEL_ALT.some((alt) => t === alt));
    o.ok(alteTitel.length === 0,
      `aucune section de l'ancien collecteur ne paraît, la pièce est le Buch (trouvées : ${JSON.stringify(alteTitel)})`);
    o.mesure("buch_objekte", { gruppen: titres.filter((t) => BUCH_GRUPPEN.includes(t)),
      artikel: titres.filter((t) => !BUCH_GRUPPEN.includes(t)) });
    const comptes = (v.abschnitte || []).map((s) => ({ titel: s.titel, chip: s.chip, zahl: zahlAus(s.chip) }));
    o.mesure("abschnitt_zaehler", comptes);
    o.ok(comptes.every((c) => c.zahl !== null),
      `chaque section porte un compte lisible dans sa pastille (lu : ${JSON.stringify(comptes.map((c) => c.chip))})`);

    const chipVorgaenge = (v.kopfChips || []).find((c) => enthaelt(c.text, WORTE.vorgaenge));
    o.mesure("chip_vorgaenge", chipVorgaenge || null);
    o.ok(!!chipVorgaenge,
      `la pastille « N ${WORTE.vorgaenge} » est rendue dans l'en-tête de l'aperçu`
      + ` (pastilles lues : ${JSON.stringify((v.kopfChips || []).map((c) => c.text))})`);
    const nVorgaenge = chipVorgaenge ? zahlAus(chipVorgaenge.text) : null;
    o.mesure("vorgaenge_monat", nVorgaenge);
    o.ok(nVorgaenge !== null, `la pastille porte un nombre (lu : « ${chipVorgaenge && chipVorgaenge.text} »)`);
    o.ok(!!chipVorgaenge && /kf-chip (blau|grau)/.test(chipVorgaenge.klasse),
      `la pastille est bleue quand il y a des Vorgänge, grise quand il n'y en a pas (classe lue : « ${chipVorgaenge && chipVorgaenge.klasse} »)`);
    o.ok(enthaelt(v.kopfTitel, "📦") || enthaelt(v.kopfTitel, "Materialwirtschaft"),
      `l'en-tête de l'aperçu nomme l'Abteilung et sa période (lu : « ${v.kopfTitel} »)`);

    // ---------- ③ témoin : la période « Jahr » et l'archive du journal ----------
    o.ok(await zeitraumWaehlen(page, "Jahr"), "la période « Jahr » est choisie pour le témoin d'archive");
    await warten(600);
    const vorJahr = await inhaltAnzeigen(page, { sekunden: 180 });
    o.mesure("vorschau_jahr", vorJahr);
    if (!vorJahr.ok) {
      o.ohneMessung(`le témoin d'archive n'a pas pu être mesuré : ${vorJahr.grund}`);
      return;
    }
    const chipArchiv = (vorJahr.vorschau.kopfChips || []).find((c) => enthaelt(c.text, WORTE.ausArchiv));
    o.mesure("chip_archiv_jahr", chipArchiv || null);
    o.mesure("kopfchips_jahr", (vorJahr.vorschau.kopfChips || []).map((c) => c.text));
    if (chipArchiv) {
      const n = zahlAus(chipArchiv.text);
      o.ok(n !== null && n > 0,
        `témoin : sur « Jahr ${KAMPAGNE_JAHR} », l'aperçu dit combien de Vorgänge viennent des ARCHIVES du journal (lu : « ${chipArchiv.text} »)`);
    } else {
      o.ohneMessung("témoin d'archive : aucune pastille « aus dem Archiv » sur l'année — le journal archivé ne porte"
        + " aucun Vorgang du domaine « material » dans cette période (au relevé du 11.09 il en portait huit)."
        + " Rien n'est prouvé ni infirmé ici : la preuve n°5 se joue sous le profil kraftstoff.");
    }
  },
};
