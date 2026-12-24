// ============================================================
//  n°105 · LOT 13 · concept:v2_dossier_phasen_1220 (compte 3, 20.12.2026) — concept §14.2 « Cycle de vie ».
//  ① pur : 14 nœuds, flèches du schéma ; phaseAbgeleitet (phase stockée + statut de l'ordre + mesures) ; lebenszyklus (la note
//     du journal ne l'emporte que si elle prolonge les données) ; erreichbar ;
//  ② clé AUS (absente, « aus », « AN », « true », objet, lecteur qui lève) : phaseNotieren / phasenLesen n'appellent rien ;
//     phasenZeile = "" ; l'écran d'exécution = la RÉFÉRENCE (clé absente) : arbre, texte et journal des appels identiques ;
//  ③ clé AN : une lecture du journal au chargement (pas une par ligne) ; la ligne « Lebenszyklus » ; journal absent (42883)
//     → « Journal: nicht gespeichert » ; une note : flèche permise seulement, aucun texte libre ; migration absente → nicht_gespeichert ;
//  ④ la migration écrite (texte) : flèches SQL = UEBERGAENGE ; table des dossiers non touchée ; inverse ;
//  ⑤ plan.js, fiche, inventaire des écritures.
//  Données INVENTÉES. Joué en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { AUSFUEHRUNG_SCHALTER } from "../../ansicht/ausfuehrung/schalter.js";
import { SPEICHER_SCHALTER, PHASEN_SCHALTER, phasenAn, LEBENSZYKLUS, UEBERGAENGE, darfUebergehen, phaseAbgeleitet, lebenszyklus, erreichbar, phaseNotieren, phasenLesen } from "../speicher.js";
import { phasenZeile } from "../../ansicht/ausfuehrung/phasen1220.js";
import { V2Ausfuehrung } from "../../ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { AUSFUEHRUNGS_WEGE } from "../../ausfuehrung/einAusfuehrer.js";

afterEach(() => abbauen());
const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER];
const karte = (an) => (k) => an.includes(k);
const AUS = karte(BASIS);
const AN = karte([...BASIS, PHASEN_SCHALTER]);
const variante = (w) => (k) => (k === PHASEN_SCHALTER ? w : BASIS.includes(k));
const LEVE = (k) => { if (k === PHASEN_SCHALTER) throw new Error("illisible"); return BASIS.includes(k); };
const AUS_VARIANTEN = [...["aus", "AUS", "", "AN", "true", { an: true }, undefined].map(variante), LEVE];

