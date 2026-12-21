// ============================================================
//  HOTFIX 17.11.2026 (ordre de Proprietaire, Leitstand Kraftstoff KW47) — « par ordre chronologique, du jour
//  d'aujourd'hui aux jours futurs, pas l'inverse ». L'écran montrait Mi 18.11 (offen) AVANT Di 17.11 (entschieden).
//  Clé NEUVE kraftstoff:chronologisch_heute_zuerst (AUS = à l'identique). Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

let karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const Z = await import("../../modules/kraftstoff/zeitOrdnung.js");

const a = (id, tag, status) => ({ id, status, tag, createdAt: `${tag}T06:00:00Z` });
// le Leitstand passe l'ordre reçu (älteste offene zuerst) ; le banc mélange exprès
const LISTE = [
  a("o18", "2026-11-18", "eingereicht"), a("o16", "2026-11-16", "eingereicht"), a("o19", "2026-11-19", "eingereicht"),
  a("e17", "2026-11-17", "freigegeben"), a("o17", "2026-11-17", "eingereicht"), a("e16", "2026-11-16", "abgelehnt"),
  a("e19", "2026-11-19", "freigegeben"),
];
const tagDer = (x) => x.tag;
const flach = (r) => r.map((ab) => ab.gruppen.map((g) => `${g.schluessel}${ab.abschnitt === "offen" ? "" : "·e"}:${g.eintraege.map((x) => x.id).join(",")}`)).flat();

describe("Leitstand Kraftstoff — aujourd'hui d'abord", () => {
  it("la clé", () => { expect(Z.CHRONO_SCHALTER).toBe("kraftstoff:chronologisch_heute_zuerst"); });

  it("AN · Tag : 17 (aujourd'hui), 18, 19, puis 16 ; dans chaque jour, offen avant entschieden", () => {
    karte = { [Z.CHRONO_SCHALTER]: "an" };
    const r = Z.anfragenNachZeit(LISTE, "tag", tagDer, { heute: "2026-11-17" });
    expect(flach(r)).toEqual(["2026-11-17:o17", "2026-11-17·e:e17", "2026-11-18:o18", "2026-11-19:o19", "2026-11-19·e:e19", "2026-11-16:o16", "2026-11-16·e:e16"]);
    // l'écran ne montre plus Mi 18.11 avant Di 17.11
    const tage = r.map((ab) => ab.gruppen[0].schluessel);
    expect(tage.indexOf("2026-11-17")).toBeLessThan(tage.indexOf("2026-11-18"));
    expect(r[1].gruppen[0].label).toBe("Di 17.11.2026");
  });

  it("AN · plusieurs jours passés : le plus récent d'abord ; « Ohne Datum » en dernier", () => {
    karte = { [Z.CHRONO_SCHALTER]: "an" };
    const r = Z.anfragenNachZeit([...LISTE, a("e14", "2026-11-14", "freigegeben"), { id: "x", status: "eingereicht" }], "tag", (x) => x.tag || null, { heute: "2026-11-17" });
    const k = r.map((ab) => ab.gruppen[0].schluessel);
    expect(k.slice(-3)).toEqual(["2026-11-16", "2026-11-14", Z.OHNE_DATUM]);
  });

  it("AN · KW : semaine courante, puis futures, puis passées", () => {
    karte = { [Z.CHRONO_SCHALTER]: "an" };
    const kw = [a("w46", "2026-11-12", "eingereicht"), a("w48", "2026-11-25", "eingereicht"), a("w47", "2026-11-18", "freigegeben"), a("w49", "2026-12-02", "eingereicht")];
    const r = Z.anfragenNachZeit(kw, "kw", tagDer, { heute: "2026-11-17" });
    expect(r.map((ab) => ab.gruppen[0].eintraege[0].id)).toEqual(["w47", "w48", "w49", "w46"]);
  });

  it("AN · Monat : le mois courant, puis les suivants, puis les passés", () => {
    karte = { [Z.CHRONO_SCHALTER]: "an" };
    const m = [a("okt", "2026-10-30", "eingereicht"), a("dez", "2026-12-01", "eingereicht"), a("nov", "2026-11-02", "freigegeben")];
    expect(Z.anfragenNachZeit(m, "monat", tagDer, { heute: "2026-11-17" }).map((ab) => ab.gruppen[0].schluessel)).toEqual(["2026-11", "2026-12", "2026-10"]);
  });

  it("AN · l'ordre reçu reste DANS chaque sous-groupe", () => {
    karte = { [Z.CHRONO_SCHALTER]: "an" };
    const r = Z.anfragenNachZeit([a("b", "2026-11-17", "eingereicht"), a("a", "2026-11-17", "eingereicht")], "tag", tagDer, { heute: "2026-11-17" });
    expect(r[0].gruppen[0].eintraege.map((x) => x.id)).toEqual(["b", "a"]);
  });

  it("AUS (témoin) : les deux sections d'hier, à l'identique (offen croissant, puis entschieden décroissant)", () => {
    karte = {};
    const r = Z.anfragenNachZeit(LISTE, "tag", tagDer, { heute: "2026-11-17" });
    expect(r.map((x) => x.abschnitt)).toEqual(["offen", "entschieden"]);
    expect(flach(r)).toEqual(["2026-11-16:o16", "2026-11-17:o17", "2026-11-18:o18", "2026-11-19:o19", "2026-11-19·e:e19", "2026-11-17·e:e17", "2026-11-16·e:e16"]);
  });

  it("l'écran passe l'aujourd'hui de Berlin, et garde « · entschieden » par sous-titre", () => {
    const src = readFileSync(new URL("../../modules/kraftstoff/components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
    expect(src).toContain("anfragenNachZeit(sortiert, ordnung, anfrageZeitpunkt, { heute: berlinHeute || null })");
    expect(src).toContain('{g.label}{ab.abschnitt === "offen" ? "" : ` · ${tt("entschieden")}`}');
    expect(readFileSync(new URL("../../../docs/schalter/kraftstoff-chronologisch-heute-zuerst.md", import.meta.url), "utf8")).toContain("kraftstoff:chronologisch_heute_zuerst");
  });
});
