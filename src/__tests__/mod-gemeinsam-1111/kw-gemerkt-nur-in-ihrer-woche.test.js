// ============================================================
//  AUDIT gemeinsam 11.11.2026 · D1 — TRANCHÉ (délégation de le propriétaire du 10.11) : LA KW GARDÉE VAUT POUR SA SEMAINE.
//  Un module dont le standard est « heute » (Unterkunft Woche / Bedarf, Kraftstoff) gardait sa KW sur
//  l'appareil sans limite : ouvert le jeudi de la KW 46 sur la KW 46, rouvert le lundi suivant, il
//  montrait encore la KW 46 — la semaine PASSÉE, sans rien qui le dise que le bouton « Heute ».
//  CHOIX : la KW gardée reste gardée tant que la semaine civile où on l'a gardée dure (le banc
//  modul-navigation-demo « bleibt je Modul gemerkt » reste vrai) ; la semaine suivante, le module
//  rouvre sur la semaine en cours. Filtres et regroupement ne bougent pas. Un module sans standard
//  « heute » (kw: null, LN-Eingang) n'est pas concerné. ALTERNATIVE ÉCARTÉE : ne plus garder la KW.
//  Se défait en retirant `am` de zustandMerken (une ligne).
// ============================================================
import { describe, it, expect } from "vitest";
import { zustandLesen, zustandMerken, kwVon } from "../../modules/gemeinsam/modulNavigation.js";

const lager = () => { const m = new Map(); return { _m: m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const DO_KW46 = new Date("2026-11-12T09:00:00Z"), SO_KW46 = new Date("2026-11-15T22:30:00Z");   // dimanche 23:30 Berlin
const MO_KW47 = new Date("2026-11-15T23:30:00Z"), MI_KW47 = new Date("2026-11-18T09:00:00Z");   // lundi 00:30 Berlin
const KW46 = { jahr: 2026, kw: 46 }, KW44 = { jahr: 2026, kw: 44 };
const Z = (kw) => ({ filter: { art: "Rückgabe" }, gruppe: "baustelle", kw });

describe("standard « heute » : la KW gardée vaut pour la semaine où on l'a gardée", () => {
  it("gardée jeudi KW 46 → relue dimanche soir : KW 46 ; relue lundi 00:30 (Berlin) : la semaine en cours, KW 47", () => {
    const s = lager(); zustandMerken("unterkunft-woche", Z(KW46), s, DO_KW46);
    expect(zustandLesen("unterkunft-woche", { kw: "heute" }, s, SO_KW46).kw).toEqual(KW46);
    expect(zustandLesen("unterkunft-woche", { kw: "heute" }, s, MO_KW47).kw).toEqual(kwVon(MO_KW47));
    expect(kwVon(MO_KW47)).toEqual({ jahr: 2026, kw: 47 });
  });
  it("une semaine ANCIENNE regardée exprès (KW 44 en KW 46) reste gardée toute la KW 46, puis expire aussi", () => {
    const s = lager(); zustandMerken("kraftstoff", Z(KW44), s, DO_KW46);
    expect(zustandLesen("kraftstoff", { kw: "heute" }, s, SO_KW46).kw).toEqual(KW44);
    expect(zustandLesen("kraftstoff", { kw: "heute" }, s, MI_KW47).kw).toEqual({ jahr: 2026, kw: 47 });
  });
  it("filtres et regroupement ne bougent JAMAIS, même la semaine suivante", () => {
    const s = lager(); zustandMerken("kraftstoff", Z(KW46), s, DO_KW46);
    expect(zustandLesen("kraftstoff", { kw: "heute", gruppe: "keine" }, s, MI_KW47)).toMatchObject({ filter: { art: "Rückgabe" }, gruppe: "baustelle" });
  });
});

describe("témoins : ce qui ne change pas", () => {
  it("un module sans standard « heute » garde sa KW sans limite (LN-Eingang : kw null ; KW fixe)", () => {
    const s = lager(); zustandMerken("ln-eingang", Z(KW44), s, DO_KW46);
    expect(zustandLesen("ln-eingang", { kw: null }, s, MI_KW47).kw).toEqual(KW44);
    expect(zustandLesen("ln-eingang", {}, s, MI_KW47).kw).toEqual(KW44);
  });
  it("« pas de KW choisie » (null) gardé reste null dans sa semaine ; un état ancien sans date de garde se lit comme avant", () => {
    const s = lager(); zustandMerken("m", Z(null), s, DO_KW46);
    expect(zustandLesen("m", { kw: "heute" }, s, SO_KW46).kw).toBe(null);
    const alt = { getItem: () => JSON.stringify({ v: 1, filter: {}, gruppe: null, kw: KW44 }) };
    expect(zustandLesen("m", { kw: "heute" }, alt, MI_KW47).kw).toEqual(KW44);
  });
  it("la clé et la forme gardées restent celles de la maison, plus la semaine de garde", () => {
    const s = lager(); zustandMerken("m", Z(KW46), s, DO_KW46);
    expect(JSON.parse(s._m.get("app:modulnav:m"))).toEqual({ v: 1, filter: { art: "Rückgabe" }, gruppe: "baustelle", kw: KW46, am: "2026-W46" });
  });
});
