// ============================================================
//  K4 · Meldung 11 (Koordinator #43, 30.10.2026) — « Der Ausgabe-QR-Code
//  für Material gilt je Baustelle, nicht je Material. »
//   ① Logik : Jeton, Link, Auflösung, « ersetzt », Zeilen der Liste ;
//   ② Porte baustellenQrErzeugen : Recht, neu erzeugen macht den alten
//     ungültig, ein zweiter Klick zieht keinen zweiten, Verlauf + audit ;
//   ③ Ausgabe : Scan → Liste → je Zeile eine Ausgabe auf DIESE Baustelle,
//     über bewegungBuchen ; bestehende Ausgaben bleiben unverändert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import * as L from "../baustellenQrLogik.js";
import * as R from "../baustellenQr.js";

const BS = "VT2609-B03 Karlsruhe";
const art = (id, name, bestand) => ({ id, name, kategorie: "absperrung", einheit: "Stück", bestand });
const KEGEL = art("u-kegel1", "Leitkegel", 20);
const BAKE = art("u-bake01", "Bake", 10);
const ALTE_AUSGABE = { id: "alt-1", artikelId: "u-kegel1", typ: "ausgabe", baustelle: "VT2609-B01 Frankfurt", menge: 2,
  wer: "Tim Reuter", empfaenger: "Jonas Weber", ts: "2026-10-01T08:00:00.000Z" };

describe("Meldung 11 ① · Logik", () => {
  it("ein Jeton je Baustelle ; neu erzeugen macht den alten ungültig", () => {
    expect(typeof L.bsQrNeu).toBe("function");
    const a = L.bsQrNeu({}, BS, { wer: "Tim Reuter" });
    const qr1 = { [a.key]: a.eintrag };
    const link1 = L.bsQrLink(a.eintrag.token, "https://josan-cockpit.de");
    expect(link1).toBe(`https://josan-cockpit.de/?mat=bs.${a.eintrag.token}`);
    expect(L.bsQrTokenAusText(link1)).toBe(a.eintrag.token);
    expect(L.bsQrAufloesen(L.bsQrTokenAusText(link1), qr1).baustelle).toBe(BS);
    const b = L.bsQrNeu(qr1, BS);
    const qr2 = { [b.key]: b.eintrag };
    expect(b.eintrag.token).not.toBe(a.eintrag.token);
    expect(b.eintrag.alt).toEqual([a.eintrag.token]);
    expect(L.bsQrAufloesen(a.eintrag.token, qr2)).toEqual({ ersetzt: BS });
    expect(L.bsQrAufloesen(b.eintrag.token, qr2).baustelle).toBe(BS);
    expect(L.bsQrAufloesen("zzzzzzzzzz", qr2)).toEqual({ unbekannt: true });
  });

  it("ein Artikel-QR ist kein Baustellen-QR ; der Zug ist begrenzt", () => {
    expect(L.bsQrTokenAusText("https://josan-cockpit.de/?mat=std-gmsr&unit=4")).toBe("");
    expect(L.bsQrTokenAusText("M-MAGNET")).toBe("");
    expect(L.bsQrTokenAusText("bs.abcdefghjk")).toBe("abcdefghjk");
    expect(L.bsQrTokenNeu(new Set(["aaaaaaaaaa"]), () => 0, 30)).toBe("");
  });

  it("die Liste : nur Mengen > 0, ein Artikel einmal, ein Refus nennt sein Motiv", () => {
    expect(L.bsAusgabeZeilen([{ artikelId: "u-kegel1", menge: "3" }, { artikelId: "u-bake01", menge: "0" },
      { artikelId: "u-kegel1", menge: "2" }], [KEGEL, BAKE])).toEqual({ zeilen: [{ artikelId: "u-kegel1", menge: 5 }], fehler: null });
    expect(L.bsAusgabeZeilen([], [KEGEL]).fehler).toMatch(/Keine Menge/);
    expect(L.bsAusgabeZeilen([{ artikelId: "x", menge: 1 }], [KEGEL]).fehler).toMatch(/nicht gefunden/);
  });
});

