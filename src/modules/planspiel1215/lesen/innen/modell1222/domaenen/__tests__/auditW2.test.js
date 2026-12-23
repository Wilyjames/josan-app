// C2-PS-INNEN-W2 · 22.12.2026 — l'audit du Chef (AU-2.4, AU-4.2e à h, AU-10.C4, C6, C7), côté bâtiments. Données inventées.
import { describe, it, expect } from "vitest";
import { modell as unterkunft } from "../unterkunft.js";
import { modell as fahrgemeinschaft, sitzplaetze } from "../fahrgemeinschaft.js";
import { modell as fuhrpark } from "../fuhrpark.js";
import { modell as material } from "../material.js";
import { modell as kraftstoff } from "../kraftstoff.js";
import { sitzplaetze as APP_SITZE } from "../../../../../../fahrgemeinschaft/logic.js";
import { quellenFuer, WELT, OPT } from "./_weltW2.js";
import { haeltVertrag, finde, gesten } from "./_vertragW2.js";

const bau = (f, d, dazu = {}, o = {}) => { const m = f({ gelesen: { ...quellenFuer(d), ...dazu }, ...OPT, ...o }); if (!m.verweigert) haeltVertrag(m); return m; };
const namen = (o) => o.gesten.map((x) => x.name), stand = (o) => Object.fromEntries(o.bedingungen.map((b) => [b.id, [b.zustand, b.name]]));
const P = (n) => ({ maId: `m${n}`, name: WELT.mitarbeiter.find((m) => m.id === `m${n}`).name });
const haus = (...belegungen) => ({ unterkuenfte: [{ id: "u1", name: "Haus Muster", plaetze: 2, belegungen: belegungen.map((b, i) => ({ id: `b${i}`, bett: "B1", ...b })) }] });
const bett = (h, o) => finde(bau(unterkunft, "unterkunft", h, o), "bett:u1:B1");

