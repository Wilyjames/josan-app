// ============================================================
//  TAGESBERICHT · A+3 — « Meine Daten » des étapes (20261125310000) : MeineDaten + MeineDatenStufen.
//  ① rendu RÉEL (react-dom/server) : sections B (Rückmeldungen, Braucht GF, Weitergaben, Fäden), E
//     (Entwicklungsziele, Notizen zu Messpunkten), D (Abwesenheitsfenster, Kann nicht vertreten, Rang) après les
//     Erinnerungen et avant les Tagesberichte ; l'auteur = un rôle ; jamais un uuid de personne à l'écran ;
//     refus · sans section (clés d'étape AUS) : rien d'A+3 rendu, le même écran qu'A+2 ; une année : zielbezuege.
//  ② comportement (miniHooks) : « Schwärzen » seulement sur `schwaerzbar` ; confirmation, Abbrechen = aucun
//     appel ; oui = { objekt, id, feld, version lue } ; refus du serveur → son message tel quel.
//  hooks.js et lib/frage.js sont des doubles. Données inventées (aucune personne).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const D = vi.hoisted(() => ({ summe: null, jahr: null, useAuskunft: null, schwaerzen: null, stufen: null, holen: null, frage: null }));
vi.mock("../hooks.js", () => ({
  useAuskunft: (jahr, opt) => { D.useAuskunft(jahr, opt); return jahr == null ? D.summe : D.jahr; },
  useSchwaerzen: () => ({ schwaerzen: (...a) => D.schwaerzen(...a), laeuft: false, fehler: null }),
  useStufenSchwaerzen: () => ({ schwaerzen: (...a) => D.stufen(...a), laeuft: false }),
  auskunftHolen: (...a) => D.holen(...a),
}));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));

