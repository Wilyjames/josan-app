// ============================================================
//  W3b · 27.10.2026 — LE KONSTAT DE BOUT EN BOUT : l'Einsatzleitung constate,
//  la paie (règle D2) libère.
//
//  Le banc D2 (lohn/__tests__/d2-…) pose le drapeau `konstatOffen` À LA MAIN
//  sur l'Einsatz. Rien ne mesurait la CHAÎNE réelle que l'app parcourt :
//    durchfuehrungRepository.setzen (le geste du board)
//      → state:durchfuehrung relu (`list`) → setDurchfuehrung (ce que fait l'hôte)
//      → weekEinsaetze (pose ou non `konstatOffen`)
//      → berechneLohnMonat (la paie d'octobre).
//  Ce banc la parcourt, avec la mémoire de la maison (MEM/DEMO), sur le monde
//  E2B : MA_A a deux Schichten d'octobre (jeu. 01.10, ven. 02.10), MA_B deux.
//
//  DONNÉES INVENTÉES (monde E2B, « Musterstadt »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setDurchfuehrung } from "../../../lib/woche.js";
import { durchfuehrungRepository } from "../repository.js";
import { berechneLohnMonat } from "../../lohn/logic.js";
import { welt, einsaetzeVon, SD, MA_A, MA_B, WOCHE_TAG } from "../../lohn/__tests__/e2b-welt.js";

const paie = () => {
  const res = berechneLohnMonat({ einsaetze: einsaetzeVon(welt()), sd: SD, konfig: {}, monat: "2026-10" });
  const zeile = (ma) => res.rows.find((r) => r.name === ma.name) || { count: 0, brutto: 0 };
  return { a: zeile(MA_A), b: zeile(MA_B) };
};
const zustandLaden = async () => setDurchfuehrung(await durchfuehrungRepository.list());
const konstat = (ma, tag, status, extra = {}) => durchfuehrungRepository.setzen({
  tag: WOCHE_TAG, name: ma.name, maId: ma.id, schichtKey: `b0:t${tag}:p${ma === MA_A ? 0 : 1}`, status,
  akteur: "Einsatzleitung Muster", rolle: "einsatzleiter", baustelle: "E2B Musterstadt", ...extra });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-10-27T10:00:00.000Z"));
});
afterEach(() => { vi.useRealTimers(); setDurchfuehrung({}); });

describe("W3b · Konstat → Lohn D2, la chaîne réelle", () => {
  it("① état chargé, aucun constat : octobre ne paie RIEN de ce qui n'est pas constaté", async () => {
    await zustandLaden();
    const p = paie();
    expect(p.a.count).toBe(0);
    expect(p.b.count).toBe(0);
  });

  it("② l'Einsatzleitung constate « durchgeführt » : la Schicht entre dans la paie, et elle seule", async () => {
    await zustandLaden();
    const vorher = paie();
    await konstat(MA_A, 3, "durchgefuehrt");             // jeudi 01.10
    await zustandLaden();                                // l'hôte relit l'état
    const nach = paie();
    expect(nach.a.count).toBe(vorher.a.count + 1);
    expect(nach.a.brutto).toBeGreaterThan(vorher.a.brutto);
    expect(nach.b.count, "le constat d'un homme ne libère pas un autre").toBe(vorher.b.count);
  });

  it("③ « nicht durchgeführt » (avec motif) ne libère pas : la Schicht reste hors paie", async () => {
    await konstat(MA_A, 4, "nicht_durchgefuehrt", { grundId: "krank" });   // vendredi 02.10
    await zustandLaden();
    expect(paie().a.count).toBe(0);
  });

  it("④ le constat retiré (retour à « offen ») referme la porte D2", async () => {
    await konstat(MA_A, 3, "durchgefuehrt");
    await zustandLaden();
    expect(paie().a.count).toBe(1);
    await konstat(MA_A, 3, "offen");
    await zustandLaden();
    expect(paie().a.count).toBe(0);
  });
});
