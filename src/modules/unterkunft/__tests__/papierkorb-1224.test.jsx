// JUMEAU-3 (24.12.2026) — unterkunft:papierkorb_1224 : löschen → Papierkorb (am, von, Grund) → wiederherstellen → wie vorher.
// Die echten Türen des Moduls, Magasin im Speicher. Daten erfunden.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo } from "../../notifications/repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { unterkunftRepository, UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_ENTSCHEIDUNG_KEY, UNTERKUNFT_VERTRAG_KEY } from "../repository.js";
import { unterkunftPapierkorb, hausInDenKorb, UK_KORB_SCHALTER, UNTERKUNFT_PAPIERKORB_KEY } from "../papierkorb1224.js";
import { PapierkorbListe } from "../components/Papierkorb1224.jsx";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../../../lib/vernetzung/gesten.js";
import { registrieren } from "../../../lib/vernetzung/wirkung/res.js";

const HAUS = { id: "h1", name: "Haus Banc", adresse: "Musterweg 1", plaetze: 4, belegungen: [{ id: "b1", maId: "p1", name: "P-1", von: "2026-12-01", bis: "2026-12-20" }], zahlungen: [] };
const HAUS2 = { id: "h2", name: "Haus Zwei", adresse: "Musterweg 2", plaetze: 2, belegungen: [], zahlungen: [] };
const Z = (id, unterkunftId) => ({ id, unterkunftId, maId: "p1", baustelle: "Banc", von: "2026-12-01", bis: "2026-12-20" });
const alles = async () => ({ h: [...(await sGet(UNTERKUNFT_KEY, {})).unterkuenfte].sort((a, b) => a.id.localeCompare(b.id)), z: [...(await sGet(UNTERKUNFT_ZUORDNUNG_KEY, {})).zuordnungen].sort((a, b) => a.id.localeCompare(b.id)), v: await sGet(UNTERKUNFT_VERTRAG_KEY, {}) });
const an = (ein) => schalterLeserSetzen(() => (ein ? { [UK_KORB_SCHALTER]: "an" } : {}));
beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); an(true);
  await sSet(UNTERKUNFT_KEY, { unterkuenfte: [HAUS, HAUS2] }); await sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: [Z("z1", "h1"), Z("z2", "h2")] });
  await sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: [{ id: "v1", unterkunftId: "h1", betrag: 500, von: "2026-12-01" }] }); await sSet(UNTERKUNFT_ENTSCHEIDUNG_KEY, { entscheidungen: [{ id: "e1", unterkunftId: "h1", wahl: "haus", von: "2026-12-01" }] }); });
afterAll(() => schalterLeserSetzen(null));

