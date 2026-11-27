// ============================================================
//  TAGESBERICHT · C1-d « SIGNALE » (clé tagesbericht:signale) et D1 « UNGEDECKT » (clés tagesbericht:vertretung ET
//  tagesbericht:design) — LES ÉCRANS DE LA GF dans « Tagesberichte · Team ».
//   ① AUS : Cockpit, Stamm et Vertretung rendent LES OCTETS DE LA BASE (empreintes sha256 prises sur m9/tb-integration
//     @6b10f739f6, par CE banc, mêmes doubles, même démo) sous neuf cartes où l'une des clés manque ; et les mêmes octets
//     avec signale absente, « aus », « true », ou « an » sans le module
//   ② AN Signale : Stamm › « Signale » pré-rempli (T2 §4.3 puis C2), RIEN n'est écrit au rendu ; Cockpit › « Wochenvorrat
//     je Funktion » (R2 du k97p) : les FAITS ouverts de la file de la GF par fonction, « nicht gemessen », aucun nom
//   ③ gestes (miniHooks) : « Übernehmen » d'une ligne = UNE op « signal » ; « Alle Vorschläge übernehmen » = les
//     propositions non posées dont la fonction existe, en UN envoi ; un refus du serveur s'affiche tel quel
//   ④ AN Ungedeckt : la tuile au Cockpit (aujourd'hui, la semaine, par fonction, aucune personne), lien vers l'onglet
//     Vertretung ; une seule des deux clés : rien, aucune lecture allumée depuis le Cockpit
//  Le monde : la démo de la maison (noms et uuid inventés), doubles des hooks comme d-aus-empreintes.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
const S = vi.hoisted(() => ({ stamm: null, schreiben: null, plan: null, vplan: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: S.stamm || D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {},
    schreiben: (ops) => (S.schreiben ? S.schreiben(ops) : Promise.resolve(null)), laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  useVertretungsplan: (von, bis, { an = true } = {}) => { S.vplan.push([von, bis, !!an]); return { plan: an ? S.plan : null, laedt: false, fehler: null, neuLaden: () => {} }; },
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import { demoVorratWelt, DEMO_VORRAT_PROFIL } from "../vorratDemo.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { faelleJeFunktion } from "../signale.js";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";                      // mercredi, jour de Berlin
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", SG = "tagesbericht:signale", V = "tagesbericht:vertretung", DS = "tagesbericht:design", FR = "tagesbericht:fristen";
const UG = "tagesbericht:ungedeckt";   // R1 du k97p : la clé PROPRE de la tuile D1
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const NAMEN = /Anna|Ben Bauer|Carla|David|Eva Ernst|Arndt|Conrad|Dietz/;
// Lot Signale (bus n1ik) : la table vise les fonctions RÉELLES (einsatzleitung, verwaltung…) ; la démo garde ses ids
// d'hier (disposition, abrechnung, verwaltung). Pour juger les gestes et la tuile, la fonction « disposition » de la démo
// prend l'id réel « einsatzleitung » (fonctions, tâches et Zuordnungen), le reste de la démo est inchangé.
const ECHT = { disposition: "einsatzleitung" };
const umb = (id) => ECHT[id] || id;
const echt = (st) => ({ ...st, funktionen: (st.funktionen || []).map((f) => ({ ...f, id: umb(f.id) })),
  themen: (st.themen || []).map((t) => ({ ...t, funktion_id: umb(t.funktion_id) })),
  zuordnungen: (st.zuordnungen || []).map((z) => ({ ...z, funktion_id: umb(z.funktion_id) })) });

const FAELLE = {
  "team cockpit": () => <TagesberichteTeam heute={HEUTE} start="cockpit" />,
  "team stamm": () => <TagesberichteTeam heute={HEUTE} start="stamm" />,
  "team vertretung": () => <TagesberichteTeam heute={HEUTE} start="vertretung" />,
};
function rendern(fall) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  return renderToStaticMarkup(FAELLE[fall]());
}
const alle = () => Object.fromEntries(Object.keys(FAELLE).map((f) => [f, rendern(f)]));

// Les cartes où la tuile D1 ou les Signale sont AUS (l'une des clés manque), le reste allumé autour.
const KARTEN = {
  "ohne Karte": undefined,
  "Modul": { [M]: "an" },
  "Modul + Fristen": { [M]: "an", [FR]: "an" },
  "Modul + Vertretung": { [M]: "an", [V]: "an" },
  "Modul + Design": { [M]: "an", [DS]: "an" },
  "Modul + Vertretung + Fristen, Design aus": { [M]: "an", [V]: "an", [FR]: "an", [DS]: "aus" },
  "Modul + Design + Fristen, Vertretung aus": { [M]: "an", [DS]: "an", [FR]: "an", [V]: "aus" },
  "Modul + Signale aus, Vertretung, Design true": { [M]: "an", [SG]: "aus", [V]: "an", [DS]: "true" },
  "alles an ohne Modul": { [SG]: "an", [V]: "an", [DS]: "an", [FR]: "an" },
  // R1 du k97p : vertretung ET design AN (la prod), la clé propre de la tuile absente / « aus » / sans design : la base
  "Modul + Vertretung + Design, ungedeckt absente": { [M]: "an", [V]: "an", [DS]: "an" },
  "Modul + Vertretung + Design + Fristen, ungedeckt « aus »": { [M]: "an", [V]: "an", [DS]: "an", [FR]: "an", [UG]: "aus" },
  "Modul + Vertretung + ungedeckt, Design absent": { [M]: "an", [V]: "an", [UG]: "an" },
  "Modul + Design + ungedeckt, Vertretung aus": { [M]: "an", [DS]: "an", [V]: "aus", [UG]: "an" },
  "ungedeckt + Vertretung + Design sans module": { [V]: "an", [DS]: "an", [UG]: "an" },
};
// Empreintes de la BASE (m9/tb-integration @6b10f739f6, TagesberichteTeam.jsx d'avant ce lot), prises par ce banc.
const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/signale-aus-empreintes.json"), "utf8"));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ }
  S.stamm = null; S.schreiben = null; S.plan = null; S.vplan = [];
});
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("① AUS : les octets de la base", () => {
  it.each(Object.keys(KARTEN))("%s : Cockpit, Stamm et Vertretung = les empreintes de la base", (k) => {
    karte(KARTEN[k]);
    const h = alle();
    // M8 design3b (planches TB.2, clé design) : sous la clé design, le Stamm gagne SON en-tête « Stammdaten Tagesbericht »
    //  (header.tb-stamm-kopf, verrouillé par design3b-stamm : AN = le rendu d'hier + cet en-tête seul). Ce banc juge les
    //  Signale : l'en-tête est retiré avant l'empreinte, le reste doit rester aux octets de la base.
    // M8 heute (HOTFIX 27.11, clé design) : de même, la carte « Heute » (en tête du Cockpit, clé design seulement) est retirée
    //  avant l'empreinte — elle a son banc (heute-*.test) ; le reste reste aux octets de la base.
    const ohneKopf = (x) => x.replace(/<header class="tb-stamm-kopf"[^>]*>[\s\S]*?<\/header>/, "").replace(/<section class="tb-heute"[^>]*>[\s\S]*?<\/section>/, "");
    const ist = Object.fromEntries(Object.entries(h).map(([f, x]) => [f, sha(ohneKopf(x))]));
    if (process.env.SIGNALE_EMPREINTEN_SCHREIBEN) { fs.appendFileSync(process.env.SIGNALE_EMPREINTEN_SCHREIBEN, JSON.stringify({ [k]: ist }) + "\n"); return; }
    expect(ist).toEqual(BASIS[k]);
    for (const x of Object.values(h)) expect(x).not.toMatch(/tagesbericht\.signale|tagesbericht\.ungedeckt/);
  });
  it.each([
    ["signale « aus »", { [M]: "an", [SG]: "aus" }],
    ["signale « true »", { [M]: "an", [SG]: "true" }],
    ["signale « AN » (majuscules)", { [M]: "an", [SG]: "AN" }],
  ])("%s = signale absente, aux mêmes octets", (_n, k) => {
    karte({ [M]: "an" });
    const vor = alle();
    karte(k);
    expect(alle()).toEqual(vor);
  });
  it("TÉMOIN : allumées, les écrans changent (le banc sait voir)", () => {
    karte({ [M]: "an" });
    const vor = alle();
    karte({ [M]: "an", [SG]: "an" });
    const nach = alle();
    expect(nach["team cockpit"]).not.toBe(vor["team cockpit"]);
    expect(nach["team stamm"]).not.toBe(vor["team stamm"]);
    karte({ [M]: "an", [V]: "an", [DS]: "an", [UG]: "an" });
    expect(rendern("team cockpit")).toContain('data-anker="tagesbericht.ungedeckt.kachel"');
  });
});

