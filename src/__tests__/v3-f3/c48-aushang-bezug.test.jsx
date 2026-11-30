// ============================================================
//  VAGUE 3 · F3 (C48-AUSH, 30.11.2026) — L'ANFORDERUNG PART D'UN AUSHANG ET PORTE SON AUSHANG.
//  ① la chaîne entière, sans écran : la source posée depuis un Aushang → anforderungEntwurf (details.bezug.nachricht)
//     → la signature de CET Aushang répond l'Anforderung (zuBeantworten, L7 v2) ; un autre Aushang non ;
//  ② l'écran : clé AN + droit de gérer + KommTeam qui passe le geste → le bouton par Aushang, qui rend la source ;
//     clé AUS, lecteur sans droit, ou sans geste (App.jsx) → aucun bouton ;
//  ③ le formulaire « Neue Anforderung » ouvert depuis l'Aushang choisit « Aushang mit Lesebestätigung » ;
//  ④ le câblage de KommTeam (texte) : le geste ne passe qu'hors lecture seule.
//  Rouge sur la base (264be35ca3) : anforderungAusAushang.js n'existe pas, aucun producteur de bezug.nachricht.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const KARTE = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../modules/anschlaege/hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false,
    liste: [{ id: "a1x9k2q", titel: "Unterweisung Gleisbereich", text: "bitte lesen", von: "Chefin", zielgruppe: "alle", ts: "2026-11-30T06:00:00Z" }],
    lesungen: {}, ungelesen: 0, leserId: "d:x", hatGelesen: () => false,
    bilanz: () => ({ gelesen: 0, gesamt: 3, dispo: 0, alle: 0 }), offeneLeser: () => [],
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {}, aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }),
}));

const { aushangAnforderungBezug, AUSHANG_ANFORDERUNG_AUS_SCHALTER } = await import("../../modules/anschlaege/anforderungAusAushang.js");
const { zuBeantworten } = await import("../../modules/anschlaege/anforderungSchliessen.js");
const { anforderungEntwurf } = await import("../../modules/anforderungen/dispoAnsicht.js");
const { default: SchwarzesBrett } = await import("../../modules/anschlaege/components/SchwarzesBrett.jsx");
const { default: DispoAnforderungen } = await import("../../modules/anforderungen/components/DispoAnforderungen.jsx");

beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; });

describe("C48 · ① la source va du Brett à la signature", () => {
  it("l'Aushang posé comme source ferme son Anforderung à la signature, et seulement la sienne", () => {
    const bezug = aushangAnforderungBezug("a1x9k2q");
    expect(bezug).toEqual({ konv: "brett", nachricht: "a1x9k2q", typ: "aushang_lesebestaetigung" });
    const { fehler, anfrage } = anforderungEntwurf({ typ: bezug.typ, fristLokal: "2026-12-02T12:00", maIds: ["m1"], bezug }, "anf-1");
    expect(fehler).toEqual([]);
    expect(anfrage.details.bezug).toEqual({ konv: "brett", nachricht: "a1x9k2q" });
    const offen = [{ id: "anf-1", typ: anfrage.typ, details: anfrage.details }];
    expect(zuBeantworten(offen, "a1x9k2q").map((a) => a.id)).toEqual(["anf-1"]);
    expect(zuBeantworten(offen, "autre")).toEqual([]);
  });
  it("une id hors de la forme gardée par le serveur ne donne aucune source", () => {
    expect(aushangAnforderungBezug("")).toBeNull();
    expect(aushangAnforderungBezug("a b")).toBeNull();
    expect(aushangAnforderungBezug("x".repeat(81))).toBeNull();
  });
});

describe("C48 · ② le bouton par Aushang", () => {
  const knopf = (html) => html.includes('data-anker="pm-aushang-anforderung"');
  it("clé AN + droit de gérer + geste passé → le bouton", () => {
    KARTE[AUSHANG_ANFORDERUNG_AUS_SCHALTER] = "an";
    expect(knopf(renderToStaticMarkup(<SchwarzesBrett leser={{ istDispo: true }} darfVerwalten onAnforderung={() => {}} />))).toBe(true);
  });
  it("clé AUS, lecteur sans droit, ou sans geste (Brett d'App.jsx) → aucun bouton", () => {
    expect(knopf(renderToStaticMarkup(<SchwarzesBrett leser={{ istDispo: true }} darfVerwalten onAnforderung={() => {}} />))).toBe(false);
    KARTE[AUSHANG_ANFORDERUNG_AUS_SCHALTER] = "an";
    expect(knopf(renderToStaticMarkup(<SchwarzesBrett leser={{ istDispo: true }} darfVerwalten={false} onAnforderung={() => {}} />))).toBe(false);
    expect(knopf(renderToStaticMarkup(<SchwarzesBrett leser={{ istDispo: true }} darfVerwalten />))).toBe(false);
    KARTE[AUSHANG_ANFORDERUNG_AUS_SCHALTER] = "aus";
    expect(knopf(renderToStaticMarkup(<SchwarzesBrett leser={{ istDispo: true }} darfVerwalten onAnforderung={() => {}} />))).toBe(false);
  });
});

describe("C48 · ③ le formulaire choisit le type de l'Aushang", () => {
  const repo = { lesen: () => new Promise(() => {}) };
  it("ouvert depuis un Aushang : « Aushang mit Lesebestätigung » ; ouvert d'un fil : le premier type, comme avant", () => {
    const vonAushang = renderToStaticMarkup(<DispoAnforderungen repo={repo} startNeu bezug={aushangAnforderungBezug("a1x9k2q")} />);
    expect(vonAushang).toContain('<span class="jw-wert" title="Aushang mit Lesebestätigung">');
    const vonFaden = renderToStaticMarkup(<DispoAnforderungen repo={repo} startNeu bezug={{ konv: "alle" }} />);
    expect(vonFaden).not.toContain('<span class="jw-wert" title="Aushang mit Lesebestätigung">');
  });
});

describe("C48 · ④ le câblage de KommTeam", () => {
  it("le Brett de Team reçoit le geste hors lecture seule, et le formulaire repart à neuf pour chaque Aushang", () => {
    const s = fs.readFileSync(path.join(process.cwd(), "src/modules/dispoteam/komm/KommTeam.jsx"), "utf8");
    expect(s).toMatch(/<SchwarzesBrettFaul \{\.\.\.brettProps\} onAnforderung=\{nurLesen \? null : \(b\) => \{ if \(!b\) return; setAnfBezug\(b\);/);
    expect(s).toMatch(/<DispoAnforderungen key=\{\(anfBezug && anfBezug\.nachricht\) \|\| ""\}/);
  });
});
