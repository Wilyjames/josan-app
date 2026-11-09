// 09.11.2026 · SUCHE-MODULE L5 — banc de la source de recherche de la Durchführung.
import { describe, it, expect } from "vitest";
import { durchfuehrungSuchQuellen, dfSchluessel } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const zeilen = [
  { name: "Jonas Becker", schichtKey: "0-1-n", tag: 1, baustelle: "Bahnhof Bruchsal", uhrzeit: "07.00-15.00", status: "offen" },
  { name: "Mehmet Yilmaz", schichtKey: "0-2-n", tag: 2, baustelle: "Karlsruhe Hbf", status: "nicht_durchgefuehrt" },
  { name: "", schichtKey: "x" },
];
const geoeffnet = [];
const q = durchfuehrungSuchQuellen({ zeilen, label: { status: (x) => ({ offen: "offen", nicht_durchgefuehrt: "nicht durchgeführt" }[x] || x), tag: (z) => ["Mo", "Di", "Mi"][z.tag] }, oeffnen: (k) => geoeffnet.push(k) });

describe("SUCHE-MODULE L5 · source Durchführung", () => {
  it("lire : toutes les Schichten nommées, constatées ou non", () => {
    expect(q[0].lesen()).toHaveLength(2);
  });
  it("champs : nom, Baustelle, jour, horaire, statut", () => {
    expect(modulSuchen(q, "bruchsal")[0].treffer[0].schluessel).toBe("df:Jonas Becker|0-1-n");
    expect(modulSuchen(q, "nicht durchgefuhrt")[0].treffer[0].objekt.name).toBe("Mehmet Yilmaz");
    expect(modulSuchen(q, "07.00")[0].gesamt).toBe(1);
  });
  it("ouvrir : la clé de la carte", () => {
    const t = modulSuchen(q, "yilmaz")[0].treffer[0]; t.quelle.oeffnen(t.objekt);
    expect(geoeffnet).toEqual([dfSchluessel(zeilen[1])]);
  });
});
