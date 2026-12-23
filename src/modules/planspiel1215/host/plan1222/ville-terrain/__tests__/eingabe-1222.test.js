// PLANSPIEL 1222 · ville-terrain (K8) — des lectures de l'app au chemin d'une personne : ses données seulement, les règles de l'app (inventé).
import { describe, it, expect, beforeAll } from "vitest";
import { rechnerLaden, allesLesen, fuhrparkFuer, papiereFuer, LESUNGEN, ohneZugang } from "../lesen.js";
import { ansichtenVon } from "../../../../../../lib/roles.js";
import { einsaetzeAus, wegMitarbeiter, wegSakra, knotenLage } from "../eingabe.js";
import { meineWege, mitOffen } from "../eingabe.js";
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
describe("AU-4.2c : le chemin et « Noch offen » disent la même chose", () => {
  const kette = maKette({ schicht: { datum: "2026-12-23", von: "07:00", ort: "Musterstadt Gbf", duFaehrst: false, mit: "X" }, fahrt: null, unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-22" });
  const basis = (naechste = null) => ({ ich: { rolle: "mitarbeiter", tag: "Mi 23.12.", bereit: !naechste, titel: "Alles bereit für Mi 23.12.", naechste, halte: [{ id: "schicht", stand: "ok" }, { id: "fahrt", stand: "ok" }, { id: "dokumente", stand: "ok" }] }, sakra: { rolle: "sakra", tag: "Di 22.12.", bereit: true, titel: "Bereit für Di 22.12.", naechste: null, halte: [{ id: "team" }, { id: "vorort" }, { id: "nachweis" }] }, erste: naechste ? "ich" : null });
  const tuer = () => 1, praes = { id: "praesenz-s1", g: 0, verb: "Präsenz deines Teams melden", sub: "1 von 2", tuer }, psa = { id: "psa-s1", g: 1, verb: "PSA & Kleidung bestätigen", tuer }, spaet = { id: "verfuegbarkeit", g: 2, verb: "Verfügbarkeit pflegen", tuer };
  it("trois ouvertes : jamais « Nichts zu tun », la pressante devient LA prochaine action du bon rôle, avec sa propre porte et le reste compté", () => {
    const w = mitOffen(basis(), { liste: [psa, praes, spaet], gelesen: true });
    expect(w.erste).toBe("sakra"); expect(w.sakra).toMatchObject({ bereit: false, titel: "Stand für Di 22.12.", naechste: { verb: "Präsenz deines Teams melden", halt: "vorort", sub: "Heute · 1 von 2 · danach 2 weitere" } }); expect(w.sakra.naechste.tuer).toBe(tuer);
    expect(mitOffen(basis(), { liste: [psa], gelesen: true }).ich.naechste).toMatchObject({ halt: "schicht", sub: "Heute" });
  });
  it("son chemin passe devant ce qui n'est pas pressant, pas devant « Dringend » ; une simple attente cède la place", () => {
    const eigen = { verb: "Schicht bestätigen", halt: "schicht" };
    expect(mitOffen(basis(eigen), { liste: [psa], gelesen: true }).ich.naechste).toBe(eigen); expect(mitOffen(basis(eigen), { liste: [praes], gelesen: true }).erste).toBe("sakra");
    expect(mitOffen(basis({ ...eigen, warten: true }), { liste: [spaet], gelesen: true }).ich.naechste.verb).toBe("Verfügbarkeit pflegen");
  });
  it("liste vide : tout lu, rien ne change ; pas tout lu, jamais « bereit » ; aucun montant ; sans liste, le chemin tel quel", () => {
    const b = basis(); expect(mitOffen(b, { liste: [], gelesen: true })).toBe(b); expect(mitOffen(b, null)).toBe(b); expect(mitOffen(null, { liste: [] })).toBeNull();
    expect(mitOffen(b, { liste: [], gelesen: false }).ich).toMatchObject({ bereit: false, listeOffen: true });
    expect(mitOffen(b, { liste: [{ id: "tankbeleg", g: 0, verb: "Tankbeleg fehlt", sub: "KA-1 · 68,40 € gesendet" }], gelesen: true }).ich.naechste).toMatchObject({ halt: "fahrt", sub: "KA-1" });
    const w = mitOffen(meineWege({ k, person: B, kette, jetzt: JETZT, q: Q({ ln: {} }) }), { liste: [praes], gelesen: true }); expect(w.ich.naechste.verb).toBe("Präsenz deines Teams melden");
  });
});
describe("du téléphone au bureau : la même Schicht, et la suite de celle d'avant", () => {
  const eins = () => einsaetzeAus([WOCHE], k), feld = (w, n) => Object.fromEntries(w.felder)[n], wegB = (m, jetzt = JETZT) => wegMitarbeiter({ person: B, q: Q({ bst: { conf: {}, conf2: {} }, ...m }), k, jetzt });
  it("à 13:06 (commencée à 07:00) les deux montrent celle de demain ; à 12:00 encore celle d'aujourd'hui, comme le téléphone", () => {
    expect(halt(wegB({}, new Date(2026, 11, 22, 13, 6)), "schicht").wert).toContain("Mi 23.12."); expect(halt(wegB({}, new Date(2026, 11, 22, 12, 0)), "schicht").wert).toContain("Di 22.12.");
    expect(feld(wegB({ anwesen: {} }, new Date(2026, 11, 22, 13, 6)), "Schicht jetzt")).toBe("Di 22.12. · Musterstadt Gbf · läuft · Ankunft nicht gelesen · Anwesenheit noch nicht gemeldet");
  });
  it("la confirmation d'un autre jour n'est jamais prêtée à la Schicht du téléphone", () => {
    const kette = maKette({ schicht: { datum: "2026-12-24", von: "07:00", ort: "Woanders", duFaehrst: false, mit: "X" }, fahrt: null, unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-22" });
    const w = meineWege({ k, person: B, kette, jetzt: JETZT, q: Q({ bst: { conf: {}, conf2: {} } }) }); expect(halt(w.ich, "schicht").wert).toContain("Bestätigung nicht gelesen"); expect(w.ziel).toBeNull();
  });
  it("Anwesenheit puis Nachweis : manque, au bureau, accepté, refusé, pas lu ; jamais un faux « fertig »", () => {
    const di = eins().find((x) => x.maId === "m2" && x.datum === "2026-12-22"), key = "KW52|0|1", f = (m) => feld(wegB(m), "Letzte Schicht");
    expect(f({})).toBe("Di 22.12. · Musterstadt Gbf · Ankunft nicht gelesen · Anwesenheit nicht gelesen · Nachweis nicht gelesen");
    expect(f({ checkins: [{ zuweisungRef: "KW52:0:1:m2", am: "2026-12-22T05:52:00.000Z" }], anwesen: { [di.id]: { st: "vorort" } }, ln: { [key]: { st: "hochgeladen" } } })).toBe("Di 22.12. · Musterstadt Gbf · vor Ort seit 06:52 · Anwesenheit gemeldet · Nachweis im Büro, wird geprüft");
    expect(f({ anwesen: {}, ln: { [key]: { st: "geprueft" } } })).toContain("Nachweis angenommen"); expect(f({ anwesen: {}, ln: { [key]: { st: "abgelehnt", motiv: "erfunden" } } })).toMatch(/noch nicht gemeldet · Nachweis abgelehnt$/);
  });
  it("arrivé avant l'heure : dit tout de suite ; la croix d'un collègue ne compte pas ; un jour passé sans pointage se tait", () => {
    const um7 = new Date(2026, 11, 22, 6, 55), ci = (ref) => [{ zuweisungRef: ref, am: "2026-12-22T05:52:00.000Z" }];
    expect(feld(wegB({ anwesen: {}, checkins: ci("KW52:0:1:m2") }, um7), "Schicht heute")).toBe("Di 22.12. · Musterstadt Gbf · vor Ort seit 06:52"); expect(feld(wegB({ anwesen: {}, checkins: ci("KW52:0:1:m1") }, um7), "Schicht heute")).toBeUndefined();
    expect(feld(wegB({ anwesen: {}, checkins: [] }, um7), "Letzte Schicht")).not.toMatch(/vor Ort|Ankunft/); expect(feld(wegB({ anwesen: {}, checkins: [] }, new Date(2026, 11, 22, 9, 0)), "Schicht jetzt")).toContain("noch nicht vor Ort gemeldet");
  });
  it("MA-1 23.12 : « Vor Ort » dit au Plan et « Ich bin vor Ort » dit à Heute se lisent pareil ; jamais « noch nicht » à côté", () => {
    const di = eins().find((x) => x.maId === "m2" && x.datum === "2026-12-22"), um9 = new Date(2026, 11, 22, 9, 0), f = (m) => feld(wegB(m, um9), "Schicht jetzt");
    expect(f({ checkins: [], anwesen: { [di.id]: { st: "vorort", ts: "2026-12-22T05:52:00.000Z" } } })).toBe("Di 22.12. · Musterstadt Gbf · läuft · vor Ort seit 06:52 · Anwesenheit gemeldet");
    expect(f({ anwesen: {}, checkins: [{ zuweisungRef: "KW52:0:1:m2", am: "2026-12-22T05:52:00.000Z" }] })).toBe("Di 22.12. · Musterstadt Gbf · läuft · vor Ort seit 06:52");
  });
  it("MA-1 23.12 : noté absent par le Sakra : le dire, jamais « Anwesenheit gemeldet » ni « noch nicht »", () => {
    const di = eins().find((x) => x.maId === "m2" && x.datum === "2026-12-22"), f = (st, t, w) => feld(wegB({ checkins: [], anwesen: { [di.id]: { st, ts: "2026-12-22T09:05:00.000Z", von: "sakra" } } }, t), w), um9 = new Date(2026, 11, 22, 9, 0);
    expect(f("abwesend", um9, "Schicht jetzt")).toBe("Di 22.12. · Musterstadt Gbf · läuft · vom Sakra als abwesend gemeldet");
    expect(f("abwesend", undefined, "Letzte Schicht")).toMatch(/· vom Sakra als abwesend gemeldet · Nachweis/); expect(f("anwesend", um9, "Schicht jetzt")).toMatch(/Anwesenheit gemeldet$/);
  });
  it("quelqu'un de l'équipe n'est pas gemeldet aujourd'hui : la même première action au bureau qu'au téléphone ; tous gemeldet ou pas lu : rien d'inventé", () => {
    const b = eins().find((x) => x.maId === "m2" && x.datum === "2026-12-22"), f = (anwesen) => wegSakra({ person: A, q: Q({ ln: { "KW52|0|0": { st: "geprueft" }, "KW52|0|1": { st: "geprueft" } }, anwesen }), k, jetzt: JETZT });
    expect(f({})).toMatchObject({ bereit: false, naechste: { verb: "Präsenz deines Teams melden", sub: "Heute · 0 von 1", halt: "vorort" } }); expect(f({ [b.id]: { st: "vorort" } }).naechste).toBeNull(); expect(f(undefined).naechste).toBeNull();
  });
  it("le Sakra garde sous les yeux le Nachweis qu'il a envoyé", () => {
    const w = wegSakra({ person: A, q: Q({ ln: { "KW52|0|0": { st: "hochgeladen" }, "KW52|0|1": { st: "hochgeladen" } } }), k, jetzt: JETZT }); expect(feld(w, "Letzter Nachweis")).toBe("Di 22.12. · Musterstadt Gbf · im Büro, wird geprüft"); expect(feld(wegSakra({ person: A, q: Q(), k, jetzt: JETZT }), "Letzter Nachweis")).toBeUndefined();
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
