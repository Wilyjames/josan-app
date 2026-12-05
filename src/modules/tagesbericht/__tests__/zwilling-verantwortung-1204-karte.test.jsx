// ============================================================
//  ZWILLING · LOT T17 « VERANTWORTLICHE FUNKTION JE ABLAUF » (M10-A13, 04.12 ; clé zwilling:eskalation_verantwortung_1204, AUS) —
//  la carte, les règles pures, le jumeau. Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES, aucune personne, aucune paie.
//   ① la clé : seule « an » allume, et seulement avec zwilling:eskalation_1204
//   ② règles pures : la carte refuse EXACTEMENT par la liste blanche du serveur (jamais par des mots) ; « nicht gelesen »
//   ③ carte AN : repliée = 0 appel ; ouverte = 1 lecture + 1 verlauf ; choix = Standard + liste blanche seulement ;
//      Simulieren 0 appel ; Übernehmen 1 appel (forme fermée) ; Verwerfen 0 ; Zurücksetzen 1 ; moteur sans ses lignes : pas
//      d'Übernehmen ; « Eskalationskette » dans « Was ändern? » monte la partie du lot G2
//   ④ le jumeau : la fonction proposée reçoit les cloches du palier Leitung (rôle), la GF quand elle porte l'étape
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import EskalationVerantwortungKarte from "../components/EskalationVerantwortungKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD, rejoue } from "../../../lib/zwilling/reglerSimulation.js";
import { VERANTWORTUNG_SCHALTER, zwillingVerantwortungAn } from "../zwillingEskalationVerantwortung.js";
import { ESKALATION_SCHALTER, _bancKetteClientSetzen } from "../zwillingEskalation.js";
import { verantwortungAenderung, verlaufMitVerantwortung, verantwortungPlanSchritte, verantwortungErgebnis, leitungGlocken,
  VERANTWORTUNG_TEXT as T } from "../eskalationVerantwortung.js";
import { laufen, REJEU_TEXT } from "../rejeuReglage.js";
import { KARTE_LR } from "./_eskalation-aus-render.js";
import { LM, LF } from "./_zwilling-lernen-daten.js";
import { verlaufVon } from "./browser/_zwilling-jumeau-daten.js";

const VERLAUF = verlaufVon(STANDARD);
const AN = { ...KARTE_LR, [ESKALATION_SCHALTER]: "an", [VERANTWORTUNG_SCHALTER]: "an" };
const ALLE = LF.map((f) => f.id).sort();
/** la réponse de netz_verantwortung_lesen : la classe du juge du serveur, sa liste blanche (frei : toutes ; sinon : le cercle) */
const LESEN = { motor: true, standard: "einsatzleitung", ablaeufe: [
  { ablauf_id: "auslagen", funktion_id: null, version: 0, schutz: "geld", erlaubt: ["einsatzleitung", "fuhrpark_uebergabe", "verwaltung"] },
  { ablauf_id: "baustelle_vorbereiten", funktion_id: null, version: 0, schutz: null, erlaubt: ALLE },
  { ablauf_id: "fahrzeugwechsel", funktion_id: "fuhrpark_uebergabe", version: 3, schutz: null, erlaubt: ALLE },
  { ablauf_id: "monatsabschluss_lohn", funktion_id: null, version: 0, schutz: "paie", erlaubt: ["einsatzleitung", "personal_lohn"] },
], liste: [{ version: 3, art: "anwenden", ablauf_id: "fahrzeugwechsel", alt: null, neu: "fuhrpark_uebergabe", zurueck_auf: null,
  ergebnis: {}, grund: "erste Verantwortung", geaendert_am: "2026-12-03T08:00:00Z", von_ich: true, gilt: true }] };

const repos = (o = {}) => ({
  verlaufRepo: { verlauf: vi.fn(async () => VERLAUF) },
  repo: { lesen: vi.fn(async () => (o.lesen === undefined ? LESEN : o.lesen)), anwenden: vi.fn(async () => o.anwenden || { version: 4 }),
    zurueck: vi.fn(async () => o.zurueck || { version: 5 }) },
  kette: { lesen: vi.fn(async () => ({ max_werktage: 60, paliers: ["erinnerung", "vertretung", "leitung", "gf"], standard: STANDARD.paliers, schutz: {}, ketten: [], liste: [] })) },
});
const rufe = (p) => p.repo.lesen.mock.calls.length + p.repo.anwenden.mock.calls.length + p.repo.zurueck.mock.calls.length + p.verlaufRepo.verlauf.mock.calls.length;
const schreib = (p) => p.repo.anwenden.mock.calls.length + p.repo.zurueck.mock.calls.length;
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const geste = (r, g) => attr(r, "data-verantwortung-geste", g)[0];
async function montiert(p, karte = AN) {
  schalterLeserSetzen(() => karte);
  _bancKetteClientSetzen({ rpc: async (n) => { if (n === "netz_eskalation_lesen") return { data: await p.kette.lesen(), error: null }; throw new Error(`rpc inattendu ${n}`); } });
  const el = createElement(EskalationVerantwortungKarte, { modelle: LM, funktionen: LF, verlaufRepo: p.verlaufRepo, repo: p.repo });
  const r = zeichnen(el);
  return { el, r, neu: async () => { await ruhe(); zeichnen(el); await ruhe(); zeichnen(el); await ruhe(); return zeichnen(el); } };
}
const setzen = (r, w, wert) => attr(r, "data-verantwortung-wahl", w)[0].props.onChange({ target: { value: wert } });
const optionen = (r, w) => attr(r, "data-verantwortung-wahl", w)[0].props.children.flat().filter(Boolean).map((o) => o.props.value);

