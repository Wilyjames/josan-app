// PLANSPIEL 1222 · ville-module/ — banc (données inventées ; les gestes au doigt et à la souris sont essayés dans l'app montée).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import { modulSicht, hausZeile } from "../sicht.js";
import { leser } from "../quellen.js";
import { moduleEintragen, laufen, ortLaufen, zeileFuer, sichtVon, moduleAlle, _vergessen } from "../lauf.js";
import { modulePaket } from "../montieren.js";
import { ModulStrasse, ModulStrassen, JE_PLATZ } from "../Strasse.jsx";
import { piedFuer } from "../../../innenPied1221.js";
import * as pied from "../../../pied1221/villeModul1222.js";

const Z = (n, ton = "orange") => Array.from({ length: n }, (_, i) => ({ key: `z${i}`, wer: `Wer ${i}`, was: "Was", grund: `Grund ${i}`, warum: ["Beleg"], ton, tag: "23.12.", klein: "bald" }));
const DEF = { id: "t", name: "Testmodul", tut: "Prüft etwas.", haus: "prof.x", orte: ["bed.x"], ansicht: "material", rechte: ["material"], quellen: [["a", "Quelle A"]], rechne: async ({ a }) => ({ titel: `${a} Fälle`, zeilen: Z(a), zahlen: [] }) };
const app = (p = "chefin") => ({ _profil: p, _q: {} });
beforeEach(() => _vergessen());
afterEach(() => { vi.useRealTimers(); });

describe("sicht : une règle devient une rue", () => {
  it("rouge d'abord, orange arrête, info passe ; rien trouvé = barrière ouverte", () => {
    const s = modulSicht(DEF, { stand: "gelesen", befund: { titel: "T", zeilen: [...Z(1, "info"), ...Z(2, "orange"), ...Z(1, "rot")] } });
    expect([s.wartet, s.ton, s.vorSchranke[0].ton, s.durch.length]).toEqual([3, "rot", "rot", 1]);
    expect(modulSicht(DEF, { stand: "gelesen", befund: { titel: "T", ruhig: true, ruhigText: "Ruhig", zeilen: [] } })).toMatchObject({ wartet: 0, ton: "ok", titel: "Ruhig" });
  });
  it("pas lu : « nicht gelesen », jamais 0 ; pas le droit : dit, sans nombre", () => {
    expect(modulSicht(DEF, { stand: "nicht_gelesen", fehlt: ["Quelle A"] })).toMatchObject({ wartet: null, titel: "Quelle A: nicht gelesen.", gelesen: [{ wort: "Quelle A", ok: false }] });
    expect(modulSicht(DEF, { stand: "kein_recht" }).wartet).toBeNull();
  });
  it("sans le droit aux noms : ni nom, ni texte de la personne", () => {
    const e = { stand: "gelesen", befund: { titel: "T", zeilen: Z(1) } }, d = { ...DEF, personen: true };
    expect(JSON.stringify(modulSicht(d, e, { namen: false }))).not.toMatch(/Wer 0|Grund 0|Beleg/);
    expect(modulSicht(d, e, { namen: true }).vorSchranke[0].titel).toBe("Wer 0 · Was");
  });
  it("l'étiquette du bâtiment : somme, singulier, vert, rien si rien n'est lu", () => {
    const g = (n, ton) => modulSicht(DEF, { stand: "gelesen", befund: { titel: "", zeilen: Z(n, ton) } });
    expect(hausZeile([g(2), g(1, "rot")])).toEqual({ text: "3 Fälle warten", klasse: "z-rot" });
    expect(hausZeile([g(1)])).toEqual({ text: "1 Fall wartet", klasse: "z-gelb" });
    expect(hausZeile([g(0)])).toEqual({ text: "alles frei", klasse: "z-ok" });
    expect(hausZeile([modulSicht(DEF, null)])).toBeNull();
    const halb = modulSicht(DEF, { stand: "gelesen", befund: { titel: "", zeilen: [], pruefungen: [{ name: "R", ton: "offen" }] } }), nichts = { text: "nicht alles geprüft", klasse: "z-leer" };
    expect(halb).toMatchObject({ wartet: 0, teilweise: true, ton: null }); expect(hausZeile([g(0), halb])).toEqual(nichts); expect(hausZeile([g(0), modulSicht(DEF, { stand: "nicht_gelesen" })])).toEqual(nichts);
    expect(hausZeile([g(0), modulSicht(DEF, { stand: "kein_recht" })]).text).toBe("alles frei"); expect(hausZeile([g(1), halb]).text).toBe("1 Fall wartet");
  });
});

