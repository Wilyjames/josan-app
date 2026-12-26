// ZWILLING-SMART-4 · 24.12 — T4 lot 4 : « Baustelle X, 12 Leute, KW 2 » dit à Wily ; « Nimm Plan B » ; un Ja, un Rückgängig par le chemin
// des Aufträge (auftragLauf.js). DONNÉES INVENTÉES (welt4Wochen). Aucun réseau, aucune base.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { montagVon } from "../montag.js";
import { gliedern } from "../../../lib/assistent/lesart.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { zielAusSatz, planBuchstabe, planSatz, ZP_GESTEN, ZP_WIDERRUF, ZP_TUEREN_NAMEN, zpVergessen, _zielLesenMit, ZP_GEDAECHTNIS_MS } from "../wily.js";
import { ZP_TUER, ZP_WIDERRUF as W2 } from "../uebernehmen.js";
import { HAUS_GESTEN } from "../../assistent/voll1224/haus.js";
import { HAUS_WIDERRUF } from "../../../lib/assistent/widerruf1224/haus.js";

const W = welt4Wochen({ wochen: 2 });
const WEEKS = W.wochen.map((w) => wocheEntpacken(w));
const STAND = { weeks: WEEKS, sd: W.stammdaten, verf: null };
const JETZT = new Date("2026-11-23T08:00:00Z");
const O = (satz, extra = {}) => ({ satz, welt: { data: { weeks: WEEKS, stammdaten: W.stammdaten } }, kontext: { drole: "chefin", person: { name: "Testleitung" } }, jetzt: JETZT, ...extra });
const AN = () => schalterLeserSetzen(() => ({ "zwilling:ziel_drei_plaene_1224": "an" }));
beforeEach(() => zpVergessen());
afterEach(() => schalterLeserSetzen(null));
const [ZIEL, NIMM] = ZP_GESTEN;

describe("lire le but", () => {
  it("« Baustelle X, 12 Leute, KW 2 » et ses tournures", () => {
    expect(zielAusSatz("Baustelle X, 12 Leute, KW 2")).toEqual({ baustelle: "X", anzahl: 12, kw: 2, fehlt: [] });
    expect(zielAusSatz("Baustelle Nord Tor 3 mit 12 Leuten in KW 2")).toMatchObject({ baustelle: "Nord Tor 3", anzahl: 12, kw: 2 });
    expect(zielAusSatz("Ich brauche 8 Personen für die Baustelle Hafen in der KW 14")).toMatchObject({ baustelle: "Hafen", anzahl: 8, kw: 14 });
    expect(zielAusSatz("Plane die neue Baustelle Südring, 6 Mann, KW 3, Montag bis Mittwoch, 22 bis 6 Uhr")).toEqual({ baustelle: "Südring", anzahl: 6, kw: 3, tage: [0, 1, 2], von: "22:00", bis: "06:00", fehlt: [] });
    expect(zielAusSatz("Baustelle 01, 3 Leute, KW 49", { orte: ["Baustelle 01"] })).toMatchObject({ baustelle: "Baustelle 01" });
  });
  it("ce qui manque se nomme ; une question, un autre ordre : pas lu", () => {
    expect(zielAusSatz("Baustelle X, 12 Leute").fehlt).toEqual(["Kalenderwoche"]);
    expect(zielAusSatz("Baustelle X, KW 2").fehlt).toEqual(["Anzahl der Personen"]);
    expect(zielAusSatz("Wer arbeitet auf Baustelle X in KW 2?")).toBeNull();
    expect(zielAusSatz("Schreib 12 Leuten in KW 2, dass Baustelle X ausfällt")).toBeNull();
    expect(zielAusSatz("Baustelle X")).toBeNull();
  });
  it("« Mach mir einen Plan für 30 Mann in <Ort> » : un ordre, avec ou sans semaine", () => {
    expect(zielAusSatz("Mach mir einen Plan für 30 Mann in Musterstadt")).toEqual({ baustelle: "Musterstadt", anzahl: 30, kw: null, fehlt: [] });
    expect(zielAusSatz("Mach mir einen Plan für 30 Mann in Bad Musterstadt, KW 2.")).toMatchObject({ baustelle: "Bad Musterstadt", anzahl: 30, kw: 2 });
    expect(zielAusSatz("Mach mir einen Plan für 12 Leute in KW 2 in Musterstadt")).toMatchObject({ baustelle: "Musterstadt", kw: 2 });
    expect(zielAusSatz("Erstelle einen Plan für 8 Personen auf Baustelle Hafen nächste Woche")).toMatchObject({ anzahl: 8, woche: "naechste", kw: null, fehlt: [] });
    expect(zielAusSatz("Mach mir einen Plan für 30 Mann in Musterstadt in der nächsten Woche")).toMatchObject({ baustelle: "Musterstadt", woche: "naechste" });
    expect(zielAusSatz("Mach mir einen Plan für 30 Mann nächste Woche in Musterstadt von Montag bis Mittwoch")).toMatchObject({ baustelle: "Musterstadt", woche: "naechste", tage: [0, 1, 2] });
    expect(zielAusSatz("Mach mir einen Plan für 30 Mann in KW 2").fehlt).toEqual(["Baustelle"]);
    expect(zielAusSatz("Mach mir einen Plan für Hanau")).toBeNull(); expect(zielAusSatz("Mach mir einen Kaffee für 30 Mann in Musterstadt")).toBeNull();
  });
  it("« Nimm Plan B »", () => {
    expect(planBuchstabe("Nimm Plan B")).toBe("B");
    expect(planBuchstabe("Übernimm c")).toBe("C");
    expect(planBuchstabe("Plan A übernehmen.")).toBe("A");
    expect(planBuchstabe("Nimm Plan D")).toBeNull();
    expect(planBuchstabe("Nimm Adel aus dem Plan")).toBeNull();
  });
});

