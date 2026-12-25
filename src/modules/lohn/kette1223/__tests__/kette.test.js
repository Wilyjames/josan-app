// ZWILLING-LOHN 1223 — la chaîne du mois de paie : états vrais, qui est dran, ce qui bloque. Personnes et montants fictifs.
import { describe, it, expect } from "vitest";
import { lohnKette, monatDran, naechsterMonat, vorigerMonat, SCHRITTE, RUECKGAENGIG } from "../kette.js"; import { RUECKNAHME } from "../../../assistent/handelnBueroHilfe.js";

const M = "2026-11", punkt = (id, offen) => ({ id, label: id, offen });
const zeile = (n, x = {}) => ({ name: `Muster ${n}`, maId: `m${n}`, brutto: 100 * n, auszahlung: 90 * n, ...x });
const sd = { mitarbeiter: [1, 2].map((n) => ({ id: `m${n}`, name: `Muster ${n}` })) };
const welt = (x = {}) => ({
  darf: true, jePerson: true, sd, abschluss: {}, antraege: [], vorschussBeantragt: [], zeilen: [], kraftstoffOffen: [], fuhrparkOffen: [], azk: [], klaerungen: [],
  freigaben: Object.fromEntries([1, 2].map((n) => [`${M}|m${n}`, { status: "freigegeben", brutto: 100 * n }])), exporte: [{ monat: M, typ: "DATEV", status: "aktuell" }],
  abrechnungen: [1, 2].map((n) => ({ maId: `m${n}`, monat: M })), res: { rows: [zeile(1), zeile(2)] }, blocker: { gesamt: 0, ohneSatz: 0, anomalienHoch: 0, namen: [] },
  offen: { bestaetigung: [], istOffen: [], istFehlt: [] }, pruefung: { punkte: ["bestaetigt", "ist", "ln", "lohnpruefung", "klaerung"].map((i) => punkt(i, 0)) }, ...x,
});
const je = (D, o = {}) => { const k = lohnKette(D, { monat: M, heute: "2026-12-05", ...o }); return { k, s: Object.fromEntries(k.schritte.map((v) => [v.id, v])) }; };

