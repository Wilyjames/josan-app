// V2 · MODELL · Lot F5 (fenêtre V2, 18.12.2026) — natures de valeur, fraîcheur, deux populations, coûts ; dernière condition,
// wenn ja / wenn nein, borne du manque, information qui départage, cause/dépendance/coïncidence, récurrence, reliquat,
// identité d'un bloc déplacé. Concept 4.1, 5.3, 6.2–6.6, 7.4, 7.5, 7.7 ; étude V2·1 E1-100, 103, 190, 210, 211, 215, 225,
// 227, 232, 268, 281, 303.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import {
  messwertVoll, messwertText, frische, zweiPopulationen, kostenStand,
  letzteBedingung, wennJaWennNein, mangelSchranke, abbruchText, entscheidendeInformation, zusammenhang, wiederkehr, restErklaeren, blockIdentitaet,
} from "../index.js";
import { gewinnKombiniert } from "../../zeit/zahlen.js";
import { beziehung } from "../../dossier/beziehung.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

describe("① cinq natures et ce qu'elles exigent (6.2, E1-210)", () => {
  it("chaque nature dit ce qui lui manque, rien n'est inventé", () => {
    expect(messwertVoll({ wert: 7.5, einheit: "Std.", quelle: "Tagesbericht", stand: "2026-12-14", umfang: "Baustelle A" })).toMatchObject({ art: "gemessen", fehlt: [], vollstaendig: true });
    expect(messwertVoll({ wert: 7.5, einheit: "Std.", quelle: "Tagesbericht" }).fehlt).toEqual(["Stand (Datum)", "Umfang"]);
    const g = messwertVoll({ wert: 7.5, einheit: "Std.", art: "geschaetzt", methode: "Mittel der letzten 4 Wochen", intervall: { unten: 6, oben: 9 } });
    expect([g.vollstaendig, messwertText(g)]).toEqual([true, "≈ 7,5 Std. (6–9)"]);
    expect(messwertVoll({ wert: 12, einheit: "Std.", art: "geschaetzt", methode: "m", intervall: { unten: 6, oben: 9 } }).fehlt).toEqual(["Wert liegt außerhalb des Intervalls"]);
    expect(messwertVoll({ wert: 3, einheit: "Std.", art: "prognose", horizont: "7 Tage" }).fehlt).toEqual(["Berechnungsdatum", "Annahmen"]);
    expect(messwertVoll({ wert: 3, einheit: "Std.", art: "simuliert", szenario: "Ausfall R" }).fehlt).toEqual(["Abhängigkeiten"]);
  });
  it("inconnue : tiret, motif, responsable, prochaine vérification ; jamais 0", () => {
    const u = messwertVoll({ wert: null, einheit: "Std.", motiv: "Zeitbuchung fehlt", verantwortlich: "Disposition", naechstePruefung: "2026-12-15" });
    expect([u.art, u.wert.wert, u.vollstaendig, messwertText(u)]).toEqual(["nicht_gemessen", null, true, "— (Zeitbuchung fehlt)"]);
    expect(messwertVoll({ wert: undefined, einheit: "Std." }).fehlt).toEqual(["Grund", "zuständig", "nächste Prüfung"]);
  });
});

describe("② fraîcheur : « alternd » entre frais et périmé (6.2, E1-211)", () => {
  const o = { jetzt: 1000, frischMin: 15, veraltetMin: 60 };
  it("les seuils viennent de l'appelant ; droits et contradiction priment", () => {
    expect(frische({ ...o, gelesenAm: 990 })).toBe("frisch");
    expect(frische({ ...o, gelesenAm: 960 })).toBe("alternd");
    expect(frische({ ...o, gelesenAm: 940 })).toBe("veraltet");
    expect(frische({ ...o, gelesenAm: null })).toBe("nicht gelesen");
    expect(frische({ ...o, gelesenAm: 999, widerspruch: true })).toBe("widerspruch");
    expect(frische({ ...o, gelesenAm: 999, erlaubt: false })).toBe("nicht erlaubt");
    expect(frische({ gelesenAm: 990, jetzt: 1000 })).toBe("unbekannt");
  });
});

