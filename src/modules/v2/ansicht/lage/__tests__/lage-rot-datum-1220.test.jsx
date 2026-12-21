// ============================================================
//  V2 · LAGE · fix:v2_rot_datum_1220 (C3 ordre n°70/72, 20.12.2026) — concept 6.5 (l.432) : « Le rouge signale une obligation
//  menacée ou une échéance réellement dépassée, avec une date et un responsable. » Hôte : la liste « noch zu klären » de V2LageVoll.
//  ① clé AN : la marque d'une Schicht überfällig écrit la date d'échéance (« überfällig seit TT.MM.JJJJ · zuständig unbekannt »),
//     ton « warnung », JAMAIS rouge : la ligne de la Lage ne porte aucun responsable, aucun nom n'est deviné ; une Schicht
//     d'aujourd'hui ou à venir n'a pas de marque ;
//  ② l'échéance est celle que la Lage décide déjà : « überfällig » ⇔ iso < heute (offeneSchichten), jours de Berlin, y compris
//     autour des deux changements d'heure ; la date écrite = le premier jour où la Lage le dit ;
//  ③ le moteur pur : un responsable LU donne le rouge (« gefahr »), sans lui jamais ; jour illisible → la marque d'avant ;
//  ④ clé AUS (absente, « aus », « AN », « », lecteur qui lève, clé qui lève) : la Lage entière = la référence (clé ABSENTE, même
//     processus, aucun git ni fichier) à l'octet, liste ouverte ; la marque = `<b>überfällig</b>` ; contre-épreuves.
//  Données INVENTÉES. La liste est ouverte en posant l'état « alle » à la place du `useState(null)` (le rendu statique ne clique pas).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { istIsoTag, plusTage } from "../../../kern/zeit.js";

const kn = vi.hoisted(() => ({ offen: false }));
vi.mock("react", async (orig) => { const m = await orig(); return { ...m, useState: (i) => m.useState(i === null && kn.offen ? "alle" : i) }; });

const { LageVollAnsicht } = await import("../V2LageVoll.jsx");
const { UeberfaelligMarke, marke, V2_ROT_DATUM: K } = await import("../UeberfaelligMarke.jsx");
const { offeneSchichten } = await import("../modell.js");

afterEach(() => { schalterLeserSetzen(null); kn.offen = false; });

const HEUTE = "2026-12-18";
const E = (sid, iso, stunden = 8) => ({ sid, iso, stunden, baustelle: `B-${sid}`, geplant: true, stufen: {} });
const EINSAETZE = [E("a", "2026-12-14"), E("b", "2026-12-17"), E("c", "2026-12-18"), E("d", "2026-12-21"), { ...E("e", "2026-12-10"), stufen: { 3: "bestätigt" } }];
const Q = { verdikte: [], kopie: false, jetzt: 29923200, bis: null, stand: HEUTE, kopf: null, quellen: {} };
const bild = (leser, p = {}) => { schalterLeserSetzen(leser); kn.offen = true; return r(h(LageVollAnsicht, { quelle: Q, kette: null, einsaetze: EINSAETZE, heute: HEUTE, ...p })); };
const marken = (html) => [...html.matchAll(/<b(?: data-ton="[a-z]+")?>(überfällig[^<]*)<\/b>/g)].map((m) => m[0]);
const liste = (html) => (html.match(/<ul class="v2l-offen"[\s\S]*?<\/ul>/) || [""])[0];

describe("① clé AN : la date d'échéance, jamais de rouge sans responsable lu", () => {
  it("deux Schichten überfällig → deux marques datées ; aujourd'hui, demain et la confirmée : aucune marque", () => {
    const html = bild(() => ({ [K]: "an" }));
    expect(marken(liste(html))).toEqual([
      '<b data-ton="warnung">überfällig seit 15.12.2026 · zuständig unbekannt</b>',
      '<b data-ton="warnung">überfällig seit 18.12.2026 · zuständig unbekannt</b>',
    ]);
    expect(liste(html)).not.toMatch(/gefahr/i);
    expect(liste(html)).not.toContain("data-ton=\"gefahr\"");
  });
  it("aucun nom, aucun id, aucun responsable inventé dans la liste", () => {
    const l = liste(bild(() => ({ [K]: "an" })));
    expect(l).not.toMatch(/zuständig: /);
    expect(l.match(/zuständig unbekannt/g).length).toBe(2);
  });
  it("Lage non lue (einsaetze absent) : aucune liste, aucune marque", () => {
    expect(marken(bild(() => ({ [K]: "an" }), { einsaetze: null }))).toEqual([]);
  });
});

describe("② l'échéance est celle que la Lage décide : überfällig ⇔ iso < heute (jours de Berlin)", () => {
  const FENSTER = [["2026-03-26", 8], ["2026-10-23", 8], ["2026-12-28", 8], ["2027-02-25", 8]];   // changements d'heure, fin d'année, fin février
  it("pour chaque couple (iso, heute) : la marque dit « überfällig » exactement quand offeneSchichten le dit", () => {
    let n = 0;
    for (const [start, tage] of FENSTER) for (let i = 0; i < tage; i += 1) for (let j = 0; j < tage; j += 1) {
      const iso = plusTage(start, i), heute = plusTage(start, j);
      const lage = offeneSchichten([E("x", iso)], { heute }).offen[0].ueberfaellig;
      const f = marke(iso, heute);
      expect(f.stand === "ueberfaellig", `${iso} / ${heute}`).toBe(lage);
      expect(lage, `${iso} / ${heute}`).toBe(iso < heute);
      if (lage) { const [J, M, T] = plusTage(iso, 1).split("-"); expect(f.faelligAm, `${iso} / ${heute}`).toBe(`${T}.${M}.${J}`); }
      n += 1;
    }
    expect(n).toBe(256);
  });
});

