// ============================================================
//  05.11.2026 · LAUF 4 — UNE SEMAINE ABSENTE DU SERVEUR GARDE SON TAG.
//
//  Mesuré au banc (course des 28 jours) : le 26.11 l'index nomme la semaine
//  30.11-06.12.26 sans qu'elle soit écrite. Le 30.11, la première Schicht
//  passe par writeWeekZusammengefuehrt : base = semaine fantôme (tag connu),
//  serveur = null. La fusion normalisait le serveur absent en `tag: ""`, y
//  lisait un changement du collègue et écrivait la semaine SANS tag. Toutes
//  les confirmations de la semaine (clé `${tag}_${name}`) se perdaient :
//  103 gestes « bestätigt » relus « offen ».
// ============================================================
import { describe, it, expect } from "vitest";
import { planZusammenfuehren } from "../planMerge.js";

const TAG = "30.11-06.12.26";
const MONDAY = new Date("2026-11-29T23:00:00.000Z");
const kasten = () => ({ addr: "", rechnr: "", titles: ["VT2609-B01 Frankfurt", "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i === 0 ? "06:00-18:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" })),
  pers: [] });

describe("planZusammenfuehren · semaine absente du serveur", () => {
  it("① base fantôme + serveur null : la semaine écrite porte son tag et son lundi", () => {
    const basis = { tag: TAG, monday: null, blocks: [] };
    const meins = { tag: TAG, monday: MONDAY, blocks: [kasten()] };
    const { ergebnis, konflikte } = planZusammenfuehren(basis, meins, null);
    expect(ergebnis.tag).toBe(TAG);
    expect(new Date(ergebnis.monday).toISOString()).toBe(MONDAY.toISOString());
    expect(ergebnis.blocks).toHaveLength(1);
    expect(konflikte).toEqual([]);
  });
  it("② sans base non plus : le tag de la page tient", () => {
    const { ergebnis } = planZusammenfuehren(null, { tag: TAG, monday: MONDAY, blocks: [kasten()] }, null);
    expect(ergebnis.tag).toBe(TAG);
  });
  it("③ un serveur qui EXISTE garde la main sur ce qu'il a changé (la règle à trois ne bouge pas)", () => {
    const basis = { tag: TAG, monday: MONDAY, blocks: [] };
    const server = { tag: TAG, monday: MONDAY, blocks: [kasten()] };
    const { ergebnis } = planZusammenfuehren(basis, { tag: TAG, monday: MONDAY, blocks: [] }, server);
    expect(ergebnis.tag).toBe(TAG);
    expect(ergebnis.blocks).toHaveLength(1);
  });
});
