// ============================================================
//  VERNETZUNG V5 (17.12.2026) — les exécuteurs communs côté client (clé vernetzung:ausfuehrer_1217), avec un GESTE TÉMOIN
//  (écriture métier simulée : un compteur) et un serveur simulé de même forme que la migration 20261217120400 :
//   ① clé AUS : rien lu, rien appelé, aucune écriture — l'appelant fait comme hier
//   ② niveau 0 rien · 1 signal seul · 2 brouillon sans écriture métier · 3 écriture après le Ja et aucune avant ·
//      4 écriture après le délai sauf Einspruch, Rückgängig la défait
//   ③ plafonds du geste : sans ausfuehren ≤ 2, sans rueckgaengig ≤ 3 (dits en allemand) ; brouillon aplati (pas d'objet)
//   ④ la carte « Aufträge des Zwillings » : exécute les ordres échus à l'ouverture, Ja / Einspruch / Rückgängig ; heure de Berlin
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER, ausfuehrerAn } from "../leser.js";
import { gesteRegistrieren, gesteVon, gesteDeckel, gesteGrenzeText, GESTE_TEXT, _bancGestenLeeren } from "../gesten.js";
import { stufeHandeln, jaSagen, neinSagen, rueckgaengigMachen, faelligeAusfuehren, auftragAusfuehren } from "../ausfuehren.js";
import ZwillingAuftraege from "../../../modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx";
import { uhrzeitBerlin } from "../../../modules/zwillingRegler/vernetzung/auftragText.js";

const karte = (keys) => (k) => keys.includes(k);
const AN = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER];