const FREMD = "00000000-0000-4000-8000-0000000000cc";   // un uuid de personne qui ne doit jamais s'afficher
const BASIS = {
  person: { profil_id: "00000000-0000-4000-8000-0000000000aa", std_von: null, std_bis: null, farbe: null,
    geaendert_am: "2026-01-01T08:00:00Z", hinweis_fassung: 1, hinweis_am: "2026-11-25T08:00:00Z" },
  zuordnungen: [{ funktion_id: "f1", funktion: "Disposition", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false }],
  jahre: [{ jahr: 2026, tage: 1 }],
  erinnerungen: [],
};
const STUFEN = {
  dialog: {
    nachrichten: [
      { id: "n1", datum: "2026-11-17", thema_id: "t1", titel: "Touren planen", art: "rueckmeldung", eigener_bericht: true, von_rolle: "leitung",
        text: "Bitte morgen nachfassen", zitat_feld: null, erstellt_am: "2026-11-17T10:00:00Z", korrekturen: [], zurueckgezogen: false,
        geschwaerzt: false, version: 1, schwaerzbar: false },
      { id: "n2", datum: "2026-11-17", thema_id: "t1", titel: "Touren planen", art: "stellungnahme", eigener_bericht: true, von_rolle: "selbst",
        text: "Meine Stellungnahme", zitat_feld: null, erstellt_am: "2026-11-17T11:00:00Z", korrekturen: [{ am: "2026-11-17T11:05:00Z", art: "geaendert" }],
        zurueckgezogen: false, geschwaerzt: false, version: 2, schwaerzbar: true },
      { id: "n3", datum: "2026-11-18", thema_id: null, titel: null, art: "antwort", eigener_bericht: true, von_rolle: "selbst",
        text: null, zitat_feld: null, erstellt_am: "2026-11-18T09:00:00Z", korrekturen: [], zurueckgezogen: true, geschwaerzt: false, version: 1, schwaerzbar: false },
      { id: "n4", datum: "2026-11-18", thema_id: null, titel: null, art: "antwort", eigener_bericht: true, von_rolle: "selbst",
        text: null, zitat_feld: null, erstellt_am: "2026-11-18T09:30:00Z", korrekturen: [{ art: "geschwaerzt", feld: "text", am: "2026-11-19T08:00:00Z", durch: "selbst" }],
        zurueckgezogen: false, geschwaerzt: true, version: 2, schwaerzbar: false },
    ],
    punkte: [{ id: "p1", datum: "2026-11-17", thema_id: "t1", titel: "Touren planen", dringend: true, gesetzt_am: "2026-11-17T09:00:00Z",
      status: "erledigt", erledigt_am: "2026-11-18T09:00:00Z", ohne_antwort: false }],
    weitergaben: {
      gegeben: [{ id: "w1", datum: "2026-11-20", thema_id: "t1", titel: "Touren planen", notiz: "Liste liegt im Fach", status: "angenommen",
        erstellt_am: "2026-11-19T09:00:00Z", entschieden_am: "2026-11-19T10:00:00Z", korrekturen: [], geschwaerzt: false, version: 1, schwaerzbar: true }],
      erhalten: [{ id: "w2", datum: "2026-11-21", thema_id: "t2", titel: "LN schreiben", notiz: "Danke dir", status: "abgelehnt",
        erstellt_am: "2026-11-19T09:00:00Z", entschieden_am: null, geschwaerzt: false }],
    },
    gelesen: [{ datum: "2026-11-17", gelesen_am: "2026-11-17T12:00:00Z", eigener_bericht: true }],
  },
  ziele: {
    entwicklungsziele: [{ id: "z1", titel: "Excel sicher", beschreibung: "Pivot-Tabellen", von: "2026-07-01", bis: "2026-12-31", messart: "meilensteine",
      status: "aktiv", stand: "in_arbeit", stand_notiz: "Kurs gebucht", erstellt_am: "2026-07-01T08:00:00Z", geaendert_am: "2026-11-01T08:00:00Z",
      archiviert: false, korrekturen: [], version: 3, schwaerzbar: true,
      schritte: [{ id: "s1", titel: "Kurs besuchen", position: 1, erledigt_am: null, archiviert: false, schwaerzbar: true },
        { id: "s2", titel: "— geschwärzt —", position: 2, erledigt_am: null, archiviert: false, schwaerzbar: false }] }],
    messpunkt_notizen: [{ id: "m1", ziel_id: "zf", ziel_titel: "Tankquote Q4", datum: "2026-11-02", wert: 4, notiz: "Zwei Belege fehlen",
      erfasst_am: "2026-11-02T08:00:00Z", geschwaerzt: false, version: 1, schwaerzbar: true }],
  },
  vertretung: {
    fenster: [{ id: "fe1", von: "2026-12-01", bis: "2026-12-05", quelle: "selbst", rueckwirkend: false, version: 2, erstellt_am: "2026-11-01T08:00:00Z",
      geaendert_am: "2026-11-02T08:00:00Z", archiviert: false, korrekturen: [{ feld: "bis", vorher: "2026-12-03", am: "2026-11-02T08:00:00Z", durch: "selbst" }] },
    { id: "fe2", von: "2027-02-01", bis: null, quelle: "leitung", rueckwirkend: false, version: 1, erstellt_am: "2026-11-01T08:00:00Z",
      geaendert_am: "2026-11-01T08:00:00Z", archiviert: false, korrekturen: [] }],
    absagen: [{ funktion_id: "ln", funktion: "Leistungsnachweise", datum: "2026-11-25", erstellt_am: "2026-11-24T08:00:00Z", archiviert: false }],
    zuordnungen: [{ funktion_id: "f1", art: "haupt", gueltig_ab: "2026-01-01", rang: null, korrekturen: [] },
      { funktion_id: "ln", art: "vertretung", gueltig_ab: "2026-01-01", rang: 1, korrekturen: [] }],
  },
};
const lesen = (daten, extra = {}) => ({ auskunft: daten, laedt: false, fehler: null, neuLaden: () => {}, ...extra });

