// M9 (01.12.2026) · C24-3 — le client dit en clair le refus du plafond des déplacements (54000, 20261201000200).
//  Sous AUS, le serveur ne rend jamais 54000 sur gespraech_termin_verschieben : rien ne change. Les autres refus et
//  les autres portes gardent leur texte d'hier (le 54000 de la pose, « Zu viele Termine heute », reste générique).
import { describe, it, expect } from "vitest";
import * as gt from "../../modules/abwesenheit/gespraechTermin.js";

const rufe = [];
const client = (antwort) => ({
  auth: { getSession: async () => ({ data: { session: { user: { id: "00000000-0000-4000-8000-000000000001" } } } }) },
  rpc: async (fn, a) => { rufe.push([fn, a]); return antwort; },
});
const T = { id: "gs-g3c-1", antrag_id: "g3c-1", beginn: "2026-12-15T22:30:00+00:00", version: 6, eigene: true };
const EIN = { lokal: "2027-01-15T10:00" };

describe("C24-3 · le plafond des déplacements, côté écran", () => {
  it("54000 sur Verschieben : le texte du plafond, le code reste", async () => {
    const r = await gt.gespraechTerminVerschieben(T, EIN, { client: client({ data: null, error: { code: "54000", message: "intern xyz" } }) });
    expect(r).toEqual({ ok: false, fehler: gt.GESPRAECH_VERSCHIEBEN_GRENZE, code: "54000" });
    expect(r.fehler).toMatch(/5-mal verschoben/);
    expect(r.fehler).not.toMatch(/intern/);
    expect(rufe.at(-1)).toEqual(["gespraech_termin_verschieben", expect.objectContaining({ p_id: "gs-g3c-1", p_version: 6 })]);
  });

  it("les autres réponses de Verschieben : comme hier", async () => {
    expect(await gt.gespraechTerminVerschieben(T, EIN, { client: client({ data: 7, error: null }) })).toEqual({ ok: true, data: 7 });
    for (const [c, txt] of [["PT409", gt.gespraechTerminFehlerText({ code: "PT409" })], ["22023", gt.gespraechTerminFehlerText({ code: "22023" })], ["XX000", gt.gespraechTerminFehlerText(null)]])
      expect(await gt.gespraechTerminVerschieben(T, EIN, { client: client({ data: null, error: { code: c } }) })).toEqual({ ok: false, fehler: txt, code: c });
  });

  it("54000 ailleurs (Absagen, Bestätigen) : le texte générique d'hier", async () => {
    const e = { data: null, error: { code: "54000" } };
    expect((await gt.gespraechTerminAbsagen(T, { client: client(e) })).fehler).toBe(gt.gespraechTerminFehlerText({ code: "54000" }));
    expect((await gt.gespraechTerminBestaetigen(T, { client: client(e) })).fehler).toBe(gt.gespraechTerminFehlerText({ code: "54000" }));
    expect(gt.gespraechTerminFehlerText({ code: "54000" })).toBe("Termin konnte nicht gespeichert werden.");
  });
});
