// T51 · W2b — les écrans sous AN : onglets, Cockpit, vue Los, courbe (jeu fictif, docs/T51-BANCS.md §1–§4, §9). Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const flag = vi.hoisted(() => ({ an: true }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "projekte:nachtrag_tracker" && flag.an }));
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import TrackerLos from "../components/TrackerLos.jsx";
import TrackerKurve from "../components/TrackerKurve.jsx";
import { trackerStand } from "../trackerDaten.js";
import { vierLose, register } from "./fixtures/t51-vier-lose.js";

const daten = () => ({ reg: [], zuordnung: {}, nachtraege: register() });
const rendre = (reiter, darf = true) => { queryClient.setQueryData(["projekte", "lv-rechnungen"], daten()); return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={vierLose()} darf={darf} darfNachtrag reiterStart={reiter} /></QueryClientProvider>); };
const zaehle = (html, s) => html.split(s).length - 1;
// E2 : une date de paiement future ne compte pas ; le jeu fictif paie jusqu'au 30.11.2026 → on fige « aujourd'hui » au 31.12.2026 (Berlin).
beforeEach(() => { flag.an = true; queryClient.clear(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-31T12:00:00Z")); });
afterEach(() => vi.useRealTimers());

describe("① onglets", () => {
  it("Cockpit par défaut ; un onglet par Los, puis LV & Lose, Parameter, LV", () => {
    const html = rendre(undefined);
    for (const id of ["cockpit", "los:los_010", "los:los_011", "los:los_012", "los:los_013", "lose", "parameter", "lv"]) expect(html).toContain(`data-testid="trk-reiter-${id}"`);
    expect(html).toMatch(/data-testid="trk-reiter-cockpit"[^>]*aria-selected="true"|aria-selected="true"[^>]*data-testid="trk-reiter-cockpit"/);
    expect(html).toContain('data-testid="tracker-cockpit"');
    expect(html).not.toContain('data-testid="lv-los-010"');
    expect(html).not.toContain('data-testid="tracker-parameter"');
  });
  it("l'onglet « LV & Lose » rend les blocs d'aujourd'hui ; Parameter et LV dans leurs onglets", () => {
    expect(rendre("lose")).toContain('data-testid="lv-positionen"');
    expect(rendre("parameter")).toContain('data-testid="tracker-parameter"');
    expect(rendre("lv")).toContain('data-testid="tracker-lv"');
  });
});

describe("② Cockpit (B-COCK-1…7, B-KACH)", () => {
  it("les totaux pondérés et leurs sous-lignes", () => {
    const html = rendre("cockpit");
    expect(html).toContain("562.000,00 €");
    expect(html).toContain("290.170,59 €");
    expect(html).toContain("5 bezahlte LN");
    expect(html).toContain("271.829,41 €");
    expect(html).toContain("nach offenen RE: 249.629 €");
    expect(html).toContain("48,4 %");
    expect(html).toContain("22.200,00 €");
    expect(html).toContain("3 Rechnung(en) gestellt, nicht bezahlt");
    expect(html).toContain("in 2 Los(en) · NT-Vorschlag 41.000 €");
    expect(html).toContain("Bezahlt von &lt;Firma&gt;");
  });
  it("une tuile par Los : « 2 Alarme », « Achtung », « OK », « 2 Alarme » ; texte C8", () => {
    const html = rendre("cockpit");
    const t = [...html.matchAll(/data-testid="trk-kachel-text">([^<]+)</g)].map((m) => m[1]);
    expect(t).toEqual(["2 Alarme", "Achtung", "OK", "2 Alarme"]);
    expect(html).toContain("46.830,25 € von 138.000,00 € netto");   // n91 (ba-14) : euro() au centime, écart accepté par M1
    expect(html).toContain("52.500,00 € von 148.000,00 € netto");
  });
  it("la courbe : 12 mois (E9 : Beginn → Ende), table de secours, ligne Alarm, étiquettes en bout de ligne", () => {
    const html = rendre("cockpit");
    expect(zaehle(html, 'data-testid="trk-monat-')).toBe(12);
    expect(html).toContain('data-testid="trk-monat-2026-04-01"');
    expect(html).toContain("46.800,00 €");
    expect(html).toContain("Alarmgrenze");
    expect(html).not.toContain("Alarmgrenze 25");   // E13 : aucun libellé généré depuis le seuil
    expect(zaehle(html, 'class="trk-label"')).toBe(4);
  });
  it("courbe sans Projektbeginn : un mot, pas de graphique", () => {
    expect(renderToStaticMarkup(<TrackerKurve monate={[]} />)).toContain('data-testid="trk-kurve-leer"');
  });
});

describe("③ vue d'un Los (B-LN, B-POS, B-SUM, B-PROG-6)", () => {
  const s = trackerStand(vierLose(), daten(), { heute: "2026-12-31" });
  const vue = (id, darf = true) => { const i = s.lose.findIndex((x) => x.losId === id); return renderToStaticMarkup(<TrackerLos los={vierLose().lose[i]} t={s.lose[i]} rang={i} param={s.param} darf={darf} />); };
  it("Los 011 : trois ⚠ Doppelt, un Bezahlt ; SUMME 155 000", () => {
    const html = vue("los_011");
    expect(zaehle(html, "⚠ Doppelt")).toBe(3);
    expect(zaehle(html, ">Bezahlt<")).toBe(1);
    expect(html).toContain("155.000,00 €");
  });
  it("Los 010 : P1 Alarm à 25,0 %, NT-Vorschlag 250, Erschöpft le 20.07.2026 en rouge ; LN 010-2 Abweichung +83 signalée", () => {
    const html = vue("los_010");
    const p1 = html.slice(html.indexOf('data-testid="trl-pos-01.01.0010"'), html.indexOf('data-testid="trl-pos-01.01.0020"'));
    expect(p1).toContain("25,0 %");
    expect(p1).toContain("Alarm – NT beantragen");
    expect(p1).toMatch(/trk-rot[^>]*data-testid="trl-nt-vorschlag">250</);
    expect(p1).toMatch(/trk-rot[^>]*data-testid="trl-erschoepft">20\.07\.2026</);
    expect(html).toMatch(/trk-rot[^>]*data-testid="trl-abweichung">83,00 €</);
    expect(html).toContain(">LN fehlt<");
    expect(html).toContain(">RE fehlt<");
  });
  it("Los 013 : LN 013-2, Abweichung 1,00 € NON signalée ; P4 sans consommation « – »", () => {
    const html = vue("los_013");
    expect(html).toMatch(/class="r tnum "[^>]*data-testid="trl-abweichung">1,00 €</);
    const p4 = html.slice(html.indexOf('data-testid="trl-pos-03.02.0020"'));
    expect(p4).toMatch(/data-testid="trl-erschoepft">–</);
  });
  it("saisie : Bemerkung, Rechnung brutto, bezahlt am avec le droit ; lecture seule sans", () => {
    expect(vue("los_010")).toContain('data-testid="trl-bezahlt-am"');
    expect(vue("los_010")).toContain('data-testid="trl-bemerkung"');
    const ro = vue("los_010", false);
    expect(ro).not.toContain("<input");
    expect(ro).toContain("15.04.2026");
  });
});

describe("④ un calcul qui casse ne fait pas tomber l'écran", () => {
  it("LN validé sans aucune date (signalé à ba-14) : l'écran se rend ; Cockpit, ou à défaut un message", () => {
    const p = { id: "p", titel: "P (erfunden)", zeitraum: { von: "2026-01-01", bis: "2026-12-31" }, lose: [{ id: "los_1", projektNr: "1", positionen: [{ nr: "1", kurztext: "[h] X", preis: 10, mengeLV: 100, mengeNT: 0 }],
      abrufe: [{ ln: "LN 1", rechnungNr: "R-1", rechnungBrutto: 857, mengen: { 1: 72 } }], rechnungsSchluessel: [] }] };
    queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: { k: { nr: "R-1", bestaetigt: true } }, nachtraege: [] });
    let html = "";
    expect(() => { html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={p} darf /></QueryClientProvider>); }).not.toThrow();
    expect(html).toContain('data-testid="tracker-cockpit"');   // correctif 2 de ba-14 : plus d'erreur
    expect(rendreLose(p)).toContain('data-testid="lv-positionen"');
  });
});
const rendreLose = (p) => renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={p} darf reiterStart="lose" /></QueryClientProvider>);

