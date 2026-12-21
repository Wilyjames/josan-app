// 18.11.2026 · L'éditeur des Zuschläge refuse de rendre active une règle « Überstundenzuschlag » de type Tag sur Mo–So
// (décision du propriétaire : « il faut enlever ce réglage de l'app », « cette nuit »). Clé lohn:uez_editor_sperre_1118 —
// AUS = l'éditeur d'aujourd'hui. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { UEZ_EDITOR_SPERRE_SCHALTER, uezEditorVerweigert, uezEditorEntschaerfen, uezAktivGesperrt } from "../../modules/lohn/uezEditorSperre.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

afterEach(() => lohnEntscheidSetzen(UEZ_EDITOR_SPERRE_SCHALTER, null));
const an = () => lohnEntscheidSetzen(UEZ_EDITOR_SPERRE_SCHALTER, true);
const FALSCH = { id: "t-f", name: "Überstundenzuschlag", typ: "tag", tage: [0, 1, 2, 3, 4, 5, 6], proz: 25, aktiv: false };
const SO = { id: "t-so", name: "Sonntagszuschlag", typ: "tag", tage: [6], proz: 50, aktiv: true };
const SRC = readFileSync("src/legacy/App.jsx", "utf8");

describe("Éditeur des Zuschläge · une ÜZ « Wochentag Mo–So » ne se rend pas active", () => {
  it("AUS (défaut) : rien n'est refusé, la case n'est pas grisée", () => {
    expect(uezEditorVerweigert(FALSCH, { ...FALSCH, aktiv: true })).toBe(false);
    expect(uezAktivGesperrt(FALSCH)).toBe(false);
  });
  it("AN : cocher « Aktiv » sur la règle fausse est refusé, et la case est grisée", () => {
    an();
    expect(uezEditorVerweigert(FALSCH, { ...FALSCH, aktiv: true })).toBe(true);
    expect(uezAktivGesperrt(FALSCH)).toBe(true);
  });
  it("AN : rendre fausse une règle active (7e jour, type Tag, nom ÜZ) est refusé", () => {
    an();
    const sechs = { ...FALSCH, aktiv: true, tage: [0, 1, 2, 3, 4, 5] };
    expect(uezEditorVerweigert(sechs, { ...sechs, tage: [0, 1, 2, 3, 4, 5, 6] })).toBe(true);
    const ueber = { ...FALSCH, aktiv: true, typ: "ueberstunden" };
    expect(uezEditorVerweigert(ueber, { ...ueber, typ: "tag" })).toBe(true);
    const anders = { ...FALSCH, aktiv: true, name: "Schmutzzulage" };
    expect(uezEditorVerweigert(anders, { ...anders, name: "Überstundenzuschlag" })).toBe(true);
  });
  it("AN : réparer reste permis — décocher, retirer un jour, changer de type ; les autres règles ne sont pas touchées", () => {
    an();
    const aktiv = { ...FALSCH, aktiv: true };
    expect(uezEditorVerweigert(aktiv, { ...aktiv, aktiv: false })).toBe(false);
    expect(uezEditorVerweigert(aktiv, { ...aktiv, tage: [0, 1, 2, 3, 4, 5] })).toBe(false);
    expect(uezEditorVerweigert(aktiv, { ...aktiv, proz: 30 })).toBe(false);
    expect(uezEditorVerweigert(SO, { ...SO, proz: 60 })).toBe(false);
    expect(uezAktivGesperrt({ ...FALSCH, aktiv: true })).toBe(false);
    expect(uezAktivGesperrt(SO)).toBe(false);
  });
  it("AN : une règle « Übernachtung » de jour sur Mo–So reste libre (motif précis, M5 18.11)", () => {
    an();
    const ub = { ...FALSCH, name: "Übernachtungszuschlag" };
    expect(uezEditorVerweigert(ub, { ...ub, aktiv: true })).toBe(false);
    expect(uezAktivGesperrt(ub)).toBe(false);
  });
  it("AN : le changement est enregistré DÉCOCHÉ, sans refus (aucune saisie ne crie, Wortlaut 249) ; AUS ou rien à désamorcer = le même objet", () => {
    const sechs = { ...FALSCH, aktiv: true, tage: [0, 1, 2, 3, 4, 5] }, sieben = { ...sechs, tage: [0, 1, 2, 3, 4, 5, 6] };
    expect(uezEditorEntschaerfen(sechs, sieben)).toBe(sieben);
    an();
    expect(uezEditorEntschaerfen(sechs, sieben)).toEqual({ ...sieben, aktiv: false });
    const so = { ...SO, proz: 60 };
    expect(uezEditorEntschaerfen(SO, so)).toBe(so);
  });
  it("AN : le toast « Regel deaktiviert » part UNE fois — au désamorçage, jamais à chaque touche (Wortlaut 249)", () => {
    an();
    let n = 0; const melden = () => { n++; };
    let r = { id: "t-m", name: "Mehrarbeit", typ: "tag", tage: [0, 1, 2, 3, 4, 5, 6], proz: 25, aktiv: true };
    for (const name of ["Ü", "Üb", "Übe", "Über", "Übers", "Überst", "Überstu", "Überstunden"]) r = uezEditorEntschaerfen(r, { ...r, name }, melden);
    expect([n, r.aktiv]).toEqual([1, false]);
    let u = { ...r, name: "Übernachtung", aktiv: true }; n = 0;
    for (const name of ["Übernachtung", "Übernachtungs", "Übernachtungszuschlag"]) u = uezEditorEntschaerfen(u, { ...u, name }, melden);
    expect([n, u.aktiv]).toEqual([0, true]);
  });
  it("l'éditeur passe par ces deux portes ; App.jsx garde 22 520 lignes", () => {
    expect(SRC).toMatch(/const upd=\(i,f,v\)=>\{[^\n]*uezEditorEntschaerfen\(r,\{\.\.\.r,\[f\]:v\},\(\)=>\{deaktRef\.current=true;\}\)/);
    expect(SRC).toMatch(/React\.useEffect\(\(\)=>\{if\(!deaktRef\.current\)return;deaktRef\.current=false;if\(toast\)toast\(`\$\{tt\("Regel deaktiviert"\)\}/);
    expect(SRC).toContain("<ZuschlagConfig sd={sd} setStammdaten={setStammdaten} drole={drole} toast={toast}/>");
    expect(SRC).toMatch(/disabled=\{uezAktivGesperrt\(r\)\}/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
