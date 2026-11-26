// ============================================================
//  TAGESBERICHT · KOMPAKT — les réserves du verdict k97p (26.11.2026). ROUGE sans les correctifs.
//  R1 · garde d'ordre : un Geplant du jour envoyé que le serveur ne rend pas (serveur sans 20261126100000) n'est
//       jamais perdu en silence — le brouillon le garde, l'erreur se dit sous le champ, rien n'est marqué « gespeichert ».
//  R2 · « saisi » : un jour qui n'a QUE le Geplant du jour est saisi — logic.tagErfasst (forme Bericht et Team), le
//       compte des Geplant, le Stand et le prochain jour ouvert du magasin de démo (mêmes règles que le serveur).
//  N2 · « Meine Daten » (Art. 15) montre le Geplant du jour d'une année, et le vermerk de son changement.
//  Données inventées (aucune personne). hooks.js, lib/frage.js, le client Supabase et la bande sont des doubles.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ schreib: null, frage: null, summe: null, jahr: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null }),
  useAuskunft: (jahr) => (jahr == null ? D.summe : D.jahr),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  auskunftHolen: async () => null,
}));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => false }));

const AN = { "tagesbericht:modul": "an", "tagesbericht:kompakt": "an" };
const PROFIL = "00000000-0000-4000-8000-0000000000cc";
const T1 = "00000000-0000-4000-8000-000000000021";
const MO = "2026-11-23";
const HEUTE = new Date("2026-11-23T10:00:00Z");
const bericht = () => ({
  profil_id: PROFIL, standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "tank", name: "Tank", position: 1 }],
  zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [],
});

// R2 · logique pure ----------------------------------------------------------------------------------
describe("R2 · un jour avec SEULEMENT le Geplant du jour est saisi", async () => {
  const { tagErfasst, periodenKennzahlen } = await import("../logic.js");
  const SK = await import("../../../lib/schalterKarte.js");
  const { demoSpeicherErstellen, DEMO_PROFILE } = await import("../demo.js");
  const { tagNutzlast } = await import("../repository.js");
  it("tagErfasst (forme Bericht et Team) et le compte des Geplant", () => {
    const tag = { datum: "2026-11-20", status: null, eintraege: [], geplant: "Akten Freitag" };
    expect(tagErfasst(tag)).toBe(true);
    expect(tagErfasst({ ...tag, geplant: "  " })).toBe(false);
    expect(tagErfasst({ datum: "2026-11-20", status: null, n_erledigt: 0, n_geplant: 1, n_ziel: 0 })).toBe(true);
    const k = periodenKennzahlen([tag], "2026-11-16", "2026-11-22", { heute: "2026-11-23" });
    expect(k.geplant).toBe(1);
    expect(k.offeneTage).not.toContain("2026-11-20");
  });
  it("le magasin de démo (règles du serveur) : Stand, Team n_geplant, nachgetragen", async () => {
    SK.schalterLeserSetzen(() => ({ ...AN, "tagesbericht:erinnerung": "an" }));
    try {
      const s = demoSpeicherErstellen({ heute: "2026-11-26" });
      const offen = (x) => (x.personen || x.liste || []).find((p) => p.profil_id === DEMO_PROFILE.anna);
      const vorher = s.standLesen({ von: "2026-11-02", bis: "2026-11-25" });
      // un jour dû et encore OUVERT d'Anna, de plus de 7 jours : le Geplant du jour seul le rend saisi (et nachgetragen)
      const a = offen(vorher);
      const tage = (a && (a.offene_tage || a.offen || [])) || [];
      const d = tage.find((x) => x < "2026-11-18");
      expect(d, "un jour ouvert ancien dans la démo").toBeTruthy();
      const da = s.lesen({ von: d, bis: d }).tage.find((g) => g.datum === d);
      const r = s.tagSchreiben({ datum: d, version: da ? da.version : null,
        tag: tagNutzlast({ status: da ? da.status : null, von: da ? da.von : null, bis: da ? da.bis : null, geplant: "Nur geplant",
          eintraege: (da ? da.eintraege : []).map((x) => ({ ...x })) }) });
      expect(r, JSON.stringify(r)).toHaveProperty("geplant", "Nur geplant");
      expect(r.nachgetragen).toBe(true);
      const nachher = offen(s.standLesen({ von: "2026-11-02", bis: "2026-11-25" }));
      expect((nachher.offene_tage || nachher.offen || [])).not.toContain(d);
      const team = s.team({ von: d, bis: d });
      const g = team.personen.find((p) => p.profil_id === DEMO_PROFILE.anna).tage.find((t) => t.datum === d);
      expect(g.n_geplant).toBe(1);
    } finally { SK.schalterLeserSetzen(null); }
  });
});

