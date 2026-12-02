// ============================================================
//  NETZ · « Q-E anlegen » — le geste (M9, 02.12, lot netz-qe-saisie ; mini-rendu mod-1111, dépôt simulé).
//   ① montage : aucun appel ; clic → confirmation (aucun appel) ; « Abbrechen » → rien ;
//   ② « Ja, Q-E anlegen » → UN appel netz_qe_saisie_1202 sans argument → le résultat (Aufgaben, Abläufe, Ergänzungen, Fristen)
//      → « Q-E angelegt », désactivé ; la liste des modèles est relue (lecture existante) ;
//   ③ Fristen AUS au serveur : le résultat le dit, le bouton reste (un second clic les posera) ; réponse idempotente
//      (tout « schon vorhanden ») → « Q-E angelegt » ;
//   ④ refus en allemand : 55000, 42501, 22023 (rien écrit, la cause sans uuid), panne ; le bouton reste ;
//   ④b réserve (2) de M3 : au premier appel, aufgaben.neu ≠ 12 ou schon_da > 0 → « Bitte prüfen » en orange (kf-chip orange) ;
//      les comptes Aufgaben (neu, schon vorhanden) toujours affichés ; pas d'alerte sur 12 / 0, ni aux appels suivants ;
//   ⑤ le dépôt : rpc("netz_qe_saisie_1202", {}) — le nom en littéral, aucun argument.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import QeAnlegen from "../components/QeAnlegen.jsx";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { ablaufRepository, _bancClientSetzen } from "../ablaufRepository.js";
import { qeFehlerText } from "../qeSaisie.js";

const ERSTE = { aufgaben: { neu: 12, schon_da: 0 }, fristen: { neu: 5, schon_da: 0, fristen_aus: 0 }, ablaeufe: { neu: 5, schon_da: 0 },
  ergaenzt: { neu: 3, schon_da: 0 }, offen: ["P1"] };
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-qe-geste"] === g)[0] || null;
const meldung = (r) => r.finde((k) => k.props["data-qe-zeile"] !== undefined).map((k) => r.text(k)).join("|");

beforeEach(() => zuruecksetzen());
afterEach(() => { abbauen(); _bancClientSetzen(null); });

