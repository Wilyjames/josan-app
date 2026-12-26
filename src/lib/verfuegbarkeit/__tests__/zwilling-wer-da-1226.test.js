// « Wer ist da? » dans les calculs du Zwilling (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226). DONNÉES INVENTÉES.
// Ordre du Chef : « Nicht verfügbar » disparaît de chaque proposition et revient avec « Rückgängig » ; rien de dit : exactement comme hier.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { emptyBlock } from "../../woche.js";
import { bedarfsprognose } from "../../bedarfsprognose.js";
import { kandidatenBefund } from "../../planungsAssistent.js";
import { darfEingeplantWerden, leereZeile, planungsKontext, vonHand, SPERRE } from "../../../modules/einsatzsteuerung/logic.js";
import { welt4Wochen } from "../../../modules/v2/ziel/__tests__/_welt4wochen.js";
import { dreiPlaene } from "../../../modules/zielPlan1224/dreiPlaene.js";
import { appStand, appStandMelden, appStandVersion } from "../../../modules/v2/anschluss/appStand.js";
import { WER_DA_SCHALTER, _werDaLeeren, pruefStand, standWirksam, werDaAbo, werDaNr, werDaPaket, werDaSetzen, werDaZeilen } from "../wirksam1226.js";
import { werDaLaden } from "../laden1226.js";
import { abdeckung4Wochen } from "../../../modules/zwillingRegler/etape6/vorausblick.js";
import { abdeckungBefund } from "../../../modules/zwillingRegler/verhalten/appZwilling.js";
import { mitMangel } from "../../../modules/zwillingRegler/verhalten/mangelSicht1226.js";
import { deckungAusAbdeckung } from "../../../modules/v2/ansicht/libellen/modell.js";
import { mangelJeWoche, mangelKurz, mangelSatz, pruefSatz } from "../mangel1226.js";

const AN = { [WER_DA_SCHALTER]: "an", "hotfix:abdeckung_1214": "an", "hotfix:machbarkeit_paar_1215": "an" }, AUS = { ...AN, [WER_DA_SCHALTER]: "aus" };
const karte = (k) => schalterLeserSetzen(() => k), flach = (x) => JSON.parse(JSON.stringify(x));
const MO = "2026-11-30", zeile = (ma_id, stand, mehr = {}) => ({ ma_id, woche: MO, stand, tage: null, grund: null, ...mehr });
beforeEach(() => { _werDaLeeren(); karte(AN); }); afterEach(() => { _werDaLeeren(); schalterLeserSetzen(null); });

// Une semaine : lundi à vendredi, deux Kästen ; Anna (SI) et Bruno (SA) au plan, une place SA ouverte chaque jour.
const LEUTE = [["ma-a", "Anna Muster"], ["ma-b", "Bruno Muster"], ["ma-c", "Carla Muster"], ["ma-d", "Dora Muster"]].map(([id, name]) => ({ id, name }));
const person = (id, funktion) => { const z = leereZeile(), m = LEUTE.find((x) => x.id === id); for (let d = 0; d < 5; d += 1) z.perDay[d] = { ...z.perDay[d], funktion, gemeldet: m ? m.name : "", maId: m ? m.id : "" }; return z; };
const kasten = (ort, pers) => { const b = emptyBlock(); for (let d = 0; d < 5; d += 1) { b.titles[d] = ort; Object.assign(b.days[d], { active: true, uhrzeit: "07:00-15:00", sid: `${ort}${d}` }); } b.pers = pers; return b; };
const WOCHE = { tag: "w49", monday: new Date(2026, 10, 30, 12), blocks: [kasten("Nordtor", [person("ma-a", "100 SI")]), kasten("Suedtor", [person("ma-b", "150 SA"), person("", "150 SA")])] };
const Q = (verf = {}) => ({ weeks: [WOCHE], sd: { mitarbeiter: LEUTE }, verf, antraege: [{ id: "x", typ: "krank", maId: "ma-z", name: "Z" }], qualis: [], schulungen: [], maDokumente: [], dokumentTypen: [], maFunktionen: { "ma-a": ["100 SI"], "ma-b": ["150 SA"], "ma-c": ["150 SA"], "ma-d": ["100 SI"] }, projekte: null, jetzt: new Date(2026, 10, 30, 8), horizontKW: 1 });
const prog = (verf) => bedarfsprognose(Q(verf)).zeilen, mangel = (verf) => mangelJeWoche({ zeilen: prog(verf), weeks: [WOCHE], mitarbeiter: LEUTE, verf: verf || {}, maFunktionen: Q().maFunktionen, qualis: [] });