// R1 · garde d'ordre (miniHooks) ------------------------------------------------------------------------
describe("R1 · garde d'ordre : un serveur sans la colonne ne perd jamais le Geplant du jour en silence", async () => {
  vi.resetModules();
  const { miniReact, rendern, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  const AUFRAEUMEN = new Set();
  vi.doMock("react", async () => {
    const m = miniReact(await vi.importActual("react"));
    const useEffect = (fn, deps) => m.useEffect(() => {
      const c = fn();
      if (typeof c !== "function") return c;
      const w = () => { AUFRAEUMEN.delete(w); c(); };
      AUFRAEUMEN.add(w);
      return w;
    }, deps);
    return { ...m, useEffect, default: { ...m.default, useEffect } };
  });
  const R = await import("react");
  const SK = await import("../../../lib/schalterKarte.js");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const tagFeld = (b) => alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-tag-geplant"))[0];
  const textVon = (n) => { const t = []; const geh = (x) => { if (typeof x === "string") t.push(x); else if (Array.isArray(x)) x.forEach(geh); else if (x && typeof x === "object") (x.kinder || []).forEach(geh); }; geh(n); return t.join(""); };
  let ls;
  beforeEach(() => {
    zuruecksetzen(); AUFRAEUMEN.clear(); vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    const daten = new Map();
    ls = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k),
      get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
    const w = new EventTarget();
    Object.defineProperty(w, "localStorage", { get() { return ls; } });
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    const d = new EventTarget(); d.visibilityState = "visible";
    vi.stubGlobal("window", w); vi.stubGlobal("document", d); vi.stubGlobal("navigator", { onLine: true });
    SK.schalterLeserSetzen(() => AN);
  });
  afterEach(() => { for (const w of [...AUFRAEUMEN]) w(); vi.useRealTimers(); vi.unstubAllGlobals(); SK.schalterLeserSetzen(null); });

  it("le serveur rend le jour SANS geplant : brouillon gardé, erreur sous le champ, pas « Gespeichert »", async () => {
    // un serveur d'avant 20261126100000 : il ignore p_tag.geplant et rend le jour sans lui
    D.schreib = vi.fn(async ({ datum, version, tag }) => ({ datum, status: tag.status, von: null, bis: null, version: (version || 0) + 1,
      nachgetragen: false, geaendert_am: "2026-11-23T09:42:00Z", eintraege: [] }));
    const e = <TagEditor bericht={bericht()} datum={MO} onGespeichert={() => {}} />;
    let b = await rendern(e, R);
    tagFeld(b).props.onChange({ target: { value: "Akten Freitag" } }); await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R, 1);
    expect(D.schreib).toHaveBeenCalledTimes(1);
    const roh = JSON.parse(ls.getItem("tagesbericht:entwurf:" + PROFIL + ":" + MO));
    expect(roh && roh.entwurf.geplant).toBe("Akten Freitag");
    const alarm = alle(b, (n) => n.props && n.props.role === "alert" && String(n.props.id || "").endsWith("-tag-geplant-fehler"))[0];
    expect(alarm, "erreur sous le champ du jour").toBeTruthy();
    expect(textVon(alarm)).toContain("nicht gespeichert");
    const stand = alle(b, (n) => n.props && n.props.role === "status" && n.props["data-stand"] != null)[0];
    expect(stand.props["data-stand"]).toBe("ungespeichert");
  });

  it("le serveur rend le geplant : enregistré, brouillon effacé (la garde ne gêne pas le cas normal)", async () => {
    D.schreib = vi.fn(async ({ datum, version, tag }) => ({ datum, status: tag.status, von: null, bis: null, version: (version || 0) + 1,
      nachgetragen: false, geaendert_am: "2026-11-23T09:42:00Z", eintraege: [], ...(tag.geplant != null ? { geplant: tag.geplant } : {}) }));
    const e = <TagEditor bericht={bericht()} datum={MO} onGespeichert={() => {}} />;
    let b = await rendern(e, R);
    tagFeld(b).props.onChange({ target: { value: "Akten Freitag" } }); await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R, 1);
    expect(ls.getItem("tagesbericht:entwurf:" + PROFIL + ":" + MO)).toBeNull();
    const stand = alle(b, (n) => n.props && n.props.role === "status" && n.props["data-stand"] != null)[0];
    expect(stand.props["data-stand"]).toBe("gespeichert");
  });
});

// N2 · Meine Daten --------------------------------------------------------------------------------------
describe("N2 · Meine Daten montre le Geplant du jour et le vermerk de son changement", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: MeineDaten } = await import("../components/MeineDaten.jsx");
  const lesen = (daten) => ({ auskunft: daten, laedt: false, fehler: null, neuLaden: () => {} });
  beforeEach(() => { zuruecksetzen(); });
  it("l'année dépliée : « Geplante Tätigkeiten » du jour, et « Text geändert … — Geplante Tätigkeiten »", async () => {
    D.summe = lesen({ person: null, zuordnungen: [], jahre: [{ jahr: 2026, tage: 1 }], erinnerungen: [] });
    D.jahr = lesen(null);
    const e = <MeineDaten />;
    let b = await rendern(e, R);
    finden(b, "data-anker", "tagesbericht.meine-daten.anzeigen")[0].props.onClick();
    D.jahr = lesen({ jahr: 2026, themen: [{ id: T1, funktion_id: "tank", titel: "Tankkarten prüfen" }], tage: [
      { datum: "2026-11-20", status: "buero", von: null, bis: null, version: 3, nachgetragen: false, geaendert_am: "2026-11-20T16:00:00Z",
        geplant: "Akten Freitag ablegen",
        eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }],
        korrekturen: [{ feld: "geplant", am: "2026-11-20T15:00:00Z", art: "text_geaendert" }], erstellt_am: "2026-11-20T09:00:00Z", archiviert: false }] });
    b = await rendern(e, R);
    const tg = finden(b, "data-anker", "tagesbericht.meine-daten.tag-geplant");
    expect(tg).toHaveLength(1);
    expect(text(tg[0])).toContain("Geplante Tätigkeiten");
    expect(text(tg[0])).toContain("Akten Freitag ablegen");
    const tag = finden(b, "className", "tb-meine-daten-tag")[0];
    expect(text(tag)).toContain("Text geändert (alter Text nicht aufbewahrt) — Geplante Tätigkeiten");
  });
});
