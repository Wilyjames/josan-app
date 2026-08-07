// ============================================================
//  §11.1 — « LA NOTIFICATION DISPARAÎT QUAND LE PROBLÈME EST RÉSOLU. »
//  Pas quand elle a été LUE. Une cloche qu'on ferme d'un clic sans rien
//  corriger apprend à fermer sans corriger — et au bout d'un mois plus
//  personne ne croit aux cloches rouges.
//
//  C'est l'ÉMETTEUR du fait qui retire la sienne, avec l'id déterministe
//  qu'il avait utilisé pour l'envoyer.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { notationRepository } from "../modules/notation/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  if (_resetDemo) _resetDemo();
});

describe("§11.1 — la cloche part avec le problème", () => {
  it("le repository sait retirer une notification par son id", async () => {
    await notificationsRepository.sende({ an: "ma:m1", typ: "test", id: "fait:42",
      titel: "Etwas fehlt", prioritaet: "wichtig" });
    expect((await notificationsRepository.list({ art: "ma", id: "m1" }))
      .some((n) => n.id === "fait:42")).toBe(true);
    const r = await notificationsRepository.zurueckziehen("fait:42");
    expect(r.entfernt).toBe(1);
    expect((await notificationsRepository.list({ art: "ma", id: "m1" }))
      .some((n) => n.id === "fait:42")).toBe(false);
  });

  it("retirer ce qui n'existe pas ne casse rien et ne ment pas", async () => {
    expect((await notificationsRepository.zurueckziehen("fait:inconnu")).entfernt).toBe(0);
    expect((await notificationsRepository.zurueckziehen("")).entfernt).toBe(0);
  });

  it("LE CAS RÉEL : la Stellungnahme tranchée retire sa demande", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Warnkleidung", verursacher: ["m1"] });
    const avant = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(avant.some((n) => n.typ === "stellungnahme_offen"),
      "on lui a bien demandé de s'expliquer").toBe(true);

    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "kein_verschulden", entschiedenVon: "gf" });

    const apres = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(apres.some((n) => n.typ === "stellungnahme_offen"),
      "la demande n'a plus d'objet — elle ne reste pas en rouge").toBe(false);
    expect(apres.some((n) => n.typ === "stellungnahme_entschieden"),
      "mais il apprend l'issue").toBe(true);
  });

  it("tant que la question n'est PAS tranchée, la demande reste", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "B", betreff: "X", verursacher: ["m1"] });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "offen", entschiedenVon: "gf" });
    expect((await notificationsRepository.list({ art: "ma", id: "m1" }))
      .some((n) => n.typ === "stellungnahme_offen")).toBe(true);
  });
});
