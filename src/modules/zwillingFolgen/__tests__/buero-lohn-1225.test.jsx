// 25.12.2026 (A6) · la suite avant chaque geste de la Verwaltung et du Lohn. Monde inventé.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { dokumentSicht, typSicht, funktionSicht, schulungSicht, schulungWegSicht, urlaubSicht, psaSicht, kostenSicht } from "../buero.js";
import { mitRegelFrage, regelUnterschied } from "../regelFragen.jsx";
import { geprueftSchreiben } from "../../lohn/stammdatenRueckleser.js";
import { frageHostSetzen } from "../../../lib/frage.js";
import * as LO from "../lohn.js";
import { lohnGerechnet } from "../FolgenLohn.jsx";
import { satzLaeufe } from "../lohnLesen.js";
import { FolgenLohnTor, FolgenBueroTor } from "../FolgenTor.jsx";
import { folgenVorGesteSetzen } from "../schalter.js";
import { konditionenProbe, konditionenAnwenden } from "../../lohn/konditionen.js";
import { sdZumTag } from "../../../lib/lohn.js";

const heute = "2026-12-21";
const typ = { id: "T1", name: "Schein", pflicht: true }, dok = { id: "D1", mitarbeiterId: "M1", typId: "T1", ablaufAm: "2027-12-31", pruefung: { status: "geprueft" } };
const e = (datum, mehr = {}) => ({ maId: "M1", name: "Ben Muster", funktion: "BE", datum, von: "06:00", bis: "14:00", baustelle: "Süd", ...mehr });
const S = (mehr = {}) => ({ leute: [{ id: "M1", name: "Ben Muster" }, { id: "M2", name: "Ana Beispiel" }], einstellungen: { nachweisSperre: { aktiv: true } }, maDokumente: [dok], dokumentTypen: [typ], schulungen: [], einsaetze: [e("2026-12-22"), e("2026-12-23"), e("2026-12-18")], abwesend: [], feiertage: ["2026-12-25"], heute, ...mehr });
const keineStriche = (s) => expect(JSON.stringify(s)).not.toMatch(/[–—] |\.\.|undefined|NaN|\bnull\b/u);

