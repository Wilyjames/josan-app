// 09.11.2026 · SUCHE-MODULE L5 — banc des sources de recherche des Abwesenheiten (lire / champs / ouvrir).
import { describe, it, expect } from "vitest";
import { abwesenheitSuchQuellen, abwSchluessel } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const liste = {
  urlaub: [{ antragId: "a-1", name: "Jonas Becker", von: "2026-11-02", bis: "2026-11-06", tage: 5, quelle: "Antrag", status: "vorbei" }],
  krank: [{ antragId: "a-2", name: "Mehmet Yilmaz", von: "2026-11-09", bis: "2026-11-11", quelle: "AU", status: "aktiv" }],
  abwesend: [],
  nichtVerfuegbar: [{ name: "Jonas Becker", von: "2026-12-01", bis: "2026-12-01", status: "kommend" }, { name: "", von: "2026-12-02" }],
};
const geoeffnet = [];
const q = abwesenheitSuchQuellen({ liste, oeffnen: (k) => geoeffnet.push(k) });

describe("SUCHE-MODULE L5 · sources Abwesenheiten", () => {
  it("lire : les quatre familles, sans ligne sans nom", () => {
    expect(q.map((x) => x.id)).toEqual(["urlaub", "krank", "abwesend", "nichtVerfuegbar"]);
    expect(q[3].lesen()).toHaveLength(1);
  });
  it("champs : nom, date allemande, quelle, statut — y compris le passé", () => {
    expect(modulSuchen(q, "becker").map((g) => g.id)).toEqual(["urlaub", "nichtVerfuegbar"]);
    expect(modulSuchen(q, "09.11.2026")[0].treffer[0].schluessel).toBe("abw:krank:a-2");
    expect(modulSuchen(q, "vorbei")[0].id).toBe("urlaub");
  });
  it("ouvrir : la clé de la ligne, la même que l'écran pose", () => {
    for (const w of ["yilmaz", "kommend"]) { const t = modulSuchen(q, w)[0].treffer[0]; t.quelle.oeffnen(t.objekt); }
    expect(geoeffnet).toEqual(["abw:krank:a-2", abwSchluessel("nichtVerfuegbar", liste.nichtVerfuegbar[0])]);
    expect(geoeffnet[1]).toBe("abw:nichtVerfuegbar:Jonas Becker|2026-12-01");
  });
});
