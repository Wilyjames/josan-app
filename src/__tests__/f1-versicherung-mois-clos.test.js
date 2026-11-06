// AUDIT-KOSTEN F1 — la Versicherung échappe au mois clos (suppression, et déplacement de `von`).
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../modules/fuhrpark/repository.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { kostenAusFuhrpark } from "../modules/statistik/hooks.js";

const RECHT = { rolle: "fuhrpark" };
const V = { id: "v1", fahrzeugId: "fz-1", versicherungsnummer: "P-1", von: "2026-01-01", bis: "2026-12-31",
  beitrag: 1200, status: "aktiv", beitragBisJanuar: 0 };
const januar = async () => kostenAusFuhrpark(await sGet(FUHRPARK_KEY, {}))
  .filter((p) => String(p.datum).startsWith("2026-01")).reduce((s, p) => s + p.betrag, 0);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  await sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-1", typ: "auto" }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [V], protokolle: [], dokumente: [],
    fahrzeugAnfragen: [], einstellungen: {} });
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === "2026-01");
});
afterEach(() => vi.restoreAllMocks());

describe("F1 Versicherung × Monatsabschluss (janvier clos)", () => {
  it("témoin : janvier porte 100 € d'assurance", async () => { expect(await januar()).toBe(100); });
  it("ROUGE attendu : supprimer la police doit être refusé (janvier clos perdrait 100 €)", async () => {
    let refus = null;
    try { await fuhrparkRepository.versicherungLoeschen({ id: "v1", grund: "audit", ...RECHT }); } catch (e) { refus = e; }
    expect(refus, "versicherungLoeschen n'a aucune monatsWache").not.toBeNull();
    expect(await januar()).toBe(100);
  });
  it("ROUGE attendu : déplacer `von` hors du mois clos doit être refusé (seul le NOUVEAU von est gardé)", async () => {
    let refus = null;
    try { await fuhrparkRepository.versicherungSpeichern({ ...V, von: "2026-11-01", ...RECHT }); } catch (e) { refus = e; }
    expect(refus, "versicherungSpeichern ne garde pas l'ancien mois").not.toBeNull();
    expect(await januar()).toBe(100);
  });
});
