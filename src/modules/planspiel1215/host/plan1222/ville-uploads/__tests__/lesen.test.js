// K4 1222 — les lectures : du magasin de l'app aux pièces, droits, pannes, doubles. Données inventées.
import { beforeEach, describe, expect, it } from "vitest";
import { belegeFuerEinsatz, belegeHausLesen, belegeVergessen, istVerboten, QUELLEN } from "../lesen.js";
import { LESER, OHNE_LISTE } from "../stuecke.js";
import { BELEG_WEGE } from "../../belege/wege.js";
import { ANSICHT_IDS } from "./_ansichten.js";

const WELT = {
  fuelreq: { anfragen: [{ id: "a1", status: "angenommen", schichtInfo: { baustelle: "Musterstadt Nord" } }, { id: "a2", status: "eingereicht", nachtraeglich: { dateiIds: ["n1"] }, createdAt: "2026-12-22T08:00:00Z" }, { id: "a3", status: "abgelehnt", zurueckgezogen: { am: "x" }, nachtraeglich: { dateiIds: ["n2"] } }, { id: "a4", status: "abgelehnt", dateiId: "f9" }],
    transaktionen: [{ id: "t1", anfrageId: "a1" }],
    belege: [{ id: "b1", transaktionId: "t1", status: "eingereicht", dateien: ["f1", "f2"], createdAt: "2026-12-19T10:00:00Z" }, { id: "b2", status: "geprueft", dateiId: "f3", stellvertretend: { am: "x" } }, { id: "b3", status: "fehlt", dateien: [], transaktionId: "t1" }, { id: "b4", direkt: true, status: "eingereicht", dateiId: "f4" }, { id: "b5", direkt: true, status: "eingereicht", dateiId: "f5" }, { id: "b6", status: "eingereicht", dateien: ["n1"] }, { id: "b7", status: "geprueft", dateiId: "f7", geloescht: true }] },
  tankbelegzuordnung: { b4: { baustelle: "Musterstadt Nord" }, b5: { baustelle: "Probe", status: "vorschlag" } },
  ln: { "w|0|1": { fileId: "l1", st: "hochgeladen", quelle: "mitarbeiter", baustelle: "Musterstadt Nord" }, "w|0|2": { fileId: "l1", st: "hochgeladen", quelle: "mitarbeiter", baustelle: "Musterstadt Nord" }, "w|1|1": { fileId: "l2", st: "geprueft", quelle: "ln_manager" }, "w|2|1": { fileId: "l3", st: "abgelehnt", quelle: "sakra", baustelle: "Probe" }, "w|3|1": { st: "digital" } },
  dokumente: [{ id: "d1", zustand: "zurück erhalten", eingang: { art: "papier", am: "2026-12-21" }, rueckgabe: { dateiId: "p1" } }, { id: "d2", version: 2, zustand: "zurück erhalten", rueckgabe: { dateiId: "p2", am: "2026-12-21" }, entscheidungen: [{ art: "angenommen", version: 2 }] }],
  bautagebuch: [], baustellenfotos: {},
};
const leser = (welt, extra = {}) => ({ ...Object.fromEntries(Object.keys(QUELLEN).map((k) => [k, async () => (k in welt ? welt[k] : null)])), ...extra });
const lies = (ort, opt = {}) => belegeHausLesen(ort, { heute: "2026-12-22", rechte: ANSICHT_IDS, leser: leser(WELT), ...opt });
const zahl = (m, weg) => m.objekte.filter((o) => o.id.split(":")[1] === weg).map((o) => [o.stufe, o.anzahl]);
beforeEach(belegeVergessen);

