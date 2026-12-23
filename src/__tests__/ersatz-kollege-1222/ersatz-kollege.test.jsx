// ============================================================
//  22.12.2026 (AU-8.2) — « ERSATZ VORBEREITEN » NE DÉFAIT PLUS CE QU'UN COLLÈGUE VIENT D'ÉCRIRE.
//
//  Deux fenêtres, un magasin versionné (la mécanique du banc W2). La mienne tient le Wochenplan : la VRAIE file, le VRAI
//  `updateWeek`, le VRAI suivi (`wocheNachziehen`) et les VRAIES deux portes de la fenêtre Ersatz sont extraits d'App.jsx et
//  exécutés ; l'hôte, la chaîne et la porte d'écriture sont les vrais aussi. Le collègue écrit dans le magasin pendant que
//  ma fenêtre ne le sait pas encore.
//  Rouge avant : LOTC_APP=<App.jsx d'avant> (l'ancienne heure revient, le Kasten du collègue disparaît).
//  Données inventées, aucune base.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { block, zeile, klammerAb, ausfuehren } from "../lot-c-app-1111/_app.js";

vi.setConfig({ testTimeout: 60000, hookTimeout: 60000 });   // chaque cas rebâtit son graphe de modules (voir W2, n°487)

const H = { st: [], i: 0, eff: [], ei: 0, faellig: [], schmutzig: false };
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.st)) H.st[k] = typeof init === "function" ? init() : init;
    return [H.st[k], (v) => { const neu = typeof v === "function" ? v(H.st[k]) : v; if (!Object.is(neu, H.st[k])) { H.st[k] = neu; H.schmutzig = true; } }];
  };
  const useEffect = (fn, deps) => {
    const k = H.ei++, alt = H.eff[k];
    const gleich = alt && deps && alt.deps && deps.length === alt.deps.length && deps.every((d, j) => Object.is(d, alt.deps[j]));
    if (!gleich) H.faellig.push({ k, fn, deps });
  };
  const useCallback = (fn) => fn, useMemo = (fn) => fn();
  return { ...R, useState, useEffect, useCallback, useMemo, default: { ...R.default, useState, useEffect, useCallback, useMemo } };
});

const TAG = "05.10-11.10.26", KEY = "plan:week:" + TAG, D = 4;
const VON = "Gerda Muster", DROLE = "einsatzleiter", MINI = "Monat Testperson";
const AN = { "zwilling:plan_wirkung_1213": "an" };

// ---------- le magasin versionné (compare-and-swap), comme le banc W2 ----------
function welt() {
  const tisch = new Map();
  return {
    tisch,
    lies: (k) => { const r = tisch.get(k); return r ? JSON.parse(r.value) : null; },
    saeen: (k, v) => tisch.set(k, { value: JSON.stringify(v), version: 1 }),
    /** Le collègue : il écrit au serveur, ma fenêtre n'en sait rien. */
    kollege(fn) { const r = tisch.get(KEY), v = JSON.parse(r.value); fn(v); tisch.set(KEY, { value: JSON.stringify(v), version: r.version + 1 }); },
    speicher: {
      async get(k) { const r = tisch.get(k); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(k, value, erw) {
        const r = tisch.get(k);
        if (erw && erw.v != null && erw.da && (!r || r.version !== erw.v)) { const e = new Error("Kollision: " + k); e.kollision = true; throw e; }
        const v = (r ? r.version : 0) + 1; tisch.set(k, { value, version: v }); return { version: v };
      },
      subscribe() { return () => {}; },
    },
  };
}
const spiegel = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };

// ---------- la semaine (forme du magasin) ----------
const tag = (sid, zeit = "", kunde = "") => [zeit, kunde, "", "", "", "", "", "", "", "", "", "", "", sid];
const reihe = (name, id, tage, fn = "150 SA") => Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? [fn, name, "", "", id, ""] : [fn, "", "", ""]));
const kasten = (nr, ort, zeit, p) => ({ a: "Übungsweg " + nr, rn: "", t: Array(7).fill(ort), d: Array.from({ length: 7 }, (_, d) => tag(`sid-${nr}-${d}`, zeit, "Musterbahn Beispiel")), p, m: [] });
const SAAT = () => ({ tag: TAG, monday: new Date(2026, 9, 5).toISOString(), blocks: [
  kasten("1", "Musterstadt", "22:00-06:00", [reihe("Karim Muster", "ma-karim", [D])]),
  kasten("2", "Probeheim", "07:00-15:30", [reihe(MINI, "ma-mini", [0], "100 SI")])] });
