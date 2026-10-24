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
  dokuDateiname, periodeSpanne, abteilungenFuer, archivName,
} from "../modules/dokumentation/logic.js";
import { SCHREIB_BEREICHE, DROLE_LABEL, STATS_BASE, DISPO_ALLOW, unentziehbar } from "../lib/roles.js";
import { AKTION_LABEL } from "../modules/verlauf/aktionen.js";
import auto from "../i18n.auto.js";

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
// 13.09.2026 — CE BANC NE PASSAIT QUE DANS UN SEUL MODE DE CHECKOUT.
//  Il compare des morceaux de source contenant un saut de ligne. Sous
//  `core.autocrlf=true` (le reglage de ce poste Windows), l arbre de travail
//  porte des CRLF et la comparaison echoue ; dans l arbre propre du
//  deploiement, sorti avec `core.autocrlf=false`, elle passe. Un banc vert
//  ici et rouge la-bas n apprend rien a personne : on normalise a la lecture,
//  et il juge la meme chose partout.
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8").split(CR+LF).join(LF);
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
    // 12.09.2026 — « spalteAbgerechnet » SORT de cette liste : la pièce ne
    // nomme plus la colonne (ordre de Wilfrid). Le mot vit toujours, mais sur
    // l'ÉCRAN de saisie — c'est là qu'on remplit la case, et le banc le vérifie
    // plus bas, au ⑫.
    for (const k of ["abschnittEinsatz", "abschnittVerlauf", "kpiVorgaenge", "kpiArchiv",
      "kpiDatensaetze", "anordnungAnfang", "verzeichnisTitel",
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

  it("LA COLONNE SE NOMME SUR L'ÉCRAN, JAMAIS DANS LA PIÈCE", () => {
    // 12.09.2026, ordre de Wilfrid : « ça ne doit pas sortir sur le document
    // PDF ou sur un commentaire que tu as pris le nom dans la colonne
    // "abgerechnet als" ». L'écran de saisie, lui, doit la nommer : c'est la
    // case qu'on remplit.
    expect(ECRAN, "l'écran de saisie nomme la colonne").toContain("„Abgerechnet als\\\"");
    // La PIÈCE se tait — dans le corps du code qui la fabrique, pas dans les
    // commentaires, qui ne voyagent pas.
    const ohneKommentar = REGEL.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(ohneKommentar, "la pièce ne cite pas la colonne").not.toContain("„Abgerechnet als“");
    expect(ohneKommentar, "ni l'ordre qui la fonde").not.toContain("Anordnung vom 11.09.2026:");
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

  it("les quatre périodes (la Woche depuis la décision ⑦ du 12.09.2026) et les trois destinataires du Wortlaut", () => {
    expect(PERIODEN.map((p) => PERIODE_LABEL[p])).toEqual(["Tag", "Woche", "Monat", "Jahr"]);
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
    // SIM5 X05 (22.10, O4) — DESSERRÉ D'UN CRAN, LA LOI INTACTE : cette clause
    // citait `= roh`, une variable morte avec son `if (roh)`. SIM5 S118-2
    // (23.10, O4) — SECOND CRAN, MÊME LOI. Mon correctif S118-2 a fait passer
    // `repository.js:1468` par `archivName(...)`, et `bugs947/l08/LOW-
    // dokumentation.test.js:389` INTERDIT depuis la graphie littérale que cette
    // ligne EXIGEAIT : deux bancs se contredisaient sur la FORME. La loi n'a
    // jamais été la graphie mais le NOM PRODUIT. Les deux formes sont donc
    // admises, et le nom est MESURÉ en EXÉCUTANT la règle de la maison.
    expect(PORTE).toMatch(/dateien\[(?:"000_Inhaltsverzeichnis\.pdf"|archivName\("Inhaltsverzeichnis\.pdf", *0, *[A-Za-z_$][\w$]*\))\] = [^;\n]{1,80};/); expect(archivName("Inhaltsverzeichnis.pdf", 0, new Set())).toBe("000_Inhaltsverzeichnis.pdf");
    expect(WORTE.verzeichnisDatei).toBe("000_Inhaltsverzeichnis.pdf");
    expect(REGEL).toContain("[[\"Nr.\", \"nr\"], [\"Datei\", \"datei\"], [\"Art\", \"art\"], [\"Datum\", \"datum\", \"datum\"]");
    // C'est cet ordre qui autorise `itemsNach(lu, "Tankbeleg")` : la cellule
    // qui SUIT l'Art est la Datum.
    expect(REZEPTE.lnb).toContain("itemsNach(lu, WORTE.tankbeleg)");
  });

  it("la date d'un Tankbeleg vient de sa source (le défaut du 11.09 ne doit pas revenir)", () => {
    expect(porte(BAUSTELLE, WORTE.tankbeleg)).toBe(true);
    //  11.09.2026 au soir — LE MÊME DÉFAUT, DEUX FOIS. Le correctif du matin
    //  lisait `x.ts` sur le Beleg du magasin : un Beleg porte `createdAt`
    //  (kraftstoff/repository.js), jamais `ts`. La date vient désormais de
    //  `datumVon`, la règle de la maison. Ce banc-ci ne prouve que le TEXTE ;
    //  la fonction, elle, se joue pour de vrai dans
    //  src/modules/dateien/__tests__/agenten-11-09-tankbeleg-datum-im-postfach.test.js.
    expect(BAUSTELLE).toContain("import { datumVon } from \"../../dokumentation/logic.js\"");
    expect(BAUSTELLE).toContain("const belegVon = new Map(((fuelreq && fuelreq.belege) || [])");
    expect(BAUSTELLE).toContain("datum: datumVon(belegVon.get(b.belegId)) || null");
  });

  it("aucun Beleg du magasin du carburant ne porte de `ts` — le champ que deux correctifs ont cru lire", () => {
    //  Les trois portes qui écrivent un Beleg. Si l'une d'elles gagnait un
    //  jour un vrai `ts`, `datumVon` le prendrait de toute façon en premier —
    //  mais on saurait ICI que la forme a bougé.
    const KRAFTSTOFF = src("../modules/kraftstoff/repository.js");
    for (const porte_ of ["async belegEinreichen(", "async annehmen(", "async tankbelegDirektAnlegen("]) {
      expect(KRAFTSTOFF, `la porte ${porte_} existe toujours`).toContain(porte_);
    }
    //  Les deux formes sous lesquelles un Beleg naît : celle d'une Anfrage
    //  (`annehmen`, statut « fehlt ») et celle d'un dépôt (« eingereicht »).
    //  Les deux datent par `createdAt`.
    expect(KRAFTSTOFF).toContain("status: \"eingereicht\", createdAt: jetzt");
    expect(KRAFTSTOFF).toContain("status: \"fehlt\", erinnerungsStufe: 1, createdAt: jetzt");
    //  Et la ligne que l'écran reçoit (`postfachKraftstoff`) ne porte aucune
    //  date du tout : c'est elle qui a piégé le premier correctif.
    const DATEIEN = src("../modules/dateien/logic.js");
    const bloc = DATEIEN.slice(DATEIEN.indexOf("export function postfachKraftstoff"),
      DATEIEN.indexOf("export function postfachMaterial"));
    expect(bloc).toContain("belegId: b.id");
    expect(bloc).not.toMatch(/\bts:\s/);
    expect(bloc).not.toMatch(/\bdatum:\s/);
  });

  it("la recette lnb lit la CELLULE d'à côté, pas l'espace de séparation de jsPDF", () => {
    //  11.09.2026, 17 h 36 : entre deux cellules, jsPDF-autotable émet un item
    //  qui ne contient qu'une espace ; `items[i + 1]` rendait donc « » là où la
    //  pièce portait « — ». Le défaut de l'app était réel, la mesure ne le
    //  nommait pas.
    expect(REZEPTE.gemeinsam).toContain("if (items[j] === \"\") continue;");
    expect(REZEPTE.lnb).toContain("itemsNach(lu, WORTE.tankbeleg)");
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

  it("« Postfach öffnen » est un LeseKnopf, pas un <button> — et la recette le sait", () => {
    //  11.09.2026, premier lauf : la recette lisait `knopf: false` sur les huit
    //  véhicules parce qu'elle cherchait un `<button>`. n°406 : ouvrir une
    //  LECTURE ne se garde pas comme une écriture, la porte est donc un
    //  `<span role="button">` que `<fieldset disabled>` ne peut pas éteindre.
    expect(FUHRPARK).toContain("<LeseKnopf className=\"btn-prim fp-einst-btn no-print\"");
    expect(FUHRPARK).toContain("role=\"button\"");
    expect(REZEPTE.fuhrpark).toContain("button, [role=button]");
  });

  it("la recette fuhrpark dépose un témoin avant de mesurer, et dit qu'il reste", () => {
    //  Un Postfach vide n'offre rien à télécharger : le premier lauf rendait
    //  SANS MESURE. La recette sème donc la pièce qui manque, par la porte de
    //  l'écran, et vérifie qu'elle ressort NOMMÉE de l'archive.
    expect(FUHRPARK).toContain("<input ref={fileRef} type=\"file\"");
    expect(REZEPTE.fuhrpark).toContain("vt2609-fuhrpark-temoin.png");
    expect(REZEPTE.fuhrpark).toContain("uploadFile(pfadTemoin)");
    expect(REZEPTE.fuhrpark).toContain("temoin_hinterlassen");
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
    // 12.09.2026 : le geste vit dans `blobLaden`, partagé par le Postfach et
    // l'archive « mit Belegen » — un seul Blob, une seule ancre, une seule révocation.
    expect(ECRAN).toContain("blobLaden(new Blob([r.daten], { type: \"application/zip\" }), r.name);");
    expect(ECRAN).toContain("function blobLaden(blob, name) {");
    expect(ECRAN).toContain("a.href = URL.createObjectURL(blob);");
    expect(ECRAN).toContain("a.download = name;");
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
    expect(WORTE.rechteStandardRollen).toHaveLength(15);
  });

  // 24.10.2026, ORDRE DE WILFRID (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter ») — `unentziehbar` filtre `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
  it("les profils inamovibles sont ceux que la porte protège", () => {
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
    // 12.09.2026, ordre de Wilfrid : « la langue dans la nav n'est plus
    // nécessaire, elle se règle déjà en haut ». La recette rz-dok-sprache
    // change donc de cible : le sélecteur vit dans la barre du HAUT, et il n'y
    // est plus masqué sur téléphone (sinon la langue ne se réglerait nulle part).
    expect(APP).toContain("className=\"mbt-lang\"");
    expect(APP).not.toContain("className=\"mbt-lang m-dup\"");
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
    // Chaîne 13 : le banc recopiait la fenêtre du LAUF 2 (24.09 au 07.10) en
    // dur, alors que son titre dit le contraire ; la phase 0 du LAUF 3
    // (e960b7ef2) a régénéré le monde src/__tests__/vt2609/welt/datensatz.json
    // sur sa propre fenêtre, et le banc rougissait sans qu'aucune recette ait
    // bougé. Il lit désormais la fenêtre là où les recettes la lisent : le
    // monde. L'ancienne comparaison avec l'horloge 2026-10-08 des lignes de
    // commande des recettes est retirée : cette horloge est celle du LAUF 2 ;
    // l'horloge d'un passage du LAUF 3 se fixe avec ses décisions ouvertes
    // (docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md).
    const periode = JSON.parse(readFileSync("src/__tests__/vt2609/welt/datensatz.json", "utf8")).periode;
    const tag = (s) => new Date(`${s}T12:00:00Z`).getTime();
    expect(KAMPAGNE_TAGE).toHaveLength(Math.round((tag(periode.bis) - tag(periode.von)) / 86400000) + 1);
    if (periode.tage) expect(KAMPAGNE_TAGE).toHaveLength(periode.tage);
    expect(KAMPAGNE_TAGE[0]).toBe(periode.von);
    expect(KAMPAGNE_TAGE[KAMPAGNE_TAGE.length - 1]).toBe(periode.bis);
    for (let i = 1; i < KAMPAGNE_TAGE.length; i++) expect(tag(KAMPAGNE_TAGE[i]) - tag(KAMPAGNE_TAGE[i - 1])).toBe(86400000);
    expect(KAMPAGNE_MONAT).toBe(periode.von.slice(0, 7));
    expect(KAMPAGNE_JAHR).toBe(periode.von.slice(0, 4));
  });

  it("une seule table de mots, et chaque recette y puise", () => {
    for (const [, texte] of dateien) {
      const eigene = texte.match(/o\.ok\([^)]*"[A-ZÄÖÜ][a-zäöüß]+ [a-zäöüß]+ [a-zäöüß]+"/g) || [];
      expect(eigene.length, "un libellé allemand écrit en dur hors de WORTE").toBeLessThanOrEqual(0);
    }
  });
});

// ============================================================
//  ⑫ LE GESTE QUE LA RECETTE EINSATZLEITER FAIT MAINTENANT
//
//  11.09.2026 au soir — reprise. Le premier lauf n'avait pas d'aperçu parce
//  que la campagne n'a JAMAIS rempli « Abgerechnet als » (420 cellules du
//  plan, 162 gemeldet, 0 abgerechnet) et que le tableau du document ne liste
//  que les Schichten qui la portent. DÉCISION DE WILFRID (17 h 40, deux fois) :
//  « la personne effective se lit sur la colonne abgerechnet als », aucun repli
//  sur « gemeldet ». La recette POSE donc la colonne à l'écran avant de
//  documenter. Ce banc verrouille les quatre sélecteurs de ce geste, et la
//  règle du document qui le rend nécessaire.
// ============================================================
describe("⑫ la colonne « Abgerechnet als », son geste et sa règle", () => {
  const EL = REZEPTE.einsatzleiter;

  it("le nom cité vient de « ab », le déclaré quand la case est vide, et le « gm » est jeté", () => {
    // 12.09.2026, sur reprise de Wilfrid : la case vide vaut « wie gemeldet »
    // (c'est le mot que l'écran y écrit). Plus aucune Schicht n'est écartée ;
    // seul le REMPLACÉ reste hors du document.
    expect(REGEL, "le nom retenu : la case, sinon le déclaré").toContain("const nameVon = (e) => clean(e.ab) || clean(e.gm);");
    expect(REGEL, "plus de filtre qui retranche").not.toContain("const mit = alle.filter((e) => clean(e.ab));");
    //  « Ce que l'ordre exclut ne voyage pas avec le document » : le gemeldet
    //  est retiré de la ligne AVANT la projection — c'est ce qui rend vraie
    //  l'assertion « le PDF ne nomme nulle part le remplacé ».
    expect(REGEL).toContain("delete rest.gm;");
    expect(REGEL).toContain("name: nameVon(e)");
  });

  it("aucun nom écarté ne se recopie — et plus aucun paragraphe ne les compte", () => {
    // Le paragraphe qui annonçait « N Name(n) … » a disparu avec la règle : la
    // pièce ne dit plus rien de ce mécanisme. Ce qui reste vrai, et que ce banc
    // garde, c'est qu'aucun nom écarté ne voyage.
    expect(REGEL, "le paragraphe est parti avec la règle").not.toContain("Name(n), die im Zeitraum nur gemeldet");
    expect(REGEL).not.toContain("namen.join(");
  });

  it("la table d'équipe rend DEUX cellules de nom, dans l'ordre gemeldet puis abgerechnet", () => {
    expect(APP).toContain("<th>{tt(\"Gemeldet als\")}</th><th>{tt(\"Abgerechnet als\")}</th>");
    //  30.09.2026 · W3/W5 (Wortlaut 241 ③, 249) — LES DEUX CELLULES SONT
    //  DES `NamensWahl`, ET LA DATALIST NATIVE N'EXISTE PLUS. L'ancien
    //  couple « <StabilesFeld list="k2-manames"> + <datalist> » ne se
    //  stylait pas, ne s'ouvrait pas au doigt et ne filtrait que par
    //  préfixe ; S01 et n°423 gardent désormais son ABSENCE. Ce cas-ci
    //  garde ce qui l'a remplacé, et la recette qui le vise à l'écran.
    expect(APP).toContain("<td><NamensWahl anker=\"k2-gemeldet\"");
    expect(APP).toContain("<td><NamensWahl anker=\"k2-abgerechnet\"");
    //  AUCUNE DES DEUX N'ÉCRIT À LA LETTRE. Le magasin ne bouge qu'au choix
    //  dans la liste ou à la sortie du champ (`onWahl`, `onLeeren`), et la
    //  porte `pruefe` ne juge qu'une valeur complète — c'est la clause 249.
    expect(APP).toContain("onWahl={({wert})=>setP(bi,pi,d,\"abgerechnet\",wert)}");
    expect(APP).toContain("onWahl={({wert})=>setP(bi,pi,d,\"gemeldet\",wert)}");
    expect(APP, "plus aucune écriture à chaque touche dans ces deux cellules")
      .not.toContain("onChange={e=>setP(bi,pi,d,\"abgerechnet\",e.target.value)}");
    //  LA RECETTE VISE CE QUE L'ÉCRAN REND. `NamensWahl` garde la classe
    //  `k2-in cell` reçue de l'hôte, mais elle n'a plus d'attribut `list` :
    //  une recette qui chercherait encore `list="k2-manames"` accuserait une
    //  porte saine — un rouge d'instrument, celui que ce banc existe pour
    //  attraper avant Chrome.
    expect(EL).toContain("input.k2-in.cell");
    //  On juge le SÉLECTEUR, pas le mot : la recette a le droit d'ÉCRIRE
    //  « k2-manames » dans la phrase qui dit qu'il n'existe plus. Un garde
    //  qui compte les occurrences du mot condamnerait sa propre explication.
    expect(EL, "la recette ne LIT plus l'attribut `list`")
      .not.toContain("getAttribute(\"list\")");
    expect(EL, "la recette ne vise plus la datalist par sélecteur")
      .not.toContain("[list=\"k2-manames\"]");
    expect(EL).toContain("k2-gemeldet-feld");
    expect(EL).toContain("k2-abgerechnet-feld");
  });

  it("poser le MÊME homme dans les deux colonnes ne retire personne (aucun effet sur la paie)", () => {
    //  `zellenEntscheidung` compare la PERSONNE d'avant et celle d'après, lue
    //  par `personDerZelle` : une colonne `abgerechnet` vide désigne déjà le
    //  gemeldet. Même personne des deux côtés ⇒ `entfernt` reste vide.
    const EINSATZ = src("../modules/einsatzsteuerung/logic.js");
    expect(EINSATZ).toContain("if (clean(vorher.name) && andere) { entfernt = clean(vorher.name);");
    expect(EINSATZ).toContain("const wenDesFeldes = (z) => (f === \"abgerechnet\"");
  });

  it("les trois portes du nettoyage de l'essai sont celles du code", () => {
    //  La croix d'une LIGNE ne pose aucune boîte (`delP`) ; celle du KASTEN si
    //  (`delB` → `frage()`). Confondre les deux laisserait un Kasten d'essai
    //  au plan, hors de la fenêtre du cahier.
    expect(APP).toContain("<button className=\"edp-del\" onClick={()=>delP(bi,pi,d)}>");
    expect(APP).toContain("<button className=\"k2-mini danger\"");
    expect(APP).toContain("onClick={()=>delB(bi)}");
    expect(EL).toContain("button.edp-del");
    expect(EL).toContain("#k2-detail button.k2-mini.danger");
    expect(EL).toContain("bestaetigenBoite");
  });

  it("le Kasten du geste est LU au registre de la campagne, jamais écrit en dur", () => {
    expect(EL).toContain("BEWEIS-${tag}.jsonl");
    expect(EL).toContain("j.rezept !== \"rz-el-schicht\"");
    //  Le nom du chantier a le droit d'être CITÉ dans l'en-tête (il explique
    //  d'où vient le Kasten) ; il n'a pas le droit d'être du CODE. On enlève
    //  donc les commentaires avant de regarder.
    const ohneKommentare = EL.replace(/^\s*\/\/.*$/gm, "");
    expect(ohneKommentare).not.toContain("VT2609-B01 Frankfurt");
    expect(ohneKommentare).not.toContain("Camille");
    //  Le jour d'essai, lui, est HORS de la fenêtre du cahier.
    expect(KAMPAGNE_TAGE).not.toContain("2026-10-12");
  });
});
