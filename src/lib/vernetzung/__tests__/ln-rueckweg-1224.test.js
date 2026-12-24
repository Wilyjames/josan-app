// ============================================================
//  A1 (24.12.2026) — famille B du relevé des plafonds, domaine ln : douze gestes reçoivent leur Rückgängig.
//  Aller-retour PAR LES VRAIES PORTES sur un magasin en mémoire : écrit → défait → l'état d'avant, à l'identique (l'auteur excepté là où le résultat
//  d'un ordre ne porte pas de nom : il devient la personne qui remet). Puis : une main plus récente n'est jamais écrasée. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { M } = vi.hoisted(() => ({ M: { kv: {}, glocken: [], spur: [] } }));
vi.mock("../../storage.js", async (orig) => { const o = await orig(); const klon = (x) => (x == null ? x : structuredClone(x));
  return { ...o, dualSchreiben: () => false, frischGelesen: () => true, sGet: async (k, d) => klon(k in M.kv ? M.kv[k] : d), sSet: async (k, v) => { M.kv[k] = klon(v); return true; },
    seriellesRepository: (_k, roh, { wache } = {}) => { M.wachen = [...(M.wachen || []), wache]; return roh; } }; });
vi.mock("../../verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { M.spur.push(e); } }));
vi.mock("../../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: { sende: async (n) => { M.glocken.push(["da", n.id || n.typ]); }, zurueckziehen: async (id) => { M.glocken.push(["weg", id]); }, zurueckziehenAlle: async (ids) => { for (const id of ids) M.glocken.push(["weg", id]); } } }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/ln.js";
import { INZWISCHEN } from "../../../modules/ln/rueckweg1224.js";

const T = "21.12-27.12.26", K0 = `${T}|0|0`, K1 = `${T}|0|1`, BOX = `${T}|0|box`;
const AN = "2026-12-01T08:00:00.000Z";
const basis = () => ({
  "state:lnklaerung": [{ id: "k1", ref: { weekTag: T, bi: 0, tag: 1 }, baustelle: "Halle", frage: "Wer?", dateien: [], von: "A", status: "beantwortet", antwort: "Ich", antwortVon: "B", antwortTs: AN, entscheidung: null, entschiedenVon: null, abschlussTs: null, createdAt: AN }],
  "state:ln_postfach": { kwAbschluesse: [{ id: "kwa:2026-KW50", kw: "2026-KW50", jahr: 2026, woche: 50, am: AN, von: "A", grund: null, ausnahmen: [], mitAusnahmen: false, wiedereroeffnetAm: null, wiedereroeffnetVon: null, wiedereroeffnetGrund: null }],
    prioritaeten: { a1: { aufgabeId: "a1", stufe: "hoch", grund: "g", von: "A", am: AN } }, erwartungen: [{ id: "e1", sid: "s1", art: "bestaetigt", datum: "2026-12-21", baustelleKey: "halle", am: AN, von: "A", grund: "g" }] },
  "state:lnanfragen": [{ id: "q1", key: "b1", tag: T, bi: 0, titel: "Halle", empfaenger: [{ id: "m1" }], status: "offen", mahnungen: 0, createdAt: AN }],
  "state:ln": { [K0]: { st: "digital", phase: "entwurf", phaseVon: "A", phaseTs: AN, phaseGrund: null, fileId: "f" }, [BOX]: { typ: "vorschlag", bestaetigt: true, von: "2026-12-21", bis: "2026-12-22", vonD: 0, bisD: 1, tage: [0, 1], akteur: "A", ts: AN, baustelle: "Halle" } },
  "state:erloeszuordnung": { [K0]: { nr: "R-1", nrs: ["R-1", "R-2"], von: "A", ts: AN }, [K1]: { nr: "R-3", von: "A", ts: AN } },
  "state:rechnungzuordnung": { [`${T}|0`]: { nr: "R-7", betrag: 10, bestaetigt: true, manuell: true, zeitraum: true, zr_von: "2026-12-01", zr_bis: "2026-12-05", von: "A", ts: AN } },
});
const ohneAutor = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === "von" && typeof v === "string" && !/^\d{4}-/.test(v)) || k === "phaseVon" ? undefined : v));
beforeEach(() => { M.kv = basis(); M.glocken = []; M.spur = []; _bancGestenLeeren(); registrieren(); });

