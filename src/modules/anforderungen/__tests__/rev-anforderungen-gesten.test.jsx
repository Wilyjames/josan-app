// REVUE anforderungen 11.11 — bancs de COMPORTEMENT (on tape sur les boutons rendus, pas de regex sur la source).
//  R1 · Dispo, liste « Erledigt » : une Anforderung terminée dont je suis l'auteur montre « Zurückziehen »
//       (darfZurueckziehen) mais le bouton recevait onZurueck={() => {}} → tap sans effet. Il doit retirer.
//  R2 · MA, Checkliste « Für dich » : deux taps rapides sur « Senden » envoyaient DEUX réponses (deux toasts,
//       deux lignes de verlauf) ; le bouton n'était pas grisé pendant l'envoi. Un seul envoi, bouton grisé.
//  R3 · Dispo, « Neue Anforderung » : deux taps rapides sur « Senden » (avant le rendu qui grise le bouton)
//       appelaient deux fois stellen → deux toasts, deux relectures. Un seul envoi.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "./miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => true }));
const R = await import("react");
const { default: DispoAnforderungen } = await import("../components/DispoAnforderungen.jsx");
const { default: MaFuerDich } = await import("../components/MaFuerDich.jsx");

beforeEach(() => zuruecksetzen());
const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };

describe("R1 · Dispo : « Zurückziehen » dans la liste Erledigt retire vraiment", () => {
  it("tap → repo.zurueckziehen(id), puis relecture", async () => {
    const zurueck = vi.fn(async () => true);
    const lesen = vi.fn(async () => ({ anforderungen: [{ id: "e1", typ: "ln_anfordern", gesamt: 2, erledigt: 2, ueberfaellig: 0, meine: true, details: {}, empfaenger: [] }] }));
    const repo = { lesen, zurueckziehen: zurueck, erinnern: vi.fn(), stellen: vi.fn() };
    const el = <DispoAnforderungen repo={repo} toast={() => {}} />;
    let b = await rendern(el, R);
    finden(b, "data-anker", "team.anforderung.auf.e1")[0].props.onClick();     // déplier la ligne terminée
    b = await rendern(el, R);
    const knopf = finden(b, "data-anker", "team.anforderung.zurueck.e1");
    expect(knopf).toHaveLength(1);                                              // le bouton est montré…
    knopf[0].props.onClick(); await ruhe();
    expect(zurueck).toHaveBeenCalledWith("e1");                                 // …et il agit
    await rendern(el, R);
    expect(lesen.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});

describe("R2 · MA : la Checkliste part une seule fois au double tap", () => {
  it("deux taps → un seul antworten ; bouton grisé pendant l'envoi ; re-tap possible après", async () => {
    let fertig; const antworten = vi.fn(() => new Promise((r) => { fertig = r; }));
    const lesung = { offen: [{ id: "c1", typ: "checkliste", fluss: "checkliste", details: { punkte: ["PSA", "Werkzeug"] }, faelligkeit: { gruppe: "spaeter", etikett: "morgen" }, antwort: null }] };
    const repo = { fuerDich: async () => lesung, antworten };
    const tauschRepo = { lesen: async () => ({ eintraege: [] }) };
    const toast = vi.fn();
    const el = <MaFuerDich repo={repo} tauschRepo={tauschRepo} toast={toast} />;
    let b = await rendern(el, R);
    finden(b, "data-typ", "checkliste")[0].props.onClick();                     // ouvrir la Checkliste
    b = await rendern(el, R);
    const senden = finden(b, "className", "btn fd-senden")[0];
    senden.props.onClick(); senden.props.onClick();                             // double tap, même rendu
    await ruhe();
    expect(antworten).toHaveBeenCalledTimes(1);
    b = await rendern(el, R, 1);
    expect(finden(b, "className", "btn fd-senden")[0].props.disabled).toBe(true);
    fertig({ id: "c1", status: "offen" }); await ruhe();
    expect(toast).toHaveBeenCalledTimes(1);
  });
  it("après un échec : la saisie reste, on peut renvoyer", async () => {
    const antworten = vi.fn().mockRejectedValueOnce(new Error("Nicht gespeichert")).mockResolvedValueOnce({ status: "offen" });
    const lesung = { offen: [{ id: "c1", typ: "checkliste", details: { punkte: ["PSA"] }, faelligkeit: { gruppe: "spaeter", etikett: "morgen" } }] };
    const el = <MaFuerDich repo={{ fuerDich: async () => lesung, antworten }} tauschRepo={{ lesen: async () => ({}) }} toast={() => {}} />;
    let b = await rendern(el, R);
    finden(b, "data-typ", "checkliste")[0].props.onClick(); b = await rendern(el, R);
    finden(b, "type", "checkbox")[0].props.onChange(); b = await rendern(el, R);
    finden(b, "className", "btn fd-senden")[0].props.onClick(); await ruhe(); b = await rendern(el, R);
    expect(finden(b, "type", "checkbox")[0].props.checked).toBe(true);
    expect(finden(b, "className", "btn fd-senden")[0].props.disabled).toBe(false);
    finden(b, "className", "btn fd-senden")[0].props.onClick(); await ruhe();
    expect(antworten).toHaveBeenCalledTimes(2);
    expect(antworten.mock.calls[1]).toEqual(["c1", { punkte: [0] }]);
  });
});

describe("R3 · Dispo : « Neue Anforderung » part une seule fois au double tap", () => {
  it("deux soumissions dans le même rendu → un seul stellen, un seul toast", async () => {
    let fertig; const stellen = vi.fn(() => new Promise((r) => { fertig = r; }));
    const repo = { lesen: async () => ({ anforderungen: [] }), stellen, erinnern: vi.fn(), zurueckziehen: vi.fn() };
    const toast = vi.fn();
    const el = <DispoAnforderungen repo={repo} toast={toast} startNeu mitarbeiter={[{ id: "m1", name: "Testperson" }]} />;
    let b = await rendern(el, R);
    finden(b, "data-anker", "team.anforderung.neu.frist")[0].props.onChange({ target: { value: "2099-01-05" } });
    b = await rendern(el, R);
    finden(b, "type", "checkbox")[0].props.onChange(); b = await rendern(el, R);
    const form = finden(b, "data-anker", "team.anforderung.neu")[0];
    const ev = { preventDefault() {} };
    form.props.onSubmit(ev); form.props.onSubmit(ev);
    await ruhe();
    expect(stellen).toHaveBeenCalledTimes(1);
    fertig({ empfaenger: 1 }); await ruhe();
    expect(toast).toHaveBeenCalledTimes(1);
    expect(text(b)).toContain("Testperson");
  });
});

describe("R5 · Dispo : 0 relance ne nomme pas une seule cause", () => {
  it("le serveur rend 0 aussi pour un destinataire sans compte (team_ma_konto) : le toast dit les deux causes", async () => {
    const repo = { lesen: async () => ({ anforderungen: [{ id: "a1", typ: "ln_anfordern", gesamt: 1, erledigt: 0, ueberfaellig: 1, meine: true, details: {}, empfaenger: [] }] }), erinnern: async () => 0 };
    const toast = vi.fn();
    const el = <DispoAnforderungen repo={repo} toast={toast} />;
    let b = await rendern(el, R);
    finden(b, "data-anker", "team.anforderungen.alle-erinnern")[0].props.onClick(); await ruhe();
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toMatch(/Keine neue Erinnerung/);
    expect(toast.mock.calls[0][0]).toMatch(/ohne Konto/);
  });
});
