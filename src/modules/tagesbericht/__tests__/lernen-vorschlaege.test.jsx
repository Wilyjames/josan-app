// ============================================================
//  TAGESBERICHT · G3 — LERNEN CÔTÉ CLIENT : la clé, l'onglet, l'écran, la porte (clé tagesbericht:lernen).
//   ① la clé : tagesberichtLernenAn — les DEUX clés (module ET lernen), sinon faux ; sans carte / lecteur en panne :
//     faux sans lever ; elle n'ajoute ni vue ni entrée de menu (même objet qu'avec le module seul)
//   ② clé AUS = l'app d'hier au bit près : « Tagesberichte · Team » rend les MÊMES listes d'onglets et de bandes
//     (mêmes objets), aucun onglet « Vorschläge » même demandé, aucune lecture de l'apprentissage
//   ③ clé AN : l'onglet « Vorschläge » en dernier (avec ou sans Stand), annoncé à la bande, sans barre de période ;
//     il monte LernVorschlaege avec les noms des comptes (pour écarter, jamais pour afficher)
//   ④ l'écran : par fonction ; texte brut ; « Als Thema übernehmen » / « Ablehnen » (tb-knopf = 44 px) pour la GF
//     seule (darf_entscheiden) ; motif OBLIGATOIRE (bouton grisé, puis refus client sans appel) ; l'admin lit sans
//     geste ; jamais un uuid de profil dans l'écran ; aucune cloche (aucune pastille, aucun badge)
//   ⑤ la porte : tagesbericht_lernen_lesen / _annehmen / _ablehnen, noms EN LITTÉRAL, paramètres exacts ; les
//     sources (team puis lesen de chaque personne) ; un refus rendu { fehler, code } ; la démo suit les règles
//  Pas de DOM : les hooks de React sont doublés (banc à cases), l'arbre est parcouru. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

// ---- le banc à cases des hooks (comme team-kalender.test.jsx) ----
const H = vi.hoisted(() => ({ cases: [], i: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.cases)) H.cases[k] = typeof init === "function" ? init() : init;
    return [H.cases[k], (v) => { H.cases[k] = typeof v === "function" ? v(H.cases[k]) : v; }];
  };
  let n = 0;   // TB-3 : un id par appel, comme useId (le banc appelle les composants hors de React)
  return { ...R, useState, useEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }), useId: () => ":b" + (n++) + ":" };
});
// ---- doubles ----
const D = vi.hoisted(() => ({ lernen: null, lernenArgs: [], stamm: null, gesten: [] }));
vi.mock("../hooks.js", () => ({
  useTeam: vi.fn(() => ({ team: { personen: [] }, laedt: false, fehler: null })),
  useStamm: vi.fn(() => ({ stamm: D.stamm })),
  useLernen: vi.fn((...a) => { D.lernenArgs.push(a); return D.lernen; }),
}));
const B = vi.hoisted(() => ({ meldungen: [] }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: (v, d) => { B.meldungen.push([v, d]); } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
const S = vi.hoisted(() => ({ erinnerung: false, lernen: false }));
vi.mock("../schalter.js", async (orig) => ({ ...(await orig()), tagesberichtErinnerungAn: vi.fn(() => S.erinnerung), tagesberichtLernenAn: vi.fn(() => S.lernen) }));
vi.mock("../components/ErfassungsStand.jsx", () => ({ default: function ErfassungsStand() { return null; } }));
vi.mock("../components/TeamCockpit.jsx", () => ({ default: function TeamCockpit() { return null; } }));
vi.mock("../components/StammEditor.jsx", () => ({ default: function StammEditor() { return null; } }));
vi.mock("../components/MeinTagesbericht.jsx", () => ({ default: function MeinTagesbericht() { return null; } }));
const Z = vi.hoisted(() => ({ demo: false }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), get DEMO() { return Z.demo; } }));

