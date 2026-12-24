// ============================================================
//  N3 · Q2 RESTE (13.12.2026), point 3 — « seuils automatiques » : le module PUR (q2rest/schwellenVorschlag.js).
//   ① AUS : la clé n3:q2_reste_1213 éteinte (absente, « aus », carte illisible) — aucune proposition n'est montrée nulle part
//      (l'onglet n'existe pas ; banc 3-schwellen-regler) ; les seuils restent fixes ; AN : seul « an » allume
//   ② Frist d'étape : depuis le rejeu RÉEL (Frist actuelle + variantes rejouées) — plus serrée, plus large, « passt »,
//      trop peu de données (aucune proposition), jamais hors du champ mesuré, jamais sous 1 Werktag, Werktage entiers
//   ③ Soll % : seulement s'il est fixé par la Leitung ; médiane des 4 meilleures semaines (règle du serveur) ; trop peu
//   ④ le Ja : la SEULE écriture passe par la porte existante (fristSetzen / sollSetzen), une fois ; sans Ja, rien
//   ⑤ Verwerfen : retenu par lecteur, stockage absent ou cassé sans erreur
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import * as F from "../../data/backendFlag.js";
import * as V from "../../modules/zwillingRegler/q2rest/schwellenVorschlag.js";
import { ziel, rj, s } from "./_3-schwellen-welt.js";

const KEY = "n3:q2_reste_1213";
afterEach(() => F._readFromFuerBank({}));

const par = (z, nr) => z.parameter.find((p) => p.nr === nr);
const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

describe("① la clé", () => {
  it("AUS (absente, « aus », autre valeur) : éteinte ; seul « an » allume", () => {
    F._readFromFuerBank({});
    expect(V.schwellenAn()).toBe(false);
    F._readFromFuerBank({ [KEY]: "aus" });
    expect(V.schwellenAn()).toBe(false);
    F._readFromFuerBank({ [KEY]: true });
    expect(V.schwellenAn()).toBe(false);
    F._readFromFuerBank({ [KEY]: "an" });
    expect(V.schwellenAn()).toBe(true);
  });
  it("le module ne lit rien et n'écrit rien de lui-même : calculer ne touche aucune porte", () => {
    const P = { ziel: vi.fn(), fristSetzen: vi.fn(), sollSetzen: vi.fn() };
    const r = V.schwellenVorschlaege([ziel()]);
    expect(r.vorschlaege.length).toBeGreaterThan(0);
    expect(P.ziel).not.toHaveBeenCalled();
    expect(P.fristSetzen).not.toHaveBeenCalled();
    expect(P.sollSetzen).not.toHaveBeenCalled();
  });
});

describe("② Frist d'étape, depuis le rejeu réel", () => {
  it("plus serrée : 11 de 12 en 4 Werktagen → 5 → 4, sicher", () => {
    const { vorschlag: v } = V.fristVorschlag(ziel(), par(ziel(), 1));
    expect(v).toMatchObject({ art: "frist", element: "aufnahme#1", aktuell: 5, vorschlag: 4, richtung: "enger", stichprobe: 12, sicher: true, einheit: "werktage" });
    expect(v.begruendung).toBe("92 % der letzten 12 Schritte waren in 4 Werktagen erledigt (11 von 12).");
  });
  it("plus large : avec 2 Werktagen 50 %, avec 3 → 83 % → 2 → 3", () => {
    const { vorschlag: v } = V.fristVorschlag(ziel(), par(ziel(), 2));
    expect(v).toMatchObject({ aktuell: 2, vorschlag: 3, richtung: "weiter", quoteHeute: 50, quoteVorschlag: 83 });
    expect(v.begruendung).toContain("Mit 2 Werktagen waren nur 50 % fristgerecht; mit 3 Werktagen wären es 83 % gewesen (10 von 12)");
  });
  it("cinq Schritte suffisent (ordre du 24.12, hier 8) : le Vorschlag se calcule et dit « 5 Schritte »", () => {
    const r = V.fristVorschlag(ziel(), par(ziel(), 3));
    expect(r.vorschlag).toBeUndefined();   // le délai convient déjà
    expect(r.ohne.grund).toBe("Passt: 80 % der letzten 5 Schritte waren fristgerecht.");
  });
  it("hors du champ mesuré : aucune supposition", () => {
    const z = ziel();
    const p = { ...par(z, 1), varianten: par(z, 1).varianten.map((v) => ({ ...v, rejeu: rj([s(1, v.wert, 12, 6)]) })) };
    const z2 = { ...z, ist: rj([s(1, 5, 12, 6)]) };
    const r = V.fristVorschlag(z2, p);
    expect(r.vorschlag).toBeUndefined();
    expect(r.ohne.grund).toContain("kein verlässlicher Vorschlag");
  });
  it("« passt » : la Frist actuelle est la plus petite à 80 % → rien", () => {
    const z = ziel();
    const p = { ...par(z, 1), varianten: [{ wert: 4, rejeu: rj([s(1, 4, 12, 5)]) }, { wert: 6, rejeu: rj([s(1, 6, 12, 0)]) }] };
    expect(V.fristVorschlag(z, p).ohne.grund).toMatch(/^Passt/);
  });
  it("plancher 1 Werktag, Werktage entiers, échantillon différent écarté", () => {
    const z = { ...ziel(), ist: rj([s(1, 1, 12, 6)]) };
    const p = { ...par(z, 1), frist: { wert: 1 }, varianten: [{ wert: 0, rejeu: rj([s(1, 0, 12, 0)]) }, { wert: 1.5, rejeu: rj([s(1, 1.5, 12, 0)]) }, { wert: 2, rejeu: rj([s(1, 2, 11, 0)]) }, { wert: 3, rejeu: rj([s(1, 3, 12, 1)]) }] };
    const { vorschlag: v } = V.fristVorschlag(z, p);
    expect(v.vorschlag).toBe(3);
    expect(Number.isInteger(v.vorschlag) && v.vorschlag >= V.MIN_FRIST).toBe(true);
  });
  it("petit échantillon (8–11) : proposé, mais « sicher » faux", () => {
    const z = { ...ziel(), ist: rj([s(1, 5, 9, 0)]) };
    const p = { ...par(z, 1), varianten: [{ wert: 4, rejeu: rj([s(1, 4, 9, 0)]) }] };
    expect(V.fristVorschlag(z, p).vorschlag).toMatchObject({ vorschlag: 4, sicher: false, stichprobe: 9 });
  });
});

