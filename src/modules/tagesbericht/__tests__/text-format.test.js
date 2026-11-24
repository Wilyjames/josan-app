// TAGESBERICHT · A11 — le format du texte riche (textFormat.js) et la règle « saisi » (logic.js).
// MONDE INVENTÉ : des phrases de démo, aucune personne, aucune donnée du classeur.
//  ① parse : paragraphes, sauts, marques, listes ; un texte nu d'avant reste exactement lui-même ;
//  ② aucune balise : un « <script> » tapé reste du texte, jamais interprété, jamais produit ;
//  ③ reinText / istLeer / hatFormat / longueurs ;
//  ④ umschliessen : aller-retour (re-cliquer retire), mot sous le curseur, paire vide, plusieurs
//     lignes, changement de feutre, limite ; aktiveArten (aria-pressed) ;
//  ⑤ listes : zeilePraefix (bascule, numérotation continue), Entrée dans une liste, Absatz ;
//  ⑥ collage : texte nu normalisé, coupé à la limite ;
//  ⑦ logic.tagErfasst : un champ fait seulement de marques n'est pas « saisi ».
import { describe, it, expect } from "vitest";
import {
  MARKEN, MARKER_FARBEN, parse, reinText, istLeer, hatFormat, laenge, nutzLaenge, aktiveArten,
  umschliessen, zeilePraefix, absatz, zeilenUmbruch, einfuegen, eingefuegterText,
} from "../textFormat.js";
import { tagErfasst, periodenKennzahlen } from "../logic.js";
import { TEXT_MAX } from "../konstanten.js";

/** Des textes nus comme on les écrivait avant (aucune marque qui tienne). */
const ALT = [
  "Karten geprüft",
  "Belege 1–12 abgeglichen, 3 offen",
  "Rechnung 5 * 3 = 15 geprüft; a == b bleibt",
  "Termin 10:00 - 11:30 mit Anna Arndt",
  "Siehe https://example.org/a//b und http://example.org",
  "Datei rechnung__v2_final.pdf abgelegt",
  "*wichtig* nachfragen",
  "Zeile eins\nZeile zwei\n\nNeuer Absatz",
  "  eingerückt  mit  Leerzeichen",
  "Mo//Di Rufbereitschaft, Temperatur -5 Grad",
  "x**y**z und 3**2",
  "== Überschrift ==",
];

const knoten = (bloecke) => JSON.stringify(bloecke);

describe("① parse", () => {
  it("paragraphes (ligne vide) et sauts de ligne simples", () => {
    expect(parse("eins\nzwei\n\n\ndrei")).toEqual([
      { typ: "absatz", zeilen: [["eins"], ["zwei"]] },
      { typ: "absatz", zeilen: [["drei"]] },
    ]);
    expect(parse("")).toEqual([]);
    expect(parse(null)).toEqual([]);
    expect(parse("   \n\n ")).toEqual([]);
  });
  it("les marques : gras, italique, souligné, quatre feutres, imbriquées", () => {
    expect(parse("a **F** //K// __U__ ==G== =g=N=g= =b=B=b= =r=R=r=")[0].zeilen[0]).toEqual([
      "a ", { art: "fett", kinder: ["F"] }, " ", { art: "kursiv", kinder: ["K"] }, " ", { art: "unterstrichen", kinder: ["U"] }, " ",
      { art: "marker", farbe: "gelb", kinder: ["G"] }, " ", { art: "marker", farbe: "gruen", kinder: ["N"] }, " ",
      { art: "marker", farbe: "blau", kinder: ["B"] }, " ", { art: "marker", farbe: "rosa", kinder: ["R"] },
    ]);
    expect(parse("**fett //und kursiv//**")[0].zeilen[0]).toEqual([{ art: "fett", kinder: ["fett ", { art: "kursiv", kinder: ["und kursiv"] }] }]);
    expect(MARKER_FARBEN).toEqual(["gelb", "gruen", "blau", "rosa"]);
    expect(MARKEN.map((m) => m.auf)).toEqual(["**", "//", "__", "==", "=g=", "=b=", "=r="]);
  });
  it("une marque ne tient qu'entourée correctement ; sinon ses signes restent du texte", () => {
    for (const t of ["** nicht **", "**", "****", "a**b**c", "==", "__ x__", "x//y//", "https://a.de//b//"]) {
      expect(reinText(t), t).toBe(t);
      expect(hatFormat(t), t).toBe(false);
    }
    expect(hatFormat("(**ja**)")).toBe(true);
    expect(hatFormat("**ja**.")).toBe(true);
  });
  it("listes : puce « - », numéro gardé, points ouverts et faits ; une liste finit à la ligne vide", () => {
    expect(parse("- a\n- **b**\n\n3. drei\n4. vier\n[ ] offen\n[x] fertig\nText")).toEqual([
      { typ: "liste", art: "punkt", punkte: [{ nr: null, erledigt: false, inhalt: ["a"] }, { nr: null, erledigt: false, inhalt: [{ art: "fett", kinder: ["b"] }] }] },
      { typ: "liste", art: "nummer", punkte: [{ nr: 3, erledigt: false, inhalt: ["drei"] }, { nr: 4, erledigt: false, inhalt: ["vier"] }] },
      { typ: "liste", art: "check", punkte: [{ nr: null, erledigt: false, inhalt: ["offen"] }, { nr: null, erledigt: true, inhalt: ["fertig"] }] },
      { typ: "absatz", zeilen: [["Text"]] },
    ]);
    expect(parse("-5 Grad")[0].typ).toBe("absatz");            // un signe moins n'est pas une puce
    expect(parse("2026. Jahr")[0].typ).toBe("liste");          // (documenté : « nombre. » + espace = numérotée)
  });
  it("TEXTE ANCIEN INCHANGÉ : un texte nu d'avant se relit caractère pour caractère, sans aucune marque", () => {
    for (const t of ALT) {
      expect(reinText(t), t).toBe(t);
      expect(hatFormat(t), t).toBe(false);
      const b = parse(t);
      expect(b.every((x) => x.typ === "absatz"), t).toBe(true);
      // chaque ligne non vide se retrouve telle quelle, dans l'ordre
      expect(b.flatMap((x) => x.zeilen.map((z) => z.join(""))), t).toEqual(t.split("\n").filter((z) => z.trim() !== ""));
    }
  });
});

