// ============================================================
//  11.09.2026 — LE BANC QUI GARDE LA RECETTE D'ÉCRAN DU « PRÜFUNGSSCHEIN
//  PAR FONCTION » (scripts/v10/schirm/proben/rz-vw-pruefungsschein-funktion.schirm.mjs).
//
//  POURQUOI IL EXISTE. Une recette d'écran cherche des LIBELLÉS ALLEMANDS et
//  des SÉLECTEURS dans une page. Le jour où l'un d'eux change d'un caractère,
//  la recette rend « carte absente » ou « bouton non offert » — un ROUGE
//  D'INSTRUMENT, qui accuse l'application d'un défaut que personne n'a mesuré,
//  et qu'on cherche ensuite dans le magasin, dans les droits, dans la file.
//  La maison connaît déjà ce coût : « le clic tombait sur l'emballage »
//  (sept rattachements morts), « le faux vert du pictogramme », « un banc n'est
//  pas un navigateur ».
//
//  CE BANC NE JOUE AUCUN NAVIGATEUR. Il vérifie, à froid :
//   ① que la copie du catalogue des fonctions qui vit dans la recette est
//      exactement celle de `src/lib/funktionen.js` ;
//   ② que les noms de types qu'elle cherche sont ceux que le magasin sème ;
//   ③ que chaque libellé allemand qu'elle attend existe LÀ OÙ ELLE LE LIT
//      (VerwaltungBereich.jsx, verwaltung/logic.js, App.jsx, Bestaetigen.jsx)
//      et qu'il est une clef de langue connue de la maison ;
//   ④ que les deux phrases sur lesquelles elle prend ses verdicts sont
//      produites, mot pour mot, par la règle et par la porte ;
//   ⑤ ce que le MONDE VT2609 impose à la recette : l'homme qu'elle choisit et
//      le régime de blocage sous lequel elle jugera ;
//   ⑥ l'écart assumé de la contre-épreuve Pflicht — déposer un exemplaire
//      périmé à côté d'un exemplaire valable ne ferme RIEN (audit du 24.07),
//      d'où le passage par le contrôle « ungültig » ;
//   ⑦ que la sonde a bien la forme d'une recette de campagne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

import { FUNKTIONS_KATALOG } from "../lib/funktionen.js";
import { dateLabel } from "../lib/dates.js";
import { pruefungsscheinName, pruefungsscheinNameVon, pruefungsscheinFunktionen,
  PRUEFUNGSSCHEIN_TYPEN_STANDARD, PRUEFUNGSSCHEIN_FUSIONEN, DOKUMENT_TYPEN_BASIS }
  from "../modules/verwaltung/repository.js";
import { maPlanbar, sperrGrundText, sperrGruendeText, sperrChipText, PRUEF_LABEL } from "../modules/verwaltung/logic.js";
import { zellenRefusText, SPERRE } from "../modules/einsatzsteuerung/logic.js";

import {
  probe, KATALOG, label, kuerzel, scheinName, mannWaehlen,
  FUSIONEN, SCHEINE, voraussetzungText, codesVon,
  PFLICHT_TYP, AUSNAHME_TYP, AUSNAHME_FUNKTIONEN, SCHEIN_OK, SCHEIN_TOT, PLAN_TAG,
  // 11.09.2026 (reprise du soir) — les trois pièces neuves de la recette :
  // la casse de l'écran, le repère d'un exemplaire, et la décision du ménage.
  bisLabel, bisVollJahr, istGeprueft, marke, gleicheMarkeK, aufraeumPlan,
} from "../../scripts/v10/schirm/proben/rz-vw-pruefungsschein-funktion.schirm.mjs";

const DATENSATZ = JSON.parse(readFileSync(new URL("./vt2609/welt/datensatz.json", import.meta.url), "utf8"));
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ECRAN = src("../modules/verwaltung/components/VerwaltungBereich.jsx");
const STIL = src("../styles.js");
const REGEL = src("../modules/verwaltung/logic.js");
const PORTE = src("../modules/einsatzsteuerung/logic.js");
const APP = src("../legacy/App.jsx");
const BOX = src("../components/Bestaetigen.jsx");
const REZEPT = src("../../scripts/v10/schirm/proben/rz-vw-pruefungsschein-funktion.schirm.mjs");

/** Le jour de l'horloge de test de la recette : APRÈS la fenêtre de campagne. */
const JETZT = new Date("2026-10-08T09:00:00");

// ============================================================
//  ① LE CATALOGUE RECOPIÉ
// ============================================================
describe("① le catalogue des fonctions de la recette est celui de la maison", () => {
  it("treize lignes, code, sigle et nom identiques", () => {
    // Une sonde n'importe pas le code de l'application : elle serait alors
    // d'accord avec lui par construction. Elle en garde une COPIE, et c'est
    // ici qu'une divergence doit rougir — avant tout navigateur.
    expect(KATALOG).toEqual(FUNKTIONS_KATALOG.map((f) => ({ code: f.code, kuerzel: f.kuerzel, name: f.name })));
    expect(KATALOG, "le Wortlaut du 25.07 : treize fonctions codées").toHaveLength(13);
  });

  it("l'écriture officielle et le sigle seul disent la même chose que le catalogue", () => {
    expect(label("375")).toBe("375 HIB");
    expect(label("100")).toBe("100 SI");
    expect(kuerzel("375")).toBe("HIB");
    expect(kuerzel("100")).toBe("SI");
    expect(kuerzel("425")).toBe("WS HFE");
  });
});

