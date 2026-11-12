// ============================================================
//  Wortlaut 293 · 01.10.2026 — le propriétaire : « quand on choisi josan ca ne se
//  choisi tjrs po ».
//
//  La marque d'Eigentum du Baustellenkasten (`block.eigentum`) traversait
//  `packWeek` mais pas le chemin des tables (`weekToRows` / `rowsToWeek`) : la
//  semaine relue depuis le serveur revenait sans elle, et « Josan » semblait
//  ne jamais se poser. Ce banc fait l'aller-retour réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { weekToRows, rowsToWeek } from "../repositories/planung.js";
import { emptyBlock } from "../../lib/woche.js";
import { planZusammenfuehren } from "../../lib/planMerge.js";

function woche(eigentum) {
  const b = emptyBlock();
  b.titles[0] = "Baustelle Beispiel";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB InfraGO AG", anr: "A-1" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "DB InfraGO AG", anr: "A-1" };
  if (eigentum !== undefined) b.eigentum = eigentum;
  return { tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
}

describe("Wortlaut 293 — l'Eigentum du Kasten survit au chemin des tables", () => {
  it("« Josan » posé au Kasten revient après weekToRows puis rowsToWeek", () => {
    const w = woche({ massnahme: "josan" });
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(back.blocks[0].eigentum).toEqual({ massnahme: "josan" });
  });

  it("une Fremdfirma revient avec son nom", () => {
    const w = woche({ massnahme: "fremd", firma: "Beispielbau GmbH" });
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(back.blocks[0].eigentum).toEqual({ massnahme: "fremd", firma: "Beispielbau GmbH" });
  });

  it("TÉMOIN NÉGATIF — un Kasten sans marque revient sans marque, jamais « Josan »", () => {
    const w = woche(undefined);
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(back.blocks[0].eigentum).toBeUndefined();
  });
});

describe("Wortlaut 293 — la fusion de deux enregistrements croisés garde l'Eigentum et le Nachweis", () => {
  const kopie = (o) => JSON.parse(JSON.stringify(o));
  it("je pose « Josan », le serveur a bougé ailleurs : « Josan » reste", () => {
    const basis = woche(undefined);
    const meins = kopie(basis); meins.blocks[0].eigentum = { massnahme: "josan" };
    const server = kopie(basis); server.blocks[0].addr = "Gleis 4";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.ergebnis.blocks[0].eigentum).toEqual({ massnahme: "josan" });
    expect(r.ergebnis.blocks[0].addr, "et le changement du serveur aussi").toBe("Gleis 4");
  });

  it("les numéros du donneur d'ordre saisis au Kasten survivent à la fusion", () => {
    const basis = woche(undefined);
    const meins = kopie(basis); meins.blocks[0].nachweis = { kopf: { sapIh: "520126092267" } };
    const server = kopie(basis); server.blocks[0].addr = "Gleis 4";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.ergebnis.blocks[0].nachweis).toEqual({ kopf: { sapIh: "520126092267" } });
  });

  it("deux mains contraires : le serveur garde la main, et le conflit est NOMMÉ", () => {
    const basis = woche(undefined);
    const meins = kopie(basis); meins.blocks[0].eigentum = { massnahme: "josan" };
    const server = kopie(basis); server.blocks[0].eigentum = { massnahme: "fremd" };
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.ergebnis.blocks[0].eigentum).toEqual({ massnahme: "fremd" });
    expect(r.konflikte.some((k) => String(k.pfad).includes("eigentum")), "le conflit se dit").toBe(true);
  });

  it("TÉMOIN NÉGATIF — personne ne pose rien : aucun objet vide n'apparaît", () => {
    const basis = woche(undefined);
    const r = planZusammenfuehren(basis, kopie(basis), kopie(basis));
    expect(r.ergebnis.blocks[0].eigentum).toBeUndefined();
    expect(r.ergebnis.blocks[0].nachweis).toBeUndefined();
  });
});