describe("② aucune balise : le texte reste du texte", () => {
  it("un <script> tapé, des balises et des entités sortent en chaînes, jamais en nœuds", () => {
    const t = "<script>alert(1)</script> **<b>fett</b>** &amp; <img src=x onerror=alert(1)>";
    const b = parse(t);
    expect(reinText(t)).toBe("<script>alert(1)</script> <b>fett</b> &amp; <img src=x onerror=alert(1)>");
    const arten = [];
    const geh = (k) => { if (typeof k !== "string") { arten.push(k.art); k.kinder.forEach(geh); } };
    b[0].zeilen[0].forEach(geh);
    expect(arten).toEqual(["fett"]);
    expect(knoten(b)).toContain("<script>alert(1)</script>");
  });
  it("aucune fonction ne produit de balise : la sortie de chaque opération est le texte tapé + des marques", () => {
    const t = "<i>x</i>";
    for (const art of ["fett", "kursiv", "unterstrichen", "gelb"]) {
      const r = umschliessen(t, 0, t.length, art);
      expect(r.text.replace(/\*\*|\/\/|__|==/g, "")).toBe(t);
    }
  });
});

describe("③ reinText, istLeer, hatFormat, longueurs", () => {
  it("reinText retire les marques en ligne, garde sauts et préfixes", () => {
    expect(reinText("**A** und ==B==\n\n- //c//\n1. =g=d=g=")).toBe("A und B\n\n- c\n1. d");
  });
  it("istLeer : seulement des blancs, des marques ou des préfixes de liste = vide", () => {
    for (const t of ["", "   ", "****", "- ", "-", "1. ", "[ ] ", "[x]", "==\n\n__", "- **** \n2.", "=g==g=", null, undefined]) expect(istLeer(t), String(t)).toBe(true);
    for (const t of ["x", "- a", "**a**", "<script>", "—", "-5"]) expect(istLeer(t), t).toBe(false);
  });
  it("laenge compte ce que compte le serveur (marques comprises) ; nutzLaenge le texte lu", () => {
    expect(laenge("**ab**")).toBe(6);
    expect(nutzLaenge("**ab**")).toBe(2);
    expect(TEXT_MAX).toBeGreaterThanOrEqual(20000);
  });
});

