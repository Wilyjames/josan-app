// ============================================================
//  NUIT 21.11.2026 (M8.material, n°87) — SCHWARZES BRETT : UN GESTE N'ATTEND PAS SA CLOCHE.
//
//  `useAnschlaege` attendait cinq appels annexes : erstellen et aendern (sendeAlle), loeschen,
//  alsGelesen et aendern (retrait des cloches). Sur un réseau qui ne répond pas, « Veröffentlichen »,
//  « Speichern », « Löschen » et « Gelesen » restaient figés APRÈS une écriture déjà faite.
//  Règle du train n°1 : la cloche part en tâche de fond, son refus va à la console (comme hier :
//  aucun refus de cloche n'était dit à l'écran). `refetch()` reste attendu.
//  Le VRAI hook est joué (React et TanStack doublés, comme notation-brett), magasin de démonstration.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const QDATA = new Map();
const AUFFRISCHUNG = { n: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useMemo: (f) => f(), useEffect: (f) => { f(); }, useRef: (x) => ({ current: x }) };
});
vi.mock("@tanstack/react-query", async (orig) => {
  const R = await orig();
  return { ...R, useQuery: ({ queryKey }) => ({ data: QDATA.get(JSON.stringify(queryKey)), isLoading: false, refetch: async () => { AUFFRISCHUNG.n += 1; } }) };
});
vi.mock("../../data/broadcast.js", () => ({ subscribeBroadcast: () => () => {} }));

import { setDemo, MEM } from "../../lib/storage.js";
import { anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK } from "../../modules/anschlaege/repository.js";
import { useAnschlaege } from "../../modules/anschlaege/hooks.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const Q = { mitarbeiter: [{ id: "m-anna", name: "P-Bank Anna", funktion: "SAKRA" }, { id: "m-bert", name: "P-Bank Bert", funktion: "HELFER" }], droles: ["einsatzleiter"] };
const DISPO = { istDispo: true, drole: "einsatzleiter", name: "P-Bank Leitung", email: "leitung@test.invalid" };
const ANNA = { istDispo: false, id: "m-anna", name: "P-Bank Anna" };
async function laden() {
  QDATA.set(JSON.stringify(ANSCHLAEGE_QK), await anschlaegeRepository.list());
  QDATA.set(JSON.stringify(LESUNGEN_QK), await anschlaegeRepository.lesungen());
}
/* eslint-disable react-hooks/rules-of-hooks -- banc : React et TanStack doublés (vi.mock ci-dessus), le hook est joué hors composant */
const buero = () => useAnschlaege(DISPO, { verwalten: true, empfaengerQuellen: Q });
const anna = () => useAnschlaege(ANNA, { empfaengerQuellen: Q });
/* eslint-enable react-hooks/rules-of-hooks */
const still = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise((r) => { setImmediate(r); }); };
const STUMM = () => new Promise(() => {});
const WIRFT = () => Promise.reject(new Error("42501 bank"));
const WIRFT_SOFORT = () => { throw new Error("sofort bank"); };
/** Le geste, borné : « FIGÉ » si rien n'est rendu en 1,5 s. */
const begrenzt = (lauf) => Promise.race([lauf.then((r) => ({ r })), new Promise((x) => { setTimeout(() => x("FIGÉ"), 1500); })]);
const aushang = async (zielgruppe = "alle") => {
  const r = await buero().erstellen({ titel: "P-Bank Helmpflicht", text: "Helm tragen", zielgruppe });
  await still(); await laden();
  return r.anschlag.id;
};
const gibtEs = async (id) => ((await anschlaegeRepository.list()).items || []).find((a) => a.id === id) || null;

let warn;
beforeEach(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); QDATA.clear(); await laden();
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); setDemo(false); });

