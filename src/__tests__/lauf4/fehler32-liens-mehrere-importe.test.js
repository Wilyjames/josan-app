// ============================================================
//  FEHLER 32 (30.10.2026) — DER SCANNER VON `liens.mjs` LAS JE ANWEISUNG
//  NUR DEN ERSTEN IMPORT.
//
//  GEMESSEN (Befund B1 von K4-PRÜFER-3, 6531991026; Fall 6532190574 §2):
//  Im Register standen zwei Einträge `*>kv:state:baustelle_delete_audit` mit
//  `"appelants": 0` und der Hypothese „à instruire, et peut-être à rayer“ —
//  obwohl `DatencenterView` den Leser aufruft. Ein stilles, plausibel
//  aussehendes Falsch: wer der Hypothese folgt, streicht einen Link, den der
//  Code sehr wohl benutzt.
//
//  URSACHE. `liens.mjs` hat ZWEI Import-Leser. `importeVon` nutzt eine
//  globale Regex über den ganzen Dateitext und findet beliebig viele.
//  `analysieren` dagegen behandelt eine Anweisung als EINE Zeile, nahm das
//  erste `from "…"` und brach mit `continue` ab — der Rest der Zeile wurde
//  nie gelesen. Das Haus schreibt aber **218 Zeilen in 107 Dateien** mit
//  mehreren Imports, und zwar ABSICHTLICH: Dateien werden nach Zeilennummer
//  zitiert (`AuthGate.jsx:35` „sur une seule ligne car AuthGate.jsx est cité
//  par numéro de ligne“, `backendFlag.js:18`, `App.jsx:74`).
//
//  ENTSCHIEDEN (FEHLER-1, R3): **das Werkzeug wird repariert, keine
//  Import-Zeile wird geteilt.** Teilen hätte die Zeilenneutralität gebrochen,
//  derentwegen die Zeilen zusammengelegt wurden, und 217 weitere Zeilen
//  stehen gelassen. Kein Produktivcode wird angefasst.
//
//  WAS DIESE BANK HÄLT:
//   ① die Naht: alle Import-Anfänge einer Anweisung, nicht nur der erste;
//   ② kein falscher Treffer: `import(`, `import.meta` und ein Wort, das auf
//     „import“ endet, sind keine Import-Anweisungen;
//   ③ die echten Zeilen des Hauses: die zusammengelegten Zeilen, die der
//     Fall nennt, werden vollständig gelesen;
//   ④ die Hausgewohnheit ist belegt und nicht erfunden: es gibt viele solche
//     Zeilen, also trägt die Naht ein Gewicht.
//
//  Kein Netz, kein Schreiben, kein Navigator.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { importAnfaenge, RACINE } from "../../../scripts/v10/lauf4/liens.mjs";

const lies = (rel) => readFileSync(join(RACINE, rel), "utf8");
const zeile = (rel, nr) => lies(rel).split("\n")[nr - 1];

describe("① die Naht liest alle Import-Anfänge einer Anweisung", () => {
  it("zwei Imports auf einer Zeile: beide Anfänge", () => {
    const seg = 'import a from "x.js"; import { b } from "y.js";';
    const s = importAnfaenge(seg);
    expect(s).toHaveLength(2);
    expect(seg.slice(s[0], s[0] + 6)).toBe("import");
    expect(seg.slice(s[1])).toBe('import { b } from "y.js";');
  });
  it("drei Imports, auch ohne Leerzeichen nach dem Semikolon", () => {
    expect(importAnfaenge('import a from "a";import b from "b";import"c";')).toHaveLength(3);
  });
  it("ein einzelner Import bleibt ein einzelner", () => {
    expect(importAnfaenge('import { tt } from "../../i18n.js";')).toEqual([0]);
  });
  it("ein Seiteneffekt-Import ohne Klausel zählt mit", () => {
    expect(importAnfaenge('import "./styles.css"; import x from "y";')).toHaveLength(2);
  });
  it("ein Umbruch zwischen den Importen trennt sie nicht", () => {
    //  Ein Blockkommentar über zwei Zeilen hinterlässt im genackten Text
    //  einen Umbruch MITTEN in der Anweisung. Wer nur Leerzeichen und
    //  Tabulatoren zwischen Semikolon und `import` zulässt, verliert den
    //  zweiten Import genau dort wieder. Ein Semikolon bleibt verlangt,
    //  darum kann die Weitung keinen falschen Treffer erfinden.
    expect(importAnfaenge('import a from "x";   \n   import b from "y";').length).toBe(2);
    expect(importAnfaenge('import a from "x";\n\nimport b from "y";').length).toBe(2);
  });

  it("nichts drin, nichts raus — und kein Absturz", () => {
    for (const v of ["", null, undefined, "const x = 1;"]) expect(importAnfaenge(v)).toEqual([]);
  });
});