describe("③ Soll %", () => {
  it("fixé par la Leitung (95 %) : la médiane des 4 meilleures semaines (81,5) → 82 %", () => {
    const { vorschlag: v } = V.sollVorschlag(ziel());
    expect(v).toMatchObject({ art: "soll", objektiv: "ablauf_fristgerecht:aufnahme", aktuell: 95, vorschlag: 82, stichprobe: 10, sicher: true });
    expect(v.begruendung).toBe("Die 4 besten von 10 gemessenen Wochen lagen im Median bei 81,5 % fristgerecht (50 Schritte in 12 Wochen).");
  });
  it("déjà dérivé du Verlauf : rien ; dès la première semaine (ordre du 24.12, hier 4) ; écart < 3 points : rien", () => {
    expect(V.sollVorschlag(ziel({ sollHerkunft: "verlauf" })).ohne.grund).toContain("folgt schon");
    expect(V.sollVorschlag(ziel({ wochen: [80, 90, 70] })).vorschlag).toMatchObject({ vorschlag: 80, stichprobe: 3 });
    expect(V.sollVorschlag(ziel({ wochen: [70] })).vorschlag.begruendung).toMatch(/^Die eine gemessene Woche lag bei 70 %/);
    expect(V.sollVorschlag(ziel({ wochen: [] })).ohne.grund).toBe("Noch keine gemessene Woche.");
    expect(V.sollVorschlag(ziel({ sollWert: 83 })).ohne.grund).toMatch(/^Passt/);
    expect(V.sollVorschlag(ziel({ sollHerkunft: "ausgangswert", wochen: [] })).ohne.grund).toBe("Noch keine gemessene Woche.");
    expect(V.sollVorschlag(ziel({ sollHerkunft: "ausgangswert" })).ohne.grund).toContain("nicht von der Leitung gesetzt");
  });
  it("toutes les propositions d'un objectif : 3 (Soll, Schritt 1, Schritt 2), 1 sans (Schritt 3)", () => {
    const r = V.schwellenVorschlaege([ziel(), { fehler: true, code: "42501" }, null]);
    expect(r.vorschlaege.map((v) => v.id).sort()).toEqual(["frist:aufnahme#1:5>4", "frist:aufnahme#2:2>3", "soll:ablauf_fristgerecht:aufnahme:95>82"]);
    expect(r.ohne).toHaveLength(1);
  });
});

describe("④ le Ja", () => {
  it("Frist : la porte existante fristSetzen, une fois, portée firma, en Werktage, avec la raison", async () => {
    const P = { fristSetzen: vi.fn(async () => ({ wert: 4 })), sollSetzen: vi.fn() };
    const v = V.fristVorschlag(ziel(), par(ziel(), 1)).vorschlag;
    await V.vorschlagUebernehmen(P, v);
    expect(P.fristSetzen).toHaveBeenCalledTimes(1);
    expect(P.fristSetzen.mock.calls[0][0]).toEqual({ art: "schritt", element: "aufnahme#1", portee: "firma", ref: "", wert: 4, einheit: "werktage", grund: `Vorgeschlagene Schwelle: ${v.begruendung}` });
    expect(P.sollSetzen).not.toHaveBeenCalled();
  });
  it("Soll : la porte existante sollSetzen ; un refus du serveur est rendu tel quel", async () => {
    const P = { sollSetzen: vi.fn(async () => ({ fehler: true, code: "42501" })), fristSetzen: vi.fn() };
    const r = await V.vorschlagUebernehmen(P, V.sollVorschlag(ziel()).vorschlag);
    expect(P.sollSetzen.mock.calls[0][0]).toMatchObject({ objektiv: "ablauf_fristgerecht:aufnahme", wert: 82 });
    expect(r).toEqual({ fehler: true, code: "42501" });
    expect(P.fristSetzen).not.toHaveBeenCalled();
  });
  it("sans porte ou sans proposition : refus, rien d'écrit", async () => {
    expect(await V.vorschlagUebernehmen(null, V.sollVorschlag(ziel()).vorschlag)).toMatchObject({ fehler: true });
    expect(await V.vorschlagUebernehmen({}, null)).toMatchObject({ fehler: true });
  });
});

describe("⑤ Verwerfen", () => {
  it("retenu par lecteur ; stockage cassé : aucune erreur", () => {
    const sp = speicher();
    expect(V.verworfenLesen(sp)).toEqual([]);
    V.verworfenMerken("frist:aufnahme#1:5>4", sp);
    expect(V.verworfenLesen(sp)).toEqual(["frist:aufnahme#1:5>4"]);
    const kaputt = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } };
    expect(V.verworfenLesen(kaputt)).toEqual([]);
    expect(V.verworfenMerken("a", kaputt)).toEqual(["a"]);
    expect(V.verworfenLesen({ getItem: () => "{kaputt" })).toEqual([]);
  });
});
