// ============================================================
//  ZWILLING · EINEN REGLER TESTEN (M9, 01.12) — src/lib/zwilling/reglerSimulation.js, banc PUR (cas inventés).
//   ① contrat : stichtag obligatoire ; aucune horloge dans le module ; même réglage = différence nulle ;
//   ② niveaux : défaut global plafonné à 1 (R5) ; 2/3 par élément ; fermeture au niveau 3 = fermée seule, relais, « hoch » ;
//   ③ garde-fous : paie = 0 (ni proposé, ni suivie), « plan » et autres ≤ 1 (« geschuetzt »), schutz_extra ;
//   ④ escalade : un palier par jour ouvré, compté sur les rappels faits ; sans remplaçant (kein_empfaenger) = on monte ;
//      Einspruch = arrêt ; « nein » sur une fermeture = l'étape RESTE ouverte, reproposée sur fait nouveau, arrêtée par
//      nicht_mehr_verfolgen (motor-3 A) ; motor-3 H : en mode test un rappel de niveau 1 bloque, « würde läuten » compté ;
//      cible motor-3 C : plafond par destinataire et par jour ; palier GF plus grand que le plafond du passage = sonne seul ;
//      le rapport sépare « würde vorgeschlagen » (niveau 1) des cloches sonnées ;
//   ⑤ plafonds par passage (destinataires ; GF = plusieurs) ; ⑥ niveau 2 : Einspruch et délai ;
//   ⑦ démarrage (niveau 2) ; proposition née avant le départ ignorée ; ⑧ mode test « à blanc » (niveau 1 compté fait) ; ⑨ fuseau.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { simuliereEinstellung, rejoue, stufeVon, einstellungVon, STANDARD, berlinTag, berlinMitternacht } from "../reglerSimulation.js";

const STICHTAG = "2026-11-30";
const VON = "2026-11-02";
const tage = (von, bis) => { const r = []; for (let d = von; d <= bis; d = new Date(Date.parse(d) + 86_400_000).toISOString().slice(0, 10)) r.push(d); return r; };
const ALLE = tage(VON, STICHTAG);
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** un historique de base : deux Abläufe, deux fonctions couvertes, sans remplaçant en verwaltung les mercredis */
function basis(extra = {}) {
  return {
    format: 1, stichtag: STICHTAG, von: VON, tage: 28,
    einstellungen: { version: 1, werte: { ...STANDARD, testmodus: false } },
    stufen: [],
    ablaeufe: [
      { id: "arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", frist_werktage: 1 }] },
      { id: "lohn_monat", schritte: [{ nr: 1, funktion_id: "verwaltung", frist_werktage: 2 }] },
      { id: "rechnung_folge", schritte: [{ nr: 1, funktion_id: "verwaltung", frist_werktage: 1 }] },
    ],
    schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null,
      "ablauf:lohn_monat": "paie", "schritt:lohn_monat#1": "paie", "ablauf:rechnung_folge": "kunde", "schritt:rechnung_folge#1": "kunde",
      "signal:glocke:arbeitsunfall": null },
    feiertage: [],
    funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }],
    gf_anzahl: 2,
    vorschlaege: [], vorgaenge: [], aktionen: [], dossiers: [],
    ...extra,
  };
}
const E = (werte = {}, stufen = []) => ({ werte: { ...STANDARD, testmodus: false, ...werte }, stufen });
/** des lignes de niveau sur l'Ablauf (R5 : 2/3 s'ouvrent élément par élément) */
const S = (ablauf, o) => Object.entries(o).map(([aktion, stufe]) => ({ art: "ablauf", element: ablauf, aktion, stufe }));
/** une étape observée au dossier, ouverte à `auf`, dont le fait (étape faite) est vu à `zu` (fermeture calculée) */
function dossierSchritt(i, ablauf, nr, auf, zu, anlass = `d${i}`) {
  const id = uid(100 + i);
  const v = { id, ablauf_id: ablauf, nr, anlass, signal: null, herkunft: "dossier", funktion_id: null, traeger_da: true,
    frist: auf.slice(0, 10), eroeffnet_am: auf, stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null };
  const a = zu ? [{ id: uid(500 + i), schluessel: `sim:schliessen:vorgang:${id}`, aktion: "schliessen", vorgang_id: id, vorschlag_id: null, ablauf_id: ablauf,
    nr, signal: null, palier: null, grund: "erledigt", stufe: 1, simuliert: true, zustand: "simuliert", erstellt_am: zu, erledigt_am: null, durch_motor: false, durch_mensch: false }] : [];
  return { v, a };
}
const sim = (v, alt, neu, o = {}) => simuliereEinstellung(v, alt, neu, { stichtag: STICHTAG, ...o });

