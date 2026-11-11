// F2/F3 — l'id d'un Vorschlag = jour + Baustelle + conducteur : la même analyse le repropose sous le même id.
import { describe, it, expect, beforeEach } from "vitest";
import { fahrgemeinschaftenRepository, fgVorschlagRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { leeren, TAG, BS, vorschlag } from "./_welt.js";
import { sGet } from "../../lib/storage.js";
import { EVENTLOG_KEY } from "../../lib/verlauf.js";
beforeEach(leeren);
const speichern = (v) => fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [v] }, "EL");
describe("F2 · refuser une proposition revenue", () => {
  // rev 11.11.2026 · F2 TRANCHÉ : une seule pièce par équipage refusé ; le motif
  // neuf n'est pas perdu, il est au Verlauf (aussi strict : file vide, motif gardé).
  it("le second refus (après une nouvelle analyse) retire la proposition et garde son motif", async () => {
    const [v1] = await speichern(vorschlag());
    const a = await fahrgemeinschaftenRepository.ablehnen(v1, "zu weit", "EL");
    const [v2] = await speichern(vorschlag());
    expect(v2.id).toBe(v1.id);
    const b = await fahrgemeinschaftenRepository.ablehnen(v2, "immer noch zu weit", "EL");
    expect(b.id).toBe(a.id);
    expect(await fgVorschlagRepository.liste()).toEqual([]);
    const fgs = await fahrgemeinschaftenRepository.liste();
    expect(fgs.map((x) => x.ablehnGrund)).toEqual(["zu weit"]);
    const log = (await sGet(EVENTLOG_KEY, [])) || [];
    expect(log.some((e) => e && e.aktion === "erneut_abgelehnt" && e.grund === "immer noch zu weit" && e.ref === a.id)).toBe(true);
  });
  it("un AUTRE équipage sous le même id reste un acte neuf", async () => {
    const [v1] = await speichern(vorschlag());
    await fahrgemeinschaftenRepository.ablehnen(v1, "zu weit", "EL");
    const [v2] = await speichern(vorschlag({ mitfahrer: [{ maId: "ma-d", name: "Dora Probe" }] }));
    await fahrgemeinschaftenRepository.ablehnen(v2, "zu weit", "EL");
    expect((await fahrgemeinschaftenRepository.liste()).length).toBe(2);
    expect(await fgVorschlagRepository.liste()).toEqual([]);
  });
  it("même équipage, même motif : la file est nettoyée, aucune seconde pièce", async () => {
    const [v1] = await speichern(vorschlag());
    const a = await fahrgemeinschaftenRepository.ablehnen(v1, "zu weit", "EL");
    const [v2] = await speichern(vorschlag());
    const b = await fahrgemeinschaftenRepository.ablehnen(v2, "zu weit", "EL");
    expect(b.id).toBe(a.id);
    expect(await fgVorschlagRepository.liste()).toEqual([]);
    expect((await fahrgemeinschaftenRepository.liste()).length).toBe(1);
  });
  it("le double clic reste un seul refus (décision du 17.09, Gate Sweep ⑦)", async () => {
    const [v1] = await speichern(vorschlag());
    const [a, b] = await Promise.all([fahrgemeinschaftenRepository.ablehnen(v1, "zu weit", "EL"),
      fahrgemeinschaftenRepository.ablehnen(v1, "zu weit", "EL")]);
    expect(b.id).toBe(a.id);
    expect((await fahrgemeinschaftenRepository.liste()).length).toBe(1);
  });
});
describe("F3 · confirmer une proposition qui porte l'id d'un équipage déjà confirmé", () => {
  it("après un changement de conducteur, l'ancien conducteur peut emmener un AUTRE équipage", async () => {
    const [v1] = await speichern(vorschlag());
    const fg1 = await fahrgemeinschaftenRepository.bestaetigen(v1, "EL");
    await fahrgemeinschaftenRepository.fahrerWechseln(fg1.id, { fahrerId: "ma-z", fahrerName: "Zeno Test" }, "krank", "EL");
    const [v2] = await speichern(vorschlag({ mitfahrer: [{ maId: "ma-d", name: "Dora Probe" }] }));
    expect(v2.id).toBe(v1.id);
    const fg2 = await fahrgemeinschaftenRepository.bestaetigen(v2, "EL");
    expect(fg2.id).not.toBe(fg1.id);
    expect(fg2.fahrer.name).toBe("Anton Beispiel");
    expect(fg2.mitfahrer.map((m) => m.name)).toEqual(["Dora Probe"]);
    expect(await fgVorschlagRepository.liste()).toEqual([]);
    expect((await fahrgemeinschaftenRepository.liste()).filter((x) => x.status === "Bestätigt").length).toBe(2);
  });
  it("le double clic reste une seule confirmation (BUGS-947)", async () => {
    const [v1] = await speichern(vorschlag());
    const [a, b] = await Promise.all([fahrgemeinschaftenRepository.bestaetigen(v1, "EL"),
      fahrgemeinschaftenRepository.bestaetigen(v1, "EL")]);
    expect(b.id).toBe(a.id);
    expect((await fahrgemeinschaftenRepository.liste()).length).toBe(1);
  });
});
