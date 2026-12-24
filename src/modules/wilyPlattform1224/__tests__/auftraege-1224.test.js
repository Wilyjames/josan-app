// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LE BANC DE « AUFTRÄGE » (lot 4). Monde inventé. Les vraies fonctions de l'app, aucune imitation :
//   ① le livre : pas lu se dit, vide se dit, et la phrase de tête compte exactement les lignes qu'elle annonce ;
//   ② chaque ligne : l'état de la porte de S2, et seulement les gestes encore vrais (en route, sans réponse, sans réseau : rien à refaire) ;
//   ③ « Heute » et « Frühere » : le jour de Berlin ;
//   ④ la colonne de droite : ordres permanents, rappels, questions à un autre service.
// ============================================================
import { describe, expect, it } from "vitest";
import { ANTWORT_FEHLT, WARTET_AUF_NETZ } from "../../../lib/assistent/antwortFehlt.js";
import { auftraegeSicht, dauerZeilen, fragenZeilen, rhythmusSatz, wachenZeilen } from "../daten/auftraege.js";
import { wannWort } from "../daten/quellen.js";

const JETZT = Date.parse("2026-12-24T18:00:00+01:00");
/** Les espaces insécables de l'écran : l'heure et son « Uhr », le jour et son heure, le point et ses voisins. */
const fest = (t) => t.replace(/ · /g, "\u00a0·\u00a0").replace(/(\d{2}:\d{2}) Uhr/g, "$1\u00a0Uhr").replace(/(heute|gestern|morgen|\d{2}\.|\d{4}), (?=\d{2}:\d{2})/g, "$1,\u00a0");
const zeile = (x) => ({ id: "a1", titel: "Enno Sandmark für morgen einplanen", frage: "Nimm Enno und schreib es ihm.", zeit: "2026-12-24T16:20:00+01:00", stand: "erledigt", standText: "Ausgeführt", grund: null, zurueck: [], ...x });
const OFFEN = { stand: "offen", standText: "Wartet auf dein Ja" }, NEIN = { stand: "gescheitert", standText: "Nicht ausgeführt" };
const sicht = (zeilen, mehr = {}) => auftraegeSicht({ zeilen, vorbereitungen: [], jetzt: JETZT, ...mehr });
const eine = (x, mehr) => { const S = sicht([zeile(x)], mehr); return [...S.wartend, ...S.heute, ...S.frueher][0]; };

describe("① das Buch", () => {
  it("nicht gelesen : das steht da, nie « keiner »", () => {
    const S = sicht(null);
    expect(S.gelesen).toBe(false);
    expect(S.satz).toBe("Nicht gelesen: Aufträge");
    expect([S.wartend, S.heute, S.frueher]).toEqual([[], [], []]);
  });
  it("leer, nichts offen, einer, mehrere : der Satz zählt genau die Zeilen darunter", () => {
    expect(sicht([]).satz).toBe("Noch nichts aufgetragen.");
    expect(sicht([zeile()]).satz).toBe("Nichts wartet auf dein Ja.");
    const eins = sicht([zeile(OFFEN)]);
    expect([eins.satz, eins.wartend.length]).toEqual(["Ein Auftrag wartet auf dein Ja.", 1]);
    const drei = sicht([zeile(OFFEN), zeile({ ...OFFEN, id: "a2" }), zeile({ id: "a3" })], { vorbereitungen: [{ dauerauftragId: "d1", faelligAm: "2026-12-24T15:00:00+01:00", satz: "Wer hat noch nicht bestätigt?", stand: "wartet_auf_ja", verpasst: 2 }, { dauerauftragId: "d2", faelligAm: "2026-12-23T15:00:00+01:00", satz: "alt", stand: "ja" }] });
    expect(drei.satz).toBe("3 Aufträge warten auf dein Ja.");
    expect(drei.wartend).toHaveLength(3);
    expect(drei.wartend.find((z) => z.vorbereitung)).toMatchObject({ titel: "Wer hat noch nicht bestätigt?", unter: fest("Dauerauftrag · fällig seit heute, 15:00 Uhr · 2 verpasst"), standText: "Wartet auf dein Ja" });
  });
  it("solange die Daueraufträge gelesen werden : keine Zahl, die noch wachsen kann", () => {
    const S = sicht([zeile(OFFEN)], { vorbereitungen: undefined });
    expect([S.laedt, S.satz]).toEqual([true, "Deine Aufträge"]);
    expect(S.wartend).toHaveLength(1);
  });
});

