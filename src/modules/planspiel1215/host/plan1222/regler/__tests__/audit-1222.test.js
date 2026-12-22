// AUDIT 22.12 (AU-1.6, AU-5.8, AU-6.14, AU-9.5, AU-9.6, AU-9.7) — le catalogue des réglages, sur données inventées. Rien n'est écrit.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { FRIST_KUNDE_SCHALTER, kundenMerken, kundenVergessen, kundeVon } from "../../../../../../lib/fristKunde1222.js";
import { weekEinsaetze } from "../../../../../../lib/woche.js";
import { fristGefunden } from "../../../../../zwillingRegler/leitstand/fristenWirken.js";
import { fristFuer } from "../../../../../zwillingRegler/leitstand/ziele.js";
import { probeQuellen, RECHTE_ALLE } from "../_probe.js";
import { probeStand } from "../../stunde/_probe.js";
import { herkunft } from "../../stunde/_vertrag.js";
import { reglerKatalog, reglerNach, reglerNurFuer, reglerFuerKunde, reglerProben, reglerVerlauf, reglerPruefen, reglerFuer } from "../index.js";

const kat = (q, o = {}) => reglerKatalog({ quellen: q, profil: "chefin", rechte: RECHTE_ALLE, heute: "2026-12-22", ...o });
const stellen = (an) => schalterLeserSetzen(() => (an ? { [FRIST_KUNDE_SCHALTER]: "an" } : {}));
afterEach(() => { schalterLeserSetzen(null); kundenVergessen(); });
/** L'état commun d'essai, avec un Soll venu d'ailleurs au maillon nr. */
function standMit(nr, key, anteil, erreichbar = null, median = null) {
  const s = structuredClone(probeStand()), eins = s.glieder[0], g = s.glieder[nr - 1]; eins.messung.ist = 400;
  g.messung = { ...g.messung, soll: 400 * anteil, sollHerkunft: herkunft(key, { stand: "2026-12-22", erreichbar }) }; g.totzeit = median == null ? null : { medianStunden: median, p90Stunden: null, wartend: 0, aeltesteStunden: null, beobachter: false, text: "x", weitere: [] };
  return s;
}
const historie = (n, jeWoche) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 11, 14 - 7 * (n - 1 - i))).toISOString().slice(0, 10)).flatMap((montag, i) => Object.entries(jeWoche(i)).map(([glied, stunden]) => ({ montag, glied: Number(glied), stunden })));
const mitHistorie = (q, n, f) => { q.leitstand.historie = { montag_heute: "2026-12-21", zeilen: historie(n, f) }; return q; };

describe("AU-5.8 : l'origine parmi les six, la date, l'atteignable, le délai", () => {
  const text = (q, id, o) => reglerNach(kat(q, o), id);
  it("Leitung : sa date ; Gesamtziel, historique, Startwert : chacun la sienne", () => {
    const q = probeQuellen(), r = text(q, "soll.glied.5");
    expect(r.heute.herkunft.key).toBe("leitung"); expect(r.auskunft[0]).toBe("Von der Leitung festgelegt am 01.12.2026.");
    q.soll.soll = []; expect(text(q, "soll.glied.5").heute.herkunft.key).toBe("historie"); expect(text(q, "soll.glied.5").auskunft[0]).toBe("Bester gehaltener Wert, gemessen bis zur Woche ab 14.12.2026.");
    mitHistorie(q, 2, () => ({ 1: 100, 5: 80 })); const s = text(q, "soll.glied.5"); expect(s.heute.herkunft.key).toBe("start"); expect(s.auskunft[0]).toContain("kein Datum"); expect(s.erreichbar).toBeNull(); expect(s.auskunft[1]).toContain("vier gemessene Wochen");
    q.soll.soll = [{ ziel: "gesamt", wert: 0.9, einheit: "anteil", art: "ersetzt", stand: "2026-11-30T08:00:00Z" }]; const g = text(q, "soll.glied.7"); expect(g.heute.herkunft.key).toBe("gesamt"); expect(g.auskunft[0]).toBe("Aus dem Gesamtziel abgeleitet, Stand 30.11.2026.");
  });
  it("Vertrag : le Ziel reste, même hors d'atteinte ; jamais un conseil plus bas ; le délai dit", () => {
    const q = mitHistorie(probeQuellen(), 9, () => ({ 1: 100, 5: 70 })); q.soll.soll = [];
    const r = text(q, "soll.glied.5", { stand: standMit(5, "vertrag", 0.95, 0.7, 72) });
    expect(r.heute).toMatchObject({ wert: 95, herkunft: { key: "vertrag" }, seit: "2026-12-22" }); expect(r.empfohlen).toBeNull();
    expect(r.erreichbar).toEqual({ wert: 70, text: "70 %" });
    expect(r.auskunft).toEqual(["Aus dem Vertrag, Stand 22.12.2026.", "Erreichbar sind nach den letzten Wochen etwa 70 %.", "Das liegt darunter. Das Ziel aus dem Vertrag bleibt trotzdem.", "Bis zur Messung dauert es hier meist 3 Tage."]);
    expect(reglerPruefen(r)).toEqual([]);
  });
  it("Fristen connues : dites ; un Ziel de la Leitung reste devant", () => {
    const q = probeQuellen(), stand = standMit(3, "fristen", 0.6); expect(text(q, "soll.glied.3", { stand }).heute).toMatchObject({ wert: 60, herkunft: { key: "fristen" } });
    expect(text(q, "soll.glied.5", { stand: standMit(5, "vertrag", 0.95) }).heute).toMatchObject({ wert: 80, herkunft: { key: "leitung" } });
  });
  it("chaque réglage lu dit son origine", () => { for (const r of kat(probeQuellen()).regler) if (!r.heute.nichtGelesen) expect(r.auskunft.length, r.id).toBeGreaterThan(0); });
});

