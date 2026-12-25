// ============================================================
//  Planspiel 1215 · H2 — banc du geste « Fristen » (fristen.js). Données inventées.
//  reglerPorten (etape7/stand.js) est remplacée par un espion : la Probe n'écrit rien, « Ja » appelle fristSetzen avec
//  les arguments de FristenTab.setzen (ReglerVoll.jsx), motif « Regler · Fristen » compris.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const { P } = vi.hoisted(() => ({ P: { fristSetzen: vi.fn(async () => ({ ok: true })), lesen: vi.fn() } }));
vi.mock("../../../zwillingRegler/etape7/stand.js", () => ({ reglerPorten: vi.fn(() => P), refusText: (r) => `refus ${r && r.code}` }));

import { reglerPorten } from "../../../zwillingRegler/etape7/stand.js";
import * as fristen from "../fristen.js";

const RECHTE = { reglerRegeln: true };
const LISTE = [
  { art: "schritt", element: "m1#2", portee: "firma", portee_ref: "", wert: 3, einheit: "werktage", aktiv: true },
  { art: "schritt", element: "m1#2", portee: "profil", portee_ref: "verwaltung", wert: 2, einheit: "werktage", aktiv: true },
];
beforeEach(() => { P.fristSetzen.mockClear(); reglerPorten.mockClear(); });

describe("fristen · darf", () => {
  it("Leitung mit Recht : ja ; sonst nur lesen", () => {
    expect(fristen.darf("chefin", RECHTE)).toBe(true);
    expect(fristen.darf("master", RECHTE)).toBe(true);
    expect(fristen.darf("teamleiter", RECHTE)).toBe(false);
    expect(fristen.darf("verwaltung", RECHTE)).toBe(false);
    expect(fristen.darf("master", { reglerRegeln: false })).toBe(false);
  });
});

describe("fristen · probe schreibt nichts", () => {
  it("Firma : 3 Werktage → 5 Werktage", () => {
    const r = fristen.probe({ art: "schritt", element: "m1#2", portee: "firma", wert: 5, einheit: "werktage" }, { fristen: LISTE });
    expect(r).toMatchObject({ ok: true, geschrieben: false });
    expect(r.vorher.wert).toBe(3);
    expect(r.nachher.wert).toBe(5);
    expect(r.satz).toBe("Probe · nichts wird gespeichert: 3 Werktage → 5 Werktage");
    expect(reglerPorten).not.toHaveBeenCalled();
    expect(P.fristSetzen).not.toHaveBeenCalled();
  });
  it("die genaueste gewinnt : Profil vor Firma ; entfernen → wieder die Firma", () => {
    expect(fristen.probe({ art: "schritt", element: "m1#2", portee: "profil", ref: "verwaltung", wert: 4 }, { fristen: LISTE }).nachher.wert).toBe(4);
    const weg = fristen.probe({ art: "schritt", element: "m1#2", portee: "profil", ref: "verwaltung", wert: null }, { fristen: LISTE });
    expect(weg.vorher.wert).toBe(2);
    expect(weg.nachher.wert).toBe(3);
  });
  it("ungültig : abgelehnt (Element, Reichweite, Wert, Lohn)", () => {
    expect(fristen.probe({ art: "schritt", element: "", wert: 3 }).nein).toBe("Zuerst ein Element wählen oder eingeben.");
    expect(fristen.probe({ art: "schritt", element: "x", portee: "projekt", ref: "", wert: 3 }).nein).toBe("Zuerst Profil oder Projekt wählen.");
    expect(fristen.probe({ art: "schritt", element: "x", wert: 0 }).nein).toBe("Bitte einen Wert über 0 eingeben.");
    expect(fristen.probe({ art: "schritt", element: "x", wert: 4000 }).ok).toBe(false);
    expect(fristen.probe({ art: "schritt", element: "lohn_monat", wert: 3 }).ok).toBe(true);   // Chef, 25.12. : la paie se règle aussi
    expect(P.fristSetzen).not.toHaveBeenCalled();
  });
});

describe("fristen · ja ruft reglerPorten().fristSetzen wie FristenTab", () => {
  it("speichern : dieselben Argumente, Grund « Regler · Fristen »", async () => {
    await fristen.ja({ art: "schritt", element: " m1#2 ", portee: "firma", ref: "egal", wert: 5, einheit: "werktage" }, { profil: "chefin", rechte: RECHTE });
    expect(reglerPorten).toHaveBeenCalledTimes(1);
    expect(P.fristSetzen.mock.calls).toEqual([[{ art: "schritt", element: "m1#2", portee: "firma", ref: "", wert: 5, einheit: "werktage", grund: "Regler · Fristen" }]]);
  });
  it("entfernen : wert null ; Profil-Reichweite mit ref", async () => {
    await fristen.ja({ art: "vorwarnung", element: "nachweis", portee: "profil", ref: " qm ", wert: null, einheit: "tage" }, { profil: "master", rechte: RECHTE });
    expect(P.fristSetzen).toHaveBeenCalledWith({ art: "vorwarnung", element: "nachweis", portee: "profil", ref: "qm", wert: null, einheit: "tage", grund: "Regler · Fristen" });
  });
  it("ohne Recht : kein Aufruf", async () => {
    expect(await fristen.ja({ art: "schritt", element: "m1#2", wert: 5 }, { profil: "einsatzleiter", rechte: RECHTE })).toMatchObject({ code: "42501", lokal: true });
    expect(P.fristSetzen).not.toHaveBeenCalled();
  });
});
