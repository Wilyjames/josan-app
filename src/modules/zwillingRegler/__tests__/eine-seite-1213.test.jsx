// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 213 (M4.7) : le paramétrage d'un profil sur une page (Übersicht du Regler).
//   ① les règles pures : candidats de Vertretung, Soll tapé, état d'un profil (Träger lus ou non) ;
//   ② la Leitung : Träger choisis → zwilling_profil_traeger_setzen ; Vertretung → zwilling_vertretung_setzen ;
//      Soll → zwilling_regler_soll_setzen (objectif ablauf_fristgerecht:<modell>) ; Stufen → l'onglet Selbstständigkeit ;
//   ③ un refus : la phrase allemande, rien de relu ; un Soll invalide n'est pas envoyé ;
//   ④ sans droit : on lit, aucun bouton d'écriture ; Träger illisibles : le nombre de comptes, sans faute ;
//   ⑤ le VRAI panneau du Regler : clé AN, la section est sous la matrice ; clé AUS : l'Übersicht d'hier.
//  Moteur de hooks du dépôt (miniHooks.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const E = await import("../eineSeite/eineSeite.js");
const { default: EineSeite } = await import("../eineSeite/EineSeite.jsx");
const { ReglerPanel } = await import("../etape7/ReglerSeite.jsx");

const MATRIX = [
  { profil: "chefin", konten: 1, abwesend: false, vertretung: null, fristen: 0, zeilen: 12, stufen: { 1: 4, 2: 8 } },
  { profil: "einsatzleiter", konten: 2, abwesend: true, vertretung: null, fristen: 1, zeilen: 30, stufen: { 2: 20, 3: 10 } },
  { profil: "fuhrpark", konten: 1, abwesend: false, vertretung: "einsatzleiter", fristen: 0, zeilen: 5, stufen: { 1: 5 } },
];
const ZIELE = [{ modell: "m1", name: "Einweisung vorbereiten", ist: { quote: 82.5 }, soll: 90 }, { modell: "m2", name: "Nachweis prüfen", ist: { quote: null }, soll: null }];
const TRAEGER = { darf_regeln: true, konten: [{ id: "k1", name: "Konto Eins" }, { id: "k2", name: "Konto Zwei" }, { id: "k3", name: "Konto Drei" }],
  profile: [{ profil: "chefin", quelle: "haupt", konten: ["k1"], gewaehlt: [] }, { profil: "einsatzleiter", quelle: "inhaberin", konten: ["k2"], gewaehlt: [{ konto: "k2" }] },
    { profil: "fuhrpark", quelle: "ohne", konten: [], gewaehlt: [] }] };
const daten = (darf = true) => ({ darf_regeln: darf, matrix: MATRIX, ziele: ZIELE, fristen: [], szenarien: [], verlauf: [] });

function welt({ darf = true, traeger = TRAEGER, refus = false } = {}) {
  const log = [];
  const tLesen = vi.fn(async () => traeger);
  const tSetzen = vi.fn(async (a) => { log.push(["traeger", a]); return refus ? { fehler: true, code: "42501" } : { konten: a.konten }; });
  const vSetzen = vi.fn(async (a) => { log.push(["vertretung", a]); return refus ? { fehler: true, code: "42501" } : { vertretung: a.vertretung }; });
  const P = { sollSetzen: vi.fn(async (a) => { log.push(["soll", a]); return refus ? { fehler: true, code: "42501" } : { ok: true }; }) };
  const meldungen = []; const tabs = []; let neu = 0;
  const props = { daten: daten(darf), P, tLesen, tSetzen, vSetzen, melden: (r, t) => meldungen.push(r && r.fehler ? `FEHLER ${r.code}` : t),
    neu: async () => { neu += 1; }, zuTab: (k) => tabs.push(k) };
  return { props, log, meldungen, tabs, neu: () => neu, tLesen };
}
const klick = (baum, attr, wert) => { const n = finden(baum, attr, wert)[0]; expect(n, `${attr}=${wert}`).toBeTruthy(); n.props.onClick(); };
const nachKlick = async (el, baum, attr, wert) => { klick(baum, attr, wert); for (let k = 0; k < 20; k++) await Promise.resolve(); return rendern(el, R); };

beforeEach(() => { zuruecksetzen(); _readFromFuerBank({}); });

