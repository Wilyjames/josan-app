// D2 · 24.12.2026 — « Monat schließen » gleich nach einer Änderung : die Photo hielt den alten Betrag fest (die Karten blieben 30 s stehen). Jetzt wird neu gelesen und verglichen.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { QueryObserver } from "@tanstack/react-query";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat } from "../logic.js";
import { schnappschuss } from "../../abschluss/logic.js";
import { naechsterMonat } from "../lohnAusgleich.js";
import { betraegeGeaendert } from "../lohnStandGeaendert.js";
import { geltungFrisch, LOHN_CONFMAP_QK, LOHN_IST_GILT_QK, LOHN_ABR_GILT_QK } from "../lohnMonatQuelle.js";
import { queryClient } from "../../../data/queryClient.js";

const MA = { id: "m0", name: "Nora Erfunden", vertrag: "vollzeit_168" }, cent = (x) => Math.round(x * 100), p2 = (n) => String(n).padStart(2, "0");
let saat = 1225; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
/** `tage` Schichten im Monat, je `min` Minuten (hier nie unter 8 Stunden : darunter füllt die Tagesgarantie auf). */
const einsaetze = (monat, tage, min) => Array.from({ length: tage }, (_, i) => { const n = min(i), bis = `${p2(8 + Math.floor(n / 60))}:${p2(n % 60)}`, d = new Date(`${monat}-${p2(i + 1)}T00:00:00.000Z`), mo = new Date(d); mo.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return { id: `${monat}-${i}`, name: MA.name, maId: MA.id, monday: mo.toISOString(), tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "08:00", bis, net: n, uhrzeit: `08:00-${bis}`, baustelle: "Probe", anr: "P-1", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; });
const summe = (r) => r.rows.reduce((s, z) => s + cent(z.brutto), 0);
/** Ein erfundener Monat und sein Folgemonat : drei Stände (Abschluss 1, Abschluss 2, nach dem Nachtrag). */
function welt(i) {
  const monat = `${2027 + Math.floor(i / 12)}-${p2((i % 12) + 1)}`, folge = naechsterMonat(monat), tage = 6 + (i % 8), sd = normSd({ mitarbeiter: [MA], loehne: { m0: { std: 15 + Math.floor(zufall() * 900) / 100 } } });
  const k1 = 15 * (1 + Math.floor(zufall() * 16)), k2 = 15 * (1 + Math.floor(zufall() * 16)), konfig = { nurBestaetigt: false };
  const stand = [einsaetze(monat, tage, () => 720), einsaetze(monat, tage, (j) => 720 - (j === 0 ? k1 : 0)), einsaetze(monat, tage, (j) => 720 - (j === 0 ? k1 : j === 1 ? k2 : 0))];
  const rechne = (n) => (m, ausgleichJeMa) => berechneLohnMonat({ einsaetze: m === monat ? stand[n] : einsaetze(m, 8, () => 480), sd, konfig, monat: m, ...(ausgleichJeMa ? { ausgleichJeMa } : {}) });
  return { monat, folge, rechne, sd };
}

describe("D2 · die Photo hält fest, was jetzt stimmt", () => {
  it("300 Monate : jede Änderung wird vor dem Schließen gesehen, keine wird erfunden ; danach stimmt die Photo auf den Cent", () => {
    let falsch = 0;
    for (let i = 0; i < 300; i++) {
      const W = welt(i), schirm = W.rechne(0)(W.monat), jetzt = W.rechne(i % 3 ? 1 : 0)(W.monat), anders = betraegeGeaendert(schirm.rows, jetzt.rows, (A) => A.maId);
      expect(anders.length, W.monat).toBe(i % 3 ? 1 : 0); falsch += Math.abs(summe(schirm) - summe(jetzt));
      expect(cent(schnappschuss({ monat: W.monat, lohnRes: jetzt }).lohn.brutto), W.monat).toBe(summe(jetzt));
    }
    expect(falsch).toBe(1333100);   // 13.331,00 € wären falsch festgehalten worden
  }, 60000);
  it("bestätigt, erfasst und abgerechnet werden neu gelesen, auch wenn sie noch als frisch gelten ; was keiner zeigt, nicht", async () => {
    const lesen = vi.fn(async () => ({})), ab = [LOHN_CONFMAP_QK, LOHN_IST_GILT_QK].map((queryKey) => { queryClient.setQueryData(queryKey, {}); return new QueryObserver(queryClient, { queryKey, queryFn: lesen, staleTime: 30000 }).subscribe(() => {}); });
    queryClient.setQueryData(LOHN_ABR_GILT_QK, {}); expect(lesen).not.toHaveBeenCalled(); await Promise.all(geltungFrisch()); expect(lesen).toHaveBeenCalledTimes(2); ab.forEach((f) => f());
  });
  it("der Schirm : erst neu lesen, dann vergleichen, dann schließen", () => {
    const s = readFileSync(new URL("../../abschluss/components/MonatsAbschluss.jsx", import.meta.url), "utf8"), i = s.indexOf("const schliessen = async");
    const [frisch, nein, photo] = ["await standFrisch()", "stand.anders || stand.sperre", "abschlussRepository.schliessen({"].map((x) => s.indexOf(x, i));
    expect(frisch).toBeGreaterThan(i); expect(nein).toBeGreaterThan(frisch); expect(photo).toBeGreaterThan(nein); expect(s.slice(photo, photo + 400)).toContain("lohnRes: res");
  });
});
