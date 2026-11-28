// ============================================================
//  AUDIT E1 (28.11.2026) — l'onglet « Abläufe » et le relais, trois défauts reproduits dans l'app (staging) :
//   ① « Neuer Ablauf » nommé comme un modèle existant (« Monatsabschluss » → kennung « monatsabschluss », déjà prise) :
//      le serveur répondait PT409 « Ein anderes Gerät war schneller — bitte neu laden », sans issue. Désormais la
//      kennung envoyée est libre (« monatsabschluss_2 ») ; « Bearbeiten » garde la sienne ;
//   ② une chaîne dont toutes les tâches sont faites restait « en cours » avec « Ablauf abbrechen » : elle est dite
//      « abgeschlossen » et ne s'interrompt plus (« Weitergaben eintragen » reste si un relais est à inscrire) ;
//   ③ « … weitergeben » par qui ne porte pas SON étape ce jour (42501 du serveur, DSGVO R3) disait « Wer die Funktion
//      heute trägt, konnte nicht gelesen werden. » (une panne de lecture) : il dit maintenant quoi faire.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { ablaufKopie, folgeLage, folgeAufgabeId, empfaengerAus, ABLAUF_REFUS } from "../ablauf.js";

const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }, { id: "lohn", name: "Lohn" }];
const MODELL = { id: "monatsabschluss", name: "Monatsabschluss", version: 2, archiviert: false,
  schritte: [{ nr: 1, funktion_id: "tank", titel: "Tankbelege abschließen", frist_werktage: 2 },
    { nr: 2, funktion_id: "ln", titel: "LN prüfen", frist_werktage: 1 }] };
const KETTE = { id: "funktion_folge:monatsabschluss:kw_48", kette: "funktion_folge", abgebrochen: null,
  kontext: { folge: ablaufKopie(MODELL, F), anlass: "KW 48" },
  schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "erledigt" }] };
const T = (nr, status) => ({ id: folgeAufgabeId(KETTE.id, nr), status, besitzerId: "u-x", gesetztVon: "Person A", zugewiesenVon: "verwaltung" });
const ICH = { kontoId: "u-gf", name: "Person GF", drole: "chefin" };
const nurText = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const html = (laufend) => renderToStaticMarkup(createElement(AblaufVerwaltung, { heute: "2026-11-28", ich: ICH, repo: {}, gesten: {}, stamm: {},
  start: { modelle: [MODELL], funktionen: F, laufend } }));

describe("E1 · ② une chaîne close", () => {
  it("toutes les tâches faites : « abgeschlossen », plus de « Ablauf abbrechen »", () => {
    const h = html([{ kette: KETTE, lage: folgeLage(KETTE, [T(1, "erledigt"), T(2, "erledigt")]) }]);
    expect(nurText(h)).toContain("Monatsabschluss · KW 48 · abgeschlossen");
    expect(h).not.toContain('data-geste="abbrechen"');
    expect(h).not.toContain('data-geste="nachziehen"');
  });
  it("une étape ouverte : en cours, « Ablauf abbrechen » reste ; close mais relais à inscrire : « Weitergaben eintragen » reste", () => {
    const offen = html([{ kette: KETTE, lage: folgeLage(KETTE, [T(1, "erledigt"), T(2, "zugewiesen")]) }]);
    expect(nurText(offen)).not.toContain("abgeschlossen");
    expect(offen).toContain('data-geste="abbrechen"');
    const k2 = { ...KETTE, schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }] };
    const nach = html([{ kette: k2, lage: folgeLage(k2, [T(1, "erledigt"), T(2, "geprueft")]) }]);
    expect(nurText(nach)).toContain("abgeschlossen");
    expect(nach).toContain('data-geste="nachziehen"');
    expect(nach).not.toContain('data-geste="abbrechen"');
  });
  it("une chaîne interrompue reste « abgebrochen », jamais « abgeschlossen »", () => {
    const k = { ...KETTE, abgebrochen: { grund: "x" } };
    const h = html([{ kette: k, lage: folgeLage(k, [T(1, "erledigt"), T(2, "erledigt")]) }]);
    expect(nurText(h)).toContain("abgebrochen");
    expect(nurText(h)).not.toContain("abgeschlossen");
  });
});

