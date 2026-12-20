// ============================================================
//  TAGESBERICHT · AUDIT LOT B (28.11.2026) — « In Geplant übernehmen » seulement les jours où la tâche est en vigueur.
//  Constat : une tâche close dans la KW (« Entfällt ab Datum », « Umbenennen ab Datum » : l'ancienne finit la veille, et
//  la ligne de la GF signal → tâche garde l'ancien id) reste la tâche de ses faits toute la KW (themaFuer : en vigueur un
//  jour de la KW). Le bloc proposait pourtant TOUS les jours portés ≤ aujourd'hui, aujourd'hui par défaut : le TagEditor
//  ignore la ligne (la tâche n'est pas une tâche du jour, themaIds) et le bloc affichait « In Geplant übernommen am … » —
//  rien n'était repris. Correctif : les jours proposés = ceux où la tâche est une tâche du jour (themenAmTag, la règle
//  du TagEditor). Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ vorratQ: null, ko: null }));
vi.mock("../hooks.js", () => ({
  useVorrat: () => D.vorratQ,
}));
vi.mock("../../koordination/hooks.js", () => ({ useKoordination: () => D.ko }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function JosanWahl({ children, value, onChange, name, ...rest }) { return ce("div", { "data-josanwahl": name, "data-value": value, onChange, ...rest }, children); } };
});

import { themenAmTag } from "../logic.js";

const HEUTE = "2026-11-25";   // mercredi, KW 48
const T = { alt: "00000000-0000-4000-8000-0000b1281201", neu: "00000000-0000-4000-8000-0000b1281202", spaet: "00000000-0000-4000-8000-0000b1281203" };
// « Umbenennen ab 25.11. » : l'ancienne tâche finit le 24.11., la neuve commence le 25.11. ; une autre n'ouvre que le 26.11.
const BERICHT = {
  profil_id: "00000000-0000-4000-8000-0000b12812aa", standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "ln_ausgang", name: "LN", position: 1 }],
  zuordnungen: [{ funktion_id: "ln_ausgang", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [
    { id: T.alt, funktion_id: "ln_ausgang", titel: "LN pflegen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-24" },
    { id: T.neu, funktion_id: "ln_ausgang", titel: "LN pflegen und prüfen", position: 1, gueltig_ab: "2026-11-25", gueltig_bis: null },
    { id: T.spaet, funktion_id: "ln_ausgang", titel: "LN-Anforderungen senden", position: 2, gueltig_ab: "2026-11-26", gueltig_bis: null },
  ],
  tage: [], vertretung_aktiv: [],
};
const VORRAT = {
  von: "2026-11-23", bis: "2026-11-29", heute: HEUTE,
  traeger: ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"].map((datum) => ({ funktion_id: "ln_ausgang", datum, art: "haupt" })),
  // la ligne de la GF pointe encore l'ANCIEN id (le renommage ne la déplace pas) ; une autre vise une tâche future
  signale: [{ typ: "ln_fehlt", funktion_id: "ln_ausgang", thema_id: T.alt }, { typ: "ln_unterschrift_fehlt", funktion_id: "ln_ausgang", thema_id: T.spaet }],
};
const WELT = { lnFehlt: 3, lnUnterschriftFehlt: [{ id: "ln-77", title: "Baustelle Nord" }] };
const amTag = (d, id) => themenAmTag(BERICHT, d).some((b) => b.themen.some((t) => t.id === id));

beforeEach(() => {
  D.vorratQ = { vorrat: VORRAT, laedt: false, fehler: null, neuLaden: () => {} };
  D.ko = { gelesen: true, todos: [], todoSpeichern: vi.fn(async (t) => ({ id: "neu-1", ...t })) };
});

describe("Wochenvorrat · jours de « In Geplant übernehmen » = jours où la tâche est une tâche du jour", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: WochenVorrat } = await import("../components/WochenVorrat.jsx");
  const html = () => renderToStaticMarkup(<WochenVorrat bericht={BERICHT} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" />);
  const fallLi = (h, id) => { const a = h.slice(h.indexOf(`data-fall="${id}"`)); return a.slice(0, a.indexOf("</li>")); };

  it("le monde : l'ancienne tâche n'est plus une tâche du jour le 25.11. (le TagEditor ignorerait la ligne)", () => {
    expect(amTag("2026-11-24", T.alt)).toBe(true);
    expect(amTag(HEUTE, T.alt)).toBe(false);
    expect(amTag(HEUTE, T.spaet)).toBe(false);
  });

  it("tâche close dans la KW : seulement les jours où elle vaut (23.11., 24.11.), plus aujourd'hui", () => {
    const h = html();
    expect(h, "les faits restent sous l'ancienne tâche cette KW").toContain('<p class="tb-vorrat-thema-titel">LN pflegen</p>');
    const li = fallLi(h, "ln_fehlt:gesamt");
    expect(li).toContain("In Geplant übernehmen");
    for (const d of ["23.11.", "24.11."]) expect(li, d).toContain(d);
    expect(li, "aujourd'hui : la tâche n'y est plus").not.toContain("25.11.");
    expect(li).toContain('data-value="2026-11-24"');
  });

  it("tâche qui n'ouvre qu'après aujourd'hui : aucun jour, pas de « In Geplant übernehmen » ; « Als Aufgabe » reste", () => {
    const li = fallLi(html(), "ln_unterschrift_fehlt:ln-77");
    expect(li).not.toContain("In Geplant übernehmen");
    expect(li).toContain("Als Aufgabe");
  });
});

describe("Wochenvorrat · le geste (miniHooks) part pour un jour où la tâche vaut", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: WochenVorrat } = await import("../components/WochenVorrat.jsx");
  beforeEach(() => { zuruecksetzen(); });
  afterEach(() => {});

  it("par défaut, le dernier jour où la tâche vaut (24.11.), jamais aujourd'hui", async () => {
    const onInGeplant = vi.fn();
    const b = await rendern(<WochenVorrat bericht={BERICHT} heute={HEUTE} datum={HEUTE} welt={WELT} drole="master" onInGeplant={onInGeplant} />, R);
    const li = finden(b, "data-fall", "ln_fehlt:gesamt")[0];
    finden(li, "data-geste", "geplant")[0].props.onClick();
    expect(onInGeplant).toHaveBeenCalledTimes(1);
    const x = onInGeplant.mock.calls[0][0];
    expect([x.datum, x.thema_id]).toEqual(["2026-11-24", T.alt]);
    expect(amTag(x.datum, x.thema_id)).toBe(true);
  });
});