describe("Meldung 11 ② · Porte baustellenQrErzeugen", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

  it("erzeugen, neu erzeugen (alt ungültig), kein Doppel-Jeton, Verlauf im audit", async () => {
    await sSet("state:material", { inventar: [KEGEL], bewegungen: [ALTE_AUSGABE] });
    const e1 = await R.baustellenQrRepository.baustellenQrErzeugen({ baustelle: BS, erwartet: "", wer: "Tim Reuter", rolle: "material" });
    expect(e1.token).toMatch(/^[a-z0-9]{10}$/);
    // zweiter Klick mit demselben Ausgangsstand : kein zweiter Jeton
    const e1b = await R.baustellenQrRepository.baustellenQrErzeugen({ baustelle: BS, erwartet: "", wer: "Tim Reuter", rolle: "material" });
    expect(e1b.token).toBe(e1.token);
    const e2 = await R.baustellenQrRepository.baustellenQrErzeugen({ baustelle: BS, erwartet: e1.token, wer: "Tim Reuter", rolle: "material" });
    expect(e2.token).not.toBe(e1.token);
    const S = await sGet("state:material", null);
    expect(L.bsQrAufloesen(e1.token, S.baustellenQr)).toEqual({ ersetzt: BS });
    expect(L.bsQrAufloesen(e2.token, S.baustellenQr).baustelle).toBe(BS);
    expect(S.audit.map((a) => a.aktion)).toEqual(["material_baustellen_qr_erzeugt", "material_baustellen_qr_ersetzt"]);
    expect(S.bewegungen, "bestehende Ausgaben unverändert").toEqual([ALTE_AUSGABE]);
    expect(S.inventar).toEqual([KEGEL]);
  });

  it("Rückweg : sperren macht den Jeton ungültig, ein neuer Zug gibt einen NEUEN", async () => {
    await sSet("state:material", { inventar: [KEGEL] });
    const e1 = await R.baustellenQrRepository.baustellenQrErzeugen({ baustelle: BS, erwartet: "", rolle: "material" });
    const weg = await R.baustellenQrRepository.baustellenQrEntziehen({ baustelle: BS, erwartet: e1.token, rolle: "material" });
    expect(weg.token).toBe("");
    let S = await sGet("state:material", null);
    expect(L.bsQrAufloesen(e1.token, S.baustellenQr)).toEqual({ ersetzt: BS });
    const nochmal = await R.baustellenQrRepository.baustellenQrEntziehen({ baustelle: BS, erwartet: e1.token, rolle: "material" });
    expect(nochmal.token, "zweites Sperren schreibt nichts").toBe("");
    const e2 = await R.baustellenQrRepository.baustellenQrErzeugen({ baustelle: BS, erwartet: "", rolle: "material" });
    expect(e2.token).not.toBe(e1.token);
    S = await sGet("state:material", null);
    expect(S.audit.map((a) => a.aktion)).toEqual(["material_baustellen_qr_erzeugt", "material_baustellen_qr_entzogen", "material_baustellen_qr_erzeugt"]);
  });

  it("ohne Schreibrecht : verweigert, nichts geschrieben", async () => {
    await sSet("state:material", { inventar: [KEGEL] });
    await expect(R.baustellenQrRepository.baustellenQrErzeugen({ baustelle: BS, erwartet: "", rolle: "mitarbeiter" }))
      .rejects.toThrow(R.BS_QR_OHNE_RECHT);
    expect((await sGet("state:material", null)).baustellenQr).toBeUndefined();
  });

  it("eine Baustelle, die es nicht mehr gibt : verweigert", async () => {
    await expect(R.baustellenQrRepository.baustellenQrErzeugen({ baustelle: "Phantom", erwartet: "", rolle: "material",
      gueltigeBaustellen: [BS] })).rejects.toThrow(/existiert nicht mehr/);
  });
});

describe("Meldung 11 ③ · Ausgabe über den Baustellen-QR", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

  it("Liste → eine Ausgabe je Zeile auf diese Baustelle ; die alte Ausgabe bleibt, wie sie war", async () => {
    await sSet("state:material", { inventar: [KEGEL, BAKE], bewegungen: [ALTE_AUSGABE] });
    const gebucht = await R.baustellenAusgabeBuchen({ inventar: [KEGEL, BAKE], baustelle: BS,
      zeilen: [{ artikelId: "u-kegel1", menge: "4" }, { artikelId: "u-bake01", menge: 2 }, { artikelId: "u-bake01", menge: "" }],
      wer: "Jonas Weber", empfaenger: "Jonas Weber", empfaengerId: "m01", gueltigeBaustellen: [BS] });
    expect(gebucht).toHaveLength(2);
    const S = await sGet("state:material", null);
    expect(S.bewegungen[0]).toEqual(ALTE_AUSGABE);
    const neu = S.bewegungen.slice(1);
    expect(neu.map((b) => [b.artikelId, b.typ, b.baustelle, b.menge, b.empfaenger]))
      .toEqual([["u-kegel1", "ausgabe", BS, 4, "Jonas Weber"], ["u-bake01", "ausgabe", BS, 2, "Jonas Weber"]]);
  });

  it("die Tür bleibt die Tür : mehr als im Lager wird verweigert und genannt", async () => {
    await sSet("state:material", { inventar: [KEGEL, BAKE], bewegungen: [] });
    await expect(R.baustellenAusgabeBuchen({ inventar: [KEGEL, BAKE], baustelle: BS,
      zeilen: [{ artikelId: "u-bake01", menge: 99 }], wer: "Jonas Weber", empfaenger: "Jonas Weber" }))
      .rejects.toThrow(/Bake: Diese Menge ist nicht im Lager verfügbar/);
    expect((await sGet("state:material", null)).bewegungen).toEqual([]);
  });

  it("ohne Menge : nichts gebucht, Motiv genannt", async () => {
    await sSet("state:material", { inventar: [KEGEL], bewegungen: [] });
    await expect(R.baustellenAusgabeBuchen({ inventar: [KEGEL], baustelle: BS, zeilen: [], wer: "J", empfaenger: "J" }))
      .rejects.toThrow(/Keine Menge/);
  });
});
