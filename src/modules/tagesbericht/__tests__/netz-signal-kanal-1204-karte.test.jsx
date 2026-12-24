// ============================================================
//  M10-A14 (04.12) lot t6b « Kanal und Ruhezeiten » — LA CARTE (SignalKanalKarte.jsx). Mini-rendu sans DOM (mod-1111).
//  DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
//   ① repliée : 0 appel ; ouverte : 1 lecture des réglages + 1 lecture des 4 semaines ; Simulieren = 0 appel ;
//      Übernehmen = 1 appel (forme fermée, version lue, résumé chiffré) ; Verwerfen = 0 appel ; Zurücksetzen = 1 appel
//   ② 42501 : gesperrt ; PT409 : relu ; digest sans battement : refus lisible, aucun appel ; illisible : « nicht gelesen »
//   ③ le dépôt de la maison : les 3 RPC, les trois 55000 distingués ; la clé
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import SignalKanalKarte from "../components/SignalKanalKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { SIGNAL_KANAL_SCHALTER, signalKanalAn, kanalRepository, _bancKanalClientSetzen } from "../zwillingSignalKanal.js";
import { KANAL_TEXT } from "../signalKanal.js";
import { KARTE_NETZ } from "./_netz-cockpit-daten.js";

const g = (id, aktion, signal, iso, n = 1) => ({ id, aktion, signal, erledigt_am: iso, erstellt_am: iso, durch_motor: true, zustand: "ausgefuehrt", empfaenger_n: n });
const VERLAUF = { stichtag: "2026-12-04", von: "2026-11-06", aktionen: [g("a1", "starten", "glocke:krank", "2026-12-01T22:30:00Z", 2), g("a2", "erinnern", "frist:tuev", "2026-12-02T09:00:00Z")] };
const LESEN = { kanaele: [{ signal: "*", kanal: "glocke", ruhe: "keine", ruhe_von: null, ruhe_bis: null, digest_stunde: 7, wochenende: false, version: 3 }],
  liste: [{ version: 3, art: "anwenden", signal: "*", alt: { kanal: "glocke", ruhe: "keine" }, neu: { kanal: "glocke", ruhe: "keine" }, zurueck_auf: null, grund: "erste", von_ich: true, gilt: true }],
  digest: { stunde: 7, bereit: true, offen: 0 }, grenzen: { max_glocken_pro_empfaenger_tag: 3, max_glocken_pro_lauf: 10 } };
const repos = (o = {}) => ({
  verlaufRepo: { verlauf: vi.fn(async () => (o.verlauf === undefined ? VERLAUF : o.verlauf)) },
  repo: { lesen: vi.fn(async () => (o.lesen === undefined ? LESEN : o.lesen)), anwenden: vi.fn(async () => o.anwenden || { version: 4 }), zurueck: vi.fn(async () => o.zurueck || { version: 5 }) },
});
const rufe = (p) => p.repo.lesen.mock.calls.length + p.repo.anwenden.mock.calls.length + p.repo.zurueck.mock.calls.length + p.verlaufRepo.verlauf.mock.calls.length;
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const geste = (r, x) => attr(r, "data-kanal-geste", x)[0];
const wahl = (r, x) => attr(r, "data-kanal-wahl", x)[0];
async function montiert(p) {
  const el = createElement(SignalKanalKarte, { verlaufRepo: p.verlaufRepo, repo: p.repo });
  let r = zeichnen(el);
  return { el, r, neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); return zeichnen(el); } };
}
const offen = async (p) => { const m = await montiert(p); geste(m.r, "oeffnen").props.onClick(); return { ...m, r: await m.neu() }; };