describe("belegeHausLesen", () => {
  it("Kraftstoff : chaque Beleg une fois, au bon endroit ; « fehlt », supprimé, retiré et la copie d'un Notfall ne comptent pas", async () => {
    const m = await lies("kraftstoff");
    expect(zahl(m, "tankbeleg")).toEqual([["zuordnung", 1]]); expect(zahl(m, "tankbeleg-stellvertretend")).toEqual([["ablage", 1]]);
    expect(zahl(m, "tankbeleg-buero").sort()).toEqual([["eingang", 1], ["zuordnung", 1]]); expect(zahl(m, "notfall-tankung")).toEqual([["zuordnung", 1]]); expect(zahl(m, "kraftstoff-anfrage-dokument")).toEqual([["pruefung", 1]]);
    expect(m.zahlen).toMatchObject({ gesamt: 6, abgelehnt: 1, neu: 1 });
  });
  it("Berichte : un LN de deux jours = une pièce ; refusé devant la porte ; Papier sans Baustelle à l'Eingang", async () => {
    const m = await lies("berichte");
    expect(zahl(m, "ln-mitarbeiter").sort()).toEqual([["pruefung", 1], ["zuordnung", 1]]); expect(zahl(m, "ln-buero-upload")).toEqual([["ablage", 1]]);
    expect(zahl(m, "ln-papier")).toEqual([["eingang", 1]]); expect(zahl(m, "dokument-rueckgabe")).toEqual([["ablage", 1]]);
    expect(m.ohneZahl.map((x) => x.name)).toContain("Anhang zum Tagesbericht");
  });
  it("une maison = seulement ses pièces ; un chemin qui ne dit pas la Baustelle est nommé", async () => {
    const m = await lies("baustelle", { baustelle: "musterstadt nord" });
    expect(zahl(m, "ln-mitarbeiter")).toEqual([["zuordnung", 1]]); expect(zahl(m, "tankbeleg-buero")).toEqual([["zuordnung", 1]]);
    expect(m.ohneZahl.find((x) => x.name === "Leistungsnachweis hochladen (Büro)").grund).toBe("bei 1 ist die Baustelle hier nicht gelesen");
    const weeks = [{ tag: "w", blocks: [{}, { titles: ["", "Musterstadt  Nord"] }] }];   // la Baustelle du LN du bureau vient du Wochenplan lu
    expect(zahl(await lies("baustelle", { baustelle: "musterstadt nord", weeks }), "ln-buero-upload")).toEqual([["ablage", 1]]);
  });
  it("source tombée : nicht gelesen, relue à la fois suivante ; source sans droit : jamais lue", async () => {
    let mal = 0; const l = leser(WELT, { fuelreq: async () => { mal += 1; if (mal === 1) throw new Error("Netz"); return WELT.fuelreq; } });
    expect((await lies("kraftstoff", { leser: l })).nichtGelesen).toContain("Tankbeleg"); expect((await lies("kraftstoff", { leser: l })).zahlen.gesamt).toBe(6);
    await lies("kraftstoff", { leser: l }); expect(mal).toBe(2);
    belegeVergessen(); const gerufen = []; const spur = Object.fromEntries(Object.keys(QUELLEN).map((k) => [k, async () => { gerufen.push(k); return null; }]));
    const m = await lies("kraftstoff", { leser: spur, rechte: [] }); expect(gerufen).toEqual([]); expect(m.objekte).toEqual([]); expect(m.ohneZahl.length).toBe(6); expect(m.antwort).toContain("nicht zählbar");
  });
  it("AU-5.7 : droit refusé pendant la lecture : « nicht freigegeben » sur cette pièce seule, le reste lu, pas redemandé dans la minute", async () => {
    let rufe = 0; const l = leser(WELT, { bautagebuch: async () => { rufe += 1; throw Object.assign(new Error("Nicht freigegeben."), { code: "42501" }); } });
    const m = await lies("berichte", { leser: l }), ganz = (belegeVergessen(), await lies("berichte"));
    expect(m.nichtFrei).toEqual(["Foto im Bautagebuch"]); expect(m.nichtGelesen).toEqual([]); expect(m.ohneZahl.map((x) => x.name)).not.toContain("Foto im Bautagebuch");
    expect(m.zahlen).toEqual(ganz.zahlen); expect(ganz.nichtFrei).toEqual([]);
    belegeVergessen(); rufe = 0; await lies("berichte", { leser: l }); await lies("berichte", { leser: l }); expect(rufe).toBe(1); belegeVergessen();
    const e = await belegeFuerEinsatz({ heute: "2026-12-22", rechte: ANSICHT_IDS, leser: leser(WELT, { ln: async () => { throw Object.assign(new Error("x"), { code: "42501" }); } }) });
    const ln = BELEG_WEGE.find((w) => w.id === "ln-mitarbeiter").name; expect(e.keinRecht).toContain(ln); expect(e.nichtGelesen).not.toContain(ln);   // un Tankbeleg n'a pas d'étape « angenommen » : il n'est pas dans cette liste
    expect([new Error("Netz"), new TypeError("Failed to fetch"), null].map(istVerboten)).toEqual([false, false, false]); expect(istVerboten(new Error("Keine Berechtigung — das Verbandbuch lesen nur Verwaltung und Lohn"))).toBe(true);
  });
  it("chaque chemin gardé a sa lecture ou sa raison ; magasins vides : 0 pièce sans erreur ; écrans réels ; rien de la paie", async () => {
    const leer = { tankbelegzuordnung: {}, dokumente: [], antraege: [], qualis: [], nachtraege: [], mehrleistungen: [], dispomsgs: [], abweichungen: [], verbandbuch: [], bautagebuch: [], lnMail: [] };
    const q = Object.fromEntries(Object.keys(QUELLEN).map((k) => [k, leer[k] || {}]));
    for (const w of BELEG_WEGE.filter((x) => x.bleibt)) { expect(!!LESER[w.id] !== !!OHNE_LISTE[w.id], w.id).toBe(true); if (LESER[w.id]) { expect(LESER[w.id].stuecke(q), w.id).toEqual([]); for (const s of LESER[w.id].sicht) expect(ANSICHT_IDS, w.id).toContain(s); for (const n of LESER[w.id].quellen) expect(QUELLEN[n], n).toBeTruthy(); } }
    expect(Object.keys(QUELLEN).join()).not.toMatch(/lohn|personalakte/);
  });
  it("aucun nom, fichier ou montant ne sort", async () => {
    const welt = { ...WELT, antraege: [{ id: "k1", typ: "krank", fileId: "x", fname: "geheim.pdf", name: "Erika Geheim", status: "eingereicht", detail: "Grippe" }] };
    expect(JSON.stringify([await lies("antraege", { leser: leser(welt) }), await lies("alle", { leser: leser(welt) })])).not.toMatch(/geheim|grippe/i);
  });
});
