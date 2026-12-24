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
import { NACHTRAG_MODELL_SCHALTER, modellStand } from "../nachtragModell.js";
import { euro } from "../../../lib/format.js";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";
import { flach, alle } from "./rev-projekte-1111-flach.js";

const PROD = readFileSync(new URL("./fixtures/t51-w2-aus-prod.html", import.meta.url), "utf8").trimEnd();   // 04.12 (tour 3) · int15 #10, accord M3 13:42Z : dans ce rendu figé, seul l’en-tête « LV & Lose » change (tuile d’icône + capitales) — exprès, aucune borne relevée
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
    // 04.12 · PROJEKT-FORMAT-1204 (cahier M3) : les onglets de la maison (soulignés) remplacent la bande seg2 — mêmes vues, même ordre
    expect(html).toContain('class="nm-reiter no-print" role="tablist"');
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
  it("revue M3 (2) : UN seul calcul — Parameter « NT aus Register » = le NT genehmigt du Cockpit ; LV netto + NT = Budget du Cockpit", () => {
    const st = modellStand(modellProjekt(), daten(), { heute: "2026-12-31" });
    const par = vue("parameter");
    const zellen = [...par.matchAll(/data-testid="tp-nt-register">([^<]*)</g)].map((m) => m[1]);
    expect(zellen).toEqual(st.lose.map((t) => euro(t.kpi.genehmigtCt / 100)));
    expect(st.lose.some((t) => t.kpi.genehmigtCt > 0)).toBe(true);
    const cockpit = vue("cockpit");
    for (const t of st.lose) { expect(t.kpi.lvNettoCt + t.kpi.genehmigtCt).toBe(t.kpi.budgetCt); expect(cockpit).toContain(euro(t.kpi.budget)); }
  });
  it("revue M3 (1) : le menu « … » porte les gestes d'aujourd'hui, une fois par Nachtrag ; absent sans modellExtras", () => {
    const html = vue("nachtraege", { modellExtras: (n) => <button type="button" data-extra={n.id}>x</button> });
    const ids = [...html.matchAll(/data-extra="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBe([...html.matchAll(/data-testid="nm-mehr"/g)].length);
    expect(ids.length).toBeGreaterThan(0); expect(new Set(ids).size).toBe(ids.length);
    expect(vue("nachtraege")).not.toContain('data-testid="nm-mehr"');
  });
  it("revue M3 (9) : NT-Antrag — un NT en cours pour le Los → avertissement, le formulaire reste (pas de blocage)", () => {
    const html = vue("antrag");
    expect(html).toContain('data-testid="nm-antrag-laeuft"'); expect(html).toContain("NT-010-001"); expect(html).toContain('data-testid="nt-antrag-register"');
    const ohne = rendre(modellProjekt(), { ansichtStart: "antrag" }, daten([]));
    expect(ohne).not.toContain("nm-antrag-laeuft");
  });
  it("revue M3 (M2) : onglet Los — saisie LN, Rechnungs-Nr. des LN sans facture, Rechnungsschlüssel (composants de LosBlock)", () => {
    const html = vue("los:los_010");
    expect(html).toContain('data-testid="nm-ln-erfassung"'); expect(html).toContain('data-testid="lv-ln-erfassen"');
    expect(html).toContain("Rechnungen erkennen an"); expect(html).toContain('aria-label="Rechnungs-Nr. 010-4"');
  });
  it("revue M3 (7) : un NT sans position est visible « ⚠ ohne Position » et compté à part", () => {
    const nt = [...register(), { id: "NT-07", projektId: "p-t51", nr: "NT-07", ref: "lv:los_012", status: "erfasst", betreff: "Pauschale (erfunden)", betrag: 100, positionen: [] }];
    const html = rendre(modellProjekt(), { ansichtStart: "nachtraege" }, daten(nt));
    expect(html).toContain('data-testid="nm-ohne-position"'); expect(html).toContain("Pauschale (erfunden)");
    expect(rendre(modellProjekt(), { ansichtStart: "cockpit" }, daten(nt))).toContain('data-testid="nm-cockpit-ohne-position"');
  });
  it("revue M3 (M1/5) : Cockpit — payé = factures nettes, écart LN × prix − facture en information", () => {
    expect(vue("cockpit")).toContain('data-testid="nm-cockpit-ln-abweichung"');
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
    const chips = JSON.stringify(alle(baum, (n) => n.props && /kf-chip|pa2-hinweis/.test(String(n.props.className || ""))).map((n) => n.props.children));   // M12 04.12 : « Marge nicht messbar » est une aide (pa2-hinweis), plus une puce
    const lv = alle(baum, (n) => n.type && n.type.name === "LvLosePanel");
    // TrackerRegister reste monté (ligne de ProjekteBereich gelée par t51-w3-register) : c'est LUI qui se tait pour un projet du modèle
    const reg = alle(baum, (n) => n.type && n.type.name === "TrackerRegister").map((n) => flach(n.type, n.props)).filter(Boolean).length;
    return { kandidaten: anker("projekte.nachtrag-kandidaten"), nachtraege: anker("projekte.nachtraege"), karten: anker("chefin-nachtrag"), chips, lv, register: reg };
  };
  it("clé AN + drapeau : ni Kandidaten, ni forecast, ni registre T51, ni cartes ; la section Nachträge reste ; LvLosePanel reçoit les droits", () => {
    _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:nachtrag_tracker": "an" });
    const s = schirm(modellProjekt());
    expect(s.kandidaten).toBe(0);
    expect(s.chips).not.toMatch(/Restbudget|projekte\.marge\.nicht-messbar/);
    expect(s.register).toBe(0);
    expect(s.nachtraege).toBe(1);
    expect(s.lv[0].props).toMatchObject({ darfEntscheiden: true, drole: "chefin", darfLeitung: true });
    // revue M3 (1) : plus de cartes ; leurs gestes hors modèle passent dans le menu « … » (mêmes portes, mêmes ancres)
    expect(s.karten).toBe(0);
    const extra = s.lv[0].props.modellExtras(register()[0]);
    const anker = JSON.stringify(extra, (k, v) => (k === "_owner" || typeof v === "function" ? undefined : v));
    expect(anker).toContain("projekte.nachtrag-pdf");
  });
  it("clé AN, projet sans drapeau : tout est là", () => {
    _readFromFuerBank({ [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:nachtrag_tracker": "an" });
    const s = schirm(vierLose());
    expect(s.kandidaten).toBe(1);
    expect(s.chips).toMatch(/Restbudget|"kostenCt":/);   // P1 24.12 : la ligne de marge sans Auftragssumme = MargeAusRechnungen (kostenCt)
    expect(s.register).toBe(1);
    expect(s.karten).toBeGreaterThan(0); expect(s.lv[0].props.modellExtras).toBeUndefined();
  });
  it("clé AUS, projet AVEC drapeau : tout est là", () => {
    const s = schirm(modellProjekt());
    expect(s.kandidaten).toBe(1);
    expect(s.chips).toMatch(/Restbudget|"kostenCt":/);
  });
});