const STAMM = { mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" }, { id: "ma-adel", name: "Adel Muster" }, { id: "ma-mini", name: MINI, vertrag: "geringfuegig_40" }] };

const CODE = () => [
  block("if(!saveT.current||!saveT.current.plane)saveT.current=schreibFile({", 'toast(schreibFehlerSatz(e,tt(schreibFehlerText(e))),"err");}});'),
  zeile("const saveWeekDebounced=(w)=>saveT.current.plane(w.tag,w);"),
  block("const updateWeek=useCallback((i,mut)=>{", "return{...d,weeks};});},[toast]);"),
  'return { updateWeek, wocheNachziehen: typeof wocheNachziehen==="function"?wocheNachziehen:null, saveT };',
].join("\n");
/** L'attribut `name={…}` de la fenêtre Ersatz dans App.jsx, exécuté ; absent (App d'avant) → undefined. */
function tuer(name, namen) {
  const l = zeile("onWoche={(wo,z)=>"), i = l.indexOf(` ${name}={`);
  if (i < 0) return undefined;
  return ausfuehren(`return ${klammerAb(l, i + name.length + 2).slice(1, -1)};`, namen);
}

const altesDoc = globalThis.document;
let w, M, toasts, konflikte;
beforeEach(async () => {
  Object.assign(H, { st: [], eff: [], faellig: [], i: 0, ei: 0, schmutzig: false });
  w = welt(); toasts = []; konflikte = null;
  w.saeen(KEY, SAAT()); w.saeen("app:stammdaten", STAMM); w.saeen("plan:index", [TAG]);
  w.saeen("state:antraege", [{ id: "antrag-1", typ: "Urlaub", name: "Karim Muster", von: "2026-10-09", bis: "2026-10-09", status: "genehmigt" }]);
  const ls = spiegel(); ls.setItem("v2:read_from", "kv");
  vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls); vi.resetModules(); window.storage = w.speicher;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  const V = await import("../../lib/verlauf.js"); V.setVerlaufAkteur({ name: VON, rolle: "Einsatzleitung", drole: DROLE });
  const imp = async (p) => import(p);
  M = { P: await imp("../../data/repositories/planung.js"), Q: await imp("../../lib/planAntwortUebernehmen.js"), F: await imp("../../lib/schreibfile.js"),
    E: await imp("../../lib/wocheEntwurf.js"), W: await imp("../../lib/planung/planWirkung.js"), K: await imp("../../lib/planung/kontingentDurchgehend.js"),
    V: await imp("../../lib/planung/vertragsKontingent.js"), B: await imp("../../data/backendFlag.js"), SK: await imp("../../lib/schalterKarte.js"),
    A: await imp("../../modules/assistent/planBestaetigt.js"), L: await imp("../../lib/woche.js"),
    Host: (await imp("../../modules/ketten/components/ErsatzKetteHost.jsx")).default, Schirm: (await imp("../../modules/ketten/components/ErsatzVorbereiten.jsx")).default };
});
afterEach(() => {
  if (M) { M.SK.schalterLeserSetzen(null); M.V.kontingentWochenMerken(null); M.K.kontingentDurchgehendMerken({ sd: null, weeks: null, dispo: true }); M.W._planWirkungZuruecksetzen(); }
  vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules();
  if (altesDoc === undefined) delete globalThis.document; else globalThis.document = altesDoc;
});

/** Les clés, pour les deux lecteurs de la maison ; et le Wochenplan « à l'écran » (le bandeau ne parle que là). */
function schalter(karte) {
  M.B._readFromFuerBank(karte); M.SK.schalterLeserSetzen(() => karte);
  globalThis.document = { body: null, querySelector: (s) => (/wochenplan\.tage/.test(s) ? {} : null) };
}
const kinder = (n) => (n && n.props ? [].concat(n.props.children ?? []) : []);
function trouve(n, typ) {
  if (!n || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const x of n) { const t = trouve(x, typ); if (t) return t; } return null; }
  return n.type === typ ? n : trouve(kinder(n), typ);
}
const ruhe = async (n = 30) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };

/** Ma fenêtre : l'écran du Wochenplan avec la fenêtre « Ersatz vorbereiten » ouverte sur la Schicht de Karim. */
async function fenster() {
  let d = { weeks: [await M.P.planungRepository.readWeek(TAG)], stammdaten: STAMM };
  const faellig = [];
  const setData = (f) => { faellig.push(f); setTimeout(() => { for (const g of faellig.splice(0)) d = typeof g === "function" ? g(d) : g; }, 0); };   // React : les réducteurs d'un même geste partent ensemble, dans l'ordre
  const toast = (t, art) => toasts.push([t, art]);
  const app = ausfuehren(CODE(), { useCallback: (f) => f, saveT: { current: null }, schreibFile: M.F.schreibFile, eingabeBeginnt: () => () => {},
    planungRepository: M.P.planungRepository, planBasis: M.P.planBasis, antwortUmbasieren: M.Q.antwortUmbasieren, serverWocheUebernehmen: M.Q.serverWocheUebernehmen,
    umbasierteKonflikte: M.Q.umbasierteKonflikte, wocheNachgezogen: M.Q.wocheNachgezogen, setData, setPlanKonflikte: (k) => { konflikte = k; }, planHinweiseMelden: () => {},
    planSchreibGemeldet: M.A.planSchreibGemeldet, toast, tt: (x) => x, schreibFehlerSatz: (e, s) => `${s} ${e && e.message}`, schreibFehlerText: () => "Fehler",
    wochenIndex: (ws, i) => ws.findIndex((x) => x.tag === i), wocheAendern: M.E.wocheAendern, kontingentWocheSperre: M.K.kontingentWocheSperre, planWirkungMerken: M.W.planWirkungMerken });
  const namen = { updateWeek: app.updateWeek, wocheNachziehen: app.wocheNachziehen, weekTag: TAG };
  const props = () => { const week = d.weeks[0], pd = week.blocks[0].pers[0].perDay[D];
    return { kontext: { weekTag: TAG, block: 0, tag: D, pi: 0, abwesender: M.L.effektiveZelle(pd).name, baustelle: "Musterstadt", datum: "2026-10-09", funktion: "150 SA" }, woche: week,
      befund: { kandidaten: ["Adel Muster"], gesperrt: null, nachgereiht: null }, drole: DROLE, von: VON, darfEingeplant: () => true, toast, maIdVon: () => "ma-adel",
      onWoche: tuer("onWoche", namen), onNachziehen: tuer("onNachziehen", namen) }; };
  const rendre = () => {
    let t, n = 0;
    do { Object.assign(H, { schmutzig: false, i: 0, ei: 0, faellig: [] }); t = M.Host(props()); } while (H.schmutzig && ++n < 10);
    for (const e of H.faellig) { const alt = H.eff[e.k]; if (alt && typeof alt.ab === "function") alt.ab(); H.eff[e.k] = { deps: e.deps, ab: e.fn() }; }
    return trouve(t, M.Schirm).props;
  };
  const geste = async (name, ...a) => { const r = await rendre()[name](...a); await ruhe(); return r; };
  rendre(); await ruhe();
  return { geste, rendre, updateWeek: app.updateWeek, woche: () => d.weeks[0], tippen: (f) => { d = { ...d, weeks: [f(d.weeks[0])] }; },
    /** L'enregistrement différé (400 ms) est parti et répondu. */
    gespeichert: async () => { await ruhe(); await app.saveT.current.fertig(TAG); await ruhe(); },
    async ersatz() { expect(await geste("onErsatzWaehlen", "Adel Muster")).toBe(true); expect(await geste("onJa", "plan_ersetzen")).toBe(true); expect(await geste("onSchrittAusfuehren", "plan_ersetzen")).toBe(true); } };
}
const server = () => M.L.unpackWeek(w.lies(KEY));
const kastenVon = (wo, ort) => wo.blocks.find((b) => b.titles[0] === ort);
const zelle = (wo) => kastenVon(wo, "Musterstadt").pers[0].perDay[D];
const orte = (wo) => wo.blocks.map((b) => b.titles[0]);
const beide = (f, pruef) => { for (const [wo, x] of [["au serveur", server()], ["à l'écran", f.woche()]]) pruef(x, wo); };

