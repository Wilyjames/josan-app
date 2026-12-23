import { describe, it, expect } from "vitest";
import { modell } from "../antraege.js";
import { vertrag, von, gesten, bed, leer, ein } from "./_w3Pruefen.js";

const tausch = (id, status, mehr = {}) => ({ id, mitarbeiterId: "m1", name: "x", typ: "Tausch", status, zielMitarbeiterId: "m2", zielName: "y", createdAt: "2026-12-19T09:00:00Z",
  schichtRef: { datum: "2026-12-23" }, kollegeAntwort: "ja", pruefung: { datum: "2026-12-23", baustelle: "Probebaustelle Nord", von: "07:00", bis: "15:00", funktion: true, nachweis: true, einweisung: "entfaellt" }, ...mehr });

describe("Anträge : wer wartet auf eine Antwort?", () => {
  it("chaque source absente est nommée", () => leer(modell, ["Anträge", "Abwesenheiten", "Eingegangene Dateien"]));
  it("le chemin d'un Tausch : l'étape, la cause, le responsable, l'échéance, les heures, les conditions une à une", () => {
    const m = vertrag(modell(ein({ abwesenheiten: [], antraege: [tausch("a1", "beantragt"), tausch("a2", "kollege", { kollegeAntwort: null }), tausch("a3", "pruefung", { pruefung: { datum: "2026-12-23", funktion: "blockiert", nachweis: null, einweisung: false } }),
      tausch("a4", "genehmigt"), tausch("a5", "umgesetzt")] })));
    expect(m.objekte.map((o) => o.stufe)).toEqual(["gestellt", "kollege", "pruefung", "eintragen", "erledigt"]);
    const a1 = von(m, "antrag:a1");
    expect(a1).toMatchObject({ name: "Schichttausch – Anna Muster", zustand: "offen", verantwortlich: "Einsatzleitung", frist: "23.12.2026", stunden: 7.5, grund: "Gestellt · wartet seit 3 Tagen" });
    expect(a1.links).toEqual(["mitarbeiter:m1", "mitarbeiter:m2", "baustelle:b1"]);
    expect(gesten(a1)).toEqual(["In Prüfung nehmen", "Genehmigen", "Ablehnen"]);
    expect(von(m, "antrag:a2")).toMatchObject({ verantwortlich: "Bernd Beispiel", fuenf: { fehlt: "Zusage des Kollegen" } });
    const a3 = von(m, "antrag:a3");
    expect(bed(a3)).toEqual({ zusage: "ok", funktion: "blockiert", nachweis: "ohne", einweisung: "offen" });
    expect(a3.zustand).toBe("blockiert");
    expect(gesten(a3)).toEqual(["Rückfrage stellen", "Ablehnen"]);   // Genehmigen n'est pas possible dans cet état
    expect(gesten(von(m, "antrag:a4"))).toEqual(["Tausch jetzt im Plan eintragen"]);
    expect(von(m, "antrag:a5")).toMatchObject({ zustand: "ok", gesten: [], frist: null });
  });
  it("une Schicht passée : bloqué, plus de « Genehmigen »", () => {
    const o = von(modell(ein({ antraege: [tausch("a1", "pruefung", { pruefung: { datum: "2026-12-20" } })], abwesenheiten: [] })), "antrag:a1");
    expect(o.zustand).toBe("blockiert");
    expect(o.grund).toBe("Die Schicht vom 20.12.2026 ist vorbei, der Antrag ist noch offen");
    expect(gesten(o)).not.toContain("Genehmigen");
  });
  it("paie : ni montrée, ni comptée ; absence : jamais son motif", () => {
    const m = vertrag(modell(ein({ antraege: [{ id: "p", typ: "Vorschuss", status: "beantragt", mitarbeiterId: "m1" }, { id: "u", typ: "Urlaub", status: "beantragt", mitarbeiterId: "m1" }],
      abwesenheiten: [{ id: "w1", mitarbeiterId: "m1", typ: "krank", grund: "geheim", status: "eingereicht", von: "2026-12-23", bis: "2026-12-24", createdAt: "2026-12-21" }] })));
    expect(m.objekte.map((o) => o.id)).toEqual(["abwesenheit:w1"]);
    expect(JSON.stringify(m)).not.toMatch(/krank|geheim|Vorschuss|Urlaub/i);
    expect(m.objekte[0]).toMatchObject({ name: "Abwesenheit – Anna Muster", frist: "23.12.2026", stunden: 15, grund: "Gestellt · beginnt in 1 Tag" });
    expect(m.objekte[0].links).toEqual(["mitarbeiter:m1", "baustelle:b1", "baustelle:b2"]);
  });
  it("droits : sans l'écran ou sans le droit d'écrire, aucun geste ; un Mitarbeiter ne voit que lui", () => {
    const g = { antraege: [tausch("a1", "beantragt"), tausch("a9", "beantragt", { mitarbeiterId: "m3" })], abwesenheiten: [] };
    expect(modell(ein(g, { rechte: ["plan"] })).objekte.flatMap((o) => o.gesten)).toEqual([]);
    expect(modell(ein({ ...g, darf: { antraege: false } })).objekte.flatMap((o) => o.gesten)).toEqual([]);
    const m = modell(ein(g, { profil: "mitarbeiter", selbst: "m1" }));
    expect(m.objekte.map((o) => o.id)).toEqual(["antrag:a1"]);
    expect(JSON.stringify(m)).not.toMatch(/Bernd|Carla|m2/);
  });
});
