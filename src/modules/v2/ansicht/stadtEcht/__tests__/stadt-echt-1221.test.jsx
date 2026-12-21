// ============================================================
//  K-PS-STADT (compte 3, 21.12.2026, lot L15 P-V2-STADT) — la couche V2 sous la ville du Planspiel, sur la semaine RÉELLE.
//  Clé planspiel:v2_stadt_echt_1221 : AUS → stadtHost.jsx à l'octet (la ligne d'hier) ; AN → V2StadtEcht, jamais A · B · C.
//  Clé de lecture concept:v2_echte_daten_1217 : AUS → chaque partie « nicht gelesen » ; AN + semaine déposée → données lues.
//  Données INVENTÉES du banc (anschluss/__tests__/_echtWelt.js : Baustellen Nord, Süd, Ost, West ; personnes « MA-0n »).
//  Aucun module de paie chargé (contrôlé en fin de banc).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../../lib/rechteSpeicher.js";
import { VERLAUF_RECHT } from "../../../anschluss/sicht.js";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { V2_ECRAN_STADT, V2_ECRAN_DOSSIER, V2_ECRAN_KRISE } from "../../schalter.js";
import { V2StadtTor } from "../../stadt/stadtHost.jsx";
import { V2_STADT_ECHT_SCHALTER, stadtEchtAn } from "../schalter.js";
import { V2StadtEcht, FRAGEN, warumNichtGelesen } from "../V2StadtEcht.jsx";
import { SCHLUESSEL } from "../../../pilot/plan.js";
import { readFileSync, existsSync } from "node:fs";

const geladen = () => { const m = globalThis.__vitest_worker__?.evaluatedModules?.fileToModulesMap; return m && typeof m.keys === "function" ? [...m.keys()].map(String) : []; };
afterAll(() => { const l = geladen(); expect(l.length).toBeGreaterThan(3); expect(l.filter((f) => /lohn|backendFlag|lib\/woche\.js/i.test(f))).toEqual([]); });

const karte = (k) => schalterLeserSetzen(() => k);
const KEY = V2_STADT_ECHT_SCHALTER;
const LESEN = { [V2_ECHTE_DATEN]: "an" };
/** Le 16:40 : services du banc (bureau, aucune lecture serveur : la lecture rend « rien »). */
const DIENSTE = { rpc: async () => ({ fehler: true, code: "" }), buero: () => true, jetzt: () => "2026-12-16T09:00:00.000Z" };
const ERFUNDEN = /erfunden|Baustellen A · B · C|Krise A · B · C|data-v2-kopie/;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));
  akteurLeserSetzen(() => ({ name: "", rolle: "chefin", drole: "chefin" }));
  setRechteZeilen([...new Set(Object.values(VERLAUF_RECHT).flat())].map((p) => ({ rolle: DROLE_ZU_ROLLE.chefin, permission: p })));
  _appStandLeeren();
});
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); vi.useRealTimers(); });

describe("L15 · la clé", () => {
  it("nom littéral ; une fiche ; clé planspiel: (comme les autres clés planspiel:, pas de ligne au plan des clés concept:)", () => {
    expect(KEY).toBe("planspiel:v2_stadt_echt_1221");
    const f = "docs/schalter/planspiel-v2-stadt-echt-1221.md";
    expect(existsSync(f)).toBe(true); expect(readFileSync(f, "utf8")).toMatch(/\*\*Profil\*\*[\s\S]*\*\*Rückweg\*\*/);
    expect(SCHLUESSEL.filter((s) => s.key === KEY)).toHaveLength(0);
  });
  it.each([[undefined], ["aus"], ["AN"], [""], ["true"]])("valeur %s : AUS", (v) => {
    karte(v === undefined ? {} : { [KEY]: v }); expect(stadtEchtAn()).toBe(false);
  });
  it("« an » : AN", () => { karte({ [KEY]: "an" }); expect(stadtEchtAn()).toBe(true); });
});

describe("L15 · AUS = l'hôte d'hier, à l'octet", () => {
  const ALLE = { [V2_ECRAN_STADT]: "an", [V2_ECRAN_DOSSIER]: "an", [V2_ECRAN_KRISE]: "an" };
  it.each([[{}], [ALLE], [{ ...ALLE, ...LESEN }]])("carte %j : même élément qu'hier (la couche d'hier ou rien)", (k) => {
    karte(k); const aus = V2StadtTor();
    karte({ ...k, [KEY]: "aus" }); const aus2 = V2StadtTor();
    if (k[V2_ECRAN_STADT] !== "an") { expect(aus).toBeNull(); expect(aus2).toBeNull(); return; }
    expect(aus).not.toBeNull(); expect(aus2.type).toBe(aus.type);
    karte({ ...k, [KEY]: "an" }); expect(V2StadtTor().type).not.toBe(aus.type);   // AN : l'autre écran (la couche réelle)
  });
  it("AN : rendue même quand concept:v2_ecran_stadt_1217 est AUS et planspiel:ohne_maquette_1218 AN (le défaut de la carte, remarque 4)", () => {
    karte({ [KEY]: "an", "planspiel:ohne_maquette_1218": "an", ...LESEN }); expect(V2StadtTor()).not.toBeNull();
  });
});

