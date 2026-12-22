// PLAN 1222 · REGLER — l'historique : lignes de journal inventées, à la forme du serveur.
import { describe, it, expect } from "vitest";
import { probeQuellen, RECHTE_ALLE } from "../_probe.js";
import { reglerKatalog, reglerVerlauf } from "../index.js";

const z = (art, ziel, vorher, nachher, am, o = {}) => ({ art, ziel, vorher, nachher, am, von_profil: "chefin", ...o });
const lauf = (eintraege, { profil = "chefin", rechte = RECHTE_ALLE, q = {} } = {}) => { const quellen = { ...probeQuellen(), dossier: { eintraege }, ...q }; return reglerVerlauf({ quellen, katalog: reglerKatalog({ quellen, profil, rechte }) }); };
const LN = [z("frist", "objektiv:ln_3t@firma", null, { wert: 3, einheit: "werktage" }, "2026-12-01T09:00:00Z"), z("frist", "objektiv:ln_3t@firma", { wert: 3, einheit: "werktage" }, { wert: 5, einheit: "werktage" }, "2026-12-10T09:00:00Z")];

describe("reglerVerlauf", () => {
  it("le plus récent d'abord ; seul le dernier geste d'un réglage a un reçu", () => {
    const [neu, alt] = lauf(LN);
    expect(neu).toMatchObject({ wer: "Geschäftsführung", vorherText: "3 Werktage", nachherText: "5 Werktage", zurueckWarum: "", beleg: { id: "frist.objektiv.ln_3t", art: "frist", vorher: { wert: 3, einheit: "werktage" }, nachher: 5 } });
    expect(alt).toMatchObject({ vorherText: "Standard der App", beleg: null, zurueckWarum: "Danach wurde es noch einmal geändert." });
  });
  it("sans droit, ou valeur qui ne vaut plus : la raison, pas de reçu", () => {
    expect(lauf(LN, { profil: "lnb", rechte: {} })[0]).toMatchObject({ beleg: null, zurueckWarum: expect.stringContaining("Geschäftsführung") });
    expect(lauf([z("vertretung", "qm", { vertretung: null }, { vertretung: "lnb" }, "2026-12-10T09:00:00Z")])[0]).toMatchObject({ vorherText: "niemand", beleg: null, zurueckWarum: "Dieser Wert gilt nicht mehr." });
  });
  it("Ziele : pourcentage, objectif de profil, Bedingung, retour au dérivé", () => {
    const l = lauf([z("soll", "glied:5", { wert: 0.75, aktiv: true }, { geste: "ersetzen", wert: 0.8 }, "2026-12-04T09:00:00Z"), z("soll", "profilziel:lnb:ln_3t", null, { wert: 2 }, "2026-12-03T09:00:00Z"),
      z("soll", "bedingung:unterkunft", null, { geste: "ersetzen", wert: 7.5 }, "2026-12-02T09:00:00Z"), z("soll", "glied:3", { wert: 0.9, aktiv: true }, { geste: "zuruecksetzen" }, "2026-12-01T09:00:00Z")]);
    expect(l.map((x) => [x.vorherText, x.nachherText])).toEqual([["75 %", "80 %"], ["kein offener Fall", "höchstens 2 offene Fälle"], ["Startwert", "höchstens 7,5 blockierte Std."], ["90 %", "wieder der abgeleitete Wert"]]);
    expect(l[0].beleg).toMatchObject({ vorher: 75, nachher: 80 }); expect(l[1].beleg.vorher).toBeNull(); expect(l[3].beleg).toBeNull();
  });
  it("wirkung : deux mesures datées ; rien tant qu'aucune semaine pleine n'a suivi", () => {
    const am = (t) => lauf([z("soll", "glied:5", null, { wert: 0.8 }, t)])[0].wirkung;
    expect(am("2026-12-01T09:00:00Z")).toMatchObject({ satz: "Stunden nachgewiesen: 88 % in der Woche davor, 85 % in der Woche ab 14.12.2026." });
    expect(am("2026-12-15T09:00:00Z")).toBeNull(); expect(am("2026-10-01T09:00:00Z")).toBeNull();
  });
  it("un Ablauf sans niveau propre avant : dit, sans reçu inventé", () => {
    expect(lauf([z("autonomie", "ablauf:D1.x", { stufe: null }, { stufe: 2 }, "2026-12-10T09:00:00Z")])[0]).toMatchObject({ vorherText: "Wie im ganzen Bereich", beleg: null, zurueckWarum: expect.stringContaining("Bereich") });
    expect(lauf([z("autonomie", "ablauf:D1.x", { stufe: 4 }, { stufe: 2 }, "2026-12-10T09:00:00Z")])[0].beleg).toMatchObject({ vorher: 4, nachher: 2 });
  });
  it("ce qui n'est pas un réglage est écarté ; Lohn sans reçu ; journal absent : repli, et le catalogue le dit", () => {
    expect(lauf([z("autonomie", "stopp:plan", { gestoppt: false }, { gestoppt: true }, "2026-12-10T09:00:00Z"), z("szenario", "7", null, { titel: "x" }, "2026-12-10T09:00:00Z")])).toEqual([]);
    expect(lauf([z("vertretung", "lohn", { vertretung: null }, { vertretung: "chefin" }, "2026-12-10T09:00:00Z")])[0]).toMatchObject({ beleg: null, zurueckWarum: expect.stringContaining("Lohn") });
    const q = probeQuellen(); q.dossier = null; q.regler.verlauf = LN; const katalog = reglerKatalog({ quellen: q, profil: "chefin", rechte: RECHTE_ALLE });
    expect(reglerVerlauf({ quellen: q, katalog })).toHaveLength(2); expect(katalog.nichtGelesen.map((x) => x.quelle)).toEqual(["dossier"]); expect(reglerVerlauf({})).toEqual([]);
  });
});
