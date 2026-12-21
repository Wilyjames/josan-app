// ============================================================
//  TAGESBERICHT · KOMPAKT — clé `tagesbericht:kompakt` AN : la saisie simplifiée (demande de la propriétaire, 26.11).
//  MONDE INVENTÉ : fonctions et tâches de démo, aucune personne, aucune donnée du classeur. ROUGE sans le lot.
//  ① rendu RÉEL (react-dom/server) :
//     · jour neuf : chaque Aufgabe n'a plus que « Erledigt » ; ni « Bezug zu Ziel », ni « Hindernis », ni Geplant ni
//       Zielbezug par Aufgabe ; UN « Geplante Tätigkeiten » à la fin, après la dernière Aufgabe ; les cartes vides ;
//     · jour ANCIEN : ses Geplant / Zielbezug par Aufgabe restent montrés (écriture et lecture), plus le champ du jour ;
//     · lecture : le Geplant du jour se lit dès qu'il existe ; pas de champ vide « Geplant » d'Aufgabe sous la clé ;
//     · « Seit deinem letzten Bericht » (schnell) : les Punkts du Geplant du jour d'hier.
//  ② COMPORTEMENT (moteur miniHooks du dépôt) : écrire le Geplant du jour → p_tag.geplant (après la pause) ; le
//     brouillon local le garde et le rend au remontage ; « Noch offen » d'un Punkt du jour → le Geplant du jour ;
//     clé AUS → p_tag sans « geplant » (le corps d'hier) ; écriture puis relecture par le magasin de démo (même porte
//     que le serveur : repository.tagNutzlast → tagSchreiben → lesen).
//  hooks.js (A3), le client Supabase, la boîte frage() et la bande du Ressort sont des doubles.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ schreib: null, frage: null, bericht: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null }),
  useZiele: () => ({ ziele: null, laedt: false, fehler: null, neuLaden: () => {} }),
  useZieleSchreiben: () => ({ bezug: async () => null }),
}));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => false }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const M = { "tagesbericht:modul": "an" };
const ZIELE = { ...M, "tagesbericht:ziele": "an" };
const AN = { ...ZIELE, "tagesbericht:kompakt": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const PROFIL = "00000000-0000-4000-8000-0000000000bb";
const T1 = "00000000-0000-4000-8000-000000000011", T2 = "00000000-0000-4000-8000-000000000012", T3 = "00000000-0000-4000-8000-000000000013";
const FR = "2026-11-20", MO = "2026-11-23";
const HEUTE = new Date("2026-11-23T10:00:00Z");   // lundi 23.11.2026, jour de Berlin

function bericht(tage) {
  return {
    profil_id: PROFIL,
    standard: { von: "09:00", bis: "17:30" },
    person: { std_von: "08:00", std_bis: "16:30", farbe: "saphir" },
    funktionen: [{ id: "tank", name: "Tank", position: 1 }, { id: "ln", name: "LN", position: 2 }],
    zuordnungen: [
      { funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
      { funktion_id: "ln", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    themen: [
      { id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T2, funktion_id: "tank", titel: "Belege abgleichen", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T3, funktion_id: "ln", titel: "LN-Postfach", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    tage: tage === undefined ? [
      // un jour ANCIEN (avant le lot) : Geplant et Zielbezug par Aufgabe
      { datum: FR, status: "buero", von: "08:00", bis: "16:30", version: 4, nachgetragen: false, geaendert_am: "2026-11-20T16:00:00Z",
        eintraege: [
          { thema_id: T1, erledigt: "Karten geprüft", geplant: "Touren KW 48 prüfen", zielbezug: "Ziel: weniger Fehlbuchungen" },
          { thema_id: T3, erledigt: "Postfach geleert", geplant: null, zielbezug: null },
        ] },
    ] : tage,
    vertretung_aktiv: [],
  };
}
const NEU_FR = { datum: FR, status: "buero", von: "08:00", bis: "16:30", version: 2, nachgetragen: false, geaendert_am: "2026-11-20T16:00:00Z",
  geplant: "- Touren KW 48 prüfen\n- Belege sortieren", eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }] };

const zahl = (h, s) => h.split(s).length - 1;

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel (react-dom/server)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const editor = (b, datum, nurLesen = false) => renderToStaticMarkup(<TagEditor bericht={b} datum={datum} nurLesen={nurLesen} onGespeichert={() => {}} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it("jour neuf : « Erledigt » seul par Aufgabe, aucun Ziel ni Hindernis, UN Geplant à la fin ; clé AUS : les quatre d'hier", () => {
    karte(ZIELE);
    const aus = editor(bericht(), MO);
    expect(zahl(aus, "Geplante Tätigkeiten</label>")).toBe(3);
    expect(zahl(aus, "Zielbezug &amp; Hindernisse</label>")).toBe(3);
    expect(zahl(aus, "Bezug zu Ziel")).toBe(3);
    expect(aus).not.toContain("tagesbericht.tag-geplant");
    karte(AN);
    const an = editor(bericht(), MO);
    expect(zahl(an, "Erledigt — was genau? Ergebnis?</label>")).toBe(3);
    expect(an).not.toContain("Bezug zu Ziel");
    expect(an).not.toContain("Hindernis");
    expect(zahl(an, "Geplante Tätigkeiten</label>")).toBe(1);
    expect(zahl(an, "tagesbericht.tag-geplant")).toBe(1);
    expect(an).toContain("Was steht als Nächstes an? Bis wann?");
    // à la fin : après la dernière Aufgabe, rien dedans d'une carte
    const letzte = an.lastIndexOf("<article");
    const tag = an.indexOf('data-anker="tagesbericht.tag-geplant"');
    expect(tag).toBeGreaterThan(letzte);
    expect(an.slice(letzte, tag)).toContain("</article>");
    // cartes vides au début : aucun texte pré-rempli
    expect(an).not.toMatch(/<textarea[^>]*>[^<]+<\/textarea>/);
  });

  it("jour ANCIEN : son Geplant par Aufgabe reste (écriture et lecture), le champ retiré ne se montre plus (DSGVO2), le champ du jour s'ajoute en écriture", () => {
    karte(AN);
    const schreiben = editor(bericht(), FR);
    expect(schreiben).toContain("Touren KW 48 prüfen");
    // DSGVO2 (28.11, ordre permanent de la propriétaire) : le texte déjà écrit du champ retiré n'est plus montré sous
    //  Kompakt — ni libellé, ni texte ; il reste en base et dans l'Auskunft (meine-daten.test.jsx)
    expect(schreiben).not.toContain("Ziel: weniger Fehlbuchungen");
    expect(schreiben).not.toMatch(/zielbezug|hindernis/i);
    // T1 montre Geplant, T3 (sans) seulement Erledigt ; + le champ du jour
    expect(zahl(schreiben, "Geplante Tätigkeiten</label>")).toBe(2);
    const lesen = editor(bericht(), FR, true);
    expect(lesen).toContain("Touren KW 48 prüfen");
    expect(lesen).not.toContain("Ziel: weniger Fehlbuchungen");
    expect(lesen).not.toMatch(/zielbezug|hindernis/i);
    expect(lesen).not.toContain("tagesbericht.tag-geplant");   // pas de Geplant du jour ce jour-là
    expect(zahl(lesen, ">Geplante Tätigkeiten</span>")).toBe(1);   // celui de T1 seulement (les vides ne sont plus montrés)
    // clé AUS : la lecture d'hier (trois champs par Aufgabe, vides compris)
    karte(ZIELE);
    const lesenAus = editor(bericht(), FR, true);
    expect(zahl(lesenAus, ">Geplante Tätigkeiten</span>")).toBe(3);
  });

  it("lecture : le Geplant du jour se lit dès qu'il existe (clé AN ou AUS) ; aucun champ vide d'Aufgabe sous la clé", () => {
    for (const k of [AN, ZIELE]) {
      karte(k);
      const h = editor(bericht([NEU_FR]), FR, true);
      expect(h).toContain("tagesbericht.tag-geplant");
      expect(h).toContain("Belege sortieren");
    }
    karte(AN);
    const h = editor(bericht([NEU_FR]), FR, true);
    expect(zahl(h, ">Geplante Tätigkeiten</span>")).toBe(1);   // le seul : celui du jour
    // clé AUS, en écriture : le Geplant du jour se LIT (aucun champ pour lui) — il n'est ni modifiable ni renvoyé
    karte(ZIELE);
    const s = editor(bericht([NEU_FR]), FR);
    expect(s).toContain("Belege sortieren");
    expect(s).not.toMatch(/<textarea[^>]*id="[^"]*-tag-geplant"/);
  });

  it("« Seit deinem letzten Bericht » (schnell) : les Punkts du Geplant du jour d'hier, « Erledigt bei … », « Noch offen »", () => {
    karte({ ...AN, "tagesbericht:schnell": "an" });
    const h = editor(bericht([NEU_FR]), MO);
    expect(zahl(h, 'data-anker="tagesbericht.geplant.tag"')).toBe(2);
    expect(h).toContain("Erledigt bei …");
    expect(h).not.toContain("Alles wie geplant");               // aucun Punkt d'Aufgabe
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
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
  const demontieren = () => { for (const w of [...AUFRAEUMEN]) w(); };
  const R = await import("react");
  const SK = await import("../../../lib/schalterKarte.js");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { tagNutzlast } = await import("../repository.js");
  const { demoSpeicherErstellen } = await import("../demo.js");
  const an = (k) => SK.schalterLeserSetzen(k === undefined ? null : () => k);

  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const tagFeld = (b) => alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-tag-geplant"))[0];
  const tippen = (n, v) => n.props.onChange({ target: { value: v } });
  const umgebung = () => {
    const daten = new Map();
    const ls = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k), daten,
      get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
    const w = new EventTarget();
    Object.defineProperty(w, "localStorage", { get() { return ls; } });
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    const d = new EventTarget(); d.visibilityState = "visible";
    vi.stubGlobal("window", w); vi.stubGlobal("document", d); vi.stubGlobal("navigator", { onLine: true });
    return { ls };
  };

  beforeEach(() => {
    zuruecksetzen(); AUFRAEUMEN.clear(); vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    D.frage = vi.fn(async () => true);
    D.schreib = vi.fn(async ({ datum, version, tag }) => ({ datum, status: tag.status, von: null, bis: null, version: (version || 0) + 1,
      nachgetragen: false, geaendert_am: "2026-11-23T09:42:00Z", eintraege: [], ...(tag.geplant != null ? { geplant: tag.geplant } : {}) }));
  });
  afterEach(() => { demontieren(); vi.useRealTimers(); vi.unstubAllGlobals(); an(undefined); });
  const el = (b, datum) => <TagEditor bericht={b} datum={datum} onGespeichert={() => {}} />;

  it("écrire le Geplant du jour → p_tag.geplant après la pause ; le brouillon local le garde et le rend au remontage", async () => {
    const { ls } = umgebung();
    an(AN);
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    tippen(tagFeld(b), "Akten Freitag"); b = await rendern(e, R, 1);
    expect(tagFeld(b).props.value).toBe("Akten Freitag");
    const roh = JSON.parse(ls.getItem("tagesbericht:entwurf:" + PROFIL + ":" + MO));
    expect(roh.entwurf.geplant).toBe("Akten Freitag");
    expect(roh.beruehrt).toContain("geplant");
    D.schreib.mockImplementationOnce(() => new Promise(() => {}));   // l'envoi reste en vol : le brouillon reste
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0].tag).toMatchObject({ geplant: "Akten Freitag", status: null });
    expect(D.schreib.mock.calls[0][0].tag.eintraege.every((x) => x.geplant === null && x.zielbezug === null)).toBe(true);
    // remontage (même version) : la frappe revient du brouillon
    demontieren(); zuruecksetzen();
    const b2 = await rendern(el(bericht(), MO), R);
    expect(tagFeld(b2).props.value).toBe("Akten Freitag");
  });

  it("« Noch offen » d'un Punkt du Geplant d'hier (jour) → ajouté au Geplant du jour, jamais à une Aufgabe", async () => {
    umgebung();
    an({ ...AN, "tagesbericht:schnell": "an" });
    const e = el(bericht([NEU_FR]), MO);
    let b = await rendern(e, R);
    const li = alle(b, (n) => n.type === "li" && n.props["data-anker"] === "tagesbericht.geplant.tag").find((n) => text(n).includes("Belege sortieren"));
    alle(li, (n) => n.type === "button" && text(n) === "Noch offen")[0].props.onClick();
    b = await rendern(e, R, 1);
    expect(tagFeld(b).props.value).toBe("- Belege sortieren");
    vi.advanceTimersByTime(1500); await ruhe();
    const tag = D.schreib.mock.calls[0][0].tag;
    expect(tag.geplant).toBe("- Belege sortieren");
    expect(tag.eintraege.filter((x) => x.geplant != null)).toEqual([]);
  });

  it("clé AUS : p_tag sans « geplant » (le corps d'hier), aucun champ du jour", async () => {
    umgebung();
    an(ZIELE);
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    expect(tagFeld(b)).toBeUndefined();
    const t1 = alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + T1 + "-erledigt"))[0];
    tippen(t1, "x"); b = await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(Object.keys(D.schreib.mock.calls[0][0].tag)).toEqual(["status", "von", "bis", "eintraege"]);
    expect(Object.keys(tagNutzlast(D.schreib.mock.calls[0][0].tag))).toEqual(["status", "von", "bis", "eintraege"]);
  });

  it("écriture puis relecture par le magasin de démo : le Geplant du jour revient ; le jour ancien garde ses Geplant par Aufgabe", () => {
    an(AN);
    const s = demoSpeicherErstellen({ heute: "2026-11-23" });
    const vorher = s.lesen({ von: "2026-11-01", bis: "2026-11-22" });
    const alt = vorher.tage.find((g) => (g.eintraege || []).some((x) => x.geplant));
    const thema = alt.eintraege[0].thema_id;
    const neu = s.tagSchreiben({ datum: "2026-11-23", version: null, tag: tagNutzlast({ status: "buero", geplant: "Akten Freitag",
      eintraege: [{ thema_id: thema, erledigt: "erledigt", geplant: "", zielbezug: "" }] }) });
    expect(neu.geplant).toBe("Akten Freitag");
    const nachher = s.lesen({ von: "2026-11-01", bis: "2026-11-23" });
    expect(nachher.tage.find((g) => g.datum === "2026-11-23").geplant).toBe("Akten Freitag");
    expect(nachher.tage.find((g) => g.datum === alt.datum)).toEqual(alt);
    // clé AUS : un texte de Geplant du jour est refusé (42501), rien écrit
    an(ZIELE);
    const r = s.tagSchreiben({ datum: "2026-11-23", version: neu.version, tag: tagNutzlast({ status: "buero", geplant: "anders" }) });
    expect(r).toMatchObject({ code: "42501" });
    expect(s.lesen({ von: "2026-11-23", bis: "2026-11-23" }).tage[0].geplant).toBe("Akten Freitag");
  });
});