describe("NETZ · Q-E anlegen — le geste", () => {
  it("① montage sans appel ; clic → confirmation ; « Abbrechen » → rien", async () => {
    const repo = { qeAnlegen: vi.fn(async () => ERSTE) };
    const el = createElement(QeAnlegen, { repo });
    let r = zeichnen(el); await ruhe();
    expect(repo.qeAnlegen).not.toHaveBeenCalled();
    geste(r, "frage").props.onClick();
    r = zeichnen(el);
    expect(r.allesText()).toMatch(/Jetzt anlegen: 12 Aufgaben/);
    expect(geste(r, "frage")).toBe(null);
    geste(r, "nein").props.onClick();
    r = zeichnen(el);
    expect(geste(r, "frage")).not.toBe(null);
    expect(repo.qeAnlegen).not.toHaveBeenCalled();
  });

  it("② « Ja » → un appel → le résultat → « Q-E angelegt » désactivé ; relecture des modèles", async () => {
    const repo = { qeAnlegen: vi.fn(async () => ERSTE) };
    const onFertig = vi.fn(async () => {});
    const el = createElement(QeAnlegen, { repo, onFertig });
    let r = zeichnen(el);
    geste(r, "frage").props.onClick();
    r = zeichnen(el);
    await geste(r, "ja").props.onClick();
    r = zeichnen(el);
    expect(repo.qeAnlegen).toHaveBeenCalledTimes(1);
    expect(repo.qeAnlegen.mock.calls[0]).toEqual([]);
    expect(meldung(r)).toBe("Aufgaben: 12 neu, 0 schon vorhanden|Abläufe: 5 neu, 0 schon vorhanden|Ergänzungen: 3 neu, 0 schon vorhanden|Fristen: 5 neu, 0 schon vorhanden");
    const f = geste(r, "fertig");
    expect(r.text(f)).toBe("Q-E angelegt");
    expect(f.props.disabled).toBe(true);
    expect(geste(r, "frage")).toBe(null);
    expect(onFertig).toHaveBeenCalledTimes(1);
  });

  it("③ Fristen AUS : dit, le bouton reste ; réponse idempotente → « Q-E angelegt »", async () => {
    const antworten = [{ ...ERSTE, fristen: { neu: 0, schon_da: 0, fristen_aus: 5 } },
      { aufgaben: { neu: 0, schon_da: 12 }, fristen: { neu: 0, schon_da: 5, fristen_aus: 0 }, ablaeufe: { neu: 0, schon_da: 5 }, ergaenzt: { neu: 0, schon_da: 3 } }];
    const repo = { qeAnlegen: vi.fn(async () => antworten.shift()) };
    const el = createElement(QeAnlegen, { repo });
    let r = zeichnen(el);
    geste(r, "frage").props.onClick(); r = zeichnen(el);
    await geste(r, "ja").props.onClick(); r = zeichnen(el);
    expect(meldung(r)).toMatch(/Fristen: 5 Fristen nicht angelegt, weil die Fristen ausgeschaltet sind — nach dem Einschalten noch einmal klicken\./);
    expect(geste(r, "fertig")).toBe(null);
    expect(geste(r, "frage").props.disabled).toBe(false);
    geste(r, "frage").props.onClick(); r = zeichnen(el);
    await geste(r, "ja").props.onClick(); r = zeichnen(el);
    expect(meldung(r)).toBe("Aufgaben: 0 neu, 12 schon vorhanden|Abläufe: 0 neu, 5 schon vorhanden|Ergänzungen: 0 neu, 3 schon vorhanden|Fristen: 0 neu, 5 schon vorhanden");
    expect(geste(r, "fertig").props.disabled).toBe(true);
    expect(repo.qeAnlegen).toHaveBeenCalledTimes(2);
  });

  it("④ refus en allemand ; le bouton reste", async () => {
    const faelle = [
      [{ fehler: "x", code: "55000" }, "Die Q-E-Erfassung ist ausgeschaltet. Es wurde nichts geschrieben."],
      [{ fehler: "Keine Berechtigung", code: "42501" }, "Keine Berechtigung — nur die Geschäftsführung kann Q-E anlegen. Es wurde nichts geschrieben."],
      [{ fehler: "Q-E: Funktion „projekt_altlasten_steuer“ hat 7 aktuelle Aufgaben statt 6 — nichts geschrieben (SAISIE §2)", code: "22023" },
        "Voraussetzungen nicht erfüllt — es wurde nichts geschrieben. (Funktion „projekt_altlasten_steuer“ hat 7 aktuelle Aufgaben statt 6 — nichts geschrieben (SAISIE §2))"],
      [{ fehler: "Aufgabe 6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b", code: "22023" }, "Voraussetzungen nicht erfüllt — es wurde nichts geschrieben. (Aufgabe)"],
      [{ fehler: "x", code: "PGRST202" }, "Q-E nicht angelegt — bitte erneut versuchen."],
      ["wurf", "Q-E nicht angelegt — bitte erneut versuchen."],
    ];
    for (const [antwort, text] of faelle) {
      zuruecksetzen();
      const repo = { qeAnlegen: vi.fn(async () => { if (antwort === "wurf") throw new Error("offline"); return antwort; }) };
      const el = createElement(QeAnlegen, { repo });
      let r = zeichnen(el);
      geste(r, "frage").props.onClick(); r = zeichnen(el);
      await geste(r, "ja").props.onClick(); r = zeichnen(el);
      expect(meldung(r), text).toBe(text);
      expect(r.finde((k) => k.props.role === "alert")).toHaveLength(1);
      expect(geste(r, "fertig")).toBe(null);
      expect(geste(r, "frage").props.disabled).toBe(false);
    }
    expect(qeFehlerText(null)).toBe("Q-E nicht angelegt — bitte erneut versuchen.");
  });

  it("④b « Bitte prüfen » au premier appel si aufgaben.neu ≠ 12 ou schon_da > 0 ; jamais sur 12 / 0", async () => {
    const pruefen = (r) => r.finde((k) => k.props["data-qe-pruefen"] !== undefined);
    const lauf = async (antworten) => {
      zuruecksetzen();
      const repo = { qeAnlegen: vi.fn(async () => antworten.shift()) };
      const el = createElement(QeAnlegen, { repo });
      const klick = async () => { let r = zeichnen(el); geste(r, "frage").props.onClick(); r = zeichnen(el); await geste(r, "ja").props.onClick(); return zeichnen(el); };
      return { klick };
    };
    // un SONSTIGES archivé : sauté → 11 neu, 1 schon vorhanden
    let { klick } = await lauf([{ ...ERSTE, aufgaben: { neu: 11, schon_da: 1 }, fristen: { neu: 0, schon_da: 0, fristen_aus: 5 } },
      { ...ERSTE, aufgaben: { neu: 0, schon_da: 12 } }]);
    let r = await klick();
    expect(meldung(r)).toMatch(/^Aufgaben: 11 neu, 1 schon vorhanden\|/);
    expect(pruefen(r)).toHaveLength(1);
    const chip = r.finde((k) => k.tag === "span" && k.props.className === "kf-chip orange");
    expect(chip.map((k) => r.text(k))).toEqual(["Bitte prüfen"]);
    expect(pruefen(r)[0].props.className).toBe("tb-hinweis");
    expect(r.allesText()).toMatch(/Bitte Stamm › Aufgaben kontrollieren/);
    r = await klick();   // l'appel suivant (les Fristen) : plus d'alerte, les comptes restent dits
    expect(meldung(r)).toMatch(/^Aufgaben: 0 neu, 12 schon vorhanden\|/);
    expect(pruefen(r)).toHaveLength(0);
    for (const a of [{ neu: 12, schon_da: 1 }, { neu: 0, schon_da: 12 }, { neu: 6, schon_da: 0 }]) {
      ({ klick } = await lauf([{ ...ERSTE, aufgaben: a }]));
      expect(pruefen(await klick()), JSON.stringify(a)).toHaveLength(1);
    }
    // relance après rechargement (nouveau montage, réponse idempotente, rien écrit) : comptes dits, aucune alerte
    ({ klick } = await lauf([{ aufgaben: { neu: 0, schon_da: 12 }, fristen: { neu: 0, schon_da: 5, fristen_aus: 0 }, ablaeufe: { neu: 0, schon_da: 5 }, ergaenzt: { neu: 0, schon_da: 3 } }]));
    r = await klick();
    expect(meldung(r)).toMatch(/^Aufgaben: 0 neu, 12 schon vorhanden\|/);
    expect(pruefen(r)).toHaveLength(0);
    ({ klick } = await lauf([ERSTE]));
    r = await klick();
    expect(pruefen(r)).toHaveLength(0);
    expect(r.finde((k) => k.props.className === "kf-chip orange")).toHaveLength(0);
  });

  it("⑤ le dépôt appelle rpc(\"netz_qe_saisie_1202\", {}) ; le refus garde son code", async () => {
    const rpc = vi.fn(async () => ({ data: ERSTE, error: null }));
    _bancClientSetzen({ rpc });
    expect(await ablaufRepository.qeAnlegen()).toEqual(ERSTE);
    expect(rpc.mock.calls).toEqual([["netz_qe_saisie_1202", {}]]);
    _bancClientSetzen({ rpc: async () => ({ data: null, error: { code: "55000", message: "Die Q-E-Erfassung ist ausgeschaltet (netz:qe_saisie_1202)" } }) });
    expect(await ablaufRepository.qeAnlegen()).toMatchObject({ code: "55000" });
  });

  it("⑥ dans Abläufe : clé AUS → aucun appel au dépôt Q-E ; AN → monté, l'appel seulement au clic", async () => {
    const mk = () => ({ lesen: vi.fn(async () => []), qeAnlegen: vi.fn(async () => ERSTE) });
    const stamm = { stammLesen: vi.fn(async () => ({ funktionen: [] })) };
    const gesten = { liste: vi.fn(async () => ({ ketten: [] })) };
    for (const [qe, da] of [[false, false], [true, true]]) {
      zuruecksetzen();
      const repo = mk();
      const el = createElement(AblaufVerwaltung, { repo, stamm, gesten, ich: { name: "x", drole: "chefin" }, netz: false, leitstand: false, qe });
      zeichnen(el); await ruhe(); const r = zeichnen(el);
      expect(r.anker("tagesbericht.ablauf.qe").length > 0).toBe(da);
      expect(repo.qeAnlegen).not.toHaveBeenCalled();
      expect(repo.lesen).toHaveBeenCalledTimes(1);
    }
  });
});