import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TeamCockpit from "../components/TeamCockpit.jsx";
import LernVorschlaege, { LernVorschlaegeAnsicht, entscheiden, NUR_GF, KEINE, LERNEN_TITEL } from "../components/LernVorschlaege.jsx";
import { useLernen } from "../hooks.js";
import { lernenRepository, _bancClientSetzen, _demoLernenZuruecksetzen, istFehler } from "../repository.js";
import { _demoZuruecksetzen, demoTagesbericht } from "../demo.js";
import { schluesselVon } from "../lernen.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const HEUTE = "2026-11-25";
const alle = (el, out = []) => {
  if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  if (!isValidElement(el)) return out;
  if (typeof el.type === "function" && !["TeamCockpit", "StammEditor", "MeinTagesbericht", "ErfassungsStand", "LernVorschlaege", "TeamKalender", "PersonLeser"].includes(el.type.name)) {
    out.push(el); return alle(el.type(el.props), out);
  }
  out.push(el); Children.forEach(el.props.children, (c) => alle(c, out)); return out;
};
const text = (el) => {
  if (el == null || typeof el === "boolean") return "";
  if (typeof el === "string" || typeof el === "number") return String(el);
  if (Array.isArray(el)) return el.map(text).join("");
  return isValidElement(el) ? text(el.props.children) : "";
};
const rendern = (C, props = {}) => { H.i = 0; return alle(C(props)); };
const tabs = (b) => b.filter((e) => e.props && e.props.role === "tab").map((t) => t.props["data-reiter"]);
const band = () => B.meldungen.at(-1)[1].bereiche.map((x) => x.id);
const geste = (b, g) => b.find((e) => e.props && e.props["data-geste"] === g);
const P1 = "00000000-0000-4000-8000-0000112523b1";

const V = [
  { funktion_id: "tank", funktion: "Tank", schluessel: schluesselVon("Postfach leeren"), text: "Postfach leeren", belegt: null },
  { funktion_id: "tank", funktion: "Tank", schluessel: schluesselVon("Karten sperren"), text: "Karten sperren", belegt: { tage: ["2026-11-20", "2026-11-23", "2026-11-24"], anzahl: 3 } },
  { funktion_id: "ln", funktion: "Leistungsnachweise", schluessel: schluesselVon("Nachweise scannen"), text: "<b>Nachweise</b> scannen", belegt: null },
];

beforeEach(() => {
  H.cases = []; H.i = 0; B.meldungen.length = 0; S.erinnerung = false; S.lernen = false; Z.demo = false;
  D.lernen = { quellen: null, entscheide: { darf_entscheiden: true, entscheide: [] }, laedt: false, fehler: null, annehmen: vi.fn(async (a) => { D.gesten.push(["an", a]); return { art: "angenommen" }; }),
    ablehnen: vi.fn(async (a) => { D.gesten.push(["ab", a]); return { art: "abgelehnt" }; }), laeuft: false };
  D.lernenArgs.length = 0; D.gesten.length = 0; D.stamm = null;
  vi.clearAllMocks();
});
afterEach(() => { schalterLeserSetzen(null); _bancClientSetzen(null); _demoZuruecksetzen(); _demoLernenZuruecksetzen(); });

describe("① la clé tagesbericht:lernen (schalter.js, réelle)", () => {
  it("les DEUX clés, sinon faux ; sans carte, lecteur en panne : faux sans lever", async () => {
    const echt = await vi.importActual("../schalter.js");
    expect(echt.LERNEN_SCHALTER).toBe("tagesbericht:lernen");
    for (const k of [undefined, {}, { "tagesbericht:lernen": "an" }, { "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:lernen": "ein" },
      { "tagesbericht:modul": "aus", "tagesbericht:lernen": "an" }]) {
      schalterLeserSetzen(k === undefined ? null : () => k);
      expect(echt.tagesberichtLernenAn(), JSON.stringify(k)).toBe(false);
    }
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(() => echt.tagesberichtLernenAn()).not.toThrow();
    expect(echt.tagesberichtLernenAn()).toBe(false);
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:lernen": "an" }));
    expect(echt.tagesberichtLernenAn()).toBe(true);
  });
  it("elle n'ajoute ni vue ni entrée de menu : même résultat qu'avec le module seul", async () => {
    const echt = await vi.importActual("../schalter.js");
    const menu = ["plan"];
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an" }));
    const ohne = echt.tagesberichtMenue(menu, "master", { istHauptprofil: true, istLeitung: true });
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:lernen": "an" }));
    expect(echt.tagesberichtMenue(menu, "master", { istHauptprofil: true, istLeitung: true })).toEqual(ohne);
  });
});