beforeEach(() => { zuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {} }; });
afterEach(() => { abbauen(); _bancKanalClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("① la carte", () => {
  it("repliée : 0 appel ; ouverte : 1 + 1 lectures ; Simulieren 0 appel ; Übernehmen 1 appel ; Zurücksetzen 1 appel", async () => {
    const p = repos();
    const m = await montiert(p);
    await ruhe();
    expect(rufe(p)).toBe(0);
    expect(attr(m.r, "data-kanal-form").length).toBe(0);
    geste(m.r, "oeffnen").props.onClick();
    let r = await m.neu();
    expect([p.repo.lesen.mock.calls.length, p.verlaufRepo.verlauf.mock.calls.length]).toEqual([1, 1]);
    expect(p.verlaufRepo.verlauf.mock.calls[0]).toEqual([28]);
    expect(wahl(r, "signal").kinder.filter((k) => k.tag === "option").map((k) => k.props.value)).toEqual(["*", "frist:tuev", "glocke:krank"]);
    expect(attr(r, "data-kanal-gilt", "glocke").length).toBe(1);
    expect(r.allesText()).toContain("höchstens 3 Glocken je Person und Tag, 10 je Lauf");
    wahl(r, "ruhe").props.onChange({ target: { value: "fenster" } }); r = zeichnen(m.el);
    expect(wahl(r, "von").props.value).toBe("22");
    expect(wahl(r, "bis").props.value).toBe("6");
    const vor = rufe(p);
    geste(r, "simulieren").props.onClick(); r = zeichnen(m.el);
    expect(rufe(p)).toBe(vor);
    expect(attr(r, "data-kanal-ergebnis").length).toBe(1);
    expect(r.allesText()).toContain("alle Signale: Glocke sofort · keine Ruhezeit · Sammelmeldung 07:00 → Glocke sofort · Ruhezeit 22:00–06:00 · Sammelmeldung 07:00");
    expect(attr(r, "data-kanal-zeile", "verschoben").length).toBe(1);
    expect(geste(r, "uebernehmen").props.disabled).toBe(false);   // motif facultatif (24.12)
    attr(r, "data-kanal-grund")[0].props.onChange({ target: { value: "Nachts Ruhe" } }); r = zeichnen(m.el);
    await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.repo.anwenden).toHaveBeenCalledTimes(1);
    const arg = p.repo.anwenden.mock.calls[0][0];
    expect(arg.entwurf).toEqual({ art: "signal_kanal", signal: "*", kanal: "glocke", ruhe: "fenster", ruhe_von: 22, ruhe_bis: 6, digest_stunde: 7, wochenende: false });
    expect(arg.stand).toBe(3);
    expect(arg.grund).toBe("Nachts Ruhe");
    expect(arg.ergebnis).toMatchObject({ art: "signal_kanal", von: "2026-11-06", stichtag: "2026-12-04", gesten: 2, verschoben_neu: 2 });
    expect(r.allesText()).toContain(`${KANAL_TEXT.uebernommen} 4.`);
    expect(p.repo.lesen).toHaveBeenCalledTimes(2);   // relu après l'écriture
    await geste(r, "zuruecksetzen").props.onClick(); r = await m.neu();
    expect(p.repo.zurueck.mock.calls[0][0]).toEqual({ version: 3, grund: "Zurückgesetzt (Version 3)" });
    expect(r.allesText()).toContain(`${KANAL_TEXT.zurueck} 5.`);
  });
  it("un type : « wie alle Signale » proposé ; Verwerfen : 0 appel d'écriture ; inchangé : « Das gilt schon », pas d'Übernehmen", async () => {
    const p = repos();
    let { r, el, neu } = await offen(p);
    wahl(r, "signal").props.onChange({ target: { value: "glocke:krank" } }); r = zeichnen(el);
    expect(wahl(r, "kanal").kinder.filter((k) => k.tag === "option").map((k) => k.props.value)).toEqual(["standard", "glocke", "digest", "still"]);
    geste(r, "simulieren").props.onClick(); r = zeichnen(el);
    expect(attr(r, "data-kanal-fehler", "gleich").length).toBe(1);
    expect(geste(r, "uebernehmen")).toBe(undefined);
    wahl(r, "kanal").props.onChange({ target: { value: "still" } }); r = zeichnen(el);
    geste(r, "simulieren").props.onClick(); r = zeichnen(el);
    expect(attr(r, "data-kanal-zeile", "still").map((k) => r.text(k))).toEqual(["Still (keine Glocke): 0 → 2 (+2)"]);
    geste(r, "verwerfen").props.onClick(); r = await neu();
    expect(p.repo.anwenden).not.toHaveBeenCalled();
    expect(attr(r, "data-kanal-ergebnis").length).toBe(0);
    expect(r.allesText()).toContain(KANAL_TEXT.verworfen);
  });
});

describe("② refus et lectures manquées", () => {
  it("42501 : gesperrt ; PT409 : relu, résultat effacé ; digest sans battement : refus lisible sans appel ; illisible : « nicht gelesen »", async () => {
    for (const [code, erwart] of [["42501", KANAL_TEXT.kein_recht], ["40001", KANAL_TEXT.konflikt]]) {
      zuruecksetzen();
      const p = repos({ anwenden: { fehler: "x", code } });
      let { r, el, neu } = await offen(p);
      wahl(r, "kanal").props.onChange({ target: { value: "still" } }); r = zeichnen(el);
      geste(r, "simulieren").props.onClick(); r = zeichnen(el);
      attr(r, "data-kanal-grund")[0].props.onChange({ target: { value: "Test" } }); r = zeichnen(el);
      await geste(r, "uebernehmen").props.onClick(); r = await neu();
      expect(r.allesText(), code).toContain(erwart);
      if (code === "42501") expect(attr(r, "data-kanal-gesperrt").length).toBe(1);
      else { expect(p.repo.lesen).toHaveBeenCalledTimes(2); expect(attr(r, "data-kanal-ergebnis").length).toBe(0); }
      abbauen();
    }
    zuruecksetzen();
    let p = repos({ lesen: { ...LESEN, digest: { bereit: false } } });
    let o = await offen(p);
    let r = o.r;
    expect(attr(r, "data-kanal-digest", "nicht-bereit").length).toBe(1);
    wahl(r, "kanal").props.onChange({ target: { value: "digest" } }); r = zeichnen(o.el);
    geste(r, "simulieren").props.onClick(); r = zeichnen(o.el);
    expect(r.allesText()).toContain(KANAL_TEXT.digest_nicht_bereit);
    expect(attr(r, "data-kanal-ergebnis").length).toBe(0);
    abbauen(); zuruecksetzen();
    p = repos({ lesen: { fehler: "x", code: "500" }, verlauf: { fehler: "y", code: "500" } });
    o = await offen(p);
    r = o.r;
    expect(attr(r, "data-kanal-nicht-gelesen").map((k) => k.props["data-kanal-nicht-gelesen"]).sort()).toEqual(["kanaele", "verlauf"]);
    expect(geste(r, "simulieren")).toBe(undefined);
  });
});

describe("③ le dépôt et la clé", () => {
  it("les 3 RPC de 20261204200800 ; les trois 55000 distingués (clé, simulation, Sammelmeldung)", async () => {
    const appels = [];
    let fehler = null;
    _bancKanalClientSetzen({ rpc: async (n, a) => { appels.push([n, a]); return fehler ? { data: null, error: fehler } : { data: { ok: n }, error: null }; } });
    expect(await kanalRepository.lesen()).toEqual({ ok: "netz_signal_kanal_lesen" });
    await kanalRepository.anwenden({ entwurf: { art: "signal_kanal" }, grund: "g", stand: 0, ergebnis: { art: "signal_kanal" } });
    await kanalRepository.zurueck({ version: 2, grund: "z" });
    expect(appels).toEqual([["netz_signal_kanal_lesen", {}], ["netz_signal_kanal_anwenden", { p_entwurf: { art: "signal_kanal" }, p_grund: "g", p_stand: 0, p_ergebnis: { art: "signal_kanal" } }],
      ["netz_signal_kanal_zurueck", { p_version: 2, p_grund: "z" }]]);
    fehler = { code: "55000", message: "Ohne aktuelle Simulation keine Übernahme" };
    expect(await kanalRepository.anwenden({})).toMatchObject({ code: "55000", simulation: true });
    fehler = { code: "55000", message: "Sammelmeldung nicht bereit: der Zustell-Lauf läuft nicht" };
    expect(await kanalRepository.anwenden({})).toMatchObject({ code: "55000", nichtBereit: true });
    fehler = { code: "55000", message: "Kanal und Ruhezeiten sind ausgeschaltet" };
    const r = await kanalRepository.lesen();
    expect(r.code).toBe("55000");
    expect(r.simulation).toBe(undefined);
    expect(r.nichtBereit).toBe(undefined);
  });
  it("la clé : vraie seulement sous tagesbericht:netz ET netz:signal_kanal_1204 = « an »", () => {
    const k = (o) => { schalterLeserSetzen(() => o); try { return signalKanalAn(); } finally { schalterLeserSetzen(null); } };
    expect(k({ ...KARTE_NETZ, [SIGNAL_KANAL_SCHALTER]: "an" })).toBe(true);
    for (const w of [undefined, "aus", "AN", "true", ""]) expect(k(w === undefined ? KARTE_NETZ : { ...KARTE_NETZ, [SIGNAL_KANAL_SCHALTER]: w }), String(w)).toBe(false);
    expect(k({ ...KARTE_NETZ, "tagesbericht:netz": "aus", [SIGNAL_KANAL_SCHALTER]: "an" })).toBe(false);
  });
});

describe("lot t6b · porte visuelle — la source de la carte", () => {
  it("jetons de la maison seulement : aucune taille / graisse / hauteur en dur, pas de ModulKopf, icônes LinienIcon, aucun emoji", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../components/SignalKanalKarte.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/font(Size|Weight): *"?\d/);
    expect(src).not.toMatch(/(minHeight|height): *"\d+px"/);
    expect(src).not.toMatch(/ModulKopf/);
    expect(src).toMatch(/import LinienIcon from "..\/..\/gemeinsam\/LinienIcon.jsx"/);
    expect(src).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(src).toContain('fontFamily: "var(--jf)"');
  });
});

