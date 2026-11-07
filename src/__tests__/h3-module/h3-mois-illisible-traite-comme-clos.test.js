// ============================================================
//  H3 · contrôle de la prod (06.11.2026), ajout du coordinateur au lot H3 —
//  TROIS PORTES DE GESTE, MÊME GARDE DU MOIS CLOS QUE FG:57, FAIL-OPEN :
//    · durchfuehrung/repository.js `korrekturKontext` ;
//    · zeitbefund/repository.js `abschlussKontext` ;
//    · ln/dossierRepository.js `monatGeschlossen`.
//  Avant : quand la lecture du Monatsabschluss tombait (`sGet` ne jette pas :
//  repli `{}`), le mois passait pour OUVERT, et une correction d'un mois payé
//  passait sans le droit de corriger ni motif.
//  Décision (b) du coordinateur : « inconnu » applique AUX GESTES la règle du
//  mois clos — le rôle et un motif, exactement comme pour un mois fermé ; un
//  geste sans le droit est refusé, rien n'est écrit ; et le message dit la
//  vérité (« nicht lesbar … wie geschlossen behandelt »), jamais « geschlossen ».
//  Et le chemin normal : un mois OUVERT, bien lu, ne change pas.
//  Ce banc ne parle à aucun serveur : un faux `window.storage` (mode équipe),
//  `supabase` simulé. Données inventées.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (name, args) => { (globalThis.__H3_RPC ||= []).push([name, args]); return { then: (ok) => ok({ data: null, error: null }) }; },   // H3 · tour 3 : les lignes de Verlauf se lisent ici
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { ABSCHLUSS_KEY, abschlussRepository } = await import("../../modules/abschluss/repository.js");
const { durchfuehrungRepository, korrekturKontext } = await import("../../modules/durchfuehrung/repository.js");
const { zeitbefundRepository } = await import("../../modules/zeitbefund/repository.js");
const { lnDossierRepository } = await import("../../modules/ln/dossierRepository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");

const SERVER = new Map();
let GESCHRIEBEN = [];
let KAPUTT_LESEN = new Set();
let ABGELAUFEN = new Set();
let echterWindow;
const UNLESBAR = /nicht lesbar.*wie geschlossen behandelt/;
const NICHT_GESCHLOSSEN = /ist geschlossen/;

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT_LESEN = new Set(); ABGELAUFEN = new Set();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        if (KAPUTT_LESEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
        if (ABGELAUFEN.has(key)) throw Object.assign(new Error("invalid authentication credentials"), { status: 401 });
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
});
afterEach(() => {
  globalThis.window = echterWindow; setVerlaufAkteur(null); sitzungWiederDa();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
});

// ------------------------------------------------------------
const GESTE = (zusatz = {}) => ({
  tag: "2026-08-31", name: "Marek Essai", maId: "m98",
  schichtKey: "B01|2026-09-03|22:00-06:00", status: "durchgefuehrt",
  akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter", baustelle: "B01",
  datumLabel: "03.09.", schichtDatum: "2026-09-03", ...zusatz,
});
describe("H3 · durchfuehrung `korrekturKontext` — mois illisible traité comme clos", () => {
  it("① Monatsabschluss illisible : la règle du mois clos s'applique, le message dit « illisible »", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const k = await korrekturKontext({ schichtDatum: "2026-09-03", rolle: "einsatzleiter", notiz: "" });
    expect(k, "la question se pose").toBeTruthy();
    expect(k.erlaubt, "sans motif : refus").toBe(false);
    expect(k.fehler.join(" · ")).toMatch(UNLESBAR);
  });
  it("① le geste sans motif est refusé, rien n'est écrit", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const e = await durchfuehrungRepository.setzen(GESTE()).then(() => null, (x) => x);
    expect(e, "refusé").toBeTruthy();
    expect(String(e.message)).toMatch(UNLESBAR);
    expect(String(e.message)).not.toMatch(NICHT_GESCHLOSSEN);
    expect(GESCHRIEBEN.filter((k) => /durchfuehrung/.test(k)), "rien n'est écrit").toEqual([]);
  });
  it("① la porte du Monatsabschluss elle-même jette : même règle, même message", async () => {
    const spion = vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValueOnce(new Error("Netzabbruch (Bank)"));
    try {
      const k = await korrekturKontext({ schichtDatum: "2026-09-03", rolle: "einsatzleiter", notiz: "" });
      expect(k && k.erlaubt).toBe(false);
      expect(k.fehler.join(" · ")).toMatch(UNLESBAR);
    } finally { spion.mockRestore(); }
  });
  it("① avec le droit ET un motif, le geste passe (comme dans un mois clos)", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const k = await korrekturKontext({ schichtDatum: "2026-09-03", rolle: "einsatzleiter", notiz: "Nachtrag belegt" });
    expect(k && k.erlaubt).toBe(true);
  });
  it("témoin : mois OUVERT, bien lu → rien ne change (pas de question, le geste passe)", async () => {
    expect(await korrekturKontext({ schichtDatum: "2026-09-03", rolle: "einsatzleiter", notiz: "" })).toBe(null);
    const r = await durchfuehrungRepository.setzen(GESTE());
    expect(r && r.st).toBe("durchgefuehrt");
  });
});

