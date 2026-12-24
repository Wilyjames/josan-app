// VITESSE DES MOTEURS (24.12.2026, ordre du Chef). Mesuré : sur un serveur sans la fonction de réservation, chaque ordre la demandait quand même
// (30 appels perdus pour 30 ordres). Maintenant une seule demande par minute ; le Stopp reste relu AVANT CHAQUE ordre. Portes inventées, aucun réseau.
import { it, expect, beforeEach, vi } from "vitest";
vi.mock("../../schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => k === "zwilling:nach_planspiel_1223" }));
import { faelligeAusfuehren, auftragAusfuehren, RESERVIEREN_FEHLT_MS } from "../ausfuehren.js"; import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js"; import { vernetzungLeserKarteSetzen } from "../leser.js"; import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
const PLAN = Object.keys(ABLAUF_DOMAENE).find((k) => ABLAUF_DOMAENE[k] === "plan");
let L, P, zahl, getan, migration, stopp;
beforeEach(() => { vi.useRealTimers(); zahl = { reservieren: 0, stopp: 0, erledigt: 0, abschliessen: 0 }; getan = []; migration = false; stopp = false; _bancGestenLeeren(); vernetzungLeserKarteSetzen(() => true);
  gesteRegistrieren({ id: "p", text: "P", entwurf: () => ({}), ausfuehren: async (e) => { getan.push(e.n); if (e.n === 2) stopp = true; }, rueckgaengig: async () => {} });   // pendant le 2e ordre, quelqu'un pose le Stopp
  L = [1, 2, 3, 4, 5].map((n) => ({ id: "a" + n, geste: "p", ablauf: PLAN, status: "faellig", entwurf: { n } }));
  const ende = (k) => async ({ p_id, p_ok }) => { zahl[k] += 1; const a = L.find((x) => x.id === p_id); a.status = p_ok ? "ausgefuehrt" : "fehler"; return { ...a }; };
  P = { lesen: async () => L.filter((a) => a.status === "faellig").map((a) => ({ ...a })), stopp: async () => { zahl.stopp += 1; return { an: true, darf: true, gestoppt: stopp ? { plan: { seit: null, grund: null } } : {} }; },
    reservieren: async ({ p_id }) => { zahl.reservieren += 1; return migration ? (stopp ? { reserviert: false, grund: "stopp" } : { reserviert: true, marke: "m" + p_id }) : { fehler: true, code: "PGRST202" }; },
    erledigt: ende("erledigt"), abschliessen: ende("abschliessen") }; });

it("fonction absente : demandée une fois, pas cinq ; le Stopp posé au milieu arrête encore tout ce qui suit", async () => {
  const r = await faelligeAusfuehren({}, P);
  expect(getan).toEqual([1, 2]); expect(r).toMatchObject({ gelesen: 5, ausgefuehrt: 2, fehler: 0, angehalten: ["a3", "a4", "a5"] });
  expect(zahl).toEqual({ reservieren: 1, stopp: 5, erledigt: 2, abschliessen: 0 });
});
it("fonction présente : réservée pour chaque ordre, comme avant ; le Stopp du serveur arrête ce qui suit", async () => {
  migration = true; const r = await faelligeAusfuehren({}, P);
  expect(getan).toEqual([1, 2]); expect(r).toMatchObject({ ausgefuehrt: 2, angehalten: ["a3", "a4", "a5"] }); expect(zahl).toEqual({ reservieren: 5, stopp: 0, erledigt: 0, abschliessen: 2 });
});
it("la fonction arrive sur le serveur : après une minute elle est redemandée et sert", async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-24T10:00:00Z"));
  await auftragAusfuehren({ ...L[0] }, {}, P); expect(zahl.reservieren).toBe(1);
  migration = true; await auftragAusfuehren({ ...L[2] }, {}, P); expect(zahl).toMatchObject({ reservieren: 1, erledigt: 2 });
  vi.setSystemTime(new Date(Date.parse("2026-12-24T10:00:00Z") + RESERVIEREN_FEHLT_MS + 1));
  await auftragAusfuehren({ ...L[3] }, {}, P); expect(zahl).toMatchObject({ reservieren: 2, abschliessen: 1 });
});
it("d'autres portes ne gardent rien des premières ; un geste qui exige la réservation reste refusé sans elle", async () => {
  await auftragAusfuehren({ ...L[0] }, {}, P); const alt = P.reservieren, Q = { ...P, reservieren: (x) => alt(x) }; migration = true;
  await auftragAusfuehren({ ...L[2] }, {}, Q); expect(zahl).toMatchObject({ reservieren: 2, abschliessen: 1 });
  migration = false; gesteRegistrieren({ id: "q", text: "Q", reservieren: true, entwurf: () => ({}), ausfuehren: async () => { getan.push("q"); } });
  for (let i = 0; i < 2; i += 1) expect(await auftragAusfuehren({ id: "b", geste: "q", ablauf: PLAN, status: "faellig", entwurf: {} }, {}, P)).toMatchObject({ lief: false, grund: "vergeben", code: "PGRST202" });
  expect(getan).not.toContain("q");
});
