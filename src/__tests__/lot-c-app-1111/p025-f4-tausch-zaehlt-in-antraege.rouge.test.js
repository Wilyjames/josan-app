// ROUGE VOULU jusqu'à l'application de la fiche P025-F4 dans src/legacy/App.jsx.
// P025-F4 (MAJEUR) — un Schicht-Tausch « zuständig: Einsatzleitung » ouvert n'était compté ni dans la pastille
// « Anträge » ni dans « Anträge entscheiden » de la Lage (seul state:antraege était lu) ; sans autre demande :
// « Keine Anträge offen ». Le banc EXÉCUTE la ligne `const openA=` d'App.jsx, entière, avec les vraies règles.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { siehtAltAntrag, kannBearbeiten, antragOffen, antragEntscheidetWirklich } from "../../modules/antraege/logic.js";
import { abwesenheitUnentschieden } from "../../modules/abwesenheit/logic.js";
import { dispoErledigen } from "../../lib/smart/startTag.js";

function zaehlen(drole, antraege, sonstige) {
  const z = zeile("const openA=antraege.filter(");
  const code = z.slice(0, z.indexOf("//", z.indexOf("const openA=")));
  const abfragen = [];
  const useQuery = (o) => { abfragen.push(o); return { data: o.enabled === false || sonstige === undefined ? undefined : { antraege: sonstige, checkins: [] } }; };
  const r = ausfuehren(`${code}\nreturn {openA, openAEnt};`, { antraege, drole, abwesenheitUnentschieden, seesAntrag: (a) => siehtAltAntrag(drole, a.typ), vorStichtag: () => false,
    antragEntscheidetWirklich, kannBearbeiten, antragOffen, useQuery, sonstigeAntraegeRepository: { uebersicht: async () => ({ antraege: sonstige || [], checkins: [] }) } });
  return { ...r, abfragen };
}
const TAUSCH = { id: "sa-1", mitarbeiterId: "ma-1", name: "MA 1", typ: "tausch", zielMitarbeiterId: "ma-2", kollegeAntwort: "ja", grund: "Termin", status: "beantragt", createdAt: "2026-11-10T08:00:00.000Z" };
const VORSCHUSS = { id: "sa-2", mitarbeiterId: "ma-1", name: "MA 1", typ: "vorschuss", status: "beantragt", createdAt: "2026-11-10T08:00:00.000Z" };
const KRANK = { id: "a-1", typ: "krank", status: "eingereicht", createdAt: "2026-11-10T08:00:00.000Z" };

describe("LOT C · P025-F4 — le Tausch qui attend l'Einsatzleitung est compté", () => {
  it("le monde : l'Einsatzleitung décide le Tausch, l'ancien registre ne le montre pas", () => {
    expect(kannBearbeiten("einsatzleiter", "tausch")).toBe(true);
    expect(siehtAltAntrag("einsatzleiter", "tausch")).toBe(false);
  });
  it("un Tausch en attente, rien d'autre : « Anträge » vaut 1 — et la Lage invite à décider", () => {
    const r = zaehlen("einsatzleiter", [], [TAUSCH]);
    expect(r.openA, "pastille « Anträge »").toBe(1);
    expect(r.openAEnt, "« Anträge entscheiden » (décidable par ce profil)").toBe(1);
    const z = dispoErledigen({ antraegeOffen: r.openA, antraegeEntscheidbar: r.openAEnt, erlaubt: ["antr"] }).find((x) => x.id === "antr");
    expect(z.zahl).toBe(1);
  });
  it("il s'ajoute à l'ancien registre ; accordé mais pas inscrit au plan il compte encore (n°69), inscrit ou supprimé plus", () => {
    expect(zaehlen("einsatzleiter", [KRANK], [TAUSCH]).openA).toBe(2);
    expect(zaehlen("einsatzleiter", [], [{ ...TAUSCH, status: "genehmigt" }]).openA).toBe(1);
    expect(zaehlen("einsatzleiter", [], [{ ...TAUSCH, status: "umgesetzt" }]).openA).toBe(0);
    expect(zaehlen("einsatzleiter", [], [{ ...TAUSCH, deletedAt: "2026-11-10T09:00:00.000Z" }]).openA).toBe(0);
  });
  it("le Vorschuss n'entre pas chez l'Einsatzleitung ; il entre chez qui le décide", () => {
    expect(kannBearbeiten("einsatzleiter", "vorschuss")).toBe(false);
    expect(zaehlen("einsatzleiter", [], [VORSCHUSS]).openA).toBe(0);
    expect(kannBearbeiten("chefin", "vorschuss")).toBe(true);
    expect(zaehlen("chefin", [], [VORSCHUSS]).openA).toBe(1);
  });
  it("témoin : rien de lu (ou rien d'ouvert) → l'ancien compte, inchangé", () => {
    expect(zaehlen("einsatzleiter", [KRANK], undefined)).toMatchObject({ openA: 1, openAEnt: 1 });
    expect(zaehlen("einsatzleiter", [KRANK], []).openA).toBe(1);
  });
  it("un profil qui ne décide ni Tausch ni Vorschuss ne lit pas ce registre", () => {
    const stumm = ["qm", "lnb", "kraftstoff", "verwaltung"].filter((p) => !kannBearbeiten(p, "tausch") && !kannBearbeiten(p, "vorschuss"));
    expect(stumm.length).toBeGreaterThan(0);
    for (const p of stumm) {
      const r = zaehlen(p, [], [TAUSCH, VORSCHUSS]);
      expect(r.openA, p).toBe(0);
      expect(r.abfragen.every((q) => q.enabled === false), p).toBe(true);
    }
  });
});