// ------------------------------------------------------------
const TAG = "28.09-04.10.26";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const EL = { akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" };
const eintrag = () => ({ ort: ORT, sid: `${TAG}|0|0|0`, tag: "2026-09-28",
  person: { name: "Selin Aydemir (erfunden)" }, von: "06:00", bis: "14:00", planNetto: 480 });
describe("H3 · zeitbefund `abschlussKontext` — mois illisible traité comme clos", () => {
  it("② Monatsabschluss illisible : la ligne sans motif est écartée (comme dans un mois clos), rien n'est écrit, le motif dit « illisible »", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    // `kastenNachPlan` ne lève pas sur un mois clos : il ÉCARTE la ligne et dit pourquoi (`uebersprungen`).
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege: [eintrag()], ...EL }).catch((x) => ({ fehler: x }));
    const text = JSON.stringify((r && r.uebersprungen) || []) + String((r && r.fehler && r.fehler.message) || "");
    expect(text, "écartée, et dit pourquoi").toMatch(UNLESBAR);
    expect(text).not.toMatch(NICHT_GESCHLOSSEN);
    expect(GESCHRIEBEN.filter((k) => /zeitbefund|state:ist/.test(k)), "rien n'est écrit").toEqual([]);
  });
  it("témoin : mois OUVERT, bien lu → le geste passe comme avant", async () => {
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege: [eintrag()], ...EL });
    expect(GESCHRIEBEN.some((k) => /zeitbefund|state:ist/.test(k))).toBe(true);
  });
});

// ------------------------------------------------------------
const KEY = "28.09-04.10.26|0|1";   // mardi 29.09.2026 → 2026-09
const LNB = { akteur: "Probe Pruefer", rolle: "lnb" };
describe("H3 · ln dossier `monatGeschlossen` — mois illisible traité comme clos", () => {
  beforeEach(() => { setVerlaufAkteur({ name: LNB.akteur, drole: LNB.rolle }); });
  it("③ Monatsabschluss illisible : phaseSetzen refuse, rien n'est écrit, le message dit « illisible »", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const e = await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...LNB }).then(() => null, (x) => x);
    const text = String((e && e.message) || "");
    expect(text).toMatch(UNLESBAR);
    expect(text).not.toMatch(NICHT_GESCHLOSSEN);
    expect(GESCHRIEBEN.filter((k) => k === "state:ln"), "rien n'est écrit").toEqual([]);
  });
  it("③ phaseZuruecknehmen aussi", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const e = await lnDossierRepository.phaseZuruecknehmen({ key: KEY, grund: "Probe", ...LNB }).then(() => null, (x) => x);
    expect(String((e && e.message) || "")).toMatch(UNLESBAR);
  });
  it("témoin : mois OUVERT, bien lu → phaseSetzen passe comme avant", async () => {
    await lnDossierRepository.phaseSetzen({ key: KEY, phase: "entwurf", ...LNB });
    expect(GESCHRIEBEN).toContain("state:ln");
  });
});

