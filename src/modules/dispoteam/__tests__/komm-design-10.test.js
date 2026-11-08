// 08.11.2026 · KOMM-DESIGN-10 — le masquage du bloc du haut (demande de Wilfrid) : somme des compteurs cachés, mémoire par appareil.
import { describe, it, expect } from "vitest";
const { kopfZahlen, kopfZuLesen, kopfZuSchreiben, KOPF_KEY, QUICK } = await import("../komm/kommAnsicht.js");

const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

describe("KOMM-DESIGN-10 · bloc du haut", () => {
  it("somme exacte : rail + Archiviert, Chats compté une fois", () => {
    const z = kopfZahlen({ zahl: { bell: 10, post: 3, aufg: 1, antr: 6, outbox: 0 }, chatsU: 5, archivU: 2 });
    expect(z.summe).toBe(27);
    expect(z.rot).toBe(false);
  });
  it("rouge si Dringend non lu ou Anforderung en retard ; jamais rouge à zéro", () => {
    expect(kopfZahlen({ zahl: {}, chatsU: 1, dringend: true }).rot).toBe(true);
    expect(kopfZahlen({ zahl: { outbox: 4 } }).rot).toBe(true);
    expect(kopfZahlen({ zahl: {}, dringend: true })).toEqual({ summe: 0, rot: false });
  });
  it("valeurs absentes ou fausses : 0", () => {
    expect(kopfZahlen({ zahl: { bell: "x", post: -2, aufg: null } }).summe).toBe(0);
    expect(kopfZahlen().summe).toBe(0);
  });
  it("masqué par défaut, mémorisé par appareil, stockage cassé = masqué", () => {
    const s = speicher();
    expect(kopfZuLesen(s)).toBe(true);
    kopfZuSchreiben(false, s); expect(s.getItem(KOPF_KEY)).toBe("auf"); expect(kopfZuLesen(s)).toBe(false);
    kopfZuSchreiben(true, s); expect(kopfZuLesen(s)).toBe(true);
    const kaputt = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } };
    expect(kopfZuLesen(kaputt)).toBe(true);
    expect(() => kopfZuSchreiben(false, kaputt)).not.toThrow();
  });
  it("QUICK : 7 réactions, ✅ en dernier (comme REAKTIONEN_SCHNELL)", () => {
    expect(QUICK).toHaveLength(7);
    expect(QUICK[6]).toBe("✅");
  });
});

// C.rel-cets (mineur sur 4c6d83ca18) : le banc klassen ne juge que les classes SEULES ; une classe KOMM posée à côté d'une autre
// (`rb2 km-rweiss km-umfrage`) pouvait perdre sa règle sans rougir. Ici : toute classe km-* écrite dans KOMM est définie dans kommRahmen.css.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
const KOMM = path.resolve(process.cwd(), "src/modules/dispoteam/komm");
export function kmFehlend(css, quellen) {
  const fehlt = new Set();
  for (const src of quellen) for (const m of src.matchAll(/\bkm-[a-z0-9-]*[a-z0-9]\b/g)) {
    const k = m[0];
    if (/^km-(comp-h|mx|my|unten|kopf-zeit|unter|eng|luft|rand|weit|halb|menu-z)$/.test(k)) continue;   // variables CSS, pas des classes
    if (!new RegExp("\\." + k + "(?![a-z0-9-])").test(css)) fehlt.add(k);
  }
  return [...fehlt];
}
describe("KOMM · chaque classe km-* écrite existe dans kommRahmen.css (classes multiples comprises)", () => {
  // KOMM-DESIGN-9 : les feuilles du dossier komm (kommRahmen.css + kommRubriken.css, importée par KommRubriken.jsx).
  const css = fs.readdirSync(KOMM).filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(path.join(KOMM, f), "utf8")).join("\n");
  const quellen = fs.readdirSync(KOMM).filter((f) => f.endsWith(".jsx")).map((f) => fs.readFileSync(path.join(KOMM, f), "utf8"));
  it("aucune classe km-* sans règle", () => { expect(kmFehlend(css, quellen)).toEqual([]); });
  it("mutant : la règle .km-umfrage retirée → rouge", () => {
    expect(kmFehlend(css.split(".km-umfrage").join(".km-xx"), quellen)).toContain("km-umfrage");
  });
});

const { textTeile, ohneZeichen, chatZeilen } = await import("../komm/kommAnsicht.js");
describe("E13 / E14 · aperçu des Eingänge, texte riche de la palette", () => {
  it("textTeile : *gras*, _italique_, ~barré~, `code`, lien, @mention ; le reste en texte", () => {
    expect(textTeile("Arbeitsbeginn erst um *8 Uhr*.")).toEqual([["", "Arbeitsbeginn erst um "], ["b", "8 Uhr"], ["", "."]]);
    expect(textTeile("ein _kleiner_ ~alter~ `x` Test @MA-13 https://josan.de/a")).toEqual([["", "ein "], ["i", "kleiner"], ["", " "], ["s", "alter"], ["", " "], ["code", "x"],
      ["", " Test "], ["mention", "@MA-13"], ["", " "], ["a", "https://josan.de/a"]]);
    expect(textTeile("snake_case_wort")).toEqual([["", "snake_case_wort"]]);
    expect(textTeile("javascript:alert(1)")).toEqual([["", "javascript:alert(1)"]]);
    expect(textTeile(null)).toEqual([]);
  });
  it("ohneZeichen : l'aperçu sans les marques (plain de la palette)", () => {
    expect(ohneZeichen("auf *14 Uhr*.")).toBe("auf 14 Uhr.");
  });
  it("Eingänge : l'aperçu nomme l'Abteilung qui reçoit", () => {
    const e = [{ id: "e1", art: "urlaub", abteilung: "verwaltung", ts: "2026-11-12T05:58:00Z", wer: "MA-17" }];
    const z = chatZeilen({ eingaenge: e, abteilungName: (id) => (id === "verwaltung" ? "Verwaltung" : "") }).find((r) => r.titel === "Eingänge von Mitarbeitern");
    expect(z.pv).toBe("Eingang: Urlaubsantrag · weiter in Anträge · Verwaltung");
    expect(chatZeilen({ eingaenge: e }).find((r) => r.titel === "Eingänge von Mitarbeitern").pv).toBe("Eingang: Urlaubsantrag · weiter in Anträge");
  });
});
