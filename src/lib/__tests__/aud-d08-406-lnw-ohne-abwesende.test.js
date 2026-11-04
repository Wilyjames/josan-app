// ============================================================
//  04.11.2026 · AUD-D08-406 (S1, Business-Audit 04.11.2026) — le LNW listait
//  une personne « abwesend » (Urlaub genehmigt / Präsenz abwesend) avec ses
//  heures du plan. Le Nachweis atteste la prestation fournie
//  (KONZEPT-LN-DIGITAL-SIGNATUR §6.1) : une Schicht absente n'y entre pas.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";

const S = await import("../storage.js");
S.setDemo(true);
const { demoData } = await import("../demoData.js");
const { checklisteGrappen } = await import("../checkliste.js");
const { lnwPlanGrundlage, lnwPlanFassung, lnwAbwesenheitQuelleSetzen } = await import("../lnwPlanEingaben.js");
const { planAbleiten } = await import("../dokument/planFolger.js");

const data = demoData();
const grappen = checklisteGrappen({ weeks: data.weeks });
const fall = grappen.map((gr) => ({ gr, g: lnwPlanGrundlage(data, gr), f: lnwPlanFassung(data, gr) }))
  .find((x) => x.g && x.f.vorbereitungen.length && x.g.einsaetze.some((e) => e.name));
const opfer = fall.g.einsaetze.find((e) => e.name);
const tag = opfer.datum;
const zeilenText = (f) => JSON.stringify(f.vorbereitungen.map((v) => (v.entwurf.tabellen || {})));
const zaehle = (f, name) => f.vorbereitungen.reduce((n, v) => n + (v.zeilen || []).filter((z) => JSON.stringify(z).includes(name) && JSON.stringify(z).includes(tag)).length, 0);
const urlaub = [{ id: "a-aud406", name: opfer.name, typ: "urlaub", von: tag, bis: tag, status: "genehmigt" }];

afterEach(() => lnwAbwesenheitQuelleSetzen(null));

describe("AUD-D08-406 · une personne absente ne figure pas sur le Leistungsnachweis", () => {
  it("le banc a un Einsatz nommé sur un LN du plan", () => {
    expect(opfer && opfer.name).toBeTruthy();
    expect(zaehle(fall.f, opfer.name)).toBeGreaterThan(0);
  });

  it("Urlaub genehmigt ce jour → la ligne de la personne disparaît (écran et planFolger)", () => {
    const d2 = { ...data, antraege: urlaub };
    const g = lnwPlanGrundlage(d2, fall.gr);
    expect(g.einsaetze.some((e) => e.name === opfer.name && e.datum === tag)).toBe(false);
    expect(g.abwesende).toEqual([expect.objectContaining({ name: opfer.name, datum: tag })]);
    expect(zaehle(lnwPlanFassung(d2, fall.gr), opfer.name)).toBe(0);
    expect(planAbleiten(d2, fall.gr).ln.length).toBeGreaterThan(0);
  });

  it("Präsenz « abwesend » (state:anwesen) → même effet", () => {
    const anwesen = { [opfer.id]: { st: "abwesend", ts: "2026-11-04T07:00:00Z" } };
    const g = lnwPlanGrundlage({ ...data, anwesen }, fall.gr);
    expect(g.einsaetze.some((e) => e.id === opfer.id)).toBe(false);
  });

  it("la source enregistrée par l'hôte vaut pour les appelants qui ne passent pas les magasins (fassungStand)", () => {
    lnwAbwesenheitQuelleSetzen({ antraege: urlaub });
    expect(zaehle(lnwPlanFassung(data, fall.gr), opfer.name)).toBe(0);
  });

  it("une absence refusée, un autre type d'Antrag, ou aucun magasin lu : rien n'est retiré", () => {
    expect(zaehle(lnwPlanFassung({ ...data, antraege: [{ ...urlaub[0], status: "abgelehnt" }] }, fall.gr), opfer.name)).toBeGreaterThan(0);
    expect(zaehle(lnwPlanFassung({ ...data, antraege: [{ ...urlaub[0], typ: "vorschuss" }] }, fall.gr), opfer.name)).toBeGreaterThan(0);
    expect(zeilenText(lnwPlanFassung(data, fall.gr))).toBe(zeilenText(fall.f));
  });
});
