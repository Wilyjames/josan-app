// ============================================================
//  Z1 · Q2 6.A3 (13.12.2026) — « les objectifs du jour viennent de sa boucle » (clé zwilling:q2_konzept_1213).
//  ① le calcul pur (zieleDesTages) : profil sans boucle, file non lue, écart mesuré, ligne de Geplant, jour futur ;
//  ② Mein Tagesbericht, rendu réel (react-dom/server) : AUS = l'empreinte d'hier (banc auftrag-ansichten, mêmes
//     doubles) même avec les props de la coque ; AN = le bloc dans l'onglet Tag de SON rapport, jamais en lecture,
//     jamais pour le rapport d'un autre, jamais hors Tag. Données inventées.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const D = vi.hoisted(() => ({ editor: [] }));
vi.mock("../hooks.js", () => ({
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useHinweis: () => null,
  useTagSpeichern: () => ({ speichern: () => {} }),
  useTeam: () => ({ team: { personen: [] }, laden: false, fehler: null }),
  useStamm: () => ({ stamm: null }),
}));
vi.mock("../components/TagEditor.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function TagEditor(p) { D.editor.push(p); return ce("div", { "data-tageditor": p.datum, "data-nurlesen": String(p.nurLesen) }, "TagEditor"); } };
});
vi.mock("../components/MeineDaten.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function MeineDaten(p) { return ce("section", { "data-meine-daten": p.id }, "MeineDaten"); } };
});
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => false }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => true }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { Q2_SCHALTER } from "../../zwillingRegler/q2/schalter.js";
import { zieleDesTages, zielZeile, ersteThemaId } from "../../zwillingRegler/q2/zieleDesTages.js";