beforeEach(() => {
  D.summe = lesen({ ...BASIS, ...STUFEN }); D.jahr = lesen(null); D.useAuskunft = vi.fn();
  D.schwaerzen = vi.fn(async () => ({}));
  D.stufen = vi.fn(async (a) => ({ ...a, geschwaerzt: true, durch: "selbst", version: a.version + 1 }));
  D.holen = vi.fn(async () => ({}));
  D.frage = vi.fn(async () => true);
});

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel : les sections d'étape", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeineDaten } = await import("../components/MeineDaten.jsx");
  const html = (p = {}) => renderToStaticMarkup(<MeineDaten {...p} />);
  const nurText = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

  it("B : Rückmeldungen (rôle, jamais un nom), Stellungnahme, retirée / schwärzée sans texte, Braucht GF, Weitergaben (ni à qui, ni de qui), Fäden", () => {
    const t = nurText(html());
    expect(t).toContain("Rückmeldungen und Antworten");
    expect(t).toContain("17.11.2026 · Touren planen · Rückmeldung · von der Geschäftsführung");
    expect(t).toContain("Bitte morgen nachfassen");
    expect(t).toContain("17.11.2026 · Touren planen · Stellungnahme · von dir");
    expect(t).toContain("Meine Stellungnahme");
    expect(t).toContain("18.11.2026 · ganzer Tag · Antwort · von dir zurückgenommen — kein Text mehr gespeichert");
    expect(t).toContain("18.11.2026 · ganzer Tag · Antwort · von dir geschwärzt");
    expect(t).toContain("Braucht GF 17.11.2026 · Touren planen · Dringend · erledigt am 18.11.2026");
    expect(t).toContain("Weitergegeben für 20.11.2026 · Touren planen · angenommen Liste liegt im Fach");
    expect(t).toContain("Erhalten für 21.11.2026 · LN schreiben · abgelehnt Danke dir");
    expect(t).toContain("Gelesene Fäden: 1");
  });

  it("E et D : Entwicklungsziele (Stand, Notiz, Meilensteine), Notizen zu Messpunkten ; Abwesenheitsfenster, Kann nicht vertreten, Rang", () => {
    const t = nurText(html());
    expect(t).toContain("Entwicklungsziele Excel sicher 01.07.2026 – 31.12.2026 · Stand: in Arbeit Pivot-Tabellen Notiz zum Stand Kurs gebucht");
    expect(t).toContain("Kurs besuchen");
    expect(t).toContain("Notizen zu Messpunkten 02.11.2026 · Tankquote Q4 · Wert 4 Zwei Belege fehlen");
    expect(t).toContain("Abwesenheitsfenster 01.12.2026 – 05.12.2026 · von dir eingetragen · 1 Änderungen");
    expect(t).toContain("01.02.2027 – bis auf Weiteres · von der Leitung eingetragen");
    expect(t).toContain("Kann nicht vertreten 25.11.2026 · Leistungsnachweise");
    expect(t).toContain("Rang als Vertretung ln · Rang 1");
  });

  it("l'ordre : Funktionen, Erinnerungen, puis les étapes, puis les Tagesberichte ; jamais un uuid de personne", () => {
    const t = nurText(html());
    const i = (s) => t.indexOf(s);
    expect(i("Erinnerungen")).toBeLessThan(i("Rückmeldungen und Antworten"));
    expect(i("Rückmeldungen und Antworten")).toBeLessThan(i("Entwicklungsziele"));
    expect(i("Entwicklungsziele")).toBeLessThan(i("Abwesenheitsfenster"));
    expect(i("Abwesenheitsfenster")).toBeLessThan(i("Tagesberichte"));
    expect(html()).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/);
    expect(html()).not.toContain(FREMD);
  });

  it("refus · sans section d'étape (clés AUS) : rien d'A+3, l'écran d'A+2 ; une section seule : elle seule", () => {
    D.summe = lesen(BASIS);
    const t = nurText(html());
    for (const s of ["Rückmeldungen und Antworten", "Braucht GF", "Weitergaben", "Entwicklungsziele", "Abwesenheitsfenster", "Kann nicht vertreten"])
      expect(t, s).not.toContain(s);
    expect(html()).not.toContain("tagesbericht.meine-daten.stufen");
    D.summe = lesen({ ...BASIS, vertretung: STUFEN.vertretung });
    const v = nurText(html());
    expect(v).toContain("Abwesenheitsfenster");
    expect(v).not.toContain("Rückmeldungen und Antworten");
    expect(v).not.toContain("Entwicklungsziele");
  });

  it("le code : texte brut seulement (TextAnzeige), jamais de HTML injecté, ni de couleur en dur, ni de profil", () => {
    for (const f of ["../components/MeineDatenStufen.jsx", "../components/MeineDaten.jsx"]) {
      const quelle = readFileSync(fileURLToPath(new URL(f, import.meta.url)), "utf8");
      expect(quelle, f).not.toMatch(/dangerouslySetInnerHTML|innerHTML|#[0-9a-fA-F]{3,8}\b|style=\{|<select\b/);
    }
    const st = readFileSync(fileURLToPath(new URL("../components/MeineDatenStufen.jsx", import.meta.url)), "utf8");
    expect(st).not.toMatch(/profil\s*:/);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks) : Schwärzen", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: MeineDaten } = await import("../components/MeineDaten.jsx");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const knoepfe = (b) => finden(b, "data-anker", "tagesbericht.meine-daten.stufen-schwaerzen");
  beforeEach(() => { zuruecksetzen(); });

  it("« Schwärzen » seulement là où le serveur dit schwaerzbar (5 : Stellungnahme, Notiz Weitergabe, Notiz Stand, Meilenstein, Messpunkt)", async () => {
    const b = await rendern(<MeineDaten />, R);
    const k = knoepfe(b);
    expect(k.map((x) => x.props["data-objekt"])).toEqual(["rueckmeldung", "weitergabe", "ziel", "schritt", "messpunkt"]);
    expect(k.every((x) => x.props.className === "tb-schwaerzen")).toBe(true);
    expect(k.map(text)).toEqual(["Schwärzen", "Notiz schwärzen", "Notiz schwärzen", "Schwärzen", "Notiz schwärzen"]);
  });

  it("confirmation ; Abbrechen = aucun appel", async () => {
    D.frage = vi.fn(async () => false);
    const b = await rendern(<MeineDaten />, R);
    knoepfe(b)[0].props.onClick(); await ruhe();
    expect(D.frage).toHaveBeenCalledTimes(1);
    expect(D.frage.mock.calls[0][0]).toMatchObject({ titel: "Diesen Text schwärzen?", okLabel: "Schwärzen", abbrechenLabel: "Abbrechen", gefahr: true });
    expect(D.stufen).not.toHaveBeenCalled();
  });

  it("confirmé : { objekt, id, feld, version lue } — la version de l'objectif pour un Meilenstein", async () => {
    const b = await rendern(<MeineDaten />, R);
    for (const k of knoepfe(b)) { k.props.onClick(); await ruhe(); }
    expect(D.stufen.mock.calls.map((c) => c[0])).toEqual([
      { objekt: "rueckmeldung", id: "n2", feld: "text", version: 2 },
      { objekt: "weitergabe", id: "w1", feld: "notiz", version: 1 },
      { objekt: "ziel", id: "z1", feld: "stand_notiz", version: 3 },
      { objekt: "schritt", id: "s1", feld: "titel", version: 3 },
      { objekt: "messpunkt", id: "m1", feld: "notiz", version: 1 },
    ]);
  });

  it("refus · le serveur refuse (version dépassée) : son message tel quel, sous le texte", async () => {
    D.stufen = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
    const e = <MeineDaten />;
    let b = await rendern(e, R);
    knoepfe(b)[1].props.onClick(); await ruhe();
    b = await rendern(e, R);
    const alerts = finden(b, "role", "alert");
    expect(alerts.map(text)).toEqual(["Ein anderes Gerät war schneller — bitte neu laden"]);
  });

  it("une année : « Bezug zu Ziel und Hindernisse » de ses entrées (zielbezuege), libellés de la liste fermée", async () => {
    D.summe = lesen(BASIS);
    const e = <MeineDaten />;
    let b = await rendern(e, R);
    finden(b, "data-anker", "tagesbericht.meine-daten.anzeigen")[0].props.onClick();
    D.jahr = lesen({ jahr: 2026, themen: [{ id: "t1", funktion_id: "f1", titel: "Touren planen" }],
      tage: [{ datum: "2026-11-17", status: "buero", von: null, bis: null, version: 1, eintraege: [], korrekturen: [], archiviert: false }],
      zielbezuege: [{ datum: "2026-11-17", thema_id: "t1", ziel_id: "zf", ziel_titel: "Tankquote Q4", hindernis_art: "technik" }] });
    b = await rendern(e, R);
    const s = finden(b, "data-anker", "tagesbericht.meine-daten.zielbezuege")[0];
    expect(text(s)).toContain("17.11.2026 · Touren planen · Ziel: Tankquote Q4 · Hindernis: Technik/System");
  });
});
