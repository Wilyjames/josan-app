// ============================================================
//  11.09.2026 — LE BANC DES NEUF RECETTES « DOKUMENTATION ».
//
//  CE QU'IL EST. Les recettes d'écran `scripts/v10/schirm/proben/rz-dok-*.schirm.mjs`
//  prouvent au navigateur le module « Documentation par Abteilung » (commit
//  5f206781). Elles ne peuvent pas importer le code de l'application : elles
//  tournent contre un build DÉPLOYÉ, pas contre ces fichiers. Elles en gardent
//  donc une COPIE des libellés, dans une seule table — `WORTE`
//  (`_rz-dok-gemeinsam.mjs`). Ce banc est le contrat de cette copie : chaque
//  mot que les recettes attendent à l'écran doit exister, AUJOURD'HUI, dans le
//  fichier qui le rend.
//
//  POURQUOI IL EXISTE. Un libellé qui change dans l'application et pas dans la
//  recette donne un ROUGE D'INSTRUMENT au navigateur : la recette accuse une
//  porte parfaitement saine, et on cherche le défaut dans le magasin. Le jour
//  où le mot bouge, c'est ICI que ça doit rougir — en une seconde, sans
//  Chrome, avant le lauf.
//
//  CE QU'IL NE PROUVE PAS, dit tout de suite (« un banc n'est pas un
//  navigateur ») : que les recettes PASSENT. Il ne clique rien, n'ouvre aucune
//  page, ne télécharge aucun fichier. Il prouve seulement que le vocabulaire
//  des recettes est celui du code, et que les faits de structure qu'elles
//  tiennent pour acquis (le menu, les droits, les périodes, les destinataires)
//  sont ceux de la maison.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

import {
  WORTE, dateinameFuer, ohneAnfuehrung, enthaelt, KAMPAGNE_TAGE, KAMPAGNE_MONAT, KAMPAGNE_JAHR,
} from "../../scripts/v10/schirm/proben/_rz-dok-gemeinsam.mjs";
import {
  ABTEILUNGEN, PERIODEN, PERIODE_LABEL, EMPFAENGER, MASKE_TEXT, LEER_TEXT,
  dokuDateiname, periodeSpanne, abteilungenFuer,
} from "../modules/dokumentation/logic.js";
import { SCHREIB_BEREICHE, DROLE_LABEL, STATS_BASE, DISPO_ALLOW, unentziehbar } from "../lib/roles.js";
import { AKTION_LABEL } from "../modules/verlauf/aktionen.js";
import auto from "../i18n.auto.js";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ECRAN = src("../modules/dokumentation/components/DokumentationBereich.jsx");
const REGEL = src("../modules/dokumentation/logic.js");
const PORTE = src("../modules/dokumentation/repository.js");
const ZIP = src("../modules/dokumentation/zip.js");
const GLOCKE = src("../modules/notifications/components/NotificationCenter.jsx");
const GLOCKE_KNOPF = src("../modules/notifications/components/NotificationBell.jsx");
const VORSCHAU = src("../components/DateiVorschau.jsx");
const VERLAUF = src("../modules/verlauf/components/VerlaufView.jsx");
const SUCHE = src("../lib/konsequenzen.js");
const APP = src("../legacy/App.jsx");
const BAUSTELLE = src("../modules/dateien/components/BaustellenPostfach.jsx");
const FUHRPARK = src("../modules/fuhrpark/components/FuhrparkBereich.jsx");
const PDF = src("../lib/export/pdf.js");

const REZEPTE = {
  gemeinsam: src("../../scripts/v10/schirm/proben/_rz-dok-gemeinsam.mjs"),
  material: src("../../scripts/v10/schirm/proben/rz-dok-material.schirm.mjs"),
  einsatzleiter: src("../../scripts/v10/schirm/proben/rz-dok-einsatzleiter.schirm.mjs"),
  kraftstoff: src("../../scripts/v10/schirm/proben/rz-dok-kraftstoff.schirm.mjs"),
  lohn: src("../../scripts/v10/schirm/proben/rz-dok-lohn-senden.schirm.mjs"),
  chefin: src("../../scripts/v10/schirm/proben/rz-dok-chefin-glocke.schirm.mjs"),
  lnb: src("../../scripts/v10/schirm/proben/rz-dok-lnb-postfach.schirm.mjs"),
  fuhrpark: src("../../scripts/v10/schirm/proben/rz-dok-fuhrpark-postfach.schirm.mjs"),
  sprache: src("../../scripts/v10/schirm/proben/rz-dok-sprache.schirm.mjs"),
  recht: src("../../scripts/v10/schirm/proben/rz-dok-recht.schirm.mjs"),
};