describe("④ umschliessen : la bascule", () => {
  it("aller-retour pour chaque format : envelopper puis re-cliquer rend le texte et la sélection d'origine", () => {
    const t = "Heute Belege geprüft";
    for (const m of MARKEN) {
      const r = umschliessen(t, 6, 12, m.art);
      expect(r.text, m.art).toBe("Heute " + m.auf + "Belege" + m.auf + " geprüft");
      expect(r.text.slice(r.selStart, r.selEnd), m.art).toBe("Belege");
      expect([...aktiveArten(r.text, r.selStart, r.selEnd)], m.art).toContain(m.art);
      const z = umschliessen(r.text, r.selStart, r.selEnd, m.art);
      expect(z, m.art).toEqual({ text: t, selStart: 6, selEnd: 12 });
    }
  });
  it("la sélection qui inclut les marques, ou le curseur dans le mot formaté, retire aussi", () => {
    expect(umschliessen("a **b** c", 2, 7, "fett").text).toBe("a b c");
    expect(umschliessen("a **bcd** c", 5, 5, "fett")).toEqual({ text: "a bcd c", selStart: 3, selEnd: 3 });
  });
  it("sans sélection : le mot sous le curseur ; hors d'un mot : une paire vide, le curseur au milieu (re-cliquer la retire)", () => {
    expect(umschliessen("Hallo Welt", 8, 8, "kursiv")).toEqual({ text: "Hallo //Welt//", selStart: 10, selEnd: 10 });
    expect(umschliessen("Hallo ", 6, 6, "fett")).toEqual({ text: "Hallo ****", selStart: 8, selEnd: 8 });
    expect(umschliessen("Hallo ****", 8, 8, "fett")).toEqual({ text: "Hallo ", selStart: 6, selEnd: 6 });
  });
  it("les blancs au bord de la sélection restent dehors (la marque tient) ; plusieurs lignes : chaque ligne", () => {
    expect(umschliessen("a  b  c", 1, 6, "fett").text).toBe("a  **b**  c");
    const r = umschliessen("- eins\n- zwei", 0, 13, "unterstrichen");
    expect(r.text).toBe("- __eins__\n- __zwei__");
    expect(hatFormat(r.text)).toBe(true);
    expect(umschliessen(r.text, r.selStart, r.selEnd, "unterstrichen").text).toBe("- eins\n- zwei");
  });
  it("Textmarker : une autre teinte remplace la première, la même la retire", () => {
    const g = umschliessen("x Wort y", 2, 6, "gelb");
    expect(g.text).toBe("x ==Wort== y");
    const b = umschliessen(g.text, g.selStart, g.selEnd, "blau");
    expect(b.text).toBe("x =b=Wort=b= y");
    expect(b.text.slice(b.selStart, b.selEnd)).toBe("Wort");
    expect([...aktiveArten(b.text, b.selStart, b.selEnd)]).toEqual(["blau"]);
    expect(umschliessen(b.text, b.selStart, b.selEnd, "blau").text).toBe("x Wort y");
  });
  it("formats cumulés : gras puis souligné sur le même mot, chacun se retire seul", () => {
    let r = umschliessen("ein Wort", 4, 8, "fett");
    r = umschliessen(r.text, r.selStart, r.selEnd, "unterstrichen");
    expect(r.text).toBe("ein **__Wort__**");
    expect([...aktiveArten(r.text, r.selStart, r.selEnd)].sort()).toEqual(["fett", "unterstrichen"]);
    r = umschliessen(r.text, r.selStart, r.selEnd, "fett");
    expect(r.text).toBe("ein __Wort__");
  });
  it("la limite : une forme qui dépasserait max ne s'applique pas", () => {
    const t = "x".repeat(10);
    const r = umschliessen(t, 0, 10, "fett", { max: 12 });
    expect(r.text).toBe(t);
    expect(r.abgelehnt).toBe(true);
    expect(umschliessen(t, 0, 10, "fett", { max: 14 }).text).toBe("**" + t + "**");
  });
  it("art inconnue ou bornes folles : rien ne change, rien ne casse", () => {
    expect(umschliessen("abc", 0, 3, "blink").text).toBe("abc");
    expect(umschliessen("abc", 9, -4, "fett").text).toBe("**abc**");
  });
});

