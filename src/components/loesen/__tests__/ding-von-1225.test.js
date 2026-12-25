// 25.12.2026 · DER ZWILLING LÖST — eine Zeile der Liste → genau ihre Sachen, oder nichts. Die Zeilen sind die der erfundenen Welt des Banks (« pa-… »).
import { schichtKette } from "../../../modules/zwillingZustand/objektSchluessel1213.js"; import { kurzHash } from "../../../modules/zwillingZustand/kurzHash.js";
import { afterEach, describe, expect, it } from "vitest";
import { knoepfeFuer } from "../../../lib/zwilling/loesen/register.js";
import { hausSetzen } from "../../../lib/zwilling/loesen/haus.js";
import { URSACHEN } from "../../../lib/zwilling/loesen/vertrag.js";
import { queryClient } from "../../../data/queryClient.js";
import { REGEL, dingLage, dingVon, zahlImSatz } from "../dingVon.js";
import { memJetzt } from "../speicher.js";
import { zusagenMelden } from "../zusagenStand.js";

const zeile = (id, mehr = {}) => ({ id, art: "meldung", regel: id.split(":")[0], ids: [id], anzahl: 1, was: "Sache", ...mehr });
const tag = (sid) => ({ sid }), WOCHE = { monday: "2026-12-21", tag: "21.12-27.12.26", blocks: [
  { titles: ["Musterstadt Gbf", "Musterstadt Gbf"], days: [tag("pa-20261221-A0"), tag("pa-20261221-A1")] },
  { titles: ["Beispielhausen Bf", "Beispielhausen Bf"], days: [tag("pa-20261221-B0"), tag("pa-20261221-B1")] } ] };
const MEM = { weeks: [WOCHE], montagHeute: "2026-12-21", montag: () => "2026-12-21", total: () => null };
const EL = { drole: "einsatzleiter", schreibRechte: null }, wort = (l, wer) => knoepfeFuer(l.ursache, l.dinge, wer, { zeilen: false }).knoepfe.map((k) => k.knopf);
afterEach(() => { hausSetzen(null); queryClient.clear(); zusagenMelden(WOCHE.tag, null); });

