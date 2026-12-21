// ============================================================
//  L13 P-FICHE-VERTRAG 1221 — sous « Stand » de chaque fiche : le contrôle des contrats de la semaine (§16.3) et le temps du
//  calcul mesuré (§16.4), en MOTS (clé planspiel:fiche_vertrag_1221, AUS).
//   ① AUS (absente, « aus », illisible) : rien de chargé, host/leser.js#ficheLeser rend la même fonction ; AN : la fiche d'hier
//      jusqu'à la lecture, puis les lignes, la ville repeinte ;
//   ② la lecture : données réelles AUS / aucun état / lecture tombée → « nicht gelesen », jamais 0 ; clé de lecture AUS →
//      « nicht gelesen · Lesung aus » ; temps MESURÉ (horloge injectée), cache → « aus dem Zwischenspeicher » ;
//   ③ l'enveloppe : les lignes en tête des « fakten » (juste sous « Stand »), le reste de la fiche intact, aucun chiffre ;
//   ④ BLOQUÉ (n°146 COORD2 + K-PS-FIX-PROD 21.12) : contrats et Teil-Neuberechnung « nicht verfügbar », aucun import de v2, Rechenzeit mesurée.
//  Lancé en UTC et en Europe/Berlin. DONNÉES INVENTÉES (« (erfunden) »), aucune donnée de paie, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import * as SK from "../../../../lib/schalterKarte.js";
import { FICHE_VERTRAG_SCHALTER, ficheVertragAn, ficheVertragLesen, ficheVertragUm, ficheVertragSpaet, vertragText, ensembleWort, zeitText, teilText, ZEILE, AUS_TEXT, NG, PRIORITAET_TEXT, LADEN, NICHT_VERFUEGBAR, LADEN_V2, ECRANS_V2_SCHALTER, ecransV2An } from "../ficheVertrag1221.js";

afterEach(() => SK.schalterLeserSetzen(null));
const ECHT = "concept:v2_echte_daten_1217", ALLE = "concept:v2_vertrag_alle_1220", TEIL = "concept:v2_teil_neuberechnung_1220";
const anMit = (...k) => (x) => k.includes(x);
const ohneZiffer = (o) => expect(JSON.stringify(o)).not.toMatch(/\d/);

const ALLE_ERG = {
  engagement: { geprueft: 4, vollstaendig: 2, fehlt: { frist: 2, prioritaet: 2 } }, fakt: { geprueft: 3, vollstaendig: 3, fehlt: {} },
  relation: { geprueft: 0, vollstaendig: 0, fehlt: {} }, slot: null, szenario: null, operation: null, messung: { geprueft: 2, vollstaendig: 1, fehlt: { unbekanntesfeld: 1 } },
};
const M = (o = {}) => async () => ({ stand: () => ({ weeks: ["(erfunden)"] }), laufBereit: () => null, lauf: () => ({ l: "(erfunden)" }), lageVertragAlle: () => ALLE_ERG, teilStand: () => ({ neu: ["personal", "material"], uebernommen: ["betten"] }), ...o });
const uhr = (...t) => { const a = [...t]; return () => a.shift(); };

