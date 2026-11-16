// ============================================================
//  BANC l-revue-b (11.11.2026) — LE BLOC DES SIGNATURES TIENT SON LIBELLÉ.
//
//  LE DÉFAUT MESURÉ. `messeDokumentPdf` posait le bloc des signatures à une
//  hauteur FIGÉE (`const h = 52`), et son seul contrôle de débordement
//  comparait le MOT le plus large à la largeur de la case
//  (`laengstesWort(...) > zellW`). Or le tracé pose le libellé à `y + 45` avec
//  `maxWidth: zellW` : jsPDF le REPLIE, et la deuxième ligne tombe à `y + 53`
//  — hors d'un bloc de 52. Le nombre de lignes du repli n'était jamais mesuré,
//  donc `plan.ueberlaeufe` ne disait RIEN. C'est la classe de BUGS-947/S054-8
//  — « seul le mot le plus LARGE était mesuré, jamais la hauteur » — restée
//  dans ce bloc-ci.
//
//  CE QUE CE DÉFAUT N'EST PAS, et je l'écris parce que je l'ai cru d'abord.
//  La feuille LNW que le client signe ne sort PAS de ce tracé : les cinq
//  gabarits qui portent des signatures (`Baustellen-Checkliste`,
//  `JOS-QM-FB-IBK-001`, `LNW-FWD`, `LNW-FSG`, `LNW-INFRAGO`) ont tous un
//  original (`original/tabelle.js`), donc `dokumentPdfAusgabe` les remplit sur
//  leur formulaire, et la feuille annexe est bâtie avec `unterschriften: null`.
//  Le défaut est donc dans le MOTEUR, et LATENT : un gabarit sans original —
//  que `dokumentPdfAusgabe` sait sortir (`if (!schluessel)`) — tombe dedans, et
//  la mesure continue de dire que tout tient. Je le corrige comme défaut de
//  mesure, sans lui prêter une gravité qu'il n'a pas aujourd'hui.
//
//  CE QUI EST JOUÉ ICI, SANS RIEN INVENTER. ① les deux modèles LNW RÉELS
//  (`lnwEntwurf` + `normKunde`) : leurs libellés se replient vraiment dans la
//  case mesurée, et aucun de leurs mots ne dépasse — l'ancien contrôle était
//  donc muet par construction. ② un libellé d'une ligne garde EXACTEMENT les
//  52 pt d'avant : aucune feuille existante ne bouge. ③ un gabarit SANS
//  original — le seul chemin où ce bloc se dessine — tiré en vrais octets et
//  relu par pdf.js : les deux lignes du libellé sont sur la feuille, et la
//  seconde reste au-dessus du pied.
//
//  « on ne monte jamais une borne de banc » : aucune borne existante n'est
//  touchée. Ce fichier est neuf.
// ============================================================
import { describe, it, expect } from "vitest";
import { messeDokumentPdf, dokumentPdfBytes } from "../pdf.js";
import { neuesDokument } from "../objekt.js";
import { lnwEntwurf, lnwPerioden } from "../../lnw.js";
import { normKunde, LNW_INFRAGO, LNW_FWD } from "../../kunden.js";

const jspdf = await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** La taille du libellé sous le trait, telle que le tracé la pose
 *  (`setze(FS.klein, false, ...)` puis `doc.text(..., b.y + 45, {maxWidth})`). */
const FS_KLEIN = 7;
/** Le creux que la maison laissait sous un libellé d'une ligne : 52 - 45. */
const LUFT_UNTER_DEM_LIBELLE = 7;

/** Le gabarit et le Dokument d'un vrai modèle LNW. */
function echteLnwFeuille(lnwTyp) {
  const kunde = normKunde({ name: "Muster Bahn AG", lnwTyp });
  const periode = lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0];
  const r = lnwEntwurf({ kunde, baustelleKey: "bs-m", periode, einsaetze: [],
    kopf: { baustelle: "M", anr: "A-1" } });
  return { gabarit: r.gabarit, dokument: neuesDokument({ id: "d1", ...r.entwurf, jetzt: "2026-10-05T06:00:00.000Z" }) };
}

/** Combien de lignes jsPDF fait-il du libellé dans sa case ? Mesuré avec le
 *  VRAI jsPDF, à la police et à la taille du tracé — pas avec une règle à moi. */
