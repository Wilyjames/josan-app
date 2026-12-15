// ============================================================
//  Planspiel 1215 · H2 — banc du geste « Wie selbstständig » (selbst.js). Données inventées.
//  LE DROIT SERVEUR GAGNE : zwilling_selbststaendigkeit_setzen n'accepte que la Geschäftsführung (chefin). L'Administrator
//  voit, mais darf = false, même si on lui prêtait le droit.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const { P, S5 } = vi.hoisted(() => ({ P: { lesen: vi.fn(), setzen: vi.fn(async () => ({ bereich: "global", stufe: 3 })) }, S5: { an: false } }));
vi.mock("../../../zwillingRegler/selbst/selbst.js", async (orig) => ({ ...(await orig()), selbstPorten: vi.fn(() => P) }));
vi.mock("../../../zwillingRegler/stufe5/stand.js", () => ({ stufe5An: () => S5.an }));

import { selbstPorten } from "../../../zwillingRegler/selbst/selbst.js";
import * as selbst from "../selbst.js";

const LESEN = { global: 4, darf: true, vorschau: [{ stufe: 3, allein: 120, nach_ja: 40, bleiben: 10, warum: { lohn: 10 } }, { stufe: 4, allein: 160, bleiben: 10, warum: { lohn: 10 } }], bereiche: [{ bereich: "projekte", stufe: 2 }] };
beforeEach(() => { P.setzen.mockClear(); P.lesen.mockClear(); selbstPorten.mockClear(); S5.an = false; });

describe("selbst · darf (der Server gewinnt : nur die Geschäftsführung)", () => {
  it("Geschäftsführung mit darf des Servers : ja", () => expect(selbst.darf("chefin", { selbstDarf: true })).toBe(true));
  it("Administrator : nein, auch wenn man ihm das Recht leiht", () => expect(selbst.darf("master", { selbstDarf: true })).toBe(false));
  it("Geschäftsführung ohne darf des Servers : nein", () => {
    expect(selbst.darf("chefin", { selbstDarf: false })).toBe(false);
    expect(selbst.darf("chefin", {})).toBe(false);
  });
  it("andere Profile : nein", () => { for (const p of ["teamleiter", "lohn", "einsatzleiter", "qm"]) expect(selbst.darf(p, { selbstDarf: true })).toBe(false); });
  it("ja als Administrator : kein Aufruf", async () => {
    const r = await selbst.ja({ stufe: 3 }, { profil: "master", rechte: { selbstDarf: true }, lesen: LESEN });
    expect(r).toMatchObject({ fehler: true, code: "42501", lokal: true, text: "Nur die Geschäftsführung stellt das ein." });
    expect(P.setzen).not.toHaveBeenCalled();
    expect(selbstPorten).not.toHaveBeenCalled();
  });
});

describe("selbst · probe schreibt nichts", () => {
  it("global Stufe 3 : die gelesene Vorschau, keine Porte", () => {
    const r = selbst.probe({ stufe: 3 }, { lesen: LESEN });
    expect(r).toMatchObject({ ok: true, geschrieben: false, vorher: 4, nachher: 3 });
    expect(r.satz).toMatch(/^Probe · nichts wird gespeichert: überall → Stufe 3 · Ich mache es nach deinem Ja · 120 Aktionen laufen von allein/);
    expect(selbstPorten).not.toHaveBeenCalled();
    expect(P.setzen).not.toHaveBeenCalled();
    expect(P.lesen).not.toHaveBeenCalled();
  });
  it("ein Bereich : vorher aus der Lesung ; null = « Wie überall »", () => {
    expect(selbst.probe({ stufe: 3, bereich: "projekte" }, { lesen: LESEN })).toMatchObject({ ok: true, vorher: 2, nachher: 3 });
    expect(selbst.probe({ stufe: null, bereich: "projekte" }, { lesen: LESEN }).satz).toMatch(/Wie überall/);
  });
  it("Lohn, Stufe 5 ohne Schalter, gleiche Stufe : abgelehnt", () => {
    expect(selbst.probe({ stufe: 3, bereich: "lohn" }, { lesen: LESEN }).nein).toMatch(/Lohn/);
    expect(selbst.probe({ stufe: 5 }, { lesen: LESEN }).nein).toBe("Stufe 5 ist noch nicht freigegeben.");
    expect(selbst.probe({ stufe: 4 }, { lesen: LESEN }).nein).toBe("Diese Stufe gilt schon.");
    expect(P.setzen).not.toHaveBeenCalled();
  });
});

describe("selbst · ja ruft selbstPorten().setzen wie SelbstWahl.jsx", () => {
  it("global : setzen({ stufe })", async () => {
    await selbst.ja({ stufe: 3 }, { profil: "chefin", rechte: { selbstDarf: true }, lesen: LESEN });
    expect(selbstPorten).toHaveBeenCalledTimes(1);
    expect(P.setzen).toHaveBeenCalledTimes(1);
    expect(P.setzen.mock.calls[0]).toEqual([{ stufe: 3 }]);
  });
  it("Bereich : setzen({ stufe, bereich }) ; « Wie überall » = stufe null", async () => {
    await selbst.ja({ stufe: 3, bereich: "planung" }, { profil: "chefin", rechte: { selbstDarf: true } });
    await selbst.ja({ stufe: null, bereich: "planung" }, { profil: "chefin", rechte: { selbstDarf: true } });
    expect(P.setzen.mock.calls).toEqual([[{ stufe: 3, bereich: "planung" }], [{ stufe: null, bereich: "planung" }]]);
  });
  it("Lohn : kein Aufruf", async () => {
    expect(await selbst.ja({ stufe: 2, bereich: "lohn" }, { profil: "chefin", rechte: { selbstDarf: true } })).toMatchObject({ code: "22023" });
    expect(P.setzen).not.toHaveBeenCalled();
  });
});
