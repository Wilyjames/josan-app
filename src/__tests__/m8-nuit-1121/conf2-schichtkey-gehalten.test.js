// ============================================================
//  NUIT 21.11.2026 (M8.planung, n°235, joint à CONF2-1) — LA RÉPONSE GARDÉE SE JUGE À LA CLÉ OÙ ELLE A ÉTÉ ÉCRITE.
//
//  Sous bestaetigung:plan_tor_1121, la porte (planTor) réécrit `args.schichtKey` à la clé DU MOMENT (rangée effacée au-
//  dessus : p1 → p0). Si l'écriture lève une Kollision et reste GARDÉE en file, elle l'est sous p0 ; l'écran jugeait
//  `antwortGehalten` à sKey(e) de SA semaine (p1, d'avant) : « pas gardée », toast d'erreur, affichage remis.
//  Correctif : le catch du repository (l.374) pose `err.schichtKey` = la clé écrite et `err.gesteSchichtKey` = la clé du
//  geste (avant la porte) ; `antwortGehalten` lit la première quand la seconde est sKey(e), sinon sKey(e) (l'appel
//  d'avant, octet pour octet). Aucune clé neuve. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const file = { zeilen: [], eintrag: null };
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  ausstehendeSchreibungen: () => file.zeilen, ausstandEintrag: () => file.eintrag }));

const { antwortGehalten } = await import("../../modules/bestaetigung/kollisionGehalten.js");

const TAG = "48.KW-2026";
const week = { tag: TAG };
const e = { name: "Erfunden Eins", maId: "erf-1", block: 0, tag: 2, pi: 1 };   // l'Einsatz tel que l'écran le tient (p1)
const gardeSous = (schichtKey, st = "bestaetigt") => {
  file.zeilen = [{ key: "state:conf2", grund: "kollision" }];
  file.eintrag = { grund: "kollision", json: JSON.stringify({ [`${TAG}_erfunden eins`]: { schichten: { [schichtKey]: { st } } } }) };
};
const kollision = (extra = {}) => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true }, extra);
beforeEach(() => { file.zeilen = []; file.eintrag = null; });

describe("n°235 — err.schichtKey : la clé écrite par la porte", () => {
  it("réponse gardée sous la clé DU MOMENT (p0), l'écran tient p1 : antwortGehalten = vrai", () => {
    gardeSous("b0:t2:p0");
    expect(antwortGehalten(kollision({ schichtKey: "b0:t2:p0", gesteSchichtKey: "b0:t2:p1" }), week, e, "bestaetigt")).toBe(true);
  });
  it("err d'un geste pour une AUTRE Schicht (gesteSchichtKey ≠ sKey(e)) : repli sKey(e) — témoin n°72 « andereSchicht »", () => {
    gardeSous("b0:t2:p0");
    expect(antwortGehalten(kollision({ schichtKey: "b0:t2:p0", gesteSchichtKey: "b0:t3:p1" }), week, e, "bestaetigt")).toBe(false);
    expect(antwortGehalten(kollision({ schichtKey: "b0:t2:p0" }), week, e, "bestaetigt")).toBe(false);
  });
  it("sans err.schichtKey : sKey(e), l'appel d'avant (gardée sous p1 → vrai ; sous p0 → faux)", () => {
    gardeSous("b0:t2:p1");
    expect(antwortGehalten(kollision(), week, e, "bestaetigt")).toBe(true);
    gardeSous("b0:t2:p0");
    expect(antwortGehalten(kollision(), week, e, "bestaetigt")).toBe(false);
  });
  it("err.schichtKey vide ou non-texte : repli sKey(e)", () => {
    gardeSous("b0:t2:p1");
    expect(antwortGehalten(kollision({ schichtKey: "", gesteSchichtKey: "b0:t2:p1" }), week, e, "bestaetigt")).toBe(true);
    expect(antwortGehalten(kollision({ schichtKey: 7, gesteSchichtKey: "b0:t2:p1" }), week, e, "bestaetigt")).toBe(true);
  });
  it("le catch du repository pose err.schichtKey (l.374 lue au source : la clé de args, après la porte)", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../../modules/bestaetigung/repository.js", import.meta.url), "utf8");
    const zeile = src.split("\n").find((l) => l.includes("const res = await kv.antwort(args).catch((e) =>"));
    expect(zeile).toBeTruthy();
    expect(zeile).toMatch(/e\.schichtKey = args\.schichtKey; e\.gesteSchichtKey = gesteKey;/);
    expect(src).toMatch(/const gesteKey = args && args\.schichtKey; args = await planTor\(args\);/);
  });
});
