// ============================================================
//  TAGESBERICHT · A7 — « Tagesberichte · Team », TeamKalender, PersonLeser.
//  Sans DOM : les hooks de React sont doublés par un petit banc à cases
//  (useState garde sa valeur d'un rendu à l'autre), le composant est appelé
//  comme une fonction et l'arbre rendu est parcouru. Les enfants des autres
//  lots (TeamCockpit A6, MeinTagesbericht A5, StammEditor A8), la logique
//  (A2), les hooks (A3) et la liste des comptes sont des doubles.
//  Noms de démo seulement.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { Children, isValidElement } from "react";

// ---- le banc à cases des hooks ------------------------------------------
const H = vi.hoisted(() => ({ cases: [], i: 0, effekte: [] }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.cases)) H.cases[k] = typeof init === "function" ? init() : init;
    return [H.cases[k], (v) => { H.cases[k] = typeof v === "function" ? v(H.cases[k]) : v; }];
  };
  return { ...R, useState, useEffect: (f) => { H.effekte.push(f); }, useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }) };
});

// ---- doubles des autres lots --------------------------------------------
const D = vi.hoisted(() => ({ team: null, useTeam: null, useTagSpeichern: null, useStamm: null, useBericht: null, konten: null, schreiben: [] }));
vi.mock("../hooks.js", () => {
  D.useTeam = vi.fn(() => (D.teamRes !== undefined ? D.teamRes : { daten: D.team, laden: false, fehler: null }));
  D.useTagSpeichern = vi.fn(() => ({ speichern: (...a) => D.schreiben.push(["tag", a]) }));
  D.useStamm = vi.fn(() => ({ daten: null }));
  D.useBericht = vi.fn(() => ({ daten: null }));
  // A+2 : Schwärzen (leitung) — le double note chaque appel
  D.schwaerz = [];
  D.useSchwaerzen = vi.fn(() => ({ schwaerzen: (a) => { D.schwaerz.push(a); return Promise.resolve({ datum: a.datum, version: (a.version || 0) + 1, eintraege: [] }); }, laeuft: false, fehler: null }));
  return { useTeam: D.useTeam, useTagSpeichern: D.useTagSpeichern, useStamm: D.useStamm, useBericht: D.useBericht, useSchwaerzen: D.useSchwaerzen };
});
vi.mock("../repository.js", () => ({ tagesberichtRepository: {
  lesen: vi.fn(), team: vi.fn(), stammLesen: vi.fn(),
  tagSchreiben: vi.fn((...a) => D.schreiben.push(["tagSchreiben", a])),
  stammSchreiben: vi.fn((...a) => D.schreiben.push(["stammSchreiben", a])),
} }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: vi.fn(async () => ({ konten: D.konten, grund: null })) }));
// la bande du Ressort (gemeinsam/enteteModell.js) : un double qui note chaque annonce
const B = vi.hoisted(() => ({ an: false, meldungen: [] }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({
  enteteVueAn: vi.fn(() => B.an),
  useModulBandMelden: vi.fn((view, daten) => { B.meldungen.push([view, daten]); }),
}));
// lot 5 : la clé tagesbericht:erinnerung (schalter.js, A12) et l'écran du stand (A12) — doubles
const S = vi.hoisted(() => ({ erinnerung: false, datenschutz: false }));
vi.mock("../schalter.js", async (orig) => ({ ...(await orig()), tagesberichtErinnerungAn: vi.fn(() => S.erinnerung),
  tagesberichtDatenschutzAn: vi.fn(() => S.datenschutz) }));
vi.mock("../components/ErfassungsStand.jsx", () => ({ default: function ErfassungsStand() { return null; } }));
vi.mock("../components/TeamCockpit.jsx", () => ({ default: function TeamCockpit() { return null; } }));
vi.mock("../components/StammEditor.jsx", () => ({ default: function StammEditor() { return null; } }));
vi.mock("../components/MeinTagesbericht.jsx", () => ({ default: function MeinTagesbericht() { return null; } }));

// logic.js (A2) : un double fidèle au contrat §3 — Soll = lun–ven, sans le férié inventé, jusqu'à aujourd'hui, pas avant `ab`.
const FEIERTAG = "2026-11-18";
const L = vi.hoisted(() => ({ soll: [] }));
vi.mock("../logic.js", () => {
  const wt = (iso) => (new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7;
  const plus = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  return {
    tagErfasst: vi.fn((t) => !!t && ((t.n_erledigt || 0) + (t.n_geplant || 0) + (t.n_ziel || 0) > 0 || ["urlaub", "krank", "frei"].includes(t.status))),
    sollTage: vi.fn((von, bis, { heute, ab } = {}) => {
      L.soll.push({ von, bis, heute, ab });
      const out = [];
      for (let d = von; d <= bis; d = plus(d, 1)) if (wt(d) < 5 && d !== "2026-11-18" && d <= heute && (!ab || d >= ab)) out.push(d);
      return out;
    }),
    monatsGitter: vi.fn((j, m) => {
      const erster = `${j}-${String(m).padStart(2, "0")}-01`;
      let d = plus(erster, -wt(erster)); const wochen = [];
      do { const w = []; for (let k = 0; k < 7; k++, d = plus(d, 1)) w.push({ datum: d, imMonat: +d.slice(5, 7) === m, wochenende: k >= 5, feiertag: d === "2026-11-18" }); wochen.push(w); }
      while (+d.slice(5, 7) === m);
      return wochen;
    }),
  };
});

import TagesberichteTeam, { TB_TEAM_VIEW } from "../components/TagesberichteTeam.jsx";
import TeamKalender from "../components/TeamKalender.jsx";
import PersonLeser from "../components/PersonLeser.jsx";
import TeamCockpit from "../components/TeamCockpit.jsx";
import StammEditor from "../components/StammEditor.jsx";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import ErfassungsStand from "../components/ErfassungsStand.jsx";
import { tagesberichtErinnerungAn } from "../schalter.js";
import { tagesberichtRepository } from "../repository.js";
import { dispoKontenLesen } from "../../dispoteam/kontenLeser.js";
import { sollTage } from "../logic.js";
import { LEITSATZ, STATUS_KEYS } from "../konstanten.js";
import { useModulBandMelden, enteteVueAn } from "../../gemeinsam/enteteModell.js";

// ---- outils ---------------------------------------------------------------
const alle = (el, out = []) => {
  if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  if (!isValidElement(el)) return out;
  out.push(el); Children.forEach(el.props.children, (c) => alle(c, out)); return out;
};
const text = (el) => {
  if (el == null || typeof el === "boolean") return "";
  if (typeof el === "string" || typeof el === "number") return String(el);
  if (Array.isArray(el)) return el.map(text).join("");
  return isValidElement(el) ? text(el.props.children) : "";
};
const rendern = (C, props = {}) => { H.i = 0; return alle(C(props)); };
const neu = () => { H.cases = []; H.i = 0; H.effekte = []; };
const reiter = (baum, key) => baum.find((e) => e.props["data-reiter"] === key);
const vom = (baum, typ) => baum.find((e) => e.type === typ);

const HEUTE = "2026-11-24";   // un mardi, KW 48
const TEAM = { standard: { von: "09:00", bis: "17:30" }, personen: [
  { profil_id: "p-a", email: "anna.arndt@example.test", person: { std_von: "08:00", std_bis: "16:30", farbe: "saphir" },
    funktionen: [{ funktion_id: "f1", art: "haupt", gueltig_ab: "2026-11-03", gueltig_bis: null }],
    tage: [
      { datum: "2026-11-02", status: "buero", von: "09:00", bis: "17:00", nachgetragen: false, n_erledigt: 2, n_geplant: 1, n_ziel: 0 },
      { datum: "2026-11-04", status: "urlaub", von: null, bis: null, nachgetragen: false, n_erledigt: 0, n_geplant: 0, n_ziel: 0 },
      { datum: "2026-11-05", status: "buero", von: null, bis: null, nachgetragen: true, n_erledigt: 0, n_geplant: 0, n_ziel: 0 },
      { datum: "2026-11-24", status: "homeoffice", von: "08:00", bis: "12:00", nachgetragen: false, n_erledigt: 1, n_geplant: 0, n_ziel: 0 },
    ] },
  { profil_id: "p-b", email: "ben.bauer@example.test", person: { farbe: "nicht-im-register" }, funktionen: [], tage: [] },
] };

beforeEach(() => {
  neu(); S.erinnerung = false; S.datenschutz = false; D.schwaerz.length = 0; D.teamRes = undefined; B.an = false; B.meldungen.length = 0; D.team = TEAM; D.konten = null; D.schreiben.length = 0; L.soll.length = 0;
  vi.clearAllMocks();
});

// ===========================================================================
describe("Tagesberichte · Team — en-tête, onglets, période", () => {
  it("repli (bande éteinte) : une ligne de titre discrète, pas de gros en-tête, et les quatre onglets ; Cockpit d'abord", () => {
    const b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(enteteVueAn).toHaveBeenCalledWith("tagesberichte_team");
    expect(b.some((e) => ["tb-kopf", "tb-kopf-titel"].includes(e.props.className) || e.type === "h1" || e.type === "header")).toBe(false);
    const titel = b.find((e) => e.props["data-anker"] === "tagesbericht.team.titel");
    expect(titel.props.className).toBe("tb-kopf-unter");
    expect(text(titel)).toBe(`Tagesberichte · Team · ${LEITSATZ}`);
    expect(text(b.find((e) => e.props.className === "tb-leitsatz"))).toBe(LEITSATZ);
    const tabs = b.filter((e) => e.props.role === "tab");
    expect(tabs.map((t) => t.props["data-reiter"])).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    expect(tabs.map((t) => text(t))).toEqual(["Cockpit", "Kalender", "Lesen", "Stamm"]);
    expect(reiter(b, "cockpit").props.className).toBe("tb-reiter tb-reiter-aktiv");
    expect(reiter(b, "kalender").props.className).toBe("tb-reiter");
    const c = vom(b, TeamCockpit);
    expect(c.props).toMatchObject({ von: "2026-11-01", bis: "2026-11-30" });
    expect(c.props.onPersonOeffnen).toBeTypeOf("function");
    expect(c.props.onMonatOeffnen).toBeTypeOf("function");
    expect(D.useTeam).toHaveBeenCalledWith("2026-11-01", "2026-11-30");
  });

  it("les onglets s'annoncent à la bande du Ressort (useModulBandMelden), et la bande les choisit", () => {
    rendern(TagesberichteTeam, { heute: HEUTE });
    expect(useModulBandMelden).toHaveBeenCalled();
    const [view, daten] = B.meldungen.at(-1);
    expect(view).toBe("tagesberichte_team");
    expect(daten.bereiche.map((x) => [x.id, x.titel, x.segs])).toEqual([
      ["cockpit", "Cockpit", ["cockpit"]], ["kalender", "Kalender", ["kalender"]], ["lesen", "Lesen", ["lesen"]], ["stamm", "Stamm", ["stamm"]]]);
    expect(daten.aktiv).toBe("cockpit");
    expect(daten.zentrale).toMatchObject({ titel: "Tagesberichte · Team", satz: LEITSATZ });
    daten.onWahl("kalender");
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamKalender)).toBeTruthy();
    expect(B.meldungen.at(-1)[1].aktiv).toBe("kalender");
    B.meldungen.at(-1)[1].onWahl("inconnu");   // un id hors liste ne change rien
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamKalender)).toBeTruthy();
  });

  it("bande allumée pour la vue : ni ligne de titre ni rangée d'onglets dans l'écran", () => {
    B.an = true;
    const b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(b.find((e) => e.props["data-anker"] === "tagesbericht.team.titel")).toBeUndefined();
    expect(b.filter((e) => e.props.role === "tab")).toHaveLength(0);
    expect(vom(b, TeamCockpit)).toBeTruthy();
    expect(B.meldungen.at(-1)[0]).toBe("tagesberichte_team");
  });

  it("chaque onglet monte son enfant, et lui seul", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    reiter(b, "kalender").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamKalender)).toBeTruthy(); expect(vom(b, TeamCockpit)).toBeUndefined();
    expect(reiter(b, "kalender").props["aria-selected"]).toBe(true);
    reiter(b, "lesen").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, PersonLeser)).toBeTruthy(); expect(vom(b, TeamKalender)).toBeUndefined();
    reiter(b, "stamm").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, StammEditor)).toBeTruthy(); expect(vom(b, PersonLeser)).toBeUndefined();
    expect(b.find((e) => e.props.className === "tb-navi")).toBeUndefined();   // le référentiel n'a pas de période
  });

  it("la période : Monat par défaut, KW, Jahr, flèches et « Heute »", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    b.find((e) => e.props["data-periode"] === "kw").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamCockpit).props).toMatchObject({ von: "2026-11-23", bis: "2026-11-29" });
    expect(text(b.find((e) => e.type === "strong" && e.props["aria-live"]))).toBe("KW 48 · 2026");
    b.find((e) => e.props["data-schritt"] === "1").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamCockpit).props).toMatchObject({ von: "2026-11-30", bis: "2026-12-06" });
    b.find((e) => e.props["data-periode"] === "jahr").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamCockpit).props).toMatchObject({ von: "2026-01-01", bis: "2026-12-31" });
    b.find((e) => e.props["data-periode"] === "monat").props.onClick();
    b.find((e) => e.props.className === "tb-navi-heute").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    b.find((e) => e.props["data-schritt"] === "-1").props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamCockpit).props).toMatchObject({ von: "2026-10-01", bis: "2026-10-31" });
  });

  it("période : février bissextile, KW à cheval sur l'an, mois suivant en décembre, année précédente", () => {
    const zeitraum = (heute, art, schritt = 0) => {
      neu(); let b = rendern(TagesberichteTeam, { heute });
      b.find((e) => e.props["data-periode"] === art).props.onClick();
      for (let i = 0; i < Math.abs(schritt); i++) { b = rendern(TagesberichteTeam, { heute }); b.find((e) => e.props["data-schritt"] === String(Math.sign(schritt))).props.onClick(); }
      b = rendern(TagesberichteTeam, { heute });
      const { von, bis } = vom(b, TeamCockpit).props;
      return { von, bis, label: text(b.find((e) => e.type === "strong" && e.props["aria-live"])) };
    };
    expect(zeitraum("2028-02-10", "monat")).toMatchObject({ von: "2028-02-01", bis: "2028-02-29", label: "Feb 2028" });
    expect(zeitraum("2026-12-31", "kw")).toEqual({ von: "2026-12-28", bis: "2027-01-03", label: "KW 53 · 2026" });
    expect(zeitraum("2025-12-30", "kw")).toMatchObject({ von: "2025-12-29", label: "KW 1 · 2026" });
    expect(zeitraum("2026-11-29", "kw")).toMatchObject({ von: "2026-11-23", bis: "2026-11-29" });   // un dimanche : sa KW commence le lundi d'avant
    expect(zeitraum("2026-12-15", "monat", 1)).toMatchObject({ von: "2027-01-01", bis: "2027-01-31" });
    expect(zeitraum("2026-06-15", "jahr", -1)).toEqual({ von: "2025-01-01", bis: "2025-12-31", label: "2025" });
    expect(TB_TEAM_VIEW).toBe("tagesberichte_team");
  });

  it("les noms : la liste des comptes d'abord, sinon l'adresse du rapport", async () => {
    D.konten = [{ id: "p-a", email: "anna.arndt@example.test", drole: "x", aktiv: true }];
    rendern(TagesberichteTeam, { heute: HEUTE });
    H.effekte.forEach((f) => f());
    await new Promise((r) => setTimeout(r, 0));
    expect(dispoKontenLesen).toHaveBeenCalledTimes(1);
    const b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamCockpit).props.namen).toEqual({ "p-a": "Anna Arndt", "p-b": "Ben Bauer" });
  });

  it("les noms : un nom de compte l'emporte ; sans adresse ni compte, aucun nom", async () => {
    D.konten = [{ id: "p-a", name: "Person A", email: "egal@example.test" }, { email: "sans-id@example.test" }];
    D.team = { personen: [...TEAM.personen, { profil_id: "p-x", email: "", tage: [] }] };
    rendern(TagesberichteTeam, { heute: HEUTE });
    H.effekte.forEach((f) => f());
    await new Promise((r) => setTimeout(r, 0));
    const b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, TeamCockpit).props.namen).toEqual({ "p-a": "Person A", "p-b": "Ben Bauer" });
  });

  it("FIX10 — le Stamm reçoit les noms (prop konten), de la même source que Kalender et Lesen", async () => {
    D.konten = [{ id: "p-a", email: "anna.arndt@example.test" }];
    rendern(TagesberichteTeam, { heute: HEUTE, start: "stamm" });
    H.effekte.forEach((f) => f());
    await new Promise((r) => setTimeout(r, 0));
    const b = rendern(TagesberichteTeam, { heute: HEUTE, start: "stamm" });
    const st = vom(b, StammEditor);
    expect(st.props.namen).toBeUndefined();
    expect(st.props.konten).toEqual([{ profil_id: "p-a", name: "Anna Arndt", aktiv: true }, { profil_id: "p-b", name: "Ben Bauer", aktiv: true }]);
  });

  it("FIX10 r2 (k97p F1) — un compte désactivé (aktiv false) arrive au Stamm marqué aktiv: false", async () => {
    D.konten = [{ id: "p-a", email: "anna.arndt@example.test", aktiv: true }, { id: "p-x", name: "Xaver Weg", aktiv: false }];
    rendern(TagesberichteTeam, { heute: HEUTE, start: "stamm" });
    H.effekte.forEach((f) => f());
    await new Promise((r) => setTimeout(r, 0));
    const b = rendern(TagesberichteTeam, { heute: HEUTE, start: "stamm" });
    const k = vom(b, StammEditor).props.konten;
    expect(k.find((x) => x.profil_id === "p-x")).toEqual({ profil_id: "p-x", name: "Xaver Weg", aktiv: false });
    expect(k.find((x) => x.profil_id === "p-a").aktiv).toBe(true);
  });

  it("le résultat du hook se lit sous ses formes usuelles (daten | data | l'objet), chargement et erreur", () => {
    const kalVon = (res) => { neu(); D.teamRes = res; return vom(rendern(TagesberichteTeam, { heute: HEUTE, start: "kalender" }), TeamKalender).props; };
    expect(kalVon({ data: TEAM, isLoading: true })).toMatchObject({ team: TEAM, laden: true, fehler: null });
    expect(kalVon(TEAM)).toMatchObject({ team: TEAM, laden: false });
    expect(kalVon({ daten: null, fehler: { fehler: "Kein Zugriff", code: "42501" } })).toMatchObject({ team: null, fehler: "Kein Zugriff" });
    expect(kalVon(null)).toMatchObject({ team: null, laden: false, fehler: null });
  });
});