describe("② die Zeile und ihre Gesten", () => {
  it("ein Entwurf : « Ansehen » gibt den Satz mit SEINEM Entwurf zurück", () => {
    const z = eine(OFFEN);
    expect(z).toMatchObject({ ton: "gold", standText: "Wartet auf dein Ja", ansehen: { satz: "Nimm Enno und schreib es ihm.", entwurfId: "a1" }, verwerfen: true, nochmal: "", unter: fest("16:20 Uhr · „Nimm Enno und schreib es ihm.“") });
  });
  it("er läuft gerade : « Läuft », kein Ja und kein Verwerfen", () => {
    expect(eine(OFFEN, { laeuft: (id) => id === "a1" })).toMatchObject({ stand: "laeuft", standText: "Läuft", ton: "still", ansehen: null, verwerfen: false });
    expect(sicht([zeile(OFFEN)], { laeuft: () => true }).satz).toBe("Nichts wartet auf dein Ja.");
  });
  it("ausgeführt : Rückgängig nur, wenn die Tür es noch kann", () => {
    expect(eine({})).toMatchObject({ ton: "gut", zurueck: [], ansehen: null, verwerfen: false });
    expect(eine({ zurueck: ["Die Änderung im Plan zurücknehmen"] }).zurueck).toEqual(["Die Änderung im Plan zurücknehmen"]);
    expect(eine({ stand: "zurueck", standText: "Zurückgenommen" })).toMatchObject({ ton: "still", standText: "Zurückgenommen", zurueck: [], nochmal: "" });
  });
  it("nicht ausgeführt : der Grund steht da, und der Satz geht noch einmal zu Wily", () => {
    expect(eine({ ...NEIN, grund: "Steht an dem Tag schon im Plan." })).toMatchObject({ ton: "rot", standText: "Nicht ausgeführt", unter: fest("16:20 Uhr · Steht an dem Tag schon im Plan."), nochmal: "Nimm Enno und schreib es ihm." });
  });
  it("ohne Antwort vom Server, oder noch auf dem Gerät : nie « Nicht ausgeführt », nie « Noch einmal »", () => {
    expect(eine({ ...NEIN, grund: ANTWORT_FEHLT.text })).toMatchObject({ standText: "Nicht bestätigt", ton: "still", nochmal: "" });
    expect(eine({ ...NEIN, grund: `Plan. ${ANTWORT_FEHLT.text}` }).standText).toBe("Nicht bestätigt");
    expect(eine({ ...NEIN, grund: WARTET_AUF_NETZ.text })).toMatchObject({ standText: "Wartet auf Netz", ton: "still", nochmal: "" });
  });
  it("ohne Satz, oder Satz gleich Titel : kein leeres Zitat", () => {
    expect(eine({ frage: null }).unter).toBe(fest("16:20 Uhr"));
    expect(eine({ frage: "Enno Sandmark für morgen einplanen" }).unter).toBe(fest("16:20 Uhr"));
  });
});