const grund = { phase: "entschieden", mandat: { ziel: "Schicht B besetzt" }, entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: {}, fehlendeLesung: [] }, verlauf: [], effekt: "wartet_ja", gewaehlt: "o1" };
const D = (n, o) => ({ ...grund, id: `ent-000000000000000${n}`, objekt: "Baustelle B-7", optionen: [{ id: "o1", name: "Bett A" }], ...o });
const D_OFFEN = D(1, { phase: "gespeichert", effekt: null, gewaehlt: null, entschieden_am: null });
const D_WARTET = D(2, { auftrag: { id: "a2", geste: "u.bett", status: "wartet_ja" } });
const D_FEHLER = D(3, { auftrag: { id: "a3", geste: "u.bett", status: "fehler" } });
const D_AUS = D(4, { auftrag: { id: "a4", geste: "u.bett", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z" } });
const D_WEG = D(5, { phase: "verworfen", effekt: null, gewaehlt: null, grund: "nicht nötig" });
const ALLE = [D_OFFEN, D_WARTET, D_FEHLER, D_AUS, D_WEG];
const gesteVon = () => ({ id: "u.bett", text: "Bett anfragen" });

function welt({ journal = { fehler: true, code: "42883" } } = {}) {
  const aufrufe = [];
  const dienste = {
    rpc: async (name, args) => { aufrufe.push(name); if (name === "zwilling_entscheidungen_lesen") return ALLE.map((d) => ({ ...d })); if (name === "zwilling_entscheidung_phasen_lesen") return typeof journal === "function" ? journal(args) : journal; return { fehler: true, code: "42883" }; },
    gesteVon, ja: async () => ({ lief: true }), nein: async () => ({ lief: true }), rueckgaengig: async () => ({ lief: true }), auftragLesen: async () => null,
  };
  return { dienste, aufrufe };
}
const bild = (r) => JSON.stringify(r.alle.map((k) => [k.tag, Object.entries(k.props || {}).filter(([p, v]) => p !== "children" && ["string", "number", "boolean"].includes(typeof v)).sort(([a], [b]) => (a < b ? -1 : 1)), r.text(k)]));
async function szene(k, opt) {
  const w = welt(opt);
  const el = createElement(V2Ausfuehrung, { dienste: w.dienste, karte: k, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  const out = { bild: bild(r), text: r.allesText(), aufrufe: w.aufrufe };
  abbauen();
  return out;
}

describe("① pur : le schéma §14.2", () => {
  it("14 nœuds dans l'ordre du concept ; chaque flèche mène à un nœud connu ; Abgeschlossen = fin", () => {
    expect(Object.keys(LEBENSZYKLUS)).toEqual(["uebung", "variante_gespeichert", "vorgeschlagen", "genehmigt", "abgelehnt_abgelaufen", "revalidierung", "aenderung_erkannt", "neue_entscheidung", "in_ausfuehrung", "teilweise", "wiederaufnehmen", "ausgefuehrt", "geprueft", "abgeschlossen"]);
    expect([...UEBERGAENGE.keys()].sort()).toEqual(Object.keys(LEBENSZYKLUS).sort());
    for (const [, nach] of UEBERGAENGE) for (const n of nach) expect(Object.keys(LEBENSZYKLUS)).toContain(n);
    expect(UEBERGAENGE.get("abgeschlossen")).toEqual([]);
    expect(darfUebergehen("genehmigt", "revalidierung")).toBe(true);
    expect(darfUebergehen("abgeschlossen", "uebung")).toBe(false);
    expect(darfUebergehen("x", "uebung")).toBe(false);
    for (const p of Object.keys(LEBENSZYKLUS)) if (p !== "uebung") expect(erreichbar("uebung", p), p).toBe(true);   // tout nœud se rejoint depuis l'exercice
    expect(erreichbar("abgeschlossen", "uebung")).toBe(false);
  });
  it("phaseAbgeleitet : stockée + ordre + mesures ; non lu → null", () => {
    expect(phaseAbgeleitet(D_OFFEN)).toBe("variante_gespeichert");
    expect(phaseAbgeleitet(D_WEG)).toBe("abgelehnt_abgelaufen");
    expect(phaseAbgeleitet(D_WARTET)).toBe("vorgeschlagen");
    expect(phaseAbgeleitet(D_FEHLER)).toBe("wiederaufnehmen");
    expect(phaseAbgeleitet(D_AUS)).toBe("ausgefuehrt");
    expect(phaseAbgeleitet(D_AUS, { messungen: [{ id: "m1" }] })).toBe("geprueft");
    expect(phaseAbgeleitet(D(6, { effekt: "nichts" }))).toBe("ausgefuehrt");
    expect(phaseAbgeleitet(D(7, { auftrag: { status: "rueckgaengig" } }))).toBe("abgeschlossen");
    expect(phaseAbgeleitet(D(8, { auftrag: null }))).toBe(null);
    expect(phaseAbgeleitet(D(9, { phase: "???" }))).toBe(null);
    expect(phaseAbgeleitet(null)).toBe(null);
  });
  it("lebenszyklus : la note prolonge les données → elle ; sinon les données, avec « widerspruch »", () => {
    expect(lebenszyklus(D_AUS, { notiert: [{ phase: "geprueft" }] })).toEqual({ phase: "geprueft", text: "Ergebnis geprüft", quelle: "notiert", widerspruch: false });
    expect(lebenszyklus(D_WARTET, { notiert: [{ phase: "revalidierung" }] }).phase).toBe("revalidierung");   // atteignable depuis « vorgeschlagen »
    expect(lebenszyklus(D_AUS, { notiert: [{ phase: "vorgeschlagen" }] })).toEqual({ phase: "ausgefuehrt", text: "Ausgeführt", quelle: "abgeleitet", widerspruch: true });
    expect(lebenszyklus(D_AUS, { notiert: [{ phase: "inconnu" }] }).quelle).toBe("abgeleitet");
    expect(lebenszyklus(D(8, { auftrag: null }))).toEqual({ phase: null, text: "nicht gelesen", quelle: null, widerspruch: false });
  });
});

describe("② clé AUS : rien appelé, l'écran à l'octet", () => {
  it("phasenAn / phasenZeile / phaseNotieren / phasenLesen : AUS sur chaque variante, aucun appel", async () => {
    const rpc = vi.fn();
    expect(phasenAn(AN)).toBe(true);
    expect(phasenAn(karte([PHASEN_SCHALTER]))).toBe(false);   // sans le dossier stocké
    for (const k of [AUS, ...AUS_VARIANTEN]) {
      expect(phasenAn(k)).toBe(false);
      for (const d of ALLE) expect(phasenZeile(k, d, { journal: {} })).toBe("");
      expect(await phaseNotieren(D_AUS, "geprueft", { rpc, karte: k })).toEqual({ lief: false, grund: "aus" });
      expect(await phasenLesen([D_AUS.id], { rpc, karte: k })).toEqual({ lief: false, grund: "aus" });
    }
    expect(rpc).not.toHaveBeenCalled();
  });
  it("l'écran d'exécution : arbre, texte et appels = la référence (clé absente)", async () => {
    const v = await szene(AUS);
    expect(v.text).toContain("Baustelle B-7");
    expect(v.aufrufe).not.toContain("zwilling_entscheidung_phasen_lesen");
    for (const k of AUS_VARIANTEN) expect(await szene(k)).toEqual(v);
  });
  it("le texte de l'écran : seulement les lignes marquées « phasen1220 » (4)", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx"), "utf8");
    expect(s.split("\n").filter((l) => l.includes("/*phasen1220*/"))).toHaveLength(4);
  });
});

describe("③ clé AN", () => {
  it("une seule lecture du journal au chargement ; la ligne « Lebenszyklus » par dossier ; journal absent → nicht gespeichert", async () => {
    const v = await szene(AN);
    expect(v.aufrufe.filter((x) => x === "zwilling_entscheidung_phasen_lesen")).toHaveLength(1);
    expect(v.text).toContain("Lebenszyklus: Entscheidung vorgeschlagen · als Nächstes möglich: Genehmigung erteilt, Abgelehnt oder abgelaufen · Journal: nicht gespeichert");
    expect(v.text).toContain("Lebenszyklus: Wiederaufnehmen");
    expect(v.text).toContain("Lebenszyklus: Ausgeführt · als Nächstes möglich: Ergebnis geprüft, Abgeschlossen oder korrigiert");
    const ref = await szene(AUS);
    expect(v.aufrufe.filter((x) => x !== "zwilling_entscheidung_phasen_lesen")).toEqual(ref.aufrufe);
  });
  it("journal lu : la note qui prolonge l'emporte", async () => {
    const v = await szene(AN, { journal: { [D_AUS.id]: [{ phase: "geprueft", am: "2026-12-19T08:00:00Z" }] } });
    expect(v.text).toContain("Lebenszyklus: Ergebnis geprüft · als Nächstes möglich: Abgeschlossen oder korrigiert");
    expect(v.text).not.toContain("Journal: nicht gespeichert");
  });
  it("phaseNotieren : flèche permise seulement ; aucun texte libre ; migration absente → nicht_gespeichert ; hors bureau → rien", async () => {
    const rufe = [];
    const rpc = async (n, a) => { rufe.push([n, a]); return { id: a.p_id, phase: a.p_nach }; };
    expect(await phaseNotieren(D_AUS, "vorgeschlagen", { rpc, karte: AN })).toEqual({ lief: false, grund: "nicht_erlaubt", von: "ausgefuehrt" });
    expect(await phaseNotieren(D_AUS, "inconnu", { rpc, karte: AN })).toEqual({ lief: false, grund: "phase_unbekannt" });
    expect(rufe).toEqual([]);
    expect(await phaseNotieren(D_AUS, "geprueft", { rpc, karte: AN })).toEqual({ lief: true, dossier: { id: D_AUS.id, phase: "geprueft" } });
    expect(rufe).toEqual([["zwilling_entscheidung_phase_notieren", { p_id: D_AUS.id, p_von: "ausgefuehrt", p_nach: "geprueft" }]]);
    expect(await phaseNotieren(D_AUS, "geprueft", { rpc: async () => ({ fehler: true, code: "42883" }), karte: AN })).toEqual({ lief: false, grund: "nicht_gespeichert", code: "42883" });
    expect(await phaseNotieren(D_AUS, "geprueft", { rpc: async () => ({ fehler: true, code: "PT409" }), karte: AN })).toEqual({ lief: false, grund: "server", code: "PT409" });
    expect(await phaseNotieren(D_AUS, "geprueft", { rpc, karte: AN, buero: false })).toEqual({ lief: false, grund: "kein_recht" });
    expect(await phaseNotieren(D_AUS, "geprueft", { rpc, karte: AN, akteur: { rolle: "mitarbeiter", drole: "mitarbeiter" } })).toEqual({ lief: false, grund: "nicht_buero" });
    expect(rufe).toHaveLength(1);
  });
  it("phasenLesen : liste vide → rien appelé ; réponse illisible → je: null", async () => {
    const rpc = vi.fn(async () => ({ fehler: true, code: "42883" }));
    expect(await phasenLesen([], { rpc, karte: AN })).toEqual({ lief: true, je: {} });
    expect(rpc).not.toHaveBeenCalled();
    expect(await phasenLesen([D_AUS.id], { rpc, karte: AN })).toEqual({ lief: false, grund: "server", code: "42883", je: null });
    expect(await phasenLesen([D_AUS.id], { rpc: async () => [], karte: AN })).toMatchObject({ lief: false, je: null });
  });
});

describe("④ la migration écrite (texte ; PGlite : banc -pglite, NON PROUVÉ sous la garde n°46)", () => {
  const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
  const ALLER = fs.readFileSync(path.join(B, "concept-v2-dossier-phasen-1220.sql"), "utf8");
  const INV = fs.readFileSync(path.join(B, "concept-v2-dossier-phasen-1220_inverse.sql"), "utf8");
  const code = ALLER.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  it("les flèches SQL = UEBERGAENGE, les nœuds SQL = LEBENSZYKLUS", () => {
    const ab = code.indexOf("v2_dossier_phasen_pfeil(p_von text"); const sql = [...code.slice(ab, code.indexOf("$$;", ab)).matchAll(/\('([a-z_]+)', '([a-z_]+)'\)/g)].map((m) => `${m[1]}>${m[2]}`).sort();
    const js = [...UEBERGAENGE].flatMap(([v, n]) => n.map((x) => `${v}>${x}`)).sort();
    expect(sql).toEqual(js);
    const knoten = code.match(/check \(von in \(([^)]*)\)\)/)[1].match(/'([a-z_]+)'/g).map((x) => x.slice(1, -1));
    expect(knoten).toEqual(Object.keys(LEBENSZYKLUS));
  });
  it("aller : ni DELETE ni DROP ; la table des dossiers n'est pas modifiée ; RLS ; aucun texte libre ; inverse", () => {
    expect(code).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/alter table public\.zwilling_entscheidungen\b/);
    expect(code).not.toMatch(/function public\.zwilling_entscheidung(_speichern|_entscheiden|_verwerfen|en_lesen)\(/);
    expect(code).toContain("alter table public.zwilling_entscheidung_phasen enable row level security;");
    expect(code).not.toMatch(/\bgrund\b|\bnotiz\b|\btext\b\s*,?\s*$/m);
    for (const s of ["drop table if exists public.zwilling_entscheidung_phasen;", "drop function if exists public.zwilling_entscheidung_phase_notieren(text, text, text);", "drop function if exists public.zwilling_entscheidung_phasen_lesen(text[]);"]) expect(INV).toContain(s);
    // en production depuis, rangé dans supabase/ le 24.12.2026 : le fichier rangé porte le texte écrit, sans un mot changé ; aucun autre fichier du lot
    expect(fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /phasen_1220|dossier_phasen/.test(f))).toEqual(["20261220700100_v2_dossier_phasen_1220.sql"]);
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261220700100_v2_dossier_phasen_1220.sql"), "utf8")).toContain(ALLER);
  });
});

describe("⑤ plan, fiche, inventaire", () => {
  it("une ligne dans pilot/plan.js ; une fiche ; l'écriture inscrite à l'inventaire de l'exécuteur unique", () => {
    const plan = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${PHASEN_SCHALTER}"`))).toHaveLength(1);
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/concept-v2-dossier-phasen-1220.md"))).toBe(true);
    expect(AUSFUEHRUNGS_WEGE.filter((w) => w.aufruf === "zwilling_entscheidung_phase_notieren")).toHaveLength(1);
  });
});
