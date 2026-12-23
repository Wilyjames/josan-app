// ============================================================
//  HOTFIX KASKADE, TOUR 6 (06.11.2026) — banc de la relecture complète du tour 5.
//  Bloquant : le refus R4-11 (index des fils illisible) effaçait la marque de chat
//  « déjà déplacé » ; le geste suivant redéplaçait depuis l'ancien index et le fil
//  de C03 était perdu. RA1/RA1b sont rouges sur 826b37eff, verts avec le correctif.
//  Les autres cas (RA2…RB8) sont des témoins du tour 5, verts avant et après.
//     seconde fois : elle refuse (⑥), l'outil d'abandon est un lot séparé.
//   · OfflineLeiste n'est pas monté (ni jsdom ni @testing-library ici) : son
//     câblage est épinglé par lecture de source (⑤), comme n°454 ⑪ et S33 ⑧.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

// ------------------------------------------------------------
//  Le faux serveur. `rpc` rend un THENABLE NU (ni catch, ni finally).
// ------------------------------------------------------------
let RPC = [];
let REGELN = {};
let CLIENT_DA = true;
const WIRFT = Symbol("wirft");
const ABGELEHNT = Symbol("abgelehnt");
const HAENGT = Symbol("haengt");
const konstrukteur = (wert) => ({ then: (ok) => { ok(wert); } });
const abgelehnt = (fehler) => ({ then: (_ok, nein) => { nein(fehler); } });
const STANDARD = {
  baustelle_lohnmonate_gesperrt: () => ({ data: [], error: null }),
  app_state_probe: () => ({ data: "ok", error: null }),
  baustelle_loeschen_vorschau: () => ({ data: { zeilen: 3, details: { "baustelle:zeiterfassung.baustelle": 3 }, gesperrt: [] }, error: null }),
  baustellen_loeschlauf_oeffnen: () => ({ data: "00000000-0000-4000-8000-0000000ca085", error: null }),
  baustelle_tabellen_loeschen: () => ({ data: { zeilen: 3 }, error: null }),
  baustellen_loeschlauf_schliessen: () => ({ data: null, error: null }),
  divergenz_quelle_aufheben: () => ({ data: null, error: null }),
  divergenz_setzen: () => ({ data: null, error: null }),
};
function bankRpc(nom, args) {
  RPC.push({ nom, args });
  const regel = REGELN[nom] || STANDARD[nom];
  const r = regel ? regel(args) : { data: null, error: null };
  if (r === WIRFT) throw new Error("Netzabbruch (Bank): " + nom);
  if (r === ABGELEHNT) return abgelehnt(new Error("Netzabbruch (Bank, Promise): " + nom));
  if (r === HAENGT) return { then: () => {} };
  return konstrukteur(r);
}
vi.mock("../../supabase.js", () => ({
  supabase: {
    get rpc() { return CLIENT_DA ? bankRpc : undefined; },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const S = await import("../storage.js");
const { MEM, sGet, sSet, setDemo, setGlobalDemo, setzeSchreibBeobachter } = S;
const K = await import("../baustelleCascade.js");
const N = await import("../kaskadeNachholen.js");
const J = await import("../kaskade-journal.js");
const { setVerlaufAkteur } = await import("../verlauf.js");
const { istLeseRpc } = await import("../leseAufrufe.js");
const { slug } = await import("../format.js");
await import("../roles.js");
const { _leseFehlerVergessen } = await import("../leseFehler.js");

const TAG = "05.10-11.10.26";
const A = "WIL-A01", B = "WIL-B02", C = "WIL-C03", X = "WIL-X09";
const block = (t) => ({ titles: [t, "", "", "", "", "", ""],
  days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
  pers: [], mat: [] });
const woche = (titel) => ({ tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: titel.map(block) });
const wochen = () => [woche([A, B, C])];
const KID_B = J.kaskadeId(K.KASKADE_ART_BAUSTELLE, [B]);
const KID_X = J.kaskadeId(K.KASKADE_ART_BAUSTELLE, [X]);
const planB = (w = wochen()) => K.baustellenLoeschplan(w, { weekTag: TAG, bi: 1, baustelle: B });
const planBX = () => K.baustellenLoeschplan(wochen(), { baustellen: [B, X] });
// (F22b : `planZeile` n'était lu par aucun cas — retiré.)
const MASTER = { name: "Sarah Kim", drole: "master" };
const EINSATZ = { name: "Osman Yilmaz", drole: "einsatzleiter" };

/** Le monde : C (bi 2) a ses heures, sa présence et sa confirmation ; B02 et X09 ont des factures. */
async function welt() {
  await sSet("state:finanzen", { rechnungen: [{ id: "r-b02", baustelle: B, betrag: 100 },
    { id: "r-x09", baustelle: X, betrag: 50 }, { id: "r-c03", baustelle: C, betrag: 70 }] });
  await sSet("state:ln", { [`${TAG}|1`]: { nr: "LN-B02" }, [`${TAG}|2`]: { nr: "LN-C03" } });
  await sSet("state:ist", { [`${TAG}_2_0`]: { stunden: 8, wer: "m3" } });
  await sSet("state:anwesen", { [`${TAG}_2_0`]: { da: true } });
  await sSet("state:conf", { [`${TAG}_m3`]: { ok: true } });
}
const rechnungen = async () => ((await sGet("state:finanzen", {})).rechnungen || []).map((r) => r.id).sort();
const positionen = async () => JSON.stringify([await sGet("state:ist", {}), await sGet("state:anwesen", {}), await sGet("state:conf", {})]);
// (F22b : `SPEICHER` n'était lu par aucun cas — retiré.)
const schreibRpc = () => RPC.map((r) => r.nom).filter((n) => !istLeseRpc(n) && n !== "app_state_probe");
const geste = (plan, o = {}) => K.baustelleSidecarsLoeschen(plan, { wer: "Bank", grund: "Probe", drole: "master", ...o });
/** Joue `fn` et rend ce qu'il a rendu (ou jeté) et les clés que le magasin a écrites. */
async function mitSpur(fn) {
  const keys = [];
  setzeSchreibBeobachter((k) => keys.push(String(k)));
  try {
    const r = await Promise.resolve().then(fn).then((v) => ({ v, e: null }), (e) => ({ v: null, e }));
    return { ...r, keys };
  } finally { setzeSchreibBeobachter(null); }
}
/** Une intention ouverte telle que la nuit l'a laissée : chat/dateien/dateiindex faits, tabellen tombée. */
async function offeneAbsicht({ id = KID_B, ziele = [B], drole = "master", planAbdruck, erledigt = ["chat", "dateien", "dateiindex"], fehler = ["tabellen"] } = {}) {
  await J.absichtSchreiben({ id, art: K.KASKADE_ART_BAUSTELLE, wer: "Nina Brandt", drole, grund: "storniert",
    ziele, zweige: K.KASKADE_ZWEIGE, ...(planAbdruck !== undefined ? { planAbdruck } : {}) });
  for (const z of erledigt) await J.zweigErledigt(id, z);
  for (const z of fehler) await J.zweigGescheitert(id, z, new Error("42501 Diese Rolle darf keinen Loeschlauf oeffnen"));
  return J.kaskadeLesen(id);
}

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  RPC = []; REGELN = {}; CLIENT_DA = true;
  setzeSchreibBeobachter(null);
  setVerlaufAkteur(MASTER);
  try { N._kaskadenNachholenVergessen(); } catch { /* rien */ }
});
afterEach(() => { setzeSchreibBeobachter(null); setVerlaufAkteur(null); });


// ============================================================
//  RELECTURE 5 (adverse, premier relecteur) — cas neufs, données inventées.
// ============================================================
const SL = slug(TAG);
const D4 = "WIL-D04";
const vier = (titel = [A, B, C, D4]) => [woche(titel)];
const planB4 = (w = vier()) => K.baustellenLoeschplan(w, { weekTag: TAG, bi: 1, baustelle: B });
const TIMEOUT = () => ({ data: null, error: { code: "57014", message: "statement timeout" } });

describe("ANGLE 1 — fermé sur échec, intégrité", () => {
  // ---------- fausse porte window.storage (comme ⑧) ----------
  const SERVER = new Map();
  let GESCHRIEBEN = [];
  let KAPUTT_LESEN = new Set();
  let KAPUTT_SCHREIBEN = new Set();
  let echterWindow;
  const lies = (k) => { const r = SERVER.get(k); return r ? JSON.parse(r.value) : undefined; };
  const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });
  const fadenKey = (bi) => `chat:konv:b_${SL}_b${bi}`;
  beforeEach(() => {
    SERVER.clear(); GESCHRIEBEN = []; KAPUTT_LESEN = new Set(); KAPUTT_SCHREIBEN = new Set();
    try { _leseFehlerVergessen(); } catch { /* rien */ }
    echterWindow = globalThis.window;
    globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      storage: {
        get: async (key) => {
          if (KAPUTT_LESEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
          const r = SERVER.get(key);
          return r ? { value: r.value, version: r.version } : null;
        },
        set: async (key, json) => {
          if (KAPUTT_SCHREIBEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
          GESCHRIEBEN.push(key);
          const v = ((SERVER.get(key) || {}).version || 0) + 1;
          SERVER.set(key, { value: json, version: v });
          return { version: v };
        },
      } };
  });
  afterEach(async () => {
    KAPUTT_SCHREIBEN.clear(); KAPUTT_LESEN.clear();
    try { await S.ausstandSenden(); } catch { /* rien */ }
    globalThis.window = echterWindow; try { _leseFehlerVergessen(); } catch { /* rien */ }
  });
  const chatWelt4 = () => {
    setz("state:chatindex", [`b_${SL}_b1`, `b_${SL}_b2`, `b_${SL}_b3`]);
    setz(fadenKey(1), [{ von: "B02", text: "fil B02" }]);
    setz(fadenKey(2), [{ von: "C03", text: "fil C03" }]);
    setz(fadenKey(3), [{ von: "D04", text: "fil D04" }]);
  };
  const faeden = () => [1, 2, 3].map((i) => lies(fadenKey(i)) ?? null);

  it("RA1 marque de chat : un 2e geste arrêté par l'index illisible (R4-11) ne doit PAS effacer la marque « déjà déplacé » ; le 3e geste ne doit pas redéplacer", async () => {
    chatWelt4();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    const g1 = await geste(planB4()).then(() => null, (e) => e);
    expect(String(g1 && g1.message)).toMatch(/Tabellen nicht gelöscht/);
    const nach1 = faeden();
    expect(nach1, "1er geste : C03→b1, D04→b2").toEqual([[{ von: "C03", text: "fil C03" }], [{ von: "D04", text: "fil D04" }], null]);
    const m1 = lies(J.KASKADE_JOURNAL_KEY).find((x) => x && x.id === KID_B).fehler.chat.angaben;
    expect(m1 && m1.verschoben, "marque posée au 1er geste").toBeTruthy();
    delete REGELN.baustellen_loeschlauf_oeffnen;
    // 2e geste, même plan : l'index se lit en échec
    KAPUTT_LESEN.add("state:chatindex");
    const g2 = await geste(planB4()).then(() => null, (e) => e);
    KAPUTT_LESEN.clear();
    expect(String(g2 && g2.message)).toContain(K.KASKADE_CHAT_UNSICHER);
    const m2 = (lies(J.KASKADE_JOURNAL_KEY).find((x) => x && x.id === KID_B).fehler.chat || {}).angaben;
    expect(m2 && m2.verschoben, "la marque « déjà déplacé » doit SURVIVRE au refus R4-11").toBeTruthy();
    // 3e geste, tout lisible
    try { _leseFehlerVergessen(); } catch { /* rien */ }
    const g3 = await geste(planB4()).then(() => null, (e) => e);
    expect(JSON.stringify(faeden()), "le fil de C03 existe encore").toContain("fil C03");
    expect(g3).toBeNull();
  });

  it("RA1b conséquence : après le refus R4-11, le geste suivant redéplace les fils — l'état final des fils", async () => {
    chatWelt4();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    await geste(planB4()).then(() => null, (e) => e);
    delete REGELN.baustellen_loeschlauf_oeffnen;
    KAPUTT_LESEN.add("state:chatindex");
    await geste(planB4()).then(() => null, (e) => e);
    KAPUTT_LESEN.clear();
    try { _leseFehlerVergessen(); } catch { /* rien */ }
    const g3 = await geste(planB4()).then(() => null, (e) => e);
    console.log("RA1b g3:", g3 && g3.message, "fils:", JSON.stringify(faeden()), "index:", JSON.stringify(lies("state:chatindex")));
    expect(faeden(), "chaque fil à sa place, une seule fois").toEqual([[{ von: "C03", text: "fil C03" }], [{ von: "D04", text: "fil D04" }], null]);
  });
  it("RA2 verrou qui ne répond jamais (délai) : aucune écriture, aucune intention", async () => {
    MEMMODE();
    await welt();
    REGELN.baustelle_lohnmonate_gesperrt = () => HAENGT;
    const keys = []; setzeSchreibBeobachter((k) => keys.push(String(k)));
    let fertig = false;
    geste(planB()).then(() => { fertig = true; }, () => { fertig = true; });
    await new Promise((r) => setTimeout(r, 300));
    setzeSchreibBeobachter(null);
    expect(fertig).toBe(false);
    expect(keys, "rien n'est écrit pendant l'attente").toEqual([]);
    expect(schreibRpc()).toEqual([]);
  });

  it("RA7 H1.3 — une CIBLE tombe en route : aucune source vidée, aucun fil perdu, index intact, chat non faite", async () => {
    chatWelt4();
    KAPUTT_SCHREIBEN.add(fadenKey(2));   // cible de D04 (b3 → b2)
    const e = await geste(planB4()).then(() => null, (x) => x);
    KAPUTT_SCHREIBEN.clear();
    expect(e, "la cascade s'arrête").toBeTruthy();
    const alles = JSON.stringify(faeden());
    expect(alles, "C03 existe").toContain("fil C03");
    expect(alles, "D04 existe").toContain("fil D04");
    expect(lies(fadenKey(3)), "la source b3 (D04) n'est pas vidée").toEqual([{ von: "D04", text: "fil D04" }]);
    expect(lies("state:chatindex")).toEqual([`b_${SL}_b1`, `b_${SL}_b2`, `b_${SL}_b3`]);
    const j = lies(J.KASKADE_JOURNAL_KEY).find((x) => x && x.id === KID_B);
    expect(j.erledigt && j.erledigt.chat).toBeFalsy();
    expect(j.fehler.chat.angaben && j.fehler.chat.angaben.teilweise, "marque teilweise").toBe(true);
  });
});

// En dehors du bloc à fausse porte, le magasin est la mémoire.
function MEMMODE() { /* le monde par défaut du banc : MEM */ }

describe("ANGLE 1 (suite) — mémoire", () => {
  it("RA3 « Gesamte Einsatzplanung entfernen » (alles) : le verrou du 2e nom tombe → rien n'est écrit, aucune intention", async () => {
    await welt();
    REGELN.baustelle_lohnmonate_gesperrt = (a) => (a.p_baustelle === C ? WIRFT : { data: [], error: null });
    const plan = K.baustellenLoeschplan(wochen(), { alles: true });
    const r = await mitSpur(() => K.baustelleSidecarsLoeschen(plan, { wer: "Administration", grund: "Gesamte Einsatzplanung entfernt" }));
    expect(String(r.e && r.e.message)).toMatch(/Lohnmonate konnten nicht gelesen werden/);
    expect(r.keys).toEqual([]);
    expect(schreibRpc()).toEqual([]);
  });
  it("RA4 Vorprüfung : data qui n'est pas un texte (nombre) → arrêt avant l'intention", async () => {
    await welt();
    REGELN.app_state_probe = () => ({ data: 0, error: null });
    const r = await mitSpur(() => geste(planB()));
    expect(String(r.e && r.e.message)).toContain("Vorprüfung nicht möglich, nichts gelöscht");
    expect(r.keys).toEqual([]);
    expect(schreibRpc()).toEqual([]);
  });
  it("RA5 Vorprüfung : error ET data « ok » → arrêt (l'erreur prime)", async () => {
    await welt();
    REGELN.app_state_probe = () => ({ data: "ok", error: { code: "42501", message: "denied" } });
    const r = await mitSpur(() => geste(planB()));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_VORPRUEFUNG_UNMOEGLICH);
    expect(r.keys).toEqual([]);
  });
  it("RA6 point 4 — chemin démarrage → avis → aperçu : aucune écriture, seulement des RPC classées lecture", async () => {
    await welt();
    const planX = K.baustellenLoeschplan(wochen(), { baustellen: [X] });
    await J.absichtSchreiben({ id: KID_X, art: K.KASKADE_ART_BAUSTELLE, wer: "N", drole: "master", grund: "g",
      ziele: [X], zweige: K.KASKADE_ZWEIGE, planAbdruck: K.kaskadePlanAbdruck(planX) });
    RPC = [];
    const r = await mitSpur(async () => {
      const h = await K.offeneKaskadenHinweise(MASTER);
      const v = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: wochen(), akteur: MASTER });
      return { h, v };
    });
    expect(r.e).toBeNull();
    expect(r.v.h.length).toBe(1);
    expect(r.v.v.erlaubt).toBe(true);
    expect(r.keys, "rien n'est écrit").toEqual([]);
    expect(RPC.map((x) => x.nom).filter((n) => !istLeseRpc(n)), "seulement des lectures").toEqual([]);
  });
  it("RA8 un nom sur deux : promesse rejetée APRÈS un premier nom lisible → rien n'est écrit (Diagnose comprise, avant la sauvegarde)", async () => {
    await welt();
    REGELN.baustelle_lohnmonate_gesperrt = (a) => (a.p_baustelle === X ? ABGELEHNT : { data: [], error: null });
    const r = await mitSpur(() => geste(planBX()));
    expect(String(r.e && r.e.message)).toMatch(/Lohnmonate konnten nicht gelesen werden \(WIL-X09\)/);
    expect(r.keys).toEqual([]);
  });
});

