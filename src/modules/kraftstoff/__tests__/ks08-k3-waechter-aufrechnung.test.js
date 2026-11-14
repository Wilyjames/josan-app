// ============================================================
//  KS-08 (C5, train 41) — K3-FIX-WAECHTER-SERVER, part Kraftstoff : 10-K3 et 10-K4.
//  Source : fix/k3-waechter-server, src/__tests__/k3/waechter-server-client.test.jsx (blocs 10-K3, 10-K4 repris tels quels).
//  10-M1 n'est pas repris : le gel montre déjà « verborgen » (betragVerborgen), autre forme du même fait.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (f) => readFileSync(path.join(process.cwd(), f), "utf8");

describe("10-K3 · der MA erfährt, ob die Aufrechnung für ihn freigeschaltet ist", async () => {
  const { MEM, setDemo } = await import("../../../lib/storage.js");
  const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
  const welt = (an) => ({ anfragen: [], transaktionen: [], belege: [], chats: [], lohnabzuege: [], rueckzahlungen: [],
    bewegungen: [{ id: "bw-t1", maId: "ma-t1", betrag: -9.4, grund: "differenz", createdAt: "2026-10-02" }],
    konten: { "ma-t1": { aufrechnungFreigeschaltet: an }, "ma-t2": { aufrechnungFreigeschaltet: true } } });
  const setzen = (v) => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); MEM[FUELREQ_KEY] = JSON.parse(JSON.stringify(v)); };

  it("uebersicht nennt den eigenen Stand (aus)", async () => {
    setzen(welt(false));
    const u = await kraftstoffRepository.uebersicht("ma-t1");
    expect(u.saldo).toBe(-9.4);
    expect(u.aufrechnungFreigeschaltet).toBe(false);
  });
  it("uebersicht nennt den eigenen Stand (an), nicht den eines Kollegen", async () => {
    setzen(welt(true));
    expect((await kraftstoffRepository.uebersicht("ma-t1")).aufrechnungFreigeschaltet).toBe(true);
    setzen(welt(false));
    expect((await kraftstoffRepository.uebersicht("ma-t1")).aufrechnungFreigeschaltet).toBe(false);
  });
  it("der Schirm wählt den Text nach dem Stand", () => {
    const M = lies("src/modules/kraftstoff/components/MeineAnfragen.jsx");
    expect(M).not.toContain("sobald freigeschaltet");
    expect(M).toMatch(/aufrechnungFreigeschaltet\s*\?\s*tt\("Offene Differenz — wird mit der nächsten Freigabe verrechnet\."\)/);
    expect(lies("src/modules/kraftstoff/hooks.js")).toMatch(/export function useAufrechnungFreigeschaltet\(me\)[\s\S]{0,300}queryKey: \["kraftstoff", "uebersicht", maId \|\| "\?"\][\s\S]{0,200}select: aufrechnungAus/); expect(lies("src/modules/kraftstoff/hooks.js")).toContain("const aufrechnungAus = (d) => !!(d && d.aufrechnungFreigeschaltet);");   // forme finale de la source (a1bd382c70) : le select est nommé
  });
});

describe("10-K4 · ganz verrechnete Freigabe: die Glocke erklärt, warum der Beleg trotzdem nötig ist", async () => {
  const L = { ...(await import("../logic.js")), ...(await import("../k3Hinweise.js")) };
  it("die Regel", () => {
    expect(L.vollVerrechnet({ auszahlung: 0, aufrechnung: 20 })).toBe(true);
    expect(L.vollVerrechnet({ auszahlung: 5, aufrechnung: 15 })).toBe(false);
    expect(L.vollVerrechnet({ auszahlung: 0, aufrechnung: 0 })).toBe(false);
  });
  it("die Mahnung nennt den Grund nur im ganz verrechneten Fall", () => {
    const jetzt = new Date("2026-10-20T10:00:00Z");
    const a = (id, gesendet, ausgezahlt) => ({ id, maId: "ma-t1", name: "Test", status: "freigegeben",
      transaktion: { id: "tx-" + id, gesendetAm: "2026-10-01T10:00:00Z" },
      beleg: { id: "bl-" + id, status: "fehlt", betragGesendet: gesendet, betragAusgezahlt: ausgezahlt, createdAt: "2026-10-01T10:00:00Z" },
      freigegebenAm: "2026-10-01T10:00:00Z", gesendetAm: "2026-10-01T10:00:00Z" });
    const { meldungen } = L.tankbelegMahnungen([a("v", 0, 20), a("t", 5, 20)], jetzt);
    const ma = meldungen.filter((m) => m.an === "ma:ma-t1");
    expect(ma.length).toBe(2);
    expect(ma.find((m) => m.id.includes("bl-v")).text).toContain(L.VOLL_VERRECHNET_HINWEIS);
    expect(ma.find((m) => m.id.includes("bl-t")).text).not.toContain(L.VOLL_VERRECHNET_HINWEIS);
  });
  it("die Freigabe-Glocke nimmt denselben Hinweis statt „Bitte Tankbeleg einreichen.“", () => {
    expect(lies("src/modules/kraftstoff/repository.js")).toContain('+ (vollVerrechnet({ auszahlung, aufrechnung }) ? " " + VOLL_VERRECHNET_HINWEIS : " Bitte Tankbeleg einreichen."),');
  });
});
