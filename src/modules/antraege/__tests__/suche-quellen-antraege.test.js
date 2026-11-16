// 09.11.2026 · SUCHE-MODULE L5 — banc des sources de recherche des Anträge (Tausch, Vorschuss).
import { describe, it, expect } from "vitest";
import { antragSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const antraege = [
  { id: "t-1", typ: "tausch", name: "Jonas Becker", zielMitarbeiterId: "m-2", grund: "Arzttermin", status: "beantragt" },
  { id: "v-1", typ: "vorschuss", name: "Mehmet Yilmaz", betrag: 250, status: "genehmigt" },
  { id: "v-2", typ: "vorschuss", name: "Geheim", betrag: 99, status: "beantragt" },
];
const geoeffnet = [];
const q = antragSuchQuellen({ antraege, typen: ["tausch", "vorschuss"], label: { kollege: (a) => (a.zielMitarbeiterId === "m-2" ? "Anna Kurz" : "") }, oeffnen: (k) => geoeffnet.push(k) });

describe("SUCHE-MODULE L5 · sources Anträge", () => {
  it("lire : un groupe par type visible", () => {
    expect(q.map((x) => x.id)).toEqual(["tausch", "vorschuss"]);
    expect(q[1].lesen()).toHaveLength(2);
    expect(antragSuchQuellen({ antraege, typen: ["tausch"] })[0].lesen()).toHaveLength(1);
  });
  it("champs : nom, collègue, motif, statut, montant", () => {
    expect(modulSuchen(q, "anna kurz")[0].treffer[0].schluessel).toBe("antrag:t-1");
    expect(modulSuchen(q, "arzttermin")[0].id).toBe("tausch");
    expect(modulSuchen(q, "250,00")[0].treffer[0].schluessel).toBe("antrag:v-1");
    expect(modulSuchen(q, "genehmigt")[0].gesamt).toBe(1);
  });
  it("ouvrir : la carte", () => {
    const t = modulSuchen(q, "yilmaz")[0].treffer[0]; t.quelle.oeffnen(t.objekt);
    expect(geoeffnet).toEqual(["antrag:v-1"]);
  });
});
