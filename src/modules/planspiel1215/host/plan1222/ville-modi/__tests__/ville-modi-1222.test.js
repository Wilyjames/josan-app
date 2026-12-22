// PLANSPIEL 1222 · K12 ville-modi — le modèle, les sources, l'état gardé et la porte (données inventées ; UTC et Europe/Berlin).
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { HEUTE, JETZT, stand, zusagen, quellen } from "./_probe.js";
import { MODI, KNOTEN, FRAGEN, TUEREN, lageBild, diensteAus, imHorizont, restText, marken, orteLast, lastText, abhaengigkeiten, organisationBild, seitBesuch, abdruck, quellenStand } from "../modell.js";
import { MODI as V2_MODI } from "../../../../../v2/ansicht/zwilling/modell.js";
import { wochenWahl, zusagenDerWoche, standAus, zwillingLesen } from "../quellen.js";
import { merken, zurueckholen, modusSetzen, setzen, zustand } from "../zustand.js";
import { villeModiAn, VILLE_MODI_SCHALTER } from "../tor.js";
import * as LOT from "../../compte4/lots/ville-modi.js";
import { compte4Anlegen, LOTS } from "../../compte4/tor.js";

const lies = (p) => fs.readFileSync(p, "utf8"), D = "src/modules/planspiel1215/host/plan1222/ville-modi/";
const dienste = () => diensteAus(zusagen(), stand());

describe("10.3 · les modes", () => {
  it("le poste de direction, puis les quatre modes du concept sous leurs noms de l'app", () => {
    expect(MODI.map((m) => m.id)).toEqual(["lage", ...V2_MODI.map((m) => m.id)]);
    expect(MODI.slice(1).map((m) => m.titel)).toEqual(V2_MODI.map((m) => m.titel));
  });
  it("Karte : chaque condition mène au bâtiment qui la tient ; filtres par Baustelle, jour et Funktion", () => {
    const a = abhaengigkeiten(dienste().filter((d) => !d.vorbei), "Probeheim");
    expect(a.dienste).toHaveLength(2); expect(a.links.find((l) => l.knoten === "Funktionen")).toMatchObject({ ort: "prof.einsatzleiter", zustand: "offen", text: "1 von 2 offen" });
    expect(a.links.find((l) => l.knoten === "Material")).toMatchObject({ zustand: "pruefen", text: "2 von 2 nicht geprüft" }); expect(a.folge).toContain("24.12.2026");
    expect(abhaengigkeiten(dienste(), "Probeheim", { tag: "2027-01-05" }).dienste).toHaveLength(1); expect(abhaengigkeiten(dienste(), null, { funktion: "150 SA" }).dienste).toHaveLength(1);
  });
  it("Szenarien : la question d'abord, chacune mène à un lieu ou un écran existant", () => {
    for (const f of FRAGEN) { expect(f.frage.endsWith("?")).toBe(true); expect(Object.keys(f.weg)).toHaveLength(1); expect(f.orte.length).toBeGreaterThan(0); }
  });
  it("Organisation : qui attend quoi ; un profil sans service direct n'a pas un faux 0", () => {
    const o = organisationBild(dienste(), stand().profile, stand());
    expect(o[0]).toMatchObject({ profil: "einsatzleiter", offen: 2, vertretung: "Geschäftsführung" }); expect(o.find((x) => x.profil === "chefin")).toMatchObject({ traegt: false, offen: null, pruefen: null });
  });
  it("marques : l'état le plus grave par Baustelle ; pastilles : les services qui attendent le lieu", () => {
    const l = dienste().filter((d) => !d.vorbei);
    expect(marken(l)).toEqual({ "bau.1": { stufe: "fragil", anzahl: 1, text: "1 fragil von 1 Dienst" }, "bau.2": { stufe: "blockiert", anzahl: 1, text: "1 blockiert von 2 Diensten" } });
    expect(orteLast(l).g3.offen).toBe(1); expect(lastText({ offen: 1, pruefen: 3 })).toBe("1 Dienst wartet"); expect(lastText({ offen: 0, pruefen: 3 })).toBe("3 Dienste nicht geprüft");
  });
});

