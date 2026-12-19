// ============================================================
//  RACCORD I158c (19.12.2026) — les constats §19.3, §19.2 et §19.1 du rapport I158c (compte 2), corrigés sous clés AUS.
//   ① fix:ausfuehrung_anzeige_1219 AUS : stand.js et l'écran d'exécution rendent exactement ce qu'ils rendaient
//   ② AN : dates TT.MM.JJJJ (Berlin) ; lecture des mesures en échec → « Ergebnis nicht gelesen » ; lue sans mesure → « nicht gemessen »
//   ③ fix:v2_glossar_leer_1219 : AUS = même balisage ; AN + liste vide → « Begriffe: nicht gelesen » ; liste pleine inchangée
//   ④ §19.1 : vorpruefen suit la carte injectée pour G6 (lieu de vie), plus la carte globale
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { SPEICHER_SCHALTER, MESSUNG_SCHALTER, VORPRUEFUNG_SCHALTER, WOHNORT_SCHALTER, vorpruefen } from "../../../dossier/speicher.js";
import { AUSFUEHRUNG_SCHALTER, AUDIT19_SCHALTER } from "../schalter.js";
import { dreiFragen, dossierZeile, zeitBerlin } from "../stand.js";
import { AUSFUEHRUNG_ANZEIGE_SCHALTER, ausfuehrungAnzeigeAn, anzeigeOptionen } from "../anzeige1219.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";
import { V2Glossar } from "../../glossar/V2Glossar.jsx";
import { GLOSSAR_LEER_SCHALTER, glossarLeerAn, leerZeile } from "../../glossar/leer1219.jsx";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";

afterEach(() => { abbauen(); schalterLeserSetzen(null); });
const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER, AUDIT19_SCHALTER];
const karte = (...k) => (x) => [...BASIS, ...k].includes(x);
const D = (id, status) => ({ id, objekt: `Baustelle ${id.slice(-1)}`, phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", mandat: { ziel: "Schicht besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { wochenplan: "gelesen" } },
  auftrag: { id: `a-${id}`, geste: "x", status, ausgefuehrt_am: status === "ausgefuehrt" ? "2026-12-18T21:30:00Z" : null, einspruch_bis: "2026-12-31T23:30:00Z" } });

