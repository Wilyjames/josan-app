// C2-KONZEPT-RECHTE P2 (22.12.2026) — le journal des lectures depuis le bâtiment « Verwaltung ». Données INVENTÉES, aucun réseau.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../../../../../supabase.js", () => ({ supabase: null }));
import { akteurLeserSetzen } from "../../../../../../lib/akteurKarte.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { empreinte } from "../../../../../../lib/navigation/adresse.js";
import { SENSIBLE_ANSICHTEN } from "../../../../../../lib/lesejournal1222.js";
import { PIEDS, piedFuer } from "../../../innenPied1221.js";
import * as PIED from "../../../pied1221/lesejournal.js";
import { JournalOrt } from "../JournalOrt.jsx";
const KEY = "concept:v2_lesejournal_1222";
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const zeile = (o) => ({ am: "2026-12-22T09:17:00Z", konto: "k", wer: "leitung@bank.test", profil: "chefin", art: null, objekt: null, ...o });
const START = { zeilen: [zeile({ ansicht: "bestaetigungen", art: "person", objekt: empreinte("m1") }), ...SENSIBLE_ANSICHTEN.map((ansicht) => zeile({ ansicht }))], mehr: false, monate: null, seit: null };
const html = (p) => renderToStaticMarkup(<JournalOrt supabase={null} start={START} mitarbeiter={[{ id: "m1", name: "Erika Muster" }]} {...p} />);

describe("journal des lectures dans la ville", () => {
  it("AUS : aucun pied ; AN : seulement « Verwaltung »", async () => {
    expect(PIEDS).toContain(PIED);
    for (const w of ["aus", null, "ein"]) { schalterLeserSetzen(() => ({ [KEY]: w })); expect(piedFuer("prof.verwaltung")).toBe(null); }
    schalterLeserSetzen(() => ({ [KEY]: "an" })); expect(piedFuer("prof.verwaltung").pied).toBe(PIED); expect(piedFuer("prof.master")).toBe(null); expect(await PIED.laden()).toBe(JournalOrt);
  });
  it("qui, quoi, quand ; chaque écran sensible par son nom de menu, jamais un code", () => {
    const h = html({ darf: true }); expect(h).toContain("Personalakte: Erika Muster"); expect(h).toContain("22.12.2026, 10:17"); expect(h).toContain("Nie löschen"); expect(h).not.toMatch(/Ansicht [a-z]/); expect(h).not.toMatch(/<select/);
  });
  it("sans le droit : une phrase, aucun compte", () => {
    akteurLeserSetzen(() => ({ name: "Bank", drole: "verwaltung" })); expect(html()).not.toContain("leitung@"); expect(html()).toContain("Geschäftsführung");
    akteurLeserSetzen(() => ({ name: "Bank", drole: "chefin" })); expect(html()).toContain("leitung@bank.\u2060test");
  });
});