describe("ZWILLING · simuliereEinstellung — contrat", () => {
  it("① stichtag obligatoire ; aucune horloge ; même réglage = différence nulle", () => {
    expect(() => simuliereEinstellung(basis(), E(), E(), {})).toThrow(/stichtag/);
    const src = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/reglerSimulation.js"), "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/Date\.now|new Date\(\)|performance\.now|import\s/);
    const { v, a } = dossierSchritt(1, "arbeitsunfall", 1, "2026-11-03T08:00:00Z", "2026-11-04T08:00:00Z");
    const r = sim(basis({ vorgaenge: [v], aktionen: a }), E(), E());
    const nullen = (o) => Object.values(o).every((x) => (typeof x === "number" ? x === 0 : nullen(x)));
    expect(nullen(r.differenz)).toBe(true);
    expect(r.geaendert).toEqual([]);
    expect(r.stufen).toEqual({ hoch: [], runter: [], geschuetzt: [] });
    expect(berlinTag(berlinMitternacht("2026-11-30"))).toBe("2026-11-30");
    expect(berlinTag(berlinMitternacht("2026-11-30") - 1)).toBe("2026-11-29");
  });
});

describe("ZWILLING · niveaux", () => {
  it("② défaut 1 : fermeture proposée ; schliessen 3 + weitergeben 3 : fermée seule, relais, cloche ; liste « hoch »", () => {
    const { v, a } = dossierSchritt(1, "arbeitsunfall", 1, "2026-11-03T08:00:00Z", "2026-11-04T08:00:00Z");
    const vl = basis({ vorgaenge: [v], aktionen: a });
    expect(stufeVon(vl, einstellungVon(vl, E({ stufen_standard: { schliessen: 3 } })), { aktion: "schliessen", ablauf: "arbeitsunfall", nr: 1 }).stufe).toBe(1);   // R5
    const r = sim(vl, E(), E({}, S("arbeitsunfall", { schliessen: 3, weitergeben: 3 })));
    expect(r.alt.pro_aktion.schliessen.vorgeschlagen).toBe(1);
    expect(r.alt.schritte.auto_geschlossen).toBe(0);
    expect(r.neu.schritte.auto_geschlossen).toBe(1);
    expect(r.neu.pro_aktion.weitergeben.ausgefuehrt).toBe(1);
    expect(r.neu.glocken.pro_art.weitergeben).toBe(1);
    expect(r.neu.glocken.pro_funktion).toMatchObject({ verwaltung: 1 });
    expect(r.differenz.schritte.auto_geschlossen).toBe(1);
    expect(r.differenz.pro_aktion.schliessen.vorgeschlagen).toBe(-1);
    expect(r.stufen.hoch).toContainEqual({ art: "schritt", element: "arbeitsunfall#1", aktion: "schliessen", alt: 1, neu: 3, schutz: null });
    expect(r.stufen.hoch.some((x) => x.element.startsWith("lohn_monat") || x.element.startsWith("rechnung_folge"))).toBe(false);
    expect(r.geaendert.find((g) => g.aktion === "schliessen")).toMatchObject({ alt: "vorgeschlagen", neu: "ausgefuehrt", stufe_alt: 1, stufe_neu: 3 });
  });

  it("③ garde-fous : paie = 0 (rien) ; kunde ≤ 1 (« geschuetzt ») ; une ligne demandée à 3 reste à 1 ; schutz_extra", () => {
    const vl = basis();
    const neu = E({}, [{ art: "ablauf", element: "lohn_monat", aktion: "alle", stufe: 3 }, ...S("arbeitsunfall", { alle: 3 })]);
    const e = einstellungVon(vl, { ...neu, stufen: [...neu.stufen, { art: "ablauf", element: "rechnung_folge", aktion: "alle", stufe: 3 }] });
    expect(e.stufen.find((z) => z.element === "rechnung_folge")).toMatchObject({ stufe: 1, gewollt: 3, schutz: "kunde" });
    expect(e.stufen.find((z) => z.element === "lohn_monat")).toMatchObject({ stufe: 0, gewollt: 3, schutz: "paie" });
    expect(stufeVon(vl, e, { aktion: "schliessen", ablauf: "lohn_monat", nr: 1 })).toMatchObject({ stufe: 0, schutz: "paie" });
    expect(stufeVon(vl, e, { aktion: "schliessen", ablauf: "rechnung_folge", nr: 1 })).toMatchObject({ stufe: 1, schutz: "kunde" });
    expect(stufeVon(vl, e, { aktion: "schliessen", ablauf: "arbeitsunfall", nr: 1 })).toMatchObject({ stufe: 3, schutz: null });
    expect(stufeVon(vl, e, { aktion: "schliessen", ablauf: "arbeitsunfall", nr: 1 }, { stufenSchalter: false }).stufe).toBe(1);
    const plan = { ...vl, schutz: { ...vl.schutz, "ablauf:wochenplan_versand": "plan", "schritt:wochenplan_versand#1": "plan" } };
    expect(stufeVon(plan, einstellungVon(plan, E({}, S("wochenplan_versand", { alle: 3 }))), { aktion: "schliessen", ablauf: "wochenplan_versand", nr: 1 }))
      .toMatchObject({ stufe: 1, schutz: "plan" });
    const extra = einstellungVon(vl, E({ ...neu.werte, schutz_extra: ["arbeitsunfall#2"] }));
    expect(stufeVon(vl, extra, { aktion: "weitergeben", ablauf: "arbeitsunfall", nr: 2 })).toMatchObject({ stufe: 1, schutz: "extra" });
    // dans le rejeu : une étape de paie vue faite ne produit AUCUN geste ; un garde-fou client est proposé seulement
    const l = dossierSchritt(1, "lohn_monat", 1, "2026-11-03T08:00:00Z", "2026-11-05T08:00:00Z");
    const k = dossierSchritt(2, "rechnung_folge", 1, "2026-11-03T08:00:00Z", "2026-11-05T08:00:00Z");
    const r = sim(basis({ vorgaenge: [l.v, k.v], aktionen: [...l.a, ...k.a] }), E(), neu);
    expect(r.aktionen.neu.filter((x) => x.ablauf_id === "lohn_monat")).toEqual([]);   // pas même suivie : aucun geste
    expect(r.neu.schritte.geoeffnet).toBe(1);   // seule l'étape client est suivie
    expect(r.aktionen.neu.filter((x) => x.ablauf_id === "rechnung_folge" && x.aktion === "schliessen").map((x) => [x.stufe, x.zustand]))
      .toEqual([[1, "vorgeschlagen"]]);
    expect(r.stufen.geschuetzt.some((x) => x.element === "lohn_monat" && x.neu === 0)).toBe(true);
  });
});

