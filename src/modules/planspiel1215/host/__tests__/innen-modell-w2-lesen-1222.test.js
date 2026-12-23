// C2-PS-INNEN-W2 · 22.12.2026 — banc des lectures ajoutées par planspiel:innen_modell_1222 (données inventées, aucune base).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { innenQuellenJe, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { INNEN_MODELL_SCHALTER, innenModellAn } from "../../../../lib/planspielInnenModell1222.js";
import { jeModellW2, jeModellW2Bauen, registerLesen, scheineLesen, autosAusWeeks, JE_MODELL_W2 } from "../innenModellW2Lesen1222.js";
import { buchungLesen } from "../innenBuchung1223.js";
import { FS_TYP_ID } from "../../../../lib/befaehigungen.js";
import { modell as unterkunft } from "../../lesen/innen/modell1222/domaenen/unterkunft.js";
import { modell as fahrgemeinschaft } from "../../lesen/innen/modell1222/domaenen/fahrgemeinschaft.js";

const REG = {
  "state:unterkunft_zuordnungen": [{ id: "z1", unterkunftId: "u1", baustelle: "BS Nord", von: "2026-12-21", bis: "", geplant: 2, notiz: "GEHEIM" }],
  "state:unterkunft_vertraege": [{ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2027-01-05", status: "Aktiv", kuendigungsfristTage: 30, mieteMonat: 98765, kaution: 98765, vermieter: "GEHEIM" }],
  "state:unterkunft_probleme": [{ id: "p1", unterkunftId: "u1", haus: "Haus Eins", maId: "m1", von: "GEHEIM", text: "GEHEIM", status: "offen", ts: "2026-12-21T08:00:00Z" }],
  "state:fahrgemeinschaft": [{ id: "f1", datum: "2026-12-23", baustelle: "BS Nord", fahrerId: "m1", fahrerName: "Anna Muster", fahrzeugId: "a", plaetze: 3, abfahrtZeit: "06:00", abfahrtOrt: "GEHEIM Weg 1", zielOrt: "GEHEIM", mehrfahrzeugGrund: "GEHEIM", mitfahrer: [{ maId: "m2", name: "Bert Beispiel", telefon: "GEHEIM" }] }],
  "state:fuhrpark": [{ id: "a", kennzeichen: "X-YZ 1", status: "werkstatt", tuevBis: "2027-05-01", notiz: "GEHEIM", kaufpreis: 98765 }],
};
const bau = (gelesen, an = () => true) => jeModellW2Bauen({ wege: async () => [], an, scheine: async () => ({ m1: { nummer: "GEHEIM", klasse: "B", gueltigBis: "2027-01-01", geprueftVon: "GEHEIM" }, m2: { nummer: "" } }), lesen: async (k) => { gelesen.push(k); return REG[k] ?? null; } });
const an = (...k) => (x) => k.includes(x);
const beide = an(INNEN_MODELL_SCHALTER, INNEN_QUELLEN_SCHALTER);
const o = (d, x = {}) => ({ an: beide, mod: { ANSICHTEN: [d] }, rechte: [d], je: {}, jeNeu: {}, jeQm: {}, je1220: {}, jetzt: () => "J", ...x });
const basis = { weeks: [], mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }], baustellen: [{ id: "bs1", name: "BS Nord" }], schichten: [] };

