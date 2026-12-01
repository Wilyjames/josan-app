// ============================================================
//  NETZ · Steuerung — « Simulationsbericht (4 Wochen) » (M9, 01.12 ; netz-simulationsbericht ; sous la clé client
//  zwilling:steuerung_1201, rien de neuf). L'écran avec un dépôt simulé (mini-rendu des bancs mod-1111) :
//   ① avant « Simulieren » : aucun rapport ; après : la table jours × rôles, proposé (et, en regard, l'actuel), totaux,
//      la phrase « Berechnet vom Zwilling im Browser, nicht vom Server », un bouton « Drucken » (window.print) ;
//   ② les nombres = ceux du jumeau (plafond 3 par rôle et par jour) ; aucun uuid, aucun nom de personne dans le rendu ;
//   ③ AUS : prouvé par netz-steuerung-aus.test.jsx ① (rendu d'hier à l'octet, aucun « Simulationsbericht »).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSteuerung from "../components/NetzSteuerung.jsx";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen" }, { nr: 2, funktion_id: "verwaltung", titel: "Melden" }] }];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const VERLAUF = {
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: false, testmodus: false },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: false, max_glocken_pro_lauf: 25 } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.nr - 1 })) })),
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null },
  stand: "0123456789abcdef0123456789abcdef", feiertage: [],
  funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }],
  gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: Array.from({ length: 4 }, (_, i) => ({ id: uid(300 + i), ablauf_id: "arbeitsunfall", nr: 2, anlass: `pt_00000000000${i}`, signal: null, herkunft: "dossier",
    funktion_id: "verwaltung", traeger_da: true, frist: "2026-11-09", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null })),
};
const VERSIONEN = { version: 4, mit_momentaufnahme: true, liste: [] };
const repoMit = () => ({ verlauf: vi.fn(async () => VERLAUF), versionen: vi.fn(async () => VERSIONEN),
  simulationMelden: vi.fn(async () => ({ simulation_id: "sim-1", version: 4 })), anwenden: vi.fn(), zurueck: vi.fn() });
const knopf = (r, text) => r.finde((k) => k.tag === "button" && r.text(k) === text)[0] || null;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-steuerung-geste"] === g);
const wahl = (r, name) => r.finde((k) => k.tag === "josan-wahl" && k.props.name === name)[0] || null;
const bericht = (r) => r.finde((k) => k.props["data-anker"] === "tagesbericht.netz.steuerung.bericht");
const zeile = (r, tag) => { const z = r.finde((k) => k.tag === "tr" && k.props["data-steuerung-bericht-tag"] === tag)[0]; return z ? z.kinder.filter((k) => k && (k.tag === "td" || k.tag === "th")).map((k) => r.text(k)) : null; };

async function simuliert() {
  const repo = repoMit();
  const el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo, startOffen: true });
  zeichnen(el); await ruhe(); zeichnen(el); await ruhe();
  let r = zeichnen(el);
  const vorher = bericht(r).length;
  knopf(r, "Abläufe und Schritte").props.onClick(); r = zeichnen(el);
  wahl(r, "stufe-schritt-arbeitsunfall#2").props.onChange({ target: { value: "3" } }); r = zeichnen(el);
  r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Bericht prüfen" } }); r = zeichnen(el);
  await geste(r, "simulieren")[0].props.onClick();
  r = zeichnen(el);
  return { r, repo, vorher };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); vi.unstubAllGlobals(); });

describe("NETZ · Steuerung — Simulationsbericht (4 Wochen)", () => {
  it("① ② la table jours × rôles, proposé et actuel, totaux, phrase du navigateur, Drucken ; aucun uuid", async () => {
    const { r, repo, vorher } = await simuliert();
    expect(vorher).toBe(0);   // aucun rapport avant « Simulieren »
    const b = bericht(r);
    expect(b).toHaveLength(1);
    const t = r.text(b[0]);
    expect(t).toMatch(/Simulationsbericht \(4 Wochen\)/);
    expect(t).toMatch(/Nachgespielt: 2026-11-02 – 2026-11-30/);
    expect(t).toMatch(/Berechnet vom Zwilling im Browser, nicht vom Server/);
    expect(t).toMatch(/keine Personen/);
    expect(t).toMatch(/Glocken gesamt: 16 \(bisher 0\)/);
    // en-tête : les rôles, lisibles (nom de la fonction, jamais une personne)
    expect(zeile(r, "summe")).toEqual(["Summe", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "16 (bisher 0)"]);
    const kopf = r.finde((k) => k.tag === "thead")[0].kinder.find((k) => k && k.tag === "tr");
    expect(kopf.kinder.filter((k) => k && k.tag === "th").map((k) => r.text(k))).toEqual(["Tag", "Träger · Verwaltung", "Vertretung · Verwaltung", "Leitung", "Geschäftsführung", "Summe"]);
    // par jour : le plafond 3 par rôle et par jour étale chaque palier
    expect(zeile(r, "2026-11-09")).toEqual(["Mo 09.11.", "3 (bisher 0)", "0", "0", "0", "3 (bisher 0)"]);
    expect(zeile(r, "2026-11-10")).toEqual(["Di 10.11.", "1 (bisher 0)", "3 (bisher 0)", "0", "0", "4 (bisher 0)"]);
    expect(zeile(r, "2026-11-13")).toEqual(["Fr 13.11.", "0", "0", "0", "3 (bisher 0)", "3 (bisher 0)"]);
    expect(zeile(r, "2026-11-07")).toEqual(["Sa 07.11.", "0", "0", "0", "0", "0"]);
    expect(r.finde((k) => k.tag === "tr" && k.props["data-steuerung-bericht-tag"])).toHaveLength(30);   // 29 jours + la somme
    expect(t).not.toMatch(UUID);
    expect(r.allesText()).not.toMatch(UUID);
    // le rapport ne part pas au serveur : l'annonce garde son résumé chiffré
    expect(Object.keys(repo.simulationMelden.mock.calls[0][0].ergebnis)).not.toContain("bericht");
    expect(JSON.stringify(repo.simulationMelden.mock.calls[0][0])).not.toMatch(/glockenProTag|traeger:/);
    // Drucken → window.print()
    const print = vi.fn();
    vi.stubGlobal("window", { print });
    geste(r, "drucken")[0].props.onClick();
    expect(print).toHaveBeenCalledTimes(1);
  });
});
