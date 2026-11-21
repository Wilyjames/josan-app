// ============================================================
//  n°156b (nuit 21.11.2026, M8.personal ; OUI M3 7d1p) — LA KRANKMELDUNG ÉCRIT SES DATES À L'ALLEMANDE.
//  MaC2Antrag.jsx:78 composait le détail « Krank 2026-12-07 – 2026-12-09 · Arzt » (ISO) ; la recherche du
//  Mitarbeiter (MaSearch.jsx:86) le montrait nu. Sous la clé NEUVE `einreichen:krank_datum_de_1121` (AUS) :
//  à la création « Krank 07.12.2026 – 09.12.2026 · Arzt » ; les anciennes se MONTRENT en DE dans la recherche,
//  sans rien réécrire. La file (warteschlange.js:216) ne double pas la période avec un détail DE.
//  Vrai MaC2Antrag (crochets React remplacés, modèle rev1111-antrag-h1-h2-h4). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";

vi.mock("react", async (orig) => {
  const echt = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, () => {}];
  const useRef = (v) => ({ current: v });
  const useEffect = () => {};
  return { ...echt, default: { ...echt, useState, useRef, useEffect }, useState, useRef, useEffect };
});
const { default: MaC2Antrag } = await import("../../modules/ma-einreichen/MaC2Antrag.jsx");
const { maSuchTreffer } = await import("../../components/MaSearch.jsx");
const { anfragenWarteschlange } = await import("../../modules/mitteilungen/warteschlange.js");

const SCHALTER = "einreichen:krank_datum_de_1121";
const formulaire = (werte) => ({ querySelector: (sel) => (sel === "#wf-file" ? { files: [] } : (sel.slice(1) in werte ? { value: werte[sel.slice(1)] } : null)) });
async function krankSenden(werte) {
  const onSubmit = vi.fn(async () => {});
  await MaC2Antrag({ typ: "krank", onClose: () => {}, onSubmit }).props.children.props.onSenden(formulaire(werte));
  expect(onSubmit).toHaveBeenCalledTimes(1);
  return onSubmit.mock.calls[0][1];
}
const ALT = { id: "a-n156b", typ: "krank", name: "Probe Eins", maId: "ma-n156b", status: "eingereicht", von: "2026-12-07", bis: "2026-12-09", detail: "Krank 2026-12-07 – 2026-12-09 · Arzt" };
const suche = (q) => maSuchTreffer({ q, name: "Probe Eins", meId: "ma-n156b", antraege: [ALT] }).filter((t) => t.tab === "antr").map((t) => t.sub);

afterEach(() => _readFromFuerBank(null));

describe("n°156b · clé « an »", () => {
  beforeEach(() => _readFromFuerBank({ [SCHALTER]: "an" }));
  it("création : « Krank 07.12.2026 – 09.12.2026 · Arzt » ; un seul jour : « Krank 07.12.2026 » ; von/bis restent ISO", async () => {
    const p = await krankSenden({ "wf-von": "2026-12-07", "wf-bis": "2026-12-09", "wf-bem": "Arzt" });
    expect(p.detail).toBe("Krank 07.12.2026 – 09.12.2026 · Arzt");
    expect([p.von, p.bis]).toEqual(["2026-12-07", "2026-12-09"]);
    expect((await krankSenden({ "wf-von": "2026-12-07", "wf-bis": "" })).detail).toBe("Krank 07.12.2026");
  });
  it("recherche du Mitarbeiter : l'ANCIENNE Krankmeldung (ISO au magasin) se montre en DE, l'objet n'est pas réécrit", () => {
    expect(suche("krank")).toHaveLength(1);
    expect(suche("krank")[0]).toContain("Krank 07.12.2026 – 09.12.2026 · Arzt");
    expect(suche("krank").join()).not.toMatch(/2026-12-0/);
    expect(ALT.detail).toBe("Krank 2026-12-07 – 2026-12-09 · Arzt");
  });
});

describe("n°156b · la file (warteschlange.js:216) ne double pas la période, détail ISO ou DE", () => {
  const zeile = (detail) => anfragenWarteschlange({ drole: "chefin", ansichten: ["antr"], quellen: { antraege: [{ ...ALT, detail }] }, jetzt: new Date("2026-12-01T09:00:00Z") }).zeilen
    .find((z) => z.id === "antrag:" + ALT.id);
  it("ancien (ISO) et nouveau (DE) → la même ligne, la période dite une fois", () => {
    const iso = zeile("Krank 2026-12-07 – 2026-12-09 · Arzt"), de = zeile("Krank 07.12.2026 – 09.12.2026 · Arzt");
    expect(iso && iso.detail).toBe("Krank 07.12.2026 – 09.12.2026 · Arzt");
    expect(de && de.detail).toBe(iso.detail);
  });
});

describe("n°156b · TÉMOIN — clé ÉTEINTE : aujourd'hui, octet pour octet", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`clé ${name} → création ISO, recherche nue`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [SCHALTER]: wert });
      expect((await krankSenden({ "wf-von": "2026-12-07", "wf-bis": "2026-12-09", "wf-bem": "Arzt" })).detail).toBe("Krank 2026-12-07 – 2026-12-09 · Arzt");
      expect((await krankSenden({ "wf-von": "2026-12-07", "wf-bis": "" })).detail).toBe("Krank 2026-12-07");
      expect(suche("krank").join()).toContain("Krank 2026-12-07 – 2026-12-09 · Arzt");
    });
});