// ============================================================
//  ② LES NOMS DE TYPES QUE LA RECETTE CHERCHE
// ============================================================
describe("② les types que la recette cherche sont ceux que le magasin sème", () => {
  it("« Prüfungsschein <code> <sigle> <nom> » — la recette et le repository écrivent la même chaîne", () => {
    for (const f of FUNKTIONS_KATALOG)
      expect(scheinName(f.code), `le Schein de ${f.code}`).toBe(pruefungsscheinName(f));
    expect(scheinName("375")).toBe("Prüfungsschein 375 HIB Hilfsbediener");
    expect(scheinName("100")).toBe("Prüfungsschein 100 SI Sicherungsposten");
  });

  it("les ONZE types standard ne sont Pflicht pour personne et ne nomment que LEURS fonctions", () => {
    // 11.09.2026, 17 h 50 — « fusionne SA / SA W également ARB et ARB W dans
    // les Prüfungsscheine ». Treize fonctions, onze papiers.
    expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD).toHaveLength(11);
    for (const t of PRUEFUNGSSCHEIN_TYPEN_STANDARD) {
      expect(t.pflicht, `${t.name} n'est exigé de personne d'autre`).toBe(false);
      const zwei = /Prüfungsschein (150|200) /.test(t.name);
      expect(t.voraussetzungFuerFunktionen,
        `${t.name} nomme ${zwei ? "ses deux fonctions" : "sa fonction"}`).toHaveLength(zwei ? 2 : 1);
    }
    expect(pruefungsscheinFunktionen("150")).toEqual(["150", "175"]);
    expect(pruefungsscheinFunktionen("200")).toEqual(["200", "225"]);
    expect(pruefungsscheinFunktionen("375"), "les autres gardent la leur").toEqual(["375"]);
    // Les deux absorbés n'ont plus de type : leur nom ne doit plus être semé.
    for (const code of Object.keys(PRUEFUNGSSCHEIN_FUSIONEN))
      expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD.map((t) => t.name))
        .not.toContain(pruefungsscheinNameVon(code));
  });

  it("la table des fusions de la recette est celle du magasin, et ses onze lignes aussi", () => {
    // Même raison que pour le catalogue : la sonde en garde une COPIE, et
    // c'est ici qu'une divergence rougit — avant tout navigateur.
    expect(FUSIONEN).toEqual(PRUEFUNGSSCHEIN_FUSIONEN);
    expect(FUSIONEN).toEqual({ "175": "150", "225": "200" });
    expect(SCHEINE.map((s) => s.name)).toEqual(PRUEFUNGSSCHEIN_TYPEN_STANDARD.map((t) => t.name));
    expect(SCHEINE.map((s) => s.codes))
      .toEqual(PRUEFUNGSSCHEIN_TYPEN_STANDARD.map((t) => t.voraussetzungFuerFunktionen));
    expect(codesVon("150")).toEqual(["150", "175"]);
    expect(codesVon("375")).toEqual(["375"]);
  });

  it("le sous-titre que la recette attend est celui que l'écran fabrique", () => {
    // `typFunktionenText` (VerwaltungBereich.jsx) : chaque code suivi de son
    // sigle, joints par « · ». La recette doit dire EXACTEMENT cette chaîne,
    // sinon P1 rougirait sur un écran juste.
    expect(voraussetzungText(["150", "175"])).toBe("⚙ Voraussetzung für 150 SA · 175 SA W");
    expect(voraussetzungText(["375"])).toBe("⚙ Voraussetzung für 375 HIB");
    expect(ECRAN, "l'écran joint bien par « · », code puis sigle")
      .toMatch(/typFunktionenText = \(t\) => voraussetzungsFunktionen\(t\)[\s\S]{0,160}join\(" · "\)/);
  });

  it("le type de la contre-épreuve est bien un Pflicht du socle", () => {
    const t = DOKUMENT_TYPEN_BASIS.find((x) => x.name === PFLICHT_TYP);
    expect(t, `« ${PFLICHT_TYP} » doit exister au socle`).toBeTruthy();
    expect(t.pflicht, "et être exigé de tout le monde — c'est ce qui en fait une contre-épreuve").toBe(true);
  });
});

// ============================================================
//  ③ CHAQUE LIBELLÉ ALLEMAND, LÀ OÙ LA RECETTE LE LIT
// ============================================================
describe("③ chaque libellé allemand attendu par la recette existe dans le code", () => {
  /** Le libellé, et le ou les fichiers où l'écran le pose vraiment. */
  const QUELLEN = { ECRAN, REGEL, PORTE, APP, BOX };
  const LIBELLES = [
    // les quatre sections de l'écran « Dokumente & Scheine »
    ["WER IST NICHT PLANBAR", ["ECRAN"]],
    ["ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN", ["ECRAN"]],
    ["DOKUMENTTYPEN — REGISTER", ["ECRAN"]],
    ["UNTERLAGENKASTEN — JE MITARBEITER", ["ECRAN"]],
    // le registre des types et son formulaire
    // « Voraussetzung für » est posé par l'ÉCRAN seul (la règle, elle, dit
    // « gesperrt für » et « nicht planbar als ») : c'est l'écran qui annonce
    // ce qu'un type conditionne, la règle qui dit ce qu'il ferme.
    ["Voraussetzung für", ["ECRAN"]],
    ["Voraussetzung für Funktionen", ["ECRAN"]],
    ["Ohne Pflicht sperrt dieses Dokument nur die angekreuzten Funktionen.", ["ECRAN"]],
    ["Keine Funktion angekreuzt: dieses Dokument sperrt niemanden.", ["ECRAN"]],
    ["Pflicht (sperrt alles)", ["ECRAN"]],
    ["Pflicht — fehlt/abgelaufen sperrt ALLE Funktionen", ["ECRAN"]],
    ["Pflicht — Klick hebt auf", ["ECRAN"]],
    ["Klick macht dieses Dokument zur Pflicht", ["ECRAN"]],
    ["Name", ["ECRAN"]],
    ["Kategorie", ["ECRAN"]],
    // le dossier d'un homme
    ["einsatzbereit", ["ECRAN"]],
    ["gesperrt", ["ECRAN", "REGEL"]],
    ["gesperrt für", ["REGEL"]],
    ["nicht planbar als", ["REGEL", "PORTE"]],
    ["Voraussetzung", ["ECRAN"]],
    ["Voraussetzung — sperrt bei Ablauf", ["ECRAN"]],
    ["Funktionen", ["ECRAN"]],
    // le formulaire de document
    ["Dokument hinzufügen", ["ECRAN"]],
    ["Dokumenttyp", ["ECRAN"]],
    ["Ausgestellt am", ["ECRAN"]],
    ["Ablaufdatum (leer = unbefristet)", ["ECRAN"]],
    ["— wählen —", ["ECRAN"]],
    ["Speichern", ["ECRAN"]],
    ["Abbrechen", ["ECRAN"]],
    ["Typ", ["ECRAN"]],
    // le contrôle d'un document, et son retrait
    ["geprüft", ["ECRAN"]],
    ["unklar", ["ECRAN"]],
    ["ungültig", ["ECRAN"]],
    ["Dokument als ungültig markieren?", ["ECRAN"]],
    ["Markieren", ["ECRAN"]],
    ["Dokument wirklich entfernen?", ["ECRAN"]],
    ["Archivierte Dokumente", ["ECRAN"]],
    ["OK, löschen", ["BOX"]],
    // les états d'un document
    ["abgelaufen", ["REGEL"]],
    ["fehlt", ["REGEL"]],
    ["noch nicht kontrolliert", ["REGEL"]],
    // le menu et le refus de la cellule
    ["Dokumente & Befähigungen", ["APP"]],   // 27.10.2026 : le menu porte le nom du lieu (décision du Inhaber)
    ["Wochenplan", ["APP"]],
    ["kann nicht eingeplant werden", ["PORTE"]],
  ];

  it.each(LIBELLES)("« %s » est posé par %s", (wort, dateien) => {
    for (const d of dateien)
      expect(QUELLEN[d], `« ${wort} » doit être écrit dans ${d}`).toContain(wort);
  });

  it("et la recette les attend tous, à la lettre", () => {
    // Le sens de la garde : ce banc protège les libellés QUE LA RECETTE LIT.
    // Un libellé listé ici mais absent de la recette prouverait que la liste a
    // dérivé du fichier qu'elle est censée garder.
    const nichtImRezept = LIBELLES.map(([w]) => w).filter((w) => !REZEPT.includes(w));
    // Certains libellés ne sont pas comparés en CLAIR par la recette :
    //  · elle les atteint par une expression régulière tolérante à la casse et
    //    aux variantes d'accent (« geprüft »/« geprueft », « ungültig ») ;
    //  · elle les reconnaît par un fragment qui suffit à les distinguer
    //    (« Ausgestellt », « Ablaufdatum », « Dokument hinzuf », « Typ ») ;
    //  · ou elle ne les lit pas du tout et ils ne sont là que pour dire ce que
    //    l'écran promet à côté du geste (les deux titres de la bascule Pflicht,
    //    l'infobulle « Voraussetzung — sperrt bei Ablauf », les deux champs du
    //    formulaire de type que la recette ne remplit pas).
    // On les NOMME, plutôt que de les taire : la liste est le contrat.
    // 11.09.2026 (soir) — « Dokument als ungültig markieren? » A QUITTÉ CETTE
    // LISTE : le semis ferme désormais la fonction par le CONTRÔLE, et il nomme
    // la boîte qu'il attend quand elle ne s'ouvre pas.
    expect(nichtImRezept.sort()).toEqual([
      "Dokument wirklich entfernen?",
      "Kategorie",
      "Klick macht dieses Dokument zur Pflicht",
      "Ohne Pflicht sperrt dieses Dokument nur die angekreuzten Funktionen.",
      "Pflicht (sperrt alles)",
      "Pflicht — Klick hebt auf",
      "Pflicht — fehlt/abgelaufen sperrt ALLE Funktionen",
      "Voraussetzung für Funktionen",
      "Voraussetzung — sperrt bei Ablauf",
      "noch nicht kontrolliert",
      "— wählen —",
    ].sort());
  });

  
  
  it("les repères de DOM que la recette vise existent, à la lettre", () => {
    for (const marke of [
      'data-testid="funktions-lage"', "dokumenttyp-funktion-", "dokumenttyp-funktionen-",
      "dokumenttyp-stufen-", "ma-dok-name", "vw-ma-zeile", "kf-item-t", "kf-item-g",
      "kf-chip", "sec-t", "vw-tbl", "kf-item blau", "data-archiv",
    ]) expect(ECRAN, `repère « ${marke} » de l'écran Verwaltung`).toContain(marke);
    for (const marke of ["modal-bg", "m-actions", "frage-blk", "btn-prim"])
      expect(BOX, `repère « ${marke} » de la boîte de la maison`).toContain(marke);
    for (const marke of ["k2-name", "k2-detail", "k2-day", "k2-team", "btn-addp", "edp-del",
      'data-view={id}', 'data-testid="toast"'])
      expect(APP, `repère « ${marke} » du Wochenplan`).toContain(marke);
  });
});