// ===========================================================================
describe("ouvrir une personne depuis le cockpit et le calendrier", () => {
  it("onPersonOeffnen → onglet Lesen sur la personne, à la période", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    vom(b, TeamCockpit).props.onPersonOeffnen("p-b");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(reiter(b, "lesen").props.className).toBe("tb-reiter tb-reiter-aktiv");
    expect(vom(b, PersonLeser).props).toMatchObject({ profil: "p-b", datum: "2026-11-01", ansicht: "monat" });
  });

  it("onMonatOeffnen → Lesen sur la personne et le mois", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    vom(b, TeamCockpit).props.onMonatOeffnen("p-a", 2026, 3);
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, PersonLeser).props).toMatchObject({ profil: "p-a", datum: "2026-03-01", ansicht: "monat" });
  });

  it("un clic sur une case du calendrier → Lesen ce jour", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE, start: "kalender" });
    vom(b, TeamKalender).props.onTagOeffnen("p-a", "2026-11-04");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, PersonLeser).props).toMatchObject({ profil: "p-a", datum: "2026-11-04", ansicht: "tag" });
    vom(b, PersonLeser).props.onWahl(null);   // « Andere Person »
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, PersonLeser).props.profil).toBeNull();
  });
});

// ===========================================================================
describe("TB.2 — Lesen : une seule barre de période, un seul en-tête", () => {
  const navi = (b) => b.find((e) => e.props.className === "tb-navi");
  const titel = (b) => b.find((e) => e.props["data-anker"] === "tagesbericht.team.titel");
  it("une personne ouverte dans Lesen : ni tb-navi ni ligne de titre de l'écran (MeinTagesbericht porte les siennes)", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(navi(b)).toBeTruthy(); expect(titel(b)).toBeTruthy();   // Cockpit les garde
    vom(b, TeamCockpit).props.onPersonOeffnen("p-a");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, PersonLeser).props.profil).toBe("p-a");
    expect(navi(b)).toBeUndefined();
    expect(titel(b)).toBeUndefined();
    expect(b.filter((e) => e.props.role === "tab")).toHaveLength(4);   // les onglets restent : on revient au Cockpit
    reiter(b, "kalender").props.onClick();
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(navi(b)).toBeTruthy(); expect(titel(b)).toBeTruthy();   // Kalender les garde
  });
  it("Lesen sans personne choisie : la période et le titre restent (le choix suit la période)", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE, start: "lesen" });
    expect(vom(b, PersonLeser).props.profil).toBeNull();
    expect(navi(b)).toBeTruthy(); expect(titel(b)).toBeTruthy();
    vom(b, PersonLeser).props.onWahl("p-b");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(navi(b)).toBeUndefined(); expect(titel(b)).toBeUndefined();
    vom(b, PersonLeser).props.onWahl(null);   // « Andere Person » : la barre revient
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(navi(b)).toBeTruthy();
  });
});

