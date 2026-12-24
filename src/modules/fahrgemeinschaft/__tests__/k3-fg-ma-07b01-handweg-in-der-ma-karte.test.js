// 30.10.2026 · Audit 07-B-01 (hoch) — der Handweg « Fahrten » erreicht den MA.
//   ① Einsteigen / Aussteigen von Hand senden die Glocke an den Betroffenen und
//     an den Fahrer (nicht an den, der den Geste selbst ist ; keine Dispo-Flut).
//   ② Die MA-Karte « Meine Fahrgemeinschaft » zeigt seine Hand-Fahrten, und der
//     Satz « in keiner bestätigten Fahrgemeinschaft » erscheint nur, wenn er
//     WEDER eine Fahrgemeinschaft NOCH eine Fahrt hat.
// Fixtures erfunden (« … Muster »).
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository, FAHRG_KEY, _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";   // FZ-09 (T41) : ce banc joue le Schalter EIN ; le cas AUS est dans fz09-schalter-aus.test.js

const TAG = "2026-11-20";
const FAHRT = () => ({ id: "F-1", datum: TAG, baustelle: "Muster Süd", zielOrt: "Muster Süd", abfahrtOrt: "Hof Muster",
  abfahrtZeit: "05:30", fahrzeugId: "privat", fahrerId: "ma-f", fahrerName: "Fritz Muster", plaetze: 3,
  mitfahrer: [], ts: "2026-10-30T10:00:00Z" });
const glocken = async (id) => (await notificationsRepository.list({ art: "ma", id })).filter((n) => n.an === "ma:" + id);

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  _readFromFuerBank({ "fahrgemeinschaft:handfahrten_ma": "an" });
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  await sSet(FAHRG_KEY, { fahrten: [FAHRT()] });
});

describe("07-B-01 ① · der Handweg läutet die Glocke", () => {
  it("Einsteigen: der Mitfahrer und der Fahrer erfahren es", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL"); await _fgGlockenRuhe();
    const m = await glocken("ma-m"), f = await glocken("ma-f");
    expect(m.length, "Mitfahrer").toBe(1);
    expect(m[0].text).toMatch(/Muster Süd/);
    expect(m[0].text).toMatch(/05:30/);
    expect(f.length, "Fahrer").toBe(1);
  });

  it("Aussteigen: ebenso, und eine Glocke je Geste", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL"); await _fgGlockenRuhe();
    _resetDemo();
    await fahrgemeinschaftRepository.aussteigen("F-1", "ma-m", "EL"); await _fgGlockenRuhe();
    expect((await glocken("ma-m")).length).toBe(1);
    expect((await glocken("ma-f")).length).toBe(1);
  });

  it("ein, aus, WIEDER ein: das zweite « ein » läutet neu (K3-PRÜFER-H, Hinweis 3)", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL");
    await fahrgemeinschaftRepository.aussteigen("F-1", "ma-m", "EL");
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: "ma-m", name: "Mia Muster" }, "EL"); await _fgGlockenRuhe();
    const ein = (await glocken("ma-m")).filter((n) => /du fährst mit$/.test(n.titel));
    expect(ein.length, "zwei « ein »-Glocken, nicht eine wiederverwendete").toBe(2);
  });

  it("ohne maId (nur Name) keine Glocke an niemanden erfunden — der Fahrer erfährt es trotzdem", async () => {
    await fahrgemeinschaftRepository.einsteigen("F-1", { maId: null, name: "Gast Muster" }, "EL"); await _fgGlockenRuhe();
    expect((await glocken("ma-f")).length).toBe(1);
  });
});

describe("07-B-01 ② · die MA-Karte zeigt die Hand-Fahrten", () => {
  it("meineHandFahrten: eigene, kommende, als Fahrer oder Mitfahrer — ohne fremde Namen", async () => {
    const { meineHandFahrten } = await import("../meineFahrten.js");
    const fahrten = [FAHRT(), { ...FAHRT(), id: "F-2", datum: "2026-10-01" },
      { ...FAHRT(), id: "F-3", fahrerId: "ma-x", fahrerName: "X", mitfahrer: [{ maId: "ma-m", name: "Mia Muster" }] },
      { ...FAHRT(), id: "F-4", fahrerId: "ma-x", fahrerName: "X" }];
    const r = meineHandFahrten(fahrten, { maId: "ma-m", name: "Mia Muster" }, "2026-10-30");
    expect(r.map((x) => x.id)).toEqual(["F-3"]);
    expect(r[0]).toEqual({ id: "F-3", datum: TAG, baustelle: "Muster Süd", abfahrtZeit: "05:30", treffpunkt: "Hof Muster", binFahrer: false });
    expect(meineHandFahrten(fahrten, { maId: "ma-f" }, "2026-10-30").map((x) => [x.id, x.binFahrer])).toEqual([["F-1", true]]);
  });

  it("das Panel liest den Handweg und der « keiner »-Satz wartet auf beide Quellen", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const i = app.indexOf("function MaFahrgemeinschaftPanel("), j = app.indexOf("function MaFahrzeugPanel(");
    const panel = app.slice(i, j);
    expect(panel).toMatch(/fahrgemeinschaftRepository\.liste\(\)/);
    expect(panel).toMatch(/meineHandFahrten\(/);
    expect(panel).toMatch(/data-testid="ma-fg-handfahrt"/);
    expect(panel).toMatch(/!meine\.length&&!hand\.length&&<div className="hint">\{tt\("Aktuell bist du in keiner bestätigten Fahrgemeinschaft\."\)\}/);
  });
});