describe("L15 · AN, lecture AUS : « nicht gelesen », jamais une Baustelle inventée", () => {
  it.each([[null], ["dossier"], ["krise"], ["1640"]])("entrée %s", (offen) => {
    karte({ [KEY]: "an" });
    const s = r(h(V2StadtEcht, { dienste: DIENSTE, offen }));
    expect(s).toContain("nicht gelesen");
    expect(s).not.toMatch(ERFUNDEN);
    expect(s).not.toContain('data-gelesen="ja"');
    for (const f of FRAGEN) expect(s).toContain(f.titel);
  });
});

describe("L15 · AN, lecture AN, semaine pas encore déposée : « nicht gelesen »", () => {
  it("verdicts", () => {
    karte({ [KEY]: "an", ...LESEN });
    const s = r(h(V2StadtEcht, { dienste: DIENSTE }));
    expect(s).toContain(warumNichtGelesen({ echt: true, stand: null }));
    expect(s).not.toMatch(ERFUNDEN);
  });
});

describe("L15 · AN, lecture AN, semaine déposée (inventée du banc) : chaque partie présente", () => {
  beforeEach(() => { karte({ [KEY]: "an", ...LESEN }); appStandMelden(echtStand(), { an: () => true }); });
  it("§7.5 : les verdicts réels, comptés, avec leurs Baustellen ; aucune copie", () => {
    const s = r(h(V2StadtEcht, { dienste: DIENSTE }));
    expect(s).toContain('data-teil="7.5"'); expect(s).toContain('data-gelesen="ja"');
    expect(s).toContain("Einsätze dieser Woche");
    expect(s).toMatch(/data-verdikt-id="[^"]+"/);
    expect(s).toMatch(/Nord · |Süd · |Ost · |West · /);
    expect(s).toContain("Tippe ein Verdikt an: Grund und Quellen.");
    expect(s).not.toMatch(ERFUNDEN);
  });
  it("§7.7, §17.2 : « Zwei Baustellen, ein Mitarbeiter » sur la semaine lue", () => {
    const s = r(h(V2StadtEcht, { dienste: DIENSTE, offen: "dossier" }));
    expect(s).toContain('data-anker="v2.stadt.echt.dossier"'); expect(s).toContain('data-anker="v2.dossier.172"');
    expect(s).not.toMatch(ERFUNDEN);
  });
  it("§9.1–9.3, §7.9 : la crise sur la semaine lue + le Machbarkeitsnachweis (sur réel : « nicht gelesen »)", () => {
    const s = r(h(V2StadtEcht, { dienste: DIENSTE, offen: "krise" }));
    expect(s).toContain('data-teil="9.1 9.2 9.3"'); expect(s).toContain('data-anker="v2.krise"');
    expect(s).toContain('data-teil="7.9"');
    expect(s).not.toMatch(ERFUNDEN);
  });
  it("§9.4, §9.6 : l'écran de 16:40 sur un dossier réel (lecture en cours/rien lu : jamais un dossier inventé)", () => {
    const s = r(h(V2StadtEcht, { dienste: DIENSTE, offen: "1640" }));
    expect(s).toContain('data-teil="9.4 9.6"'); expect(s).toContain('data-anker="v2.krise.echt.1640"');
    expect(s).not.toMatch(ERFUNDEN);
  });
});

describe("L15 · droits non lus / refusés : rien de la semaine n'est montré", () => {
  it("sans droit « plan » : le texte du refus, aucun verdict", () => {
    karte({ [KEY]: "an", ...LESEN }); appStandMelden(echtStand(), { an: () => true }); setRechteZeilen(null);
    const s = r(h(V2StadtEcht, { dienste: DIENSTE }));
    expect(s).toContain("data-v2-verweigert"); expect(s).not.toMatch(/data-verdikt-id=/); expect(s).not.toContain('data-gelesen="ja"');
  });
});

describe("L15 · point 4 : DatumDe réécrit les dates ISO en TT.MM.JJJJ (règle pure, même texte qu'anzeigeDatum)", () => {
  it("datenUmschreiben sans document : 0, rien touché", async () => {
    const { datenUmschreiben } = await import("../DatumDe.jsx");
    expect(datenUmschreiben(null)).toBe(0);
  });
  it("la couche réelle enveloppe chaque partie reprise", () => {
    karte({ [KEY]: "an", ...LESEN }); appStandMelden(echtStand(), { an: () => true });
    for (const offen of ["dossier", "krise", "1640"]) expect(r(h(V2StadtEcht, { dienste: DIENSTE, offen }))).toContain("data-v2-datum-de");
  });
});