describe("② kein falscher Treffer", () => {
  it("`import(` ist ein dynamischer Aufruf, keine Anweisung", () => {
    expect(importAnfaenge('const m = await import("./spaet.js");')).toEqual([]);
    const s = importAnfaenge('import a from "a"; const m = import("./b.js");');
    expect(s).toHaveLength(1);
  });
  it("`import.meta` ist keine Anweisung", () => {
    expect(importAnfaenge("const u = import.meta.url;")).toEqual([]);
  });
  it("ein Wort, das auf „import“ endet, ist kein Import", () => {
    expect(importAnfaenge('const reimport = 1; xximport y from "z";')).toEqual([]);
  });
});

describe("③ die echten zusammengelegten Zeilen des Hauses", () => {
  //  Die drei Zeilen, die der Fall wörtlich zitiert. Sie sind ABSICHTLICH
  //  zusammengelegt; die Bank liest sie, statt sie zu beschreiben.
  it("`AuthGate.jsx:35` trägt mehrere Imports, und alle werden gesehen", () => {
    const z = zeile("src/AuthGate.jsx", 35);
    const anzahl = (z.match(/\bfrom\s*["']/g) || []).length;
    expect(anzahl, "die Zeile des Falls trägt mehrere Imports").toBeGreaterThan(1);
    expect(importAnfaenge(z).length).toBe(anzahl);
  });
  //  WAS DER SCANNER WIRKLICH LIEST
  //  `analysieren` arbeitet nicht am rohen Text, sondern am genackten:
  //  Kommentare und String-Inhalte sind ausgeblendet, die Spalten bleiben
  //  stehen. Wer die Naht am rohen Text prüft, prüft eine andere Eingabe —
  //  `App.jsx:420` trägt einen Blockkommentar ZWISCHEN zwei Importen, und am
  //  rohen Text sieht die Naht dort keine Anweisungsgrenze. Darum nackt die
  //  Bank die Zeile genauso aus, bevor sie fragt.
  const ohneKommentare = (z) => {
    const aus = z.split("");
    let i = 0;
    while (i < aus.length) {
      const c = aus[i];
      if (c === '"' || c === "'" || c === "`") {
        let k = i + 1;
        while (k < aus.length && aus[k] !== c) {
          if (aus[k] === "\\") k++;
          aus[k] = " ";
          k++;
        }
        i = k + 1;
        continue;
      }
      if (c === "/" && aus[i + 1] === "/") {
        for (let k = i; k < aus.length; k++) aus[k] = " ";
        break;
      }
      if (c === "/" && aus[i + 1] === "*") {
        let k = i;
        while (k < aus.length && !(aus[k] === "*" && aus[k + 1] === "/")) {
          aus[k] = " ";
          k++;
        }
        aus[k] = " ";
        if (k + 1 < aus.length) aus[k + 1] = " ";
        i = k + 2;
        continue;
      }
      i++;
    }
    return aus.join("");
  };

  it("die eigene Nackt-Hilfe der Bank trifft Kommentar und Zeichenkette", () => {
    //  DIE SPALTEN BLEIBEN STEHEN: ausgeblendet wird mit Leerzeichen, nicht
    //  gelöscht — sonst verrutschen die Zeilen- und Spaltenangaben, auf die
    //  die Register verweisen.
    expect(ohneKommentare('a("x"); /* w */ b;')).toBe('a(" ");         b;');
    expect(ohneKommentare("a; // weg")).toBe("a;       ");
    expect(ohneKommentare('a("http://x");').length).toBe('a("http://x");'.length);
  });

  it("die Import-Zeilen von `App.jsx` werden vollständig gelesen", () => {
    const zeilen = lies("src/legacy/App.jsx").split("\n")
      .map(ohneKommentare)
      .filter((z) => /^import[^;]*;\s*import/.test(z));
    expect(zeilen.length, "App.jsx legt Imports auf bestehende Zeilen").toBeGreaterThan(0);
    for (const z of zeilen) {
      //  GEZÄHLT WIRD, WAS EINE QUELLE NENNT (`from "…"`). Zeilen mit einem
      //  Seiteneffekt-Import (ohne `from`) bleiben außen vor; die haben ihren
      //  eigenen Fall in ①.
      if (/\bimport\s*["']/.test(z)) continue;
      const anzahl = (z.match(/\bfrom\s*["']/g) || []).length;
      expect(importAnfaenge(z).length, z.slice(0, 60)).toBe(anzahl);
    }
  });
});

describe("④ die Hausgewohnheit ist belegt, nicht erfunden", () => {
  it("über 200 Zeilen im Haus tragen mehrere Imports — darum trägt die Naht Gewicht", () => {
    const dateien = [];
    const gehen = (rel) => {
      for (const e of readdirSync(join(RACINE, rel)).sort()) {
        if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
        const r = rel + "/" + e;
        if (statSync(join(RACINE, r)).isDirectory()) gehen(r);
        else if (/\.(js|jsx)$/.test(e)) dateien.push(r);
      }
    };
    gehen("src");
    let zeilen = 0, mitDatei = new Set();
    for (const rel of dateien) {
      for (const z of lies(rel).split("\n")) {
        if (/^import[^;]*;\s*import/.test(z)) { zeilen++; mitDatei.add(rel); }
      }
    }
    expect(zeilen, "Zeilen mit mehreren Imports").toBeGreaterThan(200);
    expect(mitDatei.size, "und sie liegen in vielen Dateien").toBeGreaterThan(100);
  });

  // ----------------------------------------------------------------
  //  ⑤ DIE VERDRAHTUNG. Eine Naht, die niemand ruft, hebt keinen Link.
  // ----------------------------------------------------------------
  describe("⑤ die Import-Stelle des Generators benutzt die Naht", () => {
    const quelltext = lies("scripts/v10/lauf4/liens.mjs");
    //  Der Zweig, der eine Import-Anweisung auswertet: vom Treffer auf
    //  `art: "import"` rückwärts bis zum Anfang seines Blocks.
    const zweig = () => {
      const bis = quelltext.indexOf('art: "import", spez:');
      expect(bis, "der Zweig, der Import-Links legt, ist zu finden").toBeGreaterThan(0);
      //  Seine erste Zeile, am alten wie am neuen Stand dieselbe: die
      //  Anweisung wird als Import aus dem Rumpf ausgeschlossen.
      const von = quelltext.lastIndexOf("ausgeschlossen.push([st.a, st.e]);", bis);
      expect(von, "und er beginnt am Ausschluss der Import-Anweisung").toBeGreaterThan(0);
      return quelltext.slice(von, bis);
    };

    it("der Zweig ruft `importAnfaenge`", () => {
      expect(zweig()).toMatch(/importAnfaenge\s*\(/);
    });

    it("und er läuft über ALLE Anfänge, nicht über den ersten", () => {
      const z = zweig();
      //  Eine Schleife über die Anfänge, und der Abschnitt jedes Imports
      //  endet am nächsten Anfang — nur so kommt die zweite Quelle mit.
      expect(z, "eine Schleife über die Anfänge").toMatch(/for\s*\([^)]*\banf\b[^)]*\)/);
      //  UND SIE ENDET AM NÄCHSTEN ANFANG. Ohne diese Grenze reicht der
      //  Abschnitt des ersten Imports bis zum Ende der Anweisung, und bei
      //  `import "a"; import b from "c";` greift sich der erste das `from`
      //  des zweiten: der Seiteneffekt-Import bekäme eine fremde Quelle.
      expect(z, "der Abschnitt reicht bis zum nächsten Anfang").toMatch(/slice\(\s*s0\s*,[^;]*anf\[/);
    });

    it("die Naht ist aus dem Modul heraus zu greifen", () => {
      //  Sie ist eine Naht, keine Innerei: die Bank muss sie messen können,
      //  ohne den ganzen Generator zu starten (der liest tausend Dateien).
      expect(typeof importAnfaenge).toBe("function");
      expect(quelltext).toMatch(/export function importAnfaenge\(/);
    });
  });
});
