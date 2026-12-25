// JUMEAU-3 (24.12.2026) — material:papierkorb_1224 : löschen → Papierkorb (am, von, Grund) → wiederherstellen → wie vorher.
// Die echten Türen des Moduls, Magasin im Speicher. Daten erfunden.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo } from "../../notifications/repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { artikelStand } from "../logic.js";
import { materialPapierkorb, MATERIAL_PAPIERKORB_KEY, KORB_SATZ } from "../papierkorb1224.js";
import Papierkorb1224 from "../components/Papierkorb1224.jsx";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../../../lib/vernetzung/gesten.js";
import { registrieren } from "../../../lib/vernetzung/wirkung/res.js";

const B = (id, artikelId, typ, menge, ts = "2026-12-20T09:00:00.000Z") => ({ id, artikelId, artikelName: artikelId, typ, menge, baustelle: "Banc", wer: "P-1", empfaenger: "P-1", ts });
const STAND = () => ({ inventar: [{ id: "a1", name: "Kegel Banc", bestand: 20, verbrauchsart: "verbrauchbar" }, { id: "a2", name: "Leuchte Banc", bestand: 5 }],
  bewegungen: [B("b1", "a1", "ausgabe", 10), B("b2", "a2", "ausgabe", 2)], rueckgaben: [{ id: "r1", artikelId: "a1", menge: 1, status: "pruefung", ts: "2026-12-21T09:00:00.000Z" }],
  verbrauch: [{ id: "v1", artikelId: "a1", name: "Kegel Banc", menge: 6, ts: "2026-12-20T10:00:00.000Z", schicht: { baustelle: "Banc", tag: "2026-12-20" } }],
  vorschlagEntscheidungen: { s1: { status: "abgelehnt" } }, audit: [], geloeschteStammdaten: [] });
const lies = () => sGet(MATERIAL_KEY, null);
const an = (ein) => schalterLeserSetzen(() => (ein ? { [MATERIAL_PAPIERKORB_KEY]: "an" } : {}));
const kern = (s) => { const n = (l) => [...(l || [])].sort((a, b) => String(a.id).localeCompare(String(b.id))); return { i: n(s.inventar).filter((a) => /^a\d/.test(a.id)), b: n(s.bewegungen), r: n(s.rueckgaben), v: n(s.verbrauch), e: s.vorschlagEntscheidungen, t: s.geloeschteStammdaten }; };
beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); an(true); await sSet(MATERIAL_KEY, STAND()); });
afterAll(() => schalterLeserSetzen(null));

describe("der Artikel", () => {
  it("liegt mit seinen Bewegungen und Rückgaben im Papierkorb und kommt so zurück", async () => {
    const vor = kern(await lies()); await materialRepository.inventarLoeschen("a1", "Probe", "P-BANC");
    const s = await lies(); expect(kern(s).b.map((x) => x.id)).toEqual(["b2"]); const [w] = await materialPapierkorb.papierkorb();
    expect(w).toMatchObject({ id: "a1", art: "artikel", geloeschtVon: "P-BANC", geloeschtGrund: "Probe", stammdatum: false }); expect([w.bewegungen.length, w.rueckgaben.length]).toEqual([1, 1]);
    await materialPapierkorb.wiederherstellen({ id: "a1", grund: "doch", akteur: "P-BANC" });
    expect(kern(await lies())).toEqual(vor); expect((await lies()).papierkorb).toEqual([]);
  });
  it("ein Stammdaten-Artikel : der Grabstein geht mit, er steht wieder einmal in der Liste", async () => {
    const id = (await materialRepository.uebersicht()).inventar.find((a) => String(a.id).startsWith("std-")).id; const da = async () => (await materialRepository.uebersicht()).inventar.filter((a) => a.id === id).length;
    await materialRepository.inventarLoeschen(id, "Probe", "P-BANC"); expect(await da()).toBe(0); expect((await lies()).geloeschteStammdaten).toEqual([id]);
    await materialPapierkorb.wiederherstellen({ id, grund: "doch" }); expect(await da()).toBe(1); expect((await lies()).geloeschteStammdaten).toEqual([]);
  });
});

