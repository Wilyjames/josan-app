// ============================================================
//  11.08 · n°73 — LE VERLAUF DOIT MONTRER LES DEUX MONTANTS.
//
//  Wilfrid, en toutes lettres : « on doit voir les Abzüge là concrètement
//  dans le Verlauf … qu'on voie le montant SANS Abzüge, après le montant AVEC
//  Abzüge … sehr sehr wichtig ».
//
//  La trace disait seulement « Vom Lohn abgezogen (Gehalt 2026-08-15) » avec
//  le montant du Vorschuss. Pour savoir ce que la personne touche vraiment,
//  il fallait rouvrir la paie du mois — et six mois plus tard, ce mois-là a
//  peut-être bougé. Les deux montants sont donc FIGÉS au moment du geste.
//
//  Et quand l'appelant ne peut pas calculer la paie, ils valent `null` : la
//  phrase ne les invente pas. *Un chiffre absent vaut mieux qu'un chiffre
//  faux* — c'est la règle qui a déjà sauvé le n°70.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";

const SPUREN = [];
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: async (e) => { SPUREN.push(e); return e; } };
});
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

beforeEach(() => { setDemo(true); SPUREN.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; });

/** Un Vorschuss accordé, prêt à être coupé. */
const genehmigt = async (betrag = 300) => {
  const a = await repo.antragStellen({ mitarbeiterId: "m1", name: "FINALTEST-MA-01",
    typ: "vorschuss", betrag, grund: "Reparatur" });
  return repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "chefin", darfEntscheiden: true });
};
const abzugSpur = () => SPUREN.filter((s) => s.aktion === "vorschuss_abgezogen").pop();

describe("n°73 · la trace de la coupe porte les deux montants", () => {
  it("① la référence garde le montant SANS et le montant AVEC Abzüge", async () => {
    const v = await genehmigt(300);
    await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      bruttoVorher: 1341.29, auszahlungNachher: 1041.29 });
    const s = abzugSpur();
    expect(s.ref.bruttoVorher).toBe(1341.29);
    expect(s.ref.auszahlungNachher).toBe(1041.29);
  });

  it("② …et la PHRASE les dit, pour qui lit le journal sans outil", async () => {
    const v = await genehmigt(300);
    await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      bruttoVorher: 1341.29, auszahlungNachher: 1041.29 });
    const s = abzugSpur();
    expect(s.grund).toContain("Lohn ohne Abzüge 1341,29 €");
    expect(s.grund).toContain("mit Abzügen 1041,29 €");
  });

  it("③ le défaut, reproduit : sans eux la trace ne dit que la coupe", async () => {
    const v = await genehmigt(300);
    await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung" });
    const s = abzugSpur();
    expect(s.grund).toContain("Vom Lohn abgezogen");
    expect(s.grund, "aucun montant de paie inventé").not.toMatch(/ohne Abzüge/);
    expect(s.ref.bruttoVorher).toBeNull();
  });

  it("④ un chiffre absent vaut mieux qu'un chiffre faux", async () => {
    const v = await genehmigt(300);
    await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      bruttoVorher: null, auszahlungNachher: null });
    const s = abzugSpur();
    expect(s.ref.bruttoVorher).toBeNull();
    expect(s.ref.auszahlungNachher).toBeNull();
  });

  it("⑤ le montant du Vorschuss et le montant coupé restent nommés à part", async () => {
    const v = await genehmigt(300);
    await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      bruttoVorher: 1000, auszahlungNachher: 700 });
    const s = abzugSpur();
    expect(s.ref.betrag).toBe(300);
    expect(s.ref.abgezogen).toBe(300);
  });

  it("⑥ une coupe PARTIELLE : l'écart des deux montants suit ce qui est pris", async () => {
    const v = await genehmigt(300);
    await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "Lohnbuchhaltung",
      betrag: 120, aenderungsGrund: "Teilabzug — Rest im September",
      bruttoVorher: 1000, auszahlungNachher: 880 });
    const s = abzugSpur();
    expect(s.ref.abgezogen).toBe(120);
    expect(s.ref.bruttoVorher - s.ref.auszahlungNachher).toBe(120);
    expect(s.grund).toContain("Teilabzug");
  });
});