describe("lauf : le passage", () => {
  it("chaque source une fois, un module en erreur n'arrête pas l'autre, pas deux passages en une minute", async () => {
    const a = vi.fn(async () => 2), malen = vi.fn(), err = vi.spyOn(console, "error").mockImplementation(() => {});
    moduleEintragen([DEF, { ...DEF, id: "u", haus: "prof.y", rechne: async () => { throw new Error("x"); } }]);
    await laufen(app(), { quellen: { a }, malen, jetzt: 1e12, heute: "2026-12-22" });
    expect(a).toHaveBeenCalledTimes(1); expect(malen).toHaveBeenCalledTimes(1);
    expect(moduleAlle().map((m) => sichtVon(m).stand)).toEqual(["gelesen", "nicht_gelesen"]);
    expect(zeileFuer("prof.x").text).toBe("2 Fälle warten"); expect(zeileFuer("prof.y")).toBeNull(); expect(zeileFuer("bed.x")).toBeNull();
    expect(await laufen(app(), { quellen: { a }, malen, jetzt: 1e12 + 59000 })).toBe(false);
    await laufen(app(), { quellen: { a }, malen, jetzt: 1e12 + 61000 }); expect(a).toHaveBeenCalledTimes(2); err.mockRestore();
  });
  it("sans l'écran du module : aucune lecture ; source tombée : nicht gelesen", async () => {
    const a = vi.fn(async () => { throw new Error("503"); }); moduleEintragen([DEF]);
    await laufen(app("mitarbeiter"), { quellen: { a }, malen() {} }); expect(a).not.toHaveBeenCalled(); expect(sichtVon(DEF).stand).toBe("kein_recht");
    await laufen(app(), { quellen: { a }, malen() {}, erzwingen: true }); expect(sichtVon(DEF)).toMatchObject({ stand: "nicht_gelesen", wartet: null });
  });
  it("leser : une réponse d'erreur vaut « pas lu »", async () => { expect(await leser({}, { a: async () => ({ fehler: "x" }) })("a")).toBeNull(); });
  it("le branchement attend que la ville soit lue, une seule attente par app", async () => {
    vi.useFakeTimers(); const los = vi.fn(async () => {}), x = { _profil: null };
    expect(modulePaket(x, [DEF], { los, schritt: 10 })).toBe(x); modulePaket(x, [DEF], { los, schritt: 10 });
    await vi.advanceTimersByTimeAsync(50); expect(los).not.toHaveBeenCalled();
    x._profil = "chefin"; x._q = {}; await vi.advanceTimersByTimeAsync(20); expect(los).toHaveBeenCalledTimes(1);
    expect(Object.keys(x)).not.toContain("villeModul");
  });
});

describe("la forme lesen / befund (K1, K2)", () => {
  const M = { id: "l", name: "L", tut: "T", haus: "prof.l", ansichten: ["material"], wege: [{ was: "Beim Tausch wird sofort geprüft." }], lesen: async ({ basis, profil }) => (await basis("x")) && { x: await basis("x"), profil }, befund: (d) => ({ titel: `${d.x}`, zeilen: [{ ...Z(1)[0], gruppe: "Regel A" }], pruefungen: [{ name: "Regel A", ergebnis: "eins offen", ton: "offen" }] }) };
  it("basis du paquet, pruefungen, gruppe et wege montrés", async () => {
    moduleEintragen([M], { basis: () => async () => 7 }); await laufen(app(), { malen() {} });
    const s = sichtVon(moduleAlle()[0]); expect(s).toMatchObject({ stand: "gelesen", titel: "7", wartet: 1, pruefungen: [{ name: "Regel A", ton: "info" }] }); expect(s.vorSchranke[0].wann).toMatch(/^Regel A/);
    const h = html(<ModulStrasse s={s} />); expect(h).toContain("eins offen · Regel A"); expect(h).toContain("Beim Tausch wird sofort geprüft.");
  });
  it("lesen lève : la raison ; art « recht » : pas le droit ; null : nicht gelesen", async () => {
    const w = (msg, art) => async () => { throw Object.assign(new Error(msg), { art }); }, err = vi.spyOn(console, "error").mockImplementation(() => {});
    moduleEintragen([{ ...M, lesen: w("Wochenplan nicht gelesen") }, { ...M, id: "r", lesen: w("x", "recht") }, { ...M, id: "n", lesen: async () => null }, { ...M, id: "f", lesen: w("TypeError geheim") }]);
    await laufen(app(), { malen() {} }); expect(moduleAlle().map((m) => sichtVon(m)).map((s) => [s.stand, s.titel])).toEqual([["nicht_gelesen", "Wochenplan nicht gelesen"], ["kein_recht", "Dein Profil darf dieses Modul nicht sehen."], ["nicht_gelesen", "L: nicht gelesen."], ["nicht_gelesen", "L: nicht gelesen."]]); err.mockRestore();
  });
  it("schwer : seulement à l'ouverture de son lieu", async () => {
    const lesen = vi.fn(async () => ({ x: 1 })); moduleEintragen([{ ...M, schwer: true, lesen }]);
    await laufen(app(), { malen() {} }); expect(lesen).not.toHaveBeenCalled(); await ortLaufen(app(), "prof.l", { malen() {} }); await ortLaufen(app(), "prof.l", { malen() {} }); expect(lesen).toHaveBeenCalledTimes(1);
  });
});