describe("les deux gestes", () => {
  it("clé éteinte : aucun des deux ne passe ; allumée : le but passe, une autre phrase non", () => {
    expect(ZIEL.re.test("Baustelle X, 3 Leute, KW 49") && ZIEL.passt("Baustelle X, 3 Leute, KW 49", O("").welt)).toBe(false);
    expect(NIMM.passt("Nimm Plan B")).toBe(false);
    AN();
    expect(ZIEL.re.test("Baustelle X, 3 Leute, KW 49") && ZIEL.passt("Baustelle X, 3 Leute, KW 49", O("").welt)).toBe(true);
    expect(NIMM.re.test("Nimm Plan B") && NIMM.passt("Nimm Plan B")).toBe(true);
    expect(ZIEL.re.test("Lege für Hanau in KW 3 eine Nachtschicht an")).toBe(false);
    expect(HAUS_GESTEN.filter((g) => g.id.startsWith("zp_")).map((g) => g.id)).toEqual(["zp_ziel", "zp_nimm"]);
    expect(HAUS_WIDERRUF[ZP_TUEREN_NAMEN.NEHMEN]).toEqual(ZP_WIDERRUF[ZP_TUEREN_NAMEN.NEHMEN]);
    expect(W2[ZP_TUER.NEHMEN]).toEqual(ZP_WIDERRUF[ZP_TUEREN_NAMEN.NEHMEN]);
    expect(ZP_TUER).toEqual(ZP_TUEREN_NAMEN);
  });
  it("le but → la réponse : la même phrase et les mêmes chiffres que la page, et « Nimm Plan A / B / C »", async () => {
    const r = await _zielLesenMit(O("Baustelle X, 3 Leute, KW 49"), { stand: STAND });
    const seite = dreiPlaene(STAND, { heute: "2026-11-23", ziel: { baustelle: "X", anzahl: 3, kw: 49 }, rolle: "chefin" });
    expect(r.antwort.saetze[0]).toEqual({ text: "Drei Pläne für X, KW 49: 3 Personen je Schicht, 5 Schichten.", kopf: true });
    expect(r.antwort.saetze.slice(1, 4).map((s) => s.text)).toEqual(seite.plaene.map((p) => `${planSatz(p)}.`));
    expect(r.antwort.saetze[1].text).toMatch(/^Plan A · Sparsam: 120 Std\. möglich, 5 von 5 Schichten mit ganzem Team, \d+ eigene Personen/);
    expect(r.antwort.vorschlaege).toEqual(["Nimm Plan A", "Nimm Plan B", "Nimm Plan C"].map((t) => ({ text: t, frage: t })));   // du texte, une seule fois emballé : un objet dans `text` faisait tomber tout le bloc de Wily
    expect(r.zeilen.map((z) => z[0])).toEqual(["Baustelle", "Woche", "Tage", "Schicht", "Team"]);
    expect(r.antwort.saetze.map((s) => s.text).join(" ")).not.toMatch(/Testperson/);
  });
  it("dans le fil : trois cartes calmes, chacune dit ce qui la distingue, comme la page ; sans semaine dite, la semaine prise est nommée ; montants selon le droit", async () => {
    const r = await _zielLesenMit(O("Mach mir einen Plan für 3 Mann in X"), { stand: STAND }), g = gliedern(r.antwort), b = g.bloecke[0];
    expect([b.titel, b.karten.length, b.karten.map((k) => k.name.slice(0, 6))]).toEqual(["", 3, ["Plan A", "Plan B", "Plan C"]]); expect(b.karten[0].pastille).toMatch(/^120 Std\. möglich$/); expect(b.saetze.map((x) => x.text).join("")).toMatch(/^Bei allen gleich: 5 von 5 Schichten mit ganzem Team/);
    expect(JSON.stringify(r)).toMatch(/Annahme: KW 48 \(23\.11\.2026 bis 29\.11\.2026\), du hast keine Woche gesagt/); expect(new Set(b.karten.map((k) => k.zeile.split("\n")[0])).size).toBe(3); expect(r.antwort.saetze.map((s) => s.text).join(" ")).not.toMatch(/Testperson/);
    expect(ZIEL.re.test("Mach mir einen Plan für 3 Mann in X")).toBe(true);
    const ohne = await _zielLesenMit({ ...O("Baustelle X, 3 Leute, KW 49"), kontext: { drole: "einsatzleiter", person: { name: "Testleitung" } } }, { stand: STAND }); expect(JSON.stringify(ohne.antwort)).not.toMatch(/Kosten:|€/);
  });
  it("mot manquant, semaine non chargée : un arrêt clair, aucun calcul gardé", async () => {
    expect((await NIMM.lesen(O("Nimm Plan B"))).halt).toMatch(/^Ich habe gerade keine Pläne für dich gerechnet/);
    expect((await ZIEL.lesen(O("Baustelle X, 3 Leute"))).halt).toMatch(/^Es fehlt noch: Kalenderwoche/);
    const F = O("Baustelle X, 3 Leute, KW 49"), nur = { ...STAND, weeks: STAND.weeks.filter((w) => montagVon(w) !== "2026-11-30") }, da = STAND.weeks.find((w) => montagVon(w) === "2026-11-30"), geholt = [];
    expect((await _zielLesenMit(F, { stand: nur, laden: async () => ({ ok: false, fehlt: true, text: "Diese Woche ist im Wochenplan noch nicht angelegt. Lege sie dort an, dann rechne ich die drei Pläne." }) })).halt).toMatch(/^Die KW 49 .* ist im Wochenplan noch nicht angelegt/);
    //  SMART-4, 25.12. : Wily lit la semaine du but lui-même, puis donne ses trois plans
    const r = await _zielLesenMit(F, { stand: nur, laden: async (m) => { geholt.push(m); return { ok: true, woche: da }; } }); expect(geholt).toEqual(["2026-11-30"]); expect(r.antwort.vorschlaege.map((v) => v.text)).toEqual(["Nimm Plan A", "Nimm Plan B", "Nimm Plan C"]);
  });
  it("« Nimm Plan B » après le but : la carte « Ja » avec un seul pas ; d'une autre personne ou après 10 minutes : rien", async () => {
    await _zielLesenMit(O("Baustelle X, 3 Leute, KW 49"), { stand: STAND });
    const k = await NIMM.lesen(O("Nimm Plan B"));
    expect(k.halt).toBeUndefined();
    expect(k.schritt).toMatchObject({ porte: "zielPlanUebernehmen", text: "X in KW 49 mit dem Team von Plan B in den Wochenplan eintragen", args: { baustelle: "X", plan: "B", tage: [0, 1, 2, 3, 4] } });
    expect(k.zeilen.map((z) => z[0])).toEqual(["Baustelle", "Woche", "Tage", "Uhrzeit", "Plan", "Team", "Im Plan"]);
    expect(k.offen.at(-1)).toMatch(/Plan senden/);
    expect((await NIMM.lesen(O("Nimm Plan B", { kontext: { drole: "chefin", person: { name: "Andere Leitung" } } }))).halt).toMatch(/keine Pläne/);
    expect((await NIMM.lesen(O("Nimm Plan B", { jetzt: new Date(JETZT.getTime() + ZP_GEDAECHTNIS_MS + 1000) }))).halt).toMatch(/keine Pläne/);
  });
});