function server({ messungFehler = false } = {}) {
  const rpc = vi.fn(async (name) => {
    if (name === "zwilling_entscheidungen_lesen") return [D("ent-0000000000000001", "ausgefuehrt"), D("ent-0000000000000002", "einspruch_frist")];
    if (name === "zwilling_entscheidung_messungen_lesen") return messungFehler ? { fehler: true, code: "42501" } : [];
    return { fehler: true, code: "42883" };
  });
  return { rpc };
}
const dienste = (S) => ({ rpc: S.rpc, gesteVon: () => null, ja: async () => ({}), nein: async () => ({}), rueckgaengig: async () => ({}), auftragLesen: async () => null });
async function bildschirm(k, S) {
  const el = createElement(V2Ausfuehrung, { dienste: dienste(S), karte: k, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  return r.allesText();
}

describe("I158c · ① fix:ausfuehrung_anzeige_1219 AUS", () => {
  it("clé absente, ≠ « an », carte qui lève : AUS ; anzeigeOptionen() = undefined", () => {
    expect(ausfuehrungAnzeigeAn(karte())).toBe(false);
    expect(ausfuehrungAnzeigeAn(() => { throw new Error("x"); })).toBe(false);
    expect(anzeigeOptionen(karte(), true)).toBe(undefined);
    expect(AUSFUEHRUNG_ANZEIGE_SCHALTER).toBe("fix:ausfuehrung_anzeige_1219");
  });
  it("stand.js sans options = avant (sans année, « nicht gemessen ») et reste sans import", () => {
    const d = D("ent-0000000000000001", "ausgefuehrt");
    expect(zeitBerlin("2026-12-18T20:05:00Z")).toBe("18.12. 21:05");
    expect(dossierZeile(d).entschiedenAm).toBe("18.12. 21:05");
    expect(dossierZeile(d, undefined)).toEqual(dossierZeile(d));
    expect(dreiFragen(d, []).getan).toBe("Ausgeführt am 18.12. 22:30 · Ergebnis nicht gemessen");
    expect(dreiFragen(d, [], undefined)).toEqual(dreiFragen(d, []));
    expect(fs.readFileSync(new URL("../stand.js", import.meta.url), "utf8")).not.toMatch(/^import /m);
  });
  it("l'écran (G3 AN, lecture des mesures en échec) : même texte que sans la clé, « nicht gemessen », sans année", async () => {
    const t = await bildschirm(karte(MESSUNG_SCHALTER), server({ messungFehler: true }));
    expect(t).toContain("Entschieden am 18.12. 21:05");
    expect(t).toContain("Getan: Ausgeführt am 18.12. 22:30 · Ergebnis nicht gemessen");
    expect(t).not.toContain("2026");
    expect(t).not.toContain("nicht gelesen ·");
  });
});

describe("I158c · ② fix:ausfuehrung_anzeige_1219 AN", () => {
  it("stand.js : TT.MM.JJJJ à l'heure de Berlin ; échec de lecture → « Ergebnis nicht gelesen »", () => {
    const d = D("ent-0000000000000001", "ausgefuehrt");
    expect(zeitBerlin("2026-12-18T20:05:00Z", true)).toBe("18.12.2026 21:05");
    expect(zeitBerlin("2026-12-31T23:30:00Z", true)).toBe("01.01.2027 00:30");   // le passage d'année suit Berlin, pas l'appareil
    expect(zeitBerlin(null, true)).toBe("");
    expect(dossierZeile(d, { mitJahr: true }).ausgefuehrtAm).toBe("18.12.2026 22:30");
    expect(dreiFragen(d, [], { mitJahr: true, messungNichtGelesen: true }).getan).toBe("Ausgeführt am 18.12.2026 22:30 · Ergebnis nicht gelesen");
    expect(dreiFragen(d, [], { mitJahr: true }).getan).toBe("Ausgeführt am 18.12.2026 22:30 · Ergebnis nicht gemessen");
    expect(dreiFragen(D("ent-0000000000000002", "wartet_ja"), [], { messungNichtGelesen: true }).getan).toBe("Wartet");
  });
  it("l'écran, lecture des mesures en échec : dates avec l'année, « Ergebnis nicht gelesen »", async () => {
    const t = await bildschirm(karte(MESSUNG_SCHALTER, AUSFUEHRUNG_ANZEIGE_SCHALTER), server({ messungFehler: true }));
    expect(t).toContain("Entschieden am 18.12.2026 21:05");
    expect(t).toContain("Einspruch bis 01.01.2027 00:30");
    expect(t).toContain("Getan: Ausgeführt am 18.12.2026 22:30 · Ergebnis nicht gelesen");
    expect(t).not.toContain("Ergebnis nicht gemessen");
  });
  it("l'écran, lecture réussie sans mesure : « Ergebnis nicht gemessen » (vrai) ; sans G3 : rien sur le résultat", async () => {
    const t = await bildschirm(karte(MESSUNG_SCHALTER, AUSFUEHRUNG_ANZEIGE_SCHALTER), server());
    expect(t).toContain("Getan: Ausgeführt am 18.12.2026 22:30 · Ergebnis nicht gemessen");
    const ohne = await bildschirm(karte(AUSFUEHRUNG_ANZEIGE_SCHALTER), server({ messungFehler: true }));
    expect(ohne).toContain("Getan: Ausgeführt am 18.12.2026 22:30");
    expect(ohne).not.toContain("Ergebnis nicht");
  });
});

describe("I158c · ③ fix:v2_glossar_leer_1219 (§19.2)", () => {
  const html = (begriffe) => renderToStaticMarkup(createElement(V2Glossar, begriffe === undefined ? {} : { begriffe }));
  it("AUS : liste vide = volet muet comme avant, leerZeile = null, liste réelle inchangée", () => {
    expect(glossarLeerAn()).toBe(false);
    expect(leerZeile([])).toBe(null);
    expect(html([])).toBe('<details class="v2l-ex" data-v2-glossar=""><summary>Begriffe</summary><dl class="v2l-dl"></dl></details>');
    schalterLeserSetzen(() => ({ [GLOSSAR_LEER_SCHALTER]: "an" }));
    const an = html(); schalterLeserSetzen(null);
    expect(html()).toBe(an);   // liste pleine : la clé n'y change rien
  });
  it("AN + liste vide : « Begriffe: nicht gelesen » ; aucune donnée inventée", () => {
    schalterLeserSetzen(() => ({ [GLOSSAR_LEER_SCHALTER]: "an" }));
    expect(glossarLeerAn()).toBe(true);
    expect(html([])).toBe('<details class="v2l-ex" data-v2-glossar=""><summary>Begriffe</summary><dl class="v2l-dl"><dt>Begriffe</dt><dd>nicht gelesen</dd></dl></details>');
    expect(html([{ begriff: "A", sinn: "B" }])).not.toContain("nicht gelesen");
  });
});

describe("I158c · ④ §19.1 vorpruefen suit la carte injectée (G6)", () => {
  const gespeichert = { id: "ent-0000000000000001" };
  const lauf = (k) => { const rpc = vi.fn(async () => ({ gueltig: true })); return vorpruefen(gespeichert, { relesen: async () => ({ wohnort: "Musterstadt" }), rpc, karte: k, akteur: null }).then((r) => ({ r, rpc })); };
  it("carte injectée G6 AN, carte globale vide : refusé, rien envoyé au serveur", async () => {
    const { r, rpc } = await lauf((x) => [SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, WOHNORT_SCHALTER].includes(x));
    expect(r).toEqual({ lief: false, grund: "ungueltig", fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" });
    expect(rpc).not.toHaveBeenCalled();
  });
  it("G6 AUS dans la carte injectée : comme avant (le lieu de vie n'est pas filtré côté client)", async () => {
    const { r, rpc } = await lauf((x) => [SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER].includes(x));
    expect(r.lief).toBe(true);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});
