import { describe, it, expect } from "vitest";
import { modell } from "../kommunikation.js";
import { vertrag, von, gesten, leer, ein } from "./_w3Pruefen.js";

const N = (id, mehr = {}) => ({ id, art: "nachricht", kollege: "Bernd Beispiel", ts: "2026-12-21T08:00:00Z", dringend: false, vonMir: false, gelesen: true, frage: null, aufgabe: null, ...mehr });
describe("Kommunikation : welche Nachricht wartet auf mich?", () => {
  it("source absente", () => leer(modell, ["Nachrichten", "Erinnerungen", "Postfach deiner Abteilung", "Nachrichten der Mitarbeiter", "Bestätigungen", "Zurückgezogene Erinnerungen", "Anträge", "Abwesenheiten", "Eingegangene Dateien"]));
  it("ce que chaque Nachricht demande encore", () => {
    const m = vertrag(modell(ein({ post: [N("1", { gelesen: false }), N("2", { gelesen: false, dringend: true }), N("3", { art: "frage", frage: { offen: true } }), N("4", { art: "aufgabe", aufgabe: { titel: "Schlüssel abholen", faellig: "2026-12-20", erledigt: false } }),
      N("5", { art: "frage", vonMir: true, frage: { offen: true } }), N("6"), N("7", { ts: "2026-11-01T08:00:00Z" })] })));
    expect(m.objekte.map((o) => o.id)).toEqual(["nachricht:2", "nachricht:1", "nachricht:3", "nachricht:5", "nachricht:4", "nachricht:6"]);
    expect(von(m, "nachricht:4")).toMatchObject({ name: "Schlüssel abholen – Bernd Beispiel", zustand: "blockiert", frist: "20.12.2026", verantwortlich: "Du", grund: "Frist seit 2 Tagen vorbei · seit 1 Tag" });
    expect(gesten(von(m, "nachricht:4"))).toEqual(["Aufgabe als erledigt melden"]);
    expect(gesten(von(m, "nachricht:3"))).toEqual(["Antworten"]);
    expect(von(m, "nachricht:5")).toMatchObject({ verantwortlich: "Bernd Beispiel", name: "Frage an Bernd Beispiel" });
    expect(gesten(von(m, "nachricht:5"))).toEqual(["Nachfragen"]);
    expect(von(m, "nachricht:6")).toMatchObject({ zustand: "ok", gesten: [] });
  });
  it("concept 4.1 : l'Anforderung ouverte, et celle qu'on reçoit en remplacement ; ni le texte, ni une cloche réglée, ni un autre type", () => {
    const G = (id, mehr = {}) => ({ id, typ: "team_anforderung", created_at: "2026-12-21T08:00:00Z", gelesen_am: null, bestaetigt_am: null, text: "GEHEIM", ...mehr });
    const m = vertrag(modell(ein({ post: [], belege: [], meldungen: [G("1", { text: "In Vertretung · GEHEIM" }), G("2"), G("3", { bestaetigt_am: "x" }), G("4", { typ: "fz_panne" })] })));
    expect(m.objekte.map((o) => o.id).sort()).toEqual(["anforderung:1", "anforderung:2"]);
    expect(von(m, "anforderung:1")).toMatchObject({ name: "Anforderung in Vertretung", stufe: "frage", zustand: "offen", verantwortlich: "Du" });
    expect(von(m, "anforderung:1").grund).toBe("Die zuständige Person ist nicht da, darum liegt die Erinnerung bei dir · seit 1 Tag");
    expect(von(m, "anforderung:2").name).toBe("Offene Anforderung"); expect(gesten(von(m, "anforderung:2"))).toEqual(["Anforderung öffnen"]);
    expect(JSON.stringify(m)).not.toContain("GEHEIM"); expect(m.nichtGelesen).not.toContain("Erinnerungen");
  });
  it("le Postfach de l'Abteilung : non lu, sans réponse, répondu", () => {
    const F = (id, mehr) => ({ id, wer: "Anna Muster", abteilung: "Fuhrpark", ungelesen: 0, ts: "2026-12-21", vomBuero: false, ...mehr });
    const m = vertrag(modell(ein({ postfach: [F("abt_fuhrpark_a", { ungelesen: 2 }), F("b"), F("c", { vomBuero: true }), F("d", { vomBuero: true, ts: "2026-11-02" })] })));
    expect(m.objekte.map((o) => [o.id, o.stufe, o.zustand])).toEqual([["postfach:abt_fuhrpark_a", "ungelesen", "offen"], ["postfach:b", "frage", "offen"], ["postfach:c", "erledigt", "ok"]]);
    expect(von(m, "postfach:abt_fuhrpark_a")).toMatchObject({ name: "Anna Muster an Fuhrpark", grund: "2 Nachrichten noch nicht gelesen · seit 1 Tag", verantwortlich: "Fuhrpark" });
    expect(gesten(von(m, "postfach:b"))).toEqual(["Im Postfach antworten"]);
  });
  it("les messages non lus des Mitarbeiter : les problèmes d'abord, douze un à un, le reste compté", () => {
    const l = Array.from({ length: 15 }, (_, i) => ({ id: `m${i}`, wer: "Anna Muster", thema: i === 14 ? "problem" : "ln", themaWort: i === 14 ? "Problem" : "LN", ts: "2026-12-20" }));
    const m = vertrag(modell(ein({ vonMitarbeitern: l }))), O = m.objekte.filter((o) => o.id.startsWith("mitteilung:")); expect(O.length).toBe(13);
    expect(von(m, "mitteilung:m14")).toMatchObject({ name: "Problem gemeldet von Anna Muster", grund: "Noch nicht gelesen · seit 2 Tagen" }); expect(von(m, "mitteilung:m0").grund).toBe("Noch nicht gelesen · Thema LN · seit 2 Tagen");
    expect(von(m, "mitteilung:rest").name).toBe("3 weitere Nachrichten von Mitarbeitern");
  });
  it("les réponses attendues : une demande sans décision, un plan sans confirmation ; un refus bloque", () => {
    const B = (id, mehr) => ({ id, maId: id, wer: "Anna Muster", wartend: 1, gesamt: 2, abgesagt: 0, gesendet: "2026-12-20", bis: "2026-12-21", vorbei: false, ...mehr });
    const m = vertrag(modell(ein({ unbestaetigt: [B("m1", { vorbei: true }), B("m2", { gesendet: null, bis: null }), B("m3", { wartend: 0, abgesagt: 1 })],
      antraege: [{ id: "a1", typ: "gespraech", status: "pruefung", mitarbeiterId: "m1", name: "Anna Muster", createdAt: "2026-12-20" }, { id: "a2", typ: "gespraech", status: "abgelehnt", mitarbeiterId: "m1", name: "Anna Muster", createdAt: "2026-12-20" }], abwesenheiten: [] })));
    expect(von(m, "bestaetigung:m1")).toMatchObject({ stufe: "frage", zustand: "blockiert", grund: "1 Schicht noch nicht bestätigt · Antwort war fällig am 21.12.2026", frist: "21.12.2026" });
    expect(von(m, "bestaetigung:m2")).toMatchObject({ zustand: "offen", grund: "1 Schicht noch nicht bestätigt · Plan noch nicht gesendet", verantwortlich: "Einsatzleitung" });
    expect(von(m, "bestaetigung:m3")).toMatchObject({ zustand: "blockiert", grund: "1 Schicht abgesagt, Ersatz fehlt" });
    expect(von(m, "antrag:a1")).toMatchObject({ stufe: "frage", zustand: "offen", verantwortlich: "Einsatzleitung" }); expect(m.objekte.some((o) => o.id === "antrag:a2")).toBe(false);
  });
  it("L13 : un Tausch terminé garde ses dates quatre semaines ; les relances retirées sont un nombre et un jour", () => {
    const T = (id, mehr) => ({ id, typ: "tausch", status: "umgesetzt", mitarbeiterId: "m1", name: "Anna Muster", createdAt: "2026-12-14", umgesetztAm: "2026-12-16", ...mehr });
    const m = vertrag(modell(ein({ antraege: [T("t1"), T("t2", { createdAt: "2026-10-01", umgesetztAm: "2026-10-03" }), T("t3", { typ: "gespraech" })], abwesenheiten: [], rueckzug: [{ tag: "21.12.2026", anzahl: 3, wer: "GEHEIM" }, { tag: "20.12.2026", anzahl: 1 }, { tag: "19.12.2026", anzahl: 0 }] })));
    expect(von(m, "antrag:t1")).toMatchObject({ stufe: "erledigt", zustand: "ok" }); expect(JSON.stringify(von(m, "antrag:t1"))).toContain("16.12.2026");
    expect(m.objekte.map((o) => o.id)).not.toEqual(expect.arrayContaining(["antrag:t2"])); expect(m.objekte.some((o) => o.id === "antrag:t3")).toBe(false);
    expect(von(m, "rueckzug:2026-12-21")).toMatchObject({ name: "3 Erinnerungen zurückgezogen", grund: "Am 21.12.2026, nicht mehr nötig", stufe: "erledigt", gesten: [] });
    expect(von(m, "rueckzug:2026-12-20").name).toBe("1 Erinnerung zurückgezogen"); expect(m.objekte.some((o) => o.id === "rueckzug:2026-12-19")).toBe(false);
    expect(JSON.stringify(m)).not.toContain("GEHEIM"); expect(m.nichtGelesen).not.toContain("Zurückgezogene Erinnerungen");
  });
  it("un texte de Nachricht passé par erreur ne sort jamais", () => {
    expect(JSON.stringify(modell(ein({ post: [N("1", { text: "GEHEIM", gelesen: false })] })))).not.toContain("GEHEIM");
  });
});
