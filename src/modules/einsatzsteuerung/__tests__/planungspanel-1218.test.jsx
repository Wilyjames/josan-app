// ============================================================
//  REPRISE 18.12 (fenêtre V2, lot DÉFAUTS) — fix:planungspanel_1218 et fix:ma_suche_ersatz_1218.
//  Constats de lecture D1 (V2-MZ) : ① « Alle übernehmen » continuait après un refus de l'hôte ;
//  ② la porte du Zwilling était retirée puis ré-enregistrée chez l'hôte à CHAQUE rendu ;
//  ③ MQ_SUCHE.blatt était câblé à true.
//  Rendu sans DOM (mod-1111-mini : un clic = l'appel de props.onClick). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("react", async (orig) => (await import("./mod-1111-mini.js")).reactMock(await orig()));
const ZEILEN = [
  { bi: 0, pi: 0, d: 0, datum: "2026-11-16", baustelle: "Baustelle Nord", funktion: "100 SI", vorschlag: "Person A", uebergangen: [], alternativen: [], fakten: {} },
  { bi: 0, pi: 1, d: 1, datum: "2026-11-17", baustelle: "Baustelle Nord", funktion: "150 SA", vorschlag: "Person B", uebergangen: [], alternativen: [], fakten: {} },
  { bi: 0, pi: 2, d: 2, datum: "2026-11-18", baustelle: "Baustelle Nord", funktion: "100 SI", vorschlag: "Person C", uebergangen: [], alternativen: [], fakten: {} },
];
const aufrufe = [];
vi.mock("../../../lib/planung/wochenVorschlag.js", async (orig) => {
  const vrai = await orig();
  return { ...vrai, wochenVorschlag: (o) => { aufrufe.push(o); return { gemessen: true, zeilen: ZEILEN, zahl: { vorgeschlagen: 3, offen: 3, leer: 0 } }; },
    vorschlagGruende: () => [] };
});
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "./mod-1111-mini.js";
import PlanungsPanel from "../components/PlanungsPanel.jsx";
import { alleBisZumErstenNein, planungsPanelFixAn, PLANUNGSPANEL_SCHALTER } from "../planungsPanel1218.js";
import { MQ_SUCHE, suchBlattAn, MA_SUCHE_ERSATZ_SCHALTER } from "../../ma-suche/mq.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { satzAblegen, satzAbholen, satzHoeren } from "../../../lib/planung/satzPost.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from "../../verwaltung/medizinUrteil.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
const week = { tag: "KWt", monday: new Date(2026, 10, 16), blocks: [{ addr: "", rechnr: "", titles: ["Baustelle Nord", "", "", "", "", "", ""], days: leer7(),
  pers: [{ perDay: leer7() }, { perDay: leer7() }, { perDay: leer7() }] }] };
const ctxFuer = () => ({ stammdaten: { mitarbeiter: [] }, sd: { mitarbeiter: [] }, qualis: [], monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "" });
const karte = (k) => schalterLeserSetzen(() => k);

beforeEach(() => { satzAbholen(); zuruecksetzen(); medizinZuruecksetzen(); aufrufe.length = 0; schalterLeserSetzen(null);
  medizinProfilSetzen("einsatzleiter"); medizinRpcSetzen(async (f) => f.map((x) => ({ maId: x.maId, datum: x.datum, planbar: true, gruende: [] }))); });
afterEach(() => { abbauen(); medizinZuruecksetzen(); schalterLeserSetzen(null); });

/** Monte, propose la semaine, clique « Alle übernehmen » ; l'hôte répond `antworten[i]`. */
async function alleKlick(antworten) {
  const gerufen = [];
  const onUebernehmen = async (z, name) => { gerufen.push(name); return antworten[gerufen.length - 1]; };
  const el = <PlanungsPanel week={week} ctxFuer={ctxFuer} onUebernehmen={onUebernehmen} />;
  let r = zeichnen(el);
  await r.anker("planung.woche-vorschlagen")[0].props.onClick(); await ruhe();
  r = zeichnen(el);
  const knopf = r.anker("planung.alle-uebernehmen")[0];
  expect(knopf, "le bouton « Alle übernehmen » existe").toBeTruthy();
  await knopf.props.onClick(); await ruhe();
  r = zeichnen(el);
  return { gerufen, r };
}