/** Le serveur simulé : mêmes états et mêmes passages que la migration. */
function server() {
  const db = new Map(); let n = 0; const aufrufe = [];
  const zeile = (a) => ({ ...a });
  const schritt = (id, von, nach, extra = {}) => { const a = db.get(id); if (!a) return { fehler: true, code: "22023" }; if (!von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status: nach }, extra); return zeile(a); };
  return {
    db, aufrufe,
    anlegen: vi.fn(async (a) => { aufrufe.push(["anlegen", a]); const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...zeile(da), neu: false };
      n += 1; const z = { id: `auftrag-${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, schritt: a.p_schritt, entwurf: a.p_entwurf, stufe: a.p_stufe,
        status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe], einspruch_bis: a.p_stufe === 4 ? "2026-12-17T13:30:00Z" : null, ergebnis: null };
      db.set(z.id, z); return { ...zeile(z), neu: true }; }),
    lesen: vi.fn(async (a = {}) => [...db.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map(zeile)),
    ja: vi.fn(async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig")),
    nein: vi.fn(async ({ p_id }) => { const s = db.get(p_id)?.status; return schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], s === "einspruch_frist" ? "einspruch" : s === "vorschlag" ? "verworfen" : "abgelehnt"); }),
    erledigt: vi.fn(async ({ p_id, p_ok, p_ergebnis }) => schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis })),
    rueckgaengig: vi.fn(async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig")),
    tick: () => { let k = 0; for (const a of db.values()) if (a.status === "einspruch_frist") { a.status = "faellig"; k += 1; } return k; },
  };
}
let geschrieben; let S;
const zeuge = () => gesteRegistrieren({ id: "zeuge.erinnern", ablauf: "D9.zeuge", text: "Erinnerung an den Träger senden",
  entwurf: (ctx) => ({ tage: ctx.tage ?? 3, wer: { name: "nie" }, liste: [1, 2] }),
  ausfuehren: async (e) => { geschrieben.push(e.tage); return { gesendet: 1, objekt: { x: 1 } }; },
  rueckgaengig: async (e, ctx, erg) => { geschrieben.pop(); expect(erg).toEqual({ gesendet: 1 }); } });
const mitStufe = (n) => ({ ablauf: { "D9.zeuge": n } });
beforeEach(() => { geschrieben = []; S = server(); _bancGestenLeeren(); zeuge(); });
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });

describe("VERNETZUNG V5 · ① clé AUS", () => {
  for (const [nom, keys] of [["carte vide", []], ["maîtresse seule", [VERNETZUNG_SCHALTER]], ["clé du lot seule", [AUSFUEHRER_SCHALTER]]]) {
    it(`${nom} : rien lu, rien appelé, aucune écriture, à tout niveau`, async () => {
      vernetzungLeserKarteSetzen(karte(keys));
      expect(ausfuehrerAn()).toBe(false);
      for (const n of [0, 1, 2, 3, 4, 5]) expect(await stufeHandeln({ geste: "zeuge.erinnern", schluessel: `k${n}` }, mitStufe(n), S)).toEqual({ lief: false, grund: "aus" });
      expect(await faelligeAusfuehren({}, S)).toEqual({ gelesen: 0, ausgefuehrt: 0, fehler: 0 });
      expect(await jaSagen({ id: "x" }, {}, S)).toEqual({ lief: false, grund: "aus" });
      expect(S.aufrufe.length + S.lesen.mock.calls.length + S.ja.mock.calls.length).toBe(0);
      expect(geschrieben).toEqual([]);
    });
  }
});

describe("VERNETZUNG V5 · ② les niveaux 0 à 4 sur le geste témoin", () => {
  beforeEach(() => vernetzungLeserKarteSetzen(karte(AN)));
  it("0 rien · 1 signal seul : aucun ordre, aucune écriture", async () => {
    expect(await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f1" }, mitStufe(0), S)).toMatchObject({ lief: true, stufe: 0, effekt: "nichts" });
    expect(await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f1" }, mitStufe(1), S)).toMatchObject({ lief: true, stufe: 1, effekt: "signal" });
    expect(S.anlegen).not.toHaveBeenCalled(); expect(geschrieben).toEqual([]);
  });
  it("2 brouillon : un ordre « vorschlag », brouillon aplati, aucune écriture métier ; même fait → même ordre", async () => {
    const r = await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f2", ctx: { tage: 5 } }, mitStufe(2), S);
    expect(r).toMatchObject({ lief: true, stufe: 2, effekt: "vorschlag" });
    expect(S.anlegen).toHaveBeenCalledWith({ p_geste: "zeuge.erinnern", p_ablauf: "D9.zeuge", p_schritt: null, p_entwurf: { tage: 5 }, p_stufe: 2, p_schluessel: "f2", p_einspruch_stunden: 24 });
    await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f2" }, mitStufe(2), S);
    expect(S.db.size).toBe(1);
    expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 0 });
    expect(await neinSagen(r.auftrag, "", S)).toMatchObject({ lief: true, status: "verworfen" });
    expect(geschrieben).toEqual([]);
  });
  it("3 : aucune écriture avant le Ja ; le Ja écrit une fois ; Nein n'écrit rien", async () => {
    const r = await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f3" }, mitStufe(3), S);
    expect(r).toMatchObject({ effekt: "wartet_ja" });
    expect(await faelligeAusfuehren({}, S)).toMatchObject({ gelesen: 0 });
    expect(await auftragAusfuehren(r.auftrag, {}, S)).toMatchObject({ lief: false, grund: "nicht_faellig" });
    expect(geschrieben).toEqual([]);
    expect(await jaSagen(r.auftrag, {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(geschrieben).toEqual([3]);
    expect(await jaSagen(r.auftrag, {}, S)).toMatchObject({ lief: false });   // un second Ja ne réécrit pas
    expect(geschrieben).toEqual([3]);
    const r2 = await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f3b" }, mitStufe(3), S);
    expect(await neinSagen(r2.auftrag, "", S)).toMatchObject({ status: "abgelehnt" });
    expect(geschrieben).toEqual([3]);
  });
  it("4 : écriture après le délai seulement ; Einspruch l'empêche ; Rückgängig la défait", async () => {
    const r = await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f4" }, mitStufe(4), S);
    expect(r).toMatchObject({ effekt: "einspruch_frist" });
    expect(await faelligeAusfuehren({}, S)).toMatchObject({ gelesen: 0 }); expect(geschrieben).toEqual([]);
    S.tick();
    expect(await faelligeAusfuehren({}, S)).toEqual({ gelesen: 1, ausgefuehrt: 1, fehler: 0 });
    expect(geschrieben).toEqual([3]);
    const a = S.db.get(r.auftrag.id);
    expect(a.ergebnis).toEqual({ gesendet: 1 });   // objets écartés
    expect(await rueckgaengigMachen(a, {}, S)).toMatchObject({ lief: true, status: "rueckgaengig" });
    expect(geschrieben).toEqual([]);
    const e = await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "f4b" }, mitStufe(5), S);   // 5 → plafonné à 4 (V12)
    expect(e.stufe).toBe(4);
    expect(await neinSagen(e.auftrag, "", S)).toMatchObject({ status: "einspruch" });
    S.tick(); await faelligeAusfuehren({}, S);
    expect(geschrieben).toEqual([]);
  });
  it("erreurs : geste inconnu, sans clé d'ordre, brouillon en panne, ausfuehren en panne → « fehler », refus serveur", async () => {
    expect(await stufeHandeln({ geste: "gibt.es.nicht", schluessel: "x" }, mitStufe(4), S)).toEqual({ lief: false, grund: "ohne_geste" });
    expect(await stufeHandeln({ geste: "zeuge.erinnern" }, mitStufe(4), S)).toMatchObject({ lief: false, grund: "ohne_schluessel" });
    gesteRegistrieren({ id: "kaputt", ablauf: "D9.zeuge", text: "Kaputt", entwurf: () => { throw new Error("x"); }, ausfuehren: async () => { throw new Error("y"); }, rueckgaengig: async () => {} });
    expect(await stufeHandeln({ geste: "kaputt", schluessel: "k" }, mitStufe(4), S)).toMatchObject({ lief: false, grund: "entwurf" });
    S.db.set("z", { id: "z", geste: "kaputt", status: "faellig", entwurf: {} });
    expect(await faelligeAusfuehren({}, S)).toMatchObject({ fehler: 1 });
    expect(S.db.get("z").status).toBe("fehler");
    const refus = { ...S, anlegen: async () => ({ fehler: true, code: "22023" }) };
    expect(await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "r" }, mitStufe(4), refus)).toMatchObject({ lief: false, grund: "server", code: "22023" });
  });
});

describe("VERNETZUNG V5 · ③ plafonds du geste", () => {
  it("sans ausfuehren ≤ 2, sans rueckgaengig ≤ 3, inconnu 1 ; phrases allemandes", async () => {
    vernetzungLeserKarteSetzen(karte(AN));
    const nur = gesteRegistrieren({ id: "nur.vorschlag", ablauf: "D9.zeuge", text: "Nur Vorschlag", entwurf: () => ({}) });
    const ohne = gesteRegistrieren({ id: "ohne.rueckweg", ablauf: "D9.zeuge", text: "Ohne Rückweg", entwurf: () => ({}), ausfuehren: async () => ({}) });
    expect([gesteDeckel(nur), gesteDeckel(ohne), gesteDeckel(gesteVon("zeuge.erinnern")), gesteDeckel(null)]).toEqual([2, 3, 4, 1]);
    expect(gesteGrenzeText(nur)).toBe(GESTE_TEXT.ohneAusfuehrer); expect(GESTE_TEXT.ohneAusfuehrer).toBe("Kein Ausführer: höchstens Stufe 2 (Vorschlag)");
    expect(gesteGrenzeText(ohne)).toBe("Kein Rückgängig: höchstens Stufe 3 (nach Ja)");
    expect((await stufeHandeln({ geste: "nur.vorschlag", schluessel: "a" }, mitStufe(4), S)).stufe).toBe(2);
    expect((await stufeHandeln({ geste: "ohne.rueckweg", schluessel: "b" }, mitStufe(4), S)).stufe).toBe(3);
    expect(gesteRegistrieren({ id: "x", text: "", entwurf: () => ({}) })).toBe(null);
    expect(gesteRegistrieren({ id: "x", text: "X", entwurf: () => ({}), ausfuehren: "nein" })).toBe(null);
  });
});

describe("VERNETZUNG V5 · ④ la carte « Aufträge des Zwillings »", () => {
  it("ouverture : les ordres échus s'exécutent ; Ja, Einspruch, Rückgängig ; heure de Berlin", async () => {
    vernetzungLeserKarteSetzen(karte(AN));
    await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "c3" }, mitStufe(3), S);
    await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "c4" }, mitStufe(4), S);
    await stufeHandeln({ geste: "zeuge.erinnern", schluessel: "c4b" }, mitStufe(4), S);
    S.db.get("auftrag-3").status = "faellig";
    const el = createElement(ZwillingAuftraege, { porten: S });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(geschrieben).toEqual([3]);   // l'ordre échu, exécuté à l'ouverture
    const t = r.allesText();
    expect(t).toContain("Aufträge des Zwillings"); expect(t).toContain("Wartet auf dein Ja (Stufe 3)"); expect(t).toContain("Einspruch bis 17.12. 14:30");
    const knopf = (x) => r.finde((k) => k.tag === "button" && r.text(k) === x);
    await knopf("Ja, ausführen")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(geschrieben).toEqual([3, 3]);
    await knopf("Einspruch")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(S.db.get("auftrag-2").status).toBe("einspruch");
    expect(knopf("Rückgängig").length).toBe(2);
    await knopf("Rückgängig")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(geschrieben).toEqual([3]);
    expect(r.allesText()).toContain("Rückgängig gemacht.");
  });
  it("uhrzeitBerlin ne dépend pas du fuseau ; règles de l'app", () => {
    expect(uhrzeitBerlin("2026-07-01T10:05:00Z")).toBe("01.07. 12:05");
    expect(uhrzeitBerlin("2026-12-17T23:30:00Z")).toBe("18.12. 00:30");
    expect(uhrzeitBerlin("kaputt")).toBe("");
    for (const f of ["src/modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx", "src/modules/zwillingRegler/vernetzung/auftragText.js"]) {
      const src = fs.readFileSync(f, "utf8").replace(/\/\/.*$/gm, "");
      expect(/<select\b/.test(src)).toBe(false); expect(/\b(?!1px)\d+px\b/.test(src)).toBe(false);
    }
  });
});