describe("AU-9.7 : quand le Zwilling propose un nouvel objectif", () => {
  const r = (n, f, soll, stand = "2026-10-01T08:00:00Z", o = {}) => { const q = mitHistorie(probeQuellen(), n, f); q.soll.soll = [{ ziel: "glied:5", wert: soll, einheit: "anteil", art: "ersetzt", stand }]; return reglerNach(kat(q, o), "soll.glied.5"); };
  const regel = (x, id) => x.regeln.find((y) => y.id === id);
  it("quatre semaines tenues : un peu plus haut ; trois seulement : rien", () => {
    const x = r(6, () => ({ 1: 100, 5: 85 }), 0.8); expect(x.empfohlen).toMatchObject({ wert: 82 }); expect(regel(x, "vier_wochen").ok).toBe(true);
    const y = r(6, (i) => ({ 1: 100, 5: i === 3 ? 70 : 85 }), 0.8); expect(y.empfohlen).toBeNull(); expect(regel(y, "vier_wochen").ok).toBe(false);
  });
  it("geste trop frais, ou mesure lente : pas de relance", () => {
    const x = r(6, () => ({ 1: 100, 5: 85 }), 0.8, "2026-12-18T08:00:00Z"); expect(x.empfohlen).toBeNull(); expect(regel(x, "abwarten").text).toContain("18.12.2026. 7 Tage lang");
    expect(r(6, () => ({ 1: 100, 5: 85 }), 0.8, "2026-12-10T08:00:00Z").empfohlen).not.toBeNull();
    const l = r(6, () => ({ 1: 100, 5: 85 }), 0.8, "2026-12-10T08:00:00Z", { stand: standMit(5, "leitung", 0.8, null, 480) }); expect(l.empfohlen).toBeNull(); expect(regel(l, "abwarten").text).toContain("20 Tage lang");
  });
  it("pas mesuré récemment : aucun objectif automatique", () => { const q = mitHistorie(probeQuellen(), 6, () => ({ 1: 100, 5: 85 })); q.leitstand.historie.montag_heute = "2027-03-01"; const x = reglerNach(kat(q), "soll.glied.5"); expect(x.empfohlen).toBeNull(); expect(regel(x, "gemessen").ok).toBe(false); });
  it("échec : la cause si elle est lue, sinon c'est dit", () => {
    expect(regel(r(6, () => ({ 1: 100, 5: 60 }), 0.8), "ursache").text).toContain("Der Grund ist hier nicht gelesen.");
    const stand = standMit(5, "leitung", 0.8); stand.engpass = { ...stand.engpass, nr: 5, ursachen: [{ regel: "ln_fehlt", text: "Leistungsnachweis fehlt", profil: "lnb", stunden: 12 }] };
    expect(regel(r(6, () => ({ 1: 100, 5: 60 }), 0.8, undefined, { stand }), "ursache").text).toContain("Häufigster Grund: Leistungsnachweis fehlt (12 Std.).");
  });
});