describe("③ deux populations et coûts en quatre états (6.4, 6.5, E1-225, E1-227)", () => {
  it("une nouvelle commande change la base : jamais présentée comme une amélioration", () => {
    const r = zweiPopulationen({ zaehler: 80, nenner: 100, basis: "Bestellung KW 50" }, { zaehler: 72, nenner: 80, basis: "Bestellung KW 51" });
    expect([r.basisGeaendert, r.vergleichbar, r.text]).toEqual([true, false, "80 % auf Basis Bestellung KW 50 · 90 % auf Basis Bestellung KW 51 – Basis geändert, kein Vergleich"]);
    expect(zweiPopulationen({ zaehler: 80, nenner: 100, basis: "B" }, { zaehler: 90, nenner: 100, basis: "B" }).text).toBe("80 % → 90 % (gleiche Basis: B)");
  });
  it("manquant, estimé, engagé, constaté : sommes séparées, total partiel dit partiel", () => {
    const k = kostenStand([{ id: "Miete", stand: "gebunden", betrag: 465 }, { id: "Renfort", stand: "geschaetzt", betrag: 320 }, { id: "Hotel", stand: "fehlend" }, { id: "Sprit", stand: "festgestellt", betrag: 41.3 }]);
    expect(k.je).toEqual({ geschaetzt: 320, gebunden: 465, festgestellt: 41.3 });
    expect(k.text).toBe("Teilsumme – festgestellt 41,30 € · gebunden 465,00 € · geschätzt ≈ 320,00 € · 1 Betrag fehlt");
  });
});

describe("④ décider : dernière condition, oui/non, borne, information utile (6.3, 7.4, 7.5, 7.7)", () => {
  it("dernière condition à lever sur gewinnKombiniert (E1-215)", () => {
    const rechne = (akt) => ({ A: { bereit: akt.includes("Renfort") && akt.includes("Fahrzeug") ? 8 : 0 } });
    const k = gewinnKombiniert(rechne, [], ["Renfort", "Fahrzeug"]);
    expect(k.beste.aktionen).toEqual(["Renfort", "Fahrzeug"]);
    expect(letzteBedingung(k).text).toBe("Noch 2 Bedingungen offen: Renfort, Fahrzeug");
    expect(letzteBedingung(k, ["Renfort"])).toEqual({ aktion: "Fahrzeug", offen: ["Fahrzeug"], text: "Letzte Bedingung: Fahrzeug" });
    expect(letzteBedingung(k, ["Renfort", "Fahrzeug"]).aktion).toBe(null);
    expect(letzteBedingung({ beste: null })).toBe(null);
  });
  it("wenn ja / wenn nein : l'effet de l'acceptation ET du refus (E1-268)", () => {
    const rechne = (a) => (a.Y === true ? "A bereit" : a.X === true ? "A bereit" : "A offen");
    expect(wennJaWennNein(rechne, ["Y", "X"], { X: false })).toEqual([
      { kandidat: "X", wennJa: "A bereit", wennNein: "A offen", entscheidet: true },
      { kandidat: "Y", wennJa: "A bereit", wennNein: "A offen", entscheidet: true },
    ]);
    expect(wennJaWennNein(rechne, ["Y"], { X: true })[0].entscheidet).toBe(false);
  });
  it("borne établie du manque (Hall) et raison de l'arrêt (E1-281)", () => {
    expect(mangelSchranke([
      { key: "A-SI", funktion: "SI", kandidaten: ["X"] }, { key: "B-SI", funktion: "SI", kandidaten: ["X"] },
      { key: "A-R", funktion: "R", kandidaten: ["R1", "R2"] }, { key: "B-R", funktion: "R", kandidaten: ["R1", "R2"] },
    ])).toEqual({ mindestensOffen: 1, begruendung: "2 Posten (SI) gleichzeitig, nur 1 geeignete Person" });
    expect(mangelSchranke([{ key: "a", funktion: "SI", kandidaten: ["X"] }]).mindestensOffen).toBe(0);
    expect(abbruchText({ vollstaendig: false, knoten: 200001, grenze: 200000 })).toBe("Suche nach 200001 Schritten abgebrochen (Grenze 200000) – keine Unmöglichkeit bewiesen");
  });
  it("l'information qui départage réellement (E1-303)", () => {
    const rang = (a) => (a.mietpreis === "hoch" && a.renfortZusage !== false ? "Variante Renfort" : "Variante Miete");
    const r = entscheidendeInformation(rang, [
      { id: "wetter", frage: "Regen?", werte: [true, false] },
      { id: "mietpreis", frage: "Wie teuer ist der Mietwagen?", werte: ["hoch", "niedrig"] },
    ]);
    expect(r.map((x) => [x.id, x.entscheidet])).toEqual([["mietpreis", true], ["wetter", false]]);
    expect(r[0].beste).toEqual({ hoch: "Variante Renfort", niedrig: "Variante Miete" });
  });
});

