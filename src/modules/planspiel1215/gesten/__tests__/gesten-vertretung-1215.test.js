// ============================================================
//  Planspiel 1215 · H2 — banc du geste « Vertretung » (vertretung.js). Données inventées.
//  vertretungSetzen (zwillingRegler/laden.js) est remplacée par un espion : la Probe n'écrit rien, « Ja » l'appelle comme
//  VertretungElement.wahl (q6/Einstellen.jsx) : { profil, vertretung }, « keine » → null.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const { SETZEN } = vi.hoisted(() => ({ SETZEN: vi.fn(async () => ({ profil: "x", vertretung: "y" })) }));
vi.mock("../../../zwillingRegler/laden.js", () => ({ vertretungSetzen: SETZEN, refusText: (r) => `refus ${r && r.code}` }));

import * as vertretung from "../vertretung.js";

const RECHTE = { reglerRegeln: true };
const MATRIX = [{ profil: "teamleiter", vertretung: null, abwesend: true }, { profil: "kraftstoff", vertretung: "fuhrpark", abwesend: false }];
beforeEach(() => { SETZEN.mockClear(); });

describe("vertretung · darf", () => {
  it("Leitung mit Recht : ja ; andere Profile oder ohne Recht : nein", () => {
    expect(vertretung.darf("chefin", RECHTE)).toBe(true);
    expect(vertretung.darf("master", RECHTE)).toBe(true);
    expect(vertretung.darf("fuhrpark", RECHTE)).toBe(false);
    expect(vertretung.darf("chefin", { reglerRegeln: false })).toBe(false);
  });
});

describe("vertretung · probe schreibt nichts", () => {
  it("heute abwesend : wer die Aufgaben bekäme", () => {
    const r = vertretung.probe({ profil: "teamleiter", vertretung: "einsatzleiter" }, { matrix: MATRIX });
    expect(r).toMatchObject({ ok: true, geschrieben: false, vorher: null, nachher: "einsatzleiter", vorschlag: "einsatzleiter" });
    expect(r.satz).toBe("Probe · nichts wird gespeichert: Teamleiter · keine → Einsatzleitung · heute ist niemand da: Einsatzleitung bekommt die Aufgaben");
    expect(SETZEN).not.toHaveBeenCalled();
  });
  it("nicht gelesen : gesagt, nie erfunden", () => {
    expect(vertretung.probe({ profil: "qm", vertretung: "keine" }, {}).satz).toMatch(/nicht gelesen → keine/);
  });
  it("sich selbst, Lohnbuchhaltung, unbekannt : abgelehnt", () => {
    expect(vertretung.probe({ profil: "qm", vertretung: "qm" }).ok).toBe(false);
    expect(vertretung.probe({ profil: "chefin", vertretung: "lohn" }).nein).toMatch(/Lohn bleibt außen/);
    expect(vertretung.probe({ profil: "lohn", vertretung: "chefin" }).nein).toMatch(/Lohn bleibt außen/);
    expect(vertretung.probe({ profil: "niemand", vertretung: "qm" }).ok).toBe(false);
    expect(SETZEN).not.toHaveBeenCalled();
  });
});

describe("vertretung · ja ruft vertretungSetzen wie Einstellen.jsx", () => {
  it("ein Profil : ein Argument { profil, vertretung }", async () => {
    await vertretung.ja({ profil: "kraftstoff", vertretung: "verwaltung" }, { profil: "master", rechte: RECHTE });
    expect(SETZEN.mock.calls).toEqual([[{ profil: "kraftstoff", vertretung: "verwaltung" }]]);
  });
  it("« keine » → null", async () => {
    await vertretung.ja({ profil: "kraftstoff", vertretung: "keine" }, { profil: "chefin", rechte: RECHTE });
    expect(SETZEN.mock.calls).toEqual([[{ profil: "kraftstoff", vertretung: null }]]);
  });
  it("ohne Recht : kein Aufruf", async () => {
    expect(await vertretung.ja({ profil: "kraftstoff", vertretung: "keine" }, { profil: "teamleiter", rechte: RECHTE })).toMatchObject({ code: "42501" });
    expect(SETZEN).not.toHaveBeenCalled();
  });
});
