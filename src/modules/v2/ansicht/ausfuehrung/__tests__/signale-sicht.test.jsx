// ============================================================
//  SIGNALE SICHTBAR (18.12.2026) — la place du signal « entscheidung_auftrag » (R4) : la ligne de SON dossier dans l'écran
//  d'exécution porte data-signal="entscheidung_auftrag" quand l'ordre attend le Ja, que l'Einspruch court ou qu'il a échoué ;
//  jamais pour un ordre exécuté, rendu ou sans ordre. Clé AUS : l'écran n'est pas rendu (ausfuehrungDazu → null).
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { SIGNALE } from "../../../../signale1216/signalPlan.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { AUSFUEHRUNG_SCHALTER } from "../schalter.js";
import { V2Ausfuehrung, ausfuehrungDazu } from "../V2Ausfuehrung.jsx";

const BEIDE = (k) => k === AUSFUEHRUNG_SCHALTER || k === SPEICHER_SCHALTER;
const e = (n) => `ent-${String(n).padStart(16, "0")}`;
const d = (n, status) => ({ id: e(n), objekt: `B-${n}`, phase: "entschieden", gewaehlt: "var-a", effekt: status ? "wartet_ja" : "signal",
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { fehlendeLesung: [] },
  auftrag: status ? { id: `a-${n}`, geste: "e.erinnern", status } : null });
const LISTE = [d(1, "wartet_ja"), d(2, "einspruch_frist"), d(3, "fehler"), d(4, "ausgefuehrt"), d(5, "rueckgaengig"), d(6, null)];
const dienste = () => ({ rpc: vi.fn(async (name) => (name === "zwilling_entscheidungen_lesen" ? LISTE : { fehler: true, code: "42883" })),
  gesteVon: () => null, ja: vi.fn(), nein: vi.fn(), rueckgaengig: vi.fn(), auftragLesen: vi.fn(async () => null) });

afterEach(() => abbauen());

describe("SIGNALE SICHTBAR · entscheidung_auftrag a sa place", () => {
  it("le type existe dans la source unique, sous la clé de l'écran", () => {
    expect(SIGNALE.find((s) => s.typ === "entscheidung_auftrag")).toMatchObject({ schalter: AUSFUEHRUNG_SCHALTER, link: "?v2dossier=<ent-…>" });
  });
  it("la ligne du dossier porte le signal : Ja attendu, Einspruch, échec — jamais sinon", async () => {
    const el = createElement(V2Ausfuehrung, { dienste: dienste(), karte: BEIDE, adresse: "" });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    const zeilen = r.finde((k) => k.props && k.props["data-dossier"]);
    const mit = Object.fromEntries(zeilen.map((k) => [k.props["data-dossier"], k.props["data-signal"] ?? null]));
    expect(mit).toEqual({ [e(1)]: "entscheidung_auftrag", [e(2)]: "entscheidung_auftrag", [e(3)]: "entscheidung_auftrag", [e(4)]: null, [e(5)]: null, [e(6)]: null });
  });
  it("clé AUS : rien rendu", () => {
    expect(ausfuehrungDazu(() => false)).toBeNull();
    expect(ausfuehrungDazu((k) => k === SPEICHER_SCHALTER)).toBeNull();
    expect(ausfuehrungDazu(BEIDE)).not.toBeNull();
  });
});