describe("① les règles pures", () => {
  it("clé AUS par défaut ; candidats, Soll, état du profil", () => {
    expect(E.eineSeiteAn()).toBe(false);
    _readFromFuerBank({ "zwilling:regler_eine_seite_1213": "an" });
    expect(E.eineSeiteAn()).toBe(true);
    expect(E.vertretungKandidaten(MATRIX, "chefin")).toEqual(["einsatzleiter", "fuhrpark"]);
    expect(E.objektivVon("m1")).toBe("ablauf_fristgerecht:m1");
    expect(["85", "87,5", "100", "0", "", "101", "abc", "-3", "8.555"].map(E.sollLesen)).toEqual([85, 87.5, 100, 0, null, null, null, null, null]);
    const s = E.profilStand(MATRIX, TRAEGER, "einsatzleiter");
    expect(s).toMatchObject({ traegerLesbar: true, traeger: [{ id: "k2", name: "Konto Zwei" }], quelle: "inhaberin", gewaehlt: ["k2"], abwesend: true });
    expect(E.profilStand(MATRIX, { fehler: true }, "chefin")).toMatchObject({ traegerLesbar: false, traeger: [], konten: 1 });
    expect(E.profilStand(MATRIX, TRAEGER, "lohn")).toBe(null);
  });
});

describe("② la Leitung règle tout sur la même page", () => {
  it("Träger, Vertretung, Soll, Stufen — chaque geste par sa porte, puis relu", async () => {
    const w = welt();
    const el = R.createElement(EineSeite, w.props);
    let b = await rendern(el, R);
    const t = text(b);
    expect(t).toContain("Profil einstellen");
    expect(t).toContain("Konto Eins");                  // le Träger du premier profil (chefin)
    expect(t).toContain("Einweisung vorbereiten");
    expect(t).toContain("Ist 82,5 % · Soll 90 %");
    expect(t).not.toContain("Nachweis prüfen");           // un objectif sans Verlauf ni Soll est replié
    expect(t).toContain("Auch Ziele ohne Schritte in 4 Wochen (1)");
    b = await nachKlick(el, b, "data-geste", "es-ziele-alle");
    expect(text(b)).toContain("Ist nicht gemessen · Soll abgeleitet");
    expect(t).toContain("12 Zeilen · Stufe 1: 4 · Stufe 2: 8");
    expect(finden(b, "type", "date")).toHaveLength(0);
    expect(finden(b, "data-es-profil")).toHaveLength(3);

    // profil « einsatzleiter », Träger : k2 → k2 + k3
    b = await nachKlick(el, b, "data-es-profil", "einsatzleiter");
    expect(text(b)).toContain("Konto Zwei");
    expect(text(b)).toContain("Von der Inhaberin gewählt");
    b = await nachKlick(el, b, "data-geste", "es-traeger-waehlen");
    expect(finden(b, "data-es-konto", "k2")[0].props["aria-pressed"]).toBe(true);
    b = await nachKlick(el, b, "data-es-konto", "k3");
    b = await nachKlick(el, b, "data-geste", "es-traeger-speichern");
    expect(w.log[0]).toEqual(["traeger", { profil: "einsatzleiter", konten: ["k2", "k3"] }]);
    expect(w.meldungen[0]).toMatch(/^Träger gespeichert: \S/);
    expect(w.tLesen).toHaveBeenCalledTimes(2);
    expect(w.neu()).toBe(1);

    // Vertretung : keine → fuhrpark
    b = await nachKlick(el, b, "data-geste", "es-vertretung-waehlen");
    expect(finden(b, "data-es-vertretung", "einsatzleiter")).toHaveLength(0);   // jamais soi-même
    b = await nachKlick(el, b, "data-es-vertretung", "fuhrpark");
    b = await nachKlick(el, b, "data-geste", "es-vertretung-speichern");
    expect(w.log[1]).toEqual(["vertretung", { profil: "einsatzleiter", vertretung: "fuhrpark" }]);
    expect(w.meldungen[1]).toMatch(/^Vertretung gespeichert: .+ → .+$/);

    // Soll 87,5 sur m1
    const eingabe = finden(b, "aria-label", (v) => String(v).includes("Einweisung vorbereiten"))[0];
    eingabe.props.onChange({ target: { value: "87,5" } });
    b = await rendern(el, R);
    b = await nachKlick(el, finden(b, "data-es-ziel", "m1")[0], "data-geste", "es-soll-speichern");
    expect(w.log[2]).toEqual(["soll", { objektiv: "ablauf_fristgerecht:m1", wert: 87.5 }]);
    expect(w.neu()).toBe(3);

    // Stufen : l'onglet
    await nachKlick(el, b, "data-geste", "es-stufen");
    expect(w.tabs).toEqual(["autonomie"]);
  });
});

