// AUDIT (lecture seule, 06.11.2026) — Schwarzes Brett : ce que deviennent les
// cloches d'un Aushang quand il est retiré, rendu caduc par sa date de fin,
// ou quand le Mitarbeiter a signé. Le VRAI hook `useAnschlaege` est joué
// (React et TanStack Query doublés : pas de DOM dans ce dépôt), sur le
// magasin en mémoire (mode démo). Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const QDATA = new Map();
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useMemo: (f) => f(), useEffect: (f) => { f(); }, useRef: (x) => ({ current: x }) };
});
vi.mock("@tanstack/react-query", async (orig) => {
  const R = await orig();
  return { ...R, useQuery: ({ queryKey }) => ({ data: QDATA.get(JSON.stringify(queryKey)), isLoading: false, refetch: async () => {} }) };
});
vi.mock("../../data/broadcast.js", () => ({ subscribeBroadcast: () => () => {} }));

import { setDemo, MEM } from "../../lib/storage.js";
import { anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK } from "../../modules/anschlaege/repository.js";
import { useAnschlaege } from "../../modules/anschlaege/hooks.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const Q = { mitarbeiter: [{ id: "m-anna", name: "Anna Test", funktion: "SAKRA" }, { id: "m-bert", name: "Bert Test", funktion: "HELFER" }], droles: ["einsatzleiter"] };
const DISPO = { istDispo: true, drole: "einsatzleiter", name: "Eva Leitung", email: "eva@test.invalid" };
async function laden() {
  QDATA.set(JSON.stringify(ANSCHLAEGE_QK), await anschlaegeRepository.list());
  QDATA.set(JSON.stringify(LESUNGEN_QK), await anschlaegeRepository.lesungen());
}
// eslint-disable-next-line react-hooks/rules-of-hooks -- banc : React et TanStack doublés (vi.mock ci-dessus), le hook est joué hors composant
const hook = () => useAnschlaege(DISPO, { verwalten: true, empfaengerQuellen: Q });
const glocken = async (an) => (await notificationsRepository.meldungenVomTyp(["anschlag", "anschlag_erinnerung"]))
  .filter((n) => n.an === an).map((n) => n.id);
const geaendert = async (an) => (await notificationsRepository.meldungenVomTyp(null))
  .filter((n) => n.an === an && String(n.id).startsWith("anschlag_geaendert:"));

describe("AUDIT Brett · cloches orphelines", () => {
  beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); QDATA.clear(); await laden(); });
  afterEach(() => setDemo(false));

  it("B1 l'Aushang RETIRÉ ne laisse pas sa cloche « Neuer Aushang » / « Lesebestätigung fehlt » chez le Mitarbeiter", async () => {
    const r = await hook().erstellen({ titel: "PSA-Pflicht Test", text: "Helm tragen", zielgruppe: "alle" });
    const id = r.anschlag.id;
    await laden();
    await hook().erinnern(id);
    expect(await glocken("ma:m-anna")).toEqual(expect.arrayContaining([`anschlag:${id}:ma:m-anna`]));
    await hook().loeschen(id, "falsch veröffentlicht");
    await laden();
    expect((await anschlaegeRepository.list()).items.find((a) => a.id === id)).toBeUndefined();
    expect(await glocken("ma:m-anna"), "cloches restées après le retrait").toEqual([]);
  });

  it("B2 la Zielgruppe resserrée (alle → dispo) retire la cloche des Mitarbeiter qui ne sont plus visés", async () => {
    const r = await hook().erstellen({ titel: "Intern Test", text: "Nur Büro", zielgruppe: "alle" });
    const id = r.anschlag.id;
    await laden();
    await hook().aendern(id, { zielgruppe: ["dispo"] }, "nur fürs Büro");
    expect(await glocken("ma:m-bert"), "cloche « Neuer Aushang » d'un avis qu'il ne peut plus voir").toEqual([]);
  });

  it("B3 « außer Kraft setzen » (Gültig bis = hier) ne sonne pas « Anschlag geändert · wichtig » chez tout le monde", async () => {
    const r = await hook().erstellen({ titel: "Baustelle Test", text: "Info", zielgruppe: "alle" });
    const id = r.anschlag.id;
    await laden();
    const gestern = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    await hook().aendern(id, { gueltigBis: gestern }, "abgelaufen");
    expect(await geaendert("ma:m-anna"), "cloche « geändert » pour un avis désormais invisible").toEqual([]);
  });

  it("B4 le Mitarbeiter a SIGNÉ : sa cloche « Lesebestätigung fehlt » (wichtig) ne reste pas", async () => {
    const r = await hook().erstellen({ titel: "Unterweisung Test", text: "Bitte lesen", zielgruppe: "mitarbeiter" });
    const id = r.anschlag.id;
    await laden();
    await hook().erinnern(id);
    expect(await glocken("ma:m-anna")).toContain(`anschlag_erinnerung:${id}:ma:m-anna`);
    const ma = useAnschlaege({ istDispo: false, id: "m-anna", name: "Anna Test" }, {});
    await ma.alsGelesen(id);
    await laden();
    expect(Object.keys((await anschlaegeRepository.lesungen())[id] || {})).toContain("m-anna");
    expect(await glocken("ma:m-anna"), "rappel resté après la signature").not.toContain(`anschlag_erinnerung:${id}:ma:m-anna`);
  });
});

