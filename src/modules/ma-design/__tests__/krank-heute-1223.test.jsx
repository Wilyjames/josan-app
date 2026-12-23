// Z5 (23.12.2026) : sa propre Krankmeldung sur Heute ; rien sans la clé, rien d'une autre personne.
import { afterEach, expect, it } from "vitest";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { KRANK_HEUTE_SCHALTER, krankAm, krankHeld, mitEigenerKrankmeldung } from "../krankHeute1223.jsx";
import { C2Krank } from "../../ma-einreichen/MaC2Einreichen.jsx";
import { heuteIso } from "../../../lib/dates.js";

const Z = new Date("2026-12-24T05:20:00+01:00"), K = { id: "k", typ: "krank", maId: "p1", name: "Probe Eins", von: "2026-12-24", bis: "2026-12-25", status: "eingereicht", erstellt: "2026-12-24T04:15:00.000Z" };
const an = () => schalterLeserSetzen(() => ({ [KRANK_HEUTE_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

it("AUS : la même liste, l'en-tête d'hier, un formulaire sans date", () => {
  const l = [K]; expect(mitEigenerKrankmeldung(l, "p1", "Probe Eins")).toBe(l); expect(krankHeld(l, "p1", "Probe Eins", Z)).toBeNull();
  expect(r(<C2Krank />)).not.toContain(heuteIso());
});
it("AN : la sienne qui attend compte pour lui ; ni celle d'un homonyme, ni un refus, ni un Urlaub", () => {
  an(); const st = (x, id = "p1") => mitEigenerKrankmeldung([{ ...K, ...x }], id, "Probe Eins")[0].status;
  expect(st({})).toBe("genehmigt"); expect(st({}, "p9")).toBe("eingereicht"); expect(st({ status: "abgelehnt" })).toBe("abgelehnt"); expect(st({ typ: "urlaub" })).toBe("eingereicht");
  expect(mitEigenerKrankmeldung(null, "p1", "x")).toBeNull();
});
it("AN : en attente, puis confirmée ; hors de la période ou retirée, rien", () => {
  an(); const t = (x, z = Z) => { const e = krankHeld([{ ...K, ...x }], "p1", "Probe Eins", z); return e ? r(e) : null; };
  expect(t({})).toMatch(/Krank gemeldet.*bestätigt noch und plant um/); expect(t({})).toContain("Gesendet um ");
  expect(t({ status: "genehmigt" })).toContain("Du musst heute nicht zur Schicht.");
  expect(t({ status: "storniert" })).toBeNull(); expect(t({}, new Date("2026-12-26T05:20:00+01:00"))).toBeNull();
  expect(krankAm([K, { ...K, id: "z", status: "genehmigt" }], "p1", "Probe Eins", Z).bestaetigt).toBe(true);
  expect(r(<C2Krank />)).toContain(heuteIso());
});