describe("lohnKette", () => {
  it("dix étapes, dans l'ordre ; tout est fait et clos → fertig", () => {
    const { k } = je(welt({ abschluss: { [M]: { status: "geschlossen" } } }));
    expect(k.schritte.map((v) => v.id)).toEqual(SCHRITTE.map((v) => v.id).slice(0, 10)); expect(k.fertig).toBe(true); expect(k.aktuell).toBe(null); expect(k.offen).toBe(0);
  });
  it("sans droit Lohn : rien", () => expect(lohnKette({ darf: false }, { monat: M, heute: "2026-12-05" })).toBe(null));
  it("une Schicht non confirmée bloque la Prüfung, la Freigabe et la clôture ; la première étape à faire est nommée", () => {
    const s0 = { maId: "m1", name: "Muster 1", datum: "2026-11-10" };
    const { k, s } = je(welt({ freigaben: {}, exporte: [], abrechnungen: [], offen: { bestaetigung: [s0], istOffen: [], istFehlt: [] }, pruefung: { punkte: [punkt("bestaetigt", 1), punkt("lohnpruefung", 0)] } }));
    expect(s.stunden).toMatchObject({ stand: "offen", zahl: 1, geste: { view: "unbest" }, personen: [{ name: "Muster 1", text: "1 Schicht" }] });
    expect(s.stunden.grund).toEqual(["1 Schicht ist nicht bestätigt"]);
    expect(s.freigabe).toMatchObject({ stand: "offen", personen: [{ text: "noch etwas offen" }, { text: "bereit" }] });   // la seconde personne n'attend rien
    expect(s.abschluss.stand).toBe("wartet"); expect(k.aktuell.id).toBe("stunden");
  });
  it("la Freigabe se juge par personne, comme la porte de l'écran : qui n'a rien d'ouvert peut être libéré", () => {
    const { s } = je(welt({ freigaben: {}, res: { rows: [zeile(1, { ohneSatz: 3 }), zeile(2)] }, blocker: { gesamt: 3, ohneSatz: 3, anomalienHoch: 0, namen: ["Muster 1"] }, pruefung: { punkte: [punkt("lohnpruefung", 3)] } }));
    expect(s.pruefung).toMatchObject({ stand: "offen", grund: ["1 Person ohne Stundensatz (3 Schichten)"] });
    expect(s.freigabe).toMatchObject({ stand: "offen", grund: ["2 von 2 Personen sind nicht freigegeben", "1 Person kann jetzt freigegeben werden"], geste: { anker: "lohn-freigeben" } });
    expect(s.freigabe.personen.map((p) => p.text)).toEqual(["ohne Stundensatz", "bereit"]); expect(s.abschluss.stand).toBe("wartet");
    expect(je(welt({ freigaben: {}, res: { rows: [zeile(1, { ohneSatz: 1 })] }, pruefung: { punkte: [punkt("lohnpruefung", 1)] } })).s.freigabe).toMatchObject({ stand: "wartet", geste: null, blockiert: ["Prüfung"] });
    expect(je(welt({ freigaben: {}, sperren: new Set(["m1", "m2"]) })).s.freigabe.personen.map((p) => p.text)).toEqual(["Dokumente nicht in Ordnung", "Dokumente nicht in Ordnung"]);
    const u = je(welt({ freigaben: {}, sperren: new Map([["m1", {}], ["m2", {}]]), ungeprueft: new Set(["m2"]) })).s.freigabe; expect(u.personen.map((p) => p.text)).toEqual(["Dokumente nicht in Ordnung", "Dokumente nicht geprüft"]); expect(u.grund.join(" ")).toContain("noch nicht geprüft"); expect(u.bereite).toEqual([]);
  });
  it("deux raisons se disent toutes les deux : sans Stundensatz ET gesperrt pour ses documents, comme le bandeau de l'écran Lohn-Monat", () => {
    const f = je(welt({ freigaben: {}, res: { rows: [zeile(1, { ohneSatz: 2 }), zeile(2)] }, sperren: new Map([["m1", {}]]), blocker: { gesamt: 2, ohneSatz: 2, anomalienHoch: 0, namen: ["Muster 1"] }, pruefung: { punkte: [punkt("lohnpruefung", 2)] } })).s.freigabe;
    expect(f.personen.map((p) => p.text)).toEqual(["ohne Stundensatz, Dokumente nicht in Ordnung", "bereit"]); expect(f.bereite).toHaveLength(1); expect(f.grund.join(" ")).toMatch(/1 Person.*Dokument/);
  });
  it("un Vorschuss demandé après la fin du mois est l'affaire du mois suivant", () => expect(je(welt({ vorschussBeantragt: [{ name: "Muster 1", betrag: 5, createdAt: "2026-12-03T08:00:00Z" }] })).s.vorschuss.stand).toBe("fertig"));
  it("une semaine du plan pas lue : du mois, elle est nommée et rien n'est compté ; d'avant, personne n'est « prêt »", () => {
    const { s, k } = je(welt({ res: null, pruefung: null, offen: null, zeilen: null, azk: null, blocker: null, planFehlt: "KW 45 (02.11-08.11.26)" }));
    expect(s.stunden).toMatchObject({ stand: "nicht_gelesen", zahl: null, grund: ["Nicht gelesen: KW 45 (02.11-08.11.26)"] }); expect(s.freigabe.stand).toBe("nicht_gelesen"); expect(k.fertig).toBe(false);
    const f = je(welt({ freigaben: {}, planFrueher: "KW 40" })).s.freigabe; expect(f.bereite).toEqual([]); expect(f.personen.map((p) => p.text)).not.toContain("bereit"); expect(f.grund[1]).toContain("Nicht gelesen: KW 40");
  });
  it("source non lue : « nicht gelesen », jamais fertig ni 0, et la suite attend", () => {
    const { k, s } = je(welt({ antraege: null, freigaben: {} }));
    expect(s.abwesenheit).toMatchObject({ stand: "nicht_gelesen", zahl: null }); expect(s.freigabe.stand).toBe("wartet"); expect(k.nichtGelesen).toEqual(["Urlaub und Krankheit"]); expect(k.fertig).toBe(false);
  });
  it("une Freigabe dont le Brutto a changé n'est plus une Freigabe", () => {
    const { s } = je(welt({ res: { rows: [zeile(1, { brutto: 120 }), zeile(2)] } }));
    expect(s.freigabe).toMatchObject({ stand: "offen", zahl: 1, grund: ["1 von 2 Personen sind nicht freigegeben", "1 Person kann jetzt freigegeben werden", "Bei 1 Person hat sich der Lohn seit der Freigabe geändert: neu freigeben"], personen: [{ text: "Lohn seit der Freigabe geändert" }] });
  });
  it("une Freigabe reprise dit sa raison et n'entre plus dans un Ja groupé ; sans « Beträge je Person », la reprise se dit sans la raison", () => {
    const F = { [`${M}|m1`]: { status: "zurückgenommen", freigabeZurueckGrund: "Stunden falsch" } };
    const { s } = je(welt({ freigaben: F })); expect(s.freigabe.bereite.map((x) => x.name)).toEqual(["Muster 2"]); expect(s.freigabe.personen.map((x) => x.text)).toEqual(["Freigabe zurückgenommen: Stunden falsch", "bereit"]);
    expect(s.freigabe.grund).toContain("Bei 1 Person wurde die Freigabe zurückgenommen: im Lohn einzeln neu freigeben"); expect(s.freigabe.stand).toBe("offen");
    { const w = je(welt({ freigaben: { [`${M}|m1`]: { status: "zurückgenommen", freigabeZurueckGrund: RUECKGAENGIG } } })).s.freigabe; expect(RUECKGAENGIG).toBe(RUECKNAHME); expect(w.bereite.map((x) => x.name)).toEqual(["Muster 1", "Muster 2"]); expect(w.personen[0].text).toBe("bereit"); }   // « Rückgängig » : sofort wieder freigebbar
    expect(je(welt({ freigaben: { [`${M}|m1`]: { status: "zurückgenommen" } } })).s.freigabe.personen[0].text).toBe("Freigabe zurückgenommen");
  });
  it("Vorschuss : demandé, puis accordé mais pas retenu", () => {
    expect(je(welt({ vorschussBeantragt: [{ mitarbeiterId: "m1", name: "Muster 1", betrag: 50 }] })).s.vorschuss).toMatchObject({ stand: "offen", geste: { view: "antr" }, personen: [{ betrag: 50 }] });
    expect(je(welt({ zeilen: [{ maId: "m2", name: "Muster 2", vorschussOffen: 30 }] })).s.vorschuss).toMatchObject({ stand: "offen", geste: { lohnSeg: "abzuege" } });
  });
  it("les montants par personne seulement pour qui lit la paie par personne", () => {
    const x = { kraftstoffOffen: [{ maId: "m1", maName: "Muster 1", betrag: 12 }] };
    expect(je(welt(x)).s.abzuege.personen[0].betrag).toBe(12); expect(je(welt({ ...x, jePerson: false })).s.abzuege.personen[0]).not.toHaveProperty("betrag");
  });
  it("après le jour de paie, l'étape ouverte hängt", () => expect(je(welt({ freigaben: {} }), { heute: "2026-12-16" }).s.freigabe.stand).toBe("haengt"));
  it("le mois court encore : une Schicht de demain ne doit rien, la Freigabe attend la fin du mois", () => {
    const { s } = je(welt({ freigaben: {}, offen: { bestaetigung: [{ name: "Muster 1", datum: "2026-11-28" }], istOffen: [], istFehlt: [] }, pruefung: { punkte: [punkt("bestaetigt", 1), punkt("ln", 9)] } }), { heute: "2026-11-20" });
    expect(s.stunden).toMatchObject({ stand: "laeuft", zahl: 0 }); expect(s.freigabe).toMatchObject({ stand: "wartet", blockiert: ["Der Monat läuft bis 30.11.2026"] });
  });
  it("beiMir : seulement le profil dont c'est l'étape", () => {
    expect(je(welt({ freigaben: {} }), { profil: "lohn" }).s.freigabe.beiMir).toBe(true); expect(je(welt({ freigaben: {} }), { profil: "chefin" }).s.freigabe.beiMir).toBe(false);
  });
  it("solange die Prüfung offen ist, wird der Monat nicht zum Abschließen vorgelegt", () => {
    const { s: x } = je(welt({ pruefung: { punkte: [punkt("klaerung", 1)] }, klaerungen: [{ id: "k1", name: "Muster 1", status: "geklärt" }], blocker: { gesamt: 0, ohneSatz: 0, anomalienHoch: 0, namen: [] } }));
    expect(x.pruefung.stand).toBe("offen"); expect(x.freigabe.stand).toBe("fertig"); expect(x.abschluss.stand).toBe("wartet"); expect(x.abschluss.blockiert).toEqual(["Prüfung"]);
  });
  it("ein geschlossener Monat bleibt dran, bis seine DATEV-Datei und seine Abrechnungen da sind ; wer das hier nie macht, wartet nicht", () => {
    const zu = { "2026-11": { status: "geschlossen" } }, D = (monat, o = {}) => ({ monat, typ: "DATEV", status: "neu", ...o }), dran = (o) => monatDran(zu, "2026-12-05", o);
    expect(dran({ exporte: [D("2026-10")] })).toBe("2026-11"); expect(dran({ exporte: [D("2026-10"), D("2026-11", { status: "archiviert" })] })).toBe("2026-11");
    expect(dran({ exporte: [D("2026-10"), D("2026-11")] })).toBe("2026-12"); expect(dran({ exporte: [{ monat: "2026-10", typ: "CSV" }] })).toBe("2026-12"); expect(dran({ exporte: null, abrechnungen: null })).toBe("2026-12");
    expect(dran({ abrechnungen: [{ monat: "2026-10" }] })).toBe("2026-11"); expect(dran({ abrechnungen: [{ monat: "2026-10" }, { monat: "2026-11" }] })).toBe("2026-12");
  });
  it("premier usage : un mois clos il y a peu reste, tant que DATEV, une Abrechnung par personne ou l'Auszahlung manquent ; quatorze jours, puis on n'attend plus", () => {
    const zu = { "2026-11": { status: "geschlossen", geschlossenAm: "2026-12-24T05:00:00Z" } }, F = { "2026-11|m1": { status: "freigegeben" }, "2026-11|m2": { status: "freigegeben" } }, d = [{ monat: "2026-11", typ: "DATEV", status: "neu" }], A = (n) => Array.from({ length: n }, (_, i) => ({ monat: "2026-11", maId: `m${i + 1}` })), Z = ["m1", "m2"].map((person) => ({ monat: "2026-11", person, zurueck: null }));
    const dran = (o, heute = "2026-12-24") => monatDran(zu, heute, { exporte: [], abrechnungen: [], freigaben: F, ...o });
    expect(dran({})).toBe("2026-11"); expect(dran({ exporte: d })).toBe("2026-11"); expect(dran({ exporte: d, abrechnungen: A(1) })).toBe("2026-11"); expect(dran({ exporte: d, abrechnungen: A(2) })).toBe("2026-12");
    expect(dran({ exporte: d, abrechnungen: A(2), auszahlungen: [] })).toBe("2026-11"); expect(dran({ exporte: d, abrechnungen: A(2), auszahlungen: Z })).toBe("2026-12");
    expect(monatDran({ "2026-11": { status: "geschlossen", geschlossenAm: "2026-12-02T05:00:00Z" } }, "2026-12-17", { exporte: [], abrechnungen: [] })).toBe("2026-12"); expect(dran({ exporte: null, abrechnungen: null })).toBe("2026-12");
  });
  it("les mois : bords d'année, mois dont il s'agit", () => {
    expect(naechsterMonat("2026-12")).toBe("2027-01"); expect(vorigerMonat("2026-01")).toBe("2025-12");
    expect(monatDran({}, "2026-12-05")).toBe("2026-11"); expect(monatDran({ "2026-11": { status: "geschlossen" } }, "2026-12-05")).toBe("2026-12"); expect(monatDran(null, "2026-12-05")).toBe("2026-11");
  });
});