describe("① clé AUS : rien", () => {
  it("absente, « aus », illisible → AUS ; l'enveloppe sans lecture rend LE MÊME lecteur", () => {
    expect(ficheVertragAn(() => false)).toBe(false);
    expect(ficheVertragAn((k) => (k === FICHE_VERTRAG_SCHALTER ? false : true))).toBe(false);
    expect(ficheVertragAn(() => { throw new Error("x"); })).toBe(false);
    SK.schalterLeserSetzen(() => ({ [FICHE_VERTRAG_SCHALTER]: "aus" })); expect(ficheVertragAn()).toBe(false);
    SK.schalterLeserSetzen(() => ({ [FICHE_VERTRAG_SCHALTER]: "an" })); expect(ficheVertragAn()).toBe(true);
    const leser = () => ({});
    expect(ficheVertragUm(leser, null)).toBe(leser);
  });
  it("host/leser.js : ficheLeser passe par ficheVertragSpaet (« Jetzt » seulement) ; AUS → LA MÊME fonction, rien lu", async () => {
    const src = fs.readFileSync(new URL("../leser.js", import.meta.url), "utf8");
    expect(src).toMatch(/return zeitraum \? L : ficheVertragSpaet\(L, \{ heute, malen: neuMalen \}\);/);
    const L = () => ({});
    let gelesen = false;
    expect(ficheVertragSpaet(L, { an: () => false, lesen: async () => { gelesen = true; return {}; } })).toBe(L);
    await new Promise((r) => setTimeout(r, 0));
    expect(gelesen).toBe(false);
    const { ficheLeser } = await import("../leser.js");
    SK.schalterLeserSetzen(() => ({}));
    const f = ficheLeser(() => ({ eintraege: [{ name: "(erfunden)", reiter: { was: { stand: "Gebaut und in der App", fakten: [] } } }] }), {}, { profil: "chefin", heute: "2026-12-21" });
    const r = f("ort.zeit");
    expect(r === null || !JSON.stringify(r).includes("Vertragsprüfung")).toBe(true);
  });
  it("AN : la fiche d'hier jusqu'à la lecture, puis les lignes ; la ville est repeinte une fois", async () => {
    const FICHE = { reiter: { was: { stand: "Gebaut und in der App", fakten: [] } } };
    let gemalt = 0;
    const f = ficheVertragSpaet(() => FICHE, { an: (k) => k === FICHE_VERTRAG_SCHALTER, lesen: async () => ({ vertrag: "Einsätze vollständig", prioritaet: PRIORITAET_TEXT, zeit: "nicht gemessen", teil: null }), malen: () => { gemalt += 1; } });
    expect(f("ort.zeit")).toBe(FICHE);
    await new Promise((r) => setTimeout(r, 0));
    expect(f("ort.zeit").reiter.was.fakten[0]).toEqual([ZEILE.vertrag, "Einsätze vollständig"]);
    expect(gemalt).toBe(1);
    const g = ficheVertragSpaet(() => FICHE, { an: (k) => k === FICHE_VERTRAG_SCHALTER, lesen: async () => { throw new Error("x"); } });
    await new Promise((r) => setTimeout(r, 0));
    expect(g("ort.zeit")).toBe(FICHE);   // lecture tombée : la fiche d'hier
  });
});

describe("② la lecture : des mots, rien d'inventé", () => {
  it("données réelles AUS → « nicht gelesen », rien chargé", async () => {
    let geladen = false;
    const r = await ficheVertragLesen({ an: anMit(ALLE), laden: async () => { geladen = true; return {}; } });
    expect(geladen).toBe(false);
    expect(r).toEqual({ vertrag: NG, prioritaet: PRIORITAET_TEXT, zeit: "nicht gemessen", teil: AUS_TEXT });
  });
  it("aucun état du relais, ou lecture tombée → « nicht gelesen » / « nicht gemessen »", async () => {
    expect((await ficheVertragLesen({ an: anMit(ECHT, ALLE), laden: M({ stand: () => null }) })).vertrag).toBe(NG);
    expect((await ficheVertragLesen({ an: anMit(ECHT, ALLE), laden: M({ lauf: () => { throw new Error("x"); } }) })).zeit).toBe("nicht gemessen");
    expect((await ficheVertragLesen({ an: anMit(ECHT, ALLE), laden: async () => { throw new Error("x"); } })).vertrag).toBe(NG);
  });
  it("AN : chaque ensemble en mots, la priorité du contrat client « nicht gelesen » (Projekte), temps mesuré, aucun chiffre", async () => {
    const r = await ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), laden: M(), uhr: uhr(100, 450) });
    expect(r.vertrag).toBe("Einsätze unvollständig (es fehlt: Frist, Priorität) · Quellen vollständig · Zuordnungen keine Einträge · Material-Slots nicht gelesen · Szenarien nicht gelesen · Entscheidungen nicht gelesen · Messungen unvollständig (es fehlt: weitere Angaben)");
    expect(r.prioritaet).toBe(PRIORITAET_TEXT);
    expect(r.zeit).toBe("gemessen: unter einer Sekunde");
    expect(r.teil).toBe("neu: Personal, Material · übernommen: Betten");
    ohneZiffer(r);
  });
  it("clé de lecture des contrats AUS → « nicht gelesen · Lesung aus » ; Teil-Neuberechnung AUS → idem", async () => {
    const r = await ficheVertragLesen({ an: anMit(ECHT), laden: M(), uhr: uhr(0, 2500) });
    expect(r.vertrag).toBe(AUS_TEXT);
    expect(r.teil).toBe(AUS_TEXT);
    expect(r.zeit).toBe("gemessen: einige Sekunden");
  });
  it("résultat déjà en cache → « aus dem Zwischenspeicher », rien de refait", async () => {
    const r = await ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), laden: M({ laufBereit: () => ({}) }), uhr: uhr(0, 1) });
    expect(r.zeit).toBe("aus dem Zwischenspeicher, nicht neu gerechnet");
    expect(r.teil).toBe("nichts, Ergebnis aus dem Zwischenspeicher");
  });
  it("mots purs : seuils, vide, inconnu", () => {
    expect(zeitText(null)).toBe("nicht gemessen");
    expect(zeitText(-1)).toBe("nicht gemessen");
    expect(zeitText(12000)).toBe("gemessen: länger als zehn Sekunden");
    expect(ensembleWort(null)).toBe(NG);
    expect(ensembleWort({ geprueft: 5, vollstaendig: 5 })).toBe("vollständig");
    expect(ensembleWort({ geprueft: 5, vollstaendig: 1, fehlt: { a: 1, b: 1, c: 1, d: 1 } })).toBe("unvollständig (es fehlt: weitere Angaben)");
    expect(teilText({ neu: [], uebernommen: [] })).toBeNull();
    expect(vertragText(null)).toBe(NG);
  });
});