describe("③ refus et saisie invalide", () => {
  it("un refus donne la phrase du Regler, rien n'est relu ; un Soll invalide n'est pas envoyé", async () => {
    const w = welt({ refus: true });
    const el = R.createElement(EineSeite, w.props);
    let b = await rendern(el, R);
    b = await nachKlick(el, b, "data-geste", "es-vertretung-waehlen");
    b = await nachKlick(el, b, "data-es-vertretung", "fuhrpark");
    b = await nachKlick(el, b, "data-geste", "es-vertretung-speichern");
    expect(w.meldungen).toEqual(["FEHLER 42501"]);
    expect(w.neu()).toBe(0);
    expect(finden(b, "data-es-vertretung", "fuhrpark")[0].props["aria-pressed"]).toBe(true);   // le choix reste ouvert
    b = await nachKlick(el, b, "data-geste", "es-ziele-alle");
    const eingabe = finden(b, "aria-label", (v) => String(v).includes("Nachweis prüfen"))[0];
    eingabe.props.onChange({ target: { value: "150" } });
    b = await rendern(el, R);
    expect(finden(finden(b, "data-es-ziel", "m2")[0], "data-geste", "es-soll-speichern")[0].props.disabled).toBe(true);
    expect(w.log.filter((x) => x[0] === "soll")).toHaveLength(0);
  });
});

describe("④ sans droit, ou Träger illisibles", () => {
  it("on lit : aucun bouton d'écriture, aucun champ", async () => {
    const w = welt({ darf: false });
    const b = await rendern(R.createElement(EineSeite, w.props), R);
    expect(text(b)).toContain("Einstellen kann nur die Leitung");
    for (const g of ["es-traeger-waehlen", "es-vertretung-waehlen", "es-soll-speichern"]) expect(finden(b, "data-geste", g)).toHaveLength(0);
    expect(finden(b, "type", "text")).toHaveLength(0);
    expect(text(b)).toContain("Stufen ansehen");
  });
  it("Träger illisibles : le nombre de comptes, une phrase allemande, pas de choix de Träger", async () => {
    const w = welt({ traeger: { fehler: true, code: "55000" } });
    const b = await rendern(R.createElement(EineSeite, w.props), R);
    expect(text(b)).toContain("1 Konto · Die Träger konnten nicht gelesen werden.");
    expect(finden(b, "data-geste", "es-traeger-waehlen")).toHaveLength(0);
    expect(finden(b, "data-geste", "es-vertretung-waehlen")).toHaveLength(1);
    expect(text(b)).not.toMatch(/55000|error|undefined|null/i);
  });
});

describe("⑤ le vrai panneau du Regler", () => {
  const P = { lesen: async () => daten(), sollSetzen: async () => ({}) };
  it("clé AN : la section suit la matrice de l'Übersicht", async () => {
    _readFromFuerBank({ "zwilling:regler_1213": "an", "zwilling:regler_eine_seite_1213": "an" });
    const b = await rendern(R.createElement(ReglerPanel, { porten: P, start: daten(), tabStart: "uebersicht", seite: true }), R);
    expect(finden(b, "data-matrix").length).toBeGreaterThan(0);
    expect(finden(b, "data-anker", "zwilling.regler.eine-seite")).toHaveLength(1);
  });
  it("clé AUS : l'Übersicht d'hier, sans la section", async () => {
    _readFromFuerBank({ "zwilling:regler_1213": "an" });
    const b = await rendern(R.createElement(ReglerPanel, { porten: P, start: daten(), tabStart: "uebersicht", seite: true }), R);
    expect(finden(b, "data-matrix").length).toBeGreaterThan(0);
    expect(finden(b, "data-anker", "zwilling.regler.eine-seite")).toHaveLength(0);
    expect(text(b)).not.toContain("Profil einstellen");
  });
});
