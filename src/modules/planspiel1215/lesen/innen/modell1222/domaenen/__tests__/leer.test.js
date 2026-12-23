// C2-PS-INNEN-W3 — une pièce vide dit pourquoi ; Finanzen ne se contredit plus (AU-4.1, AU-4.2k). Données inventées.
import { describe, it, expect } from "vitest";
import { LEER } from "../_leer.js";
import { WORT } from "../_w3.js";
import * as finanzen from "../finanzen.js";

const NAMEN = Object.keys(LEER);
const TEILE = Object.fromEntries(await Promise.all(NAMEN.map(async (n) => [n, await import(`../${n}.js`)])));
const rechte = ["finanzen", "rentab", "defizit", "projekte", "ln", "statzuord"], basis = { heute: "2026-12-09", profil: "chefin", rechte };
const LISTEN = Object.fromEntries(Object.keys(WORT).map((q) => [q, []]));
const ALLES = { ...LISTEN, rechnreg: { rows: [] }, verwaltung: { dokumente: [], typen: [{ id: "t", name: "Nachweis" }] }, konten: { verwaist: [], doppelt: [], ohneZugang: [] }, belege: { zeilen: [] } };
const E0 = { baustelle: "Musterhof", zeitraum: "Jahr 2026", kosten: 100, erloes: 50, gewinn: -50, erloesFehlt: false, kostenFehlen: false, urteil: "defizit" };
const P0 = { id: "p1", titel: "Projekt Muster", baustellen: ["Musterhof"], jahr: "2026", vertrag: { gesamt: 1000, quote: 0.5, stufe: "ok", stundenIst: 10 }, gebucht: true, erloesFehlt: true, kostenFehlen: false, urteil: "unbekannt" };
const geld = (mehr) => finanzen.modell({ ...basis, gelesen: { ...ALLES, baustellen: [{ id: "b1", name: "Musterhof" }], ...mehr } });

describe("warum eine Pièce vide", () => {
  it.each(NAMEN)("%s : chaque pièce a sa phrase, et ses sources ont un mot", (n) => {
    expect(Object.keys(LEER[n]).sort()).toEqual(TEILE[n].STUFEN.map((s) => s.id).sort());
    for (const [satz, ...q] of Object.values(LEER[n])) { expect(satz).toMatch(/\.$/); expect(q.length).toBeGreaterThan(0); for (const x of q) expect(WORT[x], x).toBeTruthy(); }
  });
  it.each(NAMEN)("%s : tout lu et rien → la phrase ; rien lu → « nicht gelesen », jamais « kein … »", (n) => {
    const voll = TEILE[n].modell({ ...basis, gelesen: ALLES }), blind = TEILE[n].modell({ ...basis, gelesen: null });
    for (const s of voll.achse.stufen) expect(s.leer, s.id).toBe(LEER[n][s.id][0]);
    for (const s of blind.achse.stufen) expect(s.leer, s.id).toMatch(/: nicht gelesen\.$/);
  });
  it("hors bureau : « Nichts für dich. », pas une phrase sur l'entreprise", () => {
    const m = TEILE.antraege.modell({ ...basis, profil: "mitarbeiter", selbst: "m1", gelesen: ALLES });
    for (const s of m.achse.stufen) expect(s.leer).toBe("Nichts für dich.");
  });
  it("une pièce pleine n'a pas de phrase", () => { expect(geld({ wirtschaft: [P0] }).achse.stufen.find((s) => s.id === "vertrag").leer).toBeUndefined(); });
});

describe("Finanzen : les pièces ne se contredisent plus", () => {
  it("un projet « Rechnung fehlt » est aussi dans la pièce « Rechnung fehlt », une seule fois", () => {
    const o = geld({ wirtschaft: [P0] }).objekte.filter((x) => x.stufe === "ohne_rechnung");
    expect(o.map((x) => x.id)).toEqual(["rechnungfehlt:p1"]);
    expect(o[0].links).toEqual(["projekt:p1", "baustelle:b1"]);
    const da = geld({ wirtschaft: [P0], ergebnisse: [{ ...E0, erloesFehlt: true, urteil: "unbekannt", gewinn: null }] }).objekte.filter((x) => x.stufe === "ohne_rechnung");
    expect(da.map((x) => x.id)).toEqual(["ergebnis:b1"]);
  });
  it("un coût dont la Baustelle manque : « Kosten vollständig » n'est pas coché ; une proposition en attente est déjà comptée", () => {
    const kosten = (m) => m.objekte.find((x) => x.id === "ergebnis:b1").bedingungen.find((b) => b.id === "kosten").zustand, grund = (m) => m.objekte.find((x) => x.id === "ergebnis:b1").grund;
    expect(kosten(geld({ ergebnisse: [E0] }))).toBe("ok");
    const offen = geld({ ergebnisse: [E0], kostenOffen: [{ id: "k1", ziel: "fehlt" }, { id: "k2", ziel: "fehlt" }, { id: "k3", ziel: "alle" }] });
    expect(kosten(offen)).toBe("ohne"); expect(grund(offen)).toContain("2 Kostenposten haben noch keine Baustelle");
    expect(kosten(geld({ ergebnisse: [E0], kostenOffen: [{ id: "k3", ziel: "alle" }] }))).toBe("ok");
  });
  it("sans Erlös : « Rechnung fehlt », jamais « Baustelle im Minus » (le mot de l'écran Rentabilität)", () => {
    const o = geld({ ergebnisse: [{ ...E0, erloesFehlt: true, erloes: 0, urteil: "defizit_vermutet" }] }).objekte.find((x) => x.id === "ergebnis:b1");
    expect(o.stufe).toBe("ohne_rechnung"); expect(o.zustand).toBe("offen"); expect(o.grund).toContain("noch keine Rechnung"); expect(o.grund).not.toMatch(/Defizit/);
  });
});
