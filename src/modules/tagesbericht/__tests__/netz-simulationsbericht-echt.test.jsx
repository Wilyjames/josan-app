// ============================================================
//  NETZ · Steuerung — Simulationsbericht « Echtbetrieb (simuliert) » (M9, 01.12 ; netz-simulationsbericht (echt), accord M3 ; sous
//  la clé client zwilling:steuerung_1201, rien de neuf). L'écran avec un dépôt simulé (mini-rendu des bancs mod-1111) :
//   ① trois vues (onglets) : « Testmodus (würde läuten) » (par défaut, le rapport d'avant), « Echtbetrieb (simuliert) — wenn keiner
//      angenommen wird », « … — wenn jeder Vorschlag angenommen wird » ; chacune jours × rôles, proposé et (bisher) en vigueur,
//      totaux ; phrases « Berechnet vom Zwilling im Browser, nicht vom Server » et « nichts wird gesendet » ; l'hypothèse écrite ;
//   ② les nombres = ceux du jumeau (simuliereEchtbetrieb) ; aucun uuid, aucune personne ; rien de la vue réelle n'est annoncé au
//      serveur ; « Drucken » imprime la vue choisie ;
//   ③ AUS : netz-steuerung-aus.test.jsx ① (rendu d'hier à l'octet, ni « Simulationsbericht » ni « Echtbetrieb »).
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
import { STANDARD, simuliereEchtbetrieb } from "../../../lib/zwilling/reglerSimulation.js";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen" }, { nr: 2, funktion_id: "verwaltung", titel: "Melden" }] }];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const VERLAUF = {   // le serveur en TEST (réglage testmodus=true, décision écrite absente) : l'historique qu'aura la propriétaire
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: true, testmodus: true, echtbetrieb_freigabe: false },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: true, max_glocken_pro_lauf: 25 } }, stufen: [],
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
const reiter = (r) => r.finde((k) => k.tag === "button" && k.props["data-steuerung-ansicht"]);
const ansicht = (r) => r.finde((k) => k.props["data-steuerung-bericht-ansicht"])[0].props["data-steuerung-bericht-ansicht"];
const satz = (r, k) => { const x = r.finde((n) => n.props["data-steuerung-bericht"] === k)[0]; return x ? r.text(x) : null; };
const zeile = (r, tag) => { const z = r.finde((k) => k.tag === "tr" && k.props["data-steuerung-bericht-tag"] === tag)[0]; return z ? z.kinder.filter((k) => k && (k.tag === "td" || k.tag === "th")).map((k) => r.text(k)) : null; };
const kopf = (r) => r.finde((k) => k.tag === "thead")[0].kinder.find((k) => k && k.tag === "tr").kinder.filter((k) => k && k.tag === "th").map((k) => r.text(k));

let el;
async function simuliert() {
  const repo = repoMit();
  el = createElement(NetzSteuerung, { modelle: M, funktionen: F, repo, startOffen: true });
  zeichnen(el); await ruhe(); zeichnen(el); await ruhe();
  let r = zeichnen(el);
  knopf(r, "Abläufe und Schritte").props.onClick(); r = zeichnen(el);
  wahl(r, "stufe-schritt-arbeitsunfall#2").props.onChange({ target: { value: "3" } }); r = zeichnen(el);
  r.finde((k) => k.props["data-steuerung-feld"] === "grund")[0].props.onChange({ target: { value: "Bericht prüfen" } }); r = zeichnen(el);
  await geste(r, "simulieren")[0].props.onClick();
  return { r: zeichnen(el), repo };
}
const waehle = (r, id) => { reiter(r).find((k) => k.props["data-steuerung-ansicht"] === id).props.onClick(); return zeichnen(el); };

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); vi.unstubAllGlobals(); });

