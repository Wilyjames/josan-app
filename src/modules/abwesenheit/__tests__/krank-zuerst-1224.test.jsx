// A1 (24.12.2026, antraege:krank_zuerst_1224) : une Krankmeldung pour aujourd'hui passe en premier, le haut de la page et la Lage la disent. Tout est inventé.
import { afterEach, expect, it, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { ERSATZ_OBEN_SCHALTER, KRANK_ZUERST_SCHALTER, ersatzLage, krankWartet, krankZuerst } from "../ersatzSchichten.js";
import { ErsatzOben } from "../components/ErsatzSuchenLinks.jsx";
import { dispoErledigen, ersatzZuerst } from "../../../lib/smart/startTag.js";
import { absageLeser, absageText } from "../../smart/absageHeute.js";

const H = "2026-12-24", N = ["Probe Zwei", "Probe Eins"];
const block = (uhrzeit, name, ort) => ({ titles: Array(7).fill(ort), mat: [], days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 6 ? uhrzeit : "", kunde: d < 6 ? "Probekunde" : "", anr: "", status: "" })),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => ({ gemeldet: d < 6 ? name : "", abgerechnet: "", funktion: "100 SI", auto: "" })) }] });
const w = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [block("07:00 - 15:00", N[0], "Probestadt"), block("06:00 - 14:00", N[1], "Übungsort")] };
const x = { einsaetze: allEinsaetze({ weeks: [w] }), wochen: [w], heute: H };
const A = (id, name, y = {}) => ({ id, typ: "krank", status: "eingereicht", name, maId: `m-${id}`, von: H, bis: H, erstellt: "2026-12-24T04:30:00.000Z", ...y });
const liste = [A("a", N[0]), A("u", N[0], { typ: "urlaub", von: "2027-01-04", bis: "2027-01-08" }), A("b", N[1]), A("s", N[1], { von: "2027-01-11", bis: "2027-01-12" })];
const an = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((s) => [s, "an"])));
afterEach(() => schalterLeserSetzen(null));

it("AUS : la même liste, le même objet ; AN : aujourd'hui d'abord, par heure de début, le reste dans son ordre", () => {
  expect(krankZuerst(liste, x)).toBe(liste); an(KRANK_ZUERST_SCHALTER);
  expect(krankZuerst(liste, x).map((a) => a.id)).toEqual(["b", "a", "u", "s"]);
  const fertig = liste.map((a) => ({ ...a, status: "genehmigt" })); expect(krankZuerst(fertig, x)).toBe(fertig);
  expect(krankWartet({ ...x, antraege: liste }).map((s) => s.uhrzeit)).toEqual(["06:00 - 14:00", "07:00 - 15:00"]);
});
it("en haut : ce qui attend, puis ce qui a besoin d'Ersatz ; sans la clé, rien de plus qu'hier", () => {
  const zeig = (antraege) => r(h(ErsatzOben, { ...x, antraege, oeffneZiel: vi.fn() })).replace(/<[^>]+>/g, " ");
  an(ERSATZ_OBEN_SCHALTER); expect(zeig(liste)).toBe(""); an(ERSATZ_OBEN_SCHALTER, KRANK_ZUERST_SCHALTER);
  const t = zeig([...liste.slice(0, 2), A("b", N[1], { status: "genehmigt" })]);
  expect(t).toMatch(/Krank gemeldet, noch nicht bestätigt\s*:\s*1\s+Schicht/); expect(t).toContain("Zur Krankmeldung"); expect(t).toContain("1 Schicht braucht Ersatz"); expect(t).toContain("Ersatz suchen");
});
it("la Lage : « Absage gemeldet 05:30 », sans nommer la maladie ; pas sans la clé, pas sans le droit d'ouvrir les Anträge, pas un autre jour", () => {
  const e = { id: "e", maId: "m-b", baustelle: "Übungsort" }, d = new Date("2026-12-24T10:00:00Z"), p = { msgs: [], drole: "einsatzleiter", erlaubt: ["msgs", "antr"], antraege: liste };
  expect(absageLeser(p)(e, d)).toBe(null); an(KRANK_ZUERST_SCHALTER);
  expect(absageText([absageLeser(p)(e, d)])).toBe("Absage gemeldet 05:30");
  expect(absageLeser({ ...p, erlaubt: ["msgs"] })(e, d)).toBe(null); expect(absageLeser({ ...p, erlaubt: [] })).toBe(null);
  expect(absageLeser(p)(e, new Date("2026-12-25T10:00:00Z"))).toBe(null);
  expect(absageLeser({ ...p, antraege: liste.map((a) => ({ ...a, status: "genehmigt" })) })(e, d)).toBe(null);
  expect(absageLeser({ ...p, antraege: liste.map((a) => ({ ...a, typ: "abwesend" })) })(e, d)).toBe(null);
});
it("la Lage, « Jetzt erledigen » : « Ersatz suchen » d'abord, avec l'heure, le lieu et la personne ; pas sans la clé", () => {
  const ersatz = () => ersatzLage({ ...x, einsaetze: () => x.einsaetze, antraege: [...liste.slice(0, 2), A("b", N[1], { status: "genehmigt" })] }), zeilen = () => ersatzZuerst(dispoErledigen({ bestaetigung: { schichten: 4, leute: 2, abgelehnt: 1 }, antraegeOffen: 2 }), ersatz());
  expect(ersatz()).toBe(null); expect(zeilen()[0].id).toBe("bestaetigung"); an(KRANK_ZUERST_SCHALTER);
  expect(zeilen()[0]).toMatchObject({ id: "ersatz", view: "antr", verb: "Ersatz suchen", zahl: 2, teile: [["heute, 06:00", "Übungsort"], [N[1], "fehlt"], ["+1", "weitere"]] });
  expect(ersatzLage({ ...x, antraege: [liste[1]] })).toBe(null);
});