const HEUTE = "2026-11-24";
D.bericht = {
  profil_id: "p-demo", standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "f1", name: "Disposition", position: 1 }],
  zuordnungen: [{ funktion_id: "f1", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: "t1", funktion_id: "f1", titel: "Touren planen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [],
};
/** Une file lue (sources vides) — et la même avec deux Aufgaben überfällig et une blockiert. */
const LEER = { jetzt: "2026-11-24T08:00:00.000Z", lvAlarm: [], todosUeberfaellig: 0, todosBlockiert: 0, tauschOffen: [], ketteSchritteWartend: [],
  pflichtVorEinsatz: [], dokumentAuffaelligkeiten: [], anforderungUeberfaelligKraftstoff: [], einweisungFehlt: [], abwesenheitOffen: [], lohnAbrechnungUngesehen: 0 };
const WELT = { ...LEER, todosUeberfaellig: 2, todosBlockiert: 1 };
const karte = (k) => { schalterLeserSetzen(k === undefined ? null : () => k); _readFromFuerBank(k === undefined ? {} : k); };   // les deux lecteurs : la carte des modules et schalterAn
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const AN = { ...MODUL, [Q2_SCHALTER]: "an" };
const sha = (x) => createHash("sha256").update(x).digest("hex");
const EMPREINTE_AUS = "61ac52af6e295908ab663577cc5e30a8bdd8e93ba922337eb6cfffb02dff491d";   // banc auftrag-ansichten, onglet Tag

afterEach(() => { karte(undefined); D.editor.length = 0; try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });

describe("① le calcul : les objectifs du jour viennent de la boucle du profil principal", () => {
  it("profil sans boucle → « kein_regelkreis » ; file non lue → « nicht_gemessen » (rien deviné)", () => {
    expect(zieleDesTages({ drole: "", welt: WELT })).toEqual({ stand: "kein_regelkreis" });
    expect(zieleDesTages({ drole: "inexistant", welt: WELT }).stand).toBe("kein_regelkreis");
    const z = zieleDesTages({ drole: "teamleiter", welt: null, bericht: D.bericht, datum: HEUTE, heute: HEUTE });
    expect(z.stand).toBe("nicht_gemessen");
    expect(z.ziele).toBeUndefined();
  });
  it("écart mesuré : l'objectif « blockiert » en écart, les actions de la file, la ligne vers la première tâche du jour", () => {
    const z = zieleDesTages({ drole: "teamleiter", welt: WELT, bericht: D.bericht, datum: HEUTE, heute: HEUTE });
    expect(z.stand).toBe("gemessen");
    expect(z.ziele.map((x) => x.id)).toContain("blockiert_2t");
    expect(z.ziele.find((x) => x.id === "blockiert_2t").faelle).toBeGreaterThan(0);
    expect(z.offen).toBe(z.ziele.length);
    expect(z.aktionen.length).toBeGreaterThan(0);
    expect(z.aktionen.length).toBeLessThanOrEqual(3);
    expect(z.aktionen.map((a) => a.zeile).join("|")).toMatch(/Aufgabe/);
    expect(z.themaId).toBe("t1");
    expect(z.uebernehmbar).toBe(true);
  });
  it("file lue et vide : aucun écart, aucune action — jamais une action inventée", () => {
    const z = zieleDesTages({ drole: "teamleiter", welt: LEER, bericht: D.bericht, datum: HEUTE, heute: HEUTE });
    expect(z.stand).toBe("gemessen");
    expect(z.offen).toBe(0);
    expect(z.aktionen).toEqual([]);
  });
  it("jour futur ou jour sans tâche : rien ne passe dans Geplant", () => {
    expect(zieleDesTages({ drole: "teamleiter", welt: WELT, bericht: D.bericht, datum: "2026-11-30", heute: HEUTE }).uebernehmbar).toBe(false);
    const ohne = { ...D.bericht, zuordnungen: [] };
    expect(ersteThemaId(ohne, HEUTE)).toBe(null);
    expect(zieleDesTages({ drole: "teamleiter", welt: WELT, bericht: ohne, datum: HEUTE, heute: HEUTE }).uebernehmbar).toBe(false);
  });
  it("la ligne : le texte de l'action (sans saut de ligne), le nombre de cas au-delà d'un", () => {
    expect(zielZeile({ text: "Aufgabe\nüberfällig", anzahl: 2 })).toBe("Aufgabe überfällig · 2 Fälle");
    expect(zielZeile({ text: "Aufgabe blockiert", anzahl: 1 })).toBe("Aufgabe blockiert");
    expect(zielZeile({ text: "  " })).toBe("");
  });
});

describe("② Mein Tagesbericht : le bloc « Ziele des Tages »", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const html = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} {...p} />);
  const COQUE = { vorratWelt: WELT, drole: "teamleiter" };

  it("AUS (module seul, clé « aus ») : l'empreinte d'hier, même avec les props de la coque ; aucun geplantZusatz", () => {
    for (const k of [MODUL, { ...MODUL, [Q2_SCHALTER]: "aus" }]) {
      karte(k);
      const h = html(COQUE);
      expect(sha(h)).toBe(EMPREINTE_AUS);
      expect(h).not.toContain("ziele-des-tages");
    }
    expect(D.editor.every((p) => !("geplantZusatz" in p))).toBe(true);
  });
  it("AN : le bloc dans l'onglet Tag de son rapport — objectifs en écart, actions, geste « In Geplant übernehmen »", () => {
    karte(AN);
    const h = html(COQUE);
    expect(h).toContain('data-anker="tagesbericht.ziele-des-tages"');
    expect(h).toContain('data-stand="gemessen"');
    expect(h).toContain("Ziele des Tages");
    expect(h).toContain("aus deinem Regelkreis");
    expect(h).toContain('data-ziel="blockiert_2t"');
    expect(h).toContain('data-geste="ziel-geplant"');
    expect(h).not.toMatch(/<select|type="date"/);
  });
  it("AN sans file lue : l'écran dit « Nicht gemessen » ; profil sans boucle : il le dit aussi", () => {
    karte(AN);
    expect(html({ drole: "teamleiter", vorratWelt: null })).toContain('data-stand="nicht-gemessen"');
    expect(html({ drole: "", vorratWelt: WELT })).toContain('data-stand="kein-regelkreis"');
  });
  it("AN : jamais en lecture, jamais pour le rapport d'un autre, jamais hors onglet Tag", () => {
    karte(AN);
    expect(html({ ...COQUE, nurLesen: true })).not.toContain("ziele-des-tages");
    expect(html({ ...COQUE, profil: "p-autre", nurLesen: true })).not.toContain("ziele-des-tages");
    for (const a of ["kw", "monat", "jahr"]) expect(html({ ...COQUE, ansicht: a })).not.toContain("ziele-des-tages");
  });
});
