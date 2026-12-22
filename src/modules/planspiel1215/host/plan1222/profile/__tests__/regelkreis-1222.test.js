// PLANSPIEL · PLAN 1222 · profile/regelkreis.js — la boucle dessinée : une par profil, une seule étape arrêtée, rien d'inventé.
import { describe, it, expect, vi } from "vitest";
import { ENTSCHEIDUNG_REGELN, regelVon } from "../../../../../../lib/entscheidungen.js";
import { PROFIL_REGELKREISE } from "../../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { HEBEL } from "../../../../../zwillingRegler/leitstand/ziele.js";
import { probeStand } from "../../stunde/_probe.js";
import { PROFILE } from "../daten.js";
import { profileModell } from "../modell.js";
import { STOERUNGEN, BRAUCHT, massnahmenVon, objektVon, gesteVon } from "../regelkreis.js";
import { empfangen } from "../stadt.jsx";
import { planZielSetzen, planZielDa, planZielNehmen, planLinkAn, FRIST_MS } from "../planZiel.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { neuMalen } from "../../../neuMalen.js";
import { zelleAus } from "../quellen1222.js";
import { ruhig } from "./_schirm.js";
import { schirmeHolen, geteiltAus } from "../schirme.js";
import { stadtMit } from "../stadtChip.js";

const modell = (profil, { stand = probeStand(), aktionen, faelle, ziele, schirme = ruhig() } = {}) => profileModell({ stand, profil, heute: "2026-12-22", quellen: { schirme, regelkreise: PROFIL_REGELKREISE, hebel: HEBEL,
  ziele: ziele ? { [profil]: { ziele } } : {}, arbeit: aktionen ? { [profil]: { gelesen: true, aktionen, stumm: [] } } : {}, faelle: faelle ? { [profil]: faelle } : {} } });
const mein = (profil, o) => modell(profil, o).mein;
const fall = (regel, mehr = {}) => ({ id: `x.${regel}`, regel, anzahl: 1, sid: null, nichtGemessen: false, ...mehr });
const ZELLE = ({ sid }) => (sid === "s1" ? { id: "s1", weekTag: "KW52", block: 0, tag: 1, pi: 2, name: "Person A" } : null);