describe("② AN Signale : le Stamm et la tuile", () => {
  beforeEach(() => karte({ [M]: "an", [SG]: "an" }));
  it("Stamm › « Signale » : 38 lignes pré-remplies (T2 §4.3 puis C2), aucune écriture au rendu, aucune liste native", () => {
    S.schreiben = vi.fn(async () => null);
    const h = rendern("team stamm");
    expect(h).toContain('data-anker="tagesbericht.signale"');
    expect((h.match(/data-signal="/g) || [])).toHaveLength(38);
    expect(h).toMatch(/data-signal="schicht_problem" data-stand="vorschlag"/);
    expect(h).toMatch(/data-signal="tausch_offen" data-stand="vorschlag"/);
    expect(h).toContain("Alle Vorschläge übernehmen");
    expect(h).toContain("Regel ohne Funktion");   // la démo n'a ni ln ni tank : la proposition le dit
    expect(S.schreiben).not.toHaveBeenCalled();
    const teil = h.slice(h.indexOf('data-anker="tagesbericht.signale"'));
    expect(teil).not.toMatch(/<select\b/);
    expect(h.indexOf('data-anker="tagesbericht.signale"')).toBeLessThan(h.indexOf("Datenschutzhinweis") < 0 ? Infinity : h.lastIndexOf("Datenschutzhinweis"));
  });
  it("une ligne déjà posée par la GF se lit « gesetzt » (même éteinte)", () => {
    const st = demoSpeicherErstellen({ heute: HEUTE }).stammLesen();
    S.stamm = { ...st, signale: [{ typ: "schicht_problem", funktion_id: "disposition", thema_id: null, aktiv: false }] };
    const h = rendern("team stamm");
    expect(h).toMatch(/data-signal="schicht_problem" data-stand="gesetzt"/);
    expect(h).toMatch(/gesetzt<!-- --> \(aus\)|gesetzt \(aus\)/);
  });
  // R2 du k97p (T2 §3 fait foi) : la tuile compte les FAITS OUVERTS de la file de la GF, pas les règles posées.
  const tuile = (h) => h.slice(h.indexOf('data-anker="tagesbericht.signale.kachel"'), h.indexOf("</section>", h.indexOf('data-anker="tagesbericht.signale.kachel"')));
  const wert = (teil, f) => { const m = new RegExp(`data-funktion="${f}" data-gemessen="ja"><span class="tb-kachel-wert">(\\d+)</span>`).exec(teil); return m ? +m[1] : null; };
  const mitWelt = () => { D.bandAn = false; D.speicher = demoSpeicherErstellen({ heute: HEUTE });
    return renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="cockpit" vorratWelt={demoVorratWelt(HEUTE)} drole={DEMO_VORRAT_PROFIL} />); };
  it("Cockpit › « Wochenvorrat je Funktion » : les FAITS ouverts de la file de la GF par fonction (= faelleJeFunktion), aucun nom", () => {
    const st = demoSpeicherErstellen({ heute: HEUTE }).stammLesen();
    S.stamm = { ...echt(st), signale: [] };   // AUCUNE règle posée par la GF : les faits se comptent quand même (table validée)
    const teil = tuile(mitWelt());
    const soll = faelleJeFunktion({ stamm: S.stamm, file: entscheidungenFuer(DEMO_VORRAT_PROFIL, demoVorratWelt(HEUTE)), heute: HEUTE });
    expect(soll.gesamt).toBeGreaterThan(0);
    for (const f of soll.funktionen) expect(wert(teil, f.funktion_id), f.funktion_id).toBe(f.anzahl);
    expect(wert(teil, "einsatzleitung")).toBeGreaterThan(0);   // Schicht-Probleme, Bestätigungen offen
    expect(teil).toContain("Wochenvorrat je Funktion");
    expect(teil).not.toMatch(NAMEN);
    expect(teil).not.toMatch(/profil|[0-9a-f]{8}-[0-9a-f]{4}-/);
  });
  it("une règle ÉTEINTE par la GF retire ses faits ; une règle posée sans fait ne compte rien", () => {
    const st = demoSpeicherErstellen({ heute: HEUTE }).stammLesen();
    S.stamm = { ...echt(st), signale: [] };
    const vor = wert(tuile(mitWelt()), "einsatzleitung");
    S.stamm = { ...echt(st), signale: [{ typ: "schicht_problem", funktion_id: "einsatzleitung", thema_id: null, aktiv: false },
      { typ: "tausch_offen", funktion_id: "verwaltung", thema_id: null, aktiv: true }] };
    const teil = tuile(mitWelt());
    expect(wert(teil, "einsatzleitung")).toBeLessThan(vor);
    const ohne = faelleJeFunktion({ stamm: S.stamm, file: entscheidungenFuer(DEMO_VORRAT_PROFIL, demoVorratWelt(HEUTE)), heute: HEUTE });
    expect(wert(teil, "verwaltung")).toBe(ohne.funktionen.find((f) => f.funktion_id === "verwaltung").anzahl);
  });
  it("sans la file de la coque (patch SIGNALE-APP-PATCH pas posé, hors démo) : « nicht gemessen », jamais un zéro", () => {
    const h = rendern("team cockpit");
    const teil = tuile(h);
    expect(teil).toContain('data-gemessen="nein"');
    expect(teil).toContain("nicht gemessen");
    expect(teil).not.toMatch(/data-gemessen="ja"/);
  });
});

describe("③ gestes (miniHooks) : rien sans clic, une op par clic", async () => {
  vi.resetModules();
  const { miniReact, rendern: mini, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  // la liste de la maison écoute le document (hors DOM ici) : un double sans effet, mêmes props
  vi.doMock("../../gemeinsam/JosanWahl.jsx", () => ({ default: function JosanWahl({ children, value, onChange, ...r }) { return <span data-wahl={r["aria-label"]} data-wert={value} onChange={onChange}>{children}</span>; } }));
  const R = await import("react");
  const { SignaleReferenz } = await import("../components/Signale.jsx");
  const { UngedecktAnsicht } = await import("../components/UngedecktKachel.jsx");
  const schalter = await import("../../../lib/schalterKarte.js");
  const demo = await import("../demo.js");
  const knopf = (b, typ) => finden(finden(b, "data-signal", typ)[0], "data-geste", "signal-senden")[0];
  beforeEach(() => {
    zuruecksetzen();
    schalter.schalterLeserSetzen(() => ({ [M]: "an", [SG]: "an", "tagesbericht:vorrat": "an" }));
    S.stamm = echt(demo.demoSpeicherErstellen({ heute: HEUTE }).stammLesen());
  });
  afterEach(() => schalter.schalterLeserSetzen(null));

  it("« Übernehmen » d'une ligne : UNE op « signal » (la proposition) ; avant le clic, rien", async () => {
    S.schreiben = vi.fn(async () => ({}));
    const e = <SignaleReferenz heute={HEUTE} />;
    let b = await mini(e, R);
    expect(S.schreiben).not.toHaveBeenCalled();
    await knopf(b, "schicht_problem").props.onClick();
    expect(S.schreiben).toHaveBeenCalledTimes(1);
    expect(S.schreiben).toHaveBeenCalledWith([{ art: "signal", typ: "schicht_problem", funktion_id: "einsatzleitung", thema_id: null, aktiv: true }]);
    b = await mini(e, R);
    expect(text(b)).toContain("Gespeichert.");
  });
  it("une ligne sans fonction (proposition « ln » absente de la démo) : le bouton est grisé, rien ne part", async () => {
    S.schreiben = vi.fn(async () => ({}));
    const b = await mini(<SignaleReferenz heute={HEUTE} />, R);
    expect(knopf(b, "ln_fehlt").props.disabled).toBe(true);
    expect(S.schreiben).not.toHaveBeenCalled();
  });
  it("« Alle Vorschläge übernehmen » : un seul envoi, les seules propositions dont la fonction existe", async () => {
    S.schreiben = vi.fn(async () => ({}));
    const e = <SignaleReferenz heute={HEUTE} />;
    const b = await mini(e, R);
    const alleKnopf = finden(b, "data-geste", "signale-alle")[0];
    expect(text(alleKnopf)).toMatch(/^Alle Vorschläge übernehmen \(\d+\)$/);
    await alleKnopf.props.onClick();
    expect(S.schreiben).toHaveBeenCalledTimes(1);
    const ops = S.schreiben.mock.calls[0][0];
    expect(ops.length).toBeGreaterThan(0);
    expect(new Set(ops.map((o) => o.funktion_id))).toEqual(new Set(["einsatzleitung", "verwaltung"]));
    expect(ops.every((o) => o.art === "signal" && Object.keys(o).sort().join() === "aktiv,art,funktion_id,thema_id,typ")).toBe(true);
  });
  it("un refus du serveur s'affiche tel quel (clé vorrat AUS : « Signale kommen erst mit Stufe C »)", async () => {
    S.schreiben = vi.fn(async () => ({ fehler: "Änderung Nr. 1 ungültig — Signale kommen erst mit Stufe C", code: "22023" }));
    const e = <SignaleReferenz heute={HEUTE} />;
    let b = await mini(e, R);
    await knopf(b, "schicht_problem").props.onClick();
    b = await mini(e, R);
    expect(text(b)).toContain("Signale kommen erst mit Stufe C");
  });
  it("Ungedeckt : le lien appelle onVertretung", async () => {
    const onVertretung = vi.fn();
    const b = await mini(<UngedecktAnsicht lage={{ heute: 0, woche: 0, funktionen: [] }} onVertretung={onVertretung} />, R);
    finden(b, "data-ziel", "vertretung")[0].props.onClick();
    expect(onVertretung).toHaveBeenCalledTimes(1);
  });
});

describe("④ AN Ungedeckt : la tuile au Cockpit (modul, vertretung, design ET tagesbericht:ungedeckt)", () => {
  const PLAN = {
    von: "2026-11-23", bis: "2026-12-04",
    funktionen: [{ id: "disposition", name: "Disposition", geteilt: false }, { id: "abrechnung", name: "Abrechnung", geteilt: false }, { id: "verwaltung", name: "Verwaltung" }],
    tage: [
      { funktion_id: "disposition", datum: "2026-11-25", werktag: true, art: "ungedeckt", traeger: null, konflikt: false },
      { funktion_id: "disposition", datum: "2026-11-27", werktag: true, art: "ungedeckt", traeger: null, konflikt: false },
      { funktion_id: "abrechnung", datum: "2026-11-25", werktag: true, art: "vertretung", traeger: "00000000-0000-4000-8000-000000000001", rang: 1 },
      { funktion_id: "abrechnung", datum: "2026-11-26", werktag: true, art: "ungedeckt", traeger: null, konflikt: false },
      { funktion_id: "verwaltung", datum: "2026-11-25", werktag: true, art: "ungedeckt", traeger: null, konflikt: true },
      { funktion_id: "verwaltung", datum: "2026-11-30", werktag: true, art: "ungedeckt", traeger: null, konflikt: false },
    ],
    fenster: [], raenge: [],
  };
  it("aujourd'hui 1, la semaine 2, par fonction ; konflikt et semaine suivante exclus ; aucune personne ; lien Vertretung", () => {
    karte({ [M]: "an", [V]: "an", [DS]: "an", [UG]: "an" });
    S.plan = PLAN;
    const h = rendern("team cockpit");
    const teil = h.slice(h.indexOf('data-anker="tagesbericht.ungedeckt.kachel"'), h.indexOf("</section>", h.indexOf('data-anker="tagesbericht.ungedeckt.kachel"')));
    expect(teil).toMatch(/data-kachel="heute"><span class="tb-kachel-wert">1<\/span>/);
    expect(teil).toMatch(/data-kachel="woche"><span class="tb-kachel-wert">2<\/span>/);
    expect(teil).toContain('data-funktion="disposition"');
    expect(teil).toContain('data-funktion="abrechnung"');
    expect(teil).not.toContain('data-funktion="verwaltung"');
    expect(teil).toContain('data-ziel="vertretung"');
    expect(teil).not.toMatch(NAMEN);
    expect(teil).not.toMatch(/00000000-0000|profil/);
    expect(S.vplan).toContainEqual(["2026-11-23", "2026-12-04", true]);   // la même lecture que l'onglet Vertretung
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/TagesberichteTeam.jsx"), "utf8");
    expect(quelle).toContain('<UngedecktKachel heute={heute} onVertretung={() => waehlen("vertretung")} />');
  });
  it("R1 : la clé propre « tagesbericht:ungedeckt », sa fiche, la note « client seul » d'ETAT-CIBLE.md, aucune ligne dans le JSON", async () => {
    const { UNGEDECKT_SCHALTER } = await import("../schalter.js");
    expect(UNGEDECKT_SCHALTER).toBe("tagesbericht:ungedeckt");
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/tagesbericht-ungedeckt.md"))).toBe(true);
    expect(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.md"), "utf8")).toContain("`read_from` `tagesbericht:ungedeckt`");
    const ziel = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    expect(ziel.eintraege.filter((e) => e.cle === UNGEDECKT_SCHALTER)).toEqual([]);
  });
  it.each([
    ["vertretung seule", { [M]: "an", [V]: "an" }],
    ["design seul", { [M]: "an", [DS]: "an" }],
    ["les deux sans module", { [V]: "an", [DS]: "an" }],
    ["R1 · vertretung + design, sans la clé propre", { [M]: "an", [V]: "an", [DS]: "an" }],
    ["R1 · vertretung + design, clé propre « aus »", { [M]: "an", [V]: "an", [DS]: "an", [UG]: "aus" }],
    ["R1 · vertretung + design, clé propre « true »", { [M]: "an", [V]: "an", [DS]: "an", [UG]: "true" }],
    ["R1 · clé propre sans design", { [M]: "an", [V]: "an", [UG]: "an" }],
    ["R1 · clé propre sans vertretung", { [M]: "an", [DS]: "an", [UG]: "an" }],
    ["R1 · tout sans module", { [V]: "an", [DS]: "an", [UG]: "an" }],
  ])("%s : aucune tuile, aucune lecture allumée depuis le Cockpit", (_n, k) => {
    karte(k);
    S.plan = PLAN;
    const h = rendern("team cockpit");
    expect(h).not.toContain("tagesbericht.ungedeckt.kachel");
    expect(S.vplan.filter(([, , an]) => an)).toEqual([]);
  });
});