describe("② clé AUS : « Tagesberichte · Team » d'hier, au bit près", () => {
  it("les mêmes onglets, la même bande, LES MÊMES OBJETS ; « vorschlaege » demandé → Cockpit ; aucune lecture de l'apprentissage", () => {
    let b = rendern(TagesberichteTeam, { heute: HEUTE, start: "vorschlaege" });
    expect(tabs(b)).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    expect(band()).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    const bereicheAus = B.meldungen.at(-1)[1].bereiche;
    expect(b.find((e) => e.type === TeamCockpit)).toBeTruthy();
    expect(b.find((e) => e.type === LernVorschlaege)).toBeUndefined();
    expect(useLernen).not.toHaveBeenCalled();
    // même objet d'un rendu à l'autre (les constantes d'hier, rien de recomposé)
    B.meldungen.at(-1)[1].onWahl("vorschlaege");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(B.meldungen.at(-1)[1].bereiche).toBe(bereicheAus);
    expect(b.find((e) => e.type === LernVorschlaege)).toBeUndefined();
    // avec le Stand (lot 5) : la liste d'hier du lot 5, sans « vorschlaege »
    S.erinnerung = true;
    rendern(TagesberichteTeam, { heute: HEUTE });
    expect(band()).toEqual(["cockpit", "kalender", "lesen", "stamm", "stand"]);
  });
  it("le texte de TagesberichteTeam : l'onglet ne se monte que derrière tagesberichtLernenAn", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/TagesberichteTeam.jsx"), "utf8");
    expect(src).toMatch(/mitLernen \? \(mitStand \? REITER_MIT_STAND_LERNEN : REITER_MIT_LERNEN\) : \(mitStand \? REITER_MIT_STAND : REITER\)/);
    expect(src).toMatch(/reiter === "vorschlaege" && <LernVorschlaege/);
  });
});

describe("③ clé AN : l'onglet « Vorschläge »", () => {
  it("en dernier (sans Stand, puis avec), annoncé à la bande ; il monte LernVorschlaege, sans barre de période", () => {
    S.lernen = true;
    let b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(tabs(b)).toEqual(["cockpit", "kalender", "lesen", "stamm", "vorschlaege"]);
    expect(text(b.find((e) => e.props && e.props["data-reiter"] === "vorschlaege"))).toBe("Vorschläge");
    expect(B.meldungen.at(-1)[1].bereiche.at(-1)).toEqual({ id: "vorschlaege", icon: "doc", titel: "Vorschläge",
      unter: "Wiederkehrende Texte als feste Aufgaben übernehmen.", segs: ["vorschlaege"] });
    S.erinnerung = true;
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(tabs(b)).toEqual(["cockpit", "kalender", "lesen", "stamm", "stand", "vorschlaege"]);
    B.meldungen.at(-1)[1].onWahl("vorschlaege");
    b = rendern(TagesberichteTeam, { heute: HEUTE });
    const lv = b.find((e) => e.type === LernVorschlaege);
    expect(lv.props).toEqual({ heute: HEUTE, namen: {} });
    expect(b.find((e) => e.props && e.props.className === "tb-navi")).toBeUndefined();
    expect(b.find((e) => e.type === TeamCockpit)).toBeUndefined();
  });
});

