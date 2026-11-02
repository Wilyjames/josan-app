// ============================================================
//  BANC · SMART lot C — LA LIGNE « VERSTANDEN » EST LÀ, ET ELLE EST VRAIE.
//
//  07.10.2026, concept V2 §3. Une réponse fausse vient d'une lecture fausse,
//  et cette lecture était invisible. Ce banc mesure trois choses : que le
//  Faktenraum rend ce qu'il a compris sous chaque question, que l'écran le
//  montre en pastilles avec le MORCEAU DE PHRASE qui l'a donné, et qu'une
//  question que personne ne lit ne fabrique aucune pastille.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AssistentFrage from "../components/AssistentFrage.jsx";
import { frageStellen } from "../../../lib/assistent/faktenraum.js";

const WELT = {
  jetzt: new Date(2026, 9, 7, 9, 0, 0),
  data: {
    stammdaten: { mitarbeiter: [{ name: "Alain Nguemnang" }], kunden: ["Infrago"] },
    weeks: [{ monday: "2026-10-05", blocks: [{ titles: ["Kandel", "", "", "", "", "", ""] }] }],
  },
};
const EINSATZLEITUNG = { drole: "einsatzleiter", schreibRechte: {} };

describe("UNITÉ · le Faktenraum dit ce qu'il a compris", () => {
  it("chaque case comprise porte son champ, sa valeur et le morceau de phrase", () => {
    const e = frageStellen("Wer kann die BÜP in Kandel am 2.10. übernehmen?", EINSATZLEITUNG, WELT);
    const felder = e.verstanden.map((x) => x.feld);
    expect(felder).toContain("verb");
    expect(felder).toContain("zeit");
    expect(felder).toContain("ort");
    //  BUGS-947/S036-5 — le morceau rendu etait le jeton COUPE (« kandel »,
    //  minuscule et sans « ß »). C'etait justement le defaut : `sicher` tombe
    //  quand le texte et le nom diffèrent, et « Groß » rendait « gross », donc
    //  une lecture EXACTE se declarait incertaine. Sur un nom reconnu
    //  exactement, le texte rendu est desormais le nom de la maison ; sur une
    //  faute de frappe, c'est toujours le mot tape — ce que le banc
    //  src/__tests__/bugs947/l05/S036-5.test.js tient des deux cotes.
    expect(e.verstanden.find((x) => x.feld === "ort")).toMatchObject({ wert: "Kandel", text: "Kandel" });
  });

  it("une question que personne ne lit ne fabrique aucune case fausse", () => {
    const e = frageStellen("Mach mir einen Kaffee", EINSATZLEITUNG, WELT);
    expect(e.erkannt).toBe(false);
    expect(e.verstanden).toEqual([]);
  });

  it("la lecture ne change aucune réponse : elle se montre, elle ne décide pas", () => {
    const mit = frageStellen("Wer arbeitet am 2.10.?", EINSATZLEITUNG, WELT);
    expect(mit.frage).toBe("tageslage");
    expect(Array.isArray(mit.verstanden)).toBe(true);
  });
});

describe("CHAÎNE · l'écran montre la ligne et la rend corrigeable", () => {
  const html = () => renderToStaticMarkup(createElement(AssistentFrage, {
    kontext: EINSATZLEITUNG, welt: WELT, sprache: "de", gross: true, jetzt: WELT.jetzt,
  }));

  it("la ligne porte son ancre et une pastille par case", () => {
    const h = html();
    expect(h).toContain('data-anker="assistent.verstanden"');
    expect(h).toContain('data-anker="assistent.verstanden-verb"');
  });

  it("chaque pastille est un bouton : la lecture se corrige, elle ne se subit pas", () => {
    expect(html()).toContain("ja-vst-chip");
  });
});