describe("rien de dit : exactement comme hier", () => {
  it("la même carte, le même état, les mêmes nombres, clé allumée et semaine jamais ouverte", () => {
    const st = Object.freeze({ weeks: [WOCHE], sd: { mitarbeiter: LEUTE }, verf: { "ma-c": { "2026-12-01": "nein" } } });
    karte(AUS); const vorher = flach(prog(st.verf)); karte(AN); werDaSetzen({ zeilen: [], geprueft: [] });
    expect(standWirksam(st)).toBe(st); expect(flach(prog(st.verf))).toEqual(vorher);
  });
  it("clé éteinte, des lignes sont là : rien ne change", () => {
    const vorher = flach(prog()); karte(AUS); werDaSetzen({ zeilen: [zeile("ma-b", "nicht"), zeile("ma-c", "weg")], geprueft: [] });
    expect(flach(prog())).toEqual(vorher); expect(werDaPaket()).toBeNull(); expect(mangel()).toBeNull();
  });
});

describe("la porte et les candidats", () => {
  const ctx = () => ({ sd: { mitarbeiter: LEUTE }, qualis: [], namen: LEUTE.map((m) => m.name), datum: new Date(2026, 10, 30, 12), tuerKontext: planungsKontext({ stammdaten: { mitarbeiter: LEUTE }, maDokumente: [], dokumentTypen: [], antraege: [], schulungen: [], verfuegbarkeit: {}, qualis: [] }) });
  const wer = () => kandidatenBefund(WOCHE, 0, ctx(), { funktion: "150 SA" }).kandidaten;
  it("« Nicht verfügbar » disparaît des candidats, « Rückgängig » le rend, au même rang", () => {
    werDaSetzen({ zeilen: [], geprueft: [] }); const vorher = wer(); expect(vorher).toContain("Carla Muster");
    werDaZeilen([zeile("ma-c", "nicht")]); expect(wer()).not.toContain("Carla Muster");
    werDaZeilen([{ ma_id: "ma-c", woche: MO, stand: null }]); expect(wer()).toEqual(vorher);
  });
  it("à la main rien n'est bloqué, c'est seulement dit ; une autre raison bloque toujours", () => {
    werDaSetzen({ zeilen: [zeile("ma-c", "nicht")], geprueft: [] }); const k = ctx().tuerKontext, u = darfEingeplantWerden(LEUTE[2], { datum: new Date(2026, 10, 30, 12), funktion: "150 SA", name: "Carla Muster" }, k);
    expect(u.erlaubt).toBe(false); expect(vonHand(u)).toMatchObject({ erlaubt: true, gruende: [], hinweis: "nicht verfügbar" });
    expect(vonHand({ erlaubt: false, gruende: [...u.gruende, { code: SPERRE.ABWESEND }] })).toMatchObject({ erlaubt: false, gruende: [{ code: SPERRE.ABWESEND }] });
    karte(AUS); expect(vonHand(u)).toBe(u);
  });
  it("l'Einsatzleiter dit « Verfügbar » malgré le « Nein » de la personne : son mot compte", () => {
    const k = { ...ctx().tuerKontext, verfuegbarkeit: { "ma-c": { "2026-11-30": "nein" } } }, frag = () => darfEingeplantWerden(LEUTE[2], { datum: new Date(2026, 10, 30, 12), funktion: "150 SA", name: "Carla Muster" }, k).erlaubt;
    werDaSetzen({ zeilen: [], geprueft: [] }); expect(frag()).toBe(false); werDaZeilen([zeile("ma-c", "da")]); expect(frag()).toBe(true);
  });
});