// ------------------------------------------------------------
//  Tour 2 de la relecture H3 — scénarios repris des bancs adverses.
// ------------------------------------------------------------
describe("H3 · tour 2 — session expirée (401) : seul `frischGelesen` porte le fait, la porte refuse quand même", () => {
  it("④ korrekturKontext : 401 sur le Monatsabschluss → question posée, refus « illisible »", async () => {
    ABGELAUFEN.add(ABSCHLUSS_KEY);
    const k = await korrekturKontext({ schichtDatum: "2026-09-03", rolle: "einsatzleiter", notiz: "" });
    expect(k && k.erlaubt).toBe(false);
    expect(k.fehler.join(" · ")).toMatch(UNLESBAR);
  });
});
describe("H3 · tour 2 — le geste de MASSE `alleDurchgefuehrt` écarte un mois illisible (décision b)", () => {
  const SEPT_ZU = JSON.stringify({ "2026-09": { monat: "2026-09", status: "geschlossen" } });
  const MASSE_TAG = "31.08-06.09.26";
  const LIGNE = { name: "Marek Essai", maId: "m98", schichtKey: "B01|2026-09-03|22:00-06:00", datum: "2026-09-03", baustelle: "B01" };
  const masse = (eintraege) => durchfuehrungRepository.alleDurchgefuehrt({ tag: MASSE_TAG, eintraege, akteur: "Einsatzleitung (erfunden)" });
  it("⑤ septembre clos, lecture TOMBÉE → la ligne est écartée, rien n'est écrit", async () => {
    SERVER.set(ABSCHLUSS_KEY, { value: SEPT_ZU, version: 4 }); KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const r = await masse([LIGNE]);
    expect(r.uebersprungen.length).toBe(1);
    expect(GESCHRIEBEN).not.toContain("state:durchfuehrung");
  });
  it("⑤ session expirée (401) → la ligne est écartée aussi", async () => {
    SERVER.set(ABSCHLUSS_KEY, { value: SEPT_ZU, version: 4 }); ABGELAUFEN.add(ABSCHLUSS_KEY);
    const r = await masse([LIGNE]);
    expect(r.uebersprungen.length).toBe(1);
    expect(GESCHRIEBEN).not.toContain("state:durchfuehrung");
  });
  it("⑤ ligne SANS date exploitable, lecture tombée → écartée (« un mois peut être clos »)", async () => {
    SERVER.set(ABSCHLUSS_KEY, { value: SEPT_ZU, version: 4 }); KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const r = await masse([{ ...LIGNE, datum: "" }]);
    expect(r.uebersprungen.length).toBe(1);
    expect(GESCHRIEBEN).not.toContain("state:durchfuehrung");
  });
  it("témoin : mois OUVERT, bien lu → la ligne est posée", async () => {
    const r = await masse([LIGNE]);
    expect(r.uebersprungen.length).toBe(0);
    expect(GESCHRIEBEN).toContain("state:durchfuehrung");
  });
});
describe("H3 · tour 2 — l'argent : abrechnung sur un mois illisible", () => {
  const ZTAG = "28.09-04.10.26";
  const BASIS = { ort: { weekTag: ZTAG, bi: 0, d: 0, pi: 0 }, sid: `${ZTAG}|0|0|0`, tag: "2026-09-28",
    person: { name: "Selin Aydemir (erfunden)" }, kategorie: "fehler_im_plan",
    text: "Plan war falsch", minuten: 90, akteur: "Chefin (erfunden)", rolle: "chefin" };
  const zb = () => GESCHRIEBEN.filter((k) => k === "state:zeitbefunde").length;
  it("⑥ abrechnungNachtragen : registre illisible → REFUSÉ (un Nachtrag ne vaut que pour un mois sûrement clos), rien n'est écrit", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const e = await zeitbefundRepository.abrechnungNachtragen({ ...BASIS, grund: "Nachtrag belegt", satzCentProStunde: 2200 }).then(() => null, (x) => x);
    expect(String(e && e.message)).toMatch(UNLESBAR);
    expect(zb()).toBe(0);
  });
  it("⑥ abrechnungSetzen : registre illisible → refusé comme dans un mois clos, le message dit « illisible »", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const e = await zeitbefundRepository.abrechnungSetzen({ ...BASIS, satzCentProStunde: 2200 }).then(() => null, (x) => x);
    expect(String(e && e.message)).toMatch(UNLESBAR);
    expect(zb()).toBe(0);
  });
  it("témoin : mois OUVERT, bien lu → abrechnungSetzen passe", async () => {
    SERVER.set(ABSCHLUSS_KEY, { value: JSON.stringify({ "2026-07": { status: "geschlossen" } }), version: 3 });
    await zeitbefundRepository.abrechnungSetzen({ ...BASIS, satzCentProStunde: 2200 });
    expect(zb()).toBeGreaterThan(0);
  });
});