describe("ANGLE 2 — pas de reprise automatique ; avis ; reprise explicite", () => {
  it("RB1 staging rejoué avec une entrée D'APRÈS le correctif (empreinte juste), B02 encore planifié : aperçu et reprise refusés, C03 intact", async () => {
    await welt();
    const plan = planB();
    await offeneAbsicht({ planAbdruck: K.kaskadePlanAbdruck(K.baustellenLoeschplan(wochen(), { baustellen: [B] })) });
    const avant = await positionen();
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: MASTER });
    expect(v.erlaubt).toBe(false);
    expect(String(v.grund)).toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: { ...v, erlaubt: true, marke: "m1:faux" }, weeks: wochen(), akteur: MASTER }));
    expect(r.e).toBeTruthy();
    expect(r.keys).toEqual([]);
    expect(await positionen()).toBe(avant);
    expect(plan.refs.length).toBe(1);
  });
  it("RB2 aperçu d'une AUTRE entrée présenté à la reprise : refus « Vorschau nicht mehr aktuell », rien n'est écrit", async () => {
    await welt();
    const leer = [woche([A, C])];
    const pX = K.baustellenLoeschplan(leer, { baustellen: [X] });
    const pB = K.baustellenLoeschplan(leer, { baustellen: [B] });
    await offeneAbsicht({ id: KID_X, ziele: [X], planAbdruck: K.kaskadePlanAbdruck(pX) });
    await offeneAbsicht({ id: KID_B, ziele: [B], planAbdruck: K.kaskadePlanAbdruck(pB) });
    const vB = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: leer, akteur: MASTER });
    expect(vB.erlaubt).toBe(true);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: vB, weeks: leer, akteur: MASTER }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_VORSCHAU_ALT);
    expect(r.keys).toEqual([]);
  });
  it("RB3 double clic : deux reprises lancées ensemble n'en font qu'une (une seule suppression réelle de table)", async () => {
    await welt();
    const leer = [woche([A, C])];
    const pX = K.baustellenLoeschplan(leer, { baustellen: [X] });
    await offeneAbsicht({ id: KID_X, ziele: [X], planAbdruck: K.kaskadePlanAbdruck(pX) });
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: leer, akteur: MASTER });
    RPC = [];
    const [a, b] = await Promise.all([
      K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: leer, akteur: MASTER }).then((x) => x, (e) => e),
      K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: leer, akteur: MASTER }).then((x) => x, (e) => e)]);
    expect(a).toBe(b);
    expect(RPC.filter((x) => x.nom === "baustelle_tabellen_loeschen" && x.args.p_trocken === false).length).toBe(1);
    // puis un 2e onglet qui garde son vieil aperçu : refusé
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: leer, akteur: MASTER }));
    expect(r.e).toBeTruthy();
    expect(r.keys).toEqual([]);
  });
  it("RB4 l'avis : einsatzleiter → rien ; aucun acteur → rien ; master → l'entrée ; aperçu d'einsatzleiter sur une entrée posée par master → refus de droit", async () => {
    await offeneAbsicht({ planAbdruck: "v1:x" });
    expect(await K.offeneKaskadenHinweise(EINSATZ)).toEqual([]);
    expect(await K.offeneKaskadenHinweise(null)).toEqual([]);
    expect(await K.offeneKaskadenHinweise({ name: "x", drole: "  " })).toEqual([]);
    const h = await K.offeneKaskadenHinweise(MASTER);
    expect(h.map((x) => x.id)).toEqual([KID_B]);
    expect(h[0].text).toBe("Löschung unterbrochen – prüfen");
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: EINSATZ });
    expect(v.erlaubt).toBe(false);
    expect(v.grund).toBe(K.KASKADE_SPERRWORT);
  });
  it("RB5 SOURCE — aucun déclencheur automatique : rien hors du clic de la barre n'appelle la reprise ; sw.js n'en parle pas", () => {
    const { execSync } = require("node:child_process");
    const hits = execSync("grep -rnE 'baustelleKaskadeWiederaufnehmen\\(|baustelleKaskadenWiederaufnehmen\\(|kaskadenWiederaufnahme\\(|kaskadeWiederaufnahmeVorschau\\(' src public --include=*.js --include=*.jsx --include=*.mjs | grep -v __tests__ || true").toString()
      .split("\n").filter(Boolean).filter((l) => !/^\S+:\d+:\s*(\/\/|\*)/.test(l.replace(/^(\S+?:\d+:)\s*/, "$1")));
    const code = hits.filter((l) => !/:\s*(\/\/|\/\*|\*)/.test(l.split(":").slice(2).join(":").trimStart().slice(0, 3)));
    const ausserhalb = code.filter((l) => !l.startsWith("src/lib/baustelleCascade.js") && !l.startsWith("src/lib/kaskade-journal.js"));
    expect(ausserhalb.map((l) => l.split(":")[0])).toEqual(["src/modules/verwaltung/repository.js", "src/components/LoeschResteKarte.jsx", "src/components/LoeschResteKarte.jsx"]);   // VW-05 part 3 (t41, 15.11.2026) : la première entrée est la PORTE de reprise du retrait d'un MA (verwaltungKaskadenWiederaufnehmen), pas un déclencheur — elle n'a AUCUN appelant hors banc (`grep -rnE "verwaltungKaskadenWiederaufnehmen" src public` ne rend que sa définition, repository.js:4092), donc ni useEffect, ni timer, ni online/visibility, ni démarrage. L'appel d'écran n'est pas posé (TROUS VW-05-REPRISE-AU-CLIC) ; les deux lignes d'OfflineLeiste restent celles du clic de la barre, et les trois clauses qui suivent les vérifient inchangées.
    const leiste = readFileSync("src/components/OfflineLeiste.jsx", "utf8");
    const karte = readFileSync("src/components/LoeschResteKarte.jsx", "utf8");   // 23.12.2026 : le clic a quitté la barre
    const i = karte.indexOf("const fertigLoeschen");
    const block = karte.slice(i, karte.indexOf("const behalten"));
    expect(block.indexOf("kaskadeWiederaufnahmeVorschau(")).toBeLessThan(block.indexOf("await frage("));
    expect(block.indexOf("await frage(")).toBeLessThan(block.indexOf("baustelleKaskadeWiederaufnehmen("));
    expect(leiste).not.toMatch(/visibilitychange|addEventListener\("focus"/);
  });
  it("RB6 H1.1 — appelant muet (App.jsx) : session einsatzleiter → KASKADE_SPERRWORT ; aucune session → OHNE_ROLLE ; rien n'est écrit", async () => {
    await welt();
    setVerlaufAkteur(EINSATZ);
    const a = await mitSpur(() => K.baustelleSidecarsLoeschen(planB(), { wer: "Osman", grund: "Baustelle im Einsatzplan gelöscht" }));
    expect(String(a.e && a.e.message)).toBe(K.KASKADE_SPERRWORT);
    expect(a.keys.filter((k) => k !== "state:eventlog" && k !== "state:eventlog_stand")).toEqual([]);
    setVerlaufAkteur(null);
    const b = await mitSpur(() => K.baustelleSidecarsLoeschen(planB(), { wer: "?", grund: "g" }));
    expect(String(b.e && b.e.message)).toBe(K.KASKADE_OHNE_ROLLE);
    expect(b.keys.filter((k) => k !== "state:eventlog" && k !== "state:eventlog_stand")).toEqual([]);
    expect(K.darfKaskade(undefined).ok).toBe(false);
    expect(K.darfKaskade("").ok).toBe(false);
  });
  it("RB7 empreinte : ordre des semaines, casse des noms → même empreinte ; un titre voisin changé dans la semaine → autre", () => {
    const w2 = { tag: "12.10-18.10.26", monday: "2026-10-12T00:00:00.000Z", blocks: [block(B), block(A)] };
    const p1 = K.baustellenLoeschplan([woche([A, B, C]), w2], { baustellen: [B] });
    const p2 = K.baustellenLoeschplan([w2, woche([A, B, C])], { baustellen: ["wil-b02 "] });
    expect(K.kaskadePlanAbdruck(p1)).toBe(K.kaskadePlanAbdruck(p2));
    const p3 = K.baustellenLoeschplan([woche([A, B, "WIL-Z99"]), w2], { baustellen: [B] });
    expect(K.kaskadePlanAbdruck(p3)).not.toBe(K.kaskadePlanAbdruck(p1));
  });
  it("RB8 la reprise juge l'acteur COURANT : entrée posée par einsatzleiter, reprise par master → passe ; l'inverse → refus, rien n'est écrit", async () => {
    await welt();
    const leer = [woche([A, C])];
    const pX = K.baustellenLoeschplan(leer, { baustellen: [X] });
    await offeneAbsicht({ id: KID_X, ziele: [X], drole: "einsatzleiter", planAbdruck: K.kaskadePlanAbdruck(pX) });
    const vE = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: leer, akteur: EINSATZ });
    expect(vE.erlaubt).toBe(false);
    const rE = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: { ...vE, marke: "m1:x" }, weeks: leer, akteur: EINSATZ }));
    expect(String(rE.e && rE.e.message)).toBe(K.KASKADE_SPERRWORT);
    expect(rE.keys.filter((k) => !/eventlog/.test(k))).toEqual([]);
    const vM = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: leer, akteur: MASTER });
    expect(vM.erlaubt).toBe(true);
    const rM = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: vM, weeks: leer, akteur: MASTER }));
    expect(rM.e).toBeNull();
    expect(await rechnungen()).toEqual(["r-b02", "r-c03"]);
  });
});