const seite = (anzahl, spaet, stunden) => ({ anzahl, spaet, stunden, ohne_stunden: 0, geschaetzt: 0 });
describe("AU-6.14, AU-9.5 : essayer six réglages, maintenant et sur quatre semaines", () => {
  const FAELLE = { tage: 28, gemessen_am: "2026-12-22T10:00:00Z", seit: "2026-10-01T00:00:00Z", profil: { lnb: { offen: 3, neu: 11 } }, regel: { ln_fehlt: { offen: 2, neu: 9 } } };
  const porten = { faelle: async () => FAELLE, fristWirkung: async ({ wert, tage = 28 }) => (tage === 7 ? { heute: seite(5, 1, 5), simuliert: seite(5, 2, 8) } : { heute: seite(20, 7, 35), simuliert: seite(20, 7 + (5 - wert), 35 + (5 - wert) * 5) }) };
  const q = probeQuellen(); q.katalog.zeilen.push({ id: "e1653ac7cc", d: "leistung", m: "ln", e: "Nachweis fehlt", v: ["lnb"], vorschlag: ["lnb"], herkunft: "vorschlag" }); q.autonomie.zeilen.push({ id: "e1653ac7cc", d: "leistung", m: "ln", e: "Nachweis fehlt", v: ["lnb"], stufe: 1, grenze: 3, gesetzt: false, verlauf: null });
  const k = kat(q), probe = (id, wert, o = {}) => reglerProben(reglerNach(k, id), wert, { quellen: q, stand: probeStand(), porten: { ...porten, ...o } });
  it.each([["soll.glied.5", 87], ["frist.objektiv.ln_3t", 3], ["traeger.lnb", ["k2"]], ["vertretung.lnb", "qm"], ["verteilung.e1653ac7cc", ["lnb", "qm"]], ["autonomie.e1653ac7cc", 3]])("%s : les deux phrases, et la règle active reste", async (id, wert) => {
    const r = reglerNach(k, id), vorher = JSON.stringify(q);
    if (r.form === "personen") r.grenzen.optionen.push({ wert: "k2", text: "Konto Zwei" });
    const w = await reglerProben(r, wert, { quellen: q, stand: probeStand(), porten });
    expect(w.proben.map((p) => [p.zeit, p.gemessen])).toEqual([["heute", true], ["vier_wochen", true]]);
    expect(w.gilt).toBe(`Nur ausprobiert. Es gilt weiter: ${r.heute.text}.`); expect(JSON.stringify(q)).toBe(vorher);
  });
  it("Frist : alertes en plus, minutes, aucune réponse humaine promise", async () => {
    const w = await probe("frist.objektiv.ln_3t", 3); expect(w.proben[1]).toMatchObject({ meldungen: 2, minuten: 600, text: "9 von 20 Fällen zu spät gemeldet, heute sind es 7. 2 Meldungen mehr. Betroffen: 600 Minuten." });
    expect(w.proben[0]).toMatchObject({ name: "Letzte sieben Tage", meldungen: 1, minuten: 180 }); expect(w.saetze).toContain("Ob dann jemand schneller antwortet, sagt diese Rechnung nicht.");
  });
  it("Ziel : semaines qui l'auraient tenu", async () => { expect((await probe("soll.glied.5", 87)).proben[1].text).toBe("Das neue Ziel wäre in 2 von 4 Wochen erreicht worden. Mit dem heutigen Ziel waren es 4 Wochen."); });
  it("pas lu : dit, sans chiffre ; file jeune : depuis quand", async () => {
    for (const p of (await probe("vertretung.lnb", "qm", { faelle: async () => ({ fehler: true }) })).proben) { expect(p.gemessen).toBe(false); expect(p.text).not.toMatch(/\d/); }
    expect((await probe("vertretung.lnb", "qm", { faelle: async () => ({ ...FAELLE, seit: "2026-12-13T00:00:00Z" }) })).proben[1].text).toContain("Seit dem 13.12.2026");
    for (const p of (await probe("frist.objektiv.ln_3t", 3, { fristWirkung: async () => ({ fehler: true }), rejeu: async () => ({ fehler: true }) })).proben) expect(p).toMatchObject({ gemessen: false });
  });
});