it("« 12 zusätzliche Leute » : en plus de ceux qui sont là", () => { expect(zielAusSatz("Baustelle Nord, 12 zusätzliche Leute, KW 2")).toMatchObject({ baustelle: "Nord", anzahl: 12, kw: 2, zusaetzlich: true }); expect(zielAusSatz("Baustelle Nord, 12 Leute, KW 2").zusaetzlich).toBeUndefined(); });
// S5 26.12 : in der echten App rechnete Wily (Geschäftsführung, erste Seite) nur mit Wochen und Namen, weil der ganze Stand noch nicht da war
describe("Wily wartet auf den ganzen Stand", () => {
  const welt = { data: { weeks: STAND.weeks, stammdaten: STAND.sd } }, voll = { weeks: STAND.weeks, sd: STAND.sd, verf: null, antraege: [{ id: "u1" }], qualis: [] }, da = { an: () => true };
  it("nicht da : er wird gelesen ; kommt er nicht, gibt es keinen Plan, und Wily sagt, was fehlt", async () => {
    const { standVon } = await import("../wily.js"), AS = await import("../../v2/anschluss/appStand.js"); AS._appStandLeeren();
    let n = 0; const s = await standVon({ welt }, null, { dazu: async () => { n += 1; AS.appStandMelden(voll, da); } });
    expect(n).toBe(1); expect(s.antraege).toEqual([{ id: "u1" }]); expect(s.knapp).toBeUndefined();
    await standVon({ welt }, null, { dazu: async () => { n += 1; } }); expect(n).toBe(1);   // schon da : keine zweite Lesung
    AS._appStandLeeren(); expect(await standVon({ welt }, null, { dazu: () => new Promise(() => {}), frist: 20 })).toEqual({ knapp: ["Abwesenheiten", "Qualifikationen"] });
    const r = await _zielLesenMit(O("Baustelle X, 3 Leute, KW 49"), { stand: { knapp: ["Abwesenheiten", "Qualifikationen"] } }); expect(r).toEqual({ halt: "Ich rechne noch keinen Plan: Abwesenheiten und Qualifikationen sind noch nicht gelesen. Versuch es gleich noch einmal." });
  }, 60000);
  it("halb da (Wochen ja, Anträge noch nicht) : er wartet auf den Rest", async () => {
    const { standVon } = await import("../wily.js"), AS = await import("../../v2/anschluss/appStand.js"); AS._appStandLeeren(); AS.appStandMelden({ ...voll, antraege: null, qualis: null }, da);
    setTimeout(() => AS.appStandMelden({ ...voll, qualis: null }, da), 20); setTimeout(() => AS.appStandMelden(voll, da), 60);
    const s = await standVon({ welt }, null, { dazu: async () => {}, frist: 5000 }); expect(s.antraege).toEqual([{ id: "u1" }]); expect(s.qualis).toEqual([]);
    AS._appStandLeeren(); AS.appStandMelden({ ...voll, antraege: null }, da); expect(await standVon({ welt }, null, { dazu: async () => {}, frist: 20 })).toEqual({ knapp: ["Abwesenheiten"] }); AS._appStandLeeren();
  }, 60000);
  it.each(["master", "chefin", "einsatzleiter"])("%s ohne Leserecht : die drei Pläne bleiben, und Wily sagt, was nicht einsehbar ist", async (drole) => {
    const { standVon } = await import("../wily.js"), AS = await import("../../v2/anschluss/appStand.js"), ohne = { ...voll, antraege: null, qualis: null }, lies = (darf, st = ohne) => { AS._appStandLeeren(); return standVon({ welt }, null, { dazu: async () => { AS.appStandMelden(st, da); }, frist: 300, darf }); };
    const s = await lies(async () => false); expect(s.knapp).toBeUndefined(); expect(s.zu).toEqual(["Abwesenheiten", "Qualifikationen"]);
    const o = O("Baustelle X, 3 Leute, KW 49"), r = await _zielLesenMit({ ...o, kontext: { ...o.kontext, drole } }, { stand: s, opt: {} }), text = r.antwort.saetze.map((x) => x.text).join(" ");
    expect(r.antwort.vorschlaege.length).toBeGreaterThan(0); expect(text).toContain("Abwesenheiten nicht einsehbar, bitte prüfen."); expect(text).toContain("Qualifikationen nicht einsehbar, bitte prüfen.");
    expect((await lies(async (k) => k !== "state:antraege")).zu).toEqual(["Abwesenheiten"]);
    const leer = await lies(async () => true); expect(leer.zu).toBeUndefined(); expect(leer.antraege).toEqual([]);   // erlaubt, am Server steht nichts
    expect(await lies(async () => null)).toEqual({ knapp: ["Abwesenheiten", "Qualifikationen"] });   // keine Antwort : nicht gelesen, kein Plan
    expect((await lies(async () => false, voll)).zu).toBeUndefined(); AS._appStandLeeren();
  }, 60000);
  it("« kein Recht » gilt erst, wenn die Lesung der App durch ist und nichts brachte (die Einsatzleitung liest über ihre eigene Sicht)", async () => {
    const { teilNachlesen, standVon } = await import("../wily.js"), AS = await import("../../v2/anschluss/appStand.js"), nein = async () => false, frei = [{ id: "u1" }];
    expect(await teilNachlesen("state:antraege", { lies: async () => ({ wert: frei, gefallen: null }), darf: nein })).toBe(frei);
    expect(await teilNachlesen("state:antraege", { lies: async () => ({ wert: null, gefallen: "netz" }), darf: nein })).toBe(null);
    expect(await teilNachlesen("state:antraege", { lies: async () => ({ wert: frei, gefallen: "netz" }), darf: nein })).toBe(null);
    expect(await teilNachlesen("state:antraege", { lies: async () => ({ wert: null, gefallen: null }), darf: nein })).toBe(false);
    AS._appStandLeeren(); const s = await standVon({ welt }, null, { dazu: async () => { AS.appStandMelden({ ...voll, antraege: null }, da); }, frist: 300, darf: async () => frei }); expect(s.antraege).toBe(frei); expect(s.zu).toBeUndefined(); AS._appStandLeeren();
  }, 60000);
  it("warum : ohne die Anträge stünde jemand im Urlaub im Plan", () => {
    const O3 = { heute: "2026-11-23", ziel: { baustelle: "Baustelle X", anzahl: 3, montag: "2026-11-30" }, rolle: "chefin" }, leute = (s) => new Set(dreiPlaene(s, O3).plaene.flatMap((x) => x.zuteilungen.map((z) => z.ressourceId)).filter((x) => !x.startsWith("extern:")));
    const wer = [...leute({ ...STAND, antraege: [] })][0], frei = [{ id: "u1", typ: "urlaub", status: "genehmigt", mitarbeiterId: wer, maId: wer, von: "2026-11-30", bis: "2026-12-06" }];
    expect(leute({ ...STAND, antraege: frei }).has(wer)).toBe(false); expect(leute(STAND).has(wer)).toBe(true);
  }, 60000);
});
describe("« Wer ist da? » gilt auch in der Woche, die Wily selbst nachliest", () => {
  it("die Einsatzleitung hat für KW 49 alle auf « nicht da » gesetzt : niemand aus dem Haus steht in einem Plan", async () => {
    const { werDaSetzen } = await import("../../../lib/verfuegbarkeit/wirksam1226.js"), da = WEEKS.find((w) => montagVon(w) === "2026-11-30"), nur = { ...STAND, weeks: WEEKS.filter((w) => w !== da), antraege: [], qualis: [] };
    const text = async () => { const r = await _zielLesenMit(O("Baustelle X, 3 Leute, KW 49"), { stand: nur, laden: async () => ({ ok: true, woche: da }), opt: {} }); return r.halt || r.antwort.saetze.map((x) => JSON.stringify(x)).join(" "); };
    schalterLeserSetzen(() => ({ "zwilling:ziel_drei_plaene_1224": "an", "plan:verfuegbarkeit_woche_1226": "an" }));
    try {
      werDaSetzen(null); expect(await text()).toMatch(/[1-9]\d* eigene Person/u);
      werDaSetzen({ zeilen: STAND.sd.mitarbeiter.map((m) => ({ ma_id: m.id, woche: "2026-11-30", stand: "nicht", tage: [] })), geprueft: [] }); expect(await text()).not.toMatch(/[1-9]\d* eigene Person/u);
    } finally { werDaSetzen(null); schalterLeserSetzen(null); }
  }, 60000);
});