describe("NETZ · Steuerung — Simulationsbericht : Testmodus / Echtbetrieb (simuliert) keiner / jeder angenommen", () => {
  it("① ② trois vues, nombres du jumeau, hypothèses écrites, phrases navigateur et « nichts wird gesendet », Drucken ; aucun uuid", async () => {
    let { r, repo } = await simuliert();
    expect(bericht(r)).toHaveLength(1);
    expect(reiter(r).map((k) => [k.props["data-steuerung-ansicht"], r.text(k), k.props["aria-selected"]])).toEqual([
      ["test", "Testmodus (würde läuten)", true],
      ["keine", "Echtbetrieb (simuliert) — wenn keiner angenommen wird", false],
      ["alle", "Echtbetrieb (simuliert) — wenn jeder Vorschlag angenommen wird", false]]);
    let t = r.text(bericht(r)[0]);
    expect(t).toMatch(/Berechnet vom Zwilling im Browser, nicht vom Server/);
    expect(t).toMatch(/nichts wird gesendet/);
    // vue « Testmodus » (par défaut) : le rapport d'avant — würde läuten
    expect(ansicht(r)).toBe("test");
    expect(t).toMatch(/Testmodus: gezählt wird, was läuten würde/);
    expect(satz(r, "annahme")).toBe(null);
    expect(zeile(r, "summe")).toEqual(["Summe", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "16 (bisher 0)"]);
    // vue « keiner angenommen » : en réel, le réglage en vigueur (niveau 1) ne sonne rien, ses 4 Vorschläge restent
    const s = simuliereEchtbetrieb(VERLAUF, { werte: VERLAUF.einstellungen.werte, stufen: [] }, null, { stichtag: "2026-11-30" });
    r = waehle(r, "keine");
    expect(ansicht(r)).toBe("keine");
    expect(reiter(r).find((k) => k.props["data-steuerung-ansicht"] === "keine").props["aria-selected"]).toBe(true);
    t = r.text(bericht(r)[0]);
    expect(t).toMatch(/gezählt werden Glocken, die geläutet hätten/);
    expect(satz(r, "annahme")).toMatch(/^Annahme: kein Vorschlag wird angenommen/);
    expect(satz(r, "gesamt")).toBe("Glocken gesamt: 16 (bisher 0)");
    expect(satz(r, "offen")).toBe("Am Ende unbeantwortete Vorschläge: 0 (bisher 4)");
    expect(kopf(r)).toEqual(["Tag", "Träger · Verwaltung", "Vertretung · Verwaltung", "Leitung", "Geschäftsführung", "Summe"]);
    expect(zeile(r, "2026-11-09")).toEqual(["Mo 09.11.", "3 (bisher 0)", "0", "0", "0", "3 (bisher 0)"]);   // plafond 3 par rôle et par jour
    expect(zeile(r, "summe")).toEqual(["Summe", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "4 (bisher 0)", "16 (bisher 0)"]);
    expect(s.keine.gesamt).toEqual({ alt: 0, neu: 0, diff: 0 });   // (le jumeau seul : le réglage en vigueur des deux côtés)
    // vue « jeder angenommen » : le réglage en vigueur sonne aussi, à chaque « ja » (4 le même jour : un « ja » n'est pas plafonné)
    r = waehle(r, "alle");
    expect(ansicht(r)).toBe("alle");
    expect(satz(r, "annahme")).toMatch(/^Annahme: jeder Vorschlag wird angenommen/);
    expect(satz(r, "gesamt")).toBe("Glocken gesamt: 16");
    expect(satz(r, "offen")).toBe(null);
    expect(zeile(r, "2026-11-09")).toEqual(["Mo 09.11.", "3 (bisher 4)", "0", "0", "0", "3 (bisher 4)"]);
    expect(zeile(r, "2026-11-10")).toEqual(["Di 10.11.", "1 (bisher 0)", "3 (bisher 4)", "0", "0", "4"]);
    expect(zeile(r, "summe")).toEqual(["Summe", "4", "4", "4", "4", "16"]);
    expect(s.alle.gesamt).toEqual({ alt: 16, neu: 16, diff: 0 });
    expect(r.finde((k) => k.tag === "tr" && k.props["data-steuerung-bericht-tag"])).toHaveLength(30);   // une vue à la fois : 29 jours + la somme
    expect(r.allesText()).not.toMatch(UUID);
    // rien de la vue réelle ne part au serveur
    expect(JSON.stringify(repo.simulationMelden.mock.calls)).not.toMatch(/offen_vorschlaege|glockenProTag|traeger:|"vorschlaege":"|"keine"|"echt"/);
    const print = vi.fn();
    vi.stubGlobal("window", { print });
    geste(r, "drucken")[0].props.onClick();
    expect(print).toHaveBeenCalledTimes(1);
    expect(ansicht(zeichnen(el))).toBe("alle");   // la vue choisie reste (c'est elle qu'on imprime)
  });
});