describe("lot t6b · porte visuelle — libellés des signaux (R2 §19 a, M3 r3, D9) et indice d'ouverture (§19 b)", () => {
  it("choix « Signal » et versions : GLOCKE_TEXT, puis lesbarerName ; aucune source → l'id tel quel, marqué ; la valeur reste l'id", async () => {
    const verlauf = { ...VERLAUF, aktionen: [g("a1", "starten", "glocke:ma_absage", "2026-12-01T22:30:00Z"), g("a2", "erinnern", "frist:tuev_faellig", "2026-12-02T09:00:00Z"),
      g("a3", "erinnern", "glocke:12", "2026-12-02T10:00:00Z")] };
    const lesen = { ...LESEN, liste: [...LESEN.liste, { version: 2, art: "anwenden", signal: "glocke:ma_absage", alt: { kanal: "standard", ruhe: "standard" },
      neu: { kanal: "digest", ruhe: "standard" }, zurueck_auf: null, grund: "zweite", von_ich: true, gilt: true }] };
    const p = repos({ verlauf, lesen });
    const { r } = await offen(p);
    const opt = wahl(r, "signal").kinder.filter((k) => k.tag === "option");
    expect(opt.map((k) => k.props.value)).toEqual(["*", "frist:tuev_faellig", "glocke:12", "glocke:ma_absage"]);
    expect(opt.map((k) => r.text(k))).toEqual(["Alle Signale", "Tuev Faellig", "glocke:12", "Absage zu einer Schicht"]);
    expect(opt.map((k) => k.props["data-kanal-roh"] !== undefined)).toEqual([false, false, true, false]);
    const v = attr(r, "data-kanal-version", 2).map((k) => r.text(k)).join(" ");
    expect(v).toContain("Absage zu einer Schicht: wie alle Signale");
    expect(v).not.toContain("glocke:ma_absage");
    expect(attr(r, "data-kanal-chevron").length).toBe(1);
  });
  it("D33 : « ereignis:<groupe>:<fait> » par EREIGNIS_TEXT (après GLOCKE_TEXT, avant lesbarerName) — « HU/TÜV fällig », plus « Tuev Faellig »", async () => {
    const verlauf = { ...VERLAUF, aktionen: [g("a1", "erinnern", "ereignis:fuhrpark:tuev_faellig", "2026-12-01T22:30:00Z"), g("a2", "erinnern", "ereignis:rechnung:storno", "2026-12-02T09:00:00Z"),
      g("a3", "erinnern", "ereignis:rechnung:eingang", "2026-12-02T10:00:00Z"),
      g("a4", "erinnern", "ereignis:rechnung:gibt_es_nicht", "2026-12-02T11:00:00Z")] };   // M40-P8 (06.12) netz-libelles-alt ④ : rechnung:eingang a maintenant son texte ; a4 garde le repli lesbarerName couvert
    const lesen = { ...LESEN, liste: [...LESEN.liste, { version: 2, art: "anwenden", signal: "ereignis:fuhrpark:tuev_faellig", alt: { kanal: "standard", ruhe: "standard" },
      neu: { kanal: "digest", ruhe: "standard" }, zurueck_auf: null, grund: "zweite", von_ich: true, gilt: true }] };
    const { r } = await offen(repos({ verlauf, lesen }));
    const opt = wahl(r, "signal").kinder.filter((k) => k.tag === "option");
    expect(opt.map((k) => r.text(k))).toEqual(["Alle Signale", "HU/TÜV fällig", "Rechnung eingegangen", "Rechnung Gibt Es Nicht", "Rechnung storniert"]);   // M40-P8 netz-libelles-alt ④ (hier : « Rechnung Eingang », repli)
    const v = attr(r, "data-kanal-version", 2).map((k) => r.text(k)).join(" ");
    expect(v).toContain("HU/TÜV fällig: wie alle Signale");
    expect(r.allesText()).not.toContain("Tuev Faellig");
    expect(r.allesText()).not.toMatch(/ereignis:/);
  });
  it("la source : le chevron au trait de LinienIcon dans le titre, tourné à l'ouverture", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../components/SignalKanalKarte.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/<LinienIcon name="chevron"/);
    expect(src).toMatch(/rotate\(90deg\)/);
    const ic = fs.readFileSync(new URL("../../gemeinsam/LinienIcon.jsx", import.meta.url), "utf8");
    expect(ic).toMatch(/^ {2}chevron: /m);
  });
});
