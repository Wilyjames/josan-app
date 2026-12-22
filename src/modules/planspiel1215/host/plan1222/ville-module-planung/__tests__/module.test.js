import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { MODULE, MODULE_PLANUNG, MODULE_TERRAIN, TECHNISCH, darf } from "../module.js";
import { KANN_FEHLEN, portenBauen, NichtGelesen, teilen, torAbwarten } from "../quellen.js";
import { vereinen, heuteBefund, abwesenheitVorschau, zeitMeldungBefund } from "../befunde.js";
import { HEUTE, JETZT, bankPorten, welt } from "./_welt.js";

const lauf = async (id, { profil = "chefin", porten = bankPorten() } = {}) => { const m = MODULE.find((x) => x.id === id); return m.befund(await m.lesen({ profil, heute: HEUTE, basis: { porten, jetzt: JETZT } })); };
const hier = path.resolve(import.meta.dirname, "..");
const alles = (b) => JSON.stringify(b);

describe("K1 · les modules se comptent dans le code du jour", () => {
  // les dossiers des deux domaines (inventaire des 73 modules, C2-PLAN-PROFILE) et ce qui est né depuis (wochenplan, autopilotPlanung, zwillingMa)
  const MEINE = /^(einsatzsteuerung|bestaetigung|durchfuehrung|abwesenheit|antraege|zeitMeldung|zeitbefund|dispoteam|wochenplan|autopilotPlanung|ma|ma[A-Z-].*|zwillingMa|anforderungen|mitteilungen|bautagebuch|arbeitsunfall|geraet)$/;
  const da = readdirSync(path.resolve(hier, "../../../../../modules"), { withFileTypes: true }).filter((d) => d.isDirectory() && MEINE.test(d.name)).map((d) => d.name).filter((n) => !/^material$/.test(n));
  const mein = MODULE.flatMap((m) => m.ordner);
  it("chaque dossier du jour est à un module, une seule fois", () => { expect([...mein, ...Object.keys(TECHNISCH)].sort()).toEqual([...da].sort()); });
  it("les lignes du chapitre 6 : 7 Planung et 7 Terrain sont couvertes", () => {
    expect(MODULE_PLANUNG.map((m) => m.id)).toEqual(["einsatzsteuerung", "bestaetigung", "durchfuehrung", "zeitbefund", "zeitMeldung", "abwesenheit", "antraege", "dispoteam"]);
    expect(MODULE_TERRAIN.map((m) => m.id)).toEqual(["ma_heute", "ma_einreichen", "ma_profil", "ma_kraftstoff", "ma_fahrgemeinschaft", "ma_lesen", "anforderungen", "arbeitsunfall", "bautagebuch"]);
  });
  it("la forme commune (K3) est tenue", () => { for (const m of MODULE) { expect(m.haus).toMatch(/^prof\./); expect(m.orte).toContain(m.haus); expect(m.tut).toMatch(/\.$/); expect(typeof m.lesen).toBe("function"); expect(typeof m.befund).toBe("function"); } });
});