describe("das ganze Journal", () => {
  it("zurückgesetzt und zurückgeholt : derselbe Bestand, derselbe Verbrauch ; was seitdem gebucht wurde, bleibt", async () => {
    const vor = await lies(), stand = (s) => { const a = s.inventar.find((x) => x.id === "a1"), st = artikelStand(a, s.bewegungen, { verbrauch: s.verbrauch }); return [st.bestand, st.draussen]; };
    await materialRepository.bewegungenLeeren("P-BANC", "Probe"); const leer = await lies(); expect(leer.bewegungen).toEqual([]); expect(leer.inventar.find((a) => a.id === "a1").bestand).toBeLessThan(20);
    await sSet(MATERIAL_KEY, { ...leer, bewegungen: [B("neu", "a2", "ausgabe", 1)] }); const [w] = await materialPapierkorb.papierkorb();
    await materialPapierkorb.wiederherstellen({ id: w.id, grund: "doch" }); const s = await lies();
    expect(s.bewegungen.map((b) => b.id)).toEqual(["b1", "b2", "neu"]); expect(stand(s)).toEqual(stand(vor)); expect(kern(s).v).toEqual(kern(vor).v); expect(s.vorschlagEntscheidungen).toEqual(vor.vorschlagEntscheidungen); expect(kern(s).i).toEqual(kern(vor).i);
  });
  it("ein Artikel daraus liegt selbst im Papierkorb : zuerst er, dann das Journal", async () => {
    await materialRepository.bewegungenLeeren("P-BANC", "Probe"); await materialRepository.inventarLoeschen("a1", "Probe", "P-BANC");
    const j = (await materialPapierkorb.papierkorb()).find((x) => x.art === "journal"); await expect(materialPapierkorb.wiederherstellen({ id: j.id, grund: "doch" })).rejects.toThrow("Zuerst den Artikel „Kegel Banc“");
    await materialPapierkorb.wiederherstellen({ id: "a1", grund: "doch" }); await materialPapierkorb.wiederherstellen({ id: j.id, grund: "doch" }); expect(kern(await lies())).toEqual(kern(STAND()));
  });
});

it("ohne Grund, ohne Recht, geschlossener Monat, Schlüssel aus : die Tür sagt es und schreibt nichts", async () => {
  await materialRepository.inventarLoeschen("a1", "Probe", "P-BANC"); const zu = (o = {}) => materialPapierkorb.wiederherstellen({ id: "a1", grund: "doch", ...o });
  await expect(zu({ grund: "" })).rejects.toThrow("Grund ist Pflicht"); await expect(zu({ rolle: "lohn" })).rejects.toThrow("Kein Schreibrecht");
  await sSet(ABSCHLUSS_KEY, { "2026-12": { status: "geschlossen" } }); await expect(zu()).rejects.toThrow("Monat 2026-12 ist geschlossen"); await sSet(ABSCHLUSS_KEY, {});
  an(false); await expect(zu()).rejects.toThrow("nicht eingeschaltet"); expect((await lies()).papierkorb).toHaveLength(1);
  await materialRepository.inventarLoeschen("a2", "Probe", "P-BANC"); expect((await lies()).papierkorb).toHaveLength(1);   // aus : wie gestern, was da liegt bleibt
});

it("der Zwilling : 4 mit Papierkorb, 3 ohne ; Rückgängig bringt nur zurück, was dieser Schritt weggelegt hat", async () => {
  _bancGestenLeeren(); registrieren(); const vor = kern(await lies());
  expect(gesteDeckel(gesteVon("rs.material.ablauf.uebergabe_nachsorge.chefin.bewegungenLeeren"), {})).toBe(1);   // seit 25.12. (ZWILLING-SMART-3) leert nur ein Mensch alle Bewegungen, nie der Zwilling
  { const g = gesteVon("rs.material.ablauf.uebergabe_nachsorge.chefin.bewegungenLeeren"); for (const x of [false, true]) { an(x); expect(gesteDeckel(g, {})).toBe(1); } expect(g.ausfuehren).toBe(null); }   // 25.12. : alle Bewegungen leeren kann nur ein Mensch auf seinem Bildschirm, nie der Zwilling
  for (const [name, c] of [["rs.material.ablauf.katalog.inventarLoeschen", { id: "a1" }]]) {
    const g = gesteVon(name); an(false); expect(gesteDeckel(g, {})).toBe(3); an(true); expect(gesteDeckel(g, {})).toBe(4);
    const e = g.entwurf(c), erg = await g.ausfuehren(e, {}); expect(erg.korbId).toBeTruthy(); expect(kern(await lies()).b.length).toBeLessThan(2);
    await g.rueckgaengig(e, {}, erg); expect(kern(await lies()), name).toEqual(vor); await expect(g.rueckgaengig(e, {}, erg)).rejects.toThrow("nicht im Papierkorb");
  }
});

it("am Schirm : jede Liste zeigt das Ihre ; nur lesen ohne Knopf ; leer oder aus : nichts", () => {
  const w = (o) => ({ geloeschtAm: "2026-12-24T09:00:00.000Z", geloeschtVon: "P-BANC", geloeschtGrund: "doppelt", bewegungen: [1, 2], rueckgaben: [], ...o });
  const mat = { papierkorb: [w({ id: "a1", art: "artikel", eintrag: { name: "Kegel Banc" } }), w({ id: "j1", art: "journal" })] }, zeig = (p) => r(h(Papierkorb1224, { mat, ...p }));
  expect(zeig({ art: "artikel" })).toMatch(/gelöschte Artikel \(1\).*Kegel Banc · 2 Bewegung\(en\).*gelöscht am 24\.12\.2026 von P-BANC · doppelt.*Wiederherstellen/); expect(zeig({ art: "journal" })).toContain("zurückgesetzte Bewegungen (1)");
  expect(zeig({ art: "artikel", nurLesen: true })).not.toContain("Wiederherstellen"); expect(zeig({ art: "artikel", mat: {} })).toBe(""); an(false); expect(zeig({ art: "artikel" })).toBe(""); expect(KORB_SATZ).toContain("Papierkorb");
});