describe("un collègue change l'heure pendant que ma fenêtre est en retard", () => {
  it("« Ausführen » : l'Ersatz est posé ET l'heure du collègue reste, au serveur comme à l'écran", async () => {
    const f = await fenster();
    w.kollege((x) => { x.blocks[0].d[D][0] = "23:00-07:00"; x.blocks[1].a = "Neue Adresse 7"; });
    await f.ersatz(); await f.gespeichert();
    beide(f, (x, wo) => {
      expect(kastenVon(x, "Musterstadt").days[D].uhrzeit, wo).toBe("23:00-07:00");
      expect(kastenVon(x, "Probeheim").addr, wo).toBe("Neue Adresse 7");
      expect(zelle(x), wo).toMatchObject({ gemeldet: "Karim Muster", abgerechnet: "Adel Muster", abMaId: "ma-adel" });
    });
    expect(toasts.filter(([, a]) => a === "err")).toEqual([]); expect(konflikte).toBe(null);
  });
  it("« Zurückziehen » : la case revient, l'heure changée entre-temps par le collègue reste", async () => {
    const f = await fenster(); await f.ersatz(); await f.gespeichert();
    w.kollege((x) => { x.blocks[0].d[D][0] = "21:00-05:00"; });
    expect(await f.geste("onSchrittZurueckziehen", "plan_ersetzen", "Karim kommt doch")).toBe(true); await f.gespeichert();
    beide(f, (x, wo) => { expect(kastenVon(x, "Musterstadt").days[D].uhrzeit, wo).toBe("21:00-05:00"); expect(zelle(x).abgerechnet || "", wo).toBe(""); expect(zelle(x).gemeldet, wo).toBe("Karim Muster"); });
  });
  it("un Kasten ajouté DEVANT par le collègue reste, et l'Ersatz va dans la bonne Schicht", async () => {
    const f = await fenster();
    w.kollege((x) => { x.blocks.unshift(kasten("9", "Neuhausen", "06:00-14:00", [reihe("Zoe Probe", "ma-zoe", [D])])); x.blocks[0].p[0][D][2] = "Falscher Name"; });
    await f.ersatz(); await f.gespeichert();
    beide(f, (x, wo) => {
      expect(orte(x), wo).toEqual(["Neuhausen", "Musterstadt", "Probeheim"]);
      expect(zelle(x).abgerechnet, wo).toBe("Adel Muster");
      expect(kastenVon(x, "Neuhausen").pers[0].perDay[D], wo).toMatchObject({ gemeldet: "Zoe Probe", abgerechnet: "Falscher Name" });
    });
    expect(konflikte, "aucune fausse question").toBe(null);
  });
  it("ce que j'ai saisi moi-même pendant le geste reste, à côté du changement du collègue", async () => {
    const f = await fenster();
    await f.geste("onErsatzWaehlen", "Adel Muster"); await f.geste("onJa", "plan_ersetzen");
    w.kollege((x) => { x.blocks[0].d[D][0] = "23:00-07:00"; });
    const lauf = f.rendre().onSchrittAusfuehren("plan_ersetzen");
    f.updateWeek(TAG, (x) => { x.blocks[1].days[1].kunde = "Mein Kunde"; });
    await lauf; await f.gespeichert();
    beide(f, (x, wo) => { expect(kastenVon(x, "Probeheim").days[1].kunde, wo).toBe("Mein Kunde"); expect(kastenVon(x, "Musterstadt").days[D].uhrzeit, wo).toBe("23:00-07:00"); expect(zelle(x).abgerechnet, wo).toBe("Adel Muster"); });
  });
});

