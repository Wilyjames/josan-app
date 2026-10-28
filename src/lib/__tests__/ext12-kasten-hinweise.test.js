// ============================================================
//  EXT-12 · Wochenplan — Hinweise im Baustellenkasten.
//
//  ① « Adresse unvollständig (Straße fehlt) » quand le Kasten ne porte qu'un
//    Ort ou une gare — la Kraftstoff-Anfrage refuserait cette adresse.
//  ② une adresse avec Straße + Ort ne dit rien ; une adresse vide non plus
//    (elle est demandée ailleurs).
//  ③ le Hinweis a la forme des manques (`{ code, text }`) mais ne compte pas
//    dans « UNVOLLSTÄNDIG » : il ne bloque rien.
//  ④ la lecture n'écrit rien : le bloc lu reste intact.
//  ⑤ le Kasten l'affiche à côté de l'adresse, sans setter dans l'expression.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../woche.js";
import { schichtLuecken } from "../schichtVollstaendig.js";
import { markeSetzen } from "../tagMarken.js";
import { kastenHinweise, KASTEN_HINWEIS } from "../kastenHinweise.js";
import { adresseGenau } from "../../modules/kraftstoff/logic.js";

const mitAdresse = (addr) => { const b = emptyBlock(); b.addr = addr; return b; };
const codes = (addr) => kastenHinweise(mitAdresse(addr)).map((h) => h.code);

describe("① nur Ort oder Bahnhof → « Adresse unvollständig (Straße fehlt) »", () => {
  for (const addr of ["Speyer", "Bahnhof Speyer", "Mannheim Hbf", "Bahnhof Homburg (Saar)", "67346 Speyer", "Speyer, Deutschland"]) {
    it(`« ${addr} »`, () => {
      const h = kastenHinweise(mitAdresse(addr));
      expect(h).toEqual([{ code: "adresse_strasse", text: "Adresse unvollständig (Straße fehlt)" }]);
      // le Hinweis annonce exactement le refus de la Kraftstoff-Anfrage
      expect(adresseGenau(addr)).toBe(false);
    });
  }
});

describe("② Straße + Ort, ou rien : kein Hinweis", () => {
  for (const addr of ["Bahnhofstr. 5, 67346 Speyer", "Hauptstraße 12 10115 Berlin", "Am Markt 3, Fulda"]) {
    it(`« ${addr} »`, () => expect(codes(addr)).toEqual([]));
  }
  it("adresse vide ou blanche", () => {
    expect(codes("")).toEqual([]);
    expect(codes("   ")).toEqual([]);
    expect(kastenHinweise(emptyBlock())).toEqual([]);
    expect(kastenHinweise(null)).toEqual([]);
  });
});

describe("③ nicht blockierend", () => {
  it("même forme que les manques, mais hors de schichtLuecken", () => {
    expect(Object.keys(KASTEN_HINWEIS.ADRESSE_OHNE_STRASSE).sort()).toEqual(["code", "text"]);
    const a = mitAdresse("Speyer");
    const b = mitAdresse("Bahnhofstr. 5, 67346 Speyer");
    markeSetzen(a.days[0], "geplant", true);
    markeSetzen(b.days[0], "geplant", true);
    a.titles[0] = b.titles[0] = "X";
    expect(schichtLuecken(a, 0).length).toBeGreaterThan(0);
    expect(schichtLuecken(a, 0)).toEqual(schichtLuecken(b, 0));
    expect(schichtLuecken(a, 0).map((l) => l.code)).not.toContain("adresse_strasse");
  });
});

describe("④ lire n'écrit rien", () => {
  it("le bloc lu est intact (gelé en profondeur, et identique après)", () => {
    const b = mitAdresse("Bahnhof Speyer");
    const avant = JSON.stringify(b);
    const gel = (o) => { Object.values(o).forEach((v) => v && typeof v === "object" && gel(v)); return Object.freeze(o); };
    expect(() => kastenHinweise(gel(b))).not.toThrow();
    expect(JSON.stringify(b)).toBe(avant);
    // le Hinweis rendu n'est pas la constante partagée
    const h = kastenHinweise(b)[0];
    h.text = "x";
    expect(KASTEN_HINWEIS.ADRESSE_OHNE_STRASSE.text).toBe("Adresse unvollständig (Straße fehlt)");
  });
});

describe("⑤ App.jsx : affiché dans le Kasten, à l'adresse, sans écrire", () => {
  const APP = readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const zeilen = APP.split("\n");
  it("importé depuis lib/kastenHinweise.js", () => {
    expect(APP).toMatch(/import \{ kastenHinweise \} from "\.\.\/lib\/kastenHinweise\.js";/);
  });
  it("rendu sur la ligne de l'adresse du Kasten, en wchip, sans setter", () => {
    const z = zeilen.find((l) => l.includes('ankerName="kasten-adresse"'));
    expect(z).toBeTruthy();
    const i = z.indexOf("kastenHinweise(b)");
    expect(i).toBeGreaterThan(z.indexOf("onCommit={(v)=>setAddr(bi,v)}"));
    const ausdruck = z.slice(i);
    expect(ausdruck).toMatch(/className="wchip amber k2-hinweis"/);
    expect(ausdruck).toMatch(/\{tt\(h\.text\)\}/);
    // reine Anzeige : aucun geste d'écriture dans l'expression du Hinweis
    expect(ausdruck).not.toMatch(/setAddr|setDay|\bmut\(|updateWeek|onClick|onChange|useEffect/);
  });
});