describe("die Nummern der Zeile", () => {
  it("jede Ursache der Tabelle steht im Vertrag, und jede bekommt mindestens einen Knopf", () => {
    for (const [regel, t] of Object.entries(REGEL)) { expect(URSACHEN, regel).toHaveProperty(t.ursache); expect(knoepfeFuer(t.ursache, [{ id: "x:1" }], EL).knoepfe.length, regel).toBeGreaterThan(0); }
  });
  it("« ln_fehlt » nennt die feste Kennung der Schicht : Montag, Kasten, Tag kommen aus dem Plan", () => {
    expect(dingVon(zeile("ln_fehlt:pa-20261221-b1", { wo: "Beispielhausen Bf", tag: "2026-12-22" }), MEM)).toEqual({ ursache: "ln", dinge: [{ id: "ln:2026-12-21:1-1", name: "Beispielhausen Bf", tag: "2026-12-22" }] });
  });
  it("nicht im Plan, zweimal im Plan oder ohne Plan : keine Knöpfe", () => {
    const e = zeile("ln_fehlt:pa-20261221-b1"); expect(dingVon(zeile("ln_fehlt:pa-20261221-z9"), MEM)).toBe(null); expect(dingVon(e, null)).toBe(null); expect(dingVon(e, { ...MEM, weeks: [WOCHE, WOCHE] })).toBe(null);
  });
  it.each([
    ["rechnung_ueberfaellig:ue-1", "zahlung", "rechnung:ue-1"], ["fahrzeug_tuev_laeuft_ab:pa-fz-2", "fahrzeug", "fahrzeug:pa-fz-2"], ["bestand_niedrig:pa-m3", "bestand", "artikel:pa-m3"], ["tausch_offen:sa-tausch-demo", "ja", "antrag:sa-tausch-demo"],
    ["fuehrerschein_laeuft_ab:fs|joris-fernbach", "fahrzeug", "schein:joris-fernbach"], ["nachweis_laeuft_ab:pa-ma-06|madokument|pa-md-si-10", "nachweis", "kompass:nachweis_laeuft_ab:pa-ma-06|madokument|pa-md-si-10"],
    ["pflicht_vor_einsatz:dokument:person-pa-ma-06:dt-si", "nachweis", "kompass:pflicht_vor_einsatz:dokument:person-pa-ma-06:dt-si"], ["fahrzeug_bedarf:fz-bedarf:2026-12-21:linus-tannreich:2026-12-21_2026-12-25", "fahrzeug", "kompass:fahrzeug_bedarf:fz-bedarf:2026-12-21:linus-tannreich:2026-12-21_2026-12-25"],
    ["lv_alarm:lv-ursache:pa-pj-2:pa-los-2", "projekt", "kompass:lv_alarm:lv-ursache:pa-pj-2:pa-los-2"], ["ln_ruecklauf_zu_pruefen:kl:21.12-27.12.26|1#pa-ln-2026-12-23-b", "pruefen", "ln:kl:21.12-27.12.26|1#pa-ln-2026-12-23-b"], ["material_rueckgabe_ueberfaellig:pa-m1|musterstadt gbf", "rueckgabe", "draussen:pa-m1:musterstadt gbf"],
  ])("%s", (id, ursache, ding) => { const l = dingVon(zeile(id), MEM); expect(l.ursache).toBe(ursache); expect(l.dinge.map((d) => d.id)).toEqual([ding]); });
  it("« Fehlende Rechnungen: 6 » in EINER Nummer : eine Baustelle, die Tür kennt ihre Wochen", () => {
    expect(dingVon(zeile("rechnung_fehlt:aelter|vor|modellingen-hbf", { was: "Fehlende Rechnungen: 6", anzahl: 6 }), MEM).dinge).toHaveLength(1);
  });
  it("eine Zeile, die mehrere vereint : jede Nummer, mit ihrer eigenen Person ; fehlt eine, keine Knöpfe", () => {
    const a = "nachweis_laeuft_ab:dokument:person-a:1", b = "nachweis_laeuft_ab:dokument:person-b:2", e = { ...zeile(a), ids: [a, b], anzahl: 2, was: "2 Nachweise sind abgelaufen", teile: [{ ids: [a], person: "Alba Testmann" }, { ids: [b], person: "Bruno Probst-Probe" }] };
    expect(dingVon(e, MEM).dinge.map((d) => d.namen)).toEqual([["Alba Testmann"], ["Bruno Probst-Probe"]]); expect(dingVon({ ...e, ids: [a] }, MEM)).toBe(null);
  });
  it("« Fast alles ist abgerufen » trägt nur einen Abdruck : die Meldung, die loesen/meldung.js auflöst", () => { expect(dingVon({ id: "x", art: "meldung", regel: "lv_waechter", ids: ["assistent:lv_waechter:los:3d26d5e1b850254d:ursache"], anzahl: 1, was: "Fast alles ist abgerufen" }, MEM).dinge).toMatchObject([{ id: "assistent:lv_waechter:los:3d26d5e1b850254d:ursache" }]); });
  it("ein Vorlauf spricht für seine Sache", () => { expect(dingVon(zeile("frist_vorwarnung:1", { vor: "rechnung_ueberfaellig:ue-1" }), MEM)).toMatchObject({ ursache: "zahlung", dinge: [{ id: "rechnung:ue-1" }] }); });
  it("ein Schritt eines Ablaufs : Dossier und Nummer, « Du », wenn er bei mir liegt", () => {
    const e = { id: "netz:funktion_folge:materialbestellung:absperrbaken_fehlen#2", art: "ablauf", regel: "kette_schritt_wartet", was: "Material bestellen", ids: [], meins: true };
    expect(dingVon(e)).toEqual({ ursache: "ablauf", dinge: [{ id: "ablauf:funktion_folge:materialbestellung:absperrbaken_fehlen:2", name: "Material bestellen", dran: "Du" }] }); expect(wort(dingVon(e), EL)).toContain("Schritt erledigt, weitergeben");
    expect(dingVon({ ...e, id: "kette_schritt_wartet:abc#ersatz" })).toBe(null);
    expect(dingVon({ ...e, meins: null, dran: "material", was: "Frist heute: Material bestellen" }).dinge[0]).toMatchObject({ name: "Material bestellen", dran: "Materialwirtschaft" });
  });
  it("eine überfällige oder blockierte Aufgabe ist genau diese Aufgabe", () => { for (const r of ["aufgabe_ueberfaellig", "aufgabe_blockiert"]) expect(dingVon(zeile(`${r}:pa-td-1`), MEM)).toMatchObject({ ursache: "ablauf", dinge: [{ id: "aufgabe:pa-td-1" }] }); });
  it("eine Regel ohne Lösung im Vertrag sagt es", () => { expect(dingLage(zeile("gibt_es_nicht:x"), MEM).grund).toMatch(/keine Lösung/); expect(dingVon({ id: "pa-td-1", art: "aufgabe", regel: "aufgabe", ids: ["pa-td-1"], was: "Einweisung" })).toEqual({ ursache: "todo", dinge: [{ id: "aufgabe:pa-td-1", name: "Einweisung" }] }); expect(dingVon(null)).toBe(null); });
});