describe("E1 · ③ relais refusé par le serveur (42501) : le texte dit quoi faire", () => {
  it("42501 → nicht_traeger_heute ; autre erreur → empfaenger_ungelesen (inchangé)", () => {
    expect(empfaengerAus({ fehler: "Keine Berechtigung — nur die nächste Funktion Ihres eigenen Schrittes", code: "42501" }).refus)
      .toEqual({ code: "nicht_traeger_heute", text: ABLAUF_REFUS.nicht_traeger_heute });
    expect(ABLAUF_REFUS.nicht_traeger_heute).toMatch(/Erledigt melden/);
    expect(empfaengerAus({ fehler: "Netz", code: null }).refus.code).toBe("empfaenger_ungelesen");
    expect(empfaengerAus(null).refus.code).toBe("empfaenger_ungelesen");
    expect(empfaengerAus({ besetzt: true, empfaenger: ["u1"] })).toEqual({ id: "u1" });
  });
});

// ① ------------------------------------------------------------------------------------------------
describe("E1 · ① Neuer Ablauf : une kennung libre (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  // la liste maison (JosanWahl) remplacée par un <select> de banc : on choisit la fonction par son onChange
  vi.doMock("../../gemeinsam/JosanWahl.jsx", () => ({ default: ({ children, ...p }) => R.createElement("select", p, children) }));
  const { default: Verwaltung } = await import("../components/AblaufVerwaltung.jsx");
  beforeEach(() => { zuruecksetzen(); });

  async function neuSpeichern(modelle, name) {
    const repo = { lesen: vi.fn(async () => modelle), schreiben: vi.fn(async (m) => ({ ...m, version: 1 })) };
    const stamm = { stammLesen: vi.fn(async () => ({ funktionen: F })) };
    const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
    const e = <Verwaltung heute="2026-11-28" ich={ICH} repo={repo} stamm={stamm} gesten={gesten} />;
    await rendern(e, R);
    let b = await rendern(e, R);
    finden(b, "type", "button").find((k) => text(k) === "Neuer Ablauf").props.onClick();
    b = await rendern(e, R);
    finden(b, "name", "name")[0].props.onChange({ target: { value: name } });
    b = await rendern(e, R);
    finden(b, "name", "funktion-1")[0].props.onChange({ target: { value: "tank" } });
    b = await rendern(e, R);
    finden(b, "name", "titel-1")[0].props.onChange({ target: { value: "Belege" } });
    b = await rendern(e, R);
    await finden(b, "data-geste", "speichern")[0].props.onClick();
    return repo.schreiben;
  }

  it("nom libre : la kennung du nom, telle quelle", async () => {
    const s = await neuSpeichern([MODELL], "Wochenabschluss");
    expect(s).toHaveBeenCalledTimes(1);
    expect(s.mock.calls[0][0]).toMatchObject({ id: "wochenabschluss", name: "Wochenabschluss", version: null });
  });
  it("nom d'un modèle existant : « monatsabschluss_2 » (puis « _3 »), jamais la kennung prise", async () => {
    expect((await neuSpeichern([MODELL], "Monatsabschluss")).mock.calls[0][0]).toMatchObject({ id: "monatsabschluss_2", version: null });
    zuruecksetzen();
    expect((await neuSpeichern([MODELL, { ...MODELL, id: "monatsabschluss_2" }], "Monatsabschluss")).mock.calls[0][0].id).toBe("monatsabschluss_3");
  });
  it("kennung de 40 signes déjà prise : la libre tient en 40 signes", async () => {
    const lang = "a".repeat(40);
    const id = (await neuSpeichern([{ ...MODELL, id: lang }], "A".repeat(60))).mock.calls[0][0].id;
    expect(id).toBe(`${"a".repeat(38)}_2`);
    expect(id).toMatch(/^[a-z0-9_]{2,40}$/);
  });
});
