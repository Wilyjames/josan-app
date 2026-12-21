// ============================================================
//  M8.planung · nuit 21.11.2026 · CONF2-2 (n°138) — LA CELLULE AU maId DU MITARBEITER, NOM ÉCRIT AUTREMENT QUE SA FICHE.
//
//  Monde : PGlite, TOUTES les migrations, droits de PRODUCTION, RLS par compte ; VRAI client (supabase.js, storage.js,
//  planung.js, bestaetigung/repository.js), deux appareils (Disposition, Mitarbeiter) — harnais du banc CONF2-1 R1.
//  Le plan : la cellule « Arndt Anna » porte le maId anna-a ; la fiche et le compte disent « Anna Arndt ».
//  Le serveur compare le suffixe de la clé de state:conf2 au NOM DU COMPTE ('endet:_{name}').
//   · TÉMOIN AUS (la prod) : sa réponse par la porte réelle est REFUSÉE ; la Bestätigung posée pour lui par la
//     Disposition sous la clé de la cellule ne lui est pas rendue.
//   · Clé bestaetigung:zellname_fiche_1121 « an » (décision M6 ez6r / M3 fv4k) : sa réponse est ACCEPTÉE, écrite sous
//     la fiche, et revient à la Disposition (wochenStatus) ; celle de la Disposition lui revient ; une ancienne entrée de
//     cellule ne masque pas la réponse plus récente ; aucune entrée déplacée.
//  Le banc serveur dbc9b203c3 (le serveur accepterait la clé de CELLULE) reste rouge : il décrit le remède (a), exclu.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { AsyncLocalStorage } from "node:async_hooks";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__c22Rest || (globalThis.__c22Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.setConfig({ testTimeout: 120000, hookTimeout: 900000 });

const ALS = new AsyncLocalStorage();
const DISPO = KONTEN.einsatzleiter, ANNA = KONTEN.ma, BERND = KONTEN.ma2;
const KARTE = { planung: "tables", "mae:client": "an", "schreib_zeile.plan_week": "ein", "plan:kopie_nur_eigene": "an",
  "plan:sicht_pro_zelle": "an", eigen_zeile: "ein", eigen_eintrag: "ein", eigen_lesen_viele: "ein",
  "eigen_zeile.state:conf2": "ein", "eigen_zeile.state:conf": "ein", "bestaetigung:erfassen_nach_conf2_1118": "an" };
const CLE = "bestaetigung:zellname_fiche_1121";
const ZELLE = "Arndt Anna";   // la cellule du plan : même personne (maId anna-a), nom écrit autrement que la fiche « Anna Arndt »
let G, D, M;
const adapter = {};
const stoerung = { M: null, D: null };  // M : ce que la LECTURE de plan:week rend au poste M ; D : ce que l'ÉCRITURE de plan:week rend au poste D (null = le serveur)
const lsMaps = { D: new Map(), M: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
const im = (g, fn) => ALS.run(g.name, fn);
const su = async (sql, p) => (await G.reihe(() => G.db.query(sql, p))).rows;
const ruhe = () => new Promise((r) => setTimeout(r, 400));   // les lecteurs de fond du poste Disposition ont fini

// La semaine d'après la semaine prochaine : jamais « vorbei », quel que soit le jour où le banc tourne.
const pad = (n) => String(n).padStart(2, "0");
const MONTAG = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7) + 7); return d; })();
const tagLabel = (d) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
const tagFuer = (n) => { const m = new Date(MONTAG.getTime() + n * 7 * 86400000); const s = new Date(m.getTime() + 6 * 86400000); return { tag: `${tagLabel(m)}-${tagLabel(s)}.${String(s.getFullYear()).slice(2)}`, monday: new Date(m.getFullYear(), m.getMonth(), m.getDate()).toISOString() }; };