describe("« Ein Ziel, drei Pläne » et l'état de l'app", () => {
  const W = welt4Wochen({ wochen: 2 }), O = { heute: W.von, ziel: { baustelle: "Baustelle X", anzahl: 3, montag: MO }, rolle: "chefin" }, st = { weeks: W.wochen, sd: W.stammdaten, verf: null, antraege: [], qualis: [], schulungen: [] };
  it("dans aucun des trois plans, puis de nouveau", () => {
    werDaSetzen({ zeilen: [], geprueft: [] }); const r = () => dreiPlaene(standWirksam(st), O), vorher = r(), WER = vorher.plaene[0].zuteilungen.find((z) => !z.ressourceId.startsWith("extern:")).ressourceId, drin = (x) => JSON.stringify(x.plaene).includes(`"${WER}"`);
    expect(drin(vorher)).toBe(true); werDaZeilen([zeile(WER, "nicht")]); const ohne = r(); expect(ohne.plaene.length).toBeGreaterThan(0); expect(drin(ohne)).toBe(false);
    werDaZeilen([{ ma_id: WER, woche: MO, stand: null }]); expect(flach(r())).toEqual(flach(vorher));
  }, 60000);
  it("appStand donne le mot de l'Einsatzleiter, réveille qui écoute, et change de version", () => {
    appStandMelden({ weeks: [WOCHE], sd: { mitarbeiter: LEUTE }, verf: {}, antraege: [], qualis: [], week: null }, { an: () => true });
    let n = 0; const ab = werDaAbo(() => { n += 1; }), v = appStandVersion(); werDaSetzen({ zeilen: [zeile("ma-c", "nicht", { tage: [2] })], geprueft: [] });
    expect(appStand().verf["ma-c"]).toMatchObject({ "2026-12-01": "nein", "2026-12-02": "ja" }); expect(n).toBe(1); expect(appStandVersion()).toBeGreaterThan(v); expect(appStand()).toBe(appStand());
    const nr = werDaNr(); werDaSetzen({ zeilen: [zeile("ma-c", "nicht", { tage: [2] })], geprueft: [] }); expect(werDaNr()).toBe(nr); ab();   // relu, pareil : personne ne recalcule
  });
});