describe("AU-2.4 · un lit occupé : sa période, et les seuls gestes valables", () => {
  const ZURUECK = "unterkunft.belegungWiederOeffnen", AUSZUG = "unterkunft.freigeben", WEG = "unterkunft.aufenthaltEntfernen";
  it("sa période se lit, avec le jour où il se libère", () => {
    const o = bett(haus({ ...P(1), von: "2026-12-20", bis: "2026-12-24" }));
    expect(o.grund).toContain("20.12.2026 bis 24.12.2026"); expect(stand(o).frei_ab).toEqual(["ok", "Frei ab 25.12.2026"]);
    expect(gesten(o)).toEqual([ZURUECK, "unterkunft.belegungAendern", "unterkunft.belegen"]); expect(namen(o)).toContain("Freie Nächte vergeben");
  });
  it("quelqu'un prend le lit après, ou la maison ferme : le départ inscrit ne se retire plus", () => {
    const o = bett(haus({ ...P(1), von: "2026-12-20", bis: "2026-12-23" }, { ...P(4), von: "2026-12-24", bis: "2026-12-30" }));
    expect(o.zustand).toBe("ok"); expect(gesten(o)).not.toContain(ZURUECK);
    const zu = haus({ ...P(1), von: "2026-12-20", bis: "2026-12-23" }); zu.unterkuenfte[0].verfuegbarBis = "2026-12-23"; expect(gesten(bett(zu))).not.toContain(ZURUECK);
  });
  it("lit en double : jamais « zurücknehmen », et chaque geste dit de qui il parle", () => {
    const o = bett(haus({ ...P(2), von: "2026-12-20", bis: "2026-12-24" }, { ...P(4), von: "2026-12-23", bis: "2026-12-27" }));
    expect(o.zustand).toBe("blockiert"); expect(gesten(o)).not.toContain(ZURUECK);
    expect(namen(o)).toEqual([`${P(4).name}: Künftigen Aufenthalt entfernen`, `${P(4).name}: Zeitraum oder Bett anpassen`, `${P(2).name}: Zeitraum oder Bett anpassen`]);
  });
  it("aucun lit ne porte deux gestes contradictoires pour la même personne", () => {
    for (const von of ["2026-12-15", "2026-12-22", "2026-12-25"]) for (const bis of ["", "2026-12-23", "2026-12-26"]) for (const zwei of [false, true]) {
      if (bis && bis < von) continue;
      const o = bett(haus({ ...P(1), von, bis }, ...(zwei ? [{ ...P(4), von: "2026-12-24", bis: "2027-01-02" }] : [])));
      for (const wer of [P(1).name, P(4).name]) { const ihr = o.gesten.filter((g) => !zwei || g.name.startsWith(wer)).map((g) => g.id); expect([ZURUECK, AUSZUG, WEG].filter((x) => ihr.includes(x)).length, `${von} ${bis} ${zwei}`).toBeLessThan(2); }
    }
  });
  it("trois rôles : l'Unterkunft agit, la personne voit son lit sans geste, sans droit rien n'est montré", () => {
    const h = haus({ ...P(1), von: "2026-12-20" }, { ...P(5), bett: "B2", von: "2026-12-20" });
    expect(gesten(bett(h, { profil: "unterkunft", rechte: ["unterkunft"] })).length).toBeGreaterThan(0);
    const ich = bau(unterkunft, "unterkunft", h, { profil: "mitarbeiter", selbst: "m1", rechte: ["unterkunft"] });
    expect(ich.objekte.flatMap((o) => o.gesten)).toEqual([]); expect(finde(ich, "belegung:b0")).toBeTruthy(); expect(JSON.stringify(ich)).not.toContain(P(5).name);
    expect(bau(unterkunft, "unterkunft", h, { profil: "kraftstoff", rechte: ["fuel"] }).verweigert).toBe(true);
  });
});
describe("AU-4.2g et C4 · déplacer une date revoit toutes les nuits", () => {
  it("la personne ne peut venir que la veille, le lit est pris : la nuit en trop est nommée ; un jour plus tard, tout passe", () => {
    const alt = { ...P(1), von: "2026-12-18", bis: "2026-12-23" }, neu = (von) => haus(alt, { ...P(4), von, bis: "2026-12-26" });
    const frueh = bett(neu("2026-12-23")); expect(frueh).toMatchObject({ zustand: "blockiert", frist: "23.12.2026" }); expect(frueh.naechte.filter((n) => n.zustand === "doppelt").map((n) => n.tag)).toEqual(["2026-12-23"]);
    expect(bett(neu("2026-12-24")).zustand).toBe("ok");
  });
  it("un double qui commence après la semaine affichée est dit aussi", () => {
    const o = bett(haus({ ...P(1), von: "2026-12-18", bis: "2027-01-08" }, { ...P(4), von: "2027-01-05", bis: "2027-01-10" }));
    expect(o.zustand).toBe("offen"); expect(o.grund).toBe(`Ab 05.01.2027 doppelt belegt: ${P(1).name} und ${P(4).name}.`); expect(o.frist).toBe("05.01.2027");
  });
});
describe("AU-4.2e et C7 · véhicule, conducteur, places, départ, retour", () => {
  const nacht = (m, tag, x = {}) => ({ ma: `m${m}`, datum: `2026-12-${tag}`, baustelle: "bs1", baustelleName: WELT.baustellen[0].name, von: "22:00", bis: "06:00", ...x });
  const fg = (id, x = {}) => ({ id, datum: "2026-12-23", baustelle: WELT.baustellen[0].name, status: "Bestätigt", fahrer: P(1), mitfahrer: [P(2)], empfangen: { m2: true }, plaetze: 4, fahrzeugId: "f1", abfahrtZeit: "20:30", treffpunkt: "x", ...x });
  const schein = (bis, m = 1) => ({ maId: `m${m}`, eingetragen: true, gueltigBis: bis });
  const m = (fgs, dazu = {}) => bau(fahrgemeinschaft, "fahrgemeinschaft", { fahrgemeinschaften: fgs, vorschlaege: [], probleme: [], fahrten: [], schichten: [nacht(1, 23), nacht(2, 23)], scheine: [schein("2030-01-01"), schein("2030-01-01", 3)], fahrzeuge: [{ id: "f1", kennzeichen: "XX-PS 101", tuevBis: "2027-08-01" }], ...dazu });
  const F = (r, id = "a") => finde(r, `fahrgemeinschaft:${id}`);
  it("les places sont celles de l'app : le conducteur a la sienne en plus", () => {
    for (const f of [{}, { typ: "auto" }, { typ: "bus" }, { typ: "bus", sitze: 6 }, { sitze: 2 }]) expect(sitzplaetze(f)).toBe(APP_SITZE(f));
    const o = F(m([fg("a", { mitfahrer: [P(2), P(3), P(4)], plaetze: 8 })], { fahrzeuge: [{ id: "f1", kennzeichen: "XX-PS 101", sitze: 2 }] }));
    expect(o.zustand).toBe("blockiert"); expect(o.grund).toBe("Das Fahrzeug hat neben dem Fahrer 2 Plätze, eingetragen sind 3 Mitfahrer.");
  });
  it("trajet de nuit : le retour est le lendemain, au bon jour", () => expect(stand(F(m([fg("a")]))).rueckfahrt).toEqual(["ok", "Rückfahrt ab 06:00 Uhr am 24.12.2026"]));
  it("un titre qui finit entre l'aller et le retour arrête le trajet ; un jour de plus suffit", () => {
    const o = F(m([fg("a")], { scheine: [schein("2026-12-23")] })); expect(o.zustand).toBe("blockiert"); expect(o.grund).toBe(`Der Führerschein von ${P(1).name} läuft vor der Rückfahrt ab.`);
    expect(F(m([fg("a")], { scheine: [schein("2026-12-24")] })).zustand).toBe("ok");
    expect(F(m([fg("a")], { fahrzeuge: [{ id: "f1", kennzeichen: "X", tuevBis: "2026-12-23" }] })).grund).toMatch(/vor der Rückfahrt/);
    const ohne = F(m([fg("a")], { scheine: [] })); expect([ohne.zustand, ohne.verantwortlich]).toEqual(["offen", "Fuhrpark"]);
    const ng = m([fg("a")], { scheine: undefined }); expect(ng.nichtGelesen).toContain("Führerscheine"); expect(F(ng).bedingungen.some((b) => b.id === "schein")).toBe(false);
  });
  it("le même véhicule : pris pendant la nuit, libre après le retour ; heure inconnue : à vérifier, jamais affirmé", () => {
    const zwei = (ab, dazu) => m([fg("a"), fg("b", { datum: "2026-12-24", fahrer: P(3), mitfahrer: [], abfahrtZeit: ab, baustelle: WELT.baustellen[1].name })], { schichten: [nacht(1, 23), nacht(2, 23), nacht(3, 24, { baustelle: "bs2", von: "07:00", bis: "15:00" })], ...dazu });
    expect(F(zwei("05:30"), "b").grund).toMatch(/zur selben Zeit .* 23\.12\.2026 vergeben/); expect(F(zwei("06:30"), "b").zustand).toBe("ok");
    const unklar = m([fg("a"), fg("b", { fahrer: P(3), mitfahrer: [], abfahrtZeit: "", baustelle: WELT.baustellen[1].name })]); expect(F(unklar, "b").zustand).toBe("offen");
  });
  it("Vorschlag qui ne peut pas rouler : pas de « bestätigen »", () => {
    const v = (dazu) => finde(m([], { vorschlaege: [fg("v", { status: "Vorschlag" })], ...dazu }), "vorschlag:v");
    expect(gesten(v())).toContain("fahrgemeinschaft.bestaetigen"); expect(gesten(v({ scheine: [schein("2026-12-23")] }))).toEqual(["fahrgemeinschaft.ablehnen"]);
  });
  it("Fuhrpark : le permis ou le TÜV finit pendant l'affectation, le premier jour sans titre est dit", () => {
    const U = (x) => finde(bau(fuhrpark, "fuhrpark", { uebersicht: { ...WELT.fuhrpark, ...x } }), "fahrzeug:f1");
    const o = U({ fuehrerscheine: { ...WELT.fuhrpark.fuehrerscheine, m1: { nummer: "PROBE", gueltigBis: "2026-12-24" } } }); expect(o.zustand).toBe("blockiert"); expect(o.grund).toMatch(/ab 25\.12\.2026 darf nicht mehr gefahren werden/);
    expect(U({ fahrzeuge: WELT.fuhrpark.fahrzeuge.map((f) => (f.id === "f1" ? { ...f, tuevBis: "2026-12-24" } : f)) }).grund).toBe("Der TÜV endet am 24.12.2026, das Fahrzeug ist aber bis 27.12.2026 vergeben.");
  });
});
describe("AU-4.2h et C6 · une seule radio pour deux postes", () => {
  const inv = [{ id: "a4", name: "Funkgerät", bestand: 1, mindest: 0, einheit: "Stück" }], b = (bs, tag, menge = "1") => ({ baustelle: bs, datum: `2026-12-${tag}`, artikel: "a4", text: "Funkgerät", menge });
  const m = (bedarf, bewegungen = [], bestand = 1) => bau(material, "material", { bedarf, uebersicht: { ...WELT.uebersicht, inventar: [{ ...inv[0], bestand }], bewegungen, rueckgaben: [], nichtErhalten: [], miete: [] } });
  const aus = (bs, menge) => ({ id: "x", typ: "ausgabe", artikelId: "a4", menge, baustelle: bs, empfaengerId: "m1", ts: "2026-12-21T08:00:00Z", annahme: "voll" });
  it("le même jour : la seconde manque, elle n'est pas comptée deux fois, rien n'est proposé à tort", () => {
    const r = m([b("bs1", 23), b("bs2", 23)]), [x, y] = [finde(r, "bedarf:bs1|a4"), finde(r, "bedarf:bs2|a4")];
    expect([x.zustand, y.zustand]).toEqual(["offen", "blockiert"]); expect(y.grund).toMatch(/^Es fehlen 1 Stück/); expect(gesten(y)).not.toContain("material.transferBuchen"); expect(stand(y).umbuchen[0]).toBe("ohne");
    const dort = m([b("bs1", 23), b("bs2", 23)], [aus(WELT.baustellen[0].name, 1)]); expect(finde(dort, "bedarf:bs1|a4").zustand).toBe("ok"); expect(gesten(finde(dort, "bedarf:bs2|a4"))).not.toContain("material.transferBuchen");
  });
  it("l'autre chantier n'en a plus besoin : le transfert est proposé, avec sa source ; ou après son dernier jour", () => {
    const y = finde(m([b("bs2", 23)], [aus(WELT.baustellen[0].name, 1)]), "bedarf:bs2|a4"); expect(gesten(y)).toContain("material.transferBuchen"); expect(stand(y).umbuchen[1]).toContain(WELT.baustellen[0].name);
    const z = finde(m([b("bs1", 23), b("bs2", 24)]), "bedarf:bs2|a4"); expect(stand(z).umbuchen[1]).toBe(`Nach dem 23.12.2026 von ${WELT.baustellen[0].name}, wenn es rechtzeitig zurück ist`);
  });
});
describe("AU-4.2f · Kraftstoff : une anomalie possible reste à instruire", () => {
  const A = WELT.leitstand.anfragen.find((a) => a.id === "a4"), B = (beleg, dazu = [], x = {}) => finde(bau(kraftstoff, "kraftstoff", { leitstand: { ...WELT.leitstand, anfragen: [{ ...A, ...x, beleg: { ...A.beleg, ...beleg } }, ...dazu] } }), "anfrage:a4");
  const ruhig = B({});
  it("sans écart : contrôler ; avec écart : « Zu klären », et la personne garde les deux décisions", () => {
    expect(stand(ruhig).passt).toEqual(["ok", "Keine Auffälligkeit gefunden"]);
    for (const [o, wort] of [[B({ dateien: ["d1"] }, [{ ...A, id: "a9", ...P(2), beleg: { ...A.beleg, id: "z", dateien: ["d1"] } }]), "Derselbe Beleg liegt schon"], [B({ belegBetrag: 10, ocrBetrag: 12 }), "ein anderer Betrag"], [B({ belegBetrag: 8 }), "niedriger als das freigegebene Geld"], [B({ ocrTickets: [{ fahrzeug: "YY-ZZ 9" }] }, [], { fahrzeugId: "f1" }), "anderes Kennzeichen"]]) {
      expect(o.zustand).toBe("offen"); expect(o.grund).toMatch(/^Zu klären: /); expect(o.grund).toContain(wort); expect(gesten(o)).toEqual(gesten(ruhig)); expect(stand(o).passt[0]).toBe("offen");
    }
  });
  it("ce que la lecture du ticket donne pour incertain n'accuse personne", () => expect(stand(B({ ocrTickets: [{ fahrzeug: "YY-ZZ 9", unsicher: ["fahrzeug"] }] }, [], { fahrzeugId: "f1" })).passt[0]).toBe("ok"));
});
describe("vu dans l'app montée (22.12.) : ce que la semaine inventée de la recette a montré", () => {
  it("le même trajet dans les deux registres compte une fois ; un autre conducteur reste un autre trajet", () => {
    const fg = { id: "g1", datum: "2026-12-23", baustelle: WELT.baustellen[0].name, status: "Bestätigt", fahrer: P(1), mitfahrer: [], plaetze: 4, fahrzeugId: "f1", abfahrtZeit: "05:45" };
    const f = (id, n) => ({ id, datum: fg.datum, baustelle: fg.baustelle, fahrerId: `m${n}`, fahrerName: P(n).name, mitfahrer: [], fahrzeugId: "f1", plaetze: 4, abfahrtZeit: "05:45" });
    const ids = (m) => m.objekte.map((o) => o.id).filter((x) => /^fahr(t|gemeinschaft):/.test(x));
    const m = bau(fahrgemeinschaft, "fahrgemeinschaft", { fahrgemeinschaften: [fg], vorschlaege: [], fahrten: [f("x1", 1)] });
    expect(ids(m)).toEqual(["fahrgemeinschaft:g1"]); expect(stand(finde(m, "fahrgemeinschaft:g1")).frei[0]).toBe("ok");
    const zwei = bau(fahrgemeinschaft, "fahrgemeinschaft", { fahrgemeinschaften: [fg], vorschlaege: [], fahrten: [f("x2", 3)] });
    expect(ids(zwei).sort()).toEqual(["fahrgemeinschaft:g1", "fahrt:x2"]); expect(finde(zwei, "fahrt:x2").zustand).toBe("blockiert");
  });
  it("un matériel écrit par son nom est celui du Lager, comme dans l'app", () => {
    const m = bau(material, "material", { bedarf: [{ baustelle: "bs1", datum: "2026-12-23", artikel: null, text: "Warnanlage", menge: "2" }] }), o = m.objekte.find((x) => x.id.startsWith("bedarf:"));
    expect(o.id).toBe("bedarf:bs1|a1"); expect(stand(o).artikel).toEqual(["ok", "Mit Artikel im Lager verbunden"]);
  });
  it("une maison liée par sa Baustelle : qui y travaille sans lit apparaît ; sans maison du tout : on dit qu'on ne sait pas", () => {
    const h = [{ id: "u1", name: "Haus Muster", baustelle: WELT.baustellen[0].name, plaetze: 4, belegungen: [{ id: "b1", ...P(1), bett: "B1", von: "2026-12-20", bis: "2026-12-27" }] }];
    const m = bau(unterkunft, "unterkunft", { unterkuenfte: h, zuordnungen: [] }), ids = m.objekte.map((o) => o.id);
    expect(ids).toContain("ohnebett:m2"); expect(ids).not.toContain("ohnebett:m1"); expect(finde(m, "ohnebett:m2").grund).toContain("hängt vom Wohnort ab");
    const o = finde(m, "ohnehaus:bs2"); expect(o.zustand).toBe("ohne"); expect(o.grund).toMatch(/nicht eingetragen/); expect(o.stufe).toBe("bedarf");
  });
});

