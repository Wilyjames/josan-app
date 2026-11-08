// ============================================================
//  08.11.2026 · MA-DESIGN (C.rel-cets 6jtn/s9tx, Majeur) — le câblage `seit` éprouvé sur les SOURCES RÉELLES :
//  ① heuteBasis : la ligne « ln » porte seit = la date du LN montré (l0 : refusé d'abord, puis le plus récent) ;
//  ② aufgabenQuellen : la ligne Tankbeleg, lue du cache Kraftstoff (useKraftstoff), porte seit = transaktion.gesendetAm,
//     sinon createdAt de l'Anfrage ;
//  ③ dans HEUTE & MORGEN, le Tankbeleg réel (4 jours, pas Dringend) et une ligne datée plus récente s'ordonnent du plus
//     ancien au plus récent. Le LN, lui, est toujours DRINGEND (GRUPPE de heuteBasis) : il ne partage jamais g 1 / g 2
//     avec le Tankbeleg, et DRINGEND garde l'ordre par type (A 09:09Z).
//  Mutants tués : D (heuteBasis sans `seit: l0.datum`) ; E (Tankbeleg sans `seit: t0.gesendetAm || a0.createdAt`).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben } from "../aufgabenQuellen.js";
import { heuteBasis } from "../../ma-design/heuteBasis.js";

const jetzt = new Date(2026, 10, 9, 6, 40);
const anfrage = (extra = {}) => ({ id: "kf1", status: "freigegeben", nummer: "KA-118", schichtInfo: { baustelle: "BS-014", datum: "2026-11-04" },
  transaktion: { betrag: 68.4, gesendetAm: "2026-11-05T08:00:00.000Z" }, beleg: null, createdAt: "2026-11-04T07:00:00.000Z", ...extra });

function liste(props, anfragen) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  qc.setQueryData(["kraftstoff", "uebersicht", "ma-13"], { anfragen, bewegungen: [], saldo: 0, chats: [], lohnabzuege: [] });
  const aus = {};
  function Sonde() { aus.r = useHeuteAufgaben(props); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
  return aus.r.liste;
}
const props = (basis) => ({ basis, me: { id: "ma-13", name: "MA-13" }, name: "MA-13", heute: [], mappe: { schichten: [] }, zusatzFuer: () => ({}),
  sd: null, jetzt, psaq: {}, anwesen: {}, verf: { "ma-13": { "2026-11-10": "da" } } });

describe("`seit` sur les sources réelles", () => {
  it("① heuteBasis : la ligne « ln » porte la date du LN montré", () => {
    const tun = heuteBasis({ lnFehlt: [
      { baustelle: "BS-021", datum: "2026-11-02", status: "offen" },
      { baustelle: "BS-014", datum: "2026-11-06", status: "abgelehnt", motiv: "Unterschrift fehlt" },
      { baustelle: "BS-040", datum: "2026-11-05", status: "offen" }] });
    const ln = tun.find((z) => z.id === "ln");
    expect(ln.seit).toBe("2026-11-06");   // le refusé, montré en tête
    expect(ln.g).toBe(0);                 // toujours DRINGEND
    expect(heuteBasis({ lnFehlt: [{ baustelle: "BS-021", datum: "2026-11-03" }, { baustelle: "BS-014", datum: "2026-11-04" }] }).find((z) => z.id === "ln").seit).toBe("2026-11-04");
  });
  it("② Tankbeleg (cache Kraftstoff) : seit = gesendetAm, sinon createdAt de l'Anfrage", () => {
    const t = liste(props([]), [anfrage()]).find((z) => z.id === "tankbeleg");
    expect(t.seit).toBe("2026-11-05T08:00:00.000Z");
    expect(t.g).toBe(1);
    const ohne = liste(props([]), [anfrage({ transaktion: { betrag: 68.4 }, beleg: { status: "fehlt", createdAt: "2026-11-05T09:00:00.000Z" } })]).find((z) => z.id === "tankbeleg");
    expect(ohne.seit).toBe("2026-11-04T07:00:00.000Z");
  });
  it("③ HEUTE & MORGEN : le Tankbeleg réel passe devant une ligne datée plus récente ; DRINGEND ne bouge pas", () => {
    const neuer = { id: "neu", g: 1, verb: "Neu", seit: "2026-11-07" };
    const basis = [...heuteBasis({ lnFehlt: [{ baustelle: "BS-014", datum: "2026-11-01", status: "offen" }] }), neuer];
    const L = liste(props(basis), [anfrage()]);
    const g1 = L.filter((z) => (z.g ?? 1) === 1).map((z) => z.id);
    expect(g1.indexOf("tankbeleg")).toBeGreaterThanOrEqual(0);
    expect(g1.indexOf("tankbeleg")).toBeLessThan(g1.indexOf("neu"));
    // la base g 1 est poussée APRÈS le Tankbeleg : une ligne plus ANCIENNE ne passe devant que par la règle
    const neuerAlt = { id: "alt", g: 1, verb: "Alt", seit: "2026-11-01" };
    const L2 = liste(props([...basis, neuerAlt]), [anfrage()]).filter((z) => (z.g ?? 1) === 1).map((z) => z.id);
    expect(L2.indexOf("alt")).toBeLessThan(L2.indexOf("tankbeleg"));
    expect(L.filter((z) => (z.g ?? 1) === 0).map((z) => z.id)).toEqual(["ln"]);
  });
});