describe("Personalakte", () => {
  it("un papier s'en va : les Schichten à venir comptées, la première nommée, « anfordern » proposé, le nom du papier jamais dit", () => {
    const s = dokumentSicht(S(), { was: "weg", dokument: { id: "D1", typId: "T1" }, maId: "M1", heute });
    expect(s.art).toBe("folgen"); expect(s.zahl).toBe("2 Schichten"); expect(s.was).toContain("Di 22.12"); expect(s.loesen.dinge[0].id).toBe("nachweis_laeuft_ab:dokument:M1:T1");
    expect(JSON.stringify(s)).not.toContain("Schein"); expect(s.was).not.toMatch(/\.$/u);
  });
  it("personne de prévu, ou plan pas lu : une phrase vraie, ou le silence", () => {
    expect(dokumentSicht(S({ einsaetze: [] }), { was: "weg", dokument: dok, maId: "M1", heute }).satz).toContain("keine geplante Schicht");
    expect(dokumentSicht(S({ einsaetze: null }), { was: "weg", dokument: dok, maId: "M1", heute })).toBe(null);
  });
  it("un type devient obligatoire ou ne l'est plus", () => {
    const s = typSicht(S({ dokumentTypen: [{ ...typ, pflicht: false }], maDokumente: [] }), { typId: "T1", nachher: typ, heute });
    expect(s.art).toBe("folgen"); expect(s.loesen.dinge).toHaveLength(1);
    expect(s.was).toContain("die Planung bleibt"); const alt = [{ ...dok, ablaufAm: "2026-12-01" }];
    const zu = typSicht(S({ dokumentTypen: [{ ...typ, pflicht: false }], maDokumente: alt }), { typId: "T1", nachher: typ, heute }); expect(zu.was).toContain("gesperrt"); expect(zu.zahl).toBe("2 Schichten");
    expect(typSicht(S({ maDokumente: alt }), { typId: "T1", nachher: null, heute }).satz).toContain("nicht mehr gesperrt");
  });
  it("une seule case de la Plansperre change : seules ses Schichten comptent ; une Schicht sans fonction prend celle de la personne, sinon Helfer", () => {
    const frei = { ...typ, pflicht: false }, ohneFn = [{ ...e("2026-12-22"), funktion: "" }];
    expect(typSicht(S({ dokumentTypen: [frei], maDokumente: [] }), { typId: "T1", nachher: typ, heute, funktion: "200" }).satz).toBe("Keine geplante Schicht ändert sich dadurch.");
    const helfer = { ...frei, voraussetzungFuerFunktionen: ["200"] };
    expect(typSicht(S({ dokumentTypen: [frei], maDokumente: [], einsaetze: ohneFn, maFunktionen: {} }), { typId: "T1", nachher: helfer, heute, funktion: "200" }).zahl).toBe("1 Person");
  });
  it("déjà bloqué pour une autre raison : dit, et jamais « die Planung bleibt »", () => {
    const zwei = { id: "T2", name: "Anderer", pflicht: true }, alt = { ...dok, id: "D2", typId: "T2", ablaufAm: "2026-12-01" };
    const s = typSicht(S({ dokumentTypen: [{ ...typ, pflicht: false }, zwei], maDokumente: [alt] }), { typId: "T1", nachher: typ, heute });
    expect(s.zahl).toBe("1 Person"); expect(s.was).toContain("schon aus einem anderen Grund gesperrt"); expect(s.was).not.toContain("Planung bleibt"); keineStriche(s);
  });
  it("une fonction s'en va : « behalten » jusqu'après la dernière Schicht", () => {
    const s = funktionSicht(S(), { maId: "M1", vorher: ["BE"], nachher: [], heute });
    expect(s.behalten).toHaveLength(1); expect(s.loesung.satz).toContain("23.12"); expect(funktionSicht(S(), { maId: "M1", vorher: ["BE"], nachher: ["BE"], heute })).toBe(null); keineStriche(s);
  });
  it("une formation tombe sur deux Schichten : le prochain jour libre, jamais un férié ni un week-end", () => {
    const s = schulungSicht(S(), { schulung: { mitarbeiterId: "M1", von: "2026-12-22", bis: "2026-12-22" }, heute });
    expect(s.zahl).toBe("1 Schicht"); expect(s.neu).toEqual({ von: "2026-12-24", bis: "2026-12-24" });
    expect(schulungSicht(S(), { schulung: { mitarbeiterId: "M1", von: "2026-12-23", bis: "2026-12-24" }, heute }).neu.von).toBe("2026-12-28"); keineStriche(s);
    expect(schulungWegSicht(S(), { schulung: { mitarbeiterId: "M1", von: "2026-12-22", bis: "2026-12-23" }, heute }).satz).toContain("wieder planbar");
  });
});