describe("die Sachen des berechneten Falls", () => {
  const fall = (id, regel, objekte, mehr = {}) => ({ id, regel, art: "fall", ids: [id], anzahl: 1, objekte, ...mehr });
  it("die Schicht ohne Montag gehört zur laufenden Woche", () => { expect(dingVon(fall("posten-x", "posten", ["schicht:1-1"], { was: "Beispielhausen Bf: ein Sicherungsposten fehlt" }), MEM)).toEqual({ ursache: "person", dinge: [{ id: "schicht:2026-12-21:1-1", name: "Beispielhausen Bf" }] }); });
  it("der Satz zählt sechs, der Fall nennt zwei : nichts ; er nennt so viele, wie er zählt : diese", () => {
    const e = (n) => fall("ln-fehlt", "ln_fehlt", ["ln:0-0", "ln:1-1"], { was: `${n} Leistungsnachweise dieser Woche fehlen`, ids: ["ln-fehlt", "ln_fehlt:pa-20261221-b1"], anzahl: 1 });
    expect(dingVon(e(6), MEM)).toBe(null); expect(dingVon(e(2), MEM).dinge.map((d) => d.id)).toEqual(["ln:2026-12-21:0-0", "ln:2026-12-21:1-1"]);
  });
  it("fehlendes Material : Baustelle und Artikel", () => { expect(dingVon(fall("material-x", "material_nicht_bereit", ["bedarf:Testdorf BÜ|pa-m5"], { was: "Testdorf BÜ: Absperrbake (Übung) ist nicht bereit" }), MEM)).toMatchObject({ ursache: "material", dinge: [{ id: "bedarf:Testdorf BÜ|pa-m5" }] }); });
  it("73 Baustellen-Wochen in zwei Bündeln : jede Baustelle, und der Knopf zählt Baustellen, nie Wochen als Rechnungen", () => {
    const l = dingVon(fall("rechnung-fehlt", "rechnung_fehlt", ["ergebnis:A"], { was: "Für 73 Baustellen-Wochen fehlt die Rechnung", ids: ["rechnung-fehlt", "rechnung_fehlt:aelter|vor|a", "rechnung_fehlt:aelter|vor|b"], anzahl: 73 }), MEM);
    expect(l.dinge.map((d) => d.id)).toEqual(["kompass:rechnung_fehlt:aelter|vor|a", "kompass:rechnung_fehlt:aelter|vor|b"]); expect(wort(l, { drole: "chefin" })[0]).toBe("Rechnungen von 2 Baustellen zuordnen oder schreiben lassen");
  });
  it("Rückläufe je Baustelle und Woche, das Fahrzeug mit seiner eigenen Nummer, die Baustelle ohne Haus", () => {
    const w = ["ln-woche:2026-12-14:2:Probeheim Strecke", "ln-woche:2026-12-14:1:Beispielhausen Bf"]; expect(dingVon(fall("ln-pruefen", "ln_ruecklauf_zu_pruefen", w, { was: "2 Rückläufe warten auf die Prüfung" }), MEM)).toMatchObject({ ursache: "pruefen", dinge: [{ id: w[0], name: "Probeheim Strecke" }, { id: w[1] }] });
    expect(dingVon(fall("ln-pruefen", "ln_ruecklauf_zu_pruefen", ["ln:2026-12-21:0-0", ...w], { was: "2 Rückläufe warten auf die Prüfung" }), MEM).dinge.map((d) => d.id)).toEqual(w); expect(dingVon(fall("ln-pruefen", "ln_ruecklauf_zu_pruefen", w, { was: "5 Rückläufe warten auf die Prüfung" }), MEM)).toBe(null);
    expect(dingVon({ id: "x", art: "meldung", regel: "fahrzeug_bedarf", ids: ["fz-bedarf:2026-12-21:pa-ma-07:2026-12-26_2026-12-27"], anzahl: 1, was: "Für einen Einsatz fehlt ein passendes Fahrzeug" }, MEM)).toMatchObject({ ursache: "fahrzeug", dinge: [{ id: "kompass:fahrzeug_bedarf:fz-bedarf:2026-12-21:pa-ma-07:2026-12-26_2026-12-27" }] });
    expect(dingVon(fall("unterkunft-x", "unterkunft_fehlt", ["haus:h1"], { was: "Probeheim Strecke: Bedarf bestätigt, kein Haus gebucht" }), MEM)).toEqual({ ursache: "bett", dinge: [{ id: "bedarf-ort:Probeheim Strecke", name: "Probeheim Strecke" }] });
  });
  it("die Zahl im Satz", () => { expect(["Fehlende Tankbelege: 2", "6 Rückläufe warten", "Für 73 Baustellen-Wochen fehlt", "Abgelaufen: SiPo-Schein", "Testdorf BÜ: ein Posten fehlt", "24.12. fehlt"].map(zahlImSatz)).toEqual([2, 6, 73, null, null, null]); });
});