const tag = (baustelle, kunde) => ({ titles: [baustelle], days: [{ baustelle, kunde, uhrzeit: "06:00-14:30" }], pers: [{ perDay: [{ gemeldet: "Probe" }] }] });
const WOCHE = { tag: "KW51", monday: "2026-12-14", blocks: [tag("Baustelle A", "Kunde X"), tag("Baustelle B", "Kunde X"), tag("Baustelle C", "Kunde Y")] };
describe("AU-9.6 : une Frist pour un client, nouvelle Baustelle comprise (fix:frist_kunde_1222)", () => {
  const L = [{ art: "objektiv", element: "ln_3t", portee: "firma", portee_ref: "", wert: 5, einheit: "werktage" }, { art: "objektiv", element: "ln_3t", portee: "kunde", portee_ref: "Kunde X", wert: 4, einheit: "werktage" }, { art: "objektiv", element: "ln_3t", portee: "projekt", portee_ref: "Baustelle B", wert: 2, einheit: "werktage" }];
  const gilt = (projekt, o = {}) => fristGefunden("objektiv", "ln_3t", { projekt, ...o }, L).wert;
  it("ordre profil, Baustelle, client, Betrieb ; une Baustelle nouvelle suit son client dès qu'elle est lue", () => {
    stellen(true); kundenMerken([WOCHE], weekEinsaetze);
    expect([gilt("Baustelle A"), gilt("Baustelle B"), gilt("Baustelle C"), gilt("Baustelle Neu")]).toEqual([4, 2, 5, 5]);
    kundenMerken([{ tag: "KW52", monday: "2026-12-21", blocks: [tag("Baustelle Neu", "Kunde X")] }], weekEinsaetze);
    expect(gilt("Baustelle Neu")).toBe(4); expect(fristFuer(L, "lnb", "ln_3t", "Baustelle Neu").wert).toBe(4);
  });
  it("une semaine relue remplace la sienne ; sans client : comme hier", () => {
    stellen(true); kundenMerken([WOCHE], weekEinsaetze); kundenMerken([{ ...WOCHE, blocks: [tag("Baustelle A", "Kunde Y"), tag("Baustelle D", "")] }], weekEinsaetze);
    expect(kundeVon("baustelle a")).toBe("Kunde Y"); expect(kundeVon("Baustelle D")).toBeNull(); expect(gilt("Baustelle A")).toBe(5);
  });
  it("clé AUS : la ligne « kunde » n'agit pas, rien n'est retenu", () => {
    stellen(false); kundenMerken([WOCHE], weekEinsaetze); expect(gilt("Baustelle A")).toBe(5);
    const q = probeQuellen(); q.leitstand.weeks = [WOCHE]; q.regler.fristen.push({ ...L[1], aktiv: true }); const k = kat(q);
    expect(k.regler.some((r) => r.id.includes("@kunde:"))).toBe(false); expect(reglerNach(k, "frist.objektiv.ln_3t@kunde:Kunde X")).toBeNull(); expect(reglerFuerKunde(k, reglerNach(k, "frist.objektiv.ln_3t"), "Kunde X").regler).toHaveLength(2);
  });
  it("le catalogue : une seule Frist pour le client, choisie depuis la Baustelle ; l'exception d'une Baustelle est dite", () => {
    stellen(true); const q = probeQuellen(); q.leitstand.weeks = [WOCHE]; q.regler.fristen.push({ ...L[1], aktiv: true }); const k = kat(q), f = reglerNach(k, "frist.objektiv.ln_3t");
    const g = reglerFuerKunde(k, f, "Kunde X"); expect(g.regler.map((r) => r.id)).toEqual(["frist.objektiv.ln_3t@kunde:Kunde X"]); expect(g).toMatchObject({ heuteText: "4 Werktage" }); expect(g.hinweis).toBe("Eine neue Baustelle von Kunde X ist automatisch dabei. 1 Baustelle hat einen eigenen Wert. Der gilt dort weiter.");
    const a = reglerNurFuer(k, f, { projekt: "Baustelle A" }); expect(a.heute).toMatchObject({ wert: 4, text: "4 Werktage", herkunft: { text: "Wie bei allen Baustellen von Kunde X" } });
    expect(a.reichweite.map((x) => x.text)).toEqual(["Nur diese Baustelle", "Alle von Kunde X", "Ganzer Betrieb"]); for (const x of a.reichweite) expect(reglerPruefen(reglerNach(k, x.id)), x.id).toEqual([]);
    const l = reglerFuer(k, "proj.Baustelle A"); expect([...l.zuerst, ...l.mehr].some((r) => r.reichweite)).toBe(true);
  });
  it("l'essai pour un client : la somme de ses Baustellen ; une pas lue : rien", async () => {
    stellen(true); const q = probeQuellen(); q.leitstand.weeks = [WOCHE]; const r = reglerNach(kat(q), "frist.objektiv.ln_3t@kunde:Kunde X");
    const f = async ({ baustelle }) => ({ heute: seite(4, 1, 5), simuliert: seite(4, baustelle === "Baustelle A" ? 3 : 1, baustelle === "Baustelle A" ? 15 : 5) });
    const w = await reglerProben(r, 3, { quellen: q, porten: { fristWirkung: f } }); expect(w.faelle).toMatchObject({ vorher: { anzahl: 8, spaet: 2 }, nachher: { anzahl: 8, spaet: 4 } }); expect(w.stunden.differenz).toBe(10);
    expect((await reglerProben(r, 3, { quellen: q, porten: { fristWirkung: async (a) => (a.baustelle === "Baustelle B" ? { fehler: true } : f(a)) } })).berechenbar).toBe(false);
  });
});