describe("il manque du monde : le vrai nombre", () => {
  it("tous là selon la liste : une place SA ouverte par jour, Carla peut, personne ne manque ; et c'est dit", () => {
    werDaSetzen({ zeilen: [], geprueft: [] }); const [w] = mangel(); expect(prog().reduce((n, z) => n + z.bedarf, 0)).toBe(w.bedarf);
    expect(w).toMatchObject({ kw: 49, montag: MO, bedarf: 15, verfuegbar: 15, fehlen: 0, nurListe: 5, offen: 4, geprueft: false, satz: "Bedarf 15 · verfügbar 15 · niemand fehlt" }); expect(w.schichten).toEqual([]);
    expect(pruefSatz(w)).toBe("4 Personen nicht geprüft, laut Mitarbeiterliste gezählt"); expect(pruefSatz({ ...w, geprueft: true })).toBe("");
  });
  it("écrit au plan mais pas là : ne couvre plus rien, la phrase dit combien et quelle Funktion, la Schicht est nommée", () => {
    werDaSetzen({ zeilen: [zeile("ma-b", "nicht"), zeile("ma-c", "nicht", { tage: [1, 2] })], geprueft: [{ woche: MO }] }); const [w] = mangel();
    expect(w.satz).toBe("Bedarf 15 · verfügbar 8 · es fehlen 7 (7 SA)"); expect(w.geprueft).toBe(true); const sa = w.funktionen[0];
    expect(sa.jeTag.map((t) => t.fehlen)).toEqual([2, 2, 1, 1, 1]); expect(w.schichten[0]).toMatchObject({ iso: MO, code: sa.code, ort: "Suedtor", offen: 2, nichtDa: ["Bruno Muster"] });
    expect(w.schichten.map((s) => s.iso)).toEqual([...w.schichten.map((s) => s.iso)].sort()); expect(w.koenntenNoch.map((x) => x.maId)).not.toContain("ma-b"); expect(w.koenntenNoch.map((x) => x.maId)).not.toContain("ma-c");
    expect(w.koenntenNoch[0]).toMatchObject({ maId: "ma-d", funktion: sa.code, grund: "schein_fehlt", tage: sa.jeTag.map((t) => t.iso) });   // Dora est là, il ne lui manque que la Funktion
  });
  it("« arbeitet nicht mehr hier » vaut aussi les semaines d'après, jusqu'à une ligne plus récente", () => {
    werDaSetzen({ zeilen: [{ ma_id: "ma-b", woche: "2026-11-02", stand: "weg", tage: null }], geprueft: [] }); expect(mangel()[0].fehlen).toBe(5);
    werDaZeilen([zeile("ma-b", "da")]); expect(mangel()[0].fehlen).toBe(0);
  });
  it("une personne ne compte qu'une fois par jour, même si elle sait tout faire", () => {
    werDaSetzen({ zeilen: [zeile("ma-a", "nicht"), zeile("ma-b", "nicht"), zeile("ma-d", "nicht")], geprueft: [] });
    const q = { ...Q(), maFunktionen: { ...Q().maFunktionen, "ma-c": ["100 SI", "150 SA"] } }, w = mangelJeWoche({ zeilen: bedarfsprognose(q).zeilen, weeks: [WOCHE], mitarbeiter: LEUTE, verf: {}, maFunktionen: q.maFunktionen, qualis: [] })[0]; expect(w.verfuegbar).toBe(5); expect(w.fehlen).toBe(10);
  });
  it("la phrase du Chef", () => expect(mangelSatz({ bedarf: 48, verfuegbar: 34, fehlen: 14, funktionen: [{ kurz: "SA", fehlen: 9 }, { kurz: "SI", fehlen: 5 }, { kurz: "SAS", fehlen: 0 }] })).toBe("Bedarf 48 · verfügbar 34 · es fehlen 14 (9 SA, 5 SI)"));
  it("Woche geprüft : une personne sans ligne reste comptée selon la liste", () => { werDaSetzen({ zeilen: [zeile("ma-a", "da")], geprueft: [] }); expect(pruefStand(MO, LEUTE)).toEqual({ offen: 3, geprueft: false, gesagt: true }); });
});

