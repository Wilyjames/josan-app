// ============================================================
//  M40-W2 (06.12) · D1 RENDU — décision M3 09:57Z sur V7 : rien ne part de côté sans le dire.
//  Une ligne sans position (lettre K, « zuzuordnen ») est ANNONCÉE sous la liste (« … ohne Zuordnung — wird nicht übernommen »),
//  « Übernehmen » reste actif et son libellé dit le nombre RÉELLEMENT repris (« n von m übernehmen ») ; ce nombre est celui
//  des lignes que l'updater envoie à la porte. Une position choisie : l'avis tombe, le libellé redevient « Übernehmen », et le
//  libellé choisi est redit EN ENTIER sous le select (V2). DONNÉES INVENTÉES (même monde que d1-abruf-uebernehmen-1206).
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
const LANG = "[St] Schutzhaltsignal (Sh 2), außer/in Betrieb setzen";
const POS = [{ nr: "01.01.0010", kurztext: "[h] Einsatz SiAufsicht" }, { nr: "01.01.0020", kurztext: "[ZSS] Zulage" }, { nr: "03.01.0040", kurztext: LANG }];
const zeile = (o) => ({ nr: "1", name: "Person A (erfunden)", datumLang: "16.", tag: "MI", von: "07:00", bis: "16:00", pause: "30", taetigkeit: "C", svs: "8,5", nz: null, fz: null, ...o });
const FREIGABE = { art: "freigabe", am: "2026-12-17T09:30:00.000Z", von: "P-LN-Manager (erfunden)", version: 1 };
const dok = (blatt, o = {}) => ({ id: "dok-r-1", wurzel: "dok-r-1", version: 1, vorlage: "LNW-INFRAGO", zustand: "freigegeben", lnProjekt: "p-r", lnNummer: "X-2026-0301",
  tabellen: { blatt1: blatt }, entscheidungen: [FREIGABE], ...o });
const MIT_K = [zeile(), zeile({ name: "Person B (erfunden)", taetigkeit: "K", svs: "9" })];
const projekt = () => ({ id: "p-r", lose: [{ id: "los-r", positionen: POS, abrufe: [] }] });
const LN = "X-2026-0301";

let updater = [];
const el = (p) => <AbrufVorschlaege projekt={p} losId="los-r" positionen={POS} onLos={async (fn) => { updater.push(fn); return true; }} />;
const zeilen = (b) => finden(b, "data-testid", (v) => typeof v === "string" && v.startsWith(`lv-abruf-zeile-${LN}-`));
const offenZeilen = (b) => zeilen(b).filter((z) => finden(z, "aria-label", `Position wählen ${LN}`).length > 0);
const knopf = (b) => finden(b, "data-testid", `lv-abruf-uebernehmen-${LN}`)[0];
beforeEach(() => { zuruecksetzen(); updater = []; DOKS = [dok(MIT_K)]; });

describe("D1 rendu · V7 : une ligne sans position est annoncée, le bouton dit ce qui part", () => {
  it("ligne K sans position : avis visible, bouton actif « n von m übernehmen », n = lignes réellement envoyées à la porte", async () => {
    const p = projekt();
    const b = await rendern(el(p), R);
    const alle = zeilen(b).length, offen = offenZeilen(b).length;
    expect(offen).toBe(1);
    expect(alle).toBeGreaterThan(offen);
    const hin = finden(b, "data-testid", `lv-abruf-offen-${LN}`);
    expect(hin).toHaveLength(1);
    expect(hin[0].props.role).toBe("status");
    expect(text(hin[0])).toBe("1 Position ohne Zuordnung — wird nicht übernommen");
    const k = knopf(b);
    expect(k.props.disabled).toBe(false);
    expect(text(k)).toBe(`${alle - offen} von ${alle} übernehmen`);
    await k.props.onClick(); await ruhe();
    const mengen = updater.pop()(p.lose[0]).abrufe[0].mengen;
    // chaque ligne reprise a une position distincte dans ce LN : autant de positions que le libellé l'annonce
    expect(Object.keys(mengen)).toHaveLength(alle - offen);
    expect(mengen["03.01.0040"]).toBeUndefined();
  });
  it("position choisie : l'avis tombe, « Übernehmen » seul, le libellé choisi redit en entier, la ligne part", async () => {
    const p = projekt();
    let b = await rendern(el(p), R);
    finden(b, "aria-label", `Position wählen ${LN}`)[0].props.onChange({ target: { value: "03.01.0040" } });
    b = await rendern(el(p), R);
    expect(finden(b, "data-testid", `lv-abruf-offen-${LN}`)).toHaveLength(0);
    expect(text(knopf(b))).toBe("Übernehmen");
    const gew = finden(b, "data-testid", (v) => typeof v === "string" && v.startsWith(`lv-abruf-gewaehlt-${LN}-`));
    expect(gew).toHaveLength(1);
    expect(text(gew[0])).toBe(`→ 03.01.0040 · ${LANG}`);
    await knopf(b).props.onClick(); await ruhe();
    expect(updater.pop()(p.lose[0]).abrufe[0].mengen["03.01.0040"]).toBe(9);
  });
  it("LN sans ligne K : ni avis ni compte, « Übernehmen »", async () => {
    DOKS = [dok([zeile()])];
    const b = await rendern(el(projekt()), R);
    expect(offenZeilen(b)).toHaveLength(0);
    expect(finden(b, "data-testid", `lv-abruf-offen-${LN}`)).toHaveLength(0);
    expect(text(knopf(b))).toBe("Übernehmen");
  });
  it("seulement des lignes sans position : bouton éteint (rien ne partirait), avis au pluriel si plusieurs", async () => {
    DOKS = [dok([zeile({ taetigkeit: "K" }), zeile({ nr: "2", name: "Person B (erfunden)", taetigkeit: "K", svs: "9" })])];
    const b = await rendern(el(projekt()), R);
    const offen = offenZeilen(b).length;
    expect(offen).toBeGreaterThan(0);
    expect(knopf(b).props.disabled).toBe(true);
    expect(text(knopf(b))).toBe("Übernehmen");
    const hin = text(finden(b, "data-testid", `lv-abruf-offen-${LN}`)[0]);
    expect(hin).toBe(offen === 1 ? "1 Position ohne Zuordnung — wird nicht übernommen" : `${offen} Positionen ohne Zuordnung — werden nicht übernommen`);
  });
});