describe("③ l'enveloppe de la fiche", () => {
  const FICHE = { name: "Zeit", reiter: { was: { satz: "(erfunden)", stand: "Gebaut und in der App", fakten: [["Alt", "bleibt"]] }, passiert: { abschnitte: [] } }, nichtGemessen: [] };
  const W = { vertrag: "Einsätze vollständig", prioritaet: PRIORITAET_TEXT, zeit: "gemessen: unter einer Sekunde", teil: AUS_TEXT };
  it("les lignes juste sous « Stand » (en tête des fakten), le reste intact, même objet au second appel", () => {
    let n = 0;
    const f = ficheVertragUm((id) => { n += 1; return id === "ort.zeit" ? FICHE : null; }, W);
    const r = f("ort.zeit");
    expect(r.reiter.was.fakten).toEqual([[ZEILE.vertrag, W.vertrag], [ZEILE.prioritaet, W.prioritaet], [ZEILE.zeit, W.zeit], [ZEILE.teil, W.teil], ["Alt", "bleibt"]]);
    expect(r.reiter.was.stand).toBe("Gebaut und in der App");
    expect(r.reiter.passiert).toBe(FICHE.reiter.passiert);
    expect(r.name).toBe("Zeit");
    expect(FICHE.reiter.was.fakten).toEqual([["Alt", "bleibt"]]);   // l'original n'est pas touché
    expect(f("ort.zeit")).toBe(r);
    expect(f("x")).toBeNull();
    expect(n).toBe(2);
    ohneZiffer(r.reiter.was.fakten.slice(0, 4));
  });
});