describe.each([["muette (ne répond jamais)", STUMM], ["qui lève (refus du serveur)", WIRFT]])("NUIT 21.11 · Brett — porte des cloches %s", (_n, tuer) => {
  it("erstellen : l'avis est publié et rendu, la relecture est faite, la cloche a été demandée", async () => {
    const senden = vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(tuer);
    AUFFRISCHUNG.n = 0;
    const aus = await begrenzt(buero().erstellen({ titel: "P-Bank Helmpflicht", text: "Helm tragen", zielgruppe: "alle" }));
    expect(aus).not.toBe("FIGÉ");
    expect(aus.r.anschlag.id).toBeTruthy();
    expect(await gibtEs(aus.r.anschlag.id)).toBeTruthy();
    expect(senden).toHaveBeenCalledTimes(1);
    expect(AUFFRISCHUNG.n).toBe(2);
  });
  it("aendern : la correction est écrite et rendue (retrait ET « Anschlag geändert » en tâche de fond)", async () => {
    const id = await aushang("alle");
    const weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(tuer);
    const senden = vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(tuer);
    AUFFRISCHUNG.n = 0;
    const aus = await begrenzt(buero().aendern(id, { zielgruppe: ["dispo"], titel: "P-Bank Helmpflicht NEU" }, "nur Büro"));
    expect(aus).not.toBe("FIGÉ");
    expect((await gibtEs(id)).titel).toBe("P-Bank Helmpflicht NEU");
    expect(weg).toHaveBeenCalledTimes(1);
    expect(senden).toHaveBeenCalledTimes(1);
    expect(AUFFRISCHUNG.n).toBe(2);
  });
  it("loeschen : l'avis est retiré, le geste rend la main", async () => {
    const id = await aushang("alle");
    const weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(tuer);
    AUFFRISCHUNG.n = 0;
    expect(await begrenzt(buero().loeschen(id, "falsch veröffentlicht"))).not.toBe("FIGÉ");
    expect(await gibtEs(id)).toBe(null);
    expect(weg).toHaveBeenCalledTimes(1);
    expect(AUFFRISCHUNG.n).toBe(2);
  });
  it("alsGelesen (Mitarbeiter) : la signature est écrite, le geste rend la main", async () => {
    const id = await aushang("alle");
    const weg = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(tuer);
    AUFFRISCHUNG.n = 0;
    expect(await begrenzt(anna().alsGelesen(id))).not.toBe("FIGÉ");
    expect(Object.keys((await anschlaegeRepository.lesungen())[id] || {})).toContain("m-anna");
    expect(weg).toHaveBeenCalledTimes(1);
    expect(AUFFRISCHUNG.n).toBe(2);
  });
});

describe("NUIT 21.11 · Brett — le refus d'une cloche reste dit à la console, avec le même mot qu'hier", () => {
  it.each([["erstellen", "[anschlaege] Benachrichtigung", "sendeAlle", () => buero().erstellen({ titel: "P-Bank A", text: "x", zielgruppe: "alle" })]])(
    "%s → « %s »", async (_g, etikett, tuer, geste) => {
      vi.spyOn(notificationsRepository, tuer).mockImplementation(WIRFT);
      await geste(); await still();
      expect(warn.mock.calls.map((c) => c[0])).toContain(etikett);
    });
  it("aendern → « [anschlaege] Änderungs-Benachrichtigung » ; loeschen → « [anschlaege] Glocken zurückziehen »", async () => {
    const id = await aushang("alle");
    vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(WIRFT);
    await buero().aendern(id, { titel: "P-Bank B" }, "Tippfehler"); await still();
    expect(warn.mock.calls.map((c) => c[0])).toContain("[anschlaege] Änderungs-Benachrichtigung");
    vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(WIRFT);
    await laden(); await buero().loeschen(id, "weg"); await still();
    expect(warn.mock.calls.map((c) => c[0])).toContain("[anschlaege] Glocken zurückziehen");
  });
  it("sans panne : les cloches arrivent et tombent comme hier (publier → sonner ; signer → tomber ; retirer → rien ne reste)", async () => {
    const id = await aushang("alle");
    const bei = async (an) => (await notificationsRepository.meldungenVomTyp(null)).filter((n) => n.an === an).map((n) => n.id);
    expect(await bei("ma:m-anna")).toContain(`anschlag:${id}:ma:m-anna`);
    await anna().alsGelesen(id); await still();
    expect(await bei("ma:m-anna")).not.toContain(`anschlag:${id}:ma:m-anna`);
    expect(await bei("ma:m-bert")).toContain(`anschlag:${id}:ma:m-bert`);
    await buero().loeschen(id, "weg"); await still();
    expect(await bei("ma:m-bert")).toEqual([]);
  });
});

describe("NUIT 21.11 · Brett — la fonction extraite `glockeImHintergrund`", () => {
  const holen = async () => (await import("../../modules/anschlaege/glockeHintergrund.js")).glockeImHintergrund;
  it("rend tout de suite (undefined), porte muette comprise, et a bien lancé l'appel", async () => {
    const f = await holen(); const lauf = vi.fn(STUMM);
    expect(f("[bank]", lauf)).toBe(undefined);
    expect(lauf).toHaveBeenCalledTimes(1);
  });
  it.each([["promesse rejetée", WIRFT], ["exception immédiate", WIRFT_SOFORT]])("porte qui lève (%s) : rien ne remonte, console.warn(étiquette, erreur)", async (_n, tuer) => {
    const f = await holen();
    expect(() => f("[bank]", tuer)).not.toThrow();
    await still();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toBe("[bank]");
    expect(warn.mock.calls[0][1]).toBeInstanceOf(Error);
  });
  it("porte qui répond : aucun mot à la console", async () => {
    const f = await holen(); f("[bank]", async () => "ok"); await still();
    expect(warn).not.toHaveBeenCalled();
  });
});