/** [geste, ctx, clé du magasin, écrasement d'une main plus récente] */
const FAELLE = [
  ["ln.ln.klaerung.klaerungFragen", { ref: `${T}|0|2`, baustelle: "Halle", frage: "Wann?" }, "state:lnklaerung", (s) => { s[s.length - 1].antwort = "Morgen"; s[s.length - 1].status = "beantwortet"; }],
  ["ln.ln.klaerung.klaerungAbschliessen", { id: "k1", entscheidung: "gilt" }, "state:lnklaerung", (s) => { s[0].abschlussTs = "2030-01-01T00:00:00.000Z"; }],
  ["ln.ln.postfachWoche.postfachPrioritaetSetzen", { aufgabeId: "a1", stufe: "normal" }, "state:ln_postfach", (s) => { s.prioritaeten.a1.am = "2030-01-01T00:00:00.000Z"; }],
  ["ln.ln.postfachWoche.postfachKwOeffnen", { kw: "2026-KW50" }, "state:ln_postfach", (s) => { s.kwAbschluesse.push({ kw: "2026-KW50", wiedereroeffnetAm: null }); }],
  ["ln.ln.anfordern.lnAnfordern", { key: "b2", tag: T, bi: "1", titel: "Halle", empfaenger: "m1, m2" }, "state:lnanfragen", (s) => { s[s.length - 1].mahnungen = 1; }],
  ["ln.ln.anfordern.lnAnfordern", { key: "b1", tag: T, bi: "0", titel: "Halle", empfaenger: "m1" }, "state:lnanfragen", (s) => { s[0].status = "erledigt"; }],
  ["ln.ln.anfordern.anfrageErledigen", { key: "b1" }, "state:lnanfragen", (s) => { s.push({ id: "q2", key: "b1", status: "offen" }); }],
  ["ln.ln.dossierPhase.phaseZuruecknehmen", { key: K0 }, "state:ln", (s) => { s[K0].phase = "geprueft"; }],
  ["ln.ln.erloes.erloesEntfernen", { keys: `${K0},${K1}`, baustelle: "Halle", nr: "" }, "state:erloeszuordnung", (s) => { s[K0] = { nr: "R-9" }; }],
  ["ln.ln.erloes.erloesEntfernen", { keys: K0, baustelle: "Halle", nr: "R-1" }, "state:erloeszuordnung", (s) => { delete s[K0]; }],
  ["ln.ln.zeitraum.boxZuordnungAufheben", { tag: T, bi: "0", rolle: "lnb" }, "state:ln", (s) => { s[BOX].bestaetigt = true; }],
  ["ln.ln.rechnung.rechnungAufheben", { key: `${T}|0`, baustelle: "Halle", nr: "R-7" }, "state:rechnungzuordnung", (s) => { s[`${T}|0`] = { nr: "R-8", ts: "x" }; }],
  ["ln.ln.rechnungBestaetigen.rechnungAufheben", { key: `${T}|0`, baustelle: "Halle", nr: "R-7" }, "state:rechnungzuordnung", (s) => { s[`${T}|0`] = { nr: "R-8", ts: "x" }; }],
];

describe("ln · douze gestes, écrit → défait → l'état d'avant", () => {
  it.each(FAELLE)("%s %o", async (id, ctx, key, fremd) => {
    const g = gesteVon(id); expect(gesteDeckel(g), id).toBe(4); expect(g.deckelGrund).toBeNull();
    const davor = M.kv[key], e = g.entwurf(ctx), erg = JSON.parse(JSON.stringify(await g.ausfuehren(e, {})));
    expect(M.kv[key]).not.toEqual(davor);
    expect(Object.values(erg).every((v) => v === null || ["string", "number", "boolean"].includes(typeof v)), "le serveur ne garde que des valeurs simples").toBe(true);
    expect(JSON.stringify(erg)).not.toMatch(/"von\\?":\\?"A\\?"|phaseVon/);
    const danach = structuredClone(M.kv[key]);
    fremd(M.kv[key]); const verstellt = structuredClone(M.kv[key]);
    await expect(g.rueckgaengig(e, {}, erg), "une main plus récente").rejects.toThrow(INZWISCHEN); expect(M.kv[key]).toEqual(verstellt);
    M.kv[key] = danach; const n = M.spur.length;
    await g.rueckgaengig(e, {}, erg);
    expect(ohneAutor(M.kv[key])).toEqual(ohneAutor(davor));
    expect(M.spur.length, "le retour est au Verlauf").toBeGreaterThan(n);
  });
  it("Erwartung : le retrait repart par la confirmation, avec sa date et sa Baustelle (l'histoire garde les trois lignes)", async () => {
    const g = gesteVon("ln.ln.postfachWoche.postfachErwartungZuruecknehmen"), e = g.entwurf({ sid: "s1" }), erg = await g.ausfuehren(e, {}); expect(gesteDeckel(g)).toBe(4);
    await new Promise((r) => setTimeout(r, 5)); await g.rueckgaengig(e, {}, erg);
    const l = M.kv["state:ln_postfach"].erwartungen; expect(l.map((x) => x.art)).toEqual(["bestaetigt", "zurueckgenommen", "bestaetigt"]); expect(l[2]).toMatchObject({ sid: "s1", datum: "2026-12-21", baustelleKey: "halle" });
  });
  it("rien d'écrit → rien à défaire ; sans motif, aucune porte n'écrit", async () => {
    for (const id of ["ln.ln.rechnung.rechnungAufheben", "ln.ln.erloes.erloesEntfernen", "ln.ln.klaerung.klaerungAbschliessen", "ln.ln.anfordern.anfrageErledigen"]) await expect(gesteVon(id).rueckgaengig({}, {}, {}), id).rejects.toThrow(INZWISCHEN);
    const m = await import("../../../modules/ln/rueckweg1224.js");
    for (const r of ["klaerungRueckweg", "postfachRueckweg", "anfrageRueckweg", "dossierRueckweg", "erloesRueckweg"]) for (const [n, f] of Object.entries(m[r])) await expect(f({}), n).rejects.toThrow(/Grund ist Pflicht/);
  });
  it("les cloches : la demande neuve sonne chez chaque destinataire, son retour les éteint", async () => {
    const g = gesteVon("ln.ln.anfordern.lnAnfordern"), e = g.entwurf({ key: "b9", tag: T, bi: "0", titel: "Halle", empfaenger: "m1, m2" }), erg = await g.ausfuehren(e, {});
    await g.rueckgaengig(e, {}, erg); const q = (x) => M.glocken.filter((y) => y[0] === x).map((y) => y[1].split(":").pop()); expect(q("da")).toEqual(["m1", "m2"]); expect(q("weg")).toEqual(["m1", "m2"]);
  });
});
