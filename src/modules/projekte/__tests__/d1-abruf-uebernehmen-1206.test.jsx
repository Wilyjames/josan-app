// ============================================================
//  M10 (06.12) · BRANCHEMENT D1 — « Übernehmen » dans AbrufVorschlaege (banc d'écran, miniHooks comme b3-tracker-parameter).
//  La Leitung confirme : la porte existante (onLos) reçoit l'updater IDEMPOTENT abrufHinzufuegen ; deux clics = un Abruf ;
//  une ligne « zuzuordnen » ne part qu'avec une position choisie ; un LN retiré après la confirmation est signalé et le Los ne
//  change pas. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

let DOKS = [];
vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: DOKS }) }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {   // 10.12 (Wortlaut 459) : le <select> natif est devenu JosanWahl — réduite à son contrat (value, onChange, aria-label), comme le banc du lot S
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
vi.mock("../../gemeinsam/LinienIcon.jsx", () => ({ default: (p) => ({ type: "icon-temoin", props: p }) }));
const R = await import("react");
const { default: AbrufVorschlaege } = await import("../components/AbrufVorschlaege.jsx");

const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
const POS = [{ nr: "01.01.0010", kurztext: "[h] Einsatz SiAufsicht" }, { nr: "01.01.0020", kurztext: "[ZSS] Zulage" }, { nr: "01.02.0010", kurztext: "[h] Einsatz SiPersonal" }];
const zeile = (o) => ({ nr: "1", name: "Person A (erfunden)", datumLang: "16.", tag: "MI", von: "07:00", bis: "16:00", pause: "30", taetigkeit: "C", svs: "8,5", nz: null, fz: null, ...o });
const FREIGABE = { art: "freigabe", am: "2026-12-17T09:30:00.000Z", von: "P-LN-Manager (erfunden)", version: 1 };
const dok = (o = {}) => ({ id: "dok-u-1", wurzel: "dok-u-1", version: 1, vorlage: "LNW-INFRAGO", zustand: "freigegeben", lnProjekt: "p-u", lnNummer: "X-2026-0201",
  tabellen: { blatt1: [zeile(), zeile({ name: "Person B (erfunden)", taetigkeit: "K", svs: "9" })] }, entscheidungen: [FREIGABE], ...o });
const projekt = (abrufe = []) => ({ id: "p-u", lose: [{ id: "los-u", positionen: POS, abrufe }] });

let updater = [];
const el = (p) => <AbrufVorschlaege projekt={p} losId="los-u" positionen={POS} onLos={async (fn) => { updater.push(fn); return true; }} />;
beforeEach(() => { zuruecksetzen(); updater = []; DOKS = [dok()]; });

describe("D1 branché · Übernehmen", () => {
  it("un clic : la porte reçoit un updater qui ajoute UN Abruf (lignes avec position) ; appliqué deux fois : toujours un", async () => {
    const p = projekt();
    const b = await rendern(el(p), R);
    const knopf = finden(b, "data-testid", "lv-abruf-uebernehmen-X-2026-0201")[0];
    expect(knopf.props.disabled).toBe(false);
    await knopf.props.onClick(); await ruhe();
    expect(updater).toHaveLength(1);
    const los1 = updater[0](p.lose[0]);
    expect(los1.abrufe).toHaveLength(1);
    expect(los1.abrufe[0]).toMatchObject({ ln: "X-2026-0201", ausLn: { dokId: "dok-u-1", version: 1 } });
    expect(Object.keys(los1.abrufe[0].mengen)).not.toContain("null");
    expect(updater[0](los1)).toBe(los1);   // idempotent : même LN-Nr. → le Los rendu tel quel
  });
  it("la ligne « zuzuordnen » (lettre K) ne part qu'avec une position choisie", async () => {
    const p = projekt();
    let b = await rendern(el(p), R);
    const avant = await (async () => { await finden(b, "data-testid", "lv-abruf-uebernehmen-X-2026-0201")[0].props.onClick(); await ruhe(); return updater.pop()(p.lose[0]).abrufe[0].mengen; })();
    expect(avant["01.02.0010"]).toBeUndefined();
    zuruecksetzen();
    b = await rendern(el(p), R);
    const wahl = finden(b, "aria-label", "Position wählen X-2026-0201");
    expect(wahl).toHaveLength(1);
    wahl[0].props.onChange({ target: { value: "01.02.0010" } });
    b = await rendern(el(p), R);
    await finden(b, "data-testid", "lv-abruf-uebernehmen-X-2026-0201")[0].props.onClick(); await ruhe();
    const nachher = updater.pop()(p.lose[0]).abrufe[0].mengen;
    expect(nachher["01.02.0010"]).toBe(9);
    expect(nachher["01.01.0010"]).toBe(avant["01.01.0010"]);
  });
  it("aucun document libéré : le composant ne rend rien", async () => {
    DOKS = [dok({ zustand: "entwurf", entscheidungen: [] })];
    expect(await rendern(el(projekt()), R)).toBe(null);
  });
  it("LN confirmé puis retiré : signalé, aucune proposition, rien n'est envoyé à la porte", async () => {
    const p = projekt([{ ln: "X-2026-0201", rechnungNr: "", datum: null, mengen: { "01.01.0010": 8.5 }, ausLn: { dokId: "dok-u-1", version: 1 } }]);
    DOKS = [];
    const b = await rendern(el(p), R);
    const hin = finden(b, "data-testid", "lv-abruf-abweichung");
    expect(hin).toHaveLength(1);
    expect(text(hin[0])).toContain("X-2026-0201");
    expect(finden(b, "data-testid", "lv-abruf-vorschlaege")).toHaveLength(0);
    expect(updater).toHaveLength(0);
  });
});