describe("le suivi n'est pas un geste de ma part", () => {
  it("bandeau « Wirkung dieser Änderung » : seulement l'Ersatz ; « Rückgängig » laisse l'heure du collègue", async () => {
    schalter(AN);
    const f = await fenster();
    w.kollege((x) => { x.blocks[0].d[D][0] = "23:00-07:00"; });
    await f.ersatz(); await f.gespeichert();
    const s = M.W.planWirkungJetzt();
    expect(s && s.aenderungen.map((a) => a.pfad.join("."))).toEqual([`blocks.0.pers.0.perDay.${D}.abgerechnet`, `blocks.0.pers.0.perDay.${D}.abMaId`]);
    expect(M.W.planWirkungRueckgaengig(s)).toBe(true); await f.gespeichert();
    beide(f, (x, wo) => { expect(kastenVon(x, "Musterstadt").days[D].uhrzeit, wo).toBe("23:00-07:00"); expect(zelle(x).abgerechnet || "", wo).toBe(""); });
  });
  it("Planung nach Vertrag : le dépassement accordé par le collègue n'arrête pas ma fenêtre et n'est pas défait", async () => {
    const karte = { ...AN, [M.V.KONTINGENT_SCHALTER]: "an", [M.V.KONTINGENT_SPERRE_SCHALTER]: "an", [M.V.KONTINGENT_DURCHGEHEND_SCHALTER]: "an", [M.V.KONTINGENT_MONAT_SCHALTER]: "an" };
    schalter(karte); M.K._durchgehendFuerBank({ lesen: async () => [], sd: STAMM });
    const f = await fenster(); M.K.kontingentDurchgehendMerken({ sd: STAMM, weeks: [f.woche()], dispo: true }); M.V.kontingentWochenMerken([f.woche()]);
    const mehr = (p) => { for (let d = 0; d < 7; d++) p[0][d] = ["100 SI", MINI, "", "", "ma-mini", ""]; };
    // témoin : la même saisie, faite chez moi, est bien arrêtée (56 h pour 40 h au mois)
    f.updateWeek(TAG, (x) => { for (let d = 0; d < 7; d++) x.blocks[1].pers[0].perDay[d] = { funktion: "100 SI", gemeldet: MINI, abgerechnet: "", auto: "", maId: "ma-mini", abMaId: "" }; }); await ruhe();
    expect(toasts.map(([t]) => t).join(" ")).toContain("Einplanung gesperrt"); toasts.length = 0;
    w.kollege((x) => { mehr(x.blocks[1].p); });
    await f.ersatz(); await f.gespeichert();
    expect(toasts.map(([t]) => t).join(" ")).not.toContain("gesperrt");
    beide(f, (x, wo) => { expect(kastenVon(x, "Probeheim").pers[0].perDay.filter((z) => z.gemeldet === MINI).length, wo).toBe(7); expect(zelle(x).abgerechnet, wo).toBe("Adel Muster"); });
  });
});

describe("wocheNachgezogen, seule", () => {
  const klon = (x) => JSON.parse(JSON.stringify(x));
  const lage = () => { const a = M.L.unpackWeek(SAAT()); return { a, d: { weeks: [a], rest: 1 } }; };
  const file = (offen) => { const plan = []; return { plan, offenerWert: () => offen, plane: (t, x) => plan.push([t, x]) }; };
  it("rien n'attend dans la file : l'écran suit, rien ne repart ; une valeur attend : c'est la semaine fusionnée qui part", () => {
    const { a, d } = lage(), s = klon(a); s.blocks[0].days[D].uhrzeit = "23:00-07:00";
    const leer = file(undefined), r = M.Q.wocheNachgezogen(d, TAG, a, s, leer);
    expect(r.weeks[0].blocks[0].days[D].uhrzeit).toBe("23:00-07:00"); expect(r.rest).toBe(1); expect(leer.plan).toEqual([]); expect(d.weeks[0]).toBe(a);
    const voll = file(a), r2 = M.Q.wocheNachgezogen(d, TAG, a, s, voll);
    expect(voll.plan).toEqual([[TAG, r2.weeks[0]]]);
  });
  it("le même champ changé des deux côtés : la valeur enregistrée reste et la question se pose", () => {
    const { a, d } = lage(), ich = klon(a), er = klon(a); ich.blocks[1].days[0].kunde = "Ich"; er.blocks[1].days[0].kunde = "Kollege";
    const r = M.Q.wocheNachgezogen({ ...d, weeks: [ich] }, TAG, a, er, file(ich));
    expect(r.weeks[0].blocks[1].days[0].kunde).toBe("Kollege");
    expect(M.Q.umbasierteKonflikte(TAG, [])).toEqual([expect.objectContaining({ pfad: "blocks.1.days.0.kunde", meins: "Ich", server: "Kollege" })]);
    M.Q.umbasierteKonflikteVerwerfen(TAG);
  });
  it("semaine qui n'est plus chargée, ou réponse absente : rien ne bouge", () => {
    const { a, d } = lage();
    expect(M.Q.wocheNachgezogen(d, "12.10-18.10.26", a, a, null)).toBe(d); expect(M.Q.wocheNachgezogen(d, TAG, null, a, null)).toBe(d);
    expect(M.Q.wocheNachgezogen(d, TAG, a, null, null)).toBe(d); expect(M.Q.wocheNachgezogen(null, TAG, a, a, null)).toBe(null);
  });
});