describe("fix:planungspanel_1218 · la clé", () => {
  it("AUS par défaut : absente, carte illisible, ≠ « an »", () => {
    expect(PLANUNGSPANEL_SCHALTER).toBe("fix:planungspanel_1218");
    expect(planungsPanelFixAn()).toBe(false);
    karte({ [PLANUNGSPANEL_SCHALTER]: "ja" }); expect(planungsPanelFixAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(planungsPanelFixAn()).toBe(false);
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" }); expect(planungsPanelFixAn()).toBe(true);
  });
});

describe("① « Alle übernehmen » s'arrête au premier refus", () => {
  it("la boucle pure : s'arrête au premier non, n'appelle pas la suite, le dit", async () => {
    const vu = [];
    const e = await alleBisZumErstenNein([1, 2, 3, 4], async (z) => { vu.push(z); return z !== 2; });
    expect(vu).toEqual([1, 2]);
    expect(e).toEqual({ uebernommen: 1, gesamt: 4, abgelehnt: 2 });
    expect(await alleBisZumErstenNein([1, 2], () => true)).toEqual({ uebernommen: 2, gesamt: 2, abgelehnt: null });
    expect(await alleBisZumErstenNein([1, 2], () => { throw new Error("x"); })).toEqual({ uebernommen: 0, gesamt: 2, abgelehnt: 1 });
    expect(await alleBisZumErstenNein(null, () => true)).toEqual({ uebernommen: 0, gesamt: 0, abgelehnt: null });
  });

  it("AN : l'hôte refuse la 2e ligne → la 3e ne part pas, l'écran dit 1 / 3 et nomme la ligne refusée", async () => {
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" });
    const { gerufen, r } = await alleKlick([true, false, true]);
    expect(gerufen).toEqual(["Person A", "Person B"]);
    const hinweis = r.anker("planung.alle-gestoppt");
    expect(hinweis).toHaveLength(1);
    const t = r.text(hinweis[0]);
    expect(t).toMatch(/Angehalten: 1 \/ 3 übernommen\./);
    expect(t).toContain("150 SA → Person B");
    expect(t).toContain("Die folgenden Vorschläge wurden nicht übernommen.");
  });

  it("AN : tout passe → aucun message", async () => {
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" });
    const { gerufen, r } = await alleKlick([true, true, true]);
    expect(gerufen).toEqual(["Person A", "Person B", "Person C"]);
    expect(r.anker("planung.alle-gestoppt")).toHaveLength(0);
  });

  it("AUS : comme hier — les trois lignes partent malgré le refus, aucun message", async () => {
    const { gerufen, r } = await alleKlick([true, false, true]);
    expect(gerufen).toEqual(["Person A", "Person B", "Person C"]);
    expect(r.anker("planung.alle-gestoppt")).toHaveLength(0);
  });
});

describe("② la porte du Zwilling", () => {
  const monte = () => {
    const meldungen = [];
    const el = <PlanungsPanel week={week} ctxFuer={ctxFuer} onZwillingBereit={(tor) => meldungen.push(tor)} />;
    for (let i = 0; i < 4; i++) zeichnen(el);
    return { meldungen, el };
  };

  it("AUS : comme hier — retirée puis ré-enregistrée à chaque rendu", () => {
    const { meldungen } = monte();
    expect(meldungen.filter((m) => typeof m === "function").length).toBe(4);
    expect(meldungen.filter((m) => m === null).length).toBe(3);
  });

  it("AN : enregistrée UNE fois ; retirée au démontage seulement", () => {
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" });
    const { meldungen } = monte();
    expect(meldungen.length).toBe(1);
    expect(typeof meldungen[0]).toBe("function");
    abbauen();
    expect(meldungen).toEqual([meldungen[0], null]);
  });

  it("AN : la porte enregistrée au montage joue le DERNIER état (même brouillon, périmètre de la ligne / du jour)", async () => {
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" });
    const { meldungen, el } = monte();
    meldungen[0]({ bi: 0, d: 2, baustelle: "Baustelle Nord" }); await ruhe();
    expect(aufrufe.at(-1)).toMatchObject({ tage: [2], kaesten: [0] });
    meldungen[0]({ bi: 0, d: null, baustelle: "Baustelle Nord" }); await ruhe();
    expect(aufrufe.at(-1)).toMatchObject({ tage: null, kaesten: [0] });
    const r = zeichnen(el);
    expect(r.anker("planung.vorschlag-umfang").length).toBe(1);
    expect(r.text(r.anker("planung.vorschlag-umfang")[0])).toContain("Baustelle Nord");
  });
});

describe("②bis la phrase de l'Assistent, panneau DÉJÀ monté (satzAbholen)", () => {
  const SATZ = "Plane Baustelle Nord am Montag, 22 bis 6, eine SA";
  const feld = (r) => r.anker("planung.satz-feld").map((k) => k.props.value);

  it("au montage, comme hier : la phrase déposée AVANT est retirée une fois (voulu, concept §9)", () => {
    satzAblegen(SATZ);
    const r = zeichnen(<PlanungsPanel week={week} ctxFuer={ctxFuer} />);
    expect(feld(r)).toEqual([SATZ]);
    expect(satzAbholen()).toBe("");
  });

  it("AN : panneau monté → il lit la phrase déposée ensuite ; la boîte est vide après (un seul retrait)", () => {
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" });
    const el = <PlanungsPanel week={week} ctxFuer={ctxFuer} />;
    expect(feld(zeichnen(el))).toEqual([""]);
    satzAblegen(SATZ);
    const r = zeichnen(el);
    expect(feld(r)).toEqual([SATZ]);
    expect(r.anker("planung.satz-antwort").length).toBe(1);
    expect(satzAbholen()).toBe("");
  });

  it("AN : deux panneaux montés → un seul la retire, jamais deux", () => {
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" });
    const el = <>{[<PlanungsPanel key="a" week={week} ctxFuer={ctxFuer} />, <PlanungsPanel key="b" week={week} ctxFuer={ctxFuer} />]}</>;
    zeichnen(el);
    satzAblegen(SATZ);
    const werte = feld(zeichnen(el));
    expect(werte.filter((v) => v === SATZ)).toHaveLength(1);
    expect(werte.filter((v) => v === "")).toHaveLength(1);
  });

  it("AN : démonté → plus inscrit ; la phrase attend le montage suivant", () => {
    karte({ [PLANUNGSPANEL_SCHALTER]: "an" });
    zeichnen(<PlanungsPanel week={week} ctxFuer={ctxFuer} />);
    abbauen();
    satzAblegen(SATZ);
    expect(satzAbholen()).toBe(SATZ);
  });

  it("AUS : comme hier — le panneau monté ne la voit pas, elle reste dans la boîte", () => {
    const el = <PlanungsPanel week={week} ctxFuer={ctxFuer} />;
    zeichnen(el);
    satzAblegen(SATZ);
    expect(feld(zeichnen(el))).toEqual([""]);
    expect(satzAbholen()).toBe(SATZ);
  });

  it("satzHoeren : la désinscription tient ; un auditeur qui lève ne casse pas le dépôt", () => {
    let n = 0; const weg = satzHoeren(() => { n += 1; });
    const boese = satzHoeren(() => { throw new Error("x"); });
    expect(satzAblegen("eins")).toBe(true); expect(n).toBe(1);
    weg(); boese(); satzAblegen("zwei"); expect(n).toBe(1);
    expect(satzAbholen()).toBe("zwei");
    expect(satzHoeren(null)()).toBeUndefined();
  });
});

describe("③ fix:ma_suche_ersatz_1218 · MQ_SUCHE.blatt sous une clé, livrée AUS", () => {
  it("AUS (absente, carte illisible, toute valeur ≠ « an ») → true : la feuille, comme hier", () => {
    expect(MA_SUCHE_ERSATZ_SCHALTER).toBe("fix:ma_suche_ersatz_1218");
    expect(MQ_SUCHE.blatt).toBe(true); expect(suchBlattAn()).toBe(true);
    karte({}); expect(MQ_SUCHE.blatt).toBe(true);
    karte({ [MA_SUCHE_ERSATZ_SCHALTER]: "aus" }); expect(MQ_SUCHE.blatt).toBe(true);
    karte({ [MA_SUCHE_ERSATZ_SCHALTER]: "ein" }); expect(MQ_SUCHE.blatt).toBe(true);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(MQ_SUCHE.blatt).toBe(true);
  });
  it("AN → false : le Tor monte le repli MaSearch", () => {
    karte({ [MA_SUCHE_ERSATZ_SCHALTER]: "an" });
    expect(MQ_SUCHE.blatt).toBe(false);
  });
  it("l'objet reste gelé : personne ne le recâble à la main", () => {
    expect(Object.isFrozen(MQ_SUCHE)).toBe(true);
    expect(() => { "use strict"; MQ_SUCHE.blatt = false; }).toThrow();
  });
});