describe("AU-1.6 : le résultat face à la promesse", () => {
  const am = "2026-11-11T09:00:00Z", z = (art, ziel, vorher, nachher) => ({ art, ziel, vorher, nachher, am, von_profil: "chefin" });
  const lauf = (e, n, f, aendern = () => {}) => { const q = mitHistorie(probeQuellen(), n, f); q.dossier = { eintraege: [e] }; aendern(q); return reglerVerlauf({ quellen: q, katalog: kat(q) })[0].wirkung; };
  const ziel = (wert) => (q) => { q.soll.soll = [{ ziel: "glied:5", wert, einheit: "anteil", art: "ersetzt", stand: am }]; };
  it("quatre semaines sous le Ziel : corriger vers ce qui a été tenu", () => {
    const w = lauf(z("soll", "glied:5", null, { geste: "ersetzen", wert: 0.9 }), 8, () => ({ 1: 100, 5: 75 }), ziel(0.9));
    expect(w.versprechen).toBe("Versprochen waren 90 %, gekommen sind 75 %."); expect(w.korrektur).toMatchObject({ id: "soll.glied.5", wert: 75, warum: expect.stringContaining("Vier Wochen") });
  });
  it("moins de quatre semaines : pas de correction, et on dit combien", () => {
    const e = { ...z("soll", "glied:5", null, { geste: "ersetzen", wert: 0.9 }), am: "2026-11-25T09:00:00Z" }, w = lauf(e, 8, () => ({ 1: 100, 5: 75 }), ziel(0.9)); expect(w.korrektur).toBeUndefined(); expect(w.korrekturWarum).toContain("Bisher sind es 3");
  });
  it("Frist raccourcie sans résultat : revenir ; avec résultat : on garde", () => {
    const e = z("frist", "objektiv:ln_3t@firma", { wert: 8, einheit: "werktage" }, { wert: 5, einheit: "werktage" });
    expect(lauf(e, 8, () => ({ 1: 100, 5: 75 })).korrektur).toMatchObject({ id: "frist.objektiv.ln_3t", wert: 8, text: "8 Werktage" });
    const w = lauf(e, 8, (i) => ({ 1: 100, 5: i > 3 ? 85 : 70 })); expect(w.korrektur).toBeUndefined(); expect(w.versprechen).toContain("es kommt mehr an");
  });
  it("une valeur qui ne vaut plus : aucune correction", () => { expect(lauf(z("soll", "glied:5", null, { geste: "ersetzen", wert: 0.9 }), 8, () => ({ 1: 100, 5: 75 }), ziel(0.7)).korrektur).toBeUndefined(); });
});
