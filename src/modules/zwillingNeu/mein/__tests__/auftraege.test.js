import { describe, it, expect, vi } from "vitest";
import { auftraegeGruppieren, unklareVon, fuerAlle, gestopptAus, getanAusServer, getanHeute, dokumentWorte, gruppenAusServer, LESE_GRENZE, mitStopp } from "../auftraege.js";
const f = () => {}, G = { rueck: { text: "Aufgabe anlegen", ausfuehren: f, rueckgaengig: f }, fest: { text: "Unterlage anfordern", ausfuehren: f } }, von = (id) => G[id] || null;
const A = (id, geste, status, mehr = {}) => ({ id, geste, status, ...mehr });

import ZUSTAENDIG from "../zustaendig.gen.json";
import { zustaendigBauen } from "../../../../../scripts/zwilling-neu-1223/zustaendig-bauen.mjs";
describe("Aufträge des Zwillings, nach Thema (Z1)", () => {
  it("331 ouverts, 200 lus : le nombre est un minimum, jamais un total", () => {
    const l = Array.from({ length: LESE_GRENZE, mitStopp }, (_, i) => A(`a${i}`, "rueck", "vorschlag"));
    expect(auftraegeGruppieren(l, von)).toMatchObject({ mindestens: true, gruppen: [{ anzahl: 200 }] });
    expect(auftraegeGruppieren(l.slice(1), von).mindestens).toBe(false);
  });
  it("nicht gelesen reste null, vide reste vide", () => {
    expect(auftraegeGruppieren({ fehler: true }, von)).toBeNull(); expect(getanHeute(null, "2026-12-23", von)).toBeNull();
    expect(auftraegeGruppieren([], von)).toEqual({ gruppen: [], mindestens: false });
  });
  it("le même sujet dans deux états fait deux groupes ; ce qui part seul vient d'abord", () => {
    const { gruppen } = auftraegeGruppieren([A("1", "rueck", "vorschlag"), A("2", "rueck", "wartet_ja"), A("3", "rueck", "einspruch_frist", { einspruch_bis: "2026-12-24T08:00:00Z" }), A("4", "rueck", "ausgefuehrt")], von);
    expect(gruppen.map((g) => g.status)).toEqual(["einspruch_frist", "wartet_ja", "vorschlag"]);
  });
  it("geste commun : exécuter seulement après Ja et si cela se défait ; une proposition se rejette, elle ne s'exécute jamais", () => {
    const s = Object.fromEntries(auftraegeGruppieren([A("1", "rueck", "wartet_ja"), A("2", "fest", "wartet_ja"), A("3", "rueck", "vorschlag"), A("4", "fremd", "wartet_ja")], von).gruppen.map((g) => [g.id, g.sammel]));
    expect(s).toEqual({ "wartet_ja:rueck": "ja", "wartet_ja:fest": null, "vorschlag:rueck": "nein", "wartet_ja:fremd": null });
  });
  it("un geste qui pose une question avant le Ja (LN libérer) n'a jamais de Ja commun ; le LN se nomme par lieu, numéro et période", () => {
    const g = () => ({ text: "Leistungsnachweis freigeben", ausfuehren: f, rueckgaengig: f, vorJa: f }); expect(auftraegeGruppieren([A("1", "ln", "wartet_ja"), A("2", "ln", "wartet_ja")], g).gruppen[0].sammel).toBeNull();
    expect(dokumentWorte({ id: "dok-1", lnNummer: "K-2026-0001", zeitraum: { von: "2026-12-14", bis: "2026-12-20" }, felder: { baustelle: { wert: "Musterstadt" } } })).toBe("Musterstadt · Nr. K-2026-0001 · 14.12.2026 bis 20.12.2026"); expect(dokumentWorte(undefined)).toBe("");
  });
  it("l'id du code trouve son métier, que le serveur ne reconnaît pas : le LN est au LN-Büro, pas « chez les autres » ; la table est celle du catalogue", () => {
    const teil = { gruppen: [{ geste: "fest", status: "wartet_ja", anzahl: 1, ids: ["1"], ablaeufe: [{ ablauf: "D4.phasec.lnBuero", anzahl: 1, profile: null }] }] }, m = (profil) => gruppenAusServer(teil, von, { profil, zustaendig: ZUSTAENDIG }).gruppen[0].meins;
    expect([m("lnb"), m("fuhrpark")]).toEqual([true, false]); expect(gruppenAusServer(teil, von, { profil: "lnb" }).gruppen[0].meins).toBe(false);
    const g = (profil) => getanAusServer({ anzahl: 1, zeilen: [A("a", "rueck", "ausgefuehrt", { ausgefuehrt_am: "2026-12-23T07:10:00Z", ablauf: "D4.phasec.lnBuero", fuer_dich: false })] }, "2026-12-23", von, { profil, zustaendig: ZUSTAENDIG }).zeilen.length; expect([g("lnb"), g("fuhrpark")]).toEqual([1, 0]);
    expect(`${JSON.stringify(ZUSTAENDIG)}\n`).toBe(zustaendigBauen()); expect(ZUSTAENDIG.mitarbeiter).toBeUndefined();
  });
  it("aujourd'hui = le jour de Berlin, pas celui d'UTC", () => {
    const l = [A("gestern", "rueck", "ausgefuehrt", { ausgefuehrt_am: "2026-12-22T22:30:00Z" }), A("nacht", "rueck", "ausgefuehrt", { ausgefuehrt_am: "2026-12-22T23:30:00Z" }), A("frueh", "fest", "ausgefuehrt", { ausgefuehrt_am: "2026-12-23T07:10:00Z" })];
    expect(getanHeute(l, "2026-12-23", von).map((x) => [x.id, x.um, x.rueck])).toEqual([["frueh", "08:10", false], ["nacht", "00:30", true]]);
  });
  it("le geste commun s'arrête au premier échec et le dit ; l'avancement est compté", async () => {
    const f = vi.fn(async (x) => ({ lief: x !== 2 })), w = []; expect(await fuerAlle([1, 2, 3], f, { weiter: (n) => w.push(n) })).toEqual({ fertig: 1, offen: 2, gestoppt: true }); expect(f).toHaveBeenCalledTimes(2); expect(w).toEqual([1, 1]);
    expect(await fuerAlle([1, 2, 3, 4, 5], async (x) => { if (x === 2) throw new Error("Netz"); return { lief: true }; }, { gleichzeitig: 4 })).toEqual({ fertig: 3, offen: 2, gestoppt: true });
    expect(await fuerAlle([1, 3], f)).toEqual({ fertig: 2, offen: 0, gestoppt: false });
  });
  it("un Ja donné pendant un Stopp n'est pas un échec : les autres continuent, et il est compté à part", async () => {
    const w = [], f = vi.fn(async (x) => (x === 2 ? { lief: false, grund: "stopp" } : { lief: true }));
    expect(await fuerAlle([1, 2, 3], f, { weiter: (n) => w.push(n) })).toEqual({ fertig: 2, gehalten: 1, offen: 0, gestoppt: false }); expect(w).toEqual([1, 2, 3]);
    expect(await fuerAlle([2, 1, 9, 4], async (x) => (x === 2 ? { lief: false, grund: "stopp" } : { lief: x !== 9 }))).toEqual({ fertig: 1, gehalten: 1, offen: 2, gestoppt: true });
    expect(await fuerAlle([2, 3], async () => ({ lief: false, grund: "stopp_ungelesen" }))).toEqual({ fertig: 0, offen: 2, gestoppt: true });   // pas su : on s'arrête
  });
  it("Stopp : seulement ce qui part seul, dans un Bereich arrêté, jamais la paie ; pas lu reste null", () => {
    const dom = (id) => ({ A: "leistung", B: "plan", L: "lohn" })[id] || null, g = (status, ...ab) => ({ geste: "fest", status, anzahl: ab.length, ids: [], ablaeufe: ab.map((x) => ({ ablauf: x, anzahl: 1, profile: null })) });
    const teil = { gruppen: [g("faellig", "A", "A"), g("faellig", "A", "B", "x"), g("einspruch_frist", "A"), g("wartet_ja", "A"), g("faellig", "L")] }, n = (st) => mitStopp(teil, st, dom).gruppen.map((x) => x.angehalten);
    expect(n(gestopptAus({ an: true, gestoppt: { leistung: {}, lohn: {} } }))).toEqual([2, 1, 1, undefined, 0]); expect(n(null)).toEqual([null, null, null, undefined, null]); expect(mitStopp(teil, undefined, dom)).toBe(teil); expect(mitStopp(null, new Set(), dom)).toBeNull();
    for (const r of [{ an: false }, { fehler: true, code: "55000" }, { fehler: true, code: "PGRST202" }, { an: true, gestoppt: {} }]) expect(gestopptAus(r)).toEqual(new Set());
    for (const r of [null, { fehler: true, code: "" }, { fehler: true, code: "42501" }, { an: true }]) expect(gestopptAus(r)).toBeNull();
    expect(gruppenAusServer(mitStopp(teil, new Set(["leistung"]), dom), von).gruppen.map((x) => x.angehalten)).toEqual([1, undefined, 1, 2, 0]);
  });
  it("lecture de Z5 : le vrai nombre, à moi ou à d'autres ; jamais lu reste null", () => {
    const teil = { offen: 331, gruppen: [{ geste: "rueck", status: "vorschlag", anzahl: 300, ids: ["1"], ablaeufe: [{ ablauf: "A", anzahl: 300, profile: ["fuhrpark"] }] }, { geste: "fest", status: "wartet_ja", anzahl: 31, ids: ["2"], ablaeufe: [{ ablauf: "B", anzahl: 31, profile: null }] }] };
    const g = gruppenAusServer(teil, von, { profil: "fuhrpark" }); expect(g.mindestens).toBe(false); expect(g.gruppen.map((x) => [x.anzahl, x.meins, x.auftraege])).toEqual([[31, false, null], [300, true, null]]);
    expect(gruppenAusServer(teil, von, { profil: "chefin", leitung: true }).gruppen.every((x) => x.meins)).toBe(true); expect(gruppenAusServer(null, von)).toBeNull();
    const z = (id, profile, status = "ausgefuehrt") => A(id, "rueck", status, { ausgefuehrt_am: "2026-12-23T07:10:00Z", profile });
    const r = getanAusServer({ anzahl: 60, rueckgaengig: 1, zeilen: [z("a", ["fuhrpark"]), z("b", null), z("c", ["fuhrpark"], "rueckgaengig")] }, "2026-12-23", von, { profil: "fuhrpark" });
    expect([r.zeilen.map((x) => x.id), r.andere.map((x) => x.id), r.mehr]).toEqual([["a"], ["b"], 58]); expect(getanAusServer(null, "2026-12-23", von)).toBeNull();
  });
  it("qui décide (zwilling:ja_nur_zustaendige_1223) : lu du serveur, jamais jugé ici ; champs absents = hier", () => {
    const E = "Das entscheidet: Fuhrpark, Einsatzleitung, Geschäftsführung.", ja = { darf_entscheiden: true, entscheidet: E }, nein = { darf_entscheiden: false, entscheidet: E }, ab = (...n) => n.map((x) => ({ ablauf: x, anzahl: 1, profile: ["qm"] }));
    const g = (muster, anzahl, ablaeufe) => gruppenAusServer({ gruppen: [{ geste: "rueck", status: "vorschlag", anzahl, ids: [], ablaeufe, muster }] }, von, { profil: "qm" }).gruppen[0];
    expect(g([{}, {}], 2, ab("a"))).toMatchObject({ meins: true }); expect("darf" in g([{}, {}], 2, ab("a"))).toBe(false); expect("darf" in g(undefined, 2, ab("a"))).toBe(false);
    expect(g([nein, nein, nein], 40, ab("a"))).toMatchObject({ darf: false, entscheidet: E, meins: false }); expect(g([ja, ja, ja], 40, ab("a"))).toMatchObject({ darf: true, meins: true });
    expect(g([nein, nein, nein], 40, ab("a", "b"))).toMatchObject({ darf: "teils", meins: true });   // les 37 autres ne sont pas vus : pas de jugement pour eux
    expect(g([ja, nein], 2, ab("a", "b")).darf).toBe("teils");
    expect(auftraegeGruppieren([A("1", "rueck", "vorschlag", nein), A("2", "rueck", "vorschlag", { ...nein, entscheidet: "Das entscheidet: Material." })], von).gruppen[0]).toMatchObject({ darf: false, meins: false, entscheidet: "Dein Profil entscheidet das nicht." });
    const u = unklareVon({ anzahl: 2, zeilen: [A("1", "rueck", "fehler", nein), A("2", "rueck", "fehler")] }, von).zeilen; expect(u.map((x) => x.entscheidet)).toEqual([E, undefined]);
  });
  it("Rückgängig (migration 662200) : refusé par le serveur, pas de bouton mais qui décide ; champ absent = hier", () => {
    const z = (mehr) => getanHeute([A("1", "rueck", "ausgefuehrt", { ausgefuehrt_am: "2026-12-23T09:00:00Z", ...mehr })], "2026-12-23", von)[0];
    expect(z({ darf_rueckgaengig: false, entscheidet: "Das entscheidet: Fuhrpark." })).toMatchObject({ rueck: false, entscheidet: "Das entscheidet: Fuhrpark." });
    expect(z({ darf_rueckgaengig: true }).rueck).toBe(true); expect(z({}).rueck).toBe(true); expect("entscheidet" in z({})).toBe(false);
  });
});
