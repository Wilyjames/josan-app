// Z4 · 23.12.2026 — M5 : un Ablauf né d'un événement nomme son chantier et son client.
import { describe, expect, it, vi } from "vitest";
import { anlassBrauchtNamen, anlassEreignis, anlassKlar, anlassNamen, anlassNamenLesen, projektName } from "../../modules/tagesbericht/anlassName.js";
import { baustelleEreignis, projektEreignis } from "../../modules/zwillingZustand/n3Emittenten1213.js";
import { probeDossiers } from "../../modules/planspiel1215/host/plan1222/ablaeufe/_probe.js";
import { ablaeufeSicht } from "../../modules/zwillingNeu/ablaeufe/sicht.js";

const P = [{ id: "p-erfunden-1", titel: "Musterheim Abzweig", kunde: "Kunde Übung", baustellen: ["Musterheim Süd"] }, { id: "p2", titel: "", kunde: "Kunde Zwei", pnr: "77" }];
const anlass = (e) => `zwilling:${e.art}:${e.objektRef}`, kette = (a) => ({ kontext: { anlass: a } });

describe("l'Anlass d'un événement", () => {
  it("l'empreinte que l'app émet est celle que la lecture retrouve", () => {
    const n = anlassNamen(P);
    expect(anlassKlar(anlass(projektEreignis(P[0])), n)).toBe("Musterheim Abzweig, Kunde Übung"); expect(anlassKlar(anlass(projektEreignis(P[1])), n)).toBe("Projekt 77, Kunde Zwei");
    expect(anlassKlar(anlass(baustelleEreignis("  musterheim  SÜD ")), n)).toBe("Musterheim Süd");
  });
  it("pas retrouvé, pas lu : la sorte en clair, jamais l'empreinte", () => {
    const a = anlass(projektEreignis({ id: "weg" })); for (const n of [null, anlassNamen(P), new Map()]) expect(anlassKlar(a, n)).toBe("Neuer Auftrag");
    expect(anlassKlar("zwilling:aufnahme:0123456789abcdef")).toBe("Neuer Mitarbeiter");
  });
  it("un texte écrit par une personne n'est pas touché", () => {
    for (const t of ["Musterheim: neues Angebot", "neuer_auftrag:kurz", "", null, "zwilling:unbekannt:0123456789abcdef"]) { expect(anlassEreignis(t)).toBeNull(); expect(anlassKlar(t)).toBeNull(); }
  });
  it("le client n'est pas dit deux fois ; deux objets sous la même empreinte : aucun nom", () => {
    expect(projektName({ titel: "Kunde Übung Los 3", kunde: "Kunde Übung" })).toBe("Kunde Übung Los 3");
    expect(anlassKlar(anlass(projektEreignis(P[0])), anlassNamen([P[0], { ...P[0], titel: "Anders" }]))).toBe("Neuer Auftrag");
  });
  it("aucune lecture sans besoin ; une lecture tombée ne lève pas", async () => {
    const lesen = vi.fn(async () => P); expect(await anlassNamenLesen([kette("Text der GF"), kette("zwilling:aufnahme:0123456789abcdef"), null], lesen)).toBeNull(); expect(lesen).not.toHaveBeenCalled();
    const k = [kette(anlass(projektEreignis(P[0])))]; expect(anlassBrauchtNamen(k)).toBe(true); expect((await anlassNamenLesen(k, lesen)).size).toBeGreaterThan(0); expect(await anlassNamenLesen(k, async () => { throw new Error("x"); })).toBeNull();
  });
  it("l'écran Abläufe le montre : d'abord la sorte, puis le nom dès qu'il est lu", () => {
    const D = probeDossiers(), d = D.ketten[0]; d.kette.kontext.anlass = anlass(projektEreignis(P[0]));
    const q = { dossiers: D, kettenDossiers: [] }, bei = (x) => ablaeufeSicht(x, { heute: "2026-12-23", profil: "chefin", darf: true }).eintraege.find((e) => e.id === String(d.kette.id)).anlass;
    expect(bei(q)).toBe("Neuer Auftrag"); expect(bei({ ...q, anlassNamen: anlassNamen(P) })).toBe("Musterheim Abzweig, Kunde Übung");
  });
});
