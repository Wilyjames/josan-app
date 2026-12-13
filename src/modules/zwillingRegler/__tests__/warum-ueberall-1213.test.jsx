// ============================================================
//  Z1-HF4 (13.12.2026) — contre-audit l. 208 : la bande Josan remonte au premier événement. Clé NEUVE
//  zwilling:warum_ueberall_1213. Monde INVENTÉ.
//   ① AUS : satzVon rend la phrase d'hier (aucun champ de plus) ; JosanSatz ouvert : aucun nœud neuf
//   ② AN : la phrase garde Schicht / chantier / heure de la source ; « Warum? » ouvert montre la chaîne vivante, le plus
//      ancien marqué « erstes Ereignis », sans répéter constat, cause, Frist ; aucun fait protégé
//   ③ rien de daté : « Erstes Ereignis: nicht bekannt »
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
import { satzVon } from "../../../lib/smart/beifahrer.js";
import WarumUeberall, { WARUM_UEBERALL_SCHALTER, warumZusatz } from "../conceptReste/WarumUeberall.jsx";

beforeEach(() => KARTE.an.clear());
const AUFGABE = { id: "schicht_unbestaetigt:s1", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", ursache: "Niemand hat bestätigt.",
  sid: "s1", baustelle: "Baustelle Nord", frist: "2026-12-15", beleg: { zeit: "2026-12-12T08:00:00Z" }, schwere: "orange" };
const FAKTEN = [
  { id: "ereignis:planaenderung:schicht:s1", regel: "planaenderung", objekt_ref: "s1", titel: "Planänderung", erste_am: "2026-12-10T07:00:00Z", quelle: "ereignis", herkunft: "planaenderung" },
  { id: "x", regel: "krankmeldung", objekt_ref: "s1", titel: "Krankmeldung", erste_am: "2026-12-09T07:00:00Z", geschuetzt: true },
];
const JETZT = "2026-12-13T10:00:00Z";

describe("l. 208 · Warum? jusqu'au premier événement dans la bande Josan", () => {
  it("① AUS : la phrase et le rendu d'hier", () => {
    const s = satzVon(AUFGABE);
    expect(s).not.toHaveProperty("sid");
    expect(s).not.toHaveProperty("beleg");
    expect(r(h(WarumUeberall, { s, fakten: FAKTEN, jetzt: JETZT }))).toBe("");
  });
  it("② AN : chaîne vivante, premier événement marqué, pas de fait protégé", () => {
    KARTE.an.add(WARUM_UEBERALL_SCHALTER);
    const s = satzVon(AUFGABE);
    expect(s).toMatchObject({ sid: "s1", baustelle: "Baustelle Nord", beleg: { zeit: "2026-12-12T08:00:00Z" } });
    const k = warumZusatz(s, { fakten: FAKTEN, jetzt: new Date(JETZT) });
    expect(k.map((x) => x.art)).not.toContain("fakt");
    expect(k.map((x) => x.art)).not.toContain("frist");
    expect(k.some((x) => x.erstes)).toBe(true);
    const html = r(h(WarumUeberall, { s, fakten: FAKTEN, jetzt: JETZT }));
    expect(html).toContain('data-anker="josan-warum-kette"');
    expect(html).toContain("erstes Ereignis");
    expect(html).not.toContain("Krankmeldung");
    expect(html).not.toMatch(/[a-z]+_[a-z_]+/);   // aucun code brut
  });
  it("③ rien de daté : dit, pas inventé", () => {
    KARTE.an.add(WARUM_UEBERALL_SCHALTER);
    const s = satzVon({ id: "a", regel: "aufgabe_ueberfaellig", text: "Aufgabe überfällig" });
    const html = r(h(WarumUeberall, { s, fakten: [], jetzt: JETZT }));
    expect(html).toContain("nicht bekannt");
  });
});