beforeEach(() => { zuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancKetteClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("① la clé", () => {
  it("seule « an » allume, et seulement avec zwilling:eskalation_1204 « an »", () => {
    const an = (k) => { schalterLeserSetzen(() => k); try { return zwillingVerantwortungAn(); } finally { schalterLeserSetzen(null); } };
    expect(an(AN)).toBe(true);
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      const k = { ...AN }; if (w === undefined) delete k[VERANTWORTUNG_SCHALTER]; else k[VERANTWORTUNG_SCHALTER] = w;
      expect(an(k), String(w)).toBe(false);
    }
    for (const w of [undefined, "aus"]) {
      const k = { ...AN }; if (w === undefined) delete k[ESKALATION_SCHALTER]; else k[ESKALATION_SCHALTER] = w;
      expect(an(k), `G2 ${String(w)}`).toBe(false);
    }
  });
});

describe("② règles pures : la liste blanche du serveur, pas de mots", () => {
  it("Ablauf protégé (juge du serveur) : seulement son cercle ; libre : toute fonction de la liste ; Standard toujours possible", () => {
    expect(verantwortungAenderung({ ablaufId: "monatsabschluss_lohn", funktionId: "verwaltung" }, VERLAUF, LESEN)).toMatchObject({ abgelehnt: true, fehler: T.abgelehnt });
    expect(verantwortungAenderung({ ablaufId: "monatsabschluss_lohn", funktionId: "personal_lohn" }, VERLAUF, LESEN)).toMatchObject({ art: "eskalation_verantwortung", alt: null, funktionId: "personal_lohn", stand: 0, schutz: "paie" });
    expect(verantwortungAenderung({ ablaufId: "auslagen", funktionId: "sicherung" }, VERLAUF, LESEN)).toMatchObject({ abgelehnt: true });
    expect(verantwortungAenderung({ ablaufId: "baustelle_vorbereiten", funktionId: "sicherung" }, VERLAUF, LESEN)).toMatchObject({ funktionId: "sicherung", schutz: null });
    expect(verantwortungAenderung({ ablaufId: "fahrzeugwechsel", funktionId: null }, VERLAUF, LESEN)).toMatchObject({ funktionId: null, alt: "fuhrpark_uebergabe", stand: 3 });
    expect(verantwortungAenderung({ ablaufId: "fahrzeugwechsel", funktionId: "fuhrpark_uebergabe" }, VERLAUF, LESEN)).toMatchObject({ gleich: true });
  });
  it("le serveur fait foi, pas les mots : un Ablauf au nom « Lohn » classé frei par le juge accepte toute fonction ; un Ablauf neutre classé paie refuse", () => {
    const umgekehrt = { ...LESEN, ablaeufe: LESEN.ablaeufe.map((z) => (z.ablauf_id === "monatsabschluss_lohn" ? { ...z, schutz: null, erlaubt: ALLE }
      : z.ablauf_id === "baustelle_vorbereiten" ? { ...z, schutz: "paie", erlaubt: ["einsatzleitung", "verwaltung"] } : z)) };
    expect(verantwortungAenderung({ ablaufId: "monatsabschluss_lohn", funktionId: "sicherung" }, VERLAUF, umgekehrt)).toMatchObject({ funktionId: "sicherung" });
    expect(verantwortungAenderung({ ablaufId: "baustelle_vorbereiten", funktionId: "sicherung" }, VERLAUF, umgekehrt)).toMatchObject({ abgelehnt: true });
    // liste absente pour l'Ablauf : dans le doute, rien
    const ohne = { ...LESEN, ablaeufe: LESEN.ablaeufe.map((z) => (z.ablauf_id === "baustelle_vorbereiten" ? { ...z, erlaubt: undefined } : z)) };
    expect(verantwortungAenderung({ ablaufId: "baustelle_vorbereiten", funktionId: "sicherung" }, VERLAUF, ohne)).toMatchObject({ abgelehnt: true });
  });
  it("illisible : « nicht gelesen », jamais « in Ordnung » ; Ablauf inconnu ; moteur sans ses lignes signalé", () => {
    expect(verantwortungAenderung({ ablaufId: "auslagen", funktionId: "verwaltung" }, null, LESEN)).toMatchObject({ nichtGelesen: true });
    for (const x of [null, {}, { ablaeufe: [] }, { motor: true }]) expect(verantwortungAenderung({ ablaufId: "auslagen", funktionId: "verwaltung" }, VERLAUF, x)).toMatchObject({ nichtGelesen: true });
    expect(verantwortungAenderung({ ablaufId: "gibtsnicht", funktionId: "verwaltung" }, VERLAUF, LESEN)).toMatchObject({ fehler: T.unbekannt });
    expect(verantwortungAenderung({ ablaufId: "auslagen", funktionId: "verwaltung" }, VERLAUF, { ...LESEN, motor: false })).toMatchObject({ motorFehlt: true });
  });
  it("verlaufMitVerantwortung : les deux formes de netz_verantwortung_marken ; retirer la dernière = la réponse d'hier (rien)", () => {
    const v1 = verlaufMitVerantwortung({ eskalation: { "x#1": [{ palier: "erinnerung", nach_werktagen: 1 }] } }, "auslagen", "verwaltung");
    expect(v1.eskalation).toEqual({ "x#1": [{ palier: "erinnerung", nach_werktagen: 1 }], "auslagen#verantwortung": "verwaltung", "@verantwortung": { auslagen: "verwaltung" } });
    expect(verlaufMitVerantwortung(v1, "auslagen", null).eskalation).toEqual({ "x#1": [{ palier: "erinnerung", nach_werktagen: 1 }] });
  });
});

describe("③ la carte (AN, Leitung)", () => {
  it("repliée : 0 appel ; ouverte : 1 lecture + 1 verlauf ; choix = Standard + liste blanche ; Simulieren 0 ; Übernehmen 1 ; Zurücksetzen 1", async () => {
    const p = repos();
    const m = await montiert(p);
    expect(rufe(p)).toBe(0);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    expect(p.repo.lesen).toHaveBeenCalledTimes(1);
    expect(p.verlaufRepo.verlauf).toHaveBeenCalledTimes(1);
    expect(optionen(r, "art")).toEqual(["verantwortung", "kette"]);
    setzen(r, "ablauf", "monatsabschluss_lohn"); r = zeichnen(m.el);
    expect(optionen(r, "funktion")).toEqual(["", "einsatzleitung", "personal_lohn"]);   // le cercle de l'Ablauf protégé, rien d'autre
    expect(attr(r, "data-verantwortung-schutz").length).toBe(1);
    setzen(r, "funktion", "personal_lohn"); r = zeichnen(m.el);
    const vorher = rufe(p);
    await geste(r, "simulieren").props.onClick(); r = await m.neu();
    expect(rufe(p)).toBe(vorher);
    expect(attr(r, "data-verantwortung-ergebnis").length).toBe(1);
    expect(r.allesText()).toContain("Verantwortlich · Monatsabschluss: Standard (wie bisher): Einsatzleitung ⇒ Lohnbüro");
    attr(r, "data-verantwortung-grund")[0].props.onChange({ target: { value: "Banc T17" } }); r = zeichnen(m.el);
    await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.repo.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.repo.anwenden.mock.calls[0][0];
    expect(arg.entwurf).toEqual({ art: "eskalation_verantwortung", ablauf_id: "monatsabschluss_lohn", funktion_id: "personal_lohn" });
    expect(arg.stand).toBe(0);
    expect(arg.grund).toBe("Banc T17");
    expect(arg.ergebnis).toMatchObject({ art: "eskalation_verantwortung", ablauf_id: "monatsabschluss_lohn", funktion_alt: null, funktion_neu: "personal_lohn" });
    expect(JSON.stringify(arg.ergebnis).length).toBeLessThan(4000);
    expect(r.allesText()).toContain(`${REJEU_TEXT.uebernommen} 4.`);
    await geste(r, "zuruecksetzen").props.onClick(); r = await m.neu();
    expect(r.allesText()).toContain(`${REJEU_TEXT.zurueck} 5.`);
    expect(p.repo.zurueck).toHaveBeenCalledTimes(1);
    expect(p.repo.zurueck.mock.calls[0][0]).toEqual({ version: 3, grund: "Zurückgesetzt (Version 3)" });
  });
  it("Verwerfen = 0 écriture ; « Gilt jetzt » ; moteur sans ses lignes : pas d'Übernehmen ni de Zurücksetzen", async () => {
    const p = repos({ lesen: { ...LESEN, motor: false } });
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    expect(attr(r, "data-verantwortung-motor", "fehlt").length).toBe(1);
    expect(geste(r, "zuruecksetzen")).toBeUndefined();
    setzen(r, "ablauf", "fahrzeugwechsel"); r = zeichnen(m.el);
    expect(r.allesText()).toContain("Gilt jetzt");
    setzen(r, "funktion", ""); r = zeichnen(m.el);
    await geste(r, "simulieren").props.onClick(); r = await m.neu();
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);
    expect(geste(r, "uebernehmen").props.title).toBe(T.motor);   // S38 : le refus dit pourquoi
    geste(r, "verwerfen").props.onClick(); r = await m.neu();
    expect(schreib(p)).toBe(0);
    expect(r.allesText()).toContain(REJEU_TEXT.verworfen);
  });
  it("liste illisible : « nicht gelesen », Simulieren impossible ; 42501 : gesperrt", async () => {
    let p = repos({ lesen: { fehler: "x", code: null } });
    let m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    expect(attr(r, "data-verantwortung-nicht-gelesen", "liste").length).toBe(1);
    expect(geste(r, "simulieren").props.disabled).toBe(true);
    expect(geste(r, "simulieren").props.title).toBe(T.liste_nicht_gelesen);   // S38
    abbauen(); zuruecksetzen();
    p = repos({ lesen: { fehler: "nein", code: "42501" } });
    m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    r = await m.neu();
    expect(attr(r, "data-verantwortung-gesperrt").length).toBe(1);
    expect(schreib(p)).toBe(0);
  });
  it("« Was ändern? » → « Eskalationskette » : la partie du lot G2 (juge du serveur par étape)", async () => {
    const p = repos();
    const m = await montiert(p);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    setzen(r, "art", "kette"); r = await m.neu();
    expect(attr(r, "data-kette", "teil").length).toBe(1);
    expect(p.kette.lesen).toHaveBeenCalledTimes(1);
    expect(schreib(p)).toBe(0);
  });
});