describe("le pied", () => {
  it("aucun module inscrit : rien ; il se pose sous le pied du lieu, sans le prendre", async () => {
    expect(pied.passt("prof.x")).toBeNull();
    const haupt = { passt: (id) => (id === "prof.x" ? { p: 1 } : null), an: () => true, laden: async () => function H() { return <i>Haupt</i>; } };
    expect(piedFuer("prof.x", { pieds: [haupt, pied] })).toEqual({ pied: haupt, props: { p: 1 } });
    moduleEintragen([DEF]);
    const f = piedFuer("prof.x", { pieds: [pied, haupt] }), F = await f.pied.laden();
    const h = html(<F {...f.props} {...f.pied.dazu(null)} />); expect(h.startsWith("<i>Haupt</i>")).toBe(true); expect(h.includes("Was Josan hier tut") && h.includes("Testmodul")).toBe(true);
    expect(piedFuer("bed.x", { pieds: [pied, haupt] })).toEqual({ pied, props: { ort: "bed.x" } });
  });
});

describe("la rue", () => {
  const s = (n) => modulSicht(DEF, { stand: "gelesen", befund: { titel: "T", zeilen: Z(n) }, um: "09:00" });
  const zahl = (h, t) => h.split(t).length - 1;
  it("un cas choisi montre SA fiche seule ; trop de cas = un groupe avec son nombre, qu'on ouvre", () => {
    const h = html(<ModulStrasse s={s(JE_PLATZ + 5)} wahl0="z1" />);
    expect(zahl(h, 'role="status"')).toBe(1); expect(h).toContain("Nächster (2 von 13)"); expect(h).toContain("Wartet, weil: Grund 1"); expect(h).not.toContain("Wer 9 ·"); expect(zahl(h, 'aria-label="5 weitere zeigen"')).toBe(2);
    const h2 = html(<ModulStrasse s={s(JE_PLATZ + 5)} seite0={2} />); expect(h2).toContain("Wer 12 · Was"); expect(h2).not.toContain("weitere zeigen"); expect(h2).not.toContain('role="status"');
    expect(zahl(h, 'aria-label="Testmodul öffnen"')).toBe(2);
  });
  it("barrière fermée / ouverte / pas lue ; un dessin, ni liste ni tableau ; police et mesures de l'app", () => {
    const zu = html(<ModulStrasse s={s(1)} />); expect(zu).toContain("Schranke geschlossen"); expect(html(<ModulStrasse s={s(0)} />)).toContain("Schranke offen");
    expect(html(<ModulStrasse s={modulSicht(DEF, { stand: "nicht_gelesen", fehlt: ["Quelle A"] })} />)).toContain("Schranke: nicht alles gelesen");
    expect(html(<ModulStrasse s={modulSicht(DEF, { stand: "kein_recht" })} />)).not.toContain("Testmodul öffnen");
    expect(zu).not.toMatch(/<(table|ul|ol|select)/); moduleEintragen([DEF]);
    const css = /<style>([^]*?)<\/style>/.exec(html(<ModulStrassen ort="prof.x" />))[1]; expect(css.replace(/\b1px/g, "")).not.toMatch(/\dpx/); expect(css).not.toMatch(/font-size:(?!var\(--fs-)/);
  });
  it("sans module : rien", () => { expect(html(<ModulStrassen ort="prof.nichts" />)).toBe(""); });
});