describe("Lohn", () => {
  const D = { jePerson: true, monat: "2026-12", res: { rows: [{ maId: "M1", name: "Ben Muster", brutto: 900, auszahlung: 800 }, { maId: "M2", name: "Ana Beispiel", brutto: 500, auszahlung: 500 }] }, istFrei: (A) => A.maId === "M2" };
  it("libérer, reprendre, DATEV : les mêmes nombres que l'écran", () => {
    expect(LO.freigabeSicht({ frei: 3, alle: 9, monat: "2026-12" }).satz).toContain("4 von 9");
    expect(LO.freigabeSicht({ frei: 8, alle: 9, monat: "2026-12" }).satz).toContain("alle 9 Löhne"); expect(LO.freigabeSicht({ frei: 0, alle: 0, monat: "2026-12" })).toBe(null);
    expect(LO.ruecknahmeSicht({ namen: ["Ben Muster"], frei: 4, alle: 9, monat: "2026-12" }).satz).toContain("3 von 9");
    const s = LO.datevSicht({ ohne: [{ name: "Ben Muster", maId: "M1" }], alle: 9, monat: "2026-12" }); expect(s.loesen.dinge[0].id).toBe("lohnperson:M1"); keineStriche(s);
  });
  it("une retenue : ce que la personne touche après ; trop : ce qui passe encore ; déjà libéré : le mois suivant", () => {
    expect(LO.auszahlungSicht(D, { maId: "M1", betrag: 100 }).satz).toMatch(/700,00 € statt 800,00 €/u);
    expect(LO.auszahlungSicht(D, { maId: "M1", betrag: -50 }).satz).toMatch(/850,00 €/u);
    const s = LO.auszahlungSicht(D, { maId: "M1", betrag: 1000, teilbar: true }); expect(s.neu).toEqual({ betrag: 800 }); expect(s.zahl).toBe("200,00 €");
    expect(LO.auszahlungSicht(D, { maId: "M1", betrag: 1000 }).neu).toBe(undefined);
    expect(LO.auszahlungSicht(D, { maId: "M2", betrag: 100 }).satz).toContain("schon frei");
  });
  it("un mois pas fini : « bisher », jamais un total qu'on n'a pas ; un mois à venir : pas de faux manque", () => {
    expect(LO.auszahlungSicht({ ...D, heute: "2026-12-10" }, { maId: "M1", betrag: 100 }).satz).toMatch(/bisher 800,00 € .* 700,00 €/u);
    const n = LO.auszahlungSicht({ ...D, heute: "2026-11-30" }, { maId: "M1", betrag: 5000 }); expect(n.art).toBe("ruhig"); expect(n.satz).toContain("noch nicht verdient");
    expect(LO.auszahlungSicht({ ...D, heute: "2026-11-30" }, { maId: "GIBTS-NICHT", name: "Ohne Zeile", betrag: 50 }).satz).toContain("noch nicht verdient"); // vor dem Monat hat niemand eine Zeile : kein « keinen Lohn »
  });
  it("Kürzung sans droit saisi, et Soll-Stunden seules : la ligne le dit", () => {
    expect(LO.kuerzungSicht({ anspruch: null, tage: "", name: "Ben Muster" }).was).toContain("ist nicht eingetragen");
    expect(LO.bueroKonditionSicht({ name: "Ben Muster", monat: "2026-12", vorher: {}, nachher: { modus: "stunden", stundenMonat: "100" } }).satz).toBe("Ben Muster soll ab Dezember 2026 100 Stunden im Monat arbeiten. Der Lohn bleibt gleich.");
    expect(LO.bueroKonditionSicht({ name: "Ben Muster", monat: "2026-12", vorher: {}, nachher: { modus: "stunden", stundenMonat: "" } })).toBe(null);
  });
  it("rouvrir un mois : ce que le nouveau calcul change, et où va l'argent déjà payé", () => {
    const a = { damals: 900, jetzt: 900, auszahlungDamals: 800, auszahlungJetzt: 850, auszahlungDifferenz: 50 }, s = LO.oeffnenSicht({ monat: "2026-12", abw: a, ausgezahlt: "ja" });
    expect(s.zahl).toBe("50,00 €"); expect(s.was).toContain("mehr Auszahlung als beim Abschluss: heute gerechnet 850,00 € statt 800,00 €"); expect(s.was).toContain("kommt mit dem Lohn für Januar 2027"); keineStriche(s);
    expect(LO.oeffnenSicht({ monat: "2026-11", abw: { ...a, auszahlungJetzt: 800, auszahlungDifferenz: 0 } }).satz).toContain("nichts geändert"); expect(LO.oeffnenSicht({ monat: "2026-11", abw: null })).toBe(null);
  });
  it("fermer le mois : qui n'est pas libéré est nommé ; tout libéré : dit", () => {
    const s = LO.abschlussSicht({ ohne: [{ name: "Ben Muster", maId: "M1" }], alle: 9, monat: "2026-12" }); expect(s.was).toContain("noch nicht frei: Ben Muster"); expect(s.loesen.dinge).toHaveLength(1); expect(LO.abschlussSicht({ ohne: [], alle: 9, monat: "2026-12" }).satz).toContain("Alle 9 Löhne");
  });
  it("sans « Beträge je Person », ou pas lu : aucun montant", async () => {
    expect(LO.auszahlungSicht({ ...D, jePerson: false }, { maId: "M1", betrag: 100 })).toBe(null);
    expect(await lohnGerechnet("auszahlung", { maId: "M1", betrag: 1 }, "qm", { lohnStand: async () => null })).toBe(null);
  });
  it("un taux : avant et après, calculés ; les mois clos n'y sont pas", async () => {
    const gefragt = [], P = { ...D, abschluss: { "2026-10": { status: "geschlossen" } }, konditionen: [], probe: async (x) => { gefragt.push(x.monat); return { vorher: [{ maId: "M1", name: "Ben Muster", brutto: 900 }], nachher: [{ maId: "M1", name: "Ben Muster", brutto: 960 }] }; } };
    const l = await satzLaeufe(P, { ab: "2026-10-01", kondition: { art: "grundlohn", mitarbeiterId: "M1", wert: 16, gueltigAb: "2026-10-01" } });
    expect(gefragt).toEqual(["2026-11", "2026-12"]); expect(LO.satzSicht(l).satz).toMatch(/1\.920,00 € statt 1\.800,00 €/u);
    expect(LO.satzSicht([{ monat: "2026-12", vorher: D.res.rows, nachher: D.res.rows.map((A) => ({ ...A, brutto: A.brutto + 10 })) }]).was).toContain("20,00 € mehr");
  });
  it("la preuve par calcul ne laisse rien derrière elle : le barème d'avant vaut de nouveau", () => {
    const sd = { mitarbeiter: [{ id: "M1", name: "Ben Muster", grundlohn: 15 }], loehne: { M1: { grundlohn: 15 } } }, k = (wert) => [{ art: "grundlohn", mitarbeiterId: "M1", wert, gueltigAb: "2026-12-01" }], lies = () => JSON.stringify(sdZumTag(sd, "2026-12-10"));
    konditionenAnwenden(k(20)); const vor = lies(); const drin = konditionenProbe(k(30), lies); expect(drin).not.toBe(vor); expect(lies()).toBe(vor);
    expect(() => konditionenProbe(k(30), () => { throw new Error("x"); })).toThrow(); expect(lies()).toBe(vor); konditionenAnwenden([]);
  });
  it("AZK, Kürzung, Büro, Klärung", () => {
    expect(LO.azkSicht({ saldo: 10, stunden: "2,5" }).satz).toContain("12,5 Stunden"); const s = LO.azkSicht({ saldo: 10, stunden: -14 }); expect(s.neu).toEqual({ stunden: "-10" }); expect(LO.azkSicht({ saldo: null, stunden: 2 })).toBe(null); expect(LO.azkSicht({ saldo: 1, stunden: "" })).toBe(null);
    expect(LO.kuerzungSicht({ anspruch: 30, tage: "2,5", name: "Ben Muster" }).satz).toContain("27,5 statt 30"); expect(LO.kuerzungSicht({ anspruch: 30, tage: "40" }).art).toBe("folgen");
    expect(LO.klaerungSicht({ offen: 1, monat: "2026-12" }).satz).toContain("letzte offene Fall"); expect(LO.klaerungSicht({ offen: null })).toBe(null);
    expect(LO.bueroWegSicht({ name: "Ana Beispiel", stunden: 8, summe: 40, monat: "2026-12" }).satz).toContain("32 Stunden"); expect(LO.bueroMonatSicht({ stunden: 40, personen: 1, monat: "2026-12" }).satz).toContain("fest");
  });
});
describe("les autres gestes", () => {
  it("congés, équipement, coûts, bureau", () => {
    expect(urlaubSicht(null, { name: "Ben Muster", vorher: 10, nachher: 7.5 }).satz).toBe("Ben Muster hat dann noch 7,5 Tage Rest, heute sind es 10."); expect(urlaubSicht(null, { nachher: null })).toBe(null); expect(urlaubSicht(null, { name: "Ben Muster", nachher: -2 }).zahl).toBe("2 Tage");
    expect(psaSicht(null, { name: "Helm", bestand: 3, menge: 10, mindest: 5 }).satz).toBe("Helm: danach 13 Stück im Bestand, heute 3."); expect(psaSicht(null, { name: "Helm", bestand: 3, menge: 0, mindest: 5, storno: true }).art).toBe("folgen");
    expect(kostenSicht(null, { betrag: 12, datum: "2026-12-03" }).satz).toContain("12,00 € fehlen dann in den Kosten für Dezember 2026");
    expect(LO.bueroNeuSicht({ name: "Ana Beispiel", stunden: 8, summe: 36, soll: 40, monat: "2026-12" }).satz).toContain("4 Stunden mehr als vereinbart"); expect(LO.bueroKonditionSicht({ name: "Ana Beispiel", monat: "2026-12", vorher: { modus: "stunden" }, nachher: { modus: "fix", fixgehalt: 2000 } }).satz).toContain("2.000,00 € fest"); expect(LO.bueroKonditionSicht({ vorher: { modus: "fix", fixgehalt: 5 }, nachher: { modus: "fix", fixgehalt: "5" } })).toBe(null);
  });
  it("une règle : seul l'écart part, dans le dernier état ; « Abbrechen » n'écrit rien et ne dit pas « NICHT gespeichert »", async () => {
    expect(regelUnterschied({ a: 1, b: 2, c: 3 }, { a: 1, b: 5 })).toEqual({ b: 5, c: null });
    folgenVorGesteSetzen(true); const weg = [], frag = []; const zu = frageHostSetzen((f) => { frag.push(f.titel); f.aufloesen(frag.length === 1); });
    try { const f = mitRegelFrage({ sd: { a: 1, c: 1 }, jetzt: () => ({ a: 1, c: 1, fremd: 7 }), setStammdaten: async (x) => { weg.push(x); return true; }, titel: "Regel?", drole: "lohn" }); await f({ a: 2 }); expect(weg).toEqual([{ a: 2, fremd: 7 }]); const toasts = []; let ok = 0; expect(await geprueftSchreiben(f({ a: 3, c: 1 }), () => true, { toast: (t) => toasts.push(t), ok: () => { ok++; } })).toBe("abgelehnt"); expect(weg).toHaveLength(1); expect(toasts).toEqual([]); expect(ok).toBe(0); } finally { zu(); folgenVorGesteSetzen(null); }
  });
});
describe("relire après écrire", () => {
  it("un supplément se relit là où il vit (state:lohnsaetze) : enregistré, l'app ne dit plus « NICHT gespeichert »", async () => {
    const st = await import("../../../lib/storage.js"); await st.sSet("app:stammdaten", { mitarbeiter: [] }); await st.sSet("state:lohnsaetze", { zuschlaege: { regeln: [{ id: "n", proz: 30 }] } });
    const { stammdatenRueckpruefen } = await import("../../lohn/stammdatenRueckleser.js"), da = (f) => ((f.zuschlaege || {}).regeln || [])[0]?.proz;
    expect(await stammdatenRueckpruefen(Promise.resolve(true), (f) => da(f) === 30)).toBe("ok"); expect(await stammdatenRueckpruefen(Promise.resolve(true), (f) => da(f) === 40)).toBe("verloren");
  });
});
describe("la porte", () => {
  afterEach(() => folgenVorGesteSetzen(null));
  it("clé éteinte : rien, ni pour la Verwaltung ni pour le Lohn", () => {
    folgenVorGesteSetzen(false);
    expect(renderToStaticMarkup(h(FolgenLohnTor, { geste: "freigabe", daten: { frei: 1, alle: 2, monat: "2026-12" } }))).toBe(""); expect(renderToStaticMarkup(h(FolgenBueroTor, { geste: "typ", daten: {} }))).toBe("");
  });
});
