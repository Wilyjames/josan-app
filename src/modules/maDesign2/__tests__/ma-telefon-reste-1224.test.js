// MA-TELEFON 24.12.2026 — trois petits restes : le contrat sans Einsatz (G4), un seul mot avant 5 h (G3), le brouillon du Tank (K7).
import { describe, expect, it, vi } from "vitest";
const lage = vi.hoisted(() => ({ an: true }));
vi.mock("../../../data/backendFlag.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (k) => (k === "lohn:wochenstunden_vertrag_am" ? lage.an : o.schalterAn(k)) }; });
import { stundenkontoSoll } from "../../../lib/vertragsWochen.js";
import { vertragWechsel } from "../../../lib/vertrag.js";
import { mitVertragJetzt } from "../stunden/vertragJetzt.js";
import { grussWort } from "../../../lib/hotfixEntlasten1215.js";
import { kopfGruss } from "../../ma-design/kopfLogik.js";
import { formName } from "../../../lib/entwurfTelefon.js";

describe("« Vertrag … h/Woche » sans aucun Einsatz", () => {
  const alt = { id: "m1", vertrag: "vollzeit_168" }, ma = { ...alt, ...vertragWechsel(alt, "teilzeit_80", "2027-01-01") }, sd = {};
  const am = (tag) => mitVertragJetzt(stundenkontoSoll(sd, ma, [], 40), { sd, ma, jetzt: new Date(tag + "T12:00:00"), ziel: 40 });
  it("le 28.12. : encore l'ancien contrat ; la semaine d'après : le nouveau ; le Soll reste zéro", () => {
    const voll = stundenkontoSoll(sd, alt, [], 40).von, neu = stundenkontoSoll(sd, ma, [], 40).von;
    expect(voll).not.toBe(neu);
    expect(am("2026-12-28").von).toBe(voll); expect(am("2027-01-04").von).toBe(neu); expect(am("2026-12-28").sollMin).toBe(0);
  });
  it("dès qu'une semaine compte : rien ne change", () => { const sk = { wochen: 2, von: 18.5, bis: 40 }; expect(mitVertragJetzt(sk, { sd, ma, jetzt: new Date(), ziel: 40 })).toBe(sk); });
});
it("avant 5 h, l'entête et Heute disent le même mot", () => {
  expect(grussWort(new Date("2026-12-24T02:30:00Z"))).toBe("Schöne Nacht");
  expect(grussWort(new Date("2026-12-24T04:00:00Z"))).toBe("Guten Morgen");
  expect(grussWort(new Date("2026-12-24T21:00:00Z"))).toBe("Guten Abend");
  expect(String(JSON.stringify(kopfGruss(new Date("2026-12-24T02:30:00Z"))))).toContain("Schöne Nacht");
});
it("la demande de carburant porte un seul nom à toutes ses étapes", () => {
  expect(formName({ querySelector: (s) => (s === ".kfs" ? {} : null) }, "/ma/tank")).toBe("/ma/tank · Kraftstoff-Anfrage");
});
