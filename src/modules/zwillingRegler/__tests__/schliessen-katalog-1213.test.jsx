// ============================================================
//  Z1 (13.12.2026) — le droit de fermer suit le catalogue, côté client (clé zwilling:schliessen_katalog_1213).
//   ① weitergabePruefen : sans `katalogDarf`, la règle d'hier (refus « nicht_dein_schritt » au non-porteur) ; avec, le
//      non-porteur passe — mais une chaîne abandonnée ou une étape inconnue reste refusée.
//   ② katalogDarfSchliessen : clé AUS → aucun appel ; le serveur dit oui → oui ; toute erreur → non (règle d'hier).
//   ③ Mein Zwilling : clé AUS « Zur Kenntnis » ; clé AN « Erledigt » sur l'étape du catalogue, qui appelle le même geste.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { weitergabePruefen, folgeAufgabeId, FOLGE_KETTE } from "../../tagesbericht/ablauf.js";
import { katalogDarfSchliessen } from "../schliessen.js";

const KETTE = { id: "funktion_folge:abwesenheit_ersatz:k1", kette: FOLGE_KETTE, abgebrochen: null,
  kontext: { folge: { schritte: [{ nr: 1, funktion_id: "a", funktion_name: "A", titel: "Ersatz suchen" }, { nr: 2, funktion_id: "b", funktion_name: "B", titel: "Plan anpassen" }] } } };
const T1 = { id: folgeAufgabeId(KETTE.id, 1), refTabelle: "ketten", refId: KETTE.id, besitzerId: "u-porteur", status: "zugewiesen" };
const code = (x) => x && x.refus && x.refus.code;

describe("① weitergabePruefen", () => {
  it("sans katalogDarf : la règle d'hier", () => {
    expect(weitergabePruefen({ kette: KETTE, aufgabe: T1, kontoId: "u-porteur" }).nr).toBe(1);
    expect(code(weitergabePruefen({ kette: KETTE, aufgabe: T1, kontoId: "u-autre" }))).toBe("nicht_dein_schritt");
    expect(code(weitergabePruefen({ kette: KETTE, aufgabe: T1, kontoId: "u-autre", katalogDarf: "ja" }))).toBe("nicht_dein_schritt");   // seul `true` compte
  });
  it("avec katalogDarf : le non-porteur passe ; abandon, étape inconnue, sans compte : refusés", () => {
    const p = weitergabePruefen({ kette: KETTE, aufgabe: T1, kontoId: "u-autre", katalogDarf: true });
    expect(p.nr).toBe(1);
    expect(p.naechster.nr).toBe(2);
    expect(code(weitergabePruefen({ kette: { ...KETTE, abgebrochen: { grund: "x" } }, aufgabe: T1, kontoId: "u-autre", katalogDarf: true }))).toBe("kette_abgebrochen");
    expect(code(weitergabePruefen({ kette: KETTE, aufgabe: { ...T1, id: "kette:autre:folge_1" }, kontoId: "u-autre", katalogDarf: true }))).toBe("nicht_dein_schritt");
    expect(code(weitergabePruefen({ kette: KETTE, aufgabe: T1, kontoId: "", katalogDarf: true }))).toBe("nicht_dein_schritt");
  });
});

describe("② katalogDarfSchliessen", () => {
  it("clé AUS : aucun appel ; oui du serveur : oui ; erreur : non", async () => {
    const rpc = vi.fn(async () => ({ darf: true, via: "katalog", profil: "lohn" }));
    expect(await katalogDarfSchliessen(KETTE.id, 1, { rpc, an: () => false })).toEqual({ darf: false });
    expect(rpc).not.toHaveBeenCalled();
    expect(await katalogDarfSchliessen(KETTE.id, 1, { rpc, an: () => true })).toEqual({ darf: true, via: "katalog", profil: "lohn" });
    expect(rpc).toHaveBeenCalledWith("zwilling_darf_schliessen", { p_kette_id: KETTE.id, p_nr: 1 });
    expect(await katalogDarfSchliessen(KETTE.id, 2, { rpc: async () => ({ darf: false, grund: "geschuetzt" }), an: () => true })).toEqual({ darf: false, grund: "geschuetzt" });
    expect((await katalogDarfSchliessen(KETTE.id, 1, { rpc: async () => { throw new Error("x"); }, an: () => true })).darf).toBe(false);
  });
});

async function fokus(katalogSchliessen) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: () => null, get length() { return ls.size; }, clear: () => ls.clear() });
  const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_fokus_1208": "an", "tagesbericht:design": "an" };
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const Fokus = (await import("../../tagesbericht/components/MeinZwillingFokus.jsx")).default;
  const daten = { heute: "2026-12-13", funktionen: [{ funktion_id: "f", name: "F", als: "haupt" }], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: {} };
  const kat = [{ kette_id: KETTE.id, aufgabe_id: T1.id, name: "Abwesenheit · Ersatz", nr: 1, anzahl: 2, titel: "Ersatz suchen", funktion: "A", frist: "2026-12-14", via: "katalog", profil: "lohn", vertretung: false }];
  return r(h(Fokus, { daten, heute: "2026-12-13", titel: "Mein digitaler Zwilling", netzStart: [], katalog: kat, ...(katalogSchliessen ? { katalogSchliessen: true } : {}) }));
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("③ Mein Zwilling", () => {
  it("clé AUS : « Zur Kenntnis », aucun bouton ; clé AN : « Erledigt »", async () => {
    const aus = await fokus(false);
    expect(aus).toContain("Zur Kenntnis");
    expect(aus).not.toContain('data-geste="katalog-erledigt"');
    const an = await fokus(true);
    expect(an).toContain('data-geste="katalog-erledigt"');
    expect(an).not.toContain("Zur Kenntnis");
    expect(an).not.toMatch(/<select|type="date"/);
  });
});
