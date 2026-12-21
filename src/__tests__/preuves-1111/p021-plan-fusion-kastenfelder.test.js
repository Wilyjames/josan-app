// BANC (vert sur la prod 145305cc56, la faute est corrigée) : la fusion à trois voies du Wochenplan perd la ligne (`zeile`), la Spur (`spur`) et la Sollbesetzung (`soll`) d'un Kasten existant — à verdir par la correction dans src/lib/planMerge.js (blockFusion, l.418-442)
//
// Parcours 021 (Einsatzleiter · Wochenplan, 11.11.2026, monde de banc local) :
// Kasten « Karlsruhe Gbf » → « + Früh » → cocher « Nachtschicht » → « Schichten
// anlegen (2) ». Toast : « Früh, Nacht — ohne Uhrzeit angelegt ». 50 ms après,
// l'état React porte bien Kasten 0 = Spur F / ligne zl-…, Kasten 2 = Spur N /
// même ligne ; 300 ms après (passage par planZusammenfuehren avant
// plan_woche_schreiben_zeile), le Kasten 0 a perdu Spur ET ligne : la requête
// envoyée au serveur ne les porte plus, et au rechargement la Nachtschicht
// n'est plus rattachée à sa Baustelle. Avec « + Früh » seul, le toast dit
// « angelegt » et RIEN n'est enregistré. La Sollbesetzung (bouton « Soll »)
// d'un Kasten existant tombe de la même façon.
import { describe, it, expect } from "vitest";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { spurenAnlegen } from "../../lib/schichtSpuren.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { demoData } from "../../lib/demoData.js";

const vorlage = packWeek(demoData().weeks[0]);
const woche = () => unpackWeek({ ...JSON.parse(JSON.stringify(vorlage)), tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z" });

describe("Parcours 021 · Fusion des Wochenplans — champs du Kasten", () => {
  it("témoin : l'Eigentum d'un Kasten existant traverse la fusion (n°293)", () => {
    const meins = woche(); meins.blocks[0].eigentum = { massnahme: "josan" };
    const r = planZusammenfuehren(woche(), meins, woche());
    expect(r.ergebnis.blocks[0].eigentum).toEqual({ massnahme: "josan" });
  });
  it("témoin : spurenAnlegen pose bien Spur et ligne sur le Kasten de départ", () => {
    const m = spurenAnlegen(woche(), 0, ["F", "N"]).woche;
    expect(m.blocks[0].spur).toBe("F");
    expect(m.blocks[0].zeile).toBeTruthy();
    expect(m.blocks[2].zeile).toBe(m.blocks[0].zeile);
  });
  it("« Früh + Nacht » : sans aucun changement serveur, le Kasten 0 garde Spur et ligne après fusion", () => {
    const meins = spurenAnlegen(woche(), 0, ["F", "N"]).woche;
    const r = planZusammenfuehren(woche(), meins, woche());
    expect(r.ergebnis.blocks[0].spur).toBe("F");
    expect(r.ergebnis.blocks[0].zeile).toBe(meins.blocks[0].zeile);
    expect(r.ergebnis.blocks[2].zeile).toBe(r.ergebnis.blocks[0].zeile);
  });
  it("« Früh » seul : la Spur posée sur le Kasten existant survit à la fusion", () => {
    const meins = spurenAnlegen(woche(), 0, ["F"]).woche;
    const r = planZusammenfuehren(woche(), meins, woche());
    expect(r.ergebnis.blocks[0].spur).toBe("F");
  });
  it("la Sollbesetzung posée sur un Kasten existant survit à la fusion", () => {
    const meins = woche(); meins.blocks[0].soll = [{ funktion: "100 SI", anzahl: 2 }];
    const r = planZusammenfuehren(woche(), meins, woche());
    expect(r.ergebnis.blocks[0].soll).toEqual([{ funktion: "100 SI", anzahl: 2 }]);
  });
});
