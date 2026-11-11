// ============================================================
//  c-stat 02 (11.11.2026) — LA RÈGLE DU 28.10 (EXT-01) N'ARRIVAIT PAS À L'ÉCRAN.
//
//  Inhaber-Entscheid du 28.10.2026 : les coûts d'un véhicule (Leasing,
//  Reparatur, Versicherung, Ereignis) pèsent sur les chantiers de ses jours
//  planifiés, le reste dans l'Umlage (fuhrpark/kostenAnteil.js). La règle lit
//  `st.fahrzeugPlan` (firmenkosten.js, `kostenPositionenFuer`).
//  `statistikDatenLaden` le compose bien — mais `useStatistik()` ne le rendait
//  pas : son objet de sortie nomme ses champs un par un, et `fahrzeugPlan` n'y
//  a jamais été ajouté. Or TOUS les écrans passent par ce hook (Statistik
//  « Rentabilität », GF-Cockpit, Kosten & Erlöse). Sans plan, `fahrzeugTageImMonat`
//  ne trouve aucun jour : la position reste entière dans l'Umlage. Seul le
//  Wirtschaftsbuch (dokumentation, qui compose son plan lui-même) appliquait
//  la règle : même mois, le livre disait « A 50 € », l'écran « Umlage 310 € ».
//
//  Monde du banc EXT-01 (fuhrpark/__tests__/ext01-…) : octobre 2026, Leasing
//  310 € ; le véhicule planifié 31 jours, 5 sur A, 1 sur B → A 50 €, B 10 €,
//  Umlage 250 €. Le total ne bouge pas d'un centime.
//  Sans DOM : le hook est joué comme une fonction (useMemo/useQuery doublés).
// ============================================================
import { describe, it, expect, vi } from "vitest";

const Q = { data: undefined };
vi.mock("react", async () => {
  const echt = await vi.importActual("react");
  const useMemo = (fn) => fn();
  return { ...echt, default: { ...echt.default, useMemo }, useMemo };
});
vi.mock("@tanstack/react-query", async () => ({ ...(await vi.importActual("@tanstack/react-query")), useQuery: () => ({ data: Q.data, isLoading: false }) }));

const { useStatistik, kostenAusFuhrpark } = await import("../hooks.js");
const { rentabilitaetGesamt } = await import("../firmenkosten.js");

const fahrzeuge = [{ id: "fz2", kennzeichen: "MA-VT 2602", mitarbeiterId: "m09" }];
const zuordnungen = [{ id: "z1", fahrzeugId: "fz2", mitarbeiterId: "m09", von: "2026-10-01T00:00:00.000Z", bis: null }];
const mitarbeiter = [{ id: "m09", name: "Paul Kurz" }];
const tag = (iso) => new Date(iso + "T00:00:00");
const einsatz = (iso, baustelle, auto, i) => ({ id: "e" + i + iso, name: "Paul Kurz", maId: "m09", date: tag(iso), baustelle, auto, net: 480, wirk: { zaehlt: true, fuel: true } });
const einsaetze = [...["05", "06", "07", "08", "09"].map((d, i) => einsatz("2026-10-" + d, "A", true, i)), einsatz("2026-10-12", "B", false, 7), einsatz("2026-10-13", "B", false, 8)];
const anfragen = [{ id: "an1", fahrzeugId: "fz2", status: "angenommen", createdAt: "2026-10-14T08:00:00.000Z", schichtInfo: { baustelle: "B" } }];
const plan = { fahrzeuge, zuordnungen, anfragen, mitarbeiter };
const fuhrparkKosten = kostenAusFuhrpark({ fahrzeuge, zuordnungen, kfzKosten: [{ id: "k10", fahrzeugId: "fz2", art: "leasing", betrag: 310, datum: "2026-10-01" }], versicherungen: [] });
// ce que `statistikDatenLaden` rend (hooks.js) — la donnée de la requête
const daten = { zuordnungen: {}, einstellungen: { kostenmodell: {} }, eigeneKosten: [], papierkorb: [], verwaltungKosten: [], fuhrparkKosten,
  fahrzeugPlan: plan, abgeleiteteKosten: [], echterKraftstoff: new Set(), lagerwert: 0, herkunftsBilanz: [], alleKosten: fuhrparkKosten };
const geld = { all: einsaetze, lohnBy: {}, fuelBy: {}, erloes: {}, lohnTeileBy: {} };
const cent = (x) => Math.round((+x || 0) * 100);

describe("c-stat 02 · le plan des véhicules arrive à l'écran", () => {
  it("① useStatistik() rend le fahrzeugPlan de sa lecture", () => {
    Q.data = daten;
    expect(useStatistik().fahrzeugPlan).toBe(plan);
  });
  it("② avant la lecture : pas de plan (null), jamais un plan inventé", () => {
    Q.data = undefined;
    expect(useStatistik().fahrzeugPlan).toBeNull();
  });
  it("③ l'écran (rentabilitaetGesamt sur la sortie du hook) : Leasing 310 € → A 50 €, B 10 €, Umlage 250 € ; total inchangé", () => {
    Q.data = daten;
    const res = rentabilitaetGesamt({ geld, st: useStatistik(), periode: "monat", anker: new Date("2026-10-15T12:00:00") });
    const A = res.zeilen.find((z) => z.baustelle === "A"), B = res.zeilen.find((z) => z.baustelle === "B");
    expect(cent(res.pauschal.kosten), "seul le reste non planifié va dans l'Umlage").toBe(25000);
    // A : 50 € directs + sa part de l'Umlage ; B : 10 € directs + la sienne — A porte donc 40 € de plus que la seule clé d'Umlage (5 j / 2 j)
    expect(cent(A.kategorien.find((k) => k.kategorie === "leasing").betrag)).toBeGreaterThanOrEqual(5000);
    expect(cent(B.kfz)).toBeGreaterThanOrEqual(1000);
    expect(cent(res.summe.kosten), "le total reste 310 €").toBe(31000);
    const ohnePlan = rentabilitaetGesamt({ geld, st: { ...useStatistik(), fahrzeugPlan: null }, periode: "monat", anker: new Date("2026-10-15T12:00:00") });
    expect(cent(ohnePlan.pauschal.kosten), "sans plan (l'écran d'avant) : tout dans l'Umlage").toBe(31000);
    // même résultat qu'avec le plan passé à la main (le banc EXT-01)
    const hand = rentabilitaetGesamt({ geld, st: { alleKosten: fuhrparkKosten, fahrzeugPlan: plan }, periode: "monat", anker: new Date("2026-10-15T12:00:00") });
    expect(res.zeilen.map((z) => [z.baustelle, cent(z.kosten)])).toEqual(hand.zeilen.map((z) => [z.baustelle, cent(z.kosten)]));
  });
});