describe("Rückgabe : seulement ce que l'app accepte", () => {
  const AUS = (n, id = "m1", dazu = {}) => ({ id: `w${n}${id}`, artikelId: "r1", typ: "ausgabe", menge: n, baustelle: "Alpha", empfaengerId: id, empfaenger: "x", ts: "2026-12-20T08:00:00Z", ...dazu });
  const lage = (bewegungen, r = {}) => finde(bau(material, "material", { bedarf: [], uebersicht: { ...WELT.uebersicht, nichtErhalten: [], inventar: [{ id: "r1", name: "Leuchte", einheit: "Stück", bestand: 9 }], bewegungen,
    rueckgaben: [{ id: "r", artikelId: "r1", baustelle: "Alpha", menge: 2, maId: "m1", maName: "x", status: "pruefung", createdAt: "2026-12-21T08:00:00Z", ...r }] } }), "rueckgabe:r");
  it("la quantité est encore chez la personne : freigeben oder ablehnen", () => { const o = lage([AUS(2)]); expect(namen(o)).toEqual(["Rückgabe freigeben oder ablehnen"]); expect(stand(o).draussen[0]).toBe("ok"); });
  it("déjà rentrée, portée par quelqu'un d'autre ou sortie annulée : il ne reste que ablehnen", () => {
    for (const b of [[], [AUS(1)], [AUS(4, "m4")], [AUS(2, "m1", { storniert: true })], [AUS(2), { id: "z", artikelId: "r1", typ: "rueckgabe", menge: 2, baustelle: "Alpha", ts: "2026-12-21T09:00:00Z" }]]) {
      const o = lage(b); expect(namen(o)).toEqual(["Rückgabe ablehnen"]); expect(stand(o).draussen).toEqual(["blockiert", "Schon zurückgebucht"]);
    }
  });
  it("refusée hier, plus rien chez la personne : pas de geste sans issue", () => { expect(namen(lage([], { status: "abgelehnt", entschiedenAm: "2026-12-21T09:00:00Z" }))).toEqual([]); });
});
describe("Panne : l'étape que l'écran offre vraiment", () => {
  const panne = (x) => finde(bau(fuhrpark, "fuhrpark", { uebersicht: { ...WELT.fuhrpark, ereignisse: [{ id: "p", typ: "panne", fahrzeugId: "f1", datum: "2026-12-21", createdAt: "2026-12-21T08:00:00Z", ...x }] } }), "panne:p");
  it("sans Stand : d'abord enregistrer la Meldung ; ensuite seulement estimer", () => {
    expect(namen(panne({}))).toEqual(["Meldung bearbeiten und speichern"]); expect(panne({}).grund).toMatch(/^Panne ohne Stand/);
    expect(namen(panne({ panneStatus: "gemeldet" }))).toEqual(["Kosten schätzen"]);
  });
});
