// ============================================================
//  TAGESBERICHT · F4b — LA DICTÉE EN LIGNE DU NAVIGATEUR (clé CLIENT tagesbericht:diktat_online, décision de la GF du
//  27.11.2026 ; fiche docs/schalter/tagesbericht-diktat-online.md). MONDE INVENTÉ (_f3f4Welt.js). Aucun réseau : le
//  moteur de reconnaissance est un double ; fetch est un espion qui doit rester muet.
//  ① pur : textEinsetzen (au curseur), diktatWeg (local préféré, sinon en ligne, sinon rien), onlineDiktieren (accord
//     distinct, jamais processLocally, de-DE, interimResults).
//  ② sources : aucune sonde ni objet de reconnaissance au montage ; aucune requête, aucun enregistrement ; l'accord en
//     ligne est la seule écriture neuve.
//  ③ rendu réel (react-dom/server) : clé diktat_online éteinte = MÊMES OCTETS qu'hier ; DiktatFuer muet hors clé.
//  ④ comportement (miniHooks, TagEditor) : ZUSTIMMUNG IM TEAM (Geschäftsleitung, 27.11.2026) — sous la clé, le clic
//     démarre directement (aucun dialogue « Einverstanden » / « Abbrechen », aucune Leiste de retrait), SANS
//     processLocally, texte au curseur ; local prêt → chemin local, sans dialogue non plus ; API absente → aucun micro ;
//     clé éteinte → rien. Le dialogue en ligne reste testé sur le composant hors clé (moteur avec accord par appareil).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";
import { BASIS_BERICHT, HEUTE, T_TOUREN } from "./_f3f4Welt.js";

const D = vi.hoisted(() => ({ schreib: null }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
}));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../smart/speicher.js", () => ({ geraeteSpeicher: () => null }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { DIKTAT_SCHALTER, DIKTAT_ONLINE_SCHALTER, tagesberichtDiktatOnlineAn } from "../schalter.js";
import { DIKTAT_ZUSTIMMUNG_KEY } from "../diktat.js";
import { textEinsetzen, diktatWeg, onlineDiktieren, onlineMoeglich, teamZustimmung, DIKTAT_ONLINE_ZUSTIMMUNG_KEY, DIKTAT_ONLINE_ZUSTIMMUNG_TEXT } from "../diktatOnline.js";
import { lokalDiktieren } from "../diktat.js";

const karte = (k) => schalterLeserSetzen(k == null ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const DIKTAT = { ...MODUL, [DIKTAT_SCHALTER]: "an" };
const ONLINE = { ...DIKTAT, [DIKTAT_ONLINE_SCHALTER]: "an" };
const ABEND = new Date("2026-11-24T16:30:00Z");

/** Le moteur inventé. `lokal` : la classe sait reconnaître sur l'appareil (available + processLocally) et répond `stand`. */
const moteur = ({ lokal = false, stand = "available" } = {}) => {
  const instanzen = [];
  class Rek {
    constructor() { this.gestartet = false; this.lokalBeimStart = undefined; instanzen.push(this); }
    start() { this.gestartet = true; this.lokalBeimStart = this.processLocally; }
    stop() { if (this.onend) this.onend(); }
    abort() {}
    sagen(text, endgueltig) { this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: endgueltig })] }); }
    fehler(code) { this.onerror && this.onerror({ error: code }); }
  }
  if (lokal) { Rek.prototype.processLocally = false; Rek.available = vi.fn(async () => stand); }
  return { Rek, instanzen };
};
const speicherNeu = () => {
  const daten = new Map();
  return { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k), daten,
    get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
};

afterEach(() => { karte(null); });