describe("eine Unterkunft", () => {
  it("liegt mit Belegungen und Zuordnungen im Papierkorb und kommt so zurück, die Entscheidung zeigt wieder auf sie", async () => {
    const vor = await alles(); await unterkunftRepository.loeschen("h1", "P-BANC", "Probe");
    expect((await alles()).h.map((x) => x.id)).toEqual(["h2"]); expect((await alles()).z.map((x) => x.id)).toEqual(["z2"]); expect((await sGet(UNTERKUNFT_ENTSCHEIDUNG_KEY, {})).entscheidungen[0].unterkunftEntfernt).toBe(true);
    const [w] = await unterkunftPapierkorb.liste(); expect(w).toMatchObject({ id: "h1", geloeschtVon: "P-BANC", geloeschtGrund: "Probe" }); expect(w.eintrag).toEqual(vor.h[0]); expect(w.zuordnungen).toHaveLength(1);
    expect(await unterkunftPapierkorb.wiederherstellen({ id: "h1", grund: "doch", akteur: "P-BANC" })).toEqual({ id: "h1", doppelt: 0 });
    expect(await alles()).toEqual(vor); expect(await sGet(UNTERKUNFT_PAPIERKORB_KEY, [])).toEqual([]);
    const e = (await sGet(UNTERKUNFT_ENTSCHEIDUNG_KEY, {})).entscheidungen[0]; expect("unterkunftEntfernt" in e || "unterkunftEntferntAm" in e).toBe(false); expect(e.wahl).toBe("haus");
  });
  it("wer inzwischen woanders wohnt : die Unterkunft kommt ganz zurück, und die Tür nennt die Zahl", async () => {
    await unterkunftRepository.loeschen("h1", "P-BANC", "Probe"); await sSet(UNTERKUNFT_KEY, { unterkuenfte: [{ ...HAUS2, belegungen: [{ id: "b9", maId: "p1", name: "P-1", von: "2026-12-10", bis: "" }] }] });
    expect((await unterkunftPapierkorb.wiederherstellen({ id: "h1", grund: "doch" })).doppelt).toBe(1); expect((await alles()).h[0].belegungen).toEqual(HAUS.belegungen);
  });
  it("eine abgebrochene Löschung : die Zeile zeigt sich nicht, und der zweite Versuch verliert keine Zuordnung", async () => {
    await hausInDenKorb(HAUS, [Z("z1", "h1")], "P-BANC", "Probe"); await sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: [Z("z2", "h2")] }); expect(await unterkunftPapierkorb.liste()).toEqual([]);
    await unterkunftRepository.loeschen("h1", "P-BANC", "Probe"); const l = await unterkunftPapierkorb.liste(); expect(l).toHaveLength(1); expect(l[0].zuordnungen.map((z) => z.id)).toEqual(["z1"]);
  });
  it("ohne Grund, ohne Recht, schon neu angelegt, geschlossener Monat, Schlüssel aus : die Tür sagt es und schreibt nichts", async () => {
    await unterkunftRepository.loeschen("h1", "P-BANC", "Probe"); const zu = (o = {}) => unterkunftPapierkorb.wiederherstellen({ id: "h1", grund: "doch", ...o });
    await expect(zu({ grund: "" })).rejects.toThrow("Grund ist Pflicht"); await expect(zu({ rolle: "lohn" })).rejects.toThrow("Kein Schreibrecht");
    await sSet(UNTERKUNFT_KEY, { unterkuenfte: [HAUS2, { ...HAUS, id: "h7" }] }); await expect(zu()).rejects.toThrow("gibt es schon"); await sSet(UNTERKUNFT_KEY, { unterkuenfte: [HAUS2] });
    await sSet(ABSCHLUSS_KEY, { "2026-12": { status: "geschlossen" } }); await expect(zu()).rejects.toThrow("Monat 2026-12 ist geschlossen"); await sSet(ABSCHLUSS_KEY, {});
    an(false); await expect(zu()).rejects.toThrow("nicht eingeschaltet"); expect(await sGet(UNTERKUNFT_PAPIERKORB_KEY, [])).toHaveLength(1);
    await unterkunftRepository.loeschen("h2", "P-BANC", "Probe"); expect(await sGet(UNTERKUNFT_PAPIERKORB_KEY, [])).toHaveLength(1);   // aus : wie gestern
  });
});

it("der Zwilling : 4 mit Papierkorb, 3 ohne ; Rückgängig bringt die Unterkunft zurück", async () => {
  _bancGestenLeeren(); registrieren(); const g = gesteVon("rs.unterkunft.ablauf.haus.unterkunft.loeschen"), e = g.entwurf({ id: "h1" }), vor = await alles();
  an(false); expect(gesteDeckel(g, {})).toBe(3); an(true); expect(gesteDeckel(g, {})).toBe(4);
  const erg = await g.ausfuehren(e, {}); expect(erg.geloeschtAm).toBeTruthy(); await g.rueckgaengig(e, {}, erg); expect(await alles()).toEqual(vor); await expect(g.rueckgaengig(e, {}, erg)).rejects.toThrow("nicht im Papierkorb");
});

it("am Schirm : Name, was mitkommt, am, von, Grund ; nur lesen ohne Knopf ; leer : nichts", () => {
  const liste = [{ id: "h1", eintrag: HAUS, zuordnungen: [1], geloeschtAm: "2026-12-24T09:00:00.000Z", geloeschtVon: "P-BANC", geloeschtGrund: "doppelt" }], x = r(h(PapierkorbListe, { liste, darf: true }));
  expect(x).toMatch(/gelöschte Unterkünfte \(1\).*Haus Banc · Musterweg 1 · 1 Belegung\(en\) · 1 Zuordnung\(en\).*gelöscht am 24\.12\.2026 von P-BANC · doppelt.*Wiederherstellen/);
  expect(r(h(PapierkorbListe, { liste }))).not.toContain("Wiederherstellen"); expect(r(h(PapierkorbListe, {}))).toBe("");
});
