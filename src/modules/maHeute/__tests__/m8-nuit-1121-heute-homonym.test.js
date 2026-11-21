// ============================================================
//  M8.planung · nuit 21.11.2026 — « HEUTE » MONTRAIT LA SCHICHT DE L'HOMONYME.
//
//  Deux fiches portent le même nom (ma-1 et ma-2). Le Plan du Mitarbeiter
//  (ma/MaPlan.jsx:206) ne garde, sous mae:client, que les cases de SA fiche
//  (`istMeineSchicht` : le maId de la case contre celui de la session).
//  « Heute » (`heuteSchichten`, `wocheMoSo`) filtrait par le NOM seul : ma-2
//  voyait la Schicht de ma-1 comme la sienne, avec son bouton de check-in, et
//  son vrai collègue homonyme manquait dans « Team ».
//  Sous mae:client AUS : rien ne change (le nom, comme avant).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const AN = { wert: true };
vi.mock("../../bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => AN.wert }));

import { emptyBlock } from "../../../lib/woche.js";
import { heuteSchichten, wocheMoSo } from "../logic.js";

const N = "Erfunden, Hans";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (maId, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: N, maId } : leer())) });
function kasten(titel, d, uhrzeit, maIds) {
  const b = emptyBlock();
  b.titles[d] = titel;
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Erfunden" };
  for (const id of maIds) b.pers.push(zeile(id, d));
  return b;
}
// mercredi 25.11.2026, 10:00 ; semaine du lundi 23.11
const JETZT = new Date(2026, 10, 25, 10, 0, 0);
const daten = (blocks) => ({ stammdaten: { mitarbeiter: [{ id: "ma-1", name: N }, { id: "ma-2", name: N }] },
  weeks: [{ tag: "23.11-29.11.26", monday: new Date(2026, 10, 23).toISOString(), blocks }] });

beforeEach(() => { AN.wert = true; });

describe("Heute — deux fiches du même nom (mae:client an)", () => {
  it("heuteSchichten ne rend que la Schicht de SA fiche", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    expect(heuteSchichten(d, N, "ma-2", JETZT).map((s) => s.baustelle)).toEqual(["ERFUNDEN-SUED"]);
    expect(heuteSchichten(d, N, "ma-1", JETZT).map((s) => s.baustelle)).toEqual(["ERFUNDEN-NORD"]);
  });

  it("l'homonyme du même Kasten est un collègue de l'équipe, pas moi", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1", "ma-2"])]);
    const meine = heuteSchichten(d, N, "ma-2", JETZT);
    expect(meine).toHaveLength(1);
    expect(meine[0].team.map((t) => t.name)).toEqual([N]);
  });

  it("wocheMoSo ne compte que SES Schichten du jour", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    const mi = wocheMoSo(d, N, JETZT, "ma-2").find((t) => t.idx === 2);
    expect(mi.schichten.map((s) => s.baustelle)).toEqual(["ERFUNDEN-SUED"]);
  });

  it("témoin : une case sans maId (import ancien) reste rendue par le nom", () => {
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [""])]);
    expect(heuteSchichten(d, N, "ma-2", JETZT)).toHaveLength(1);
  });

  it("témoin : mae:client AUS — le nom seul, comme avant", () => {
    AN.wert = false;
    const d = daten([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", ["ma-1"]), kasten("ERFUNDEN-SUED", 2, "14:00-22:00", ["ma-2"])]);
    expect(heuteSchichten(d, N, "ma-2", JETZT)).toHaveLength(2);
    expect(wocheMoSo(d, N, JETZT, "ma-2").find((t) => t.idx === 2).schichten).toHaveLength(2);
  });
});
