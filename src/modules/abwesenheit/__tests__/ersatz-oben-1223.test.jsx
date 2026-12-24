// Z5 (23.12.2026) : heute und morgen ohne Besetzung, ganz oben ; « Ersatz suchen » mène à la Ersatzkette.
import { afterEach, expect, it, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { ERSATZ_OBEN_SCHALTER, ersatzDringend, ersatzZiel, offeneErsatzSchichten } from "../ersatzSchichten.js";
import { ErsatzOben } from "../components/ErsatzSuchenLinks.jsx";

const H = "2026-12-24", N = ["Probe Zwei", "Probe Eins"];
const w = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Probestadt"), mat: [],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 6 ? "07:00 - 15:00" : "", kunde: d < 6 ? "Probekunde" : "", anr: "", status: "" })),
  pers: N.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ gemeldet: d < 6 ? n : "", abgerechnet: "", funktion: "100 SI", auto: "" })) })) }] };
const a = (x = {}) => ({ id: "a1", typ: "krank", status: "genehmigt", name: "Probe Eins", von: "2026-12-22", bis: "2026-12-26", ...x });
const p = (x = {}) => ({ antraege: [a()], einsaetze: allEinsaetze({ weeks: [w] }), wochen: [w], heute: H, ...x });
const an = () => schalterLeserSetzen(() => ({ [ERSATZ_OBEN_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

it("aujourd'hui et demain seulement, avec la ligne de la personne ; ni en attente, ni refusé, ni deux fois", () => {
  const l = ersatzDringend(p()); expect(l.map((s) => [s.datum, s.tag, s.bi, s.pi])).toEqual([[H, 3, 0, 1], ["2026-12-25", 4, 0, 1]]);
  for (const status of ["eingereicht", "abgelehnt", "storniert"]) expect(ersatzDringend(p({ antraege: [a({ status })] }))).toEqual([]);
  expect(ersatzDringend(p({ antraege: [a(), a({ id: "a2", von: H, bis: H })] }))).toHaveLength(2);
});
it("le but : la Kette seulement clé AN, absence confirmée et ligne sûre ; sinon la Baustelle d'hier", () => {
  const [s] = offeneErsatzSchichten({ antrag: a(), einsaetze: p().einsaetze, wochen: [w], heute: H }), alt = { view: "plan", weekTag: w.tag, bi: 0 };
  expect(ersatzZiel(a(), s)).toEqual(alt); an();
  expect(ersatzZiel(a(), s)).toEqual({ ...alt, ersatz: { d: 3, pi: 1 } });
  expect(ersatzZiel(a({ status: "eingereicht" }), s)).toEqual(alt); expect(ersatzZiel(a(), { ...s, pi: null })).toEqual(alt);
});
it("la bande : AUS rien ; AN deux lignes et deux boutons ; sans le plan ou sans besoin, rien", () => {
  const zeig = (x) => r(h(ErsatzOben, p({ oeffneZiel: vi.fn(), ...x })));
  expect(zeig()).toBe(""); an();
  const t = zeig(); expect(t).toContain("2 Schichten brauchen Ersatz"); expect(t).toContain("heute, 07:00 - 15:00 · Probestadt · Probe Eins"); expect(t.split("<button")).toHaveLength(3);
  expect(zeig({ oeffneZiel: null })).toBe(""); expect(zeig({ antraege: [] })).toBe("");
});