async function geraetLaden(name, konto, akteur) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher; delete adapter[name];
    await import("../../supabase.js");
    const echt = win.__speicher;
    adapter[name] = name === "M"
      ? new Proxy(echt, { get: (t, p) => (p === "get" ? (key, ...r) => (stoerung.M && String(key).startsWith("plan:week:") ? stoerung.M(key) : t.get(key, ...r)) : t[p]) })
      : new Proxy(echt, { get: (t, p) => (p === "set" ? (key, ...r) => (stoerung.D && String(key).startsWith("plan:week:") ? stoerung.D(key) : t.set(key, ...r)) : t[p]) });
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const V = await import("../../lib/verlauf.js"); V.setVerlaufAkteur(akteur);
    const B = await import("../../data/backendFlag.js");
    const P = await import("../../data/repositories/planung.js");
    const W = await import("../../lib/woche.js");
    const L = await import("../../modules/bestaetigung/logic.js");
    const R = await import("../../modules/bestaetigung/repository.js");
    const T = await import("../../modules/bestaetigung/planTor.js");
    const SCH = await import("../../modules/bestaetigung/planTorSchalter.js");
    const SK = await import("../../lib/schalterKarte.js");
    await P.planungRepository.listWeeks().catch(() => null);   // la carte read_from est lue (planung = tables)
    return { name, konto, S, V, B, P, W, L, R, T, SCH, SK };
  });
}