// ===========================================================================
describe("lot 5 — onglet « Stand » sous la clé tagesbericht:erinnerung", () => {
  const tabs = (b) => b.filter((e) => e.props.role === "tab").map((t) => t.props["data-reiter"]);
  const band = () => B.meldungen.at(-1)[1].bereiche.map((x) => x.id);
  it("clé AUS : les quatre onglets d'hier, la bande d'hier, aucun Stand (même au démarrage demandé)", () => {
    const b = rendern(TagesberichteTeam, { heute: HEUTE, start: "stand" });
    expect(tagesberichtErinnerungAn).toHaveBeenCalled();
    expect(tabs(b)).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    expect(band()).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    expect(vom(b, ErfassungsStand)).toBeUndefined();
    expect(vom(b, TeamCockpit)).toBeTruthy();   // « stand » inconnu sous AUS : retour au Cockpit
    B.meldungen.at(-1)[1].onWahl("stand");
    expect(vom(rendern(TagesberichteTeam, { heute: HEUTE }), ErfassungsStand)).toBeUndefined();
  });

  it("clé an : l'onglet Stand en cinquième, annoncé à la bande ; il monte ErfassungsStand heute, sans barre de période", () => {
    S.erinnerung = true;
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(tabs(b)).toEqual(["cockpit", "kalender", "lesen", "stamm", "stand"]);
    expect(text(reiter(b, "stand"))).toBe("Stand");
    expect(B.meldungen.at(-1)[1].bereiche.at(-1)).toEqual({ id: "stand", icon: "doc", titel: "Stand",
      unter: "Wer ist mit dem Tagesbericht nicht auf dem Laufenden?", segs: ["stand"] });
    B.meldungen.at(-1)[1].onWahl("stand");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, ErfassungsStand).props).toEqual({ heute: HEUTE, bandMelden: false });   // la bande reste celle de tagesberichte_team
    expect(vom(b, TeamCockpit)).toBeUndefined();
    expect(b.find((e) => e.props.className === "tb-navi")).toBeUndefined();
    expect(reiter(b, "stand").props.className).toBe("tb-reiter tb-reiter-aktiv");
    expect(B.meldungen.at(-1)[1].aktiv).toBe("stand");
    S.erinnerung = false;   // la clé s'éteint : l'onglet part, l'écran retombe sur le Cockpit
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(vom(b, ErfassungsStand)).toBeUndefined();
    expect(vom(b, TeamCockpit)).toBeTruthy();
    expect(band()).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
  });
});

