// Z5 (23.12.2026, fahrgemeinschaft:handfahrten_heute_1223) — « Neue Fahrt » du bureau dans Heute et dans le Plan. DONNÉES INVENTÉES.
import { afterEach, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { HANDFAHRTEN_HEUTE, useMitHandfahrten } from "../handfahrtenHeute1223.js"; import { handAlsFg, mitHandfahrten } from "../handfahrten1223.js";
import { FAHRG_QK, fahrgemeinschaftRepository } from "../repository.js";
import { fgDerSchicht } from "../../maHeute/logic.js";
import SchichtFahrgemeinschaft from "../../maHeute/components/SchichtFahrgemeinschaft.jsx";

const H = "2026-12-24", B = "Probe Gbf";
const FAHRT = { id: "f1", datum: H, baustelle: B, zielOrt: "Probe Lager", abfahrtOrt: "Hof Probe", abfahrtZeit: "05:30", fahrerId: "p1", fahrerName: "Probe Eins", fahrzeugId: "bus", mitfahrer: [{ maId: "p2", name: "Probe Zwei" }] };
const FG = { id: "g1", status: "Bestätigt", datum: H, baustelle: B, fahrer: { maId: "p1", name: "Probe Eins" }, mitfahrer: [{ maId: "p2", name: "Probe Zwei" }] };
const an = () => schalterLeserSetzen(() => ({ [HANDFAHRTEN_HEUTE]: "an" }));
afterEach(() => { schalterLeserSetzen(null); vi.restoreAllMocks(); });

it("la Fahrt saisie à la main se trouve comme une confirmée : passager, conducteur, personne d'autre", () => {
  const l = mitHandfahrten([], [FAHRT]);
  expect(fgDerSchicht(l, { maId: "p2", datum: H, baustelle: B })).toMatchObject({ binFahrer: false, zugesagt: false, fg: { hand: true, abfahrtZeit: "05:30", treffpunkt: "Hof Probe", fahrer: { name: "Probe Eins" } } });
  expect(fgDerSchicht(l, { maId: "p1", datum: H, baustelle: B }).binFahrer).toBe(true);
  expect(fgDerSchicht(l, { maId: "p3", datum: H, baustelle: B })).toBe(null);
  expect(fgDerSchicht(l, { maId: "p2", datum: "2026-12-25", baustelle: B })).toBe(null);
});
it("même conducteur, même jour : une seule voiture, la confirmée gagne ; une refusée ne cache rien ; supprimée ou finie : rien", () => {
  expect(mitHandfahrten([FG], [FAHRT])).toEqual([FG]);
  expect(mitHandfahrten([{ ...FG, status: "Abgelehnt" }], [FAHRT])).toHaveLength(2);
  expect(mitHandfahrten([{ ...FG, fahrer: { maId: "p9", name: "Probe Eins" } }], [FAHRT])).toHaveLength(2);
  expect(mitHandfahrten([], [{ ...FAHRT, geloescht: true }, { ...FAHRT, id: "f2", durchgefuehrt: true }])).toEqual([]);
  expect(mitHandfahrten(undefined, undefined)).toEqual([]);
  expect(handAlsFg({ id: "x" })).toMatchObject({ id: "hand:x", mitfahrer: [], baustelle: "" });
});
const probe = (daten) => { const qc = new QueryClient(); if (daten) qc.setQueryData(FAHRG_QK, daten); let raus; const P = () => { raus = useMitHandfahrten([FG]); return null; };
  renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(P))); return raus; };
it("la clé de cache est celle du bureau", () => { expect(FAHRG_QK).toEqual(["fahrgemeinschaft"]); });
it("AUS : la liste reçue, la même, rien de lu ; AN, pas encore lu : on le sait ; AN, lu : les deux", () => {
  const lies = vi.spyOn(fahrgemeinschaftRepository, "liste");
  expect(probe([{ ...FAHRT, fahrerId: "p7", fahrerName: "Probe Sieben" }])).toEqual([[FG], true]); expect(lies).not.toHaveBeenCalled();
  an(); expect(probe(null)).toEqual([[FG], false]);
  expect(probe([{ ...FAHRT, fahrerId: "p7", fahrerName: "Probe Sieben" }])[0].map((x) => x.id)).toEqual(["g1", "hand:f1"]);
});
it("dans la Schicht : conducteur et heure, sans « Ich komme » (rien à confirmer) ; AUS : rien", () => {
  const malen = () => { const qc = new QueryClient(); qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); qc.setQueryData(FAHRG_QK, [FAHRT]);
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(SchichtFahrgemeinschaft, { me: { id: "p2" }, name: "Probe Zwei", datum: H, baustelle: B }))); };
  expect(malen()).toBe("");
  an(); const h = malen(); expect(h).toContain("Fahrer: Probe Eins"); expect(h).toContain("05:30"); expect(h).not.toContain("Ich komme");
});