describe("③ le moteur : le rouge exige une date ET un responsable lu", () => {
  it("responsable lu → rouge avec son nom ; sans lui (vide, espaces) → warnung", () => {
    expect(marke("2026-12-14", HEUTE, "Teamleitung Nord")).toMatchObject({ ton: "gefahr", text: "überfällig seit 15.12.2026 · zuständig: Teamleitung Nord" });
    for (const w of ["", "  ", undefined, null]) expect(marke("2026-12-14", HEUTE, w)).toMatchObject({ ton: "warnung", text: "überfällig seit 15.12.2026 · zuständig unbekannt", verantwortlich: null });
  });
  it("jour illisible → null ; la composante rend alors la marque d'avant, clé AN", () => {
    for (const [iso, heute] of [["", HEUTE], ["2026-12-14", ""], ["14.12.2026", HEUTE], [null, null], [undefined, HEUTE]]) {
      expect(marke(iso, heute)).toBeNull();
      schalterLeserSetzen(() => ({ [K]: "an" }));
      expect(r(h(UeberfaelligMarke, { iso, heute }))).toBe("<b>überfällig</b>");
    }
    for (const t of ["2026-12-14", "2026-12-18"]) expect(istIsoTag(t)).toBe(true);
  });
  it("Schicht pas encore überfällig → la composante rend la marque d'avant (jamais « seit »)", () => {
    schalterLeserSetzen(() => ({ [K]: "an" }));
    expect(r(h(UeberfaelligMarke, { iso: HEUTE, heute: HEUTE }))).toBe("<b>überfällig</b>");
  });
  it("la composante AN : date + warnung ; avec un responsable lu : rouge", () => {
    schalterLeserSetzen(() => ({ [K]: "an" }));
    expect(r(h(UeberfaelligMarke, { iso: "2026-12-14", heute: HEUTE }))).toBe('<b data-ton="warnung">überfällig seit 15.12.2026 · zuständig unbekannt</b>');
    expect(r(h(UeberfaelligMarke, { iso: "2026-12-14", heute: HEUTE, verantwortlich: "Disposition" }))).toBe('<b data-ton="gefahr">überfällig seit 15.12.2026 · zuständig: Disposition</b>');
  });
});

describe("④ clé AUS = la référence (clé ABSENTE, même processus), à l'octet", () => {
  const varianten = [
    ["« aus »", () => ({ [K]: "aus" })], ["« AN »", () => ({ [K]: "AN" })], ["« »", () => ({ [K]: "" })],
    ["lecteur qui lève", () => { throw new Error("carte illisible"); }],
    ["clé qui lève", () => new Proxy({}, { get: (t, k) => { if (k === K) throw new Error("clé illisible"); return t[k]; } })],
  ];
  const SZENEN = [
    {}, { startModus: "festgestellt" }, { startModus: "simulation" }, { einsaetze: null },
    { einsaetze: [E("a", "2026-12-14")] }, { einsaetze: [E("c", HEUTE)] }, { heute: "" }, { heute: "2026-12-14" }, { heute: "2027-01-02" },
  ];
  it("toute la Lage, liste ouverte : chaque variante AUS = la référence ; la marque est `<b>überfällig</b>`", () => {
    let n = 0, mitMarke = 0;
    for (const p of SZENEN) {
      const ref = bild(() => ({}), p);
      for (const [name, leser] of varianten) { expect(bild(leser, p), `${name} · ${JSON.stringify(p)}`).toBe(ref); n += 1; }
      for (const m of marken(liste(ref))) { expect(m).toBe("<b>überfällig</b>"); mitMarke += 1; }
    }
    expect(n).toBe(45);
    expect(mitMarke).toBeGreaterThanOrEqual(6);
  });
  it("identité : la composante AUS rend exactement l'élément d'avant, sur chaque couple de la scène", () => {
    const avant = r(h("b", null, "überfällig"));
    for (const [name, leser] of [["absent", () => ({})], ...varianten]) {
      schalterLeserSetzen(leser);
      for (const [iso, heute] of [["2026-12-14", HEUTE], ["", ""], [HEUTE, HEUTE], ["2027-01-01", "2026-12-01"]]) expect(r(h(UeberfaelligMarke, { iso, heute })), name).toBe(avant);
    }
  });
  it("contre-épreuves : AN ≠ référence ; un octet changé dans la marque rougit la comparaison", () => {
    const ref = bild(() => ({}));
    expect(ref).toContain("<b>überfällig</b>");
    const an = bild(() => ({ [K]: "an" }));
    expect(an).not.toBe(ref);
    expect(ref.replace("<b>überfällig</b>", "<b>überfällig </b>")).not.toBe(bild(() => ({})));
    expect(an.length).toBeGreaterThan(ref.length);
  });
});