// ============================================================
//  ④ LES DEUX PHRASES SUR LESQUELLES LA RECETTE PREND SES VERDICTS
// ============================================================
describe("④ la règle et la porte produisent, mot pour mot, ce que la recette attend", () => {
  // DEUX ÉCRITURES POUR LE MÊME MOTIF, ET C'EST VOULU. La Verwaltung lit
  // `typName` (`sperrGrundText`) ; la PORTE, elle, recopie ce nom dans `text`
  // (einsatzsteuerung/logic.js l.515 : `text: g.typName || "Dokument"`) et
  // `sperrText` lit `tt(g.text)`. Une recette qui confondrait les deux lirait
  // « undefined (abgelaufen …) » dans le toast du plan.
  const GRUND_SCHEIN = { typName: scheinName("375"), ablaufAm: SCHEIN_TOT.ablauf, funktionen: ["375"] };
  const GRUND_PFLICHT = { typName: PFLICHT_TYP, pruef: "ungueltig", funktionen: [] };
  const TUER = (g) => ({ code: SPERRE.DOKUMENT, text: g.typName,
    pruef: g.pruef, fehlt: g.fehlt, ablaufAm: g.ablaufAm, funktionen: g.funktionen });

  it("le motif d'une carte fermée : « … (abgelaufen 30.09.2026) — nicht planbar als HIB »", () => {
    // C'est la chaîne EXACTE que la recette compare dans le bloc
    // [data-testid="funktions-lage"] (preuve 2). Le jour où elle change ici,
    // ce banc rougit — pas la recette, au bout d'une heure de navigateur.
    expect(sperrGrundText(GRUND_SCHEIN))
      .toBe("Prüfungsschein 375 HIB Hilfsbediener (abgelaufen 30.09.2026) — nicht planbar als HIB");
    // La recette fabrique la date à partir de sa constante : les deux doivent
    // tomber sur la même écriture (année en entier, `berlinDatum`).
    expect(SCHEIN_TOT.ablauf.split("-").reverse().join(".")).toBe("30.09.2026");
  });

  it("le motif d'un Pflicht ne nomme AUCUNE fonction — c'est la contre-épreuve", () => {
    expect(sperrGrundText(GRUND_PFLICHT)).toBe("Aufenthaltstitel und Arbeitserlaubnis (ungültig)");   // restes 2 A (10.11.2026) : la contre-épreuve est passée sur un Pflicht NON exempté
    expect(sperrGrundText(GRUND_PFLICHT)).not.toMatch(/nicht planbar als/);
  });

  it("la pastille du radar et de la matrice : « gesperrt für HIB », jamais « gesperrt » nu", () => {
    expect(sperrChipText({ gesperrteFunktionen: ["375"], alleFunktionen: false })).toBe("gesperrt für HIB");
    expect(sperrChipText({ gesperrteFunktionen: ["375", "175"], alleFunktionen: false }))
      .toBe("gesperrt für HIB, SA W");
    expect(sperrChipText({ gesperrteFunktionen: [], alleFunktionen: true }),
      "un Pflicht ferme tout : la pastille se tait sur les fonctions").toBe("gesperrt");
    // Les deux formes que la recette accepte : l'égalité stricte sous le régime
    // par défaut, le préfixe « gesperrt für » + le sigle sous le régime strict.
    expect(sperrChipText({ gesperrteFunktionen: ["375", "175", "250", "350"], alleFunktionen: false })
      .startsWith("gesperrt für")).toBe(true);
  });

  it("le refus de la cellule du Wochenplan finit par « nicht planbar als HIB »", () => {
    const txt = zellenRefusText({
      erlaubt: false, grund: "tuer", name: "M02 Emre Kaya",
      gruende: [TUER(GRUND_SCHEIN)],
    }, (x) => x, dateLabel);
    expect(txt).toContain("kann nicht eingeplant werden");
    expect(txt).toContain(scheinName("375"));
    expect(txt.endsWith("nicht planbar als HIB"),
      `le toast doit FINIR par la queue de fonction — lu « ${txt} »`).toBe(true);
    // Et le refus d'un Pflicht, lui, ne la porte nulle part.
    const pflicht = zellenRefusText({
      erlaubt: false, grund: "tuer", name: "M02 Emre Kaya",
      gruende: [TUER(GRUND_PFLICHT)],
    }, (x) => x, dateLabel);
    expect(pflicht).toContain(PFLICHT_TYP);
    expect(pflicht).not.toMatch(/nicht planbar als/);
  });

  it("un Schein FUSIONNÉ refuse en nommant la fonction DEMANDÉE, jamais les deux", () => {
    // Le type « Prüfungsschein 150 SA Sakra » couvre SA *et* SA W depuis le
    // 11.09 (17 h 50). Périmé, il ferme les deux — mais la cellule qui demande
    // SA W s'entend refuser « nicht planbar als SA W », pas « als SA, SA W » :
    // c'est la fonction DEMANDÉE qui est nommée (`betroffeneFunktionen` fait
    // l'intersection), et c'est elle que l'Einsatzleitung a sous les yeux.
    const typ = { id: "t-sa", name: pruefungsscheinNameVon("150"), kategorie: "pruefung",
      pflicht: false, voraussetzungFuerFunktionen: ["150", "175"], warnungTage: [30, 7] };
    const d = { id: "d-sa", mitarbeiterId: "m02", typId: "t-sa",
      ausgestelltAm: SCHEIN_TOT.ausgestellt, ablaufAm: SCHEIN_TOT.ablauf, deletedAt: null,
      pruefung: { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" } };
    for (const [fn, sigle] of [["150 SA", "SA"], ["175 SA W", "SA W"]]) {
      const p = maPlanbar([d], [typ], [fn], JETZT);
      expect(p.planbar, `${fn} est fermé par le même papier`).toBe(false);
      expect(sperrGruendeText(p.gruende))
        .toBe(`Prüfungsschein 150 SA Sakra (abgelaufen 30.09.2026) — nicht planbar als ${sigle}`);
    }
    // Le radar, lui, voit l'homme entier : les deux fonctions y sont nommées.
    expect(sperrChipText(maPlanbar([d], [typ], ["150 SA", "175 SA W"], JETZT)))
      .toBe("gesperrt für SA, SA W");
    // Et valable, le même papier ouvre les deux.
    const gut = { ...d, ablaufAm: SCHEIN_OK.ablauf };
    for (const fn of ["150 SA", "175 SA W"])
      expect(maPlanbar([gut], [typ], [fn], JETZT).planbar, `${fn} tient sur un seul papier`).toBe(true);
  });

  it("plusieurs motifs se joignent par « · » — la recette lit donc la QUEUE, pas le tout", () => {
    expect(sperrGruendeText([GRUND_PFLICHT, GRUND_SCHEIN]))
      .toBe("Aufenthaltstitel und Arbeitserlaubnis (ungültig) · Prüfungsschein 375 HIB Hilfsbediener (abgelaufen 30.09.2026) — nicht planbar als HIB");
  });
});

// ============================================================
//  ⑤ CE QUE LE MONDE VT2609 IMPOSE À LA RECETTE
// ============================================================
describe("⑤ l'homme choisi et le régime de blocage viennent du sol, pas d'un choix d'auteur", () => {
  it("l'homme porte les deux fonctions et aucune de ses pièces Pflicht n'expire dans la fenêtre", () => {
    const m = mannWaehlen(DATENSATZ);
    expect(m, "le monde doit offrir au moins un homme à deux fonctions").toBeTruthy();
    expect(m.maId).toBe("m02");
    // 08.10.2026 (LAUF 3, décision 456 de la coordination) : les personnes du
    // monde portent un nom sans chiffre, le code M02 reste dans l'id. Le nom se
    // lit donc dans le sol, jamais recopié ici ; et il ne porte plus de chiffre.
    expect(m.name).toBe(DATENSATZ.mitarbeiter.find((x) => x.id === "m02").name);
    expect(m.name).toMatch(/Emre Kaya/);
    expect(m.name).not.toMatch(/\d/);
    expect(m.offen).toBe("100");
    expect(m.gesperrt).toBe("375");
    const ablaufend = (DATENSATZ.dokumente.ablaufend || []).map((a) => a.maId);
    expect(ablaufend, "M06 et M12 sont écartés : leur pièce Pflicht est morte à l'horloge de test")
      .toEqual(["m06", "m12"]);
    expect(ablaufend).not.toContain(m.maId);
    const registre = DATENSATZ.mitarbeiter.find((x) => x.id === m.maId).funktionen;
    expect(registre).toContain("100 SI");
    expect(registre).toContain("375 HIB");
  });

  it("le monde règle le régime STRICT — la recette doit donc accepter une pastille à plusieurs sigles", () => {
    expect(DATENSATZ.regeln.dokumentRegel).toBe("auch_fehlend");
    const typen = PRUEFUNGSSCHEIN_TYPEN_STANDARD.map((t, i) => ({ ...t, id: "std-" + i }));
    const streng = { dokumentRegel: "auch_fehlend" };
    // Les onze types arrivent vides : chaque autre fonction de l'homme est
    // fermée « (fehlt) », et la pastille les nomme toutes. C'est pourquoi la
    // recette LIT le régime à l'écran avant de choisir sa forme d'assertion.
    // « 175 SA W » y figure toujours : c'est une FONCTION de l'homme, fermée
    // désormais par le Schein SA — le papier a fusionné, pas la fonction.
    const p = maPlanbar([], typen, ["175 SA W"], JETZT, streng);
    expect(p.planbar).toBe(false);
    expect(p.gesperrteFunktionen).toEqual(["175"]);
    expect(p.gruende.map((g) => g.typName), "et le motif nomme le papier qui la couvre")
      .toEqual([pruefungsscheinNameVon("150")]);
    // …et sous le régime par défaut, rien de tout cela ne ferme.
    expect(maPlanbar([], typen, ["175 SA W"], JETZT).planbar).toBe(true);
  });

  // 08.10.2026 · LAUF 3 : le jour attendu ne s'écrit plus ici. La recette le
  // nomme, le sol dit où finit la campagne, et le banc vérifie la RELATION
  // entre les deux. Écrit en dur, « 2026-10-12 » a survécu au déplacement de
  // la fenêtre et s'est retrouvé AVANT elle, en gardant l'air d'une décision.
  it("la semaine d'essai du plan suit la fenêtre de campagne, et c'est un lundi", () => {
    expect(PLAN_TAG, "un jour au format JJJJ-MM-TT").toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const [a, m, j] = PLAN_TAG.split("-").map(Number);
    // `new Date(a, m - 1, j)` : minuit LOCAL. Une chaîne ISO serait lue en UTC et reculerait d'un jour.
    expect(new Date(a, m - 1, j).getDay(), "lundi = 1 au sens de Date").toBe(1);
    const fin = String(DATENSATZ.periode && (DATENSATZ.periode.bis || DATENSATZ.periode.ende) || "");
    expect(fin, "le sol doit dire où la campagne finit").toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(PLAN_TAG > fin, `le ${PLAN_TAG} doit suivre la fin de campagne (${fin})`).toBe(true);
  });
});

// ============================================================
//  ⑥ L'ÉCART ASSUMÉ DE LA CONTRE-ÉPREUVE PFLICHT
// ============================================================
describe("⑥ pourquoi la contre-épreuve passe par le contrôle et non par un dépôt périmé", () => {
  const T = { id: "t-arzt", name: AUSNAHME_TYP, kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
  const geprueft = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };
  const gueltig = { id: "d-ok", mitarbeiterId: "m02", typId: "t-arzt",
    ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31", deletedAt: null, pruefung: geprueft };
  const abgelaufen = { id: "d-alt", mitarbeiterId: "m02", typId: "t-arzt",
    ausgestelltAm: "2025-08-31", ablaufAm: "2026-08-31", deletedAt: null, pruefung: geprueft };

  it("déposer un exemplaire PÉRIMÉ à côté d'un exemplaire valable ne ferme RIEN", () => {
    // Audit du 24.07 : on juge PAR TYPE, et l'exemplaire qui SATISFAIT
    // l'emporte — sinon un renouvellement ne débloquerait jamais. La recette ne
    // peut donc pas prouver le Pflicht en déposant une pièce morte de plus :
    // elle mesurerait un écran qui a raison de ne pas bouger.
    for (const paar of [[gueltig, abgelaufen], [abgelaufen, gueltig]])
      expect(maPlanbar(paar, [T], ["100 SI"], JETZT, { dokumentRegel: "auch_fehlend" }).planbar,
        "l'ordre des pièces ne change rien").toBe(true);
  });

  it("marquer l'exemplaire valable « ungültig » ferme — le Bahnarzt nomme la fonction (10.11.2026), un autre Pflicht n'en nomme aucune", () => {
    // HOTFIX SPERRE 10.11.2026 — décision du propriétaire (le propriétaire), mot pour mot : « La fonction SAS et
    // Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne
    // doit pas être un facteur bloquant pour ces trois fonctions-là. »
    // Le Bahnarzt (AUSNAHME_TYP), rendu « ungültig », ferme toujours le Sipo, mais en le NOMMANT, et il laisse passer
    // Helfer, Bahnerder et SAS : c'est la preuve P5c de la sonde. RESTES 2 A (10.11.2026) : la contre-épreuve P5 / P5b
    // (« aucune fonction nommée ») est passée sur un Pflicht que la décision ne touche pas, l'Aufenthaltstitel.
    expect([PFLICHT_TYP, AUSNAHME_TYP, AUSNAHME_FUNKTIONEN]).toEqual(["Aufenthaltstitel und Arbeitserlaubnis", "Bahnarzt-Untersuchung", ["200", "250", "300"]]);
    const ungueltig = { ...gueltig, pruefung: { status: "ungueltig", wer: "Verwaltung", am: "2026-10-08T09:00:00.000Z" } };
    const p = maPlanbar([ungueltig], [T], ["100 SI"], JETZT);
    expect(p.planbar, "un Pflicht qui cesse de compter ferme même une fonction dont le Schein est bon").toBe(false);
    expect(p.alleFunktionen, "le Bahnarzt ne ferme pas TOUT : Helfer, BAE et SAS restent ouverts").toBe(false);
    expect(p.gesperrteFunktionen, "il énumère ce qu'il ferme").toEqual(["100"]);
    expect(sperrGruendeText(p.gruende)).toBe(`${AUSNAHME_TYP} (ungültig) — nicht planbar als SI`);
    for (const fn of [["200 HELFER"], ["250 BAE"], ["300 SAS"]])
      expect(maPlanbar([ungueltig], [T], fn, JETZT), `${fn} reste planbar`)
        .toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
    // Un AUTRE Pflicht, même geste : il ferme TOUT, Helfer compris, et ne nomme rien.
    const T2 = { ...T, id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit" };
    for (const fn of [["100 SI"], ["200 HELFER"]]) {
      const q = maPlanbar([{ ...ungueltig, typId: "t-auf" }], [T2], fn, JETZT);
      expect(q.planbar, String(fn)).toBe(false);
      expect(q.alleFunktionen, "il les ferme TOUTES").toBe(true);
      expect(q.gesperrteFunktionen, "et n'en énumère aucune").toEqual([]);
      expect(sperrGruendeText(q.gruende)).toBe("Aufenthaltstitel und Arbeitserlaubnis (ungültig)");
    }
  });

  it("et le geste est réversible : rendu « geprüft », l'homme repasse", () => {
    expect(maPlanbar([gueltig], [T], ["100 SI"], JETZT).planbar).toBe(true);
  });

  // ============================================================
  //  11.09.2026 (soir) — ET LE MÊME RAISONNEMENT VAUT POUR LE SCHEIN DE
  //  FONCTION, DEPUIS LA DÉRIVATION DU SEMIS v3 (commit 817079ea).
  //
  //  Chaque homme porte désormais un exemplaire VALABLE et contrôlé de chaque
  //  Schein de ses fonctions. Le semis de la preuve ne peut donc plus « poser
  //  un exemplaire périmé à côté » : `maPlanbar` garderait celui qui satisfait,
  //  la fonction resterait OUVERTE, et la recette accuserait un écran qui a
  //  raison. C'est ce qui a été LU le 11.09 à 17 h 46 : « 375 HIB » rendu
  //  EINSATZBEREIT alors que le Schein périmé venait d'être posé.
  // ============================================================
  it("un Schein de fonction périmé posé à côté d'un exemplaire dérivé VALABLE ne ferme rien", () => {
    const tHib = { id: "t-hib", name: scheinName("375"), kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: ["375"], warnungTage: [30, 7] };
    // L'exemplaire DÉRIVÉ : mêmes dates que le Prüfungsschein générique de
    // l'homme (15.01.2026 → 31.12.2027), même Prüfung.
    const abgeleitet = { id: "d-abg", mitarbeiterId: "m02", typId: "t-hib",
      ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31", deletedAt: null, pruefung: geprueft };
    const totesExemplar = { id: "d-tot", mitarbeiterId: "m02", typId: "t-hib",
      ausgestelltAm: SCHEIN_TOT.ausgestellt, ablaufAm: SCHEIN_TOT.ablauf, deletedAt: null, pruefung: geprueft };
    expect(maPlanbar([abgeleitet, totesExemplar], [tHib], ["375 HIB"], JETZT).planbar,
      "l'exemplaire qui SATISFAIT l'emporte : la fonction reste ouverte").toBe(true);
  });

  it("marquer l'exemplaire dérivé « ungültig » ferme la fonction, et le motif la NOMME", () => {
    const tHib = { id: "t-hib", name: scheinName("375"), kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: ["375"], warnungTage: [30, 7] };
    const gesperrt = { id: "d-abg", mitarbeiterId: "m02", typId: "t-hib",
      ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31", deletedAt: null,
      pruefung: { status: "ungueltig", wer: "Verwaltung", am: "2026-10-08T09:00:00.000Z" } };
    const p = maPlanbar([gesperrt], [tHib], ["375 HIB"], JETZT);
    expect(p.planbar).toBe(false);
    expect(p.alleFunktionen, "ce n'est PAS un Pflicht : il ne ferme pas tout").toBe(false);
    expect(p.gesperrteFunktionen).toEqual(["375"]);
    // C'est la phrase que P2 attend maintenant : « (ungültig) » et non
    // « (abgelaufen 30.09.2026) ». La recette la déduit du geste qu'elle a fait.
    expect(sperrGruendeText(p.gruende))
      .toBe("Prüfungsschein 375 HIB Hilfsbediener (ungültig) — nicht planbar als HIB");
    // …et la fonction VOISINE, dont le Schein compte, reste ouverte.
    const tSi = { id: "t-si", name: scheinName("100"), kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] };
    const dSi = { id: "d-si", mitarbeiterId: "m02", typId: "t-si",
      ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31", deletedAt: null, pruefung: geprueft };
    expect(maPlanbar([gesperrt, dSi], [tHib, tSi], ["100 SI"], JETZT).planbar).toBe(true);
    // Et le radar de l'homme entier nomme la seule fonction fermée.
    expect(sperrChipText(maPlanbar([gesperrt, dSi], [tHib, tSi], ["100 SI", "375 HIB"], JETZT)))
      .toBe("gesperrt für HIB");
  });

  it("le refus de la cellule dit « (ungültig) » et garde sa queue de fonction", () => {
    const g = { typName: scheinName("375"), pruef: "ungueltig", funktionen: ["375"] };
    const txt = zellenRefusText({ erlaubt: false, grund: "tuer", name: "M02 Emre Kaya",
      gruende: [{ code: SPERRE.DOKUMENT, text: g.typName, pruef: g.pruef, funktionen: g.funktionen }] },
    (x) => x, dateLabel);
    expect(txt).toContain("kann nicht eingeplant werden");
    expect(txt).toContain(scheinName("375"));
    expect(txt.endsWith("nicht planbar als HIB"),
      `la passe « el » lit CETTE queue, quel que soit le geste du semis — lu « ${txt} »`).toBe(true);
  });

  it("le Schein de fonction, lui, ne ferme QUE sa fonction", () => {
    const tSi = { id: "t-si", name: scheinName("100"), kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: ["100"], warnungTage: [30, 7] };
    const tHib = { id: "t-hib", name: scheinName("375"), kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: ["375"], warnungTage: [30, 7] };
    const dSi = { id: "d-si", mitarbeiterId: "m02", typId: "t-si",
      ausgestelltAm: SCHEIN_OK.ausgestellt, ablaufAm: SCHEIN_OK.ablauf, deletedAt: null, pruefung: geprueft };
    const dHib = { id: "d-hib", mitarbeiterId: "m02", typId: "t-hib",
      ausgestelltAm: SCHEIN_TOT.ausgestellt, ablaufAm: SCHEIN_TOT.ablauf, deletedAt: null, pruefung: geprueft };
    expect(maPlanbar([dSi, dHib], [tSi, tHib], ["100 SI"], JETZT).planbar,
      "la cellule Sipo tient").toBe(true);
    const hib = maPlanbar([dSi, dHib], [tSi, tHib], ["375 HIB"], JETZT);
    expect(hib.planbar, "la cellule Hilfsbediener, non").toBe(false);
    expect(sperrGruendeText(hib.gruende))
      .toBe("Prüfungsschein 375 HIB Hilfsbediener (abgelaufen 30.09.2026) — nicht planbar als HIB");
  });
});

// ============================================================
//  ⑦ LA FORME DE LA SONDE
// ============================================================
describe("⑦ la sonde a la forme d'une recette de campagne", () => {
  it("elle exporte `probe` avec ses quatre champs", () => {
    expect(probe.nom).toBe("rz-vw-pruefungsschein-funktion");
    expect(probe.braucht, "elle se joue sous une session de profil").toBe("sitzung");
    expect(typeof probe.origine).toBe("string");
    expect(probe.origine.length).toBeGreaterThan(20);
    expect(typeof probe.joue).toBe("function");
  });

  it("elle rend ses verdicts par `o.ok` et mesure par `o.mesure`", () => {
    expect(REZEPT).toMatch(/o\.ok\(/);
    expect(REZEPT).toMatch(/o\.mesure\(/);
  });

  it("elle ne touche ni la production, ni la base, ni la cascade du plan", () => {
    // Les interdits du contrat (REZEPTE §4) et la doctrine du module partagé :
    // le « × » d'une carte est `delB`, la cascade qui supprime la Baustelle
    // dans toute l'application.
    expect(REZEPT, "jamais la production").not.toContain("josan-cockpit.de");
    expect(REZEPT, "jamais un `eval` dans la page").not.toMatch(/[^a-zA-Z_.]eval\s*\(/);
    expect(REZEPT, "jamais le « × » d'une carte du plan").not.toContain("wm-del");
    expect(REZEPT, "aucun mot de passe, aucun jeton").not.toMatch(/passwor[dt]|token|service_role/i);
  });

  it("elle attend zéro écriture en vol avant tout rechargement (§7.16)", () => {
    const reloads = (REZEPT.match(/page\.reload\(/g) || []).length;
    const wartet = (REZEPT.match(/schreibungenAbwarten\(/g) || []).length;
    expect(reloads, "au moins un rechargement : le verdict se prend après").toBeGreaterThan(0);
    expect(wartet, "chaque rechargement est précédé d'une attente des écritures").toBeGreaterThanOrEqual(reloads);
  });

  it("son ménage est gardé par une variable d'environnement — jamais joué par surprise", () => {
    expect(REZEPT).toContain("JOSAN_V10_AUFRAEUMEN");
    expect(REZEPT).toContain("JOSAN_V10_SCHRITT");
  });
});

// ============================================================
//  ⑧ LA CASSE DE L'ÉCRAN — « UN STATUT SE LIT DANS SA PASTILLE, EN CASSE
//     NEUTRE » (11.09.2026, 17 h 46).
//
//  `.kf-chip` porte `text-transform:uppercase` et `innerText` rend le texte
//  TRANSFORMÉ : l'écran écrit `tt("einsatzbereit")`, la sonde lit
//  « EINSATZBEREIT ». Six assertions justes ont rougi pour cela seul, et deux
//  attentes ont tourné soixante secondes à côté d'un fait déjà vrai.
//  Ce banc garde LE FAIT sur lequel la doctrine repose (la feuille de style),
//  et les deux formes de comparaison de la recette.
// ============================================================
describe("⑧ les pastilles vivent en capitales, et la recette les compare en casse neutre", () => {
  it("la feuille de style met bien `.kf-chip` en capitales", () => {
    // Le jour où cette règle disparaît, la casse neutre reste juste — mais la
    // RAISON écrite dans la recette devient fausse, et ce banc le dira.
    expect(STIL, "`.kf-chip` doit porter text-transform:uppercase")
      .toMatch(/\.kf-chip\{[^}]*text-transform:uppercase/);
    // Le motif et le titre d'une carte, EUX, ne sont pas transformés : c'est
    // pourquoi la recette y garde une comparaison exacte, « mot pour mot ».
    expect(STIL).toMatch(/\.kf-item-g\{(?![^}]*text-transform)[^}]*\}/);
    expect(STIL).toMatch(/\.kf-item-t\{(?![^}]*text-transform)[^}]*\}/);
    // La fonction d'une ligne de carte du Wochenplan l'est, elle.
    expect(STIL, "`.wm-ci em` porte aussi text-transform:uppercase")
      .toMatch(/\.wm-ci em\{[^}]*text-transform:uppercase/);
  });

  it("`istGeprueft` lit le MOT de la pastille, en capitales comme en minuscules", () => {
    expect(istGeprueft("✓ GEPRÜFT · VT2609 VERWALTUNG · PETRA SOMMER · 23.09.2026, 00:00")).toBe(true);
    expect(istGeprueft("✓ geprüft")).toBe(true);
    expect(istGeprueft("⚠ UNGÜLTIG · VT2609 VERWALTUNG · 08.10.2026, 09:00")).toBe(false);
    expect(istGeprueft("⚠ UNKLAR")).toBe(false);
    // Le piège du mot dans le mot : « noch nicht kontrolliert » est le libellé
    // de `ungeprueft` (PRUEF_LABEL) et ne doit surtout pas passer pour un
    // contrôle fait.
    expect(istGeprueft("⚠ NOCH NICHT KONTROLLIERT")).toBe(false);
    expect(istGeprueft("")).toBe(false);
  });

  it("les quatre libellés de contrôle que la pastille peut porter sont ceux de la règle", () => {
    expect(Object.values(PRUEF_LABEL).sort())
      .toEqual(["geprüft", "noch nicht kontrolliert", "unklar", "ungültig"].sort());
    // Un seul d'entre eux contient le mot « geprüft » : c'est ce qui rend
    // `istGeprueft` sûr, et ce banc le vérifie au lieu de le supposer.
    expect(Object.values(PRUEF_LABEL).filter((w) => /gepr[üu]ft/i.test(w))).toEqual(["geprüft"]);
  });

  it("aucune comparaison de pastille ne reste sensible à la casse dans la recette", () => {
    // La forme fautive, mot pour mot : `norm(<quelque chose>.pastille) === "…"`.
    // Elle rendait « lu EINSATZBEREIT » sur une attente de « einsatzbereit ».
    expect(REZEPT, "une pastille ne se compare plus par `norm(...) === ...`")
      .not.toMatch(/norm\([^)]*pastille[^)]*\)\s*===/);
    // Et la reconnaissance de la pastille « ⚠ Voraussetzung · SI » passe par
    // une casse abaissée des deux côtés.
    expect(REZEPT).toContain('kl(c).startsWith("⚠ voraussetzung")');
    // Les trois outils de la casse neutre existent, et la recette les emploie.
    for (const w of ["const kl = (t) => norm(t).toLowerCase()",
      "const gleichK = (a, b) => kl(a) === kl(b)",
      "const enthaeltK = (t, x) => kl(t).includes(kl(x))"])
      expect(REZEPT, `la recette doit porter « ${w} »`).toContain(w);
  });

  it("les libellés attendus, eux, n'ont pas bougé d'un caractère", () => {
    // La casse neutre ne doit JAMAIS servir à relâcher un libellé : ce sont
    // toujours les mots de la règle que la recette attend.
    for (const w of ["einsatzbereit", "gesperrt", "gesperrt für", "⚠ Voraussetzung · "])
      expect(REZEPT, `« ${w} » reste écrit tel quel dans la recette`).toContain(w);
  });
});

// ============================================================
//  ⑨ LE MÉNAGE NE RETIRE QUE CE QUE LA RECETTE A CRÉÉ.
//
//  CE QUI EST ARRIVÉ. La passe 5 du 11.09.2026 (AUFRAEUMEN=1) a archivé les
//  deux exemplaires DÉRIVÉS de M02 en les prenant pour les siens : elle visait
//  « la carte de ce type », et un type ne distingue pas deux exemplaires. M02
//  est devenu « nicht planbar », et il a fallu une main pour les ramener
//  (BEFUNDE du 11.09, 18 h 20).
//
//  LA DÉCISION VIT MAINTENANT DANS UNE FONCTION PURE, `aufraeumPlan`, et c'est
//  ici qu'elle se joue — sans navigateur, sans base, sans écran.
// ============================================================
describe("⑨ `aufraeumPlan` : ce qui s'archive, ce qui se rend, ce qui reste", () => {
  const TYP_HIB = scheinName("375");
  const TYP_SI = scheinName("100");
  const GEPRUEFT = "✓ GEPRÜFT · VT2609 VERWALTUNG · PETRA SOMMER · 23.09.2026, 00:00";
  const UNGUELTIG = "⚠ UNGÜLTIG · VT2609 VERWALTUNG · PETRA SOMMER · 08.10.2026, 09:00";
  /** L'exemplaire DÉRIVÉ du semis v3 : mêmes dates que le Prüfungsschein
   *  générique de l'homme, lues à l'écran en année sur deux chiffres. */
  const abgeleitet = (typName, pruefung = GEPRUEFT) =>
    ({ typName, ausgestellt: "15.01.26", bis: "31.12.27", pruefung });
  /** L'exemplaire que la recette POSE quand le dossier est vide. */
  const gelegtTot = { typName: TYP_HIB, ausgestellt: bisLabel(SCHEIN_TOT.ausgestellt),
    bis: bisLabel(SCHEIN_TOT.ablauf), pruefung: GEPRUEFT };

  it("les deux dates se lisent comme l'écran les écrit, et se relisent en entier", () => {
    expect(bisLabel("2026-09-30")).toBe("30.09.26");
    expect(bisLabel("2027-12-31")).toBe("31.12.27");
    expect(bisLabel("")).toBe("");
    expect(bisVollJahr("30.09.26")).toBe("30.09.2026");
    expect(bisVollJahr("30.09.2026")).toBe("30.09.2026");
    expect(bisVollJahr("")).toBe("");
    // C'est la chaîne que P2 compose pour un exemplaire périmé, et c'est celle
    // que `berlinDatum` écrit dans le motif.
    expect(bisVollJahr(bisLabel(SCHEIN_TOT.ablauf))).toBe("30.09.2026");
  });

  it("LE PIÈGE : l'exemplaire dérivé échoit LE MÊME JOUR que celui que la recette poserait", () => {
    // 31.12.2027 des deux côtés. Seule la date d'ÉMISSION les sépare : un
    // repère bâti sur la seule échéance archiverait la pièce de l'homme.
    expect(bisLabel(SCHEIN_OK.ablauf)).toBe(abgeleitet(TYP_SI).bis);
    expect(bisLabel(SCHEIN_OK.ausgestellt)).not.toBe(abgeleitet(TYP_SI).ausgestellt);
    const repere = { typName: TYP_SI, ausgestellt: bisLabel(SCHEIN_OK.ausgestellt), bis: bisLabel(SCHEIN_OK.ablauf) };
    expect(gleicheMarkeK(abgeleitet(TYP_SI), repere),
      "l'exemplaire dérivé ne porte PAS le repère de la recette").toBe(false);
    expect(marke(abgeleitet(TYP_SI))).toEqual({ typName: TYP_SI, ausgestellt: "15.01.26", bis: "31.12.27" });
  });

  it("CARNET VIDE : le ménage ne touche à RIEN (le défaut du 11.09, rejoué)", () => {
    // C'est l'état normal du monde VT2609 : la recette n'a rien posé, elle a
    // seulement marqué, ou même rien du tout. Aucune pièce ne doit partir.
    const karten = [abgeleitet(TYP_SI), abgeleitet(TYP_HIB),
      { typName: PFLICHT_TYP, ausgestellt: "15.01.26", bis: "31.12.27", pruefung: GEPRUEFT }];
    const plan = aufraeumPlan({ erzeugt: [], markiert: [] }, karten);
    expect(plan.loeschen, "AUCUN exemplaire trouvé déjà là ne part à la corbeille").toEqual([]);
    expect(plan.zurueck).toEqual([]);
  });

  it("MARQUÉ, JAMAIS CRÉÉ : la pièce se rend à « ✓ geprüft » et ne s'archive pas", () => {
    const marque = abgeleitet(TYP_HIB, UNGUELTIG);
    const plan = aufraeumPlan({ erzeugt: [], markiert: [marke(marque)] },
      [abgeleitet(TYP_SI), marque]);
    expect(plan.loeschen, "on n'archive pas ce qu'on a seulement marqué").toEqual([]);
    expect(plan.zurueck).toEqual([marke(marque)]);
  });

  it("…et une pièce déjà rendue à « ✓ geprüft » n'est pas rendue deux fois", () => {
    const rendue = abgeleitet(TYP_HIB, GEPRUEFT);
    const plan = aufraeumPlan({ erzeugt: [], markiert: [marke(rendue)] }, [rendue]);
    expect(plan.zurueck).toEqual([]);
    expect(plan.loeschen).toEqual([]);
  });

  it("11.09 19 h 25 · une pièce marquée « ungültig » par une PASSE PRÉCÉDENTE (note VT10) se rend, même hors carnet", () => {
    // Mesuré au ménage de 19 h 21 : la Bahnarzt marquée par la passe vw-pflicht (autre
    // lancement, carnet vide) restait « ungültig », et M02 fermé pour toutes ses fonctions.
    const bahnarzt = { ...abgeleitet(TYP_HIB), typName: "Bahnarzt-Untersuchung", pruefung: "✕ ungültig",
      notiz: "VT10-PSF Gegenprobe Pruefungsschein pro Funktion — wird sofort zurueckgenommen" };
    const fremd = { ...abgeleitet(TYP_HIB), typName: "Aufenthaltstitel und Arbeitserlaubnis", pruefung: "✕ ungültig",
      notiz: "Kopie unleserlich" };
    const plan = aufraeumPlan({ erzeugt: [], markiert: [] }, [bahnarzt, fremd]);
    expect(plan.zurueck.map((z) => z.typName), "la note de la recette fait foi, pas le carnet").toEqual(["Bahnarzt-Untersuchung"]);
    expect(plan.loeschen, "rien ne s'archive").toEqual([]);
  });

  it("CRÉÉ : seule la pièce POSÉE part, l'exemplaire du même type reste", () => {
    const karten = [abgeleitet(TYP_HIB), gelegtTot];
    const plan = aufraeumPlan({ erzeugt: [marke(gelegtTot)], markiert: [] }, karten);
    expect(plan.loeschen).toEqual([marke(gelegtTot)]);
    // L'exemplaire dérivé du MÊME type est nommé, et laissé.
    const gelassen = plan.gelassen.find((g) => g.bis === "31.12.27");
    expect(gelassen, "l'exemplaire trouvé déjà là doit être nommé dans `gelassen`").toBeTruthy();
    expect(gelassen.warum).toMatch(/jamais archivée/);
  });

  it("MÊME ÉCHÉANCE, AUTRE ÉMISSION : le dérivé survit quand la pièce posée a disparu", () => {
    // La recette avait posé un SCHEIN_OK (01.09.26 → 31.12.27) ; une main l'a
    // retiré entre-temps. Le dossier ne porte plus que le DÉRIVÉ, qui échoit
    // le même jour. Le ménage ne doit pas se tromper de pièce.
    const repere = { typName: TYP_SI, ausgestellt: bisLabel(SCHEIN_OK.ausgestellt), bis: bisLabel(SCHEIN_OK.ablauf) };
    const plan = aufraeumPlan({ erzeugt: [repere], markiert: [] }, [abgeleitet(TYP_SI)]);
    expect(plan.loeschen, "rien ne part : la pièce de la recette n'est plus là").toEqual([]);
    expect(plan.gelassen.some((g) => /n'est plus au dossier/.test(g.warum))).toBe(true);
  });

  it("DEUX PIÈCES AU MÊME REPÈRE : on n'archive pas au hasard", () => {
    const jumeau = { ...gelegtTot };
    const plan = aufraeumPlan({ erzeugt: [marke(gelegtTot)], markiert: [] }, [gelegtTot, jumeau]);
    expect(plan.loeschen).toEqual([]);
    expect(plan.gelassen[0].warum).toMatch(/on n'archive pas au hasard/);
  });

  it("CRÉÉ **ET** MARQUÉ : la pièce se rend, elle ne s'archive jamais", () => {
    // Cas de bord volontaire : si les deux listes désignaient la même pièce,
    // c'est la plus prudente qui l'emporte. Une pièce rendue peut être
    // archivée plus tard ; une pièce archivée par erreur bloque un homme.
    const m = { ...gelegtTot, pruefung: UNGUELTIG };
    const plan = aufraeumPlan({ erzeugt: [marke(m)], markiert: [marke(m)] }, [m]);
    expect(plan.loeschen).toEqual([]);
    expect(plan.zurueck).toEqual([marke(m)]);
  });

  it("ménage rejoué : une pièce déjà partie n'est ni un échec ni un second geste", () => {
    const plan = aufraeumPlan({ erzeugt: [marke(gelegtTot)], markiert: [] }, [abgeleitet(TYP_SI)]);
    expect(plan.loeschen).toEqual([]);
    expect(plan.gelassen).toEqual([{ ...marke(gelegtTot), warum: "déjà hors du dossier" }]);
  });

  it("la recette confie sa décision à cette fonction, et n'archive plus par type", () => {
    expect(REZEPT, "le ménage appelle la fonction pure").toContain("aufraeumPlan(SPUR, kartenJetzt)");
    expect(REZEPT, "le carnet est le seul mandat du ménage").toContain("const SPUR = { erzeugt: [], markiert: [] }");
    // La forme fautive du 11.09 : viser une carte par son seul type pour
    // l'archiver. Elle ne doit plus exister.
    expect(REZEPT).not.toMatch(/dokAktion\(page,\s*\{\s*typName,\s*was:\s*"loeschen"\s*\}\)/);
    // Et le motif du marquage est écrit, pour qu'une passe suivante reconnaisse
    // sa propre marque au lieu de la prendre pour un blocage étranger.
    expect(REZEPT).toContain("VT10 Probe: Schein zur Prüfung gesperrt");
  });
});

// ============================================================
//  ⑩ LE FORMULAIRE LAISSÉ OUVERT — pourquoi P6 lisait « le bouton ＋ Typ
//     n'est pas offert » sur un écran qui l'offre toujours.
// ============================================================
describe("⑩ « ＋ Typ » disparaît du DOM tant qu'un formulaire de type est ouvert", () => {
  it("l'écran RETIRE le bouton, il ne le désactive pas", () => {
    // `{!form && <button …>＋ {tt("Typ")}</button>}` : un formulaire laissé
    // ouvert derrière P1 rendait P6 impossible, et la recette accusait l'écran.
    // Le gabarit s'étale sur plusieurs lignes (le `onClick` porte une flèche,
    // donc des « > ») : on le lit en bloc, borné, et non caractère à caractère.
    // 22.10 (SIM5, S010-DROIT-01) : le « ＋ Typ » porte DEUX gardes depuis que
    // l'écran demande à `torWache` avant d'offrir le geste — `{!form &&
    // !wacheFehler && <button …>}`. La loi de cette clause ne bouge pas d'un
    // mot : le bouton est RETIRÉ, et `!form` le retire toujours. Seule la
    // graphie se desserre, juste assez pour une garde de plus et pas plus :
    // `[^<]` interdit d'enjamber une autre balise, donc un bouton seulement
    // `disabled`, ou un « ＋ Typ » qui ne dépendrait plus de `!form`, rougit
    // encore ici. Une loi se cite par ce qu'elle EST, pas par sa ponctuation.
    expect(ECRAN).toMatch(/\{!form &&[^<]{0,40}<button[\s\S]{0,400}?＋ \{tt\("Typ"\)\}<\/button>\}/);
    // Le même motif garde le « ＋ Dokument hinzufügen » de l'Unterlagenkasten.
    // 22.10 (SIM5, X05-MISSING-REASON) : il porte DEUX gardes depuis que SA
    // section demande elle aussi à `torWache` avant d'offrir le geste —
    // `{!form && !wacheFehler && <button …>}`. Même desserrage que le « ＋
    // Typ » juste au-dessus, et pour la même raison : la loi ne bouge pas d'un
    // mot (le bouton est RETIRÉ, et `!form` le retire toujours), seule la
    // ponctuation cède, juste assez pour une garde de plus et pas plus.
    // `[^<]` interdit d'enjamber une autre balise, donc un bouton seulement
    // `disabled`, ou un « ＋ Dokument hinzufügen » qui ne dépendrait plus de
    // `!form`, rougit encore ici.
    expect(ECRAN).toMatch(/\{!form &&[^<]{0,40}<button[\s\S]{0,400}?＋ \{tt\("Dokument hinzufügen"\)\}<\/button>\}/);
  });

  it("P1 referme toujours par « Abbrechen », et P6 refuse d'abord tout formulaire ouvert", () => {
    expect(REZEPT, "le finally de P1 referme le formulaire")
      .toContain('typFormularKnopf(page, "Abbrechen")');
    expect(REZEPT, "P1 mesure qu'aucun formulaire ne reste ouvert")
      .toContain("p1_formular_geschlossen");
    expect(REZEPT, "P6 regarde avant de chercher le bouton")
      .toContain("p6_altes_formular");
    // L'ordre compte : la lecture du formulaire précède l'appel à « ＋ Typ ».
    expect(REZEPT.indexOf("p6_altes_formular")).toBeLessThan(REZEPT.indexOf("p6_typ_neu"));
  });
});