describe("⑤ comprendre : cause, dépendance, coïncidence ; récurrence ; reliquat ; bloc déplacé (4.1, 5.3, 6.6)", () => {
  const S = { von: 100, bis: null };
  const bz = (von, nach, typ = "haengt_an") => beziehung({ von, nach, typ, segment: S, quelle: "Test", pruefung: "geprueft" });
  const rel = [
    bz({ art: "ereignis", id: "werkstatt" }, { art: "fahrzeug", id: "F1" }),
    bz({ art: "fahrzeug", id: "F1" }, { art: "posten", id: "A-SI" }),
    bz({ art: "person", id: "X" }, { art: "posten", id: "B-SA" }),
    bz({ art: "person", id: "X" }, { art: "posten", id: "C-SA" }),
  ];
  it("cause avérée avec son chemin, dépendance commune, coïncidence seule (E1-100)", () => {
    const u = zusammenhang(rel, "ereignis:werkstatt", "posten:A-SI");
    expect([u.art, u.pfad.length]).toEqual(["ursache", 2]);
    expect(zusammenhang(rel, "posten:B-SA", "posten:C-SA")).toMatchObject({ art: "abhaengigkeit", gemeinsam: ["person:X"] });
    expect(zusammenhang(rel, "posten:A-SI", "posten:B-SA", { zeitA: { von: 0, bis: 10 }, zeitB: { von: 5, bis: 20 } }).art).toBe("koinzidenz");
    expect(zusammenhang(rel, "posten:A-SI", "posten:B-SA").art).toBe("kein_zusammenhang");
  });
  it("l'inédit et l'habituel non résolu (E1-103)", () => {
    const r = wiederkehr([
      { id: "1", art: "abwesenheit_spaet", objekt: "A", zeit: 10, geloest: true }, { id: "2", art: "abwesenheit_spaet", objekt: "A", zeit: 50 },
      { id: "3", art: "fahrzeug_defekt", objekt: "F1", zeit: 60 }, { id: "4", art: "fahrzeug_defekt", objekt: "F1", zeit: -500 },
    ], { fensterMin: 100, jetzt: 80 });
    expect(r.map((x) => [x.signatur, x.anzahl, x.offen, x.einstufung])).toEqual([["abwesenheit_spaet|A", 2, 1, "wiederkehrend"], ["fahrzeug_defekt|F1", 1, 1, "neu"]]);
  });
  it("reliquat ventilé par motif, jamais forcé (E1-232)", () => {
    const a = { name: "Leitstand", fenster: { von: 0, bis: 100 }, stand: 200, schichten: [
      { id: "s1", stunden: 8, beginn: 10 }, { id: "s2", stunden: 8, beginn: 20, korrigiertAm: 250 }, { id: "s3", stunden: 6, beginn: 30, zustand: "storniert" }, { id: "", stunden: 2 }] };
    const b = { name: "Bilanz", fenster: { von: 0, bis: 40 }, stand: 220, ausgeschlossen: ["storniert"], schichten: [
      { id: "s1", stunden: 7.5, beginn: 10 }, { id: "s4", stunden: 4, beginn: 90 }, { id: "s5", stunden: 3, beginn: 35 }] };
    const r = restErklaeren(a, b);
    expect(r.gruende.SPAETE_KORREKTUR).toEqual({ stunden: 8, ids: ["s2"] });
    expect(r.gruende.AUSGESCHLOSSEN).toEqual({ stunden: 6, ids: ["s3"] });
    expect(r.gruende.UNERKLAERT).toEqual({ stunden: 7, ids: ["s4", "s5"] });
    expect(r.gruende.OHNE_IDENTITAET).toEqual({ stunden: 2, ids: ["?"] });
    expect(r.rundung).toBe(0.5);
  });
  it("bloc déplacé : par sid, par signature unique, sinon à rapprocher (E1-190)", () => {
    const r = blockIdentitaet(
      [{ sid: "S1", engagementId: "A", funktion: "SI", dauer: 480 }, { engagementId: "A", funktion: "R", dauer: 480 }, { engagementId: "B", funktion: "SA", dauer: 480 }, { engagementId: "B", funktion: "SA", dauer: 480 }, { engagementId: "C", funktion: "R", dauer: 60 }],
      [{ sid: "S1", engagementId: "A", funktion: "SI", dauer: 480 }, { engagementId: "A", funktion: "R", dauer: 480 }, { engagementId: "B", funktion: "SA", dauer: 480 }, { engagementId: "D", funktion: "R", dauer: 60 }],
    );
    expect(r).toEqual({ paare: [{ alt: "S1", neu: "S1", wie: "sid" }, { alt: "#1", neu: "#1", wie: "eindeutig" }],
      zuKlaeren: [{ alt: "#2", kandidaten: ["#2"] }, { alt: "#3", kandidaten: ["#2"] }], weg: ["#4"], neu: ["#3"] });
  });
  it("pur", () => {
    for (const f of ["../messung.js", "../entscheidung.js", "../index.js"]) expect(reinheit(resolve(__dirname, f), { erlaubtUnter: resolve(__dirname, "../..") }).verboten, f).toEqual([]);
  });
});