beforeAll(async () => {
  G = (globalThis.__c22Rest = globalThis.__c22Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = await weltAufbauen({});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(KARTE)]);
  await G.db.exec("set session_replication_role = replica");
  await G.db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`,
  [JSON.stringify({ mitarbeiter: [{ id: ANNA.maId, name: ANNA.name }, { id: BERND.maId, name: BERND.name }] })]);
  await G.db.exec("set session_replication_role = origin");
  Object.defineProperty(G, "sub", { configurable: true, get: () => (ALS.getStore() === "M" ? ANNA.sub : DISPO.sub), set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  D = await geraetLaden("D", DISPO, { name: "Dispo Erfunden", rolle: "disposition", drole: "einsatzleiter" });
  M = await geraetLaden("M", ANNA, { name: ANNA.name, rolle: "mitarbeiter", drole: "mitarbeiter", maId: ANNA.maId });
});
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.schliessen) await G.schliessen(); });

// ------------------------------------------------------------
//  Le plan : un Kasten, le mercredi ; Bernd au-dessus, Anna en dessous (p1).
// ------------------------------------------------------------
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (k) => ({ perDay: Array(7).fill(null).map((_, i) => (i === 2 ? { ...leer(), funktion: "300 SAS", gemeldet: k.name, maId: k.maId } : leer())) });
function woche(n, uhrzeit, konten) {
  const b = D.W.emptyBlock();
  b.titles[2] = "ERFUNDEN-NORD"; b.days[2] = { ...b.days[2], uhrzeit, kunde: "Erfunden" };
  for (const k of konten) b.pers.push(zeile(k));
  return { ...tagFuer(n), blocks: [b] };
}
/** La Disposition enregistre : le vrai chemin (tables, puis la copie KV). Rend ce que SON poste a envoyé. */
async function dispoSchreibt(w) {
  const von = G.protokoll.length;
  await im(D, async () => { await D.P.planungRepository.readWeek(w.tag); await D.P.planungRepository.writeWeek(w.tag, w); });
  return G.protokoll.slice(von);
}

const ZELL_ANNA = { name: ZELLE, maId: null };
/** L'interrupteur, client seul : chaque poste lit sa carte (celle qu'il a chargée) + la clé. */
const basisKarte = new Map();
const cle = async (wert) => {
  for (const g of [D, M]) im(g, () => {
    if (!basisKarte.has(g.name)) basisKarte.set(g.name, { ...g.SK.readFromKarte() });
    const basis = basisKarte.get(g.name);
    g.SK.schalterLeserSetzen(() => (wert == null ? basis : { ...basis, [CLE]: wert }));
  });
};
/** Le plan : un Kasten, le mercredi ; Bernd, puis la cellule « Arndt Anna » au maId d'Anna. */
const zellWoche = (n) => { ZELL_ANNA.maId = ANNA.maId; return woche(n, "07:00-15:00", [BERND, ZELL_ANNA]); };
/** Le geste du Mitarbeiter tel que son écran le calcule (mae:client : la Schicht trouvée par maId, nom de la CELLULE). */
async function gesteDerZelle(tag, status = "bestaetigt", grund = null) {
  return im(M, async () => {
    const w = await M.P.planungRepository.readWeek(tag);
    const e = M.W.weekEinsaetze(w).find((x) => x.maId === ANNA.maId);
    return { tag, name: e.name, maId: ANNA.maId, schichtKey: M.L.sKey(e), snap: M.L.schnappschuss(e, w.monday),
      alleSchichten: M.L.alleSchichtenVon(w, e.name, ANNA.maId), status, grund, quelle: "app" };
  });
}
const antwortFehler = (geste) => im(M, async () => { try { await M.R.bestaetigungRepository.antwort(geste); return null; } catch (e) { return String((e && e.message) || e); } });
/** Toutes les clés que le SERVEUR garde pour cette semaine (lu sans RLS), en minuscules. */
const serverKeys = async (tag) => { const r = await su("select value from public.app_state where key = 'state:conf2'");
  const v = r[0] ? (typeof r[0].value === "string" ? JSON.parse(r[0].value) : r[0].value) : {};
  return Object.keys(v || {}).filter((k) => k.startsWith(tag + "_")).map((k) => k.toLowerCase()).sort(); };
const serverEintrag = async (tag, name) => { const r = await su("select value from public.app_state where key = 'state:conf2'");
  const v = r[0] ? (typeof r[0].value === "string" ? JSON.parse(r[0].value) : r[0].value) : {};
  const k = Object.keys(v || {}).find((x) => x.toLowerCase() === `${tag}_${name}`.toLowerCase()); return k ? v[k] : null; };
/** Ce qu'un poste lit pour la cellule d'Anna : le statut de wochenStatus (le juge de l'écran, de la paie, du Kraftstoff). */
// Le poste M qui a déjà écrit (ou essuyé un refus) puis lit après une écriture de la Disposition attend sa lecture sans
// fin sous ce harnais (observé, hors périmètre CONF2-2, dit au RENDU) : le Mitarbeiter ouvre l'app — poste neuf, même
// compte, même carte (clé comprise).
const mNeu = async () => { const karte = M.SK.readFromKarte();
  M = await geraetLaden("M", ANNA, { name: ANNA.name, rolle: "mitarbeiter", drole: "mitarbeiter", maId: ANNA.maId });
  im(M, () => M.SK.schalterLeserSetzen(() => karte)); };
const statusBei = async (g, w) => { if (g === M) { await mNeu(); g = M; } return statusLesen(g, w); };
const statusLesen = (g, w) => im(g, async () => {
  const conf = (await g.S.sGet("state:conf", {})) || {}; const conf2 = (await g.S.sGet("state:conf2", {})) || {};
  const e = g.W.weekEinsaetze(w).find((x) => x.maId === ANNA.maId);
  const st = g.L.wochenStatus(w, conf, conf2).get(e.id); return st ? st.st : null; });
/** La Disposition inscrit pour la cellule (procuration), par la porte réelle. */
const dispoErfasst = (w, status, grund = null) => im(D, async () => {
  const e = D.W.weekEinsaetze(w).find((x) => x.maId === ANNA.maId);
  return D.R.bestaetigungRepository.antwort({ tag: w.tag, name: e.name, maId: ANNA.maId, schichtKey: D.L.sKey(e), snap: D.L.schnappschuss(e, w.monday),
    alleSchichten: D.L.alleSchichtenVon(w, e.name, ANNA.maId), status, grund, quelle: "whatsapp", stellvertretend: true, erfasstVon: "Dispo Erfunden" }); });

describe("CONF2-2 — cellule « Arndt Anna » au maId d'Anna, compte « Anna Arndt »", () => {
  it("TÉMOIN AUS (la prod) : sa réponse par la porte réelle est refusée ; rien n'est gardé sous son nom", async () => {
    await cle(null);
    const w = zellWoche(20); await dispoSchreibt(w); await ruhe();
    const f = await antwortFehler(await gesteDerZelle(w.tag));
    expect(f).toBeTruthy();
    expect(await serverKeys(w.tag)).toEqual([]);
  });

  it("TÉMOIN AUS (la prod) : la Bestätigung posée par la Disposition (sous la cellule) ne revient PAS au Mitarbeiter", async () => {
    await cle(null);
    const w = zellWoche(21); await dispoSchreibt(w); await ruhe();
    await dispoErfasst(w, "bestaetigt");
    expect(await serverKeys(w.tag)).toEqual([`${w.tag}_${ZELLE}`.toLowerCase()]);
    expect(await statusBei(M, w)).not.toBe("bestaetigt");
  });

  it("clé « an » : sa réponse est ACCEPTÉE, écrite sous la fiche (aucune clé de cellule), et revient à la Disposition", async () => {
    await cle("an");
    const w = zellWoche(22); await dispoSchreibt(w); await ruhe();
    expect(await antwortFehler(await gesteDerZelle(w.tag))).toBe(null);
    expect(await serverKeys(w.tag)).toEqual([`${w.tag}_${ANNA.name}`.toLowerCase()]);
    const e = await serverEintrag(w.tag, ANNA.name);
    expect([e.zelleFiche, e.maId, e.zelle, e.schichten["b0:t2:p1"].st]).toEqual([true, ANNA.maId, ZELLE, "bestaetigt"]);
    expect(await statusBei(D, w)).toBe("bestaetigt");
    expect(await statusBei(M, w)).toBe("bestaetigt");
  });

  it("clé « an » : la Bestätigung de la Disposition pour la cellule s'écrit sous la fiche et lui REVIENT", async () => {
    await cle("an");
    const w = zellWoche(23); await dispoSchreibt(w); await ruhe();
    await dispoErfasst(w, "bestaetigt");
    expect(await serverKeys(w.tag)).toEqual([`${w.tag}_${ANNA.name}`.toLowerCase()]);
    expect(await statusBei(M, w)).toBe("bestaetigt");
    expect(await statusBei(D, w)).toBe("bestaetigt");
  });

  it("clé « an » : une ANCIENNE entrée de cellule (posée avant la clé) n'est pas déplacée et ne masque pas la réponse plus récente", async () => {
    await cle(null);
    const w = zellWoche(24); await dispoSchreibt(w); await ruhe();
    await dispoErfasst(w, "abgelehnt", "krank");                       // sous la cellule, clé AUS
    await cle("an");
    expect(await antwortFehler(await gesteDerZelle(w.tag))).toBe(null);  // « bestätigt », plus récent, sous la fiche
    expect(await serverKeys(w.tag)).toEqual([`${w.tag}_${ZELLE}`.toLowerCase(), `${w.tag}_${ANNA.name}`.toLowerCase()].sort());
    expect((await serverEintrag(w.tag, ZELLE)).schichten["b0:t2:p1"].st).toBe("abgelehnt");   // rien déplacé
    expect(await statusBei(D, w)).toBe("bestaetigt");
  });

  it("clé « an » : une cellule au nom de la fiche garde sa clé d'aujourd'hui (rien ne change hors du cas visé)", async () => {
    await cle("an");
    const w = woche(25, "07:00-15:00", [BERND, ANNA]); await dispoSchreibt(w); await ruhe();
    const g = await im(M, async () => { const ww = await M.P.planungRepository.readWeek(w.tag); const e = M.W.weekEinsaetze(ww).find((x) => x.name === ANNA.name);
      return { tag: w.tag, name: ANNA.name, maId: ANNA.maId, schichtKey: M.L.sKey(e), snap: M.L.schnappschuss(e, ww.monday), alleSchichten: M.L.alleSchichtenVon(ww, ANNA.name, ANNA.maId), status: "bestaetigt", quelle: "app" }; });
    expect(await antwortFehler(g)).toBe(null);
    const e = await serverEintrag(w.tag, ANNA.name);
    expect([!!e, e && e.zelleFiche]).toEqual([true, undefined]);
  });
});
