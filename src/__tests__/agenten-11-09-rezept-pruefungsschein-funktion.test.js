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
import { pruefungsscheinName, PRUEFUNGSSCHEIN_TYPEN_STANDARD, DOKUMENT_TYPEN_BASIS } from "../modules/verwaltung/repository.js";
import { maPlanbar, sperrGrundText, sperrGruendeText, sperrChipText } from "../modules/verwaltung/logic.js";
import { zellenRefusText, SPERRE } from "../modules/einsatzsteuerung/logic.js";
import auto from "../i18n.auto.js";

import {
  probe, KATALOG, label, kuerzel, scheinName, mannWaehlen,
  PFLICHT_TYP, SCHEIN_OK, SCHEIN_TOT, PLAN_TAG,
} from "../../scripts/v10/schirm/proben/rz-vw-pruefungsschein-funktion.schirm.mjs";

const DATENSATZ = JSON.parse(readFileSync(new URL("./vt2609/welt/datensatz.json", import.meta.url), "utf8"));
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ECRAN = src("../modules/verwaltung/components/VerwaltungBereich.jsx");
const REGEL = src("../modules/verwaltung/logic.js");
const PORTE = src("../modules/einsatzsteuerung/logic.js");
const APP = src("../legacy/App.jsx");
const BOX = src("../components/Bestaetigen.jsx");
const I18N = src("../i18n.js");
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

  it("les treize types standard ne sont Pflicht pour personne et ne nomment que LEUR fonction", () => {
    expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD).toHaveLength(13);
    for (const t of PRUEFUNGSSCHEIN_TYPEN_STANDARD) {
      expect(t.pflicht, `${t.name} n'est exigé de personne d'autre`).toBe(false);
      expect(t.voraussetzungFuerFunktionen, `${t.name} ne nomme qu'une fonction`).toHaveLength(1);
    }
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
    ["Dokumente & Scheine", ["APP"]],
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
    expect(nichtImRezept.sort()).toEqual([
      "Dokument als ungültig markieren?",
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

  it("chaque libellé est une clef de langue connue de la maison (les six langues ou la table écrite à la main)", () => {
    // n°337 : une entrée présente mais mal orthographiée traverse les gardiens
    // sans un mot. L'allemand fait foi ; s'il n'est nulle part dans les tables
    // de langue, c'est qu'il n'est pas le libellé qu'on croit.
    const bekannt = (w) => ((auto.fr || {})[w] !== undefined) || I18N.includes(`"${w}"`);
    const unbekannt = LIBELLES.map(([w]) => w).filter((w) => !bekannt(w));
    expect(unbekannt, "libellés qu'aucune table de langue ne connaît").toEqual([]);
  });

  it("les libellés NEUFS du chantier vivent dans les cinq langues", () => {
    for (const cle of ["nicht planbar als", "gesperrt für", "Voraussetzung für",
      "Voraussetzung für Funktionen", "einsatzbereit",
      "Keine Funktion angekreuzt: dieses Dokument sperrt niemanden."])
      for (const lg of ["fr", "en", "tr", "pl", "ro"])
        expect(typeof (auto[lg] || {})[cle], `${lg} · ${cle}`).toBe("string");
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
    expect(sperrGrundText(GRUND_PFLICHT)).toBe("Bahnarzt-Untersuchung (ungültig)");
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

  it("plusieurs motifs se joignent par « · » — la recette lit donc la QUEUE, pas le tout", () => {
    expect(sperrGruendeText([GRUND_PFLICHT, GRUND_SCHEIN]))
      .toBe("Bahnarzt-Untersuchung (ungültig) · Prüfungsschein 375 HIB Hilfsbediener (abgelaufen 30.09.2026) — nicht planbar als HIB");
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
    expect(m.name).toBe("M02 Emre Kaya");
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
    // Les treize types arrivent vides : chaque autre fonction de l'homme est
    // fermée « (fehlt) », et la pastille les nomme toutes. C'est pourquoi la
    // recette LIT le régime à l'écran avant de choisir sa forme d'assertion.
    const p = maPlanbar([], typen, ["175 SA W"], JETZT, streng);
    expect(p.planbar).toBe(false);
    expect(p.gesperrteFunktionen).toEqual(["175"]);
    // …et sous le régime par défaut, rien de tout cela ne ferme.
    expect(maPlanbar([], typen, ["175 SA W"], JETZT).planbar).toBe(true);
  });

  it("la semaine d'essai du plan est hors de la fenêtre de campagne, et c'est un lundi", () => {
    expect(PLAN_TAG).toBe("2026-10-12");
    const d = new Date(2026, 9, 12);
    expect(d.getDay(), "lundi = 1 au sens de Date").toBe(1);
    const fin = String(DATENSATZ.periode && (DATENSATZ.periode.bis || DATENSATZ.periode.ende) || "");
    if (fin) expect(PLAN_TAG > fin, `le ${PLAN_TAG} doit suivre la fin de campagne (${fin})`).toBe(true);
  });
});

// ============================================================
//  ⑥ L'ÉCART ASSUMÉ DE LA CONTRE-ÉPREUVE PFLICHT
// ============================================================
describe("⑥ pourquoi la contre-épreuve passe par le contrôle et non par un dépôt périmé", () => {
  const T = { id: "t-arzt", name: PFLICHT_TYP, kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] };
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

  it("marquer l'exemplaire valable « ungültig » ferme, et le motif ne nomme aucune fonction", () => {
    const ungueltig = { ...gueltig, pruefung: { status: "ungueltig", wer: "Verwaltung", am: "2026-10-08T09:00:00.000Z" } };
    const p = maPlanbar([ungueltig], [T], ["100 SI"], JETZT);
    expect(p.planbar, "un Pflicht qui cesse de compter ferme même une fonction dont le Schein est bon").toBe(false);
    expect(p.alleFunktionen, "il les ferme TOUTES").toBe(true);
    expect(p.gesperrteFunktionen, "et n'en énumère aucune").toEqual([]);
    expect(sperrGruendeText(p.gruende)).toBe(`${PFLICHT_TYP} (ungültig)`);
    expect(sperrGruendeText(p.gruende)).not.toMatch(/nicht planbar als/);
  });

  it("et le geste est réversible : rendu « geprüft », l'homme repasse", () => {
    expect(maPlanbar([gueltig], [T], ["100 SI"], JETZT).planbar).toBe(true);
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