describe("④ le moteur réel, sans lecture", () => {
  // BLOQUÉ, ordre n°146 de COORD2 (V2_HOSTS inchangé) + rendu K-PS-FIX-PROD 21.12 : ficheVertrag1221.js n'est pas un hôte V2_HOSTS ;
  // vertragEcht.js et teilRechnen1220.js n'ont aucun hôte inscrit. Banc périmé (lageVertragAlle du moteur réel) remplacé par l'état
  // réel, clés AN : contrôle des contrats et Teil-Neuberechnung « nicht verfügbar » ; Rechenzeit mesurée, par l'hôte inscrit innenMotor.jsx.
  it("LADEN passe par l'hôte inscrit innenMotor.jsx : relais et calcul, ni contrats ni Teil-Neuberechnung ; aucun état du relais → « nicht gelesen »", async () => {
    const m = await LADEN();
    expect(Object.keys(m).sort()).toEqual(["lauf", "laufBereit", "stand"]);
    for (const k of ["lauf", "laufBereit", "stand"]) expect(typeof m[k], k).toBe("function");
    const r = await ficheVertragLesen({ an: anMit(ECHT, ALLE), laden: async () => ({ ...m, stand: () => null }) });
    expect(r.vertrag).toBe(NG);
  });
  it("clés AN, calcul fait : « nicht verfügbar » pour les contrats et la Teil-Neuberechnung, Rechenzeit toujours mesurée", async () => {
    const ohne = M(); const laden = async () => { const x = await ohne(); delete x.lageVertragAlle; delete x.teilStand; return x; };
    const r = await ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), laden, uhr: uhr(100, 450) });
    expect(r).toEqual({ vertrag: NICHT_VERFUEGBAR, prioritaet: PRIORITAET_TEXT, zeit: "gemessen: unter einer Sekunde", teil: NICHT_VERFUEGBAR });
    expect(NICHT_VERFUEGBAR).toBe("nicht verfügbar");
    const z = await ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), laden, uhr: uhr(0, 1) });
    expect(z.zeit).toBe("gemessen: unter einer Sekunde");
    ohneZiffer(r);
  });
  it("la cause est écrite dans l'hôte ; aucun import statique de la V2 ; import() de SES cibles seulement (⑤, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
    const src = fs.readFileSync(new URL("../ficheVertrag1221.js", import.meta.url), "utf8");
    expect(src).toMatch(/n'ont aucun hôte inscrit : « nicht verfügbar » \(BLOQUÉ\)/);
    const statisch = [...src.matchAll(/(?:\bfrom\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((x) => x[1]);
    expect(statisch).toEqual(["../../../lib/schalterKarte.js"]);
    const dyn = [...src.matchAll(/\bimport\s*\(\s*["']([^"']+)["']/g)].map((x) => x[1]);
    expect(dyn).toEqual(["./innenMotor.jsx", "../../v2/anschluss/appStand.js", "../../v2/anschluss/echt.js", "../../v2/anschluss/vertragEcht.js", "../../v2/anschluss/teilRechnen1220.js"]);
  });
  it("règles d'écran : pas de px, pas de lookbehind, aucun ✓", () => {
    const src = fs.readFileSync(new URL("../ficheVertrag1221.js", import.meta.url), "utf8");
    expect(src.match(/\b(?!1px)\d+px\b/g)).toBeNull();
    expect(src).not.toMatch(/\(\?<[=!]/);
    expect(src).not.toMatch(/✓|✔/);
  });
});

describe("⑤ écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", async () => {
    const { SCHLUESSEL } = await import("../../../v2/pilot/plan.js");
    expect(ECRANS_V2_SCHALTER).toBe("fix:planspiel_l13_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecransV2An(f)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === ECRANS_V2_SCHALTER)).toHaveLength(0);
  });
  it("AUS : la lecture passe par LADEN (hôte innenMotor.jsx) — contrats et Teil-Neuberechnung « nicht verfügbar », comme avant", async () => {
    const r = await ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), uhr: uhr(100, 450) });
    expect([NG, NICHT_VERFUEGBAR]).toContain(r.vertrag);   // relais sans état dans le banc : « nicht gelesen » ; avec état : « nicht verfügbar »
    expect(r.vertrag).not.toMatch(/Einsätze/);
  });
  it("AN : LADEN_V2 lit les quatre modules (relais, calcul, contrats, Teil-Neuberechnung) ; le moteur réel sans lecture → chaque ensemble « nicht gelesen »", async () => {
    const m = await LADEN_V2();
    expect(Object.keys(m).sort()).toEqual(["lageVertragAlle", "lauf", "laufBereit", "stand", "teilStand"]);
    expect(vertragText(m.lageVertragAlle(null, {}))).toBe("Einsätze nicht gelesen · Quellen nicht gelesen · Zuordnungen nicht gelesen · Material-Slots nicht gelesen · Szenarien nicht gelesen · Entscheidungen nicht gelesen · Messungen nicht gelesen");
    const r = await ficheVertragLesen({ an: anMit(ECHT, ALLE), laden: async () => ({ ...m, stand: () => null }) });
    expect(r.vertrag).toBe(NG);
  });
  it("AN : la clé choisit LADEN_V2 → « Vertragsprüfung » et « Neu gerechnet » réels (plus de « nicht verfügbar »), en mots", async () => {
    const vu = [];
    const an = anMit(ECHT, ALLE, TEIL, ECRANS_V2_SCHALTER);
    const m = await LADEN_V2();
    const ersatz = { ...m, stand: () => ({ weeks: ["(erfunden)"] }), laufBereit: () => null, lauf: () => ({ l: "(erfunden)" }), lageVertragAlle: (l) => { vu.push(l); return ALLE_ERG; }, teilStand: () => ({ neu: ["personal"], uebernommen: ["betten"] }) };
    const r = await ficheVertragLesen({ an, laden: async () => ersatz, uhr: uhr(100, 450) });
    expect(r.vertrag).not.toBe(NICHT_VERFUEGBAR);
    expect(r.teil).not.toBe(NICHT_VERFUEGBAR);
    expect(vu).toHaveLength(1);
    ohneZiffer(r);
    // sans `laden` passé : la clé AN prend les modules V2 (fonctions réelles de vertragEcht.js et teilRechnen1220.js présentes)
    const sansCle = await ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), laden: null, uhr: uhr(0, 1) });
    const avecCle = await ficheVertragLesen({ an, laden: null, uhr: uhr(0, 1) });
    expect(sansCle.vertrag === NICHT_VERFUEGBAR || sansCle.vertrag === NG).toBe(true);
    expect(avecCle.vertrag).not.toBe(NICHT_VERFUEGBAR);
    expect(avecCle.teil).not.toBe(NICHT_VERFUEGBAR);
  });
});