// ============================================================
//  T44.9 · PORTAGE MQ_PROFIL — FZ-09 / 07-B-01 ② DANS L'ÉCRAN VIVANT.
//
//  La clause ② ci-dessus lit MaFahrgemeinschaftPanel (App.jsx). Depuis
//  MQ_PROFIL=true (App.jsx:654), ce panneau n'est plus monté : le Handweg
//  était porté dans une zone morte. Elle n'est ni retirée ni désarmée — elle
//  reste le contrôle d'assemblage — mais la carte que le MA ouvre vraiment,
//  c'est ProfilMaquette.jsx.
//
//  LE DÉFAUT QUE 07-B-01 CORRIGE EST UNE PHRASE QUI MENT : « tu n'es dans
//  aucune Fahrgemeinschaft », dite à quelqu'un que la Dispo vient d'inscrire
//  à la main dans une voiture. Elle doit donc attendre LES DEUX sources.
// ============================================================
describe("T44.9 FZ-09 — le Handweg dans la carte VIVANTE", () => {
  const PM = readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8");
  const code = PM.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const APP2 = readFileSync("src/legacy/App.jsx", "utf8");

  it("vivant : la cible est l'écran monté", () => {
    expect(APP2).toMatch(/const MQ_PROFIL=true;/);
    expect(APP2).toMatch(/tab==="profil"&&MQ_PROFIL&&<ProfilMaquette/);
    expect(code).not.toMatch(/!MQ_PROFIL\s*&&/);
  });

  it("la carte lit le Handweg et le réduit par meineHandFahrten", () => {
    expect(code).toMatch(/meineHandFahrten\(handQ\.data, \{ maId: me\.id, name: nm \}, heute\)/);
    expect(code).toMatch(/data-testid="ma-fg-handfahrt"/);
  });

  it("AUS : la lecture ne part même pas, et la liste est vide", () => {
    expect(code).toMatch(/enabled: handAn/);
    expect(code).toMatch(/const fgHand = \(handAn && !fgQ\.isLoading\) \? meineHandFahrten\(/);
    //  T44.9 (M3 obmq) : DEUX clés, lues par schalterAn — la porte unique est
    //  `handfahrtenProfilAn`, et le banc fz09-profil-zwei-schalter les sépare
    //  dans les deux sens. L'écran ne lit plus la clé V5 tout seul.
    expect(code).toMatch(/const handAn = handfahrtenProfilAn\(handRepo\);/);
  });

  it("AUS : la phrase « keiner » d'aujourd'hui reste EXACTEMENT à sa place", () => {
    //  C'est la moitié qui compte : éteint, l'écran ne bouge pas d'un mot.
    expect(code).toMatch(/\(handAn \? null : <div className="mx-none">\{tt\("Aktuell bist du in keiner bestätigten Fahrgemeinschaft\."\)\}<\/div>\)/);
  });

  it("EIN : la phrase « keiner » attend LES DEUX sources — c'est le défaut de 07-B-01", () => {
    expect(code).toMatch(/handAn && !fgQ\.isLoading && !handQ\.isLoading && !fgMeine\.length && !fgHand\.length && !fgLeseFehler\(\) && <div className="mx-none">/);
  });

  it("lecture seule : aucun bouton sur une Fahrt du Handweg, aucun nom d'autrui", () => {
    const i = code.indexOf('data-testid="ma-fg-handfahrt"');
    const bloc = code.slice(i, code.indexOf("</div>)}", i));
    expect(bloc).not.toMatch(/onClick|<button/);
    //  Pas de nom d'autrui ni d'adresse : le bloc ne lit QUE les champs que
    //  `meineHandFahrten` laisse passer. `binFahrer` est un booléen sur SOI.
    const champs = [...bloc.matchAll(/\bf\.([A-Za-z]+)/g)].map((m) => m[1]);
    expect([...new Set(champs)].sort()).toEqual(["abfahrtZeit", "baustelle", "binFahrer", "datum", "treffpunkt"]);   //  `f.id` sert de clé React, avant l'ancre
    expect(bloc).not.toMatch(/f\.mitfahrer|f\.fahrer\b|adresse/i);
  });

  it("un dépôt indisponible vaut AUS, il ne casse pas la carte", () => {
    //  Les bancs qui montent cet écran DOUBLENT le module du dépôt ; vitest
    //  lève à la lecture d'un export absent du double. L'accès est donc gardé,
    //  et sans dépôt la clé vaut AUS — comme toute lecture ratée.
    //  T44.9 : la garde a déménagé dans la porte unique `handfahrtenRepo`,
    //  qui rend `null` plutôt que de lever — l'écran lui passe l'espace de noms.
    //  La queryKey, elle, est redevenue littérale : écrite derrière un appel,
    //  le relevé echtzeit-karte.mjs ne lisait plus sa racine et la racine
    //  « fahrgemeinschaft » perdait quatre liens d'invalidation.
    expect(code).toMatch(/const handRepo = handfahrtenRepo\(fgRepo\);/);
    expect(code).toMatch(/const handQK = \["fahrgemeinschaft", "handweg"\];/);
  });

  it("la maison tient : aucun style en ligne, les classes sont celles de la feuille", () => {
    expect(code).not.toMatch(/style=\{\{/);
    const i = code.indexOf('data-testid="ma-fg-handfahrt"');
    expect(code.slice(i - 80, i)).toMatch(/className="mx-prof-fg"/);
  });
});