describe("④ l'écran", () => {
  const ansicht = (props) => rendern(LernVorschlaegeAnsicht, { vorschlaege: V, darf: true, ...props });
  it("par fonction, texte brut, les jours seulement avec ≥ 2 auteurs ; deux gestes de 44 px (tb-knopf) par proposition", () => {
    const b = ansicht();
    expect(b.filter((e) => e.props.className === "tb-lernen-gruppe").map((e) => e.props["data-funktion"])).toEqual(["tank", "ln"]);
    expect(b.filter((e) => e.props.className === "tb-lernen-gruppe-titel").map(text)).toEqual(["Tank", "Leistungsnachweise"]);
    expect(b.filter((e) => e.props.className === "tb-lernen-text").map(text)).toEqual(["„Postfach leeren“", "„Karten sperren“", "„<b>Nachweise</b> scannen“"]);
    expect(b.filter((e) => e.props.className === "tb-lernen-meta").map(text).slice(1)).toEqual(
      ["Wiederholt sich in den Berichten dieser Funktion", "An 3 Tagen in 4 Wochen geschrieben", "Wiederholt sich in den Berichten dieser Funktion"]);
    const knoepfe = b.filter((e) => e.type === "button");
    expect(knoepfe.map((k) => k.props["data-geste"])).toEqual(["annehmen", "ablehnen", "annehmen", "ablehnen", "annehmen", "ablehnen"]);
    for (const k of knoepfe) expect(k.props.className).toMatch(/^tb-knopf( tb-knopf-prim)?$/);
    expect(text(knoepfe[0])).toBe("Als Thema übernehmen");
    expect(text(knoepfe[1])).toBe("Ablehnen");
    const html = renderToStaticMarkup(LernVorschlaegeAnsicht({ vorschlaege: V, darf: true }));
    expect(html).toContain("&lt;b&gt;Nachweise&lt;/b&gt;");   // jamais d'HTML
    expect(html).not.toMatch(/<select|badge|glocke|tb-zahl|aria-live="assertive"/i);
  });
  it("l'admin (darf_entscheiden false) : lit, sans geste, avec la phrase « Nur die Geschäftsführung »", () => {
    const b = ansicht({ darf: false });
    expect(b.filter((e) => e.type === "button")).toEqual([]);
    expect(text(b.find((e) => e.props["data-nur-gf"] === "ja"))).toBe(NUR_GF);
  });
  it("vide : « Keine Vorschläge » ; en chargement : pas de faux vide ; un refus de lecture se montre", () => {
    expect(ansicht({ vorschlaege: [] }).some((e) => text(e) === KEINE)).toBe(true);
    expect(ansicht({ vorschlaege: [], laedt: true }).some((e) => text(e) === KEINE)).toBe(false);
    const f = ansicht({ vorschlaege: [], fehler: { fehler: "Lernvorschläge sind ausgeschaltet", code: "42501" } });
    expect(f.find((e) => e.props.className === "tb-fehler").props["data-code"]).toBe("42501");
  });
  it("« Ablehnen » : le motif est OBLIGATOIRE — bouton grisé tant qu'il manque ; « Als Thema übernehmen » : le titre modifiable", () => {
    let offen = null;
    const setOffen = (o) => { offen = o; };
    let b = ansicht({ setOffen });
    geste(b, "ablehnen").props.onClick();
    expect(offen).toMatchObject({ modus: "ablehnen", grund: "" });
    b = ansicht({ offen, setOffen });
    expect(b.find((e) => e.type === "textarea").props.required).toBe(true);
    expect(geste(b, "ablehnen-ok").props.disabled).toBe(true);
    b = ansicht({ offen: { ...offen, grund: "  ab " }, setOffen });
    expect(geste(b, "ablehnen-ok").props.disabled, "2 caractères utiles").toBe(true);
    b = ansicht({ offen: { ...offen, grund: "Einmalige Aktion" }, setOffen });
    expect(geste(b, "ablehnen-ok").props.disabled).toBe(false);
    b = ansicht({ setOffen });
    geste(b, "annehmen").props.onClick();
    b = ansicht({ offen, setOffen });
    expect(b.find((e) => e.type === "input").props.value).toBe("Postfach leeren");
    expect(geste(b, "annehmen-ok").props.disabled).toBe(false);
    expect(geste(ansicht({ offen: { ...offen, titel: "   " }, setOffen }), "annehmen-ok").props.disabled).toBe(true);
  });
  it("TB-3 · boutons fermés : le motif se lit au doigt (ligne tb-hinweis visible, même texte que le title), aria-describedby sur le bouton fermé seulement", () => {
    let offen = null;
    const setOffen = (o) => { offen = o; };
    const hinweise = (b) => b.filter((e) => e.type === "span" && e.props.className === "tb-hinweis");
    for (const [geste0, ok, motiv, gut] of [
      ["ablehnen", "ablehnen-ok", "Bitte einen Grund angeben: 3 bis 300 Zeichen", { grund: "Einmalige Aktion" }],
      ["annehmen", "annehmen-ok", "Bitte einen Titel angeben: 1 bis 120 Zeichen", { titel: "Postfach leeren" }],
    ]) {
      geste(ansicht({ setOffen }), geste0).props.onClick();
      const zu = { ...offen, ...(geste0 === "annehmen" ? { titel: "  " } : {}) };
      let b = ansicht({ offen: zu, setOffen });
      const k = geste(b, ok);
      expect(k.props.disabled, ok).toBe(true);
      expect(k.props.title, ok).toBe(motiv);
      const h = hinweise(b);
      expect(h, ok + " : une ligne visible").toHaveLength(1);
      expect(text(h[0])).toBe(motiv);
      expect(h[0].props.id, ok).toBeTruthy();
      expect(k.props["aria-describedby"], ok).toBe(h[0].props.id);
      // ouvert : ni ligne, ni describedby, ni title
      b = ansicht({ offen: { ...offen, ...gut }, setOffen });
      expect(geste(b, ok).props.disabled).toBe(false);
      expect(geste(b, ok).props["aria-describedby"]).toBeUndefined();
      expect(geste(b, ok).props.title).toBeUndefined();
      expect(hinweise(b)).toHaveLength(0);
      // en vol (laeuft) : passager, rien d'écrit
      b = ansicht({ offen: zu, setOffen, laeuft: true });
      expect(hinweise(b)).toHaveLength(0);
      expect(geste(b, ok).props["aria-describedby"]).toBeUndefined();
    }
  });
  it("entscheiden : un motif vide est refusé SANS appel ; sinon l'appel porte fonction, schluessel, titre / motif — jamais une personne", async () => {
    const annehmen = vi.fn(async () => ({ art: "angenommen" }));
    const ablehnen = vi.fn(async () => ({ art: "abgelehnt" }));
    const r0 = await entscheiden({ modus: "ablehnen", vorschlag: V[0], grund: "  ", annehmen, ablehnen });
    expect(r0).toMatchObject({ code: "22023" });
    expect(ablehnen).not.toHaveBeenCalled();
    await entscheiden({ modus: "ablehnen", vorschlag: V[0], grund: " Einmalig ", annehmen, ablehnen });
    expect(ablehnen).toHaveBeenCalledWith({ funktion_id: "tank", schluessel: V[0].schluessel, grund: "Einmalig" });
    await entscheiden({ modus: "annehmen", vorschlag: V[1], titel: " Karten sperren lassen ", annehmen, ablehnen });
    expect(annehmen).toHaveBeenCalledWith({ funktion_id: "tank", schluessel: V[1].schluessel, titel: "Karten sperren lassen" });
  });
  it("le conteneur : la fenêtre de 28 jours, les noms des comptes pour écarter (jamais montrés), aucun uuid dans l'écran", () => {
    D.stamm = { funktionen: [{ id: "tank", name: "Tank", position: 1 }], themen: [{ id: "t1", funktion_id: "tank", titel: "Tankbelege prüfen", gueltig_ab: "2026-01-01" }] };
    const tag = (datum, t) => ({ datum, eintraege: [{ thema_id: "t1", erledigt: t, geplant: null }] });
    D.lernen.quellen = { berichte: [{ profil_id: P1, themen: [{ id: "t1", funktion_id: "tank" }],
      tage: [tag("2026-11-20", "Ablage machen\nAkte Berg holen"), tag("2026-11-23", "Ablage machen\nAkte Berg holen"), tag("2026-11-24", "Ablage machen\nAkte Berg holen")] }] };
    const b = rendern(LernVorschlaege, { heute: HEUTE, namen: { [P1]: "Bea Berg" } });
    expect(D.lernenArgs.at(-1)).toEqual(["2026-10-28", HEUTE, { an: true }]);
    const html = renderToStaticMarkup(LernVorschlaegeAnsicht(b[0].props));
    expect(b.filter((e) => e.props && e.props.className === "tb-lernen-text").map(text)).toEqual(["„Ablage machen“"]);
    expect(html).not.toContain("Berg");
    expect(html).not.toContain(P1);
    expect(text(b.find((e) => e.type === "h3"))).toBe(LERNEN_TITEL);
  });
});