describe("la carte « Abdeckung der nächsten Wochen »", () => {
  const karteVon = () => { const d = { abdeckung: abdeckung4Wochen(bedarfsprognose(Q())) }; const heute = abdeckungBefund(d); return { d, heute, neu: mitMangel(heute, d) }; };
  it("clé éteinte : le même objet ; semaine jamais ouverte : les nombres d'aujourd'hui, seul le mot s'ajoute", () => {
    karte(AUS); werDaSetzen({ zeilen: [zeile("ma-b", "nicht")], geprueft: [] }); const a = karteVon(); expect(a.neu).toBe(a.heute); expect(a.d.abdeckung.wochen[0].mangel).toBeUndefined();
    karte(AN); werDaSetzen({ zeilen: [], geprueft: [] }); const b = karteVon(); expect(b.neu.titel).toBe(a.heute.titel); expect(b.neu.zahlen).toEqual(b.heute.zahlen); expect(b.neu.zeilen[0].was).toBe(a.heute.zeilen[0].was);
    expect(JSON.stringify(b.neu.zeilen[0])).toContain("4 Personen nicht geprüft, laut Mitarbeiterliste gezählt");
  });
  it("l'Einsatzleiter a parlé : le vrai manque, quelles Schichten d'abord, qui pourrait encore", () => {
    werDaSetzen({ zeilen: [zeile("ma-b", "nicht"), zeile("ma-c", "nicht", { tage: [1, 2] })], geprueft: [] }); const { neu, d } = karteVon(), z = neu.zeilen[0];
    expect(neu.titel).toBe("KW 49: es fehlen 7 (7 SA)"); expect([z.wer, z.was, z.knoepfe.vor, z.knoepfe.liste[0].text, z.knoepfe.nach]).toEqual(["Bedarf 15", "verfügbar 8", "Es fehlen 7:", "7 × Sakra (SA)", "· 1 da, aber ohne passende Funktion · 2 Personen nicht geprüft, laut Mitarbeiterliste gezählt"]);
    expect(z.warum[0]).toBe("Zuerst: Mo 30.11. Suedtor, 07:00-15:00, 2 SA ; Di 01.12. Suedtor, 07:00-15:00, 2 SA ; Mi 02.12. Suedtor, 07:00-15:00, 2 SA ; 2 weitere."); expect(z.warum[1]).toBe("Da und frei, aber nicht für diese Funktion: Dora Muster (für SA fehlt die Funktion).");
    expect(neu.zahlen[0].n).toBe(7); expect(deckungAusAbdeckung(d.abdeckung).woche.defizit).toBe(7); expect(mangelKurz(d.abdeckung.wochen[0].mangel)).toEqual({ summe: 7, jeFunktion: [{ funktion: "150", kurz: "SA", anzahl: 7 }], ohneFunktion: 1, gesagt: true });
  });
});

describe("la lecture", () => {
  const rpc = (r) => async (name, p) => { rpc.ruf = [name, p]; return r; };
  it("lit du premier au dernier lundi, remplace ces semaines, garde les autres, oublie un « weg » repris", async () => {
    werDaSetzen({ zeilen: [zeile("ma-a", "nicht", { woche: "2027-01-04" }), zeile("ma-b", "weg", { woche: "2026-11-02" }), zeile("ma-c", "nicht")], geprueft: [] });
    expect(await werDaLaden([new Date(2026, 11, 7, 12), "2026-12-02"], { rpc: rpc({ data: { zeilen: [zeile("ma-d", "nicht")], geprueft: [{ woche: MO }] } }) })).toBe(true);
    expect(rpc.ruf).toEqual(["verfuegbarkeit_woche_lesen", { p_von: MO, p_bis: "2026-12-07" }]); expect(werDaPaket().zeilen.map((z) => z.ma_id).sort()).toEqual(["ma-a", "ma-d"]);
    rpc.ruf = null; await werDaLaden([MO], { rpc: rpc({ data: { zeilen: [zeile("ma-a", "nicht")] } }) }); expect(rpc.ruf).not.toBeNull(); expect(werDaPaket().zeilen.map((z) => z.ma_id)).not.toContain("ma-d");   // une sonnette tout de suite après : relu
    werDaSetzen({ zeilen: [], geprueft: [], von: MO, bis: "2026-12-14" }); rpc.ruf = null; expect(await werDaLaden([MO], { rpc: rpc({}) })).toBe(true); expect(rpc.ruf).toBeNull();   // l'hôte du bureau vient de lire : pas deux fois
  });
  it("pas lisible : le dernier état reste ; clé éteinte : aucune demande", async () => {
    werDaSetzen({ zeilen: [zeile("ma-a", "nicht")], geprueft: [] }); expect(await werDaLaden([MO], { rpc: rpc({ error: { message: "Netz" } }) })).toBe(false); expect(werDaPaket().zeilen).toHaveLength(1);
    karte(AUS); rpc.ruf = null; expect(await werDaLaden([MO], { rpc: rpc({}) })).toBe(false); expect(rpc.ruf).toBeNull();
  });
});