describe("⑤ décisions du propriétaire (12.11) : E13, E14, E7, E2", () => {
  const avec = (p, d, reiter) => { queryClient.setQueryData(["projekte", "lv-rechnungen"], d); return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={p} darf reiterStart={reiter} /></QueryClientProvider>); };
  const los = { id: "los_M-1", projektNr: "M-1", titel: "Los 1 (erfunden)", positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }],
    abrufe: [{ ln: "LN 1", rechnungNr: "R-1", bezahltAm: "2026-06-01", mengen: { "01.01.0010": 80 } }], rechnungsSchluessel: [] };   // F1 : sous AN, compté AU PAIEMENT
  const d = { reg: [{ nr: "R-1", anr: "M-1", netto: 800 }], zuordnung: { k: { nr: "R-1", bestaetigt: true } }, nachtraege: [] };
  it("E13 : AN + seuil 30 % → les libellés restent « 25 % », mot pour mot ; aucun « 30 % » généré", () => {
    const html = avec({ id: "p", titel: "P", lose: [los], tracker: { alarm: 0.3 } }, d, "lose");
    expect(html).toContain("Rest ≤ 25 % der Gesamtmenge");
    expect(html).not.toMatch(/≤ 30 %/);
  });
  it("E14 : sous AN, les blocs « LV & Lose » affichent le % qui RESTE (20 %), plus le % consommé (80 %)", () => {
    const html = avec({ id: "p", titel: "P", lose: [los] }, d, "lose");
    expect(html).toContain("% Rest");
    expect(html).toContain("Rest 20\u00a0%");
    expect(html).not.toContain(">80\u00a0%<");
  });
  it("E2 : un LN validé sans date de paiement reste RE offen, marqué « validiert, nicht bezahlt » ; il ne compte pas payé", () => {
    const s = trackerStand({ id: "p", titel: "P", zeitraum: { von: "2026-01-01", bis: "2026-12-31" }, lose: [{ ...los, abrufe: [{ ...los.abrufe[0], bezahltAm: undefined, rechnungBrutto: 952 }] }] }, d, { heute: "2026-12-31" });
    expect(s.lose[0].ln[0].status).toBe("RE offen");
    expect(s.lose[0].kpi.lnBezahlt).toBe(0);
    const html = renderToStaticMarkup(<TrackerLos los={los} t={s.lose[0]} param={s.param} />);
    expect(html).toContain('data-testid="trl-validiert-offen"');
  });
  it("E7 : le total du projet en alarme est une INFORMATION dans le Cockpit (sans cloche)", () => {
    const html = avec({ id: "p", titel: "P", zeitraum: { von: "2026-01-01", bis: "2026-12-31" }, lose: [{ ...los, abrufe: [{ ...los.abrufe[0], rechnungBrutto: 952, bezahltAm: "2026-06-01" }] }] }, d, "cockpit");
    expect(html).toContain('data-testid="trk-gesamt-info"');
    expect(html).toContain("keine Glocke, nur zur Information");
  });
});

