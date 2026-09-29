// ============================================================
//  F1 · 29.09.2026 — LA BETRA SE PREND DANS LE SCHICHT-DETAIL (Wortlaut 247).
//
//  « le betra doit tjrs ce prendre dans schicht detail » (Wilfrid). Le fait,
//  mesuré sur a54b211d : le Schicht-Detail ne connaissait que trois champs de
//  texte (« Art der Arbeit », « SiPla », « Unterlagen »), et la Checkliste
//  écrivait « Betra-Nummern führt die App nicht ».
//
//  UN CHAMP NEUF EST UN CHAMP QUI PEUT MOURIR EN SILENCE. Un Zusatz se
//  RECONSTRUIT à quatre portes, et chacune ne garde que ce qu'elle nomme :
//    ① le geste qui écrit (`textFeldSetzen`) refusait « betra » ;
//    ② le test de vide (`istLeererZusatz`) aurait jeté une cellule qui ne
//       porte QUE sa Betra ;
//    ③ la porte de la semaine (`lib/woche.js`, packWeek / unpackWeek)
//       l'aurait perdue à la première sauvegarde ;
//    ④ la fusion d'un réimport de la Dispo (`dispoZusammenfuehren`) aurait
//       effacé la Betra saisie à la main.
//  Ce banc fait passer CHAQUE champ de texte par les quatre, puis rend le
//  Schicht-Detail : le champ existe, sa phrase dit sa portée, et le bouton
//  « Checkliste » emporte le jour (l'A-Nummer de la Schicht, Wortlaut 246).
//
//  Données inventées : « BETRA-MUSTER-1 », « Baustelle Beispiel ».
// ============================================================
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import AUTO from "../../../i18n.auto.js";
import { setActiveLang, uebersetzungenEinmischen } from "../../../i18n.js";
import {
  ZUSATZ_TEXTFELDER, textFeldSetzen, istLeererZusatz, zusatzNormalisieren as zusatzRegel,
} from "../zusatz.js";
import { zusatzNormalisieren as zusatzPorte, packWeek, unpackWeek, emptyBlock } from "../../../lib/woche.js";
import { dispoZusammenfuehren } from "../../../lib/dispoImport.js";
import SchichtDetail from "../components/SchichtDetail.jsx";

beforeAll(() => { uebersetzungenEinmischen(AUTO); });
afterEach(() => { setActiveLang("de"); });

const lisbar = (html) => String(html)
  .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/** Une semaine d'un Kasten, un jour, et le Zusatz qu'on lui donne. */
function woche(z) {
  const b = emptyBlock();
  b.titles[0] = "Baustelle Beispiel";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Beispielkunde", anr: "A-BEISPIEL-1", z };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }];
  b.pers[0].perDay[0] = { gemeldet: "Beispiel Person", funktion: "150 SA" };
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
}

// ============================================================
describe("UNITÉ · la Betra passe les quatre portes du Zusatz", () => {
  it("le catalogue des champs de texte la NOMME, à côté de la SiPla", () => {
    expect(ZUSATZ_TEXTFELDER).toEqual(["artDerArbeit", "betra", "sipla", "unterlagen"]);
  });

  it("① le geste qui écrit l'accepte, la nettoie, et l'efface quand elle est vide", () => {
    const z = textFeldSetzen({}, "betra", "  BETRA-MUSTER-1 ");
    expect(z.betra).toBe("BETRA-MUSTER-1");
    expect("betra" in textFeldSetzen(z, "betra", "   "), "vide, elle disparaît").toBe(false);
    expect(() => textFeldSetzen({}, "betraX", "x"), "un nom inconnu est refusé").toThrow("Unbekanntes Textfeld");
  });

  for (const feld of ZUSATZ_TEXTFELDER) {
    it(`② ③ « ${feld} » seul garde la cellule, et les DEUX normalisations le gardent`, () => {
      const z = { [feld]: "WERT-" + feld };
      expect(istLeererZusatz(z), "une cellule qui ne porte que lui n'est pas vide").toBe(false);
      expect(zusatzRegel(z)[feld], "la règle du Zusatz (zusatz.js)").toBe("WERT-" + feld);
      expect(zusatzPorte(z) && zusatzPorte(z)[feld], "la porte de packWeek (woche.js)").toBe("WERT-" + feld);
    });

    it(`③ « ${feld} » traverse la sauvegarde de la semaine (packWeek → unpackWeek)`, () => {
      const w = unpackWeek(JSON.parse(JSON.stringify(packWeek(woche({ [feld]: "WERT-" + feld })))));
      expect(w.blocks[0].days[0].z && w.blocks[0].days[0].z[feld]).toBe("WERT-" + feld);
    });

    it(`④ « ${feld} » saisi à la main survit au réimport de la Dispo`, () => {
      const haus = woche({ [feld]: "HAND-" + feld });
      const importiert = woche({ kontakte: [{ art: "ansprechpartner", name: "Herr Beispiel", tel: "0900 000001" }] });
      const f = dispoZusammenfuehren(haus, importiert);
      expect(f.blocks[0].days[0].z && f.blocks[0].days[0].z[feld], "l'import comble, il n'efface pas").toBe("HAND-" + feld);
    });
  }
});

// ============================================================
describe("CHAÎNE · le Schicht-Detail montre la Betra, et la Checkliste s'ouvre sur SON jour", () => {
  const detail = (props = {}) => lisbar(renderToStaticMarkup(createElement(SchichtDetail, {
    z: { sipla: "4711", betra: "BETRA-MUSTER-1" }, tag: 3, kasten: { name: "Baustelle Beispiel" },
    baustelleKey: "03.08-09.08.26|0", akteur: "Disposition", jetzt: () => "2026-09-29T20:00:00.000Z",
    onAendern: () => {}, onSchliessen: () => {}, onKopieren: () => {}, ...props,
  })));

  it("le champ « Betra » est là, rempli, à côté de la SiPla, et la phrase dit sa portée", () => {
    const html = detail();
    expect(html).toContain('aria-label="Betra"');
    expect(html).toContain('value="BETRA-MUSTER-1"');
    expect(html).toContain('data-feld="betra"');
    expect(html).toContain("übernimmt die Checkliste sie für alle Tage derselben A-Nummer");
  });

  it("en lecture seule, la Betra se lit, et aucun champ ne s'offre", () => {
    const html = detail({ nurLesen: true });
    expect(html).toContain("BETRA-MUSTER-1");
    expect(html.includes('aria-label="Betra"'), "pas de champ d'écriture en lecture seule").toBe(false);
  });

  it("dans une autre langue, le libellé se traduit — jamais un mot allemand nu", () => {
    setActiveLang("fr");
    const html = detail();
    expect(html).toContain("Consigne d'exploitation et de travaux (Betra)");
  });

  it("le bouton « Checkliste » emporte le JOUR de la Schicht, comme la Kontrolle", () => {
    const src = readFileSync(new URL("../components/SchichtDetail.jsx", import.meta.url), "utf8");
    expect(src).toContain("phaseCTor(PHASEC_SCHIRME.CHECKLISTE, { tag: Number(tag) })");
  });
});
