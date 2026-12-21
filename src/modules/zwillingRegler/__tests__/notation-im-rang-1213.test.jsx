// ============================================================
//  Z1 · ligne 163 / A9 (13.12.2026) — les faits de la Notation dans le rang des candidats, clé PROPRE
//  zwilling:notation_im_rang_1213 (éteinte, hors pose 2 ; allumage = décision de la propriétaire).  DONNÉES INVENTÉES.
//   ① AUS (absente / « aus » / « AN » / la clé Q3 seule) : axes, poids, rang et raisons d'hier, à l'identique ;
//   ② AN : l'axe lit la dimension du Planungsassistent (zuverlaessigkeitFuer) — sous la médiane = contre (poids 3), au-dessus
//      = pour, sans évènement = neutre, dimension éteinte = non gewichtet ; jamais la note elle-même à l'écran ;
//   ③ AN : le rang bouge d'autant, pas plus (un effet propre, 10, pèse toujours plus) ; la raison le dit ;
//   ④ l'hôte : une ligne dans kandidatAchsen, le poids à part ; aucune lecture neuve, aucun nom écrit.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KEY = "zwilling:notation_im_rang_1213";
const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

// trois candidats proches (même trajet) ; la dimension de fiabilité du groupe : B sous la médiane, C au-dessus, A sans évènement
const SD = { mitarbeiter: [{ id: "a", name: "Testperson A", start: "" }, { id: "b", name: "Testperson B", start: "" }, { id: "c", name: "Testperson C", start: "" }] };
const ZUV = { aktiv: true, werte: { b: 71, c: 96 }, median: 88 };
const CTX = { sd: SD, zuverlaessigkeit: ZUV };
const NAMEN = ["Testperson B", "Testperson A", "Testperson C"];
const rang = async (ctx = CTX) => (await import("../r36/klassement.js")).wirkungsRangliste(NAMEN, { ctx, adresse: "", welt: null, baustelle: "Baustelle Nord" });

describe("① AUS = le rang d'hier", () => {
  it("clé absente, « aus », « AN », ou la clé Q3 seule : aucun axe notation, mêmes rangs, mêmes raisons", async () => {
    await lade({});
    const hier = await rang();
    expect(hier.map((x) => x.name)).toEqual(NAMEN);
    expect(hier.every((x) => x.achsen.every((a) => a.key !== "notation"))).toBe(true);
    for (const karte of [{ [KEY]: "aus" }, { [KEY]: "AN" }, { "zwilling:q3_konzept_1213": "an" }]) {
      await lade(karte);
      expect(await rang(), JSON.stringify(karte)).toEqual(hier);
    }
  });
});

describe("② AN — l'axe, sans note en clair", () => {
  it("sous la médiane = contre (poids 3), au-dessus = pour, sans évènement = neutre ; dimension éteinte = non gewichtet", async () => {
    await lade({ [KEY]: "an" });
    const K = await import("../r36/klassement.js");
    const achse = (n, ctx = CTX) => K.kandidatAchsen(n, { ctx }).find((a) => a.key === "notation");
    expect(achse("Testperson B")).toEqual({ key: "notation", stand: "minus", gewicht: 3, text: "Bewertung unter dem Mittel der Gruppe (Gewicht 3 von 10)" });
    expect(achse("Testperson C")).toMatchObject({ stand: "plus", gewicht: 0, text: "Bewertung über dem Mittel der Gruppe" });
    expect(achse("Testperson A")).toMatchObject({ stand: "neutral", text: "Noch keine Bewertung — zählt wie das Mittel" });
    expect(achse("Testperson B", { sd: SD, zuverlaessigkeit: { ...ZUV, aktiv: false } })).toMatchObject({ stand: "ungemessen", gewicht: 0 });
    expect(achse("Testperson B", { sd: SD })).toMatchObject({ stand: "ungemessen" });
    // la note de la fonction quand le contexte la sait (V1, Wortlaut 157)
    const fuer = { sd: SD, zuverlaessigkeit: ZUV, zuverlaessigkeitFuer: (f) => (f === "150" ? { aktiv: true, werte: { b: 99 }, median: 80 } : null) };
    expect(K.kandidatAchsen("Testperson B", { ctx: fuer, funktion: "150" }).find((a) => a.key === "notation").stand).toBe("plus");
    // jamais la note : ni 71, ni 96, ni 88 dans un texte d'axe
    const texte = NAMEN.flatMap((n) => K.kandidatAchsen(n, { ctx: CTX }).map((a) => a.text)).join(" | ");
    expect(texte).not.toMatch(/\b(71|96|88)\b/);
  });
});

describe("③ AN — le rang bouge d'autant, pas plus", () => {
  it("B passe derrière A et C ; un long trajet (10) pèse toujours plus qu'une bewertung sous la médiane (3) ; la raison le dit", async () => {
    await lade({ [KEY]: "an" });
    const an = await rang();
    expect(an.map((x) => x.name)).toEqual(["Testperson A", "Testperson C", "Testperson B"]);
    expect(an[2].grund).toContain("Weiter hinten: Bewertung unter dem Mittel der Gruppe (Gewicht 3 von 10)");
    const K = await import("../r36/klassement.js");
    const B = K.kandidatAchsen("Testperson B", { ctx: CTX });
    const fern = [...K.kandidatAchsen("Testperson C", { ctx: CTX }).filter((a) => a.key !== "weg"), { key: "weg", stand: "minus", text: "Weiter Weg" }];
    expect(K.wirkungsGewicht(B)).toBe(3 + 1);   // 3 (Bewertung) + 1 (trajet non mesuré, règle d'hier)
    expect(K.wirkungsGewicht(fern)).toBeGreaterThan(K.wirkungsGewicht(B));
    expect(K.eigeneMinus(B)).toBe(0);   // l'axe à poids propre ne compte pas comme effet propre (10)
    const html = r(h((await import("../r36/WirkungsRang.jsx")).default, { kandidaten: NAMEN, ctx: CTX, baustelle: "Baustelle Nord", welt: null })).replace(/\u00a0/g, " ");
    expect(html).toContain("Bewertung unter dem Mittel der Gruppe (Gewicht 3 von 10)");   // l'écran réel du Planungsassistent
    expect(html).not.toMatch(/\b(71|96|88)\b/);
  });
});

describe("④ l'hôte", () => {
  it("une ligne dans kandidatAchsen, le poids à part ; le module ne lit rien et n'écrit aucun nom ; clé propre, hors Q3", () => {
    const k = lies("src/modules/zwillingRegler/r36/klassement.js");
    expect(k).toMatch(/const notation = notationAchse\(name, \{ ctx, funktion, STAND \}\); if \(notation\) achsen\.push\(notation\);/);
    const m = lies("src/modules/zwillingRegler/notationImRang.js");
    expect(m).toContain('export const NOTATION_IM_RANG_SCHALTER = "zwilling:notation_im_rang_1213";');
    expect(m).not.toMatch(/sGet|supabase|fetch\(|from "[^"]*lohn/);
    expect(m).not.toMatch(/q3_konzept/);
  });
});