describe("planspiel:innen_modell_1222 — les lectures de Unterkunft, Fahrgemeinschaft, Material", () => {
  it("AUS : le même objet, rien n'est lu", async () => {
    const g = []; for (const d of ["unterkunft", "fahrgemeinschaft", "material"]) {
      expect(await innenQuellenJe(d, basis, o(d, { an: an(INNEN_QUELLEN_SCHALTER), jeW2: bau(g) }))).toBe(basis);
      expect(await innenQuellenJe(d, basis, o(d, { an: an(INNEN_MODELL_SCHALTER), jeW2: bau(g) }))).toBe(basis);
    }
    expect(g).toEqual([]); expect(jeModellW2("unterkunft", () => { throw new Error("x"); })).toBe(null); expect(innenModellAn(() => "an")).toBe(false);
  });
  it("AN : les sources arrivent sous leur nom, sans montant, sans adresse, sans texte libre ; le modèle dit la même chose que sur le registre brut", async () => {
    const g = [], je = bau(g), u = await innenQuellenJe("unterkunft", basis, o("unterkunft", { jeW2: je })), f = await innenQuellenJe("fahrgemeinschaft", basis, o("fahrgemeinschaft", { jeW2: je }));
    expect(Object.keys(u.quellenAm)).toEqual(["zuordnungen", "vertraege", "probleme"]); expect(Object.keys(f.quellenAm)).toEqual(["fahrten", "fahrzeuge", "scheine", "fzZuordnungen", "wege", "autos"]);
    expect(JSON.stringify([u, f])).not.toMatch(/GEHEIM|98765/);
    const opt = { heute: "2026-12-22", profil: "chefin", rechte: ["unterkunft", "fahrgemeinschaft"] }, haeuser = [{ id: "u1", name: "Haus Eins", plaetze: 2, belegungen: [] }];
    const roh = (...k) => ({ ...basis, ...Object.fromEntries(k.map(([n, s]) => [n, REG[s]])) });
    const mU = unterkunft({ ...opt, gelesen: { ...u, unterkuenfte: haeuser } });
    expect(mU).toEqual(unterkunft({ ...opt, gelesen: { ...roh(["zuordnungen", "state:unterkunft_zuordnungen"], ["vertraege", "state:unterkunft_vertraege"], ["probleme", "state:unterkunft_probleme"]), unterkuenfte: haeuser } }));
    expect(mU.objekte.map((x) => x.id)).toEqual(expect.arrayContaining(["zuordnung:z1", "vertrag:v1", "problem:p1"])); expect(mU.nichtGelesen).toEqual([]);
    const mF = fahrgemeinschaft({ ...opt, gelesen: { ...f, fahrgemeinschaften: [], vorschlaege: [], probleme: [] } });
    expect(mF).toEqual(fahrgemeinschaft({ ...opt, gelesen: { ...roh(["fahrten", "state:fahrgemeinschaft"], ["fahrzeuge", "state:fuhrpark"]), scheine: f.scheine, autos: [], fzZuordnungen: f.fzZuordnungen, fahrgemeinschaften: [], vorschlaege: [], probleme: [] } }));
    expect(mF.objekte.find((x) => x.id === "fahrt:f1").grund).toMatch(/Werkstatt/);
  });
  it("sans l'écran : rien n'est lu ; sans suivi des signalements : nicht gelesen, jamais « aucun »", async () => {
    const g = []; expect(bau(g).unterkunft.vertraege({ rechte: ["fuel"] })).toBe(null); expect(bau(g).material.bedarf({ rechte: ["fuel"], basis: { weeks: [] } })).toBe(null);
    expect(bau(g, () => false).unterkunft.probleme({ rechte: ["unterkunft"] })).toBe(null); expect(g).toEqual([]);
  });
  it("Material : le besoin vient des semaines déjà lues ; pas de semaine = nicht gelesen", async () => {
    const weeks = [{ monday: "2026-12-21", blocks: [{ titles: ["BS Nord"], days: [], mat: [{ tag: 2, artikelId: "a1", name: "Lampe", menge: "3", einheit: "Stück", preis: 98765 }] }] }], m = (b) => JE_MODELL_W2.material.bedarf({ rechte: ["material"], basis: b });
    expect(m({ weeks, baustellen: basis.baustellen })).toEqual([{ baustelle: "bs1", datum: "2026-12-23", kasten: 0, artikel: "a1", text: "Lampe", menge: "3", einheit: "Stück" }]);
    expect(m({ weeks: [] })).toEqual([]); expect(m({})).toBe(null); expect(m(null)).toBe(null);
  });
  it("« Auto » : par personne et par jour, pas un jour storniert, pas un nom porté par deux ; pas de semaine = nicht gelesen", () => {
    const p = (n, auto, maId) => ({ perDay: [{ gemeldet: n, auto, ...(maId ? { maId } : null) }, { gemeldet: n, auto, ...(maId ? { maId } : null) }] });
    const weeks = [{ monday: "2026-12-21", blocks: [{ titles: ["BS Nord", "BS Nord"], days: [{}, { status: "Storniert" }], pers: [p("Anna Muster", "x"), p("Bert Beispiel", ""), p("Unbekannt", "x"), p("egal", "ja", "m9")] }] }];
    expect(autosAusWeeks(weeks, basis)).toEqual([{ datum: "2026-12-21", baustelle: "bs1", ma: "m1" }, { datum: "2026-12-21", baustelle: "bs1", ma: "m9" }]);
    expect(autosAusWeeks(null)).toBe(null); expect(autosAusWeeks(weeks, { ...basis, mitarbeiter: [{ id: "a", name: "Anna Muster" }, { id: "b", name: "anna  muster" }] })).toEqual([{ datum: "2026-12-21", baustelle: "bs1", ma: "m9" }]);
  });
  it("registre : lecture tombée, refusée ou illisible → null ; registre vide lu → liste vide", async () => {
    const l = (roh, sicher = true) => registerLesen("k", "x", { ports: { sGet: async () => { if (roh instanceof Error) throw roh; return roh; }, sicher: () => sicher } });
    expect(await l({ x: [1] })).toEqual([1]); expect(await l(null)).toEqual([]); expect(await l({})).toEqual([]);
    for (const r of [l({ x: [1] }, false), l(null, false), l("kaputt"), l({ x: "kaputt" }), l(new Error("Netz"))]) expect(await r).toBe(null);
  });
  it("les permis : inscrit ou non, et le jour de fin ; la règle du Fuhrpark (Dokumente d'abord) ; une lecture manque : null", async () => {
    expect(await bau([]).fahrgemeinschaft.scheine({ rechte: ["fahrgemeinschaft"] })).toEqual([{ maId: "m1", eingetragen: true, gueltigBis: "2027-01-01" }, { maId: "m2", eingetragen: false, gueltigBis: null }]);
    expect(bau([]).fahrgemeinschaft.scheine({ rechte: ["fuel"] })).toBe(null);
    const ports = (x, faellt) => ({ sGet: async (k) => x[k] ?? null, sicher: (k) => k !== faellt }), S = { "state:fuhrpark": { fuehrerscheine: { m1: { nummer: "A", gueltigBis: "2026-01-01" }, m9: { nummer: "Z" } } }, "state:verwaltung": { maDokumente: [{ id: "dok-fs-m1", typId: FS_TYP_ID, mitarbeiterId: "m1", ablaufAm: "2028-05-01", fuehrerschein: { nummer: "B" } }] } };
    const r = await scheineLesen({ ports: ports(S) }); expect([r.m1.gueltigBis, r.m9.nummer]).toEqual(["2028-05-01", "Z"]);
    expect(await scheineLesen({ ports: ports(S, "state:verwaltung") })).toBe(null); expect(await scheineLesen({ ports: ports(S, "state:fuhrpark") })).toBe(null);
  });
  it("le Ziel d'une Fahrt sort seulement s'il est le nom d'une Baustelle du Wochenplan ; une adresse, ou un plan pas lu : rien", async () => {
    const lesen = async () => ["bs  süd", "GEHEIM Weg 1", ""].map((zielOrt, i) => ({ id: `f${i}`, datum: "2026-12-23", baustelle: "BS Nord", zielOrt, fahrerId: "m1", mitfahrer: [] })), f = jeModellW2Bauen({ wege: async () => [], lesen }).fahrgemeinschaft.fahrten, x = (weeks) => f({ rechte: ["fahrgemeinschaft"], basis: { weeks } }).then((l) => l.map((y) => y.zielOrt));
    expect(await x([{ monday: "2026-12-21", blocks: [{ titles: ["BS Nord", "BS Süd"], days: [] }] }])).toEqual(["bs  süd", undefined, undefined]); expect(await x(null)).toEqual([undefined, undefined, undefined]);
  });
  it("aucune écriture, aucun rpc, aucune paie dans le fichier", () => {
    const code = fs.readFileSync(path.resolve(process.cwd(), "src/modules/planspiel1215/host/innenModellW2Lesen1222.js"), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(code).not.toMatch(/sSet|\.rpc\(|lohn|setInterval|repository/i);
  });
  it("la comptabilité des Tankbelege : sans le droit on ne demande pas ; un échec n'est pas une liste vide ; ni montant ni numéro", async () => {
    let n = 0; const zeile = { beleg_id: "b1", status: "gesendet", gesendet_am: "2026-12-22T08:00:00Z", betrag_gesendet: 98765, lexoffice_voucher_id: "GEHEIM" }, holen = (r) => () => { n++; return Promise.resolve(r); };
    expect(await buchungLesen({ profil: "x", recht: () => false, holen: holen({ data: [zeile] }) })).toEqual({ zu: true }); expect(n).toBe(0);
    for (const recht of ["kraftstoff.bearbeiten", "lohn.select"]) { const r = await buchungLesen({ profil: "x", recht: (y) => y === recht, holen: holen({ data: [zeile] }) }); expect(r).toMatchObject({ ganz: true, zeilen: [{ beleg: "b1", status: "gesendet", versucht: true }] }); expect(JSON.stringify(r)).not.toMatch(/GEHEIM|98765/); }
    expect(await buchungLesen({ recht: () => true, holen: holen({ data: null, error: { code: "x" } }) })).toBe(null);
    expect((await buchungLesen({ recht: () => true, holen: holen({ data: Array(1000).fill(zeile) }) })).ganz).toBe(false);
  });
});
