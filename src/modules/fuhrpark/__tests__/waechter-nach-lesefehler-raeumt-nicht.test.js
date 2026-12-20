// ============================================================
//  M3 · audit Fuhrpark (28.11.2026) — LES SENTINELLES TÜV ET PERMIS NE RETIRENT RIEN SUR UNE LECTURE TOMBÉE.
//
//  CONSTAT (production, lecture seule) : la cloche « TÜV läuft JETZT ab » (palier 7 jours) d'un véhicule
//  attribué, TÜV au 30.11, a été retirée le 27.11 à 14:46:36Z aux trois destinataires, alors que le TÜV était
//  toujours au 30.11 (state:fuhrpark, kv_zeilen et table fahrzeuge d'accord). Sous
//  glocke:keine_auferstehung_1064 = an, une cloche retirée ne revient plus à l'identique : plus aucune cloche
//  active à deux jours de l'échéance.
//  CAUSE (code) : `sGet` ne jette jamais. Une lecture de state:fuhrpark tombée (réseau, frist) rend le MIROIR
//  local (peut-être d'avant la saisie du TÜV) ou le repli vide, et `useQuery` dit `isSuccess`. Le hook pose
//  bien le Lesefehler (`leseFehlerFuer(FUHRPARK_KEY)`), mais `geladen` reste vrai et les deux sentinelles ne
//  regardent que `geladen` : leur soll est calculé sur le miroir, et `raeumeAuf` retire ce qui n'y est pas.
//  R33 (« nach einem Lesefehler wird KEINE Glocke zurückgezogen ») ne jouait que `isError`, qui n'arrive pas.
//  CORRECTIF : le hook dit `lesefehler`, les deux sentinelles sautent le tour comme pour « pas lu ».
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const zustand = vi.hoisted(() => ({ query: null, raeumeAuf: null, sendeAlle: null }));

vi.mock("react", () => ({
  useEffect: (f) => { f(); },
  useMemo: (f) => f(),
  useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => zustand.query }));
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    raeumeAuf: (...a) => zustand.raeumeAuf(...a),
    sendeAlle: (...a) => zustand.sendeAlle(...a),
  },
}));
vi.mock("../fz02Schalter.js", async (orig) => ({ ...(await orig()), fz02An: () => true }));

const warte = () => new Promise((r) => setTimeout(r, 0));
// Le miroir d'avant la saisie du TÜV : le véhicule est là, sans date.
const MIROIR = { fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-1", status: "unterwegs" }], zuordnungen: [], protokolle: [],
  fuehrerscheine: { "ma-1": { gueltigBis: "2026-12-05", klasse: "B" } } };

describe("Fuhrpark · une lecture tombée ne retire aucune cloche", () => {
  let FEHLER;
  beforeEach(async () => {
    zustand.raeumeAuf = vi.fn(async () => {});
    zustand.sendeAlle = vi.fn(async () => {});
    FEHLER = await import("../../../lib/leseFehler.js");
    FEHLER._leseFehlerVergessen();
  });
  afterEach(() => { FEHLER._leseFehlerVergessen(); });

  it("le hook dit qu'il sert un repli : lesefehler", async () => {
    const { useFuhrpark } = await import("../hooks.js");
    const { FUHRPARK_KEY } = await import("../repository.js");
    zustand.query = { data: MIROIR, isLoading: false, isSuccess: true };
    expect(useFuhrpark().lesefehler).toBe(false);
    FEHLER.leseFehlerMelden(FUHRPARK_KEY, new TypeError("Failed to fetch"));
    expect(useFuhrpark().lesefehler).toBe(true);
    expect(useFuhrpark().geladen).toBe(true);   // inchangé : la donnée est là, elle n'est pas fraîche
  });

  it("TÜV : lecture tombée (miroir servi comme succès) → aucun raeumeAuf", async () => {
    const { FUHRPARK_KEY } = await import("../repository.js");
    const { default: FuhrparkWaechter } = await import("../components/FuhrparkWaechter.jsx");
    FEHLER.leseFehlerMelden(FUHRPARK_KEY, new TypeError("Failed to fetch"));
    zustand.query = { data: MIROIR, isLoading: false, isSuccess: true };
    FuhrparkWaechter();
    await warte(); await warte();
    expect(zustand.raeumeAuf).not.toHaveBeenCalled();
  });

  it("permis : lecture tombée → aucun raeumeAuf", async () => {
    const { FUHRPARK_KEY } = await import("../repository.js");
    const { default: FuehrerscheinWaechter } = await import("../components/FuehrerscheinWaechter.jsx");
    FEHLER.leseFehlerMelden(FUHRPARK_KEY, new TypeError("Failed to fetch"));
    FuehrerscheinWaechter({ fp: { geladen: true, lesefehler: true, fuehrerscheine: MIROIR.fuehrerscheine, fahrzeuge: MIROIR.fahrzeuge } });
    await warte(); await warte();
    expect(zustand.raeumeAuf).not.toHaveBeenCalled();
  });

  it("lecture fraîche : la sortie (S136-8, n°266) reste — le soll vide retire", async () => {
    const { default: FuhrparkWaechter } = await import("../components/FuhrparkWaechter.jsx");
    zustand.query = { data: { fahrzeuge: [], zuordnungen: [] }, isLoading: false, isSuccess: true };
    FuhrparkWaechter();
    await warte(); await warte();
    expect(zustand.raeumeAuf).toHaveBeenCalledTimes(1);
    expect(zustand.raeumeAuf.mock.calls[0][0]).toMatchObject({ praefix: "fz-tuev:", sollIds: [] });
  });
});
