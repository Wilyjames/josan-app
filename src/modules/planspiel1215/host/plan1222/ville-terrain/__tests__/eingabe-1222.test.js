// PLANSPIEL 1222 · ville-terrain (K8) — des lectures de l'app au chemin d'une personne : ses données seulement, les règles de l'app (inventé).
import { describe, it, expect, beforeAll } from "vitest";
import { rechnerLaden, allesLesen, fuhrparkFuer, papiereFuer, LESUNGEN, ohneZugang } from "../lesen.js";
import { ansichtenVon } from "../../../../../../lib/roles.js";
import { einsaetzeAus, wegMitarbeiter, wegSakra, knotenLage } from "../eingabe.js";
import { meineWege } from "../eingabe.js";
import { maKette } from "../../../../../maHeute/maKette.js";

const tag = (uhrzeit, mehr = {}) => ({ uhrzeit, tp: "Treffpunkt Tor 2 https://maps.example/x", ap: "Bauleitung X", ...mehr });
const zelle = (name, maId, funktion, auto) => ({ gemeldet: name, maId, funktion, auto: auto ? "X" : "" });
const pers = (z, tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? z : {})) });
const WOCHE = { tag: "KW52", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Musterstadt Gbf · Gleis 1"), days: Array.from({ length: 7 }, (_, d) => (d < 3 ? tag("07:00-15:00") : {})), mat: [{ tag: 1, name: "Leuchte", menge: 2 }, { tag: 2, name: "Gitter", menge: 1 }],
  pers: [pers(zelle("Anna Muster", "m1", "150 SA", true), [0, 1, 2]), pers(zelle("Bert Probe", "m2", "100 SIPO", false), [0, 1, 2])] }] };
const JETZT = new Date(2026, 11, 22, 16, 0), A = { name: "Anna Muster", maId: "m1" }, B = { name: "Bert Probe", maId: "m2" };
let k; beforeAll(async () => { k = await rechnerLaden(); });
const Q = (m = {}) => ({ weeks: [WOCHE], antraege: [], ...m });
const halt = (w, id) => w.halte.find((h) => h.id === id);

