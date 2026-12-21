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
import { FICHE_VERTRAG_SCHALTER, ficheVertragAn, ficheVertragLesen, ficheVertragUm, ficheVertragSpaet, vertragText, ensembleWort, zeitText, teilText, ZEILE, AUS_TEXT, NG, PRIORITAET_TEXT, LADEN, NICHT_VERFUEGBAR, ECRANS_V2_SCHALTER, ecransV2An, LADEN_ECHT } from "../ficheVertrag1221.js";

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
  it("la cause est écrite dans l'hôte, et l'hôte n'importe pas la V2 (lecture du fichier)", () => {
    const src = fs.readFileSync(new URL("../ficheVertrag1221.js", import.meta.url), "utf8");
    expect(src).toMatch(/n'ont aucun hôte inscrit : « nicht verfügbar » \(BLOQUÉ\)/);
    // K-PS-HOTES L13 (21.12, accord du Chef : ficheVertrag1221.js inscrit dans V2_HOSTS) — entrée exacte remplacée, plus étroite :
    //  aucun import statique de la V2 ; ses import() dynamiques = exactement les quatre cibles de V2_HOSTS (LADEN_ECHT, clé fix AN).
    const ziele = [...src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((x) => x[1]);
    expect(ziele.filter((x) => !/(^|\/)v2\//.test(x))).toEqual(["../../../lib/schalterKarte.js", "./innenMotor.jsx"]);
    expect([...src.matchAll(/(?:\bfrom\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((x) => x[1]).filter((x) => /(^|\/)v2\//.test(x))).toEqual([]);
    expect(ziele.filter((x) => /(^|\/)v2\//.test(x))).toEqual(["../../v2/anschluss/appStand.js", "../../v2/anschluss/echt.js", "../../v2/anschluss/vertragEcht.js", "../../v2/anschluss/teilRechnen1220.js"]);
  });
  it("règles d'écran : pas de px, pas de lookbehind, aucun ✓", () => {
    const src = fs.readFileSync(new URL("../ficheVertrag1221.js", import.meta.url), "utf8");
    expect(src.match(/\b(?!1px)\d+px\b/g)).toBeNull();
    expect(src).not.toMatch(/\(\?<[=!]/);
    expect(src).not.toMatch(/✓|✔/);
  });
});

// ============================================================
//  K-PS-HOTES L13 (21.12, accord du Chef) — clé fix:l13_ecrans_v2_1221.
//   AUS : LADEN (hôte inscrit innenMotor.jsx), « nicht verfügbar » comme ci-dessus ; AN : LADEN_ECHT, le moteur réel lit les contrats
//   et la Teil-Neuberechnung. DONNÉES INVENTÉES pour les mots ; le moteur réel n'est appelé que pour la forme de ses modules.
// ============================================================
describe("K-PS-HOTES L13 : fix:l13_ecrans_v2_1221", () => {
  it("la clé : littérale, exactement « an », illisible = AUS ; pas de ligne dans plan.js", async () => {
    expect(ECRANS_V2_SCHALTER).toBe("fix:l13_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    expect(ecransV2An(() => false)).toBe(false);
    expect(ecransV2An(() => { throw new Error("x"); })).toBe(false);
    const { SCHLUESSEL } = await import("../../../v2/pilot/plan.js");
    expect(SCHLUESSEL.map((x) => x.key)).not.toContain(ECRANS_V2_SCHALTER);
  });
  it("LADEN_ECHT : les quatre fonctions du moteur réel (relais, calcul, contrats, Teil-Neuberechnung)", async () => {
    const m = await LADEN_ECHT();
    expect(Object.keys(m).sort()).toEqual(["lageVertragAlle", "lauf", "laufBereit", "stand", "teilStand"]);
    for (const k of Object.keys(m)) expect(typeof m[k], k).toBe("function");
  });
  it("sans `laden` donné : AUS → le relais d'hier (« nicht verfügbar ») ; AN → LADEN_ECHT (contrats et Teil lus)", async () => {
    const A = await import("../ficheVertrag1221.js");
    const spion = { relais: 0, echt: 0 };
    const relais = await LADEN(); const echt = await LADEN_ECHT();
    // les modules réels, avec un relais rempli de données INVENTÉES (stand) : seul le chemin choisi compte ici
    const avec = (m, k) => async () => { spion[k] += 1; return { ...m, stand: () => ({ weeks: ["(erfunden)"] }), lauf: () => ({ l: "(erfunden)" }), laufBereit: () => null, ...(m.lageVertragAlle ? { lageVertragAlle: () => ALLE_ERG, teilStand: () => ({ neu: ["personal"], uebernommen: [] }) } : {}) }; };
    const aus = await A.ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), laden: avec(relais, "relais"), uhr: uhr(0, 1) });
    expect(aus.vertrag).toBe(NICHT_VERFUEGBAR); expect(aus.teil).toBe(NICHT_VERFUEGBAR);
    const an = await A.ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL), laden: avec(echt, "echt"), uhr: uhr(0, 1) });
    expect(an.vertrag).not.toBe(NICHT_VERFUEGBAR); expect(an.teil).toBe(teilText({ neu: ["personal"], uebernommen: [] }));
    ohneZiffer(an);
    expect(spion).toEqual({ relais: 1, echt: 1 });
  });
  it("le choix par défaut suit la clé : AUS → LADEN, AN → LADEN_ECHT (lecteur de clés passé)", async () => {
    const src = fs.readFileSync(new URL("../ficheVertrag1221.js", import.meta.url), "utf8");
    expect(src).toContain("const laden = gegeben || (ecransV2An(an) ? LADEN_ECHT : LADEN);");
    const r = await ficheVertragLesen({ an: anMit(ECHT, ALLE, TEIL, ECRANS_V2_SCHALTER), uhr: uhr(0, 1) });   // carte réelle absente : relais sans état → « nicht gelesen », rien d'inventé
    expect(r.vertrag).toBe(NG); expect(r.teil).toBe(NG);   // aucun état du relais (aucune app) : « nicht gelesen », jamais un chiffre
  });
});