describe("③ heute und früher", () => {
  it("der Tag von Berlin, das Neueste zuerst", () => {
    const S = sicht([zeile({ id: "nachts", zeit: "2026-12-23T23:30:00Z" }), zeile({ id: "abends", zeit: "2026-12-23T22:30:00Z" }), zeile({ id: "mittags", zeit: "2026-12-24T11:00:00Z" }), zeile({ id: "kaputt", zeit: "gestern" })]);
    expect(S.heute.map((z) => z.id)).toEqual(["mittags", "nachts"]);
    expect(S.frueher.map((z) => z.id)).toEqual(["abends", "kaputt"]);
  });
  it("die Uhrzeit in einem Wort", () => {
    expect(wannWort("2026-12-24T09:12:00+01:00", JETZT)).toBe("09:12\u00a0Uhr");   // insécable : « Uhr » ne tombe pas seul à la ligne
    expect(wannWort("2026-12-24T09:12:00+01:00", JETZT, true)).toBe("heute,\u00a009:12\u00a0Uhr");
    expect(wannWort("2026-12-23T09:12:00+01:00", JETZT)).toBe(fest("gestern, 09:12 Uhr"));
    expect(wannWort("2026-12-25T09:00:00+01:00", JETZT)).toBe(fest("morgen, 09:00 Uhr"));
    expect(wannWort("2026-12-21T09:12:00+01:00", JETZT)).toBe(fest("21.12., 09:12 Uhr"));
    expect(wannWort("2027-01-04T07:00:00+01:00", JETZT)).toBe(fest("04.01.2027, 07:00 Uhr"));
    expect(wannWort("irgendwann", JETZT)).toBe("");
  });
});

describe("④ die rechte Spalte", () => {
  it("Daueraufträge : der Takt in Worten ; beendet steht nicht mehr da", () => {
    expect(rhythmusSatz({ wochentag: 4, uhrzeit: "15:00" })).toBe(fest("jeden Freitag, 15:00 Uhr"));
    expect(rhythmusSatz({ taeglich: true, uhrzeit: "08:00" })).toBe(fest("täglich, 08:00 Uhr"));
    expect(rhythmusSatz({ uhrzeit: "08:00" })).toBe("nicht gelesen");
    const l = dauerZeilen([{ id: "d1", satz: "Wer hat noch nicht bestätigt?", rhythmus: { wochentag: 4, uhrzeit: "15:00" }, stand: "aktiv" }, { id: "d2", satz: "Fehlende Nachweise anfragen", rhythmus: { wochentag: 0, uhrzeit: "08:00" }, stand: "pausiert" }, { id: "d3", satz: "alt", stand: "beendet" }]);
    expect(l.map((z) => [z.titel, z.unter, z.an])).toEqual([["Wer hat noch nicht bestätigt?", fest("jeden Freitag, 15:00 Uhr"), true], ["Fehlende Nachweise anfragen", fest("jeden Montag, 08:00 Uhr · pausiert"), false]]);
    expect(dauerZeilen(null)).toEqual([]);
  });
  it("Erinnerungen : wann ; und worauf Wily achtet", () => {
    const l = wachenZeilen([{ id: "w1", art: "zeit", satz: "Angebot Musterstadt Gbf", faelligAm: "2026-12-25T09:00:00+01:00" }, { id: "w2", art: "tuev", satz: "TÜV XX-UE 100" }, { id: "w3", art: "ln", satz: "Sag mir, wenn er da ist", baustelle: "Beispielhausen Bf", kw: 52 }], JETZT);
    expect(l.map((z) => z.unter)).toEqual([fest("morgen, 09:00 Uhr"), "TÜV läuft ab", fest("Leistungsnachweis · Beispielhausen Bf · KW 52")]);
  });
  it("Fragen an andere : bei wem und seit wann ; beantwortet : die Antwort und von wem", () => {
    const l = fragenZeilen([{ id: "f1", frage: "Ist die Rechnung für Musterstadt Gbf raus?", an_profil: "verwaltung", angelegt_am: "2026-12-24T08:00:00+01:00" }, { id: "f2", frage: "Ist XX-UE 100 frei?", an_profil: "fuhrpark", angelegt_am: "2026-12-22T08:00:00+01:00", beantwortet_am: "2026-12-23T10:00:00+01:00", beantwortet_name: "Alba Testmann", antwort: "Ja, ab morgen.", ausgang: "antwort" }], JETZT);
    expect(l[0]).toMatchObject({ offen: true, antwort: "" });
    expect(l[0].unter).toMatch(/^wartet auf Antwort: \S.*\u00a0·\u00a0seit heute$/);
    expect(l[1]).toMatchObject({ offen: false, antwort: "Ja, ab morgen.", unter: fest("beantwortet · Alba Testmann · gestern, 10:00 Uhr") });
  });
});