describe("10.2 · le poste de direction", () => {
  it("une phrase, une valeur, un périmètre ; les heures de l'horizon choisi", () => {
    const b = lageBild(stand());
    expect(b.kopf).toMatchObject({ gemessen: true, satz: "15 Std. noch zu klären", zahl: "15 von 30 Std. bestätigt · nächste 7 Tage" }); expect(b.zaehler).toEqual({ blockiert: 1, fragil: 1, bereit: 0, pruefen: 2 });
    expect(b.dienste.map((d) => d.stufe)).toEqual(["blockiert", "fragil"]); expect(b.woche).toBe("KW 52 · Mo 21.12. abgeschlossen"); expect(b.art).toBe("Geplant"); expect(lageBild(stand(), { horizont: "rueck" }).art).toBe("Festgestellt");
    expect(b.folge).toContain("Nachweise nicht gelesen");
  });
  it("la frise compte chaque horizon et dit jusqu'où l'app a lu", () => {
    const f = Object.fromEntries(lageBild(stand()).fries.map((x) => [x.key, x]));
    expect([f.rueck.anzahl, f.heute.anzahl, f.h24.anzahl, f.t7.anzahl, f.t30.anzahl]).toEqual([1, 1, 1, 2, 3]); expect(f.t7.hinweis).toBe(null); expect(f.t90.hinweis).toBe("nur bis So 10.01.2027 gelesen");
  });
  it("la décision : rôle en défaut, temps restant, qui, relais, verbes sans doublon", () => {
    const id = zusagen().find((e) => e.iso === "2026-12-24").id, g = lageBild(stand(), { auswahl: id }).gewaehlt;
    expect(g.rolle).toBe("Es fehlt: 200 HELFER"); expect(g.rest.text).toBe("noch 44 Std. bis zum Dienst"); expect(g.wer).toBe("Einsatzleitung"); expect(g.relais).toBe("Geschäftsführung");
    expect(g.gesten[0]).toMatchObject({ verb: "Funktion besetzen", ansicht: "plan", offen: true }); expect(new Set(g.gesten.map((x) => x.ansicht)).size).toBe(g.gesten.length);
    expect(lageBild(stand(), { auswahl: "weg" }).gewaehlt).toBe(null);
  });
  it("temps restant : avant, pendant, après, inconnu ; un service de nuit finit le lendemain", () => {
    expect(restText(JETZT + 30, JETZT + 500, JETZT).text).toBe("noch 30 Min. bis zum Dienst"); expect(restText(JETZT - 5, JETZT + 5, JETZT).text).toContain("läuft"); expect(restText(JETZT - 9, JETZT - 5, JETZT).text).toBe("Dienst ist vorbei"); expect(restText(null, null, JETZT).text).toContain("nicht gelesen");
    const n = dienste().find((d) => d.iso === HEUTE); expect(n.ende - n.beginn).toBe(480); expect(imHorizont(dienste(), "heute", JETZT)).toHaveLength(1);
  });
});

describe("10.7 · les états", () => {
  it("une période non lue reste non lue : ni la valeur d'une autre, ni 0", () => {
    const b = lageBild(stand({ zusagen: [], bezug: { jetzt: false, gelesen: false, text: "KW 10" } }));
    expect(b).toEqual({ gelesen: false, grund: "KW 10: Wochenplan nicht gelesen.", dienste: [] });
  });
  it("lue mais vide : « Kein Dienst im Plan », pas « 0 Std. »", () => { expect(lageBild(stand({ zusagen: [] })).kopf).toMatchObject({ gemessen: false, satz: "Kein Dienst im Plan" }); });
  it("état incomplet : les sources à rétablir sont nommées", () => {
    expect(quellenStand(quellen)).toMatchObject({ stand: "offen", text: "Nicht vollständig gelesen: Bilanz" }); expect(quellenStand(null).text).toContain("nicht gelesen");
    expect(quellenStand({ eintraege: [{ titel: "Wochenplan", zustand: "veraltet", kritisch: true }] }).stand).toBe("rot");
  });
  it("seit dem letzten Besuch : première visite, rien, changement, jamais un service passé", () => {
    const l = dienste(), a = abdruck(l); expect(seitBesuch(null, l)).toBe(null); expect(seitBesuch(a, l)).toEqual([]);
    const k = Object.keys(a)[0]; expect(seitBesuch({ ...a, [k]: "bereit" }, l)).toMatchObject([{ vorher: "bereit" }]); expect(Object.keys(a)).toHaveLength(3);
  });
});