describe("④ le plan du jumeau : « avant » = la fonction lue, « après » = la proposée (les rôles : banc gleich-pglite)", () => {
  it("les marques ne changent que du côté « après » ; le rejeu tourne ; le résumé porte art / fonctions / cloches Leitung", () => {
    const v = { ...VERLAUF, eskalation: {} };
    const a = { art: "eskalation_verantwortung", ablaufId: "baustelle_vorbereiten", funktionId: "verwaltung", alt: null, schutz: null };
    const pl = laufen(verantwortungPlanSchritte(v, a));
    expect(pl.alt.verlauf.eskalation).toEqual({});
    expect(pl.neu.verlauf.eskalation).toEqual({ "@verantwortung": { baustelle_vorbereiten: "verwaltung" }, "baustelle_vorbereiten#verantwortung": "verwaltung" });
    expect(pl.alt.verlauf.vorgaenge.every((x) => x.ablauf_id === "baustelle_vorbereiten")).toBe(true);
    expect(pl.schluessel).toMatch(/\|vt:-$/);
    const lauf = (s) => rejoue(pl[s].verlauf, pl[s].einstellung, { stichtag: pl.stichtag, takt: pl.takt });
    const r = verantwortungErgebnis(pl, lauf("alt"), lauf("neu"));
    expect(r.ergebnis).toMatchObject({ art: "eskalation_verantwortung", ablauf_id: "baustelle_vorbereiten", funktion_alt: null, funktion_neu: "verwaltung",
      leitung_alt: 0, leitung_neu: 0, von: VERLAUF.von, stichtag: VERLAUF.stichtag });
    expect(leitungGlocken([{ aktion: "erinnern", ablauf_id: "x", palier: 3, rolle: "gf" }, { aktion: "erinnern", ablauf_id: "x", palier: 3, rolle: "traeger:qm" },
      { aktion: "erinnern", ablauf_id: "x", palier: 2, rolle: "vertretung:qm" }, { aktion: "erinnern", ablauf_id: "y", palier: 3, rolle: "gf" }], "x")).toEqual({ gf: 1, "traeger:qm": 1 });
  });
});

describe("⑤ la fiche porte les trois lignes du moteur à l'identique (texte à poser par A5 / A14 / A1)", () => {
  it("chaque ancre et chaque ligne de MOTOR_ZEILEN figure telle quelle dans docs/schalter/zwilling-eskalation-verantwortung-1204.md", async () => {
    const fs = await import("node:fs");
    const { MOTOR_ZEILEN } = await import("../../../lib/zwilling/__tests__/_verantwortung-motor.js");
    const fiche = fs.readFileSync("docs/schalter/zwilling-eskalation-verantwortung-1204.md", "utf8");
    expect(MOTOR_ZEILEN.length).toBe(3);
    for (const z of MOTOR_ZEILEN) { expect(fiche).toContain(`\n${z.anker}\n`); expect(fiche).toContain(`\n${z.zeile}\n`); }
  });
});