describe("ein Regelkreis je Profil", () => {
  it("15 eigene Kreise: eigene Störungen, eigene Bedingungen, jede Regel gibt es in der App", () => {
    expect(Object.keys(STOERUNGEN).sort()).toEqual([...PROFILE].sort()); expect(Object.keys(BRAUCHT).sort()).toEqual([...PROFILE].sort());
    for (const p of PROFILE) { expect(STOERUNGEN[p].length).toBeGreaterThan(1); for (const s of STOERUNGEN[p]) for (const g of s.regeln) expect(["ausfall", "panne"].includes(g) || regelVon(g), `${p}: ${g}`).toBeTruthy(); }
    expect(new Set(PROFILE.map((p) => STOERUNGEN[p].map((s) => s.text).join())).size).toBe(15);
    for (const p of PROFILE) { const r = mein(p).regelkreis; expect(r.schritte.map((s) => s.name)).toEqual(["Soll", "Abweichung", "Maßnahme", "Ist"]); expect(r.schritte.filter((s) => s.zustand).length).toBeLessThan(2); expect(JSON.stringify(r)).not.toMatch(/undefined|NaN|\[object/); }
  });
  it("die Farbe steht nur dort, wo es hängt: Ist, Maßnahme, Abweichung oder nirgends", () => {
    expect(mein("master").regelkreis).toMatchObject({ haengt: "ist", zustand: "ungelesen" }); expect(mein("master").regelkreis.satz).toContain("Es fehlt: Konten der App");
    expect(mein("einsatzleiter", { aktionen: [{ regel: "schicht_problem", stunden: 8 }], faelle: [fall("schicht_problem")] }).regelkreis).toMatchObject({ haengt: "massnahme", zustand: "blockiert" });   // tient le goulot
    expect(mein("lnb", { aktionen: [], faelle: [] }).regelkreis.satz).toContain("kein Fall in deiner Liste"); expect(mein("lnb").regelkreis.haengt).toBe("abweichung");
    const gut = PROFIL_REGELKREISE.fahrgemeinschaft.ziele.map((z) => ({ id: z.id, text: z.text, stand: "erreicht" })); expect(mein("fahrgemeinschaft", { aktionen: [], faelle: [], ziele: gut }).regelkreis).toMatchObject({ haengt: null, satz: "Der Regelkreis ist geschlossen: das Ist trifft das Soll." });
    expect(mein("fahrgemeinschaft", { aktionen: [], faelle: [] }).regelkreis.satz).toContain("Nicht jedes Ziel ist gemessen");
  });
  it("Störungen: gezählt nur aus der eigenen Liste; nicht gelesen ist nie „kein Fall“", () => {
    expect(mein("fuhrpark").regelkreis.stoerungen.some((s) => s.anzahl === 0)).toBe(false);
    const r = mein("fuhrpark", { faelle: [fall("fahrzeug_tuev_laeuft_ab", { anzahl: 2 }), fall("fuehrerschein_laeuft_ab", { nichtGemessen: true })] }).regelkreis;
    expect(r.stoerung).toMatchObject({ text: "Ein TÜV läuft ab", neben: "2 Fälle jetzt" }); expect(r.stoerungen.find((s) => s.text === "Ein Führerschein läuft ab").stand).toBe("nicht_gelesen"); expect(r.stoerungen.find((s) => s.text.startsWith("Schaden")).stand).toBe("ohne_messung");
  });
  it("die Geschäftsführung sieht, welche Kreise abweichen, die schwersten zuerst", () => {
    const b = mein("chefin").regelkreis.braucht, da = b.filter((x) => x.zustand !== "ungelesen"); expect(da.length).toBeLessThan(6); expect(da[0].id).toMatch(/^prof\./); expect(b.some((x) => x.profil === "chefin")).toBe(false);
    expect(mein("einsatzleiter").regelkreis.braucht.map((x) => x.id)).toEqual(BRAUCHT.einsatzleiter);
  });
});

describe("höchstens drei Maßnahmen", () => {
  const stand = probeStand(), M = (aktionen, faelle, mehr = {}) => massnahmenVon({ profil: "lnb", aktionen, faelle, stand, definition: PROFIL_REGELKREISE.lnb, hebel: HEBEL.lnb, zelle: ZELLE, ...mehr });
  it("zwei Fälle derselben Regel sind eine Maßnahme; mehr Fälle als gelesene Stunden: „mindestens“", () => {
    expect(M(null)).toBeNull(); const f2 = [fall("ln_fehlt", { id: "a", sid: "s1" }), fall("ln_fehlt", { id: "b", sid: "s2" })];
    const [m, ...rest] = M([{ regel: "ln_fehlt", stunden: 8 }, { regel: "ln_fehlt", stunden: 8 }], f2); expect(rest).toEqual([]); expect(m).toMatchObject({ text: "LN anfordern", direkt: true, anzahlText: "2 Fälle", stundenText: "betrifft 16 Std." });
    expect(M([{ regel: "ln_fehlt", stunden: 8 }], f2)[0].stundenText).toBe("betrifft mindestens 8 Std.");
  });
  it("ohne Stunden steht der Grund da; die Stunden des Engpasses gelten, wenn die Regel ihn trifft", () => {
    expect(M([{ regel: "ln_unterschrift_fehlt", stunden: null }], [fall("ln_unterschrift_fehlt")])[0]).toMatchObject({ stundenText: null, grund: "Der Fall nennt keine Schicht, darum keine Stunden.", text: "Unterschrift holen", direkt: false });
    expect(M([{ regel: "material_nicht_bereit", stunden: null }], [fall("material_nicht_bereit")], { profil: "material" })[0].stundenText).toBe("betrifft 8 Std.");
  });
  it("nur, was dieses Profil entscheidet; die Stunden der genannten Schichten stehen im Stand, jede einmal", () => {
    const l = M([{ regel: "rechnung_fehlt", stunden: 60 }, { regel: "rechnung_fehlt", stunden: 60 }, { regel: "rechnung_fehlt", stunden: 60 }], [fall("rechnung_fehlt"), fall("ln_fehlt", { id: "a", sid: "s03" }), fall("ln_fehlt", { id: "b", sid: "s03" }), fall("ln_abgelehnt")]);
    expect(l.map((x) => x.regel)).toEqual(["ln_fehlt", "ln_abgelehnt"]);   // die Rechnung stellt ein anderer expect(l[0].stundenText).toBe("betrifft 7,8 Std.");
    const [e] = M([], [fall("ln_fehlt", { anzahl: 2, objekte: [{ sid: "s1", baustelle: "Probe 1" }, { sid: "s03", baustelle: "Probe 2" }] })]); expect(e).toMatchObject({ anzahlText: "2 Fälle", stundenText: "betrifft mindestens 7,8 Std.", direkt: true }); expect(e.faelle.map((x) => x.text)).toEqual(["Probe 1", "Probe 2"]);
    const [u] = massnahmenVon({ profil: "einsatzleiter", aktionen: [], faelle: [fall("schicht_unbestaetigt", { anzahl: 3 })], stand, definition: PROFIL_REGELKREISE.einsatzleiter, zelle: ({ sid }) => (sid ? { id: sid, weekTag: "KW52", block: 0, tag: 0, pi: 0, name: "Person A" } : null) });
    expect(u).toMatchObject({ text: "Schicht bestätigen", direkt: true, anzahlText: `${u.faelle.length} ${u.faelle.length === 1 ? "Fall" : "Fälle"}` }); expect(u.faelle.length).toBeGreaterThan(0); expect(u.faelle.every((x) => /^Musterbaustelle/.test(x.text))).toBe(true);   // le serveur compte, l'état commun nomme
    expect(M([{ regel: "gibt_es_nicht", stunden: 8 }], [])).toEqual([]);
  });
  it("„Übernehmen“ nur, wo die Hand das Vorgeschlagene wirklich kann", () => {
    const o = (regel, x = {}, t = {}) => objektVon(fall(regel, x), { zelle: ZELLE, person: (n) => (n === "Person A" ? { id: "m1", name: n } : null), ...t });
    expect(o("schicht_problem", { sid: "s1" })).toMatchObject({ geste: "Ersatz einsetzen", objekt: { typ: "schicht", weekTag: "KW52", block: 0, tag: 1, pi: 2, person: "Person A" } });
    expect(o("unterkunft_fehlt", { sid: "s1" })).toMatchObject({ geste: "Unterkunft geben", objekt: { typ: "person", id: "m1" } }); expect(o("ln_fehlt", { sid: "s1" }).objekt.typ).toBe("baustelle");
    expect(o("schicht_problem", { sid: "weg" })).toMatchObject({ geste: null, objekt: { typ: "signal" } }); expect(o("unterkunft_fehlt", { person: "Person B" }).geste).toBeNull(); expect(o("fahrzeug_tuev_laeuft_ab", { sid: "s1" }).geste).toBeNull();
  });
  it("jede Regel eines Profils hat einen Vorschlag in Worten", () => {
    for (const p of PROFILE) for (const regel of new Set([...PROFIL_REGELKREISE[p].ziele.flatMap((z) => z.regeln), ...STOERUNGEN[p].flatMap((s) => s.regeln)])) if (ENTSCHEIDUNG_REGELN.some((x) => x.regel === regel)) expect(gesteVon(p, regel, { definition: PROFIL_REGELKREISE[p], hebel: HEBEL[p] }).text, `${p}: ${regel}`).not.toBe("Fall klären");
  });
});

describe("die Schicht eines Falls im Plan", () => {
  const p = (name, ...tage) => ({ perDay: Object.fromEntries(tage.map((t) => [t, { gemeldet: name }])) });
  const W = [{ tag: "KW52", monday: "2026-12-21", blocks: [{ titles: ["Probe 1", "Probe 1"], days: { 0: { uhrzeit: "06:00-14:00" }, 1: { uhrzeit: "06:00-14:00" } }, pers: [p("Person A", 0, 1), p("Person B", 1)] }] }];
  it("nur, wenn der Fall genau eine meint", () => {
    const z = zelleAus(W);
    expect(z({ person: "person a", tag: "2026-12-22" })).toMatchObject({ name: "Person A" }); expect(z({ baustelle: "Probe 1", tag: "2026-12-22" })).toBeNull(); expect(z({ person: "Person A" })).toBeNull(); expect(z({ sid: "x" })).toBeNull();
  });
});

describe("nie zu grün", () => {
  it("0 Fälle in der Liste eines anderen heißen „nicht ganz gemessen“, nicht „im Ziel“", () => {
    expect(mein("fahrgemeinschaft").kreis).toMatchObject({ zustand: "teils", zustandText: "nicht ganz gemessen" }); expect(mein("einsatzleiter").regelkreis.braucht.find((x) => x.id === "bed.fahrt")).toMatchObject({ zustand: "neutral", text: "kein Fall gesehen" });
    const gut = PROFIL_REGELKREISE.fahrgemeinschaft.ziele.map((z) => ({ id: z.id, text: z.text, stand: "erreicht" })); expect(mein("fahrgemeinschaft", { ziele: gut }).kreis.zustand).toBe("gruen");
  });
});

describe("von einem Fenster der App zu seinem Ort in der Stadt", () => {
  it("einmal, nur kurz, nur mit dem Schalter und einem Profil des Büros", () => {
    schalterLeserSetzen(() => ({})); planZielSetzen("mod.ln"); expect(planZielDa()).toBe(false); expect(planLinkAn("lnb")).toBe(false);
    schalterLeserSetzen(() => ({ "planspiel:plan_konzept_1222": "an", "concept:planspiel_1215": "an" })); expect(planLinkAn("lnb")).toBe(true); expect(planLinkAn("mitarbeiter")).toBe(false);
    planZielSetzen("mod.ln", 1000); expect(planZielDa(1000 + FRIST_MS + 1)).toBe(false); planZielSetzen("mod.ln", 1000); expect(planZielNehmen(1001)).toBe("mod.ln"); expect(planZielNehmen(1002)).toBeNull();
    const S = { stand: () => ({ frage: "wenn", karte: null, zeile: null, ich: "lnb" }), frage: vi.fn(), oeffne: vi.fn() }; planZielSetzen("mod.ln"); expect(empfangen({ _profil: "lnb" }, {}, S)).toBe(true); expect(S.oeffne).toHaveBeenCalledWith("mod.ln"); expect(S.frage).not.toHaveBeenCalled();
    schalterLeserSetzen(null);
  });
});

describe("eine Lesung lässt die offene Fiche stehen", () => {
  it("mit dem Schalter bleibt die Fiche; ohne ihn wie gestern", () => {
    const frage = vi.fn(), S = (karte) => ({ stand: () => ({ frage: "platz", karte, zeile: null }), frage }); vi.stubGlobal("window", { PL_APP: { plan1222: true }, PL_SEITE: S("mod.ln") });
    neuMalen(); expect(frage).not.toHaveBeenCalled(); window.PL_SEITE = S(null); neuMalen(); expect(frage).toHaveBeenCalledTimes(1); window.PL_APP = {}; window.PL_SEITE = S("mod.ln"); neuMalen(); expect(frage).toHaveBeenCalledTimes(2); vi.unstubAllGlobals();
  });
});

describe("der Empfang", () => {
  const S = (st) => ({ stand: () => ({ frage: null, karte: null, zeile: null, ich: "lnb", ...st }), frage: vi.fn() });
  it("lässt die Stadt frei: das eigene Gebäude leuchtet einmal, kein Fenster geht auf, nie über eine Wahl", () => {
    const a = {}, s = S(), K = { waehlen: vi.fn(), ganz: vi.fn() }; expect(empfangen({ _profil: "lnb" }, a, s, K)).toBe(true); expect(K.waehlen).toHaveBeenCalledWith("prof.lnb"); expect(s.frage).not.toHaveBeenCalled(); expect(empfangen({ _profil: "lnb" }, a, s, K)).toBe(false);
    for (const [app, st] of [[{ _profil: "lnb" }, { karte: "g3" }], [{ _profil: "lnb" }, { frage: "wenn" }], [{ _profil: "lnb", blick: "einstellen" }, {}], [{ _profil: "mitarbeiter" }, {}]]) { const x = S(st); expect(empfangen(app, {}, x)).toBe(false); expect(x.frage).not.toHaveBeenCalled(); }
  });
});

describe("nie grün, wenn ein Gegenstand des eigenen Bereichs etwas aufhält", () => {
  const wagen = (tuevBis, mehr = {}) => ({ id: "fahrzeug:f1", art: "fahrzeug", titel: "XX-UE 101", zustand: "einsatzbereit", werte: { tuevBis, tuev: "abgelaufen" }, ...mehr });
  const erreicht = (p) => PROFIL_REGELKREISE[p].ziele.map((z) => ({ id: z.id, text: z.text, stand: z.regeln.length ? "erreicht" : "nicht_messbar" }));
  const ohne = () => { const s = probeStand(); for (const b of s.bedingungen) if (b.messung.ist != null) { b.faelle = 0; Object.assign(b.messung, { ist: 0, abstandStunden: b.messung.einheit === "h" ? 0 : null, abstand: 0 }); } for (const p of s.profile) if (p.bedingung) { p.messung = s.bedingungen.find((b) => b.key === p.bedingung).messung; p.faelle = 0; } s.summe.organisation.je = []; return s; };
  it("der abgelaufene TÜV steht beim Fuhrpark, auch wenn seine Liste leer ist: Kreis, Ziel, Störung, Maßnahme", () => {
    const schirme = ruhig({ fuhrpark: { objekte: [wagen("2026-12-16")], nichtGelesen: [] } }), m = mein("fuhrpark", { stand: ohne(), aktionen: [{ regel: "rechnung_fehlt", stunden: null }], faelle: [fall("rechnung_fehlt")], ziele: erreicht("fuhrpark"), schirme });
    expect(m.kreis).toMatchObject({ zustand: "orange", soll: { text: "0 Fälle" }, ist: { text: "1 Fall", quelle: "Fuhrpark", zeit: "2026-12-22T05:00:00Z" } }); expect(m.kreis.ziele.find((z) => z.id === "tuev")).toMatchObject({ stand: "abweichung", standText: "1 Fall" });
    expect(m.regelkreis.schritte[1]).toMatchObject({ wert: "1 Fall zu viel", neben: "TÜV abgelaufen: XX-UE 101" }); expect(m.regelkreis.stoerung.text).toBe("Ein TÜV läuft ab"); expect(m.erledigt.wahr).toBe(false);
    expect(m.massnahmen.map((x) => [x.text, x.fall, x.wo])).toEqual([["TÜV-Termin vereinbaren", "TÜV abgelaufen", "XX-UE 101, 16.12.2026"]]); expect(m.fremd).toBe(1);   // „Rechnung stellen“ ist nicht seine Arbeit
  });
  it("Fenster nicht gelesen: „nicht gelesen“ mit dem Grund, nie „im Ziel“, nie „erreicht“; teilweise gelesen sagt, was fehlt", () => {
    for (const schirme of [null, ruhig({ fuhrpark: null })]) { const m = mein("fuhrpark", { stand: ohne(), aktionen: [], faelle: [], ziele: erreicht("fuhrpark"), schirme }); expect(m.kreis.zustand).toBe("nicht_gelesen"); expect(m.kreis.ist.text).toBe("nicht gelesen"); expect(m.regelkreis.satz).toContain("Es fehlt: "); expect(m.kreis.ziele.find((z) => z.id === "tuev").standText).toBe("noch nicht geprüft"); }
    const teil = mein("unterkunft", { stand: ohne(), aktionen: [], faelle: [], ziele: erreicht("unterkunft") }); expect(teil.kreis).toMatchObject({ zustand: "teils", luecke: "fehlende Betten" }); expect(teil.regelkreis.schritte[3].wert).toBe("kein Fall gesehen"); expect(teil.regelkreis.satz).toContain("nicht alles ist gelesen: fehlende Betten");
  });
  it("alle 15: ein Kreis, dessen Glied, Bedingung, Fenster oder Stunden abweichen, ist nie „im Ziel“; dann ist es auch die Leitung nicht", () => {
    const voll = Object.fromEntries(PROFILE.map((p) => [p, { ziele: erreicht(p) }])), basis = (stand, schirme) => profileModell({ stand, profil: "chefin", heute: "2026-12-22", quellen: { regelkreise: PROFIL_REGELKREISE, hebel: HEBEL, ziele: voll, schirme } }).kreise.kreise;
    const DING = { fuhrpark: ["fuhrpark", wagen("2026-12-01")], verwaltung: ["verwaltung", { id: "d", art: "dokument", titel: "Nachweis", zustand: "abgelaufen", werte: { ablaufAm: "2026-12-01" } }], qm: ["qm", { id: "e", art: "einweisung", titel: "E", zustand: "fehlt", werte: {} }],
      fahrgemeinschaft: ["fahrgemeinschaft", { id: "p", art: "problem", titel: "P", zustand: "offen", werte: {} }], material: ["material", { id: "m", art: "artikel", titel: "Bake", zustand: "niedrig", werte: { bestand: 1, mindest: 5, einheit: "Stück" } }], kraftstoff: ["kraftstoff", { id: "k", art: "anfrage", titel: "A", zustand: "offen", werte: {} }], einsatzleiter: ["wochenplan", { id: "s", art: "schicht", titel: "S", zustand: "luecke", werte: { tag: "2026-12-22" } }] };
    for (const [p, [d, o]] of Object.entries(DING)) { const l = basis(ohne(), ruhig({ [d]: { objekte: [o], nichtGelesen: [] } })), z = (x) => l.find((k) => k.profil === x); expect(["orange", "rot"], p).toContain(z(p).zustand); expect(["orange", "rot"], `chefin/${p}`).toContain(z("chefin").zustand); }
    for (const p of PROFILE) { const s = ohne(), e = s.profile.find((x) => x.key === p); s.summe.organisation.je = [{ profil: p, stunden: 8 }]; e.messung = { ...e.messung, ist: 1, soll: 1, abstandStunden: 0, abstand: 0, nichtGelesen: undefined }; expect(["orange", "rot"], p).toContain(basis(s, ruhig()).find((k) => k.profil === p).zustand); }
  });
  it("eine Rechnung fehlt nur für getane Arbeit; lange Zeiten stehen in Tagen", () => {
    const M = (tage) => massnahmenVon({ profil: "statistiker", heute: "2026-12-22", aktionen: [], faelle: tage.map((tag, i) => fall("rechnung_fehlt", { id: String(i), baustelle: `Probe ${i}`, tag })), stand: probeStand() });
    expect(M(["2026-12-23", "2026-12-24"])).toEqual([]); expect(M(["2026-12-15", "2026-12-24"])[0]).toMatchObject({ anzahlText: "1 Fall", wo: "Probe 0, 15.12.2026" });
    const s = probeStand(); s.profile.find((x) => x.key === "lnb").totzeit = { medianStunden: 1015.8 }; expect(mein("lnb", { stand: s }).regelkreis.totzeit).toContain("42 Tage");
  });
  it("auf der Stadt: Soll, Ist und was hält am eigenen Gebäude; die Brücke ist nicht „frei“, wenn ein Fall da ist oder nichts gelesen ist", () => {
    const basis = { chips: { "bed.fahrzeug": { name: "Fahrzeug", zeilen: [["frei", "z-ok"]], art: "", farbe: "#0f0" }, "bed.fahrt": { name: "Fahrt", zeilen: [["frei", "z-ok"]], art: "" } }, bed: { "bed.fahrzeug": { offen: 0 }, "bed.fahrt": { offen: 0 } }, fiche: {} };
    const M = modell("fuhrpark", { stand: ohne(), aktionen: [], faelle: [], ziele: erreicht("fuhrpark"), schirme: ruhig({ fuhrpark: { objekte: [wagen("2026-12-16")], nichtGelesen: [] }, fahrgemeinschaft: null }) }), w = stadtMit(basis, M);
    expect(w.chips["prof.fuhrpark"]).toMatchObject({ mein: true, art: "rot", zeilen: [["Soll 0 · Ist 1 Fall offen", "z-wert"], ["TÜV abgelaufen", "z-gelb"]] });
    expect(w.bed["bed.fahrzeug"]).toEqual({ offen: 1 }); expect(w.chips["bed.fahrzeug"].kurz).toBe("Fahrzeug · 1 Fall"); expect(w.bed["bed.fahrt"]).toBeNull(); expect(w.chips["bed.fahrt"].zeilen[0][0]).toBe("nicht gelesen"); expect(basis.bed["bed.fahrt"]).toEqual({ offen: 0 });
  });
  it("die Fenster werden einmal je Lesung gelesen, das eigene zuerst; eine Verweigerung bleibt eine Verweigerung", async () => {
    const gelesen = [], app = { _innenQ: {}, innen: { lesen: async ({ domaene }) => { gelesen.push(domaene); if (domaene === "material") throw new Error("nein"); return { modell: { objekte: [] } }; } } }, fertig = vi.fn();
    expect(await schirmeHolen(app, { zuerst: ["fuhrpark"], fertig })).toBe(true); expect(gelesen[0]).toBe("fuhrpark"); expect(new Set(gelesen).size).toBe(gelesen.length); expect(app._p22Schirme.je.material).toBeNull(); expect(fertig).toHaveBeenCalledTimes(2);
    expect(await schirmeHolen(app, { fertig })).toBe(false); app._innenQ = {}; expect(await schirmeHolen(app, { fertig })).toBe(true); expect(await schirmeHolen({}, {})).toBe(false);
  });
  it("zu wenige Betten (Was hängt woran?) steht bei der Unterkunft, mit Stunden und etwas zu tun; vorbei oder ohne Konflikt: nichts; nie ein Personenname", () => {
    const graph = (tag, mehr = []) => ({ welt: { gelesen: { plan: true, unterkuenfte: true }, unterkuenfte: [{ id: "u1", plaetze: 2 }] }, dinge: new Map([["schicht:s", { roh: { datum: tag } }]]), geteilt: [{ ding: "unterkunft:u1", art: "unterkunft", konflikt: true, name: "Pension Probe", text: "Pension Probe: Di 22.12.2026 3 Personen für 2 Plätze.", schichten: ["schicht:s"], std: 90 }, ...mehr] });
    const m = mein("unterkunft", { stand: ohne(), aktionen: [], faelle: [], ziele: erreicht("unterkunft"), schirme: { ...ruhig(), geteilt: geteiltAus(graph("2026-12-22"), "2026-12-22") } });
    expect(m.kreis).toMatchObject({ zustand: "orange", ist: { text: "1 Fall" } }); expect(m.regelkreis.schritte[1].neben).toBe("Zu wenige Betten: Pension Probe"); expect(m.massnahmen[0]).toMatchObject({ text: "Betten neu verteilen", stundenText: "betrifft 90 Std.", ziel: "unterkunft" }); expect(m.massnahmen[0].wo).toContain("3 Personen für 2 Plätze");
    const alt = mein("unterkunft", { stand: ohne(), aktionen: [], faelle: [], ziele: erreicht("unterkunft"), schirme: { ...ruhig(), geteilt: geteiltAus(graph("2026-12-21"), "2026-12-22") } }); expect(alt.kreis.zustand).toBe("teils"); expect(alt.kreis.luecke).toBeNull();
    expect(JSON.stringify(geteiltAus(graph("2026-12-22", [{ ding: "person:p", art: "person", konflikt: true, name: "Person A", text: "Person A …", schichten: ["schicht:s"], std: 8 }]), "2026-12-22"))).not.toContain("Person A");
  });
  it("ein verfehltes Ziel ohne Fall in der Liste hat trotzdem eine Maßnahme; mehrere Regeln sagen, welche wie oft zählt", () => {
    const m = mein("fahrgemeinschaft", { aktionen: [], faelle: [], ziele: [{ id: "fahrt_person", text: "Jede geplante Person mit bestätigter Fahrt", stand: "abweichung", spaet: 13 }] }); expect(m.massnahmen[0]).toMatchObject({ fall: "Ziel verfehlt: Jede geplante Person mit bestätigter Fahrt", anzahlText: "13 Fälle", ziel: "fahrgemeinschaft" }); expect(m.regelkreis.satz).not.toContain("kein Fall in deiner Liste");
    const e = mein("einsatzleiter", { aktionen: [], faelle: [fall("ausfall", { anzahl: 5 }), fall("abwesenheit_offen")] }).regelkreis.stoerungen.find((x) => x.anzahl === 6); expect(mein("einsatzleiter", { aktionen: [], faelle: [fall("ausfall", { anzahl: 5 })], ziele: erreicht("einsatzleiter") }).kreis.ziele.map((z) => z.standText).slice(0, 2)).toEqual(["5 Fälle", "3 Schichten nicht bestätigt"]);
    expect(e.teile).toMatch(/: 5 · .+: 1|: 1 · .+: 5/);
  });
});
