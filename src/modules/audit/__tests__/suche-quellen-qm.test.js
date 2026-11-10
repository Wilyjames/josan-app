// 09.11.2026 · SUCHE-MODULE L6 — banc de la source de recherche de la QM-Übersicht.
import { describe, it, expect } from "vitest";
import { qmSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const f1 = { id: "f-1", text: "Nachweis läuft ab", baustelle: "Karlsruhe Hbf", person: "Bertil Bornemann" };
const lage = {
  raeume: [{ wort: "Einsatzbereitschaft", fakten: [f1] }, { wort: "Datenqualität", fakten: [f1, { id: "f-2", text: "Korrektur gemeldet" }] }],
  ohnePhase: [{ id: "f-3", text: "Neue Regel", baustelle: "BÜ Wiesloch" }, { text: "ohne id" }],
};
const geoeffnet = [];
const q = qmSuchQuellen({ lage, oeffnen: (k) => geoeffnet.push(k) });

describe("SUCHE-MODULE L6 · source QM", () => {
  it("lire : chaque fait une fois, espaces puis « ohne Phase » ; rien sans lecture", () => {
    expect(q[0].lesen().map((x) => x.e.id)).toEqual(["f-1", "f-2", "f-3"]);
    expect(qmSuchQuellen({ lage: null })[0].lesen()).toEqual([]);
  });
  it("champs : phrase, Baustelle, personne, espace", () => {
    expect(modulSuchen(q, "bornemann")[0].treffer[0].schluessel).toBe("qm:f-1");
    expect(modulSuchen(q, "wiesloch")[0].treffer[0].schluessel).toBe("qm:f-3");
    expect(modulSuchen(q, "datenqualitat")[0].treffer[0].schluessel).toBe("qm:f-2");
  });
  it("ouvrir : la ligne du fait", () => {
    const t = modulSuchen(q, "korrektur")[0].treffer[0]; t.quelle.oeffnen(t.objekt);
    expect(geoeffnet).toEqual(["qm:f-2"]);
  });
});