describe("⑤ listes, Entrée, Absatz", () => {
  it("zeilePraefix : puce, numéros, cases ; re-cliquer retire ; une autre liste remplace", () => {
    expect(zeilePraefix("eins\nzwei", 0, 9, "punkt").text).toBe("- eins\n- zwei");
    expect(zeilePraefix("- eins\n- zwei", 0, 13, "punkt").text).toBe("eins\nzwei");
    expect(zeilePraefix("- eins\n- zwei", 0, 13, "nummer").text).toBe("1. eins\n2. zwei");
    expect(zeilePraefix("eins\n\nzwei", 0, 10, "check").text).toBe("[ ] eins\n\n[ ] zwei");   // la ligne vide reste vide
    expect(zeilePraefix("[x] fertig", 3, 3, "check").text).toBe("fertig");
    const leer = zeilePraefix("", 0, 0, "punkt");
    expect(leer).toEqual({ text: "- ", selStart: 2, selEnd: 2 });
    expect(istLeer(leer.text)).toBe(true);
  });
  it("une numérotation continue celle du point juste au-dessus", () => {
    expect(zeilePraefix("1. a\n2. b\nc", 10, 10, "nummer").text).toBe("1. a\n2. b\n3. c");
  });
  it("Entrée dans un point : le point suivant ; sur un point vide : fin de liste ; hors liste : null", () => {
    expect(zeilenUmbruch("- a", 3, 3)).toEqual({ text: "- a\n- ", selStart: 6, selEnd: 6 });
    expect(zeilenUmbruch("3. a", 4, 4)).toEqual({ text: "3. a\n4. ", selStart: 8, selEnd: 8 });
    expect(zeilenUmbruch("[x] a", 5, 5).text).toBe("[x] a\n[ ] ");
    expect(zeilenUmbruch("- a\n- ", 6, 6)).toEqual({ text: "- a\n", selStart: 4, selEnd: 4 });
    expect(zeilenUmbruch("Text", 4, 4)).toBeNull();
    expect(zeilenUmbruch("- a", 0, 3)).toBeNull();
  });
  it("Absatz : exactement une ligne vide", () => {
    expect(absatz("abc", 3, 3)).toEqual({ text: "abc\n\n", selStart: 5, selEnd: 5 });
    expect(absatz("abc\n", 4, 4).text).toBe("abc\n\n");
    expect(absatz("abc\n\n", 5, 5).text).toBe("abc\n\n");
    expect(absatz("ab cd", 2, 3).text).toBe("ab\n\ncd");
    expect(parse(absatz("eins zwei", 4, 5).text)).toHaveLength(2);
  });
});

describe("⑥ collage : du texte nu", () => {
  it("sauts Windows, invisibles, espaces insécables, puces de traitement de texte, lignes vides en trop", () => {
    const roh = "Punkt eins\r\n\r\n\r\n\r\n" + String.fromCharCode(0x2022) + "\tzwei" + String.fromCharCode(0xa0) + "drei" + String.fromCharCode(0x200b) + "\r\n" + String.fromCharCode(0xb7) + " vier" + String.fromCharCode(7);
    expect(eingefuegterText(roh)).toBe("Punkt eins\n\n- zwei drei\n- vier");
  });
  it("le collage remplace la sélection, le curseur après ; coupé à la limite", () => {
    expect(einfuegen("ab", 1, 1, "XY")).toEqual({ text: "aXYb", selStart: 3, selEnd: 3, gekuerzt: false });
    const r = einfuegen("abcd", 1, 3, "123456", { max: 7 });
    expect(r.text).toBe("a12345d");
    expect(r.gekuerzt).toBe(true);
    expect(einfuegen("x", 1, 1, "<b>fett</b>").text).toBe("x<b>fett</b>");   // du texte, tel quel
  });
});

describe("⑦ logic.tagErfasst : seulement des marques ≠ saisi", () => {
  it("un jour dont les champs ne portent que des marques ou des préfixes n'est pas saisi", () => {
    expect(tagErfasst({ datum: "2026-11-23", status: "buero", eintraege: [{ thema_id: "t1", erledigt: "****", geplant: "- ", zielbezug: "[ ] " }] })).toBe(false);
    expect(tagErfasst({ datum: "2026-11-23", status: "buero", eintraege: [{ thema_id: "t1", erledigt: "**Karten** geprüft", geplant: null, zielbezug: null }] })).toBe(true);
    expect(tagErfasst({ datum: "2026-11-23", status: "buero", eintraege: [{ thema_id: "t1", erledigt: "Karten geprüft", geplant: null, zielbezug: null }] })).toBe(true);
  });
  it("les comptes de la période suivent la même règle (themen, geplant, ziel)", () => {
    const tage = [{ datum: "2026-11-23", status: "buero", von: null, bis: null, eintraege: [
      { thema_id: "t1", erledigt: "Text", geplant: "- ", zielbezug: "==" },
      { thema_id: "t2", erledigt: "__", geplant: "//morgen//", zielbezug: null },
    ] }];
    const k = periodenKennzahlen(tage, "2026-11-23", "2026-11-23", { heute: "2026-11-24" });
    expect([k.themen, k.geplant, k.ziel]).toEqual([1, 1, 0]);
  });
});