describe("⑤ la porte (repository.js)", () => {
  let aufrufe;
  beforeEach(() => {
    aufrufe = [];
    _bancClientSetzen({ rpc: async (name, args) => {
      aufrufe.push([name, args]);
      if (name === "tagesbericht_team") return { data: { personen: [{ profil_id: "p-a" }, { profil_id: "p-b" }, { profil_id: "p-a" }] }, error: null };
      if (name === "tagesbericht_lesen") return { data: { profil_id: args.p_profil, tage: [] }, error: null };
      if (name === "tagesbericht_lernen_ablehnen") return { data: null, error: { code: "22023", message: "Grund ist Pflicht (3 bis 300 Zeichen)" } };
      if (name === "tagesbericht_lernen_annehmen") return { data: null, error: { code: "42501", message: "Keine Berechtigung — nur die Geschäftsführung entscheidet über Lernvorschläge" } };
      return { data: { darf_entscheiden: true, entscheide: [] }, error: null };
    } });
  });
  it("les trois RPC, noms EN LITTÉRAL dans le code, paramètres exacts ; un refus = { fehler, code }", async () => {
    expect(await lernenRepository.lesen()).toEqual({ darf_entscheiden: true, entscheide: [] });
    const a = await lernenRepository.annehmen({ funktion_id: "tank", schluessel: "abc", titel: "Postfach leeren" });
    const b = await lernenRepository.ablehnen({ funktion_id: "tank", schluessel: "abc", grund: "" });
    expect(aufrufe).toEqual([
      ["tagesbericht_lernen_lesen", {}],
      ["tagesbericht_lernen_annehmen", { p_funktion_id: "tank", p_schluessel: "abc", p_titel: "Postfach leeren", p_gueltig_ab: null }],
      ["tagesbericht_lernen_ablehnen", { p_funktion_id: "tank", p_schluessel: "abc", p_grund: "" }],
    ]);
    expect(a).toEqual({ fehler: "Keine Berechtigung — nur die Geschäftsführung entscheidet über Lernvorschläge", code: "42501" });
    expect(b).toEqual({ fehler: "Grund ist Pflicht (3 bis 300 Zeichen)", code: "22023" });
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/repository.js"), "utf8");
    for (const n of ["tagesbericht_lernen_lesen", "tagesbericht_lernen_annehmen", "tagesbericht_lernen_ablehnen"]) expect(src).toContain(`supabase.rpc("${n}"`);
  });
  it("les sources : le tableau d'équipe, puis le rapport de CHAQUE personne une fois, sur la période", async () => {
    const r = await lernenRepository.quellen({ von: "2026-10-28", bis: HEUTE });
    expect(aufrufe).toEqual([
      ["tagesbericht_team", { p_von: "2026-10-28", p_bis: HEUTE }],
      ["tagesbericht_lesen", { p_profil: "p-a", p_von: "2026-10-28", p_bis: HEUTE }],
      ["tagesbericht_lesen", { p_profil: "p-b", p_von: "2026-10-28", p_bis: HEUTE }],
    ]);
    expect(r.berichte.map((x) => x.profil_id)).toEqual(["p-a", "p-b"]);
  });
  it("hors démo, sans clé (42501 au tableau d'équipe) : quellen existe, ne lève pas, rend { fehler, code } et ne lit aucun rapport", async () => {
    expect(Z.demo).toBe(false);
    for (const m of ["quellen", "lesen", "annehmen", "ablehnen"]) expect(typeof lernenRepository[m], m).toBe("function");
    const gesehen = [];
    _bancClientSetzen({ rpc: async (name, args) => { gesehen.push([name, args]); return { data: null, error: { code: "42501", message: "Tagesbericht ist ausgeschaltet" } }; } });
    const r = await lernenRepository.quellen({ von: "2026-10-28", bis: HEUTE });
    expect(r).toEqual({ fehler: "Tagesbericht ist ausgeschaltet", code: "42501" });
    expect(gesehen.map((x) => x[0])).toEqual(["tagesbericht_team"]);
    expect((await lernenRepository.lesen()).code).toBe("42501");
    // sans argument non plus, elle ne lève pas
    await expect(lernenRepository.quellen()).resolves.toMatchObject({ code: "42501" });
  });
  it("la démo suit les règles : motif obligatoire, montant refusé, l'op « thema » du magasin, une décision ne revient pas", async () => {
    Z.demo = true;
    const vorher = demoTagesbericht().stammLesen();
    const f = vorher.funktionen[0].id;
    expect((await lernenRepository.ablehnen({ funktion_id: f, schluessel: "abc", grund: " x " })).code).toBe("22023");
    expect((await lernenRepository.annehmen({ funktion_id: f, schluessel: "abc", titel: "Kasse 12,50 zählen" })).code).toBe("22023");
    const r = await lernenRepository.annehmen({ funktion_id: f, schluessel: "abc", titel: "Postfach leeren" });
    expect(istFehler(r)).toBe(false);
    expect(demoTagesbericht().stammLesen().themen.find((t) => t.id === r.thema_id)).toMatchObject({ funktion_id: f, titel: "Postfach leeren" });
    expect((await lernenRepository.ablehnen({ funktion_id: f, schluessel: "abc", grund: "Doch nicht" })).fehler).toBe("Vorschlag schon übernommen");
    expect((await lernenRepository.ablehnen({ funktion_id: f, schluessel: "def", grund: "Einmalig" })).art).toBe("abgelehnt");
    expect((await lernenRepository.annehmen({ funktion_id: f, schluessel: "def", titel: "X Y" })).fehler).toBe("Vorschlag wurde abgelehnt — er kommt nicht wieder");
    const l = await lernenRepository.lesen();
    expect(l.entscheide.map((e) => [e.schluessel, e.art])).toEqual([["abc", "angenommen"], ["def", "abgelehnt"]]);
    expect(JSON.stringify(l)).not.toMatch(/profil/);
  });
});