describe("ein reiner Zähler", () => {
  const JETZT = new Date("2026-12-24T10:00:00Z"), nurZahl = (regel, n) => zeile(`${regel}:gesamt`, { anzahl: n, was: `Offene Sachen: ${n}` }), mem = () => memJetzt(JETZT);
  const anfrage = (id, status) => ({ id, status, maId: `ma-${id}`, maName: `Person ${id}`, schichtInfo: { baustelle: "Testdorf BÜ" } });
  it("nicht gelesen : die Meldung selbst, ihre Sachen liest loesen/meldung.js nach ; nie eine geratene Zahl", () => { expect(dingVon(nurZahl("kraftstoff_offen", 2), mem())).toEqual({ ursache: "pruefen", dinge: [{ id: "kompass:kraftstoff_offen:gesamt", name: "Offene Sachen: 2" }] }); expect(dingLage(nurZahl("abwesenheit_offen", 2), mem()).grund).toMatch(/nicht gelesen/); });
  it("Tankanfragen : genau die eingereichten, wenn es so viele sind wie gezeigt", () => {
    queryClient.setQueryData(["kraftstoff", "leitstand"], { anfragen: [anfrage("a", "eingereicht"), anfrage("b", "genehmigt"), anfrage("c", "eingereicht")] });
    expect(dingVon(nurZahl("kraftstoff_offen", 2), mem())).toEqual({ ursache: "pruefen", dinge: [{ id: "anfrage:a", name: "Testdorf BÜ", leute: ["ma-a"], namen: ["Person a"] }, { id: "anfrage:c", name: "Testdorf BÜ", leute: ["ma-c"], namen: ["Person c"] }] });
    expect(dingLage(nurZahl("kraftstoff_offen", 3), mem()).grund).toBe("3 gezeigt, 2 gefunden");
  });
  it("Zusagen : zwei Personen in einer Schicht sind ein Ding mit zwei Personen, und der Knopf nennt zwei", () => {
    hausSetzen({ welt: () => ({ data: { weeks: [WOCHE] } }), tueren: {} }); const e = (name, maId) => ({ name, maId, block: 1, tag: 3, baustelle: "Beispielhausen Bf" });
    const zeilen = [{ name: "Alba Testmann", offen: [e("Alba Testmann", "m1")], pendeln: [], geaendert: [], abgelehnt: [] }, { name: "Gesa Platzhalter", offen: [], pendeln: [e("Gesa Platzhalter", "m2")], geaendert: [], abgelehnt: [] }];
    zusagenMelden(WOCHE.tag, { zeilen, badge: 2 }); const l = dingVon(nurZahl("schicht_unbestaetigt", 2), mem());
    expect(l).toEqual({ ursache: "zusage", dinge: [{ id: "schicht:2026-12-21:1-3", name: "Beispielhausen Bf", leute: ["m1", "m2"], namen: ["Alba Testmann", "Gesa Platzhalter"] }] });
    zusagenMelden(WOCHE.tag, { zeilen, badge: 3 }); expect(dingVon(nurZahl("schicht_unbestaetigt", 3), mem()).dinge).toEqual([{ id: "kompass:schicht_unbestaetigt:gesamt", name: "Offene Sachen: 3" }]);   // das Abzeichen zählt auch eine Rückmeldung : nicht nur diese Personen, also die Meldung selbst ; der Knopf nennt, wen er wirklich erinnert
  });
  it("eine Schicht ohne Besetzung : der Fakt nennt nur ihren Kennwert, der Plan sagt welche ; ein vergangener Tag hat keinen Knopf mehr", () => {
    hausSetzen({ welt: () => ({ data: { weeks: [WOCHE] } }), tueren: {} }); const m = mem(), d = [0, 1, 2, 3, 4, 5, 6].filter((x) => m.mitKennwert(kurzHash(schichtKette(WOCHE.tag, 1, x)))); expect(d).toHaveLength(7);
    const f = (x) => ({ id: "a", regel: "ausfall", was: "Eine Schicht hat keine Besetzung", ids: [`ereignis:ausfall:schicht:${kurzHash(schichtKette(WOCHE.tag, 1, x))}`], anzahl: 1 });
    const spaet = dingVon(f(3), { ...m, heute: "2026-12-24" }); expect(spaet).toMatchObject({ ursache: "person", dinge: [{ id: "schicht:2026-12-21:1-3", tag: "2026-12-24" }] }); expect(dingVon(f(3), { ...m, heute: "2026-12-25" })).toBe(null);
    expect(dingVon({ ...f(3), ids: ["ereignis:ausfall:schicht:0000000000000000"] }, m)).toBe(null);
  });
});
