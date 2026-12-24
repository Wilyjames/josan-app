// MA-1 · 24.12.2026 — J9 : une Krankmeldung encore sur le téléphone n'est pas « Gesendet » ; et la date d'une Schicht verschoben se lit 27.12.2026.
import { afterEach, describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
let wartet = false;
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), zeileWartet: (k, id, liste) => wartet && k === "state:antraege" && !liste && id === "k1" }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { KRANK_HEUTE_SCHALTER, krankHeld } from "../../modules/ma-design/krankHeute1223.jsx";
import { meldungFuer, nurEigenes } from "../../modules/v2/ansicht/terrain/maModell.js";

const Z = new Date("2026-12-24T09:40:00+01:00"), K = { id: "k1", typ: "krank", maId: "p1", name: "Probe Eins", von: "2026-12-24", bis: "2026-12-25", status: "eingereicht", erstellt: "2026-12-24T08:33:00.000Z" };
const text = (x = {}, nacht = false) => renderToStaticMarkup(krankHeld([{ ...K, ...x }], "p1", "Probe Eins", Z, nacht)).replace(/<[^>]*>/g, " ");
afterEach(() => { wartet = false; schalterLeserSetzen(null); });

describe("Heute, « Krank gemeldet »", () => {
  for (const nacht of [false, true]) it(`encore sur le téléphone : « wartet auf Netz » ; partie : la phrase d'avant (${nacht ? "nuit en cours" : "jour"})`, () => {
    schalterLeserSetzen(() => ({ [KRANK_HEUTE_SCHALTER]: "an" })); wartet = true;
    expect(text({}, nacht)).toContain("wartet auf Netz, die Einsatzleitung weiß es noch nicht"); expect(text({}, nacht)).not.toMatch(/Gesendet um|bestätigt noch/);
    wartet = false; expect(text({}, nacht)).toContain("Die Einsatzleitung bestätigt noch und plant um."); expect(text({}, nacht)).not.toContain("wartet auf Netz");
  });
  it("confirmée : rien n'attend", () => { schalterLeserSetzen(() => ({ [KRANK_HEUTE_SCHALTER]: "an" })); wartet = true; expect(text({ status: "genehmigt" })).toContain("Du musst heute nicht zur Schicht."); });
});

describe("« Was sich für dich geändert hat »", () => {
  const satz = (a) => meldungFuer(nurEigenes({ id: "x", datum: "2026-12-25", uhrzeit: "07:00-15:00", status: "geaendert", aenderungen: [a] })).satz;
  it("la date en allemand", () => { const s = satz({ feld: "Datum", alt: "2026-12-27", neu: "2026-12-25" }); expect(s).toContain("Datum 27.12.2026 → 25.12.2026"); expect(s).not.toMatch(/\d{4}-\d{2}/); });
  it("les autres champs mot pour mot", () => expect(satz({ feld: "Baustelle", alt: "2026-12-27", neu: "Testdorf" })).toContain("Baustelle 2026-12-27 → Testdorf"));
});