describe("K1 · chaque module dit ce qu'il a trouvé (monde inventé)", () => {
  it.each(MODULE.map((m) => m.id))("%s : un titre, des nombres, des cas complets", async (id) => {
    const b = await lauf(id);
    expect(b.titel || b.ruhigText).toBeTruthy(); expect(b.zahlen.length).toBeGreaterThan(0);
    for (const z of b.zeilen) { expect(z.key).toBeTruthy(); expect(z.grund).toBeTruthy(); expect(["rot", "orange", "info", "ok"]).toContain(z.ton); }
    expect(alles(b)).not.toMatch(/undefined|NaN|\[object|\.\.(?!\/)/);
  }, 30000);
  it("jamais le motif d'une absence, un montant de Vorschuss ni le texte d'un message", async () => {
    for (const m of MODULE) expect(alles(await lauf(m.id))).not.toMatch(/GEHEIMER|4711|[Kk]rank/);
  }, 60000);
  it("Einsatzsteuerung : l'absence de Dario libère deux Schichten, Ersatz proposé", async () => { const b = await lauf("einsatzsteuerung"); expect(b.pruefungen.map((p) => p.name)).toEqual(["Ersatz", "Abdeckung", "Nächste Woche", "Gewohnheit", "Neue Baustelle"]); expect(b.zeilen.some((z) => /^Vorschlag für eine neue Baustelle/.test(z.grund))).toBe(true); expect(b.pruefungen[0].ergebnis).toMatch(/^2 Schichten ohne Besetzung/); expect(b.pruefungen[3].ton).toBe("offen"); });
  it("Bestätigung : Bruno a refusé, Elif n'a pas répondu", async () => { const b = await lauf("bestaetigung"); expect(b.zeilen[0]).toMatchObject({ wer: "Bruno Test", ton: "rot" }); expect(b.zeilen.some((z) => z.wer === "Elif Test")).toBe(true); });
  it("Zeitmeldung : gemeldet contre geplant", async () => { const b = await lauf("zeitMeldung"); expect(b.zeilen[0].grund).toBe("10 Std. gemeldet, 8 Std. geplant"); });
  it("Heute : UNE prochaine action par personne, le reste en « Danach »", async () => { const b = await lauf("ma_heute"); const c = b.zeilen.filter((z) => z.wer === "Cleo Test"); expect(c).toHaveLength(1); expect(c[0].grund).toBe("Als Nächstes: Unterweisung oder Aushang lesen"); expect(c[0].warum.join()).toMatch(/Danach: Fahrt klären/); });
});

describe("K1 · nicht gelesen, droits", () => {
  it("une lecture tombée : le module lève, jamais « rien »", async () => { await expect(lauf("durchfuehrung", { porten: bankPorten(welt(), { faellt: ["ist"] }) })).rejects.toThrow(); });
  it("une partie tombée : les autres restent, le module n'est jamais dit calme", async () => { const b = await lauf("ma_lesen", { porten: bankPorten(welt(), { faellt: ["anforderungen"] }) }); expect(b.pruefungen[0]).toMatchObject({ name: "Checklisten", ton: "offen" }); expect(b.ruhig).toBe(false); expect(b.pruefungen[1].ton).toBe("rot"); });
  it("check-in non lu : la Freigabe n'est pas proposée", async () => { const w = welt(); w.antraege = []; const b = await lauf("zeitbefund", { porten: bankPorten(w, { faellt: ["sonstige"] }) }); expect(b.titel).toBe("Freigabe wartet: Check-in nicht gelesen"); expect(b.ruhig).toBe(false); });
  it("un profil sans l'écran : rien n'est lu", async () => {
    let gelesen = 0; const porten = new Proxy({}, { get: () => async () => { gelesen++; return []; } });
    for (const m of MODULE) for (const profil of ["mitarbeiter", "statistiker", ""]) if (!darf(m, { profil })) await expect(m.lesen({ profil, heute: HEUTE, basis: { porten } })).rejects.toMatchObject({ art: "recht" });
    expect(gelesen).toBe(0); expect(MODULE.filter((m) => darf(m, { profil: "mitarbeiter" }))).toHaveLength(0);
    expect(darf(MODULE.find((m) => m.id === "arbeitsunfall"), { profil: "einsatzleiter" })).toBe(false);
  });
  it("les portes réelles : une clé tombée ou absente lève, une vraie liste vide est « rien », la lecture est partagée puis relue après un échec", async () => {
    let n = 0, gefallen = true; const p = portenBauen({ stand: async () => { n++; return gefallen ? { wert: null, gefallen: "x" } : { wert: [], gefallen: null }; } });
    await expect(p.antraege()).rejects.toBeInstanceOf(NichtGelesen); gefallen = false;
    expect(await p.antraege()).toEqual([]); await p.antraege(); expect(n).toBe(2);
    let t = 0; const g = teilen({ jetzt: () => t, ms: 10 }); let r = 0; await g.lesen("a", () => ++r); t = 5; await g.lesen("a", () => ++r); t = 20; await g.lesen("a", () => ++r); expect(r).toBe(2);
  });
  it("une clé absente (jamais écrite, ou refusée à ce profil) est « nicht gelesen », jamais une liste vide ; quatre saisies facultatives peuvent manquer", async () => {
    const p = portenBauen({ stand: async () => ({ wert: null, gefallen: null }) });
    for (const k of ["qualis", "antraege", "msgs", "sonstige", "stammdaten", "verwaltung", "ln", "ist", "durchfuehrung", "conf2", "wa"]) await expect(p[k](), k).rejects.toBeInstanceOf(NichtGelesen);
    for (const k of ["conf", "erinner", "verf", "anwesen"]) expect([k, await p[k]()]).toEqual([k, {}]);
    expect(KANN_FEHLEN).toHaveLength(4);
    const b = await lauf("einsatzsteuerung", { porten: bankPorten(welt(), { faellt: ["qualis"] }) }); expect(b.ruhig).toBe(false); expect(JSON.stringify(b)).toMatch(/Abdeckung/);
  });
  it("aucune écriture : le code n'appelle que des lectures", () => { for (const d of ["module.js", "quellen.js", "befunde.js"]) expect(readFileSync(path.join(hier, d), "utf8").replace(/\/\/.*$/gm, "")).not.toMatch(/sSet|\.insert\(|\.update\(|\.upsert\(|speichern|senden\(|logEreignis/); });
});

describe("K1 · règles pures", () => {
  it("vereinen : le cas le plus grave en tête, rien d'inventé quand tout est calme", () => {
    const ruhig = { ruhig: true, ruhigText: "Alles da", titel: "x", zahlen: [], zeilen: [] };
    expect(vereinen([{ name: "A", befund: ruhig }])).toMatchObject({ ruhig: true, ruhigText: "Alles da" });
    expect(vereinen([{ name: "A", befund: ruhig }, { name: "B", nichtGelesen: "Plan: nicht gelesen" }])).toMatchObject({ ruhig: false, titel: "Nicht alles gelesen: B" });
  });
  it("Heute : sans Schicht et sans lacune → calme ; avec un maillon non lu → jamais « bereit »", () => {
    expect(heuteBefund({ heute: HEUTE }).titel).toBe("Keine Schicht in den nächsten 3 Tagen");
    const s = [{ maId: "a", name: "A", datum: HEUTE, von: "07:00", geplant: true }];
    expect(heuteBefund({ heute: HEUTE, schichten: s }).ruhig).toBe(true); expect(heuteBefund({ heute: HEUTE, schichten: s, ungelesen: ["Nachweise"] })).toMatchObject({ ruhig: false, titel: "Kein offener Schritt gefunden — nicht gelesen: Nachweise" });
  });
  it("Vorschau : une absence refusée ne compte pas ; Zeitmeldung ancienne en rouge", () => {
    expect(abwesenheitVorschau({ heute: HEUTE, antraege: [{ typ: "urlaub", status: "abgelehnt", maId: "a", von: HEUTE }] }).ruhig).toBe(true);
    expect(zeitMeldungBefund({ heute: HEUTE, antraege: [{ id: "1", typ: "reklamation", status: "offen", name: "A", von: "2026-12-10" }] }).zeilen[0].ton).toBe("rot");
  });
});

describe("vu dans la ville", () => {
  it("la porte de confirmation : attendue, jamais posée ; absente → faux (le Wochenplan dit « nicht gelesen »)", async () => {
    let tor = null; setTimeout(() => { tor = {}; }, 20);
    expect(await torAbwarten({ lesen: () => tor, schritt: 5 })).toBe(true);
    expect(await torAbwarten({ lesen: () => null, ms: 20, schritt: 5 })).toBe(false);
    expect(readFileSync(path.resolve(hier, "quellen.js"), "utf8")).not.toMatch(/setBestaetigungsTor/);
  });
  it("chaque lieu nommé a un intérieur (sinon la rue ne s'ouvrirait jamais)", async () => {
    const Z = (await import("../../../../lesen/innen/zuordnung.gen.json")).default.elemente;
    for (const m of MODULE) for (const o of [m.haus, ...m.orte]) expect([o, !!Z[o] && !Z[o].keinInneres], m.id).toEqual([o, true]);
  });
  it("Kraftstoff : une demande déposée sans plan attend devant la barrière, sans montant", async () => {
    const m = MODULE.find((x) => x.id === "ma_kraftstoff");
    const K = await import("../../../../../zwillingRegler/verhalten/kraftstoffZwilling.js");
    const anfragen = [{ id: "a1", status: "eingereicht", name: "Muster Eins" }, { id: "a2", status: "abgeschlossen", name: "Muster Zwei" }, { id: "a3", status: "eingereicht", geloescht: true }];
    const b = m.befund({ d: { anfragen, wochen: [], schwelleProzent: 10 }, _b: K.kraftstoffBefund, _g: K.anfrageGegenPlan });
    expect(b.zeilen.map((z) => [z.key, z.ton])).toEqual([["a1", "orange"]]); expect(b.ruhig).toBe(false); expect(JSON.stringify(b.zeilen)).not.toMatch(/€/);
  });
});