describe("ZWILLING · escalade et plafonds", () => {
  const ueberfaellig = (n, ablauf = "arbeitsunfall", nr = 2) => Array.from({ length: n }, (_, i) => ({
    id: uid(300 + i), ablauf_id: ablauf, nr, anlass: `u${i}`, signal: null, herkunft: "dossier", funktion_id: "verwaltung", traeger_da: true,
    frist: "2026-11-09", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null }));

  it("④ un palier par jour ouvré, compté sur les rappels faits ; sans remplaçant : kein_empfaenger et on monte", () => {
    const vl = basis({ vorgaenge: ueberfaellig(1) });
    const r = rejoue(vl, E({}, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    const er = r.aktionen.filter((a) => a.aktion === "erinnern");
    expect(er.map((a) => [a.palier, a.zustand])).toEqual([[1, "ausgefuehrt"], [2, "ausgefuehrt"], [3, "ausgefuehrt"], [4, "ausgefuehrt"]]);
    expect(new Set(er.map((a) => berlinTag(Date.parse(a.erstellt_am)))).size).toBe(4);   // un par jour
    expect(r.summe.glocken.pro_palier).toEqual({ 1: 1, 2: 1, 3: 1, 4: 1 });
    expect(r.summe.glocken.empfaenger).toBe(5);   // palier 4 : deux comptes de la GF
    const ohne = basis({ vorgaenge: ueberfaellig(1), funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] },
      { id: "verwaltung", ohne_traeger: [], ohne_vertretung: ALLE }] });
    const r2 = rejoue(ohne, E({}, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    expect(r2.aktionen.filter((a) => a.aktion === "erinnern").map((a) => [a.palier, a.zustand]))
      .toEqual([[1, "ausgefuehrt"], [2, "kein_empfaenger"], [3, "ausgefuehrt"], [4, "ausgefuehrt"]]);
    expect(r2.summe.glocken.empfaenger).toBe(4);
    // au niveau 1, le rappel proposé bloque la montée
    const r3 = rejoue(vl, E(), { stichtag: STICHTAG });
    expect(r3.aktionen.filter((a) => a.aktion === "erinnern").map((a) => [a.palier, a.zustand])).toEqual([[1, "vorgeschlagen"]]);
  });

  it("④ bis Einspruch (niveau 2) sur le rappel 1 : plus aucun palier", () => {
    const vg = ueberfaellig(1);
    const vl = basis({ vorgaenge: vg, aktionen: [{ id: uid(900), schluessel: `erinnern:${vg[0].id}:1`, aktion: "erinnern", vorgang_id: vg[0].id, ablauf_id: "arbeitsunfall",
      nr: 2, palier: 1, stufe: 2, simuliert: false, zustand: "eingespruch", erstellt_am: "2026-11-09T07:00:00Z", erledigt_am: "2026-11-09T09:00:00Z", durch_mensch: true, durch_motor: false }] });
    const r = rejoue(vl, E({}, S("arbeitsunfall", { erinnern: 2 })), { stichtag: STICHTAG });
    expect(r.aktionen.filter((a) => a.aktion === "erinnern").map((a) => [a.palier, a.zustand])).toEqual([[1, "eingespruch"]]);
    expect(r.summe.blockiert.einspruch).toBe(1);
  });

  it("⑤ plafond par passage en destinataires : 12 retards, 3 cloches au plus par passage, le reste attend", () => {
    const vl = basis({ vorgaenge: ueberfaellig(12) });
    const r = rejoue(vl, E({ max_glocken_pro_lauf: 3 }, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    const proPassage = new Map();
    for (const a of r.aktionen) if (a.zustand === "ausgefuehrt") proPassage.set(a.erledigt_am, (proPassage.get(a.erledigt_am) || 0) + 1);   // M9 (01.12) gleichlauf motor-3 C : le palier 4 (toute la GF) = UNE unité, comme netz_motor_ticken ⓖ (hier : 2, les deux comptes de la GF)
    expect(Math.max(...proPassage.values())).toBeLessThanOrEqual(3);
    expect(r.summe.blockiert.gekappt).toBeGreaterThan(0);
    expect(r.summe.glocken.pro_palier[1]).toBe(12);   // tous finissent par sonner
  });

  it("⑤ bis cible motor-3 C : 3 cloches au plus par destinataire et par jour ; la GF (2) plus grande que le plafond (1) sonne seule", () => {
    const vl = basis({ vorgaenge: ueberfaellig(4) });
    const r = rejoue(vl, E({ max_glocken_pro_lauf: 25 }, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    const p1 = r.aktionen.filter((a) => a.aktion === "erinnern" && a.palier === 1);
    const tage = p1.map((a) => berlinTag(Date.parse(a.erledigt_am)));
    expect(tage.filter((t) => t === tage[0])).toHaveLength(3);   // le porteur de verwaltung : 3 le premier jour, le 4e le lendemain
    expect(r.summe.blockiert.pro_empfaenger).toBeGreaterThan(0);
    const g = rejoue(basis({ vorgaenge: ueberfaellig(1) }), E({ max_glocken_pro_lauf: 1 }, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    expect(g.aktionen.find((a) => a.palier === 4)).toMatchObject({ zustand: "ausgefuehrt", empfaenger: 2 });
  });

  it("⑤ ter le rapport sépare « würde vorgeschlagen » (niveau 1) des cloches sonnées", () => {
    const vl = basis({ vorgaenge: ueberfaellig(1) });
    const r = simuliereEinstellung(vl, E(), E({}, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    expect(r.alt).toMatchObject({ wuerde_vorgeschlagen: 1, gelaeutet: 0 });
    expect(r.neu).toMatchObject({ wuerde_vorgeschlagen: 0, gelaeutet: 5 });
    const t = rejoue(vl, E({ testmodus: true }), { stichtag: STICHTAG });   // mode test, niveau 1 : « würde vorgeschlagen », aucune cloche simulée
    expect(t.summe).toMatchObject({ wuerde_vorgeschlagen: 1, gelaeutet: 0, wuerde_laeuten: 0 });   // M9 (01.12) gleichlauf motor-3 H : le rappel simulé de niveau 1 bloque la montée (hier : 4, l'échelle montait sans humain)
    expect(t.summe.glocken.simuliert).toBe(0);
    const t3 = rejoue(vl, E({ testmodus: true }, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });   // niveau 3 en mode test : « würde läuten » = destinataires (palier 4 : la GF de 2)
    expect(t3.summe).toMatchObject({ wuerde_vorgeschlagen: 0, gelaeutet: 0, wuerde_laeuten: 5 });
    expect(rejoue(vl, E({ testmodus: true }, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG, stufenSchalter: false }).summe.wuerde_laeuten).toBe(5);   // la simulation ne lit pas la clé stufen
  });
  it("⑤ quater (netz-steuerung-4 (9)) : le rapport MONTRE le régime de la GF pendant un arriéré — cloches par jour, jours, jours à la limite", () => {
    const vl = basis({ vorgaenge: ueberfaellig(6) });
    const r = rejoue(vl, E({ max_glocken_pro_lauf: 25 }, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    const p4 = r.aktionen.filter((a) => a.palier === 4 && a.zustand === "ausgefuehrt").map((a) => berlinTag(Date.parse(a.erledigt_am)));
    const proTag = new Map(); for (const t of p4) proTag.set(t, (proTag.get(t) || 0) + 1);
    expect(p4).toHaveLength(6);
    expect(r.summe.glocken.gf).toEqual({ tage: proTag.size, max_pro_tag: 3, tage_am_limit: [...proTag.values()].filter((n) => n >= 3).length, limit: 3 });
    expect(r.summe.glocken.gf.tage_am_limit).toBeGreaterThan(0);   // 3 cloches par jour à la GF, en continu
    const t = rejoue(vl, E({ testmodus: true, max_glocken_pro_lauf: 25 }, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });   // mode test : « würde läuten »
    expect(t.summe.glocken.gf.max_pro_tag).toBe(3);
    expect(rejoue(basis({ paie: { vorschlaege: 2, vorgaenge: 1, aktionen: 0 } }), E(), { stichtag: STICHTAG }).summe.lohn_nur_gezaehlt).toBe(3);   // (1) : la paie en compte
  });
});

describe("ZWILLING · niveau 2, démarrage, mode test, fuseau", () => {
  it("⑥ bis « nein » sur une fermeture proposée : l'étape reste ouverte et suivie, l'escalade continue (cible motor-3 A)", () => {
    const { v, a } = dossierSchritt(1, "arbeitsunfall", 1, "2026-11-03T08:00:00Z", "2026-11-04T08:00:00Z");
    const nein = { id: uid(902), schluessel: `schliessen:vorgang:${v.id}`, aktion: "schliessen", vorgang_id: v.id, ablauf_id: "arbeitsunfall", nr: 1,
      stufe: 1, zustand: "abgelehnt", erstellt_am: "2026-11-04T08:00:00Z", erledigt_am: "2026-11-04T10:00:00Z", durch_mensch: true, durch_motor: false };
    const r = rejoue(basis({ vorgaenge: [v], aktionen: [...a, nein] }), E({}, S("arbeitsunfall", { erinnern: 3 })), { stichtag: STICHTAG });
    expect(r.aktionen.filter((x) => x.aktion === "schliessen").map((x) => x.zustand)).toEqual(["abgelehnt"]);   // pas reproposée sans fait nouveau
    expect(r.aktionen.filter((x) => x.aktion === "erinnern").map((x) => x.palier)).toEqual([1, 2, 3, 4]);
    expect(r.summe.schritte).toMatchObject({ mensch_geschlossen: 0, offen_am_ende: 1 });
  });

  it("⑥ ter (motor-3 A) fermeture reproposée sur le fait nouveau (:1) ; nicht_mehr_verfolgen ferme l'étape et fait tomber ses gestes", () => {
    const { v } = dossierSchritt(1, "arbeitsunfall", 1, "2026-11-03T08:00:00Z", null);
    const z = (o) => ({ vorgang_id: v.id, ablauf_id: "arbeitsunfall", nr: 1, aktion: "schliessen", stufe: 1, simuliert: false, durch_motor: false, ...o });
    const hist = [z({ id: uid(910), schluessel: `schliessen:vorgang:${v.id}`, grund: "erledigt", zustand: "abgelehnt", erstellt_am: "2026-11-04T08:00:00Z", erledigt_am: "2026-11-04T10:00:00Z", durch_mensch: true }),
      z({ id: uid(911), schluessel: `schliessen:vorgang:${v.id}:1`, grund: "erledigt", zustand: "hinfaellig", erstellt_am: "2026-11-10T08:00:00Z", erledigt_am: "2026-11-10T10:00:00Z", durch_mensch: true }),
      z({ id: uid(912), schluessel: `halt:vorgang:${v.id}:1`, grund: "nicht_verfolgt", zustand: "ausgefuehrt", erstellt_am: "2026-11-10T10:00:00Z", erledigt_am: "2026-11-10T10:00:00Z", durch_mensch: true })];
    const r = rejoue(basis({ vorgaenge: [{ ...v, stand: "geschlossen", geschlossen_am: "2026-11-10T10:00:00Z", grund: "nicht_verfolgt" }], aktionen: hist }),
      E({}, S("arbeitsunfall", { erinnern: 1 })), { stichtag: STICHTAG });
    expect(r.aktionen.filter((x) => x.aktion === "schliessen").map((x) => [x.schluessel.replace(v.id, "<id>"), x.zustand]))
      .toEqual([["schliessen:vorgang:<id>", "abgelehnt"], ["schliessen:vorgang:<id>:1", "hinfaellig"]]);
    expect(r.aktionen.filter((x) => x.aktion === "erinnern").map((x) => x.zustand)).toEqual(["hinfaellig"]);   // le rappel proposé tombe à l'arrêt
    expect(r.summe.schritte).toMatchObject({ mensch_geschlossen: 1, offen_am_ende: 0 });
  });

  it("⑥ relais au niveau 2 : exécuté après 24 h ; un Einspruch de l'historique au même geste l'arrête", () => {
    const a1 = dossierSchritt(1, "arbeitsunfall", 1, "2026-11-03T08:00:00Z", "2026-11-04T08:00:00Z");
    const a2 = dossierSchritt(2, "arbeitsunfall", 1, "2026-11-03T08:00:00Z", "2026-11-04T08:00:00Z");
    const einspruch = { id: uid(901), schluessel: `weitergeben:${a2.v.id}`, aktion: "weitergeben", vorgang_id: a2.v.id, ablauf_id: "arbeitsunfall", nr: 2,
      stufe: 2, simuliert: false, zustand: "eingespruch", erstellt_am: "2026-11-04T08:15:00Z", erledigt_am: "2026-11-04T12:00:00Z", durch_mensch: true, durch_motor: false };
    const vl = basis({ vorgaenge: [a1.v, a2.v], aktionen: [...a1.a, ...a2.a, einspruch] });
    const r = rejoue(vl, E({}, S("arbeitsunfall", { schliessen: 3, weitergeben: 2 })), { stichtag: STICHTAG });
    const w = r.aktionen.filter((a) => a.aktion === "weitergeben").sort((x, y) => x.schluessel.localeCompare(y.schluessel));
    const ok = w.find((a) => a.schluessel === `weitergeben:${a1.v.id}`); const nein = w.find((a) => a.schluessel === `weitergeben:${a2.v.id}`);
    expect(ok.zustand).toBe("ausgefuehrt");
    expect(Date.parse(ok.erledigt_am) - Date.parse(ok.erstellt_am)).toBeGreaterThanOrEqual(24 * 3_600_000);
    expect(nein.zustand).toBe("eingespruch");
    expect(r.summe.mit_einspruch).toBe(2);
  });

  it("⑦ démarrage au niveau 2 ; proposition née avant le départ ignorée ; niveau 1 = proposé", () => {
    const p = (id, am) => ({ id, tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: `arbeitsunfall:${id.slice(-2)}`, quelle: "glocke:arbeitsunfall", stand: "offen", erstellt_am: am, entschieden_am: null });
    const vl = basis({ vorschlaege: [p(uid(11), "2026-11-10T08:00:00Z"), p(uid(12), "2026-10-20T08:00:00Z")] });
    const r = sim(vl, E(), E({}, S("arbeitsunfall", { starten: 2 })));
    expect(r.aktionen.alt.filter((a) => a.aktion === "starten")).toEqual([]);   // niveau 1 : la proposition existante EST le niveau 1
    expect(r.aktionen.neu.filter((a) => a.aktion === "starten").map((a) => [a.schluessel, a.zustand])).toEqual([[`starten:vorschlag:${uid(11)}`, "ausgefuehrt"]]);
    expect(r.neu.glocken.pro_art.starten).toBe(1);
    expect(r.neu.schritte.geoeffnet).toBe(1);
  });

  it("⑧ mode test : même cycle « à blanc » — rien ne sonne, les gestes dus sont « simuliert »", () => {
    const { v, a } = dossierSchritt(1, "arbeitsunfall", 1, "2026-11-03T08:00:00Z", "2026-11-03T10:00:00Z");
    const vl = basis({ vorgaenge: [v], aktionen: a });
    const st = S("arbeitsunfall", { schliessen: 3, weitergeben: 3 });
    const r = sim(vl, E({ testmodus: true }, st), E({ testmodus: false }, st));
    expect(r.alt.ausgefuehrt).toBe(0);
    expect(r.alt.simuliert).toBe(2);
    expect(r.alt.glocken.gesamt).toBe(0);
    expect(r.alt.glocken.simuliert).toBe(1);
    expect(r.neu.ausgefuehrt).toBe(2);
    expect(r.differenz.glocken.gesamt).toBe(1);
    const ohneTest = sim(vl, E({ testmodus: true }, st), null, { testmodus: "aus" });
    expect(ohneTest.alt.ausgefuehrt).toBe(2);
    // niveau 1 en mode test : le geste compte comme fait (fermeture à blanc, relais simulé)
    const eins = rejoue(vl, E({ testmodus: true }), { stichtag: STICHTAG });
    expect(eins.aktionen.map((a) => [a.aktion, a.stufe, a.zustand])).toEqual([["schliessen", 1, "simuliert"], ["weitergeben", 1, "simuliert"]]);
    expect(eins.summe.schritte.auto_geschlossen).toBe(1);
  });

  it("⑨ le résultat ne dépend pas du fuseau du processus (jours de Berlin)", () => {
    const { v, a } = dossierSchritt(1, "arbeitsunfall", 1, "2026-11-06T23:30:00Z", "2026-11-09T22:40:00Z");   // samedi 00:30 Berlin ; lundi 23:40 Berlin (passage de 23:45)
    const r = rejoue(basis({ vorgaenge: [v], aktionen: a }), E({}, S("arbeitsunfall", { schliessen: 3 })), { stichtag: STICHTAG });
    const s = r.aktionen.find((x) => x.aktion === "schliessen");
    expect(berlinTag(Date.parse(s.erstellt_am))).toBe("2026-11-09");
    expect(s.zustand).toBe("ausgefuehrt");
  });
});