describe("du Wochenplan au chemin", () => {
  it("sa prochaine Schicht, son conducteur, son matériel, son Treffpunkt sans lien, son Sakra", () => {
    const w = wegMitarbeiter({ person: B, q: Q({ fahrgemeinschaften: [], unterkuenfte: [], bst: { conf: {}, conf2: {} } }), k, jetzt: JETZT });
    expect(halt(w, "schicht").wert).toContain("Mi 23.12. · 07:00 · Musterstadt Gbf"); expect(halt(w, "fahrt").wert).toBe("Mit Anna Muster"); expect(halt(w, "material").wert).toContain("Gitter"); expect(halt(w, "material").wert).not.toContain("Leuchte");
    expect(Object.fromEntries(w.felder)).toMatchObject({ Treffpunkt: "Tor 2", Ansprechpartner: "Sakra Anna Muster · Bauleitung X" }); expect(w.naechste).toMatchObject({ verb: "Schicht bestätigen", halt: "schicht" });
  });
  it("un jour d'absence accordée n'est pas sa Schicht ; Anträge pas lus : rien n'est montré", () => {
    const frei = [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "m2", name: B.name, von: "2026-12-23", bis: "2026-12-23" }];
    expect(wegMitarbeiter({ person: B, q: Q({ antraege: frei }), k, jetzt: JETZT }).titel).toBe("Keine Schicht geplant");
    const w = wegMitarbeiter({ person: B, q: Q({ antraege: null }), k, jetzt: JETZT }); expect(w.bereit).toBe(false); expect(JSON.stringify(w)).not.toContain("Musterstadt");
  });
  it("un homonyme d'un autre id n'entre pas dans son chemin", () => { expect(wegMitarbeiter({ person: { name: "Anna Muster", maId: "m9" }, q: Q(), k, jetzt: JETZT }).titel).toBe("Keine Schicht geplant"); });
  it("le Sakra : le plus ancien Nachweis ouvert ; une période qui couvre le jour ferme le jour ; pas lu dit", () => {
    const w = wegSakra({ person: A, q: Q({ ln: {} }), k, jetzt: JETZT }); expect(w.naechste.verb).toBe("Leistungsnachweis hochladen"); expect(w.naechste.sub).toBe("Mo 21.12. · 07:00 · Musterstadt Gbf · danach 1 weitere");
    const gedeckt = wegSakra({ person: A, q: Q({ ln: { "KW52|0|0": { st: "geprueft", zeitraum: { von: "2026-12-21", bis: "2026-12-22" } } } }), k, jetzt: JETZT }); expect(gedeckt.naechste).toBeNull(); expect(gedeckt.tag).toBe("Mi 23.12.");
    expect(Object.fromEntries(wegSakra({ person: A, q: Q(), k, jetzt: JETZT }).felder)["Offene Nachweise"]).toBe("nicht gelesen"); expect(wegSakra({ person: B, q: Q({ ln: {} }), k, jetzt: JETZT }).titel).toBe("Keine Schicht als Sakra");
  });
  it("les nœuds comptent sans nommer", () => {
    const l = knotenLage({ q: Q({ ln: {}, bst: { conf: {}, conf2: {} } }), k, jetzt: JETZT }); expect(l).toEqual({ mitarbeiter: { heute: 2, kommen: 2, offen: 2 }, sakra: { heute: 1, offen: 2 } });
    expect(knotenLage({ q: Q(), k, jetzt: JETZT })).toMatchObject({ mitarbeiter: { offen: null }, sakra: { offen: null } }); expect(knotenLage({ q: { weeks: null }, k, jetzt: JETZT })).toEqual({ mitarbeiter: null, sakra: null }); expect(einsaetzeAus(null, k)).toBeNull();
  });
  it("une Nachtschicht finit le lendemain", () => { const w = { ...WOCHE, blocks: [{ ...WOCHE.blocks[0], days: WOCHE.blocks[0].days.map((d) => (d.uhrzeit ? tag("22:00-06:00") : d)) }] }, e = einsaetzeAus([w], k)[0]; expect((e.endeMs - e.startMs) / 36e5).toBe(8); });
});
describe("l'app Mitarbeiter : une seule prochaine action pour les deux rôles", () => {
  const kette = maKette({ schicht: { datum: "2026-12-23", von: "07:00", ort: "Musterstadt Gbf", duFaehrst: false, mit: "X" }, fahrt: null, unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-22" });
  it("la sienne d'abord ; confirmée : celle du Sakra ; rien : aucune", () => {
    const offen = meineWege({ k, person: A, kette, jetzt: JETZT, q: Q({ ln: {}, bst: { conf: {}, conf2: {} } }) }); expect(offen.erste).toBe("ich"); expect(Object.fromEntries(offen.ich.felder).Ansprechpartner).toContain("du bist der Sakra"); expect(Object.fromEntries(wegMitarbeiter({ person: A, q: Q(), k, jetzt: JETZT }).felder).Ansprechpartner).toContain("ist selbst der Sakra"); expect(offen.sakra.naechste).not.toBeNull(); expect(offen.ziel).toMatchObject({ weekTag: "KW52", block: 0, tag: 2 });
    expect(meineWege({ k, person: B, kette, jetzt: JETZT, q: Q({ ln: {} }) }).sakra).toBeNull();
  });
});
describe("ses pièces, vues du bureau", () => {
  const typen = [{ id: "t1", name: "SAKRA-Lehrgang", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100 SIPO"] }, { id: "t2", name: "G25", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["100 SIPO"] }], med = (x) => x === "medizinisch";
  const dok = (typId, bis, maId = "m2") => ({ id: `d-${typId}-${maId}`, mitarbeiterId: maId, typId, pruefung: { status: "geprueft" }, createdAt: "2026-09-01", ablaufAm: bis }), P = (d, v = ["dokumente"], qu = []) => papiereFuer({ maDokumente: d, dokumentTypen: typen, maFunktionen: {} }, qu, v, med);
  const weg = (papiere) => halt(wegMitarbeiter({ person: B, q: Q(papiere ? { papiere } : {}), k, jetzt: JETZT }), "dokumente");
  it("expire bientôt : dit et devient l'action ; rien : dit ce qui n'est pas lu ; pas lu ou une source manque : nicht gelesen", () => {
    expect(weg(P([dok("t1", "2026-12-22")])).wert).toContain("SAKRA-Lehrgang läuft am"); expect(weg(P([dok("t1", "2026-12-22", "m1")])).wert).not.toContain("SAKRA-Lehrgang");
    expect(weg(P([dok("t1", "2028-01-01")])).wert).toBe("Unterschriften, Aushänge nicht gelesen, sonst nichts offen"); expect(weg(P([dok("t1", "2028-01-01")])).stand).toBe("ungemessen");
    expect(weg(null).wert).toBe("nicht gelesen"); expect(weg(P([], ["dokumente"], null)).wert).toBe("nicht gelesen");
  });
  it("signatures et Aushänge : comptés avec les règles de l'app ; tout lu et rien : Alles erledigt ; sans l'écran : la raison", () => {
    const w = (m) => wegMitarbeiter({ person: B, q: Q({ papiere: P([dok("t1", "2028-01-01")]), bst: { conf: {}, conf2: {} }, ...m }), k, jetzt: JETZT }), zu = (n) => () => n;
    expect(halt(w({ unterschriften: zu(0), aushaenge: zu(0) }), "dokumente")).toMatchObject({ wert: "Alles erledigt", stand: "ok" });
    expect(halt(w({ unterschriften: zu(2), aushaenge: zu(1) }), "dokumente")).toMatchObject({ wert: "2 zum Unterschreiben · 1 Aushang zu lesen", stand: "offen" });
    expect(halt(w({ aushaenge: zu(0), unterschriften: () => { throw new Error("x"); } }), "dokumente").wert).toBe("Unterschriften nicht gelesen, sonst nichts offen");
    expect(w({ ohne: ohneZugang(["plan", "fzliste"]) }).hinweis).toBe("Dein Profil öffnet nicht: Fahrgemeinschaft, Unterkunft, Nachweise, Unterschriften, Führerschein."); expect(ohneZugang(ansichtenVon("chefin"))).toEqual([]);
    let s = null; w({ aushaenge: (x) => { s = x; return 0; } }); expect(s).toMatchObject({ person: B, sakra: false });
  });
  it("une pièce médicale reste sans nom, un Führerschein absent, sans leur écran", () => {
    expect(weg(P([dok("t2", "2026-12-22")])).wert).toMatch(/^Nachweis läuft/); expect(weg(P([dok("t2", "2026-12-22")], ["dokumente", "medizinisch"])).wert).toMatch(/^G25 läuft/);
    expect(fuhrparkFuer({ fahrzeuge: [], fuehrerscheine: { m1: {} } }, ["fzliste"])).toEqual({ fahrzeuge: [] }); expect(papiereFuer({}, [], [], med)).toBeNull();
  });
  it("chaque lecture nomme un écran qui existe (la Geschäftsführung les a tous)", () => { const v = ansichtenVon("chefin"); for (const [n, [sicht]] of Object.entries(LESUNGEN)) expect(v, n).toContain(sicht); });
});
describe("les droits", () => {
  const lesungen = { fuhrpark: ["fuhrpark", async () => ({ fahrzeuge: [] })], ln: ["ln", async () => { throw new Error("42501"); }] }, kk = { appStand: () => ({ weeks: [WOCHE], antraege: [] }), bestaetigungenLesen: async () => null };
  it("une source seulement avec son écran ; refusée : absente ; sans l'écran du plan : rien", async () => {
    let n = 0; const L = { ...lesungen, fuhrpark: ["fuhrpark", async () => { n += 1; return { fahrzeuge: [] }; }] };
    expect(await allesLesen({ profil: "x", k: kk, lesungen: L, sichten: () => ["plan", "ln"] })).toMatchObject({ weeks: [WOCHE], antraege: [] }); expect(n).toBe(0);
    expect(await allesLesen({ profil: "x", k: kk, lesungen: L, sichten: () => ["plan", "fuhrpark"] })).toHaveProperty("fuhrpark"); expect(await allesLesen({ profil: "x", k: kk, lesungen: L, sichten: () => ["fuhrpark"] })).toEqual({ weeks: null, antraege: null }); expect(n).toBe(1);
  });
});