/** Le fichier contient-il ce mot, guillemets et blancs normalisés ?
 *  Un fichier SOURCE écrit ses guillemets échappés (`„Abgerechnet als\"` dans
 *  le JSX) : on retire l'antislash avant de comparer, sinon un mot présent à
 *  l'écran paraîtrait absent du code. */
const quelle = (s) => ohneAnfuehrung(String(s).replace(/\\(["'])/g, "$1"));
const porte = (datei, wort) => quelle(datei).includes(quelle(wort));

// ============================================================
//  ① LES MOTS DE L'ÉCRAN
// ============================================================
describe("① chaque libellé d'écran attendu par les recettes existe dans DokumentationBereich.jsx", () => {
  const ausDemSchirm = [
    "titel", "untertitelAnfang", "abteilung", "zeitraum", "datum", "erfassterZeitraum",
    "datei", "anzeigen", "pdf", "sendenAn", "senden", "vorgaenge", "ausArchiv",
    "keinRecht", "keinRechtWo", "regelEinsatzSchirm", "postfachKnopf", "postfachToast",
    "postfachOhneDatei",
  ];
  for (const k of ausDemSchirm) {
    it(`« ${WORTE[k]} » (WORTE.${k})`, () => {
      expect(porte(ECRAN, WORTE[k]), `WORTE.${k} n'est plus dans l'écran`).toBe(true);
    });
  }

  it("les trois boutons portent bien leur pictogramme, celui que les recettes visent", () => {
    expect(ECRAN).toContain("👁 {busy === \"vorschau\"");
    expect(ECRAN).toContain("📄 {busy === \"pdf\"");
    expect(ECRAN).toContain("📨 {busy === \"senden\"");
    expect(ECRAN).toContain("⬇ {busy ?");
    // rz-dok-lohn-senden clique « 📨 » et non « Senden » : « Senden an » est
    // un LABEL voisin, et un clic au mot attraperait la mauvaise cible.
    expect(REZEPTE.lohn).toContain("klick(page, \"📨\"");
  });

  it("les boutons sont désactivés pendant le travail — c'est pourquoi les recettes attendent le FAIT", () => {
    expect(ECRAN).toContain("disabled={!!busy}");
    expect(ECRAN).toContain("disabled={busy || !anzahl}");
  });

  it("la section porte le pictogramme 📘, seul repère stable quand le titre est traduit", () => {
    expect(ECRAN).toContain("<Sec ic=\"📘\"");
    expect(REZEPTE.gemeinsam).toContain("\"📘\"");
  });

  it("le nom du fichier se lit à l'écran AVANT le téléchargement (.fns)", () => {
    expect(ECRAN).toContain("className=\"fns\"");
    expect(ECRAN).toContain("{dateiname}");
  });
});

// ============================================================
//  ② LES MOTS DU DOCUMENT
// ============================================================
describe("② chaque libellé de document attendu par les recettes existe dans logic.js / repository.js", () => {
  it("le marqueur du nom écarté est celui de la maison", () => {
    expect(WORTE.maske).toBe(MASKE_TEXT);
    expect(porte(REGEL, WORTE.maske)).toBe(true);
  });

  it("le texte d'une période vide commence comme la recette l'attend", () => {
    expect(LEER_TEXT.startsWith(WORTE.leerAnfang)).toBe(true);
  });

  it("les titres et colonnes de la pièce sont ceux du code", () => {
    // L'assemblage vit dans logic.js, les titres de section dans le collecteur
    // (repository.js) : le mot doit être dans l'un des deux, jamais inventé.
    const codeDerPiece = REGEL + "\n" + PORTE;
    for (const k of ["abschnittEinsatz", "abschnittVerlauf", "kpiVorgaenge", "kpiArchiv",
      "kpiDatensaetze", "anordnungAnfang", "verzeichnisTitel", "spalteAbgerechnet",
      "regelEinsatzDokument"]) {
      expect(porte(codeDerPiece, WORTE[k]), `WORTE.${k} n'est plus dans logic.js ni repository.js`).toBe(true);
    }
    // Et chacun à SA place : le titre de section appartient au collecteur.
    expect(porte(PORTE, WORTE.abschnittEinsatz)).toBe(true);
    expect(porte(REGEL, WORTE.abschnittVerlauf)).toBe(true);
    expect(porte(REGEL, WORTE.verzeichnisTitel)).toBe(true);
  });

  it("la Kennzahl de l'archive et la pastille de l'écran vivent sous la MÊME condition", () => {
    // C'est l'invariant que rz-dok-kraftstoff mesure dans les deux mondes.
    expect(REGEL).toContain("if (archiv > 0) kpis.push({ label: \"Davon aus dem Archiv\"");
    expect(ECRAN).toContain("{vorschau.ausArchiv > 0 &&");
  });

  it("DEUX TYPOGRAPHIES POUR UNE SEULE RÈGLE — constat consigné, et neutralisé par les recettes", () => {
    // L'écran ferme par un guillemet DROIT, la pièce par un guillemet COURBE.
    expect(ECRAN).toContain("„Abgerechnet als\\\"");
    expect(REGEL).toContain("„Abgerechnet als“");
    // Les recettes comparent sans guillemets : les deux formes se valent.
    expect(enthaelt("der Spalte „Abgerechnet als\" steht", "„Abgerechnet als“ steht")).toBe(true);
  });

  it("le nom de fichier que la recette calcule est celui de la maison", () => {
    for (const [label, art, schluessel] of [
      ["Einsatzleitung", "Tag", KAMPAGNE_TAGE[0]],
      ["Materialwirtschaft", "Monat", KAMPAGNE_MONAT],
      ["Kraftstoff", "Jahr", KAMPAGNE_JAHR],
      ["Lohnbuchhaltung", "Tag", KAMPAGNE_TAGE[KAMPAGNE_TAGE.length - 1]],
    ]) {
      const ab = ABTEILUNGEN.find((a) => a.label === label);
      const spanne = periodeSpanne({ art: art.toLowerCase(), datum: schluessel });
      expect(dateinameFuer(label, art, schluessel), `${label}/${art}`)
        .toBe(dokuDateiname({ abteilungId: ab.id, spanne }));
    }
  });
});

// ============================================================
//  ③ LA CLOCHE ET SA PIÈCE
// ============================================================
describe("③ la cloche que rz-dok-chefin-glocke lit est bien celle du code", () => {
  it("le titre de l'avis se compose comme la recette l'attend", () => {
    expect(PORTE).toContain("const titel = `Dokumentation ${abteilung.label} — ${sp.label || sp.schluessel}`");
    expect(REZEPTE.chefin).toContain("`Dokumentation ${ABTEILUNG}`");
  });

  it("la pièce voyage dans `dateien` et son nom dans `dateiName`", () => {
    expect(PORTE).toContain("dateien: [dateiId]");
    expect(PORTE).toContain("dateiName: datei.name || null");
    expect(GLOCKE).toContain("n.dateiName && ids.length === 1");
  });

  it("le bouton de la pièce est un `button.nc-akt` préfixé du trombone", () => {
    expect(GLOCKE).toContain("className=\"nc-akt\"");
    expect(GLOCKE).toContain("📎 {laedt === id");
    expect(porte(GLOCKE, WORTE.anhangFehlt)).toBe(true);
    expect(porte(GLOCKE, WORTE.anhang)).toBe(true);
  });

  it("le clic sur la pièce n'ouvre PAS la carte (stopPropagation) — la recette compte dessus", () => {
    expect(GLOCKE).toContain("onClick={(e) => { e.stopPropagation(); oeffnen(id); }}");
    expect(REZEPTE.chefin).toContain("button.nc-akt");
  });

  it("l'aperçu est celui de la maison, avec les classes que la recette vise", () => {
    expect(GLOCKE).toContain("<DateiVorschau");
    expect(VORSCHAU).toContain("className=\"datei-vorschau-bg\"");
    expect(VORSCHAU).toContain("className=\"datei-vorschau\"");
    expect(VORSCHAU).toContain("<iframe src={objektUrl}");
    expect(REZEPTE.chefin).toContain(".datei-vorschau-bg");
  });

  it("la cloche s'ouvre par `button.nbell` et rend `.nbell-panel`", () => {
    expect(GLOCKE_KNOPF).toContain("className={\"nbell\"");
    expect(GLOCKE_KNOPF).toContain("className=\"nbell-panel\"");
    expect(REZEPTE.chefin).toContain("button.nbell");
  });
});

// ============================================================
//  ④ LE MENU ET LES DROITS D'ACCÈS
// ============================================================
describe("④ le chemin de menu et les profils qui l'ont", () => {
  it("le groupe PROTOKOLL porte « Dokumentation » et « Verlauf (wer hat was getan) »", () => {
    expect(APP).toContain("[\"PROTOKOLL\",[[\"dokumentation\",\"Dokumentation\"");
    expect(porte(APP, WORTE.menuVerlauf)).toBe(true);
  });

  it("« dokumentation » est au socle commun : les sept profils des recettes l'ont", () => {
    expect(STATS_BASE).toContain("dokumentation");
    for (const drole of ["material", "einsatzleiter", "kraftstoff", "lohn", "chefin", "lnb", "fuhrpark", "verwaltung"]) {
      expect(DISPO_ALLOW[drole], drole).toContain("dokumentation");
    }
  });

  it("les deux Postfächer se trouvent où les recettes les cherchent", () => {
    expect(porte(APP, `["postfach","${WORTE.menuPostfach}"`)).toBe(true);
    expect(porte(APP, `["fzpostfach","${WORTE.menuFahrzeugpostfach}"`)).toBe(true);
  });

  it("le Fuhrpark n'a AUCUN écran de journal — c'est pourquoi la ligne de rôle se lit sous la chefin", () => {
    expect(DISPO_ALLOW.fuhrpark).not.toContain("verlauf");
    expect(APP).toContain("export const EIGENE_VERLAUF_DOMAENEN={\n  verwaltung:");
    for (const drole of ["master", "chefin", "teamleiter"]) {
      expect(DISPO_ALLOW[drole], drole).toContain("verlauf");
    }
  });

  it("le Verlauf se cherche par le CODE de l'acte, et rend le rôle dans sa puce", () => {
    // La recherche vit dans `lib/konsequenzen.js#verlaufSuchen`, que la vue
    // appelle : elle balaie `e.aktion` — le CODE — et non son libellé.
    expect(SUCHE).toContain("const heu = [e.aktion, e.akteur, e.rolle");
    expect(VERLAUF).toContain("verlaufSuchen(quelle, {");
    expect(VERLAUF).toContain("className=\"vlf-akt b grow\"");
    expect(VERLAUF).toContain("className=\"kf-chip grau\"");
    expect(porte(VERLAUF, WORTE.suchfeldVerlauf)).toBe(true);
    expect(REZEPTE.chefin).toContain("input.vlf-such");
  });
});

// ============================================================
//  ⑤ LES ABTEILUNGEN, LES PÉRIODES, LES DESTINATAIRES
// ============================================================
describe("⑤ ce que les recettes croient du catalogue est ce que le catalogue dit", () => {
  it("chaque Abteilung recopiée dans WORTE s'écrit « {ikone} {label} », comme le sélecteur", () => {
    const paires = {
      abtEinsatz: "einsatzleitung", abtBestaetigung: "bestaetigung", abtDurchfuehrung: "durchfuehrung",
      abtKraftstoff: "kraftstoff", abtMaterial: "material", abtFuhrpark: "fuhrpark",
      abtLohn: "lohn", abtLn: "ln",
    };
    for (const [k, id] of Object.entries(paires)) {
      const a = ABTEILUNGEN.find((x) => x.id === id);
      expect(a, id).toBeTruthy();
      expect(WORTE[k], `WORTE.${k}`).toBe(`${a.ikone} ${a.label}`);
    }
    expect(ECRAN).toContain("{a.ikone} {tt(a.label)}");
  });

  it("un profil ne voit QUE ses Abteilungen — ce que les recettes affirment profil par profil", () => {
    expect(abteilungenFuer("material").map((a) => a.label)).toEqual(["Materialwirtschaft"]);
    expect(abteilungenFuer("kraftstoff").map((a) => a.label)).toEqual(["Kraftstoff"]);
    expect(abteilungenFuer("lnb").map((a) => a.label)).toEqual(["LN-Management"]);
    expect(abteilungenFuer("fuhrpark").map((a) => a.label)).toEqual(["Fuhrpark"]);
    // Le lohn en a DEUX, et la Durchführung vient EN PREMIER : sans choix
    // explicite, la pièce envoyée serait la mauvaise (rz-dok-lohn-senden).
    expect(abteilungenFuer("lohn").map((a) => a.label)).toEqual(["Durchführung", "Lohnbuchhaltung"]);
    expect(abteilungenFuer("einsatzleiter")[0].label).toBe("Einsatzleitung");
    expect(abteilungenFuer("chefin").length).toBe(ABTEILUNGEN.length);
    expect(REZEPTE.lohn).toContain("WORTE.abtLohn");
  });

  it("les trois périodes et les trois destinataires du Wortlaut", () => {
    expect(PERIODEN.map((p) => PERIODE_LABEL[p])).toEqual(["Tag", "Monat", "Jahr"]);
    expect(EMPFAENGER.map((e) => e.label))
      .toEqual([WORTE.empfaengerGf, WORTE.empfaengerTl, WORTE.empfaengerAdmin]);
    expect(EMPFAENGER[0].an).toBe("dispo:chefin");
  });

  it("les sections que les recettes nomment sont celles des collecteurs", () => {
    for (const t of WORTE.abschnitteMaterial) expect(porte(PORTE, t), t).toBe(true);
    for (const t of WORTE.abschnitteKraftstoff) expect(porte(PORTE, t), t).toBe(true);
    // Le collecteur material en déclare TROIS (le développeur en annonçait
    // quatre : la quatrième tuile de l'aperçu est l'EN-TÊTE, pas une section).
    const bloc = PORTE.slice(PORTE.indexOf("async material(spanne)"), PORTE.indexOf("async fuhrpark(spanne)"));
    expect((bloc.match(/titel: "/g) || []).length).toBe(3);
    expect(WORTE.abschnitteMaterial).toHaveLength(3);
  });
});

// ============================================================
//  ⑥ LES POSTFÄCHER ET LEURS ARCHIVES
// ============================================================
describe("⑥ les deux Postfächer, leur bouton, leur archive", () => {
  it("le même bouton sert les deux boîtes", () => {
    expect(BAUSTELLE).toContain("import { PostfachDownload } from \"../../dokumentation/components/DokumentationBereich.jsx\"");
    expect(FUHRPARK).toContain("import { PostfachDownload } from \"../../dokumentation/components/DokumentationBereich.jsx\"");
    expect(BAUSTELLE).toContain("<PostfachDownload art=\"baustelle\"");
    expect(FUHRPARK).toContain("<PostfachDownload art=\"fahrzeug\"");
  });

  it("l'inventaire s'appelle « 000_Inhaltsverzeichnis.pdf » et ses colonnes sont celles que la recette lit", () => {
    expect(PORTE).toContain("dateien[\"000_Inhaltsverzeichnis.pdf\"] = roh");
    expect(WORTE.verzeichnisDatei).toBe("000_Inhaltsverzeichnis.pdf");
    expect(REGEL).toContain("[[\"Nr.\", \"nr\"], [\"Datei\", \"datei\"], [\"Art\", \"art\"], [\"Datum\", \"datum\", \"datum\"]");
    // C'est cet ordre qui autorise `itemsNach(lu, "Tankbeleg")` : la cellule
    // qui SUIT l'Art est la Datum.
    expect(REZEPTE.lnb).toContain("itemsNach(lu, WORTE.tankbeleg)");
  });

  it("la date d'un Tankbeleg vient de sa source (le défaut du 11.09 ne doit pas revenir)", () => {
    expect(porte(BAUSTELLE, WORTE.tankbeleg)).toBe(true);
    expect(BAUSTELLE).toContain("const belegTs = new Map(((fuelreq && fuelreq.belege) || [])");
    expect(BAUSTELLE).toContain("datum: belegTs.get(b.belegId) || null");
  });

  it("l'archive commence par PK et peut sortir de deux moteurs — la recette lit les deux", () => {
    expect(ZIP).toContain("return { daten: m.zipSync(roh, { mtime: jetzt }), motor: \"fflate\" };");
    expect(ZIP).toContain("return { daten: zipStore(dateien, jetzt), motor: \"store\" };");
    expect(REZEPTE.gemeinsam).toContain("await import(\"fflate\")");
    expect(REZEPTE.gemeinsam).toContain("zentralverzeichnis");
  });

  it("les noms d'archive que les recettes attendent sont ceux de la porte", () => {
    expect(PORTE).toContain("const name = `Josan_Postfach_${art === \"fahrzeug\" ? \"Fahrzeug\" : \"Baustelle\"}_`");
    expect(REZEPTE.lnb).toContain("Josan_Postfach_Baustelle_");
    expect(REZEPTE.fuhrpark).toContain("Josan_Postfach_Fahrzeug_");
  });

  it("le Fahrzeugpostfach s'ouvre par « Postfach öffnen » et ses cartes disent « Dokument(e) »", () => {
    expect(porte(FUHRPARK, WORTE.postfachOeffnen)).toBe(true);
    expect(porte(FUHRPARK, WORTE.dokumentE)).toBe(true);
    expect(porte(FUHRPARK, WORTE.fahrzeugpostfachTitel)).toBe(true);
    expect(FUHRPARK).toContain("fp-postfach-liste");
  });
});

// ============================================================
//  ⑦ LE TÉLÉCHARGEMENT, ET POURQUOI C'EST CDP
// ============================================================
describe("⑦ les deux téléchargements passent par le navigateur, jamais par une data-URL cliquable", () => {
  it("le PDF sort par `doc.save()` de jsPDF", () => {
    expect(PDF).toContain("export async function erzeugePremiumPdf(dok) {");
    expect(PDF).toContain("doc.save(dok.dateiname || \"Josan_Export.pdf\");");
    expect(ECRAN).toContain("const { erzeugePremiumPdf } = await import(\"../../../lib/export/pdf.js\");");
  });

  it("l'archive sort par un Blob et une ancre `download`, l'URL révoquée après", () => {
    expect(ECRAN).toContain("const blob = new Blob([r.daten], { type: \"application/zip\" });");
    expect(ECRAN).toContain("a.download = r.name;");
    expect(ECRAN).toContain("URL.revokeObjectURL(a.href)");
  });

  it("la capture se fait donc par CDP, et le sol est rendu dans un finally", () => {
    expect(REZEPTE.gemeinsam).toContain("Page.setDownloadBehavior");
    expect(REZEPTE.gemeinsam).toContain("behavior: \"default\"");
    expect(REZEPTE.gemeinsam).toContain("cdp.detach()");
  });

  it("les fichiers tombent dans scripts/v10/tmp (gitignoré), jamais dans le dépôt", () => {
    expect(REZEPTE.gemeinsam).toContain("resolve(ICI, \"..\", \"..\", \"tmp\", \"dok\")");
    expect(src("../../.gitignore")).toContain("tmp/");
  });

  it("l'envoi, lui, passe par la MÊME pièce en data-URL — deux moteurs seraient deux gabarits", () => {
    expect(PDF).toContain("export async function pdfDatenUrl(dok) {");
    expect(PDF).toContain("export async function pdfBytes(dok) {");
    expect(ECRAN).toContain("const { pdfDatenUrl } = await import(\"../../../lib/export/pdf.js\");");
  });
});

// ============================================================
//  ⑧ LE JOURNAL
// ============================================================
describe("⑧ les trois actes du module, et leurs libellés", () => {
  it("les codes sont journalisés par la porte", () => {
    expect(PORTE).toContain("aktion: \"dokumentation_erstellt\"");
    expect(PORTE).toContain("aktion: \"dokumentation_gesendet\"");
    expect(PORTE).toContain("aktion: \"postfach_heruntergeladen\"");
  });

  it("leurs libellés sont ceux que les recettes lisent au Verlauf", () => {
    expect(AKTION_LABEL.dokumentation_erstellt).toBe(WORTE.aktionErstellt);
    expect(AKTION_LABEL.dokumentation_gesendet).toBe(WORTE.aktionGesendet);
    expect(AKTION_LABEL.postfach_heruntergeladen).toBe(WORTE.aktionPostfach);
  });

  it("le rôle écrit dans la trace est le libellé du profil — « Fuhrpark » pour le Fuhrpark", () => {
    expect(PORTE).toContain("rolle: DROLE_LABEL[drole] || drole || null");
    expect(DROLE_LABEL.fuhrpark).toBe(WORTE.rolleFuhrpark);
    expect(DROLE_LABEL.material).toBe(WORTE.rolleMaterial);
    expect(DROLE_LABEL.lohn).toBe(WORTE.rolleLohn);
    expect(DROLE_LABEL.chefin).toBe(WORTE.rolleChefin);
    expect(DROLE_LABEL.lnb).toBe(WORTE.rolleLnb);
    expect(DROLE_LABEL.einsatzleiter).toBe(WORTE.rolleEinsatz);
    expect(DROLE_LABEL.kraftstoff).toBe(WORTE.rolleKraftstoff);
  });
});

// ============================================================
//  ⑨ LA MATRICE DES DROITS (preuve n°11)
// ============================================================
describe("⑨ la ligne « Dokumentation » de la matrice, telle que rz-dok-recht la manipule", () => {
  it("le libellé de la ligne est celui du domaine", () => {
    expect(WORTE.rechteZeile).toBe(SCHREIB_BEREICHE.dokumentation.label);
    expect(porte(APP, "SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN")).toBe(true);
    expect(WORTE.rechteSektion).toBe("SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN");
  });

  it("la liste standard recopiée dans WORTE est celle de roles.js, libellé pour libellé", () => {
    expect(WORTE.rechteStandardRollen)
      .toEqual(SCHREIB_BEREICHE.dokumentation.standard.map((r) => DROLE_LABEL[r]));
    expect(WORTE.rechteStandardRollen).toHaveLength(14);
  });

  it("les trois profils inamovibles sont ceux que la porte protège", () => {
    expect(WORTE.rechteUnentziehbar)
      .toEqual(unentziehbar("dokumentation").map((r) => DROLE_LABEL[r]));
  });

  it("la matrice se règle sans boîte de confirmation, et le lien « Standard » efface la surcharge", () => {
    expect(APP).toContain("const rechtUmschalten=(bereich,rolle,an)=>{");
    expect(APP).toContain("const rechteStandard=(bereich)=>{");
    expect(APP).toContain("onClick={()=>rechteStandard(b)}>{tt(\"Standard\")}");
    expect(APP).toContain("disabled={unentziehbar(b).includes(r)}");
  });

  it("sans droit, l'écran EXPLIQUE — il ne se ferme pas", () => {
    expect(abteilungenFuer("material", { dokumentation: ["master", "chefin"] })).toEqual([]);
    expect(porte(ECRAN, WORTE.keinRecht)).toBe(true);
    expect(porte(ECRAN, WORTE.keinRechtWo)).toBe(true);
  });

  it("la recette du droit ne part JAMAIS sans phase — une écriture de droits ne s'improvise pas", () => {
    expect(REZEPTE.recht).toContain("JOSAN_V10_DOK_PHASE");
    expect(REZEPTE.recht).toContain("[\"entzug\", \"pruefen\", \"rueckgabe\", \"zyklus\"].includes(PHASE)");
    expect(REZEPTE.recht).toContain("o.ohneMessung(\"aucune phase donnée");
  });
});

// ============================================================
//  ⑩ LA LANGUE (preuve n°10)
// ============================================================
describe("⑩ les traductions dont rz-dok-sprache a besoin sont dans i18n.auto.js", () => {
  it("le titre, la période et les deux boutons, en français", () => {
    expect(auto.fr[WORTE.titel]).toBe(WORTE.frTitel);
    expect(auto.fr[WORTE.zeitraum]).toBe(WORTE.frZeitraum);
    expect(auto.fr[WORTE.anzeigen]).toBe(WORTE.frAnzeigen);
    expect(auto.fr[WORTE.pdf]).toBe(WORTE.frPdf);
  });

  it("le SOUS-TITRE est traduit aussi — sinon « Zeitraum » resterait à l'écran par lui", () => {
    const sous = Object.keys(auto.fr).find((k) => k.startsWith(WORTE.untertitelAnfang));
    expect(sous, "le sous-titre de l'écran n'a pas d'entrée fr").toBeTruthy();
    expect(auto.fr[sous]).not.toContain("Zeitraum");
    // C'est exactement la mesure de la recette : plus un mot d'allemand.
    expect(REZEPTE.sprache).toContain("aucun allemand résiduel ②");
  });

  it("la règle de l'Einsatzleitung est traduite elle aussi", () => {
    expect(auto.fr[WORTE.regelEinsatzSchirm]).toBeTruthy();
    expect(auto.fr[WORTE.regelEinsatzSchirm]).not.toContain("Abgerechnet als");
  });

  it("le nom du fichier, lui, ne se traduit JAMAIS — la recette le vérifie", () => {
    expect(REGEL).toContain("tagLabel(iso)");
    expect(REZEPTE.sprache).toContain("le nom du fichier ne change pas avec la langue");
  });

  it("le sélecteur de langue existe là où la recette le cherche", () => {
    expect(APP).toContain("className=\"lang-sel no-print\"");
    expect(REZEPTE.sprache).toContain("select.lang-sel");
  });
});

// ============================================================
//  ⑪ LES NEUF RECETTES, ET LEUR FORME
// ============================================================
describe("⑪ chaque recette est de la forme du contrat (REZEPTE §4)", () => {
  const dateien = Object.entries(REZEPTE).filter(([k]) => k !== "gemeinsam");
  for (const [nom, texte] of dateien) {
    it(`rz-dok-${nom === "lohn" ? "lohn-senden" : nom} : probe, braucht, origine, joue`, () => {
      expect(texte).toContain("export const probe = {");
      expect(texte).toContain("braucht: \"sitzung\",");
      expect(texte).toContain("origine:");
      expect(texte).toContain("joue: async (page, o) =>");
      // Aucune recette ne parle à l'écran avec un mot qu'elle a inventé.
      expect(texte).toContain("from \"./_rz-dok-gemeinsam.mjs\"");
      expect(texte).toContain("WORTE");
      // Aucune ne sème ni ne détruit par la base.
      expect(texte).not.toContain("sSet(");
      expect(texte).not.toContain("supabase");
      // Chacune dit la commande qui la joue, avec l'horloge d'APRÈS la campagne.
      expect(texte).toContain("JOSAN_V10_UHR=2026-10-08T09:00:00+02:00");
      expect(texte).toContain("--filtre rz-dok-");
    });
  }

  it("les jours du monde viennent du monde, jamais d'une date écrite à la main", () => {
    expect(KAMPAGNE_TAGE).toHaveLength(14);
    expect(KAMPAGNE_TAGE[0]).toBe("2026-09-24");
    expect(KAMPAGNE_TAGE[13]).toBe("2026-10-07");
    expect(KAMPAGNE_MONAT).toBe("2026-09");
    expect(KAMPAGNE_JAHR).toBe("2026");
    // L'horloge de test est APRÈS la fenêtre du cahier (contrat §1).
    expect(new Date("2026-10-08T09:00:00+02:00").getTime())
      .toBeGreaterThan(new Date(`${KAMPAGNE_TAGE[13]}T23:59:59+02:00`).getTime());
  });

  it("une seule table de mots, et chaque recette y puise", () => {
    for (const [, texte] of dateien) {
      const eigene = texte.match(/o\.ok\([^)]*"[A-ZÄÖÜ][a-zäöüß]+ [a-zäöüß]+ [a-zäöüß]+"/g) || [];
      expect(eigene.length, "un libellé allemand écrit en dur hors de WORTE").toBeLessThanOrEqual(0);
    }
  });
});