describe("les sources de la ville", () => {
  const w = (monday) => ({ monday });
  it("semaines : la précédente, la courante, les suivantes sans trou ; hors « Jetzt » la seule semaine choisie", () => {
    const W = ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-11"].map((x) => w(x));
    expect(wochenWahl(W, HEUTE)).toEqual({ montage: ["2026-12-14", "2026-12-21", "2026-12-28"], von: "2026-12-14", bis: "2027-01-03" });
    expect(wochenWahl(W, HEUTE, { jetzt: false, montag: "2027-01-11" }).montage).toEqual(["2027-01-11"]); expect(wochenWahl(W, HEUTE, { jetzt: false, montag: "2027-02-01" }).montage).toEqual([]);
  });
  it("la semaine entière, pas seulement jusqu'à aujourd'hui ; rien de lu → vide et « nicht gelesen »", () => {
    let f = null; zusagenDerWoche({ weeks: [] }, HEUTE, "2026-12-21", { kette: () => ({ fenster: { montag: "x", bis: HEUTE }, kw: "KW 52" }), quellen: (d, h, o) => { f = o.kette(d, h).fenster; return { schichten: [] }; } });
    expect(f).toEqual({ montag: "2026-12-21", bis: null }); expect(standAus({ _q: null, _heute: HEUTE }, { jetzt: JETZT, PL: null }).bezug.gelesen).toBe(false);
  });
  it("les calculs de l'écran Zwilling : appelés tels quels ; hors bureau aucune lecture serveur", async () => {
    const tor = vi.fn(), R = { unternehmenEcht: () => ({ gelesen: false }), karteEcht: () => ({ gelesen: false }), fristenEcht: (a, o) => ({ gelesen: false, text: o.fehlerText(a) }) };
    const m = (buero) => async () => [R, { appStand: () => null }, { aktuellerLeser: () => null }, { bueroPorten: (f) => ({ lesen: () => f("zwilling_buero_offen_lesen", {}) }), bueroFehlerText: () => "Nur für das Büro." }, { tor }, { bueroKonto: () => buero }];
    expect((await zwillingLesen({ heute: HEUTE, jetzt: JETZT }, { module: m(false) })).fristen.text).toBe("Nur für das Büro."); expect(tor).not.toHaveBeenCalled();
    await zwillingLesen({ heute: HEUTE, jetzt: JETZT }, { module: m(true) }); expect(tor.mock.calls).toEqual([["zwilling_buero_offen_lesen", {}]]);
  });
});

describe("10.1 · les portes et le retour", () => {
  const ablage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
  it("le retour rend le mode, les filtres et la position, une seule fois et par profil", () => {
    const a = ablage(); modusSetzen("karte"); setzen({ bau: "Probeheim", tag: "2026-12-24", oben: 120 }); merken("chefin", a); modusSetzen(null);
    expect(zurueckholen("master", a)).toBe(null); expect(zurueckholen("chefin", a)).toMatchObject({ modus: "karte", bau: "Probeheim", tag: "2026-12-24", oben: 120 }); expect(zurueckholen("chefin", a)).toBe(null);
    setzen({ auswahl: "x" }); modusSetzen("lage"); expect(zustand()).toMatchObject({ modus: "lage", auswahl: null, oben: 0 });
  });
  it("chaque porte et chaque geste vise une vue connue de la coque", () => {
    const app = lies("src/legacy/App.jsx"); for (const v of [...TUEREN.map((t) => t.ansicht), ...Object.values(KNOTEN).map((k) => k.ansicht)]) expect(app, v).toMatch(new RegExp(`["']${v}["']`));
  });
});

describe("la clé et la source", () => {
  it("AUS : app rendu tel quel, rien n'est chargé ; AN : monté", async () => {
    const app = {}, laden = vi.fn(async () => ({ montieren: vi.fn() })); expect(LOTS).toContain(LOT); expect(LOT.an()).toBe(false);
    expect(compte4Anlegen(app, { lots: [{ ...LOT, laden }] })).toBe(app); expect(laden).not.toHaveBeenCalled(); expect(Object.keys(app)).toEqual([]);
    expect(compte4Anlegen(app, { lots: [{ an: () => true, laden }] })).toBe(app); expect(laden).toHaveBeenCalledTimes(1);
    expect(villeModiAn((k) => k === VILLE_MODI_SCHALTER)).toBe(true); expect(villeModiAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("aucun <select>, aucun px sauf 1px, aucune écriture ; fiche Empfehlung: an", () => {
    for (const f of fs.readdirSync(D).filter((x) => /\.jsx?$/.test(x))) { const s = lies(D + f); expect(s, f).not.toMatch(/<select/i); expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\dpx/); expect(s, f).not.toMatch(/supabase|fetch\(|_schreiben|_setzen|_anlegen/); }
    expect(lies("docs/schalter/planspiel-ville-modi-1222.md")).toMatch(/Empfehlung: an/);
  });
});
