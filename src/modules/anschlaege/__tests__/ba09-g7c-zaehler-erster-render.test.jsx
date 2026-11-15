// BA09-G7c (geste terrain, 11.11, banc PGlite local, 390 px) — le Mitarbeiter signe « Gelesen & verstanden »,
// la signature est bien dans state:anschlag_lesungen ET dans la réponse lue par la Geschäftsführung, mais
// Team › Schwarzes Brett affiche « 0/5 gelesen ». Cause : `maGelesen`/`dispoGelesen` lisaient les destinataires
// dans `ref.current`, posé par un effet APRÈS le rendu : au premier rendu (données déjà en cache, aucun second rendu)
// le compte partait d'une liste vide. Le compteur doit être juste dès le premier rendu.
import { describe, it, expect, vi } from "vitest";
import { miniReact, rendern, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

const A = { id: "an-1", titel: "Aushang", text: "Pflicht", zielgruppe: "alle", ts: "2026-11-11T22:00:00.000Z" };
const LES = { "an-1": { "enno-sandmark": "2026-11-11T22:05:00.000Z", "d:chefin@bank.test": "2026-11-11T22:01:00.000Z" } };
vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: String(queryKey).includes("lesung") ? LES : { items: [A] }, isLoading: false, isError: false }),
  useQueryClient: () => ({ invalidateQueries: async () => {}, setQueryData: () => {} }) }));
vi.mock("../../../data/broadcast.js", () => ({ subscribeBroadcast: () => () => {} }));
const R = await import("react");
const { useAnschlaege } = await import("../hooks.js");

const Q = { mitarbeiter: [{ id: "enno-sandmark" }, { id: "arvid-brachfeld" }, { id: "linus-tannreich" }], droles: ["chefin", "einsatzleiter"], istSakra: () => false, dispoProfile: [{ email: "chefin@bank.test", drole: "chefin", name: "Chefin" }] };
let gesehen = null;
function Sonde() {
  const an = useAnschlaege({ istDispo: true, drole: "chefin", id: "d:chefin@bank.test" }, { verwalten: true, empfaengerQuellen: Q });
  if (gesehen === null) gesehen = { ma: an.maGelesen("an-1"), dispo: an.dispoGelesen("an-1") };   // le PREMIER rendu, comme l'écran
  return null;
}

describe("BA09-G7c compteur « gelesen » de l'Aushang dès le premier rendu", () => {
  it("1 Mitarbeiter a signé → 1, et la GF qui a signé compte côté Disposition", async () => {
    zuruecksetzen(); gesehen = null;
    await rendern(R.createElement(Sonde), R, 1);
    expect(gesehen.ma).toBe(1);
    expect(gesehen.dispo).toBe(1);
  });
});