// ===========================================================================
describe("TeamKalender — lignes, colonnes, classes, clic", () => {
  const kal = (extra = {}) => alle(TeamKalender({ team: TEAM, von: "2026-11-01", bis: "2026-11-30", heute: HEUTE,
    namen: { "p-a": "Anna Arndt" }, ...extra }));
  const zelle = (b, profil, datum) => b.find((e) => e.props["data-profil"] === profil).props.children[1].find((z) => z.props["data-datum"] === datum);

  it("une ligne par personne, une colonne par jour du mois, nom et monogramme en couleur", () => {
    const b = kal();
    const zeilen = b.filter((e) => e.props.className === "tb-teamkal-zeile");
    expect(zeilen.map((z) => z.props["data-profil"])).toEqual(["p-a", "p-b"]);
    for (const z of zeilen) expect(alle(z).filter((e) => e.type === "button")).toHaveLength(30);
    expect(b.filter((e) => e.props.role === "columnheader")).toHaveLength(31);
    const mono = b.filter((e) => String(e.props.className || "").startsWith("tb-monogramm"));
    expect(mono.map((m) => m.props.className)).toEqual(["tb-monogramm tb-farbe-saphir", "tb-monogramm"]);
    expect(mono.map((m) => m.props.children)).toEqual(["AA", "BB"]);
    expect(b.filter((e) => e.props.className === "tb-person-name").map((e) => e.props.children)).toEqual(["Anna Arndt", "Ben Bauer"]);
    expect(b[0].props.className).toBe("tb-teamkal");
  });

  it("les classes : statut, erfasst, offen, week-end, férié, aujourd'hui — via logic.js", () => {
    const b = kal();
    const k = (p, d) => zelle(b, p, d).props.className.split(" ");
    expect(k("p-a", "2026-11-02")).toEqual(["tb-teamkal-zelle", "tb-status-buero", "tb-monat-tag--erfasst"]);   // avant la 1re affectation : saisi quand même
    expect(k("p-a", "2026-11-03")).toEqual(["tb-teamkal-zelle", "tb-monat-tag--offen"]);
    expect(k("p-a", "2026-11-04")).toEqual(["tb-teamkal-zelle", "tb-status-urlaub", "tb-monat-tag--erfasst"]);
    expect(k("p-a", "2026-11-05")).toEqual(["tb-teamkal-zelle", "tb-status-buero", "tb-monat-tag--offen"]);   // un statut seul ne suffit pas
    expect(k("p-a", "2026-11-07")).toEqual(["tb-teamkal-zelle", "tb-monat-tag--we"]);
    expect(k("p-a", FEIERTAG)).toEqual(["tb-teamkal-zelle", "tb-monat-tag--feiertag"]);
    expect(k("p-a", "2026-11-24")).toEqual(["tb-teamkal-zelle", "tb-status-homeoffice", "tb-monat-tag--erfasst", "tb-monat-tag--heute"]);
    expect(k("p-a", "2026-11-25")).toEqual(["tb-teamkal-zelle"]);   // l'avenir n'est pas « offen »
    expect(k("p-b", "2026-11-02")).toEqual(["tb-teamkal-zelle", "tb-monat-tag--offen"]);
    expect(L.soll.find((s) => s.ab === "2026-11-03")).toMatchObject({ von: "2026-11-01", bis: "2026-11-30", heute: HEUTE });
    expect(sollTage).toHaveBeenCalledTimes(2);
    const zelleNach = zelle(b, "p-a", "2026-11-05");
    expect(alle(zelleNach.props.children).some((e) => e.props.className === "tb-nachgetragen")).toBe(true);
    expect(zelleNach.props["aria-label"]).toBe("Anna Arndt · 05.11.2026 · Büro");
  });

  it("un clic sur une case appelle onTagOeffnen(profil, jour)", () => {
    const auf = vi.fn();
    const b = kal({ onTagOeffnen: auf });
    zelle(b, "p-b", "2026-11-12").props.onClick();
    expect(auf).toHaveBeenCalledWith("p-b", "2026-11-12");
  });

  it("KW : sept colonnes, à cheval sur deux mois", () => {
    const b = alle(TeamKalender({ team: TEAM, von: "2026-11-30", bis: "2026-12-06", heute: HEUTE }));
    expect(b.find((e) => e.props["data-profil"] === "p-a").props.children[1].map((z) => z.props["data-datum"]))
      .toEqual(["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
  });

  it("la légende nomme les états et les dix statuts ; vide et erreur se disent", () => {
    const b = kal();
    const punkte = b.filter((e) => String(e.props.className || "").startsWith("tb-legende-punkt"));
    expect(punkte).toHaveLength(5 + STATUS_KEYS.length);
    for (const s of STATUS_KEYS) expect(punkte.some((p) => p.props.className === `tb-legende-punkt tb-status-${s}`)).toBe(true);
    const leer = alle(TeamKalender({ team: { personen: [] }, von: "2026-11-01", bis: "2026-11-30", heute: HEUTE }));
    expect(leer.some((e) => e.props.className === "tb-hinweis")).toBe(true);
    const f = alle(TeamKalender({ team: null, von: "2026-11-01", bis: "2026-11-30", heute: HEUTE, fehler: "Kein Zugriff" }));
    expect(f[0].props.className).toBe("tb-fehler");
  });

  it("bornes : fin février → mars, période à l'envers, statut inconnu, monogramme d'un nom de compte", () => {
    const t = { personen: [{ profil_id: "p-c", email: "", person: null, funktionen: [],
      tage: [{ datum: "2026-02-28", status: "inconnu", n_erledigt: 0, n_geplant: 0, n_ziel: 0 }] }] };
    const b = alle(TeamKalender({ team: t, von: "2026-02-27", bis: "2026-03-01", heute: HEUTE, namen: { "p-c": "Person A" } }));
    const z = b.find((e) => e.props["data-profil"] === "p-c").props.children[1];
    expect(z.map((x) => x.props["data-datum"])).toEqual(["2026-02-27", "2026-02-28", "2026-03-01"]);
    expect(z[1].props.className.split(" ")).toEqual(["tb-teamkal-zelle", "tb-monat-tag--we"]);
    expect(b.find((e) => String(e.props.className || "").startsWith("tb-monogramm")).props.children).toBe("PA");
    const leer = alle(TeamKalender({ team: t, von: "2026-03-01", bis: "2026-02-01", heute: HEUTE }));
    expect(leer.filter((e) => e.type === "button")).toHaveLength(0);
  });
});

// ===========================================================================
describe("TB.2 — Lesen : un seul en-tête (celui de MeinTagesbericht)", () => {
  it("une personne ouverte : ni nom, ni monogramme, ni « Nur lesen » dans le lecteur ; le nom va à MeinTagesbericht ; « ‹ Andere Person » reste", () => {
    const wahl = vi.fn();
    const b = rendern(PersonLeser, { profil: "p-a", personen: TEAM.personen, namen: { "p-a": "Anna Arndt" }, onWahl: wahl });
    const eigen = b.filter((e) => e.type !== MeinTagesbericht);
    expect(eigen.some((e) => ["tb-person-name", "tb-kopf", "tb-kopf-titel", "tb-kopf-unter"].includes(e.props.className))).toBe(false);
    expect(eigen.some((e) => String(e.props.className || "").startsWith("tb-monogramm"))).toBe(false);
    expect(eigen.some((e) => typeof e.props.children === "string" && /Nur lesen|Anna Arndt/.test(e.props.children))).toBe(false);
    expect(vom(b, MeinTagesbericht).props).toMatchObject({ nameAnzeige: "Anna Arndt", nurLesen: true, bandMelden: false });
    const zurueck = b.find((e) => e.props["data-anker"] === "tagesbericht.leser.andere");
    expect(text(zurueck)).toBe("‹ Andere Person");
    zurueck.props.onClick();
    expect(wahl).toHaveBeenCalledWith(null);
  });
});

// ===========================================================================
describe("PersonLeser — choix, puis MeinTagesbericht en lecture seule", () => {
  it("sans personne : une carte par personne ; un clic choisit", () => {
    const wahl = vi.fn();
    const b = rendern(PersonLeser, { profil: null, personen: TEAM.personen, namen: { "p-a": "Anna Arndt" }, onWahl: wahl });
    const karten = b.filter((e) => String(e.props.className || "").startsWith("tb-person-karte"));
    expect(karten.map((k) => k.props["data-profil"])).toEqual(["p-a", "p-b"]);
    expect(karten[0].props.className).toBe("tb-person-karte tb-farbe-saphir");
    karten[1].props.onClick();
    expect(wahl).toHaveBeenCalledWith("p-b");
    expect(vom(b, MeinTagesbericht)).toBeUndefined();
  });

  it("une personne choisie : MeinTagesbericht profil nurLesen nameAnzeige, à la date demandée", () => {
    const b = rendern(PersonLeser, { profil: "p-a", personen: TEAM.personen, namen: { "p-a": "Anna Arndt" }, datum: "2026-11-04", ansicht: "tag" });
    const m = vom(b, MeinTagesbericht);
    expect(m.props).toMatchObject({ profil: "p-a", nurLesen: true, nameAnzeige: "Anna Arndt", bandMelden: false, datum: "2026-11-04", ansicht: "tag" });
    expect(useModulBandMelden).not.toHaveBeenCalled();   // le lecteur ne ré-annonce pas la bande
    expect(m.key).toBe("p-a|2026-11-04|tag");
  });

  it("non contrôlé : il garde son propre choix", () => {
    let b = rendern(PersonLeser, { personen: TEAM.personen });
    b.find((e) => e.props["data-profil"] === "p-b").props.onClick();
    b = rendern(PersonLeser, { personen: TEAM.personen });
    expect(vom(b, MeinTagesbericht).props).toMatchObject({ profil: "p-b", nurLesen: true, nameAnzeige: "Ben Bauer" });
  });
});

// ===========================================================================
describe("A+2 · PersonLeser : « Schwärzen » pour la leitung, sous la clé tagesbericht:datenschutz", () => {
  const props = { profil: "p-a", personen: TEAM.personen, namen: { "p-a": "Anna Arndt" }, datum: "2026-11-04", ansicht: "tag" };
  it("clé AUS : la vue lue d'hier — MeinTagesbericht sans onSchwaerzen, useSchwaerzen jamais appelé", () => {
    const b = rendern(PersonLeser, props);
    const m = vom(b, MeinTagesbericht);
    expect(Object.keys(m.props).sort()).toEqual(["ansicht", "bandMelden", "datum", "nameAnzeige", "nurLesen", "profil"]);
    expect(m.key).toBe("p-a|2026-11-04|tag");
    expect(D.useSchwaerzen).not.toHaveBeenCalled();
  });
  it("clé AN : la même vue lue (mêmes props, même clé React) avec onSchwaerzen, qui schwärzt LE PROFIL LU avec la version donnée", async () => {
    S.datenschutz = true;
    const b = rendern(PersonLeser, props);
    const huelle = b.find((e) => typeof e.type === "function" && e.type.name === "LeserMitSchwaerzen");
    expect(huelle).toBeTruthy();
    expect(huelle.key).toBe("p-a|2026-11-04|tag");
    const m = huelle.type(huelle.props);
    expect(m.type).toBe(MeinTagesbericht);
    expect(m.props).toMatchObject({ profil: "p-a", nurLesen: true, nameAnzeige: "Anna Arndt", bandMelden: false, datum: "2026-11-04", ansicht: "tag" });
    expect(typeof m.props.onSchwaerzen).toBe("function");
    await m.props.onSchwaerzen({ datum: "2026-11-02", thema_id: "t1", feld: "erledigt", version: 4, profil: "p-b" });
    expect(D.schwaerz).toEqual([{ profil: "p-a", datum: "2026-11-02", thema_id: "t1", feld: "erledigt", version: 4 }]);
  });
  it("refus · sans personne choisie, aucun Schwärzen possible (le choix d'abord)", () => {
    S.datenschutz = true;
    const b = rendern(PersonLeser, { ...props, profil: null });
    expect(b.find((e) => typeof e.type === "function" && e.type.name === "LeserMitSchwaerzen")).toBeUndefined();
    expect(vom(b, MeinTagesbericht)).toBeUndefined();
  });
});

// ===========================================================================
describe("aucune écriture", () => {
  it("parcourir tous les onglets, ouvrir et lire n'appelle aucune écriture", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    for (const k of ["kalender", "lesen", "stamm", "cockpit"]) { reiter(b, k).props.onClick(); b = rendern(TagesberichteTeam, { heute: HEUTE }); }
    vom(b, TeamCockpit).props.onPersonOeffnen("p-a");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    alle(PersonLeser(vom(b, PersonLeser).props));
    alle(TeamKalender({ team: TEAM, von: "2026-11-01", bis: "2026-11-30", heute: HEUTE }));
    expect(D.useTagSpeichern).not.toHaveBeenCalled();
    expect(D.useStamm).not.toHaveBeenCalled();
    expect(tagesberichtRepository.tagSchreiben).not.toHaveBeenCalled();
    expect(tagesberichtRepository.stammSchreiben).not.toHaveBeenCalled();
    expect(D.schreiben).toEqual([]);
  });

  it("les sources : ni import de paie, ni écriture, ni couleur en dur", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const dir = path.resolve(process.cwd(), "src/modules/tagesbericht/components");
    for (const f of ["TagesberichteTeam.jsx", "TeamKalender.jsx", "PersonLeser.jsx"]) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      expect(src, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel)[^"']*["']/i);
      expect(src, f).not.toMatch(/tagSchreiben|stammSchreiben|useTagSpeichern|supabase/);
      expect(src, f).not.toMatch(/#[0-9a-f]{3,8}\b|style=\{\{/i);
      for (const m of src.matchAll(/className=(\{[^}]*\}?|"[^"]*")/g))
        for (const lit of m[1].matchAll(/"([^"]*)"|`([^`$]*)/g))
          for (const k of String(lit[1] ?? lit[2]).split(/\s+/).filter(Boolean)) expect(k, f).toMatch(/^tb-/);
    }
  });
});
