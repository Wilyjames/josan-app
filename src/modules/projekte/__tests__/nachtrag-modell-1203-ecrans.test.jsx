// ============================================================
//  M11 · NACHTRAG-MODELL-1203 — les ÉCRANS (rendu). Clé AUS = l'écran d'hier à l'octet ; clé AN + projet sans drapeau =
//  l'écran d'hier (+ la case de la Leitung) ; clé AN + drapeau = la navigation seg2 du modèle, chaque vue se rend ;
//  ProjekteBereich : Kandidaten / forecast / registre T51 absents pour un projet du modèle, présents sinon.
//  Les gestes (nachtragStatus, NT-Antrag) : nachtrag-modell-1203-gesten.test.jsx. DONNÉES INVENTÉES (jeu T51 fictif).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider, QueryClientContext } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { PROJEKTE_QK } from "../repository.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import NachtragModellPanel from "../components/NachtragModellPanel.jsx";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import { NACHTRAG_MODELL_SCHALTER } from "../nachtragModell.js";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";
import { flach, alle } from "./rev-projekte-1111-flach.js";

const PROD = readFileSync(new URL("./fixtures/t51-w2-aus-prod.html", import.meta.url), "utf8").trimEnd();
const nachtraegeProd = () => register().map((n) => ({ ...n, positionen: n.positionen.map(({ mengeGenehmigt, ...p }) => p) }));   // eslint-disable-line no-unused-vars
const daten = (nt = register()) => ({ reg: [], zuordnung: {}, nachtraege: nt });
const modellProjekt = () => ({ ...vierLose(), nachtragModell: true });
const rendre = (projekt, props = {}, d = daten(nachtraegeProd())) => {
  queryClient.setQueryData(["projekte", "lv-rechnungen"], d);
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf darfNachtrag {...props} /></QueryClientProvider>);
};
const ohneSchalter = (html) => html.replace(/<div class="no-print pj-abstand" data-testid="nm-schalter">.*?<\/label>(<div class="hint" data-testid="nm-schalter-leitung">[^<]*<\/div>)?<\/div>/, "");