describe("H3 · tour 3 — la quatrième porte (case RE de la facture), et ce que disent les textes", () => {
  const SEPT_ZU = JSON.stringify({ "2026-09": { monat: "2026-09", status: "geschlossen" } });
  it("⑦ lnMonatVerriegelt : mois clos, registre lu en ÉCHEC → la serrure refuse, et dit « illisible »", async () => {
    const { lnMonatVerriegeltFuer } = await import("../../modules/ln/managementRepository.js");
    SERVER.set(ABSCHLUSS_KEY, { value: SEPT_ZU, version: 4 }); KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const t = await lnMonatVerriegeltFuer("2026-09");
    expect(t).toMatch(UNLESBAR);
    expect(t).not.toMatch(NICHT_GESCHLOSSEN);
  });
  it("⑦ lnMonatVerriegelt : session expirée (401) → refuse aussi", async () => {
    const { lnMonatVerriegeltFuer } = await import("../../modules/ln/managementRepository.js");
    ABGELAUFEN.add(ABSCHLUSS_KEY);
    expect(await lnMonatVerriegeltFuer("2026-09")).toMatch(UNLESBAR);
  });
  it("⑦ lnMonatVerriegelt : la porte du registre jette → refuse aussi", async () => {
    const { lnMonatVerriegeltFuer } = await import("../../modules/ln/managementRepository.js");
    await abschlussRepository.istGeschlossen("2026-10");   // une lecture SÛRE d'abord : seul le chemin de l'exception doit fermer
    const spion = vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValueOnce(new Error("Netzabbruch (Bank)"));
    try { expect(await lnMonatVerriegeltFuer("2026-09")).toMatch(UNLESBAR); } finally { spion.mockRestore(); }
  });
  it("⑦ témoins : clos et bien lu → « ist geschlossen » ; ouvert et bien lu → rien ; sans mois → rien (le doute sur la clé ne refuse pas)", async () => {
    const { lnMonatVerriegeltFuer } = await import("../../modules/ln/managementRepository.js");
    SERVER.set(ABSCHLUSS_KEY, { value: SEPT_ZU, version: 4 });
    expect(await lnMonatVerriegeltFuer("2026-09")).toMatch(NICHT_GESCHLOSSEN);
    expect(await lnMonatVerriegeltFuer("2026-10")).toBe(null);
    expect(await lnMonatVerriegeltFuer("", "")).toBe(null);
  });
  it("⑧ la clé du registre recopiée dans monatUnlesbar.js est celle du dépôt (garde de dérive)", async () => {
    const { ABSCHLUSS_SCHLUESSEL } = await import("../../modules/abschluss/monatUnlesbar.js");
    expect(ABSCHLUSS_SCHLUESSEL).toBe(ABSCHLUSS_KEY);
  });
  it("⑨ l'argent sur un registre illisible : le refus n'envoie pas vers le Nachtrag (refusé lui aussi) — il dit de réessayer", async () => {
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const ZT = "28.09-04.10.26";
    const e = await zeitbefundRepository.abrechnungSetzen({ ort: { weekTag: ZT, bi: 0, d: 0, pi: 0 }, sid: `${ZT}|0|0|0`, tag: "2026-09-28",
      person: { name: "Selin Aydemir (erfunden)" }, kategorie: "fehler_im_plan", text: "Plan war falsch", minuten: 90,
      akteur: "Chefin (erfunden)", rolle: "chefin", satzCentProStunde: 2200 }).then(() => null, (x) => x);
    expect(String(e && e.message)).toMatch(UNLESBAR);
    expect(String(e.message)).not.toMatch(/Nachtrag/);
    expect(String(e.message)).toMatch(/erneut versuchen/);
  });
  it("⑩ le Verlauf d'une correction sur un mois illisible ne dit pas « nach Monatsabschluss »", async () => {
    const { aktionLabel } = await import("../../modules/verlauf/aktionen.js");
    expect(aktionLabel("zeitbefund_korrigiert_monat_unlesbar")).toMatch(/nicht lesbar/);
    expect(aktionLabel("zeitbefund_korrigiert_monat_unlesbar")).not.toMatch(/nach Monatsabschluss/);
    // le geste lui-même : une correction (rôle et motif) sur un mois au registre illisible
    globalThis.__H3_RPC = [];
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const ZT = "28.09-04.10.26";
    await zeitbefundRepository.korrigieren({ sid: `${ZT}|0|0|0`, tag: "2026-09-28", person: { name: "Selin Aydemir (erfunden)" },
      ort: { weekTag: ZT, bi: 0, d: 0, pi: 0 }, kategorie: "fehler_im_plan", text: "Plan war falsch", akteur: "Chefin (erfunden)", rolle: "chefin" });
    const { verlaufNachholen } = await import("../../lib/verlauf.js");
    try { await verlaufNachholen(); } catch { /* best effort */ }
    const journal = JSON.stringify(globalThis.__H3_RPC || []) + [...SERVER.entries()].filter(([k]) => /eventlog/.test(k)).map(([, v]) => v.value).join("\n");
    expect(journal, "la ligne porte le code du mois illisible").toContain("zeitbefund_korrigiert_monat_unlesbar");
    expect(journal).not.toContain("zeitbefund_korrigiert_nach_abschluss");
  });
  it("⑩ bis (tour 4) : la durchfuehrung, mesurée au journal — une correction sur un mois illisible porte la marque `monatUnlesbar`", async () => {
    globalThis.__H3_RPC = [];
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    const r = await durchfuehrungRepository.setzen(GESTE({ notiz: "Nachtrag belegt" }));
    expect(r && r.st).toBe("durchgefuehrt");
    const { verlaufNachholen } = await import("../../lib/verlauf.js");
    try { await verlaufNachholen(); } catch { /* best effort */ }
    const journal = JSON.stringify(globalThis.__H3_RPC || []) + [...SERVER.entries()].filter(([k]) => /eventlog/.test(k)).map(([, v]) => v.value).join("\n");
    expect(journal).toMatch(/"monatUnlesbar":true/);
    expect(journal).toMatch(/nicht lesbar[^"]*wie geschlossen behandelt/);
  });
  it("⑫ (tour 4) ln · Rechnung refusée sur un mois au registre illisible : le geste passe (décision 28.10), et le Verlauf NOTE le doute", async () => {
    const { rechnungRepository } = await import("../../modules/ln/rechnungRepository.js");
    globalThis.__H3_RPC = [];
    setVerlaufAkteur({ name: "Chefin (erfunden)", drole: "chefin" });
    KAPUTT_LESEN.add(ABSCHLUSS_KEY);
    await rechnungRepository.ablehnen({ key: "28.09-04.10.26|0", nr: "RE-1 (erfunden)", betrag: 10, akteur: "Chefin (erfunden)", baustelle: "B01", grund: "Bank" });
    const { verlaufNachholen } = await import("../../lib/verlauf.js");
    try { await verlaufNachholen(); } catch { /* best effort */ }
    const journal = JSON.stringify(globalThis.__H3_RPC || []) + [...SERVER.entries()].filter(([k]) => /eventlog/.test(k)).map(([, v]) => v.value).join("\n");
    expect(journal).toMatch(/rechnung_vorschlag_abgelehnt/);
    expect(journal).toMatch(/"monatUnlesbar":\["2026-09"\]/);
    expect(journal).not.toMatch(/nach Abschluss abgelehnt/);
  });
  it("⑪ (tour 4) le texte montré AVANT de valider ne renvoie pas au Nachtrag, que la même panne ferme", async () => {
    const { alsGeschlossenUnlesbar } = await import("../../modules/abschluss/monatUnlesbar.js");
    const k = alsGeschlossenUnlesbar(true, { erlaubt: false, fehler: [], hinweis: "Der Monat ist abgeschlossen — als Nachtrag einreichen, nicht still korrigieren." });
    expect(k.hinweis).toMatch(UNLESBAR);
    expect(k.hinweis).not.toMatch(/Nachtrag/);
    expect(k.hinweis).toMatch(/erneut versuchen/);
  });
});