function zeilenUndHoehe(label, zellW) {
  const doc = new jspdf.jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(FS_KLEIN);
  const zeilen = doc.splitTextToSize(String(label == null ? "" : label), Math.max(1, zellW));
  const faktor = typeof doc.getLineHeightFactor === "function" ? doc.getLineHeightFactor() : 1.15;
  return { zahl: zeilen.length || 1, zeilenHoehe: FS_KLEIN * faktor };
}

function unterschriftenBlock(plan) {
  const b = plan.bloecke.find((x) => x.art === "unterschriften");
  expect(b, "le plan porte un bloc de signatures").toBeTruthy();
  return b;
}

describe("l-revue-b · la hauteur du bloc des signatures suit le repli du libellé", () => {
  // ----------------------------------------------------------
  //  ① LES DEUX MODÈLES RÉELS : LE LIBELLÉ SE REPLIE, ET IL RESTE DEDANS.
  //
  //  AVANT le correctif : `hoehe` valait 52 pour les deux, la dernière ligne
  //  du libellé tombait à y+53,0 — dehors — et `ueberlaeufe` était vide.
  // ----------------------------------------------------------
  for (const [nom, typ] of [["InfraGO", LNW_INFRAGO], ["FWD", LNW_FWD]]) {
    it(`① ${nom} — un libellé replié tient dans son bloc`, async () => {
      const { gabarit, dokument } = echteLnwFeuille(typ);
      const plan = await messeDokumentPdf(gabarit, dokument);
      const b = unterschriftenBlock(plan);

      const n = b.felder.length;
      expect(n, "le modèle porte plusieurs cases").toBeGreaterThan(1);
      const zellW = b.felder[0].zellW;

      // Le témoin du défaut : AU MOINS UN libellé se replie vraiment.
      const gemessen = b.felder.map((u) => zeilenUndHoehe(u.label, zellW));
      const maxZeilen = Math.max(...gemessen.map((g) => g.zahl));
      expect(maxZeilen, `${nom} : au moins un libellé se replie`).toBeGreaterThan(1);

      // ET le mot le plus large tient : le contrôle d'avant ne pouvait donc
      // RIEN voir. C'est la moitié « faux vert » du défaut.
      for (const u of b.felder) {
        const worte = String(u.label || "").split(/\s+/).filter(Boolean);
        const doc = new jspdf.jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(FS_KLEIN);
        const breitestes = worte.reduce((m, w) => Math.max(m, doc.getTextWidth(w)), 0);
        expect(breitestes, "aucun mot ne dépasse — l'ancien contrôle était muet").toBeLessThanOrEqual(zellW);
      }
      expect(plan.ueberlaeufe.filter((x) => x.ort === "unterschrift")).toEqual([]);

      // LA BORNE : la dernière ligne du libellé garde sous elle le même creux
      // qu'une ligne unique avait (52 - 45 = 7 pt).
      const zh = gemessen.find((g) => g.zahl === maxZeilen).zeilenHoehe;
      const noetig = 45 + (maxZeilen - 1) * zh + LUFT_UNTER_DEM_LIBELLE;
      expect(b.hoehe + 0.01).toBeGreaterThanOrEqual(noetig);

      // Et le bloc reste sur sa page, au-dessus du pied.
      expect(b.y + b.hoehe).toBeLessThanOrEqual(plan.untenY);
    });
  }

  // ----------------------------------------------------------
  //  ② AUCUNE FEUILLE EXISTANTE NE BOUGE. Un libellé d'une seule ligne garde
  //  EXACTEMENT les 52 pt d'avant : la hauteur ne suit que le repli.
  // ----------------------------------------------------------
  it("② un libellé d'une seule ligne garde les 52 pt d'avant", async () => {
    const gabarit = {
      id: "P-UNT-KURZ", version: "V0.1 (erfunden)", titel: "Kurzes Blatt",
      ausrichtung: "landscape",
      abschnitte: [{ id: "a1", titel: "Abschnitt", felder: [{ id: "f1", label: "Feld", art: "text" }] }],
      unterschriften: [{ id: "u1", label: "Datum" }, { id: "u2", label: "Name" }],
    };
    const dokument = neuesDokument({ id: "d2", gabaritId: gabarit.id, werte: { f1: "x" }, jetzt: "2026-10-05T06:00:00.000Z" });
    const plan = await messeDokumentPdf(gabarit, dokument);
    const b = unterschriftenBlock(plan);
    for (const u of b.felder) {
      expect(zeilenUndHoehe(u.label, u.zellW).zahl, "ces libellés ne se replient pas").toBe(1);
    }
    expect(b.hoehe).toBe(52);
  });

  // ----------------------------------------------------------
  //  ③ LE SEUL CHEMIN OÙ CE BLOC SE DESSINE : un gabarit SANS original.
  //  Tiré en vrais octets, relu par pdf.js. Rien ici ne lit le code source.
  //
  //  AVANT le correctif : `hoehe` valait 52, et la seconde ligne du libellé
  //  était tracée à y+53 — hors du bloc.
  // ----------------------------------------------------------
  it("③ un gabarit sans original : les deux lignes du libellé tiennent", async () => {
    const { originalSchluessel } = await import("../original/tabelle.js");
    // Un libellé aussi long que ceux des vrais modèles, dans un gabarit qui
    // n'a PAS d'original — c'est le cas que le moteur dessine lui-même.
    const LABEL = "Nr. 12 · Sachlich richtig durch Auftraggeber — Datum, Unterschrift";
    const gabarit = {
      id: "P-UNT-LANG", version: "V0.1 (erfunden)", titel: "Blatt ohne Original",
      querformat: true,
      abschnitte: [{ id: "a1", titel: "Abschnitt", felder: [{ id: "f1", label: "Feld", art: "text" }] }],
      unterschriften: [{ id: "u1", label: LABEL }, { id: "u2", label: LABEL }, { id: "u3", label: LABEL }, { id: "u4", label: LABEL }],
    };
    expect(originalSchluessel(gabarit), "ce gabarit n'a pas d'original").toBeNull();
    const dokument = neuesDokument({ id: "d3", gabaritId: gabarit.id, werte: { f1: "x" }, jetzt: "2026-10-05T06:00:00.000Z" });

    const plan = await messeDokumentPdf(gabarit, dokument);
    const b = unterschriftenBlock(plan);
    const zellW = b.felder[0].zellW;
    const stuecke = zeilenUndHoehe(LABEL, zellW);
    expect(stuecke.zahl, "le libellé se replie").toBeGreaterThan(1);

    // LA BORNE DE MESURE : la dernière ligne garde le creux d'avant (7 pt).
    const noetig = 45 + (stuecke.zahl - 1) * stuecke.zeilenHoehe + LUFT_UNTER_DEM_LIBELLE;
    expect(b.hoehe + 0.01).toBeGreaterThanOrEqual(noetig);
    expect(b.y + b.hoehe).toBeLessThanOrEqual(plan.untenY);

    // Les morceaux du libellé, dans l'ordre où jsPDF les a repliés.
    const doc2 = new jspdf.jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
    doc2.setFont("helvetica", "normal");
    doc2.setFontSize(FS_KLEIN);
    const zeilen = doc2.splitTextToSize(LABEL, Math.max(1, zellW));
    expect(zeilen.length).toBe(stuecke.zahl);

    const bytes = await dokumentPdfBytes(gabarit, dokument, { erstelltAm: "2026-10-05T06:00:00.000Z" });
    const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
    const seite = await doc.getPage(b.seite);
    const hoeheSeite = seite.view[3];
    const items = (await seite.getTextContent()).items.map((it) => ({
      str: String(it.str || ""), x: it.transform[4], yPdf: it.transform[5],
    }));

    const gefunden = zeilen.map((z) => items.find((it) => it.str.trim() === String(z).trim()));
    for (let i = 0; i < zeilen.length; i += 1) {
      expect(gefunden[i], `la ligne « ${zeilen[i]} » est sur la feuille`).toBeTruthy();
    }
    // pdf.js compte depuis le BAS : plus la ligne est basse, plus `yPdf` est petit.
    for (let i = 1; i < gefunden.length; i += 1) {
      expect(gefunden[i].yPdf, "la ligne suivante est plus bas").toBeLessThan(gefunden[i - 1].yPdf);
    }
    // La dernière ligne reste au-dessus du pied de page (FUSS_H = 34).
    const letzte = gefunden[gefunden.length - 1];
    expect(letzte.yPdf, "la dernière ligne du libellé n'est pas dans le pied").toBeGreaterThan(34);
    expect(hoeheSeite).toBeGreaterThan(0);
  });
});