describe("Auszahlung (étape 11, migration 20261224000600)", () => {
  const Z = (n, x = {}) => ({ monat: M, person: `m${n}`, bezahltAm: "2026-12-15", von: "Admin Erfunden", zurueck: null, ...x }), aus = (D, o) => je(welt(D), o).s.auszahlung;
  it("le serveur n'a pas la porte : dix étapes, comme hier ; lecture tombée : nicht gelesen", () => {
    expect(aus({})).toBe(undefined); expect(aus({ auszahlungen: null })).toMatchObject({ stand: "nicht_gelesen", zahl: null });
  });
  it("freigegeben et pas confirmé : un cas chez l'Administrator ; confirmé pour tous : fertig", () => {
    const s = aus({ auszahlungen: [Z(1)] }, { profil: "master" }); expect(s).toMatchObject({ stand: "offen", dran: "master", beiMir: true, zahl: 1, bereite: [{ id: "m2", name: "Muster 2", auszahlung: 180 }], bezahlt: [{ id: "m1", am: "2026-12-15" }], grund: ["Bei 1 Person ist der Lohn freigegeben und noch nicht als bezahlt bestätigt"] });
    expect(aus({ auszahlungen: [Z(1), Z(2)] }).stand).toBe("fertig"); expect(aus({ auszahlungen: [] }, { heute: "2026-12-16" }).stand).toBe("haengt");
  });
  it("pas freigegeben : on attend la Freigabe ; rien à verser : rien à confirmer ; reprise : la raison se lit", () => {
    expect(aus({ freigaben: {}, auszahlungen: [] })).toMatchObject({ stand: "wartet", blockiert: ["Freigabe je Person"], bereite: [] });
    expect(aus({ auszahlungen: [Z(1)], res: { rows: [zeile(1), zeile(2, { auszahlung: 0 })] } }).stand).toBe("fertig");
    // 0 € faute de Stundensatz n'est pas « rien à verser » : nommée, pas à confirmer ; pareil sans les montants
    for (const x of [{ auszahlung: 0 }, { auszahlung: undefined, nichts: true }]) expect(aus({ auszahlungen: [Z(1)], res: { rows: [zeile(1), zeile(2, { ...x, ohneSatz: 3 })] } })).toMatchObject({ zahl: 1, bereite: [], grund: ["Bei 1 Person fehlt der Stundensatz"], personen: [{ text: "ohne Stundensatz" }] });
    expect(aus({ auszahlungen: [Z(1), Z(2, { zurueck: { von: "Admin", grund: "Kam zurück" } })] }).personen.map((p) => p.text)).toEqual(["Zahlung zurückgenommen: Kam zurück"]);
  });
  it("le mois clos garde l'étape, et reste montré tant qu'une personne freigegeben n'est pas confirmée ; une maison qui n'a jamais confirmé n'attend pas", () => {
    const zu = { [M]: { status: "geschlossen" } }, F = welt().freigaben; expect(aus({ abschluss: zu, auszahlungen: [Z(1)] }).stand).toBe("offen");
    expect(monatDran(zu, "2026-12-20", { auszahlungen: [Z(1)], freigaben: F })).toBe(M); expect(monatDran(zu, "2026-12-20", { auszahlungen: [Z(1), Z(2)], freigaben: F })).toBe("2026-12"); expect(monatDran(zu, "2026-12-20", { auszahlungen: [], freigaben: F })).toBe("2026-12"); expect(monatDran(zu, "2026-12-20")).toBe("2026-12");
  });
});