beforeEach(() => { queryClient.clear(); _readFromFuerBank({}); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-31T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

describe("① clé AUS : l'écran d'hier, à l'octet", () => {
  it("projet AVEC le drapeau nachtragModell : rendu = la prod (aucun élément du modèle)", () => {
    const html = rendre(modellProjekt());
    expect(html).toBe(PROD);
    expect(html).not.toContain("nm-");
  });
  it("projet sans drapeau : rendu = la prod", () => { expect(rendre(vierLose())).toBe(PROD); });
});

describe("② clé AN, projet SANS drapeau : l'écran d'hier (+ la case de la Leitung)", () => {
  beforeEach(() => _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an" }));
  it("pas de seg2 du modèle ; sans la case, octet pour octet la prod", () => {
    const html = rendre(vierLose());
    expect(html).not.toContain('data-testid="nm-ansichten"');
    expect(html).toContain('data-testid="nm-schalter"');
    expect(ohneSchalter(html)).toBe(PROD);
  });
  it("la case : grisée + la phrase sans Leitung ; active avec", () => {
    const ohne = rendre(vierLose());
    expect(ohne).toMatch(/data-testid="nm-schalter-box"[^>]*disabled/);
    expect(ohne).toContain("Nur die Leitung schaltet das Nachtrag-Modell ein.");
    const mit = rendre(vierLose(), { darfLeitung: true });
    expect(mit).not.toMatch(/data-testid="nm-schalter-box"[^>]*disabled/);
    expect(mit).not.toContain("Nur die Leitung");
  });
  it("sans droit (ni projekte ni Leitung) : rien", () => {
    queryClient.setQueryData(["projekte", "lv-rechnungen"], daten(nachtraegeProd()));
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={vierLose()} /></QueryClientProvider>);
    expect(html).not.toContain("nm-schalter");
  });
});

describe("③ clé AN + drapeau : les vues du modèle", () => {
  beforeEach(() => _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an" }));
  const ORDNUNG = ["cockpit", "alarm", "nachtraege", "antrag", "los:los_010", "los:los_011", "los:los_012", "los:los_013", "lv", "parameter"];
  const vue = (ansicht, props = {}) => rendre(modellProjekt(), { ansichtStart: ansicht, darfEntscheiden: true, drole: "chefin", ...props }, daten());
  it("seg2 standard, les vues dans l'ordre, libellés « Los <code> » ; aucun bloc de l'écran d'hier", () => {
    const html = vue(undefined);
    expect(html).toContain('class="seg2 wide no-print"');
    const ids = [...html.matchAll(/data-testid="nm-ansicht-([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(ORDNUNG);
    const woerter = [...html.matchAll(/data-testid="nm-ansicht-[^"]+">([^<]+)</g)].map((m) => m[1]);
    expect(woerter).toEqual(["Cockpit", "Alarm-Zentrale", "Nachträge", "NT-Antrag", "Los 010", "Los 011", "Los 012", "Los 013", "LV", "Parameter"]);
    expect(html).not.toContain('data-testid="lv-positionen"');
    expect(html).not.toContain('data-testid="trk-reiter"');
    expect(html).not.toContain("kf-kachel");
  });
  it("chaque vue se rend sans jeter", () => {
    const erwartet = { cockpit: "tracker-cockpit", alarm: "tracker-alarm-tabelle", nachtraege: "nm-register", antrag: "nt-antrag", "los:los_010": "tracker-los-010",
      "los:los_013": "tracker-los-013", lv: "tracker-lv", parameter: "tracker-parameter" };
    for (const [a, id] of Object.entries(erwartet)) {
      let html = ""; expect(() => { html = vue(a); }).not.toThrow();
      expect(html, a).toContain(`data-testid="${id}"`);
      expect(html, a).not.toContain('data-testid="nm-rechenfehler"');
    }
  });
  it("Cockpit : compteurs Entwürfe / überfällig et l'information Budget DB en ligne simple", () => {
    const p = modellProjekt(); p.lose[0].budgetNetto = 140000;
    const html = rendre(p, { ansichtStart: "cockpit" }, daten());
    expect(html).toContain('data-testid="nm-cockpit-register"');
    expect(html).toMatch(/Entwürfe 1 · beantragt offen 2/);
    expect(html).toContain('data-testid="nm-cockpit-ueberfaellig"');
    expect(html).toContain('data-testid="nm-cockpit-budget-db"');
    expect(html).toContain("Los 010 140.000,00 €");
  });
  it("Alarm-Zentrale : les blocs du modèle (kopf, Handlung, Handlungsbedarf)", () => {
    const html = vue("alarm");
    expect(html).toContain("Los 010 · Abschnitt A (erfunden) · Budget-Rest");
    expect(html).toContain('data-testid="tracker-handlungsbedarf"');
    expect((html.match(/data-testid="tracker-alarm-los-/g) || []).length).toBe(4);
  });
  it("Nachträge : registre (NT-<Los>-NNN, prix fixé ou non), synthèse par Los, gestes selon le droit", () => {
    const html = vue("nachtraege");
    expect(html).toContain("NT-010-001");
    expect(html).toContain("NT-011-003");
    expect(html).toContain('data-testid="nm-uebersicht-los_011"');
    expect(html).toContain("LV-Preis (vorläufig)");
    expect(html).toContain('data-nach="Genehmigt"');
    expect(html).toContain('data-nach="Abgelehnt"');
    expect(html).toContain('data-nach="Beantragt"');
    const ohneGf = vue("nachtraege", { darfEntscheiden: false, drole: "projektmanager" });
    expect(ohneGf).not.toContain('data-nach="Genehmigt"');
    expect(ohneGf).toContain('data-nach="Beantragt"');
    const ohneRecht = vue("nachtraege", { darfNachtrag: false, darfEntscheiden: false });
    expect(ohneRecht).not.toContain('data-testid="nm-geste"');
  });
  it("NT-Antrag : n° NT-010-003 annoncé (D10)", () => { expect(vue("antrag")).toContain("Nachtrag-Nr. NT-010-003"); });
  it("LV / Parameter : sans les colonnes NT manuelles (D2) ; la case de la Leitung dans Parameter", () => {
    const lv = vue("lv");
    expect(lv).toContain('data-testid="tlv-modell-hinweis"');
    expect(lv).not.toContain("Menge NT genehmigt (manuell)");
    const par = vue("parameter", { darfLeitung: true });
    expect(par).toContain('data-testid="nm-schalter"');
    expect(par).not.toContain("NT genehmigt netto (manuell)");
  });
  it("un calcul qui jette : message, l'écran ne tombe pas", () => {
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><NachtragModellPanel projekt={{ ...modellProjekt(), lose: [null, { get id() { throw new Error("kaputt (erfunden)"); } }] }} /></QueryClientProvider>);
    expect(html).toContain('data-testid="nm-rechenfehler"');
  });
});

describe("④ ProjekteBereich : les anciens calculs absents pour un projet du modèle seulement", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  afterEach(() => setDemo(false));
  const schirm = (projekt) => {
    queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ ...projekt, budget: { gesamt: 20000 }, baustellen: [], anrs: [] }], nachtraege: register(), kataloge: {} });
    const baum = flach(ProjekteBereich, { data: { weeks: [] }, drole: "chefin", toast: () => {} }, { zustand: { 1: projekt.id }, kontexte: new Map([[QueryClientContext, queryClient]]) });
    const anker = (a) => alle(baum, (n) => n.props && n.props["data-anker"] === a).length;
    const chips = JSON.stringify(alle(baum, (n) => n.props && /kf-chip/.test(String(n.props.className || ""))).map((n) => n.props.children));
    const lv = alle(baum, (n) => n.type && n.type.name === "LvLosePanel");
    // TrackerRegister reste monté (ligne de ProjekteBereich gelée par t51-w3-register) : c'est LUI qui se tait pour un projet du modèle
    const reg = alle(baum, (n) => n.type && n.type.name === "TrackerRegister").map((n) => flach(n.type, n.props)).filter(Boolean).length;
    return { kandidaten: anker("projekte.nachtrag-kandidaten"), nachtraege: anker("projekte.nachtraege"), chips, lv, register: reg };
  };
  it("clé AN + drapeau : ni Kandidaten, ni forecast, ni registre T51 ; la liste des Nachträge reste ; LvLosePanel reçoit les droits", () => {
    _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:nachtrag_tracker": "an" });
    const s = schirm(modellProjekt());
    expect(s.kandidaten).toBe(0);
    expect(s.chips).not.toMatch(/Restbudget|Marge nicht messbar/);
    expect(s.register).toBe(0);
    expect(s.nachtraege).toBe(1);
    expect(s.lv[0].props).toMatchObject({ darfEntscheiden: true, drole: "chefin", darfLeitung: true });
  });
  it("clé AN, projet sans drapeau : tout est là", () => {
    _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:nachtrag_tracker": "an" });
    const s = schirm(vierLose());
    expect(s.kandidaten).toBe(1);
    expect(s.chips).toMatch(/Restbudget|Marge nicht messbar/);
    expect(s.register).toBe(1);
  });
  it("clé AUS, projet AVEC drapeau : tout est là", () => {
    const s = schirm(modellProjekt());
    expect(s.kandidaten).toBe(1);
    expect(s.chips).toMatch(/Restbudget|Marge nicht messbar/);
  });
});