// ① ------------------------------------------------------------------------------------------------
describe("① pur", () => {
  it("textEinsetzen : au curseur, la sélection remplacée, une espace de part et d'autre si besoin ; sans curseur, à la fin", () => {
    expect(textEinsetzen("", "Hallo")).toBe("Hallo");
    expect(textEinsetzen("Touren planen", "morgen", [7, 7])).toBe("Touren morgen planen");
    expect(textEinsetzen("Touren planen", "verteilen", [7, 13])).toBe("Touren verteilen");
    expect(textEinsetzen("Touren", "planen")).toBe("Touren planen");
    expect(textEinsetzen("Touren ", "planen", [99, 99])).toBe("Touren planen");
    expect(textEinsetzen("abc", "   ", [1, 1])).toBe("abc");
  });
  it("diktatWeg : local prêt → « lokal » ; sinon classe présente → « online » ; aucune API → null", async () => {
    expect(await diktatWeg({ w: { SpeechRecognition: moteur({ lokal: true }).Rek } })).toBe("lokal");
    expect(await diktatWeg({ w: { webkitSpeechRecognition: moteur().Rek } })).toBe("online");
    expect(await diktatWeg({ w: { SpeechRecognition: moteur({ lokal: true, stand: "downloadable" }).Rek } })).toBe("online");
    expect(await diktatWeg({ w: {} })).toBe(null);
    expect(onlineMoeglich({})).toBe(false);
  });
  it("onlineDiktieren : sans accord EN LIGNE rien n'est créé (l'accord local ne suffit pas) ; avec, de-DE, interimResults, jamais processLocally", () => {
    const { Rek, instanzen } = moteur();
    const ls = speicherNeu();
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");
    const ende = vi.fn();
    onlineDiktieren({ w: { SpeechRecognition: Rek }, speicher: ls, onEnde: ende });
    expect(ende).toHaveBeenCalledWith("nicht_erlaubt");
    expect(instanzen).toHaveLength(0);
    ls.setItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY, "ja");
    const texte = [];
    onlineDiktieren({ w: { webkitSpeechRecognition: Rek }, speicher: ls, onText: (t, e) => texte.push([t, e]), onEnde: ende });
    expect(instanzen).toHaveLength(1);
    const r = instanzen[0];
    expect(r.gestartet).toBe(true);
    expect(r.lokalBeimStart).toBeUndefined();
    expect("processLocally" in r).toBe(false);
    expect(r.lang).toBe("de-DE");
    expect(r.interimResults).toBe(true);
    expect(r.continuous).toBe(false);
    r.sagen("Hallo", false); r.sagen("Hallo Welt", true); r.fehler("network");
    expect(texte).toEqual([["Hallo", false], ["Hallo Welt", true]]);
    expect(ende).toHaveBeenLastCalledWith("fehler:network");
  });
  it("la clé : effective seulement avec modul ET diktat ET diktat_online = an", () => {
    for (const k of [null, MODUL, DIKTAT, { ...MODUL, [DIKTAT_ONLINE_SCHALTER]: "an" }, { ...DIKTAT, [DIKTAT_ONLINE_SCHALTER]: "ein" }]) {
      karte(k); expect(tagesberichtDiktatOnlineAn(), JSON.stringify(k)).toBe(false);
      expect(teamZustimmung(), JSON.stringify(k)).toBe(false);
    }
    karte(ONLINE); expect(tagesberichtDiktatOnlineAn()).toBe(true);
    expect(teamZustimmung()).toBe(true);
  });
  it("Zustimmung im Team : `team` ouvre le moteur sans accord par appareil (en ligne ET local), rien n'est écrit au stockage", () => {
    const { Rek, instanzen } = moteur();
    const ls = speicherNeu();
    const ende = vi.fn();
    onlineDiktieren({ w: { SpeechRecognition: Rek }, speicher: ls, onEnde: ende, team: true });
    expect(ende).not.toHaveBeenCalled();
    expect(instanzen).toHaveLength(1);
    expect(instanzen[0].gestartet).toBe(true);
    expect("processLocally" in instanzen[0]).toBe(false);
    expect(instanzen[0].lang).toBe("de-DE");
    const m = moteur({ lokal: true });
    lokalDiktieren({ w: { SpeechRecognition: m.Rek }, speicher: ls, onEnde: ende, team: true });
    expect(m.instanzen).toHaveLength(1);
    expect(m.instanzen[0].lokalBeimStart).toBe(true);
    expect(ls.length).toBe(0);
    // sans `team` (clé éteinte) : le refus d'hier
    onlineDiktieren({ w: { SpeechRecognition: Rek }, speicher: ls, onEnde: ende });
    expect(ende).toHaveBeenLastCalledWith("nicht_erlaubt");
    lokalDiktieren({ w: { SpeechRecognition: m.Rek }, speicher: ls, onEnde: ende });
    expect(ende).toHaveBeenLastCalledWith("nicht_erlaubt");
    expect(instanzen).toHaveLength(1);
    expect(m.instanzen).toHaveLength(1);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② sources", () => {
  const MODUL_DIR = fileURLToPath(new URL("../", import.meta.url));
  const lesen = (rel) => readFileSync(path.join(MODUL_DIR, rel), "utf8");
  const ohneKommentar = (q) => q.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  it("aucun son gardé ni envoyé par Josan : ni micro ouvert, ni enregistrement, ni requête ; seule écriture neuve : l'accord en ligne", () => {
    for (const f of ["diktatOnline.js", "components/DiktatKnopf.jsx"]) {
      const q = ohneKommentar(lesen(f));
      expect(q, f).not.toMatch(/MediaRecorder|getUserMedia|AudioContext|new Blob|createObjectURL|indexedDB|sessionStorage|fetch\(|sendBeacon|WebSocket|XMLHttpRequest|supabase|\.rpc\(/);
    }
    expect([...lesen("diktatOnline.js").matchAll(/setItem\(([^,]+),/g)].map((m) => m[1].trim())).toEqual(["DIKTAT_ONLINE_ZUSTIMMUNG_KEY"]);
    expect(ohneKommentar(lesen("diktatOnline.js"))).not.toMatch(/processLocally/);
    expect(DIKTAT_ONLINE_ZUSTIMMUNG_KEY).not.toBe(DIKTAT_ZUSTIMMUNG_KEY);
    expect(DIKTAT_ONLINE_ZUSTIMMUNG_TEXT).toContain("an den Anbieter Ihres Browsers");
    expect(DIKTAT_ONLINE_ZUSTIMMUNG_TEXT).toContain("Josan speichert keine Aufnahme");
  });
  it("aucune sonde ni objet de reconnaissance au montage : `new Rek` seulement dans onlineDiktieren, appelé au clic", () => {
    const q = ohneKommentar(lesen("components/DiktatKnopf.jsx"));
    expect(q).not.toMatch(/new\s+Rek|available\(/);
    // dans le composant, diktatWeg (la sonde locale) et onlineDiktieren ne sont appelés que dans klickOnline / starten
    const effekte = [...q.matchAll(/useEffect\(\(\) => \{[\s\S]*?\}, \[[^\]]*\]\);/g)].map((m) => m[0]).join("\n");
    expect(effekte).not.toMatch(/diktatWeg|onlineDiktieren|lokalDiktieren|lokalBereit/);
  });
});

// ③ ------------------------------------------------------------------------------------------------
describe("③ rendu réel (react-dom/server)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { DiktatFuer } = await import("../components/DiktatKnopf.jsx");
  const sha = (x) => createHash("sha256").update(x).digest("hex");
  const EMPREINTE_EDITOR = "1d70afba761a2687d94b99d225aa30a63717be4751b0adb755413413e78a6782";   // josan-diktat ③
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(ABEND); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("clé diktat_online éteinte (ou allumée sans navigateur) : l'éditeur d'hier, MÊMES OCTETS", () => {
    for (const k of [DIKTAT, { ...DIKTAT, [DIKTAT_ONLINE_SCHALTER]: "aus" }, ONLINE]) {
      karte(k);
      expect(sha(renderToStaticMarkup(<TagEditor bericht={BASIS_BERICHT} datum={HEUTE} onGespeichert={() => {}} />)), JSON.stringify(k)).toBe(EMPREINTE_EDITOR);
    }
  });
  it("DiktatFuer : rien hors clé ou sans API ; sous la clé avec API, un micro « Diktieren: … »", () => {
    vi.stubGlobal("window", { webkitSpeechRecognition: moteur().Rek, localStorage: speicherNeu() });
    for (const k of [null, MODUL, DIKTAT, { ...DIKTAT, [DIKTAT_ONLINE_SCHALTER]: "aus" }]) {
      karte(k);
      expect(renderToStaticMarkup(<DiktatFuer feldId="f1" feldLabel="Notiz" />), JSON.stringify(k)).toBe("");
    }
    karte(ONLINE);
    const h = renderToStaticMarkup(<DiktatFuer feldId="f1" feldLabel="Notiz" />);
    expect(h).toContain('data-anker="tagesbericht.diktat"');
    expect(h).toContain('aria-label="Diktieren: Notiz"');
    vi.stubGlobal("window", { localStorage: speicherNeu() });        // Firefox : aucune API
    expect(renderToStaticMarkup(<DiktatFuer feldId="f1" feldLabel="Notiz" />)).toBe("");
  });
});

// ④ ------------------------------------------------------------------------------------------------
describe("④ comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: DiktatKnopf } = await import("../components/DiktatKnopf.jsx");
  const { schalterLeserSetzen: leserSetzen } = await import("../../../lib/schalterKarte.js");
  const k2 = (k) => leserSetzen(k == null ? null : () => k);

  const ruhe = async () => { for (let k = 0; k < 8; k++) { await new Promise((r) => setImmediate(r)); for (let j = 0; j < 10; j++) await Promise.resolve(); } };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const knoepfe = (b, wort) => alle(b, (n) => n.type === "button" && text(n).includes(wort));
  const mikros = (b) => alle(b, (n) => n.type === "button" && String(n.props["aria-label"] || "").startsWith("Diktieren"));

  const umgebung = ({ rek = null, webkit = false, feld = null } = {}) => {
    const ls = speicherNeu();
    const w = new EventTarget();
    w.localStorage = ls;
    const medien = { getUserMedia: vi.fn(async () => { throw new Error("darf nie gerufen werden"); }) };
    w.navigator = { onLine: true, mediaDevices: medien };
    w.MediaRecorder = vi.fn();
    if (rek) { if (webkit) w.webkitSpeechRecognition = rek; else w.SpeechRecognition = rek; }
    vi.stubGlobal("window", w);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", getElementById: (id) => (feld && feld.id === id ? feld : null) }));
    vi.stubGlobal("navigator", w.navigator);
    return { w, ls, medien };
  };

  let fetchSpion;
  beforeEach(() => {
    zuruecksetzen();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] }); vi.setSystemTime(ABEND);
    D.schreib = vi.fn(async ({ datum, version }) => ({ datum, status: null, von: null, bis: null, version: (version || 0) + 1, nachgetragen: false, eintraege: [] }));
    fetchSpion = vi.fn(async () => { throw new Error("kein Netz im Banc"); });
    vi.stubGlobal("fetch", fetchSpion);
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); k2(null); });

  const el = () => <TagEditor bericht={BASIS_BERICHT} datum={HEUTE} onGespeichert={() => {}} />;

  it("micro visible dès le montage sous la clé (aucune sonde, aucun objet créé) ; API absente : aucun micro ; clé éteinte : rien", async () => {
    const { Rek, instanzen } = moteur({ lokal: true });
    umgebung({ rek: Rek, webkit: true }); k2(ONLINE);
    let b = await rendern(el(), R); await ruhe(); b = await rendern(el(), R, 2);
    expect(mikros(b)).toHaveLength(6);                          // 2 tâches × 3 champs
    expect(Rek.available).not.toHaveBeenCalled();               // r3 : aucune sonde au montage
    expect(instanzen).toHaveLength(0);
    // Firefox : pas d'API → pas de micro, rien ne casse
    zuruecksetzen(); umgebung(); k2(ONLINE);
    b = await rendern(el(), R); await ruhe(); b = await rendern(el(), R, 2);
    expect(mikros(b)).toEqual([]);
    expect(finden(b, "data-anker", "tagesbericht.diktat")).toEqual([]);
    // clé diktat_online éteinte, navigateur sans reconnaissance locale : rien (comme hier)
    zuruecksetzen(); const m2 = moteur(); umgebung({ rek: m2.Rek, webkit: true }); k2(DIKTAT);
    b = await rendern(el(), R); await ruhe(); b = await rendern(el(), R, 2);
    expect(mikros(b)).toEqual([]);
    expect(m2.instanzen).toHaveLength(0);
  });

  const keineZustimmungUi = (b) => {
    expect(text(b)).not.toContain(DIKTAT_ONLINE_ZUSTIMMUNG_TEXT);
    expect(text(b)).not.toContain("Die Spracherkennung läuft nur auf diesem Gerät.");
    expect(knoepfe(b, "Einverstanden")).toEqual([]);
    expect(knoepfe(b, "Abbrechen")).toEqual([]);
    expect(knoepfe(b, "Zustimmen und diktieren")).toEqual([]);
    expect(knoepfe(b, "widerrufen")).toEqual([]);
    expect(knoepfe(b, "Zustimmung zurückziehen")).toEqual([]);
    expect(finden(b, "data-anker", "tagesbericht.diktat.zustimmung")).toEqual([]);
    expect(finden(b, "data-anker", "tagesbericht.diktat.online.zustimmung")).toEqual([]);
    expect(finden(b, "data-anker", "tagesbericht.diktat.online.frage")).toEqual([]);
  };

  it("Zustimmung im Team : le PREMIER clic démarre directement, sans dialogue ; rouge (hoert), texte au champ ; aucune Leiste, rien écrit", async () => {
    const { Rek, instanzen } = moteur();
    const { ls, medien, w } = umgebung({ rek: Rek, webkit: true }); k2(ONLINE);
    const e = el();
    let b = await rendern(e, R); await ruhe(); b = await rendern(e, R, 2);
    keineZustimmungUi(b);
    const mikro = mikros(b).find((k) => String(k.props["aria-label"]).startsWith("Diktieren: Geplante"));
    mikro.props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    keineZustimmungUi(b);
    expect(ls.getItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY)).toBeNull();     // aucun accord par personne écrit
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBeNull();
    expect(instanzen).toHaveLength(1);
    const r = instanzen[0];
    expect(r.gestartet).toBe(true);
    expect(r.lokalBeimStart).toBeUndefined();
    expect("processLocally" in r).toBe(false);
    expect(r.lang).toBe("de-DE");
    expect(r.interimResults).toBe(true);
    const hoert = alle(b, (n) => n.type === "button" && String(n.props.className || "").split(" ").includes("tb-diktat-knopf--hoert"));
    expect(hoert).toHaveLength(1);
    expect(String(hoert[0].props["aria-label"])).toMatch(/^Diktat beenden: /);
    expect(text(b)).toContain("Ich höre zu … (Erkennung über den Browser)");
    r.sagen("Touren für", false);
    b = await rendern(e, R, 1);
    expect(text(b)).toContain("Touren für");
    expect(instanzen[0].gestartet).toBe(true);                        // l'écoute n'est pas coupée faute d'accord stocké
    r.sagen("Touren für morgen planen", true);
    r.stop();
    b = await rendern(e, R, 1);
    const geplant = alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + T_TOUREN + "-geplant"));
    expect(geplant.map((n) => n.props.value)).toContain("Touren für morgen planen");
    keineZustimmungUi(b);
    expect(mikros(b).length).toBeGreaterThan(0);
    // aucun envoi automatique, aucun son gardé
    expect(medien.getUserMedia).not.toHaveBeenCalled();
    expect(w.MediaRecorder).not.toHaveBeenCalled();
    expect(fetchSpion).not.toHaveBeenCalled();
  });

  it("clé éteinte (diktat_online AUS) : le composant en ligne garde l'accord d'hier — « Einverstanden » / « Abbrechen », rien ne démarre sans", async () => {
    const { Rek, instanzen } = moteur();
    const { ls, w } = umgebung({ rek: Rek, webkit: true }); k2(DIKTAT);
    const e = <DiktatKnopf online feldLabel="Notiz" speicher={ls} w={w} onText={() => {}} />;
    let b = await rendern(e, R);
    ls.setItem(DIKTAT_ZUSTIMMUNG_KEY, "ja");                          // l'accord local ne vaut pas pour le mode en ligne
    mikros(b)[0].props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    expect(text(b)).toContain(DIKTAT_ONLINE_ZUSTIMMUNG_TEXT);
    expect(knoepfe(b, "Einverstanden")).toHaveLength(1);
    expect(instanzen).toHaveLength(0);
    knoepfe(b, "Abbrechen")[0].props.onClick();
    b = await rendern(e, R, 1);
    expect(instanzen).toHaveLength(0);
    expect(ls.getItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY)).toBeNull();
    mikros(b)[0].props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    knoepfe(b, "Einverstanden")[0].props.onClick();
    await rendern(e, R, 1);
    expect(ls.getItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY)).toBe("ja");
    expect(instanzen).toHaveLength(1);
    expect("processLocally" in instanzen[0]).toBe(false);
    expect(fetchSpion).not.toHaveBeenCalled();
  });

  it("erreur (pas de réseau) : une ligne claire, data-art=fehler, le micro revient", async () => {
    const { Rek, instanzen } = moteur();
    const { ls, w } = umgebung({ rek: Rek, webkit: true }); k2(ONLINE);
    ls.setItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY, "ja");
    const e = <DiktatKnopf online feldLabel="Notiz" speicher={ls} w={w} onText={() => {}} />;
    let b = await rendern(e, R);
    mikros(b)[0].props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    expect(instanzen).toHaveLength(1);
    instanzen[0].fehler("network");
    b = await rendern(e, R, 1);
    const zeile = finden(b, "role", "status")[0];
    expect(text(zeile)).toBe("Keine Internetverbindung — das Diktat über den Browser braucht Netz.");
    expect(zeile.props["data-art"]).toBe("fehler");
    expect(mikros(b)).toHaveLength(1);
  });

  it("champ hors du TagEditor (DiktatFuer) : le texte va AU CURSEUR du champ du DOM, comme une frappe (événement input)", async () => {
    const { Rek, instanzen } = moteur();
    class Feld { constructor() { this.id = "notiz-1"; this._v = "Bitte bis Freitag."; this.selectionStart = 6; this.selectionEnd = 6; this.maxLength = 500; this.ereignisse = []; }
      get value() { return this._v; } set value(v) { this._v = v; } dispatchEvent(ev) { this.ereignisse.push(ev.type); return true; } }
    const feld = new Feld();
    const { ls, w } = umgebung({ rek: Rek, webkit: true, feld }); k2(ONLINE);
    ls.setItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY, "ja");
    const e = <DiktatKnopf online feldId="notiz-1" feldLabel="Notiz" speicher={ls} w={w} />;
    let b = await rendern(e, R);
    mikros(b)[0].props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    instanzen[0].sagen("die Liste", true); instanzen[0].stop();
    await rendern(e, R, 1);
    expect(feld.value).toBe("Bitte die Liste bis Freitag.");
    expect(feld.ereignisse).toEqual(["input"]);
  });

  it("local prêt : le chemin local (processLocally avant start), démarré DIRECTEMENT — Zustimmung im Team, aucun dialogue", async () => {
    const { Rek, instanzen } = moteur({ lokal: true });
    const { ls } = umgebung({ rek: Rek }); k2(ONLINE);
    const e = el();
    let b = await rendern(e, R); await ruhe(); b = await rendern(e, R, 2);
    keineZustimmungUi(b);
    mikros(b)[0].props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    expect(Rek.available).toHaveBeenCalledWith({ langs: ["de-DE"], processLocally: true });
    keineZustimmungUi(b);
    expect(instanzen).toHaveLength(1);
    expect(instanzen[0].gestartet).toBe(true);
    expect(instanzen[0].lokalBeimStart).toBe(true);
    expect(text(b)).toContain("Ich höre zu … (nur auf diesem Gerät)");
    expect(ls.getItem(DIKTAT_ZUSTIMMUNG_KEY)).toBeNull();
    expect(ls.getItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY)).toBeNull();
  });
});
