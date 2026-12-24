// ============================================================
//  Z1 · Q6 ligne 209 (13.12.2026) — PAGE REGLER, M4.7 : Ist, Soll, atteignable, paramètres, effet rejoué, effets croisés.
//   ① les effets croisés MESURÉS (q6/wirkung.js) : corrélation sur le Verlauf ; < 4 semaines ou série plate → « angenommen »
//   ② le contenu d'un maillon (GliedZeile) : Ist, Soll et sa source, Erreichbar, les Stellschrauben, leur valeur, « wirkt
//      auf » mesuré, le rejeu sur 4 semaines (HebelRejeu) ; AUS : la liste écrite, pas de rejeu
//   ③ l'onglet d'hier (GliederTab) reçoit les mêmes deux choses sous la clé
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { korrelation, wirkungGemessen } from "../q6/wirkung.js";
import { sollJeGliederVoll } from "../leitstand/kette.js";
import { gliederZiele } from "../reglerPremium/modellVoll.js";
import { GLIED_PARAMETER } from "../leitstand/ReglerVoll.jsx";

const AN = () => _readFromFuerBank({ "zwilling:q6_konzept_1213": "an", "zwilling:regler_premium_1213": "an" });
const AUS = () => _readFromFuerBank({});
afterEach(() => AUS());

// Verlauf inventé : 2 (Geplant) monte et descend ; 3 (Bestätigt) le suit ; 4 va à contre-sens ; 5 est plat
const ANTEILE = {
  2: [0.6, 0.8, 0.7, 0.9, 0.75, 0.95],
  3: [0.5, 0.7, 0.6, 0.85, 0.65, 0.9],
  4: [0.9, 0.6, 0.8, 0.5, 0.7, 0.45],
  5: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
};

describe("Q6 l.209 ① les effets croisés mesurés", () => {
  it("le maillon qui suit est retenu, avec sa force ; le contre-sens et le plat ne le sont pas", () => {
    expect(korrelation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1, 6);
    expect(korrelation([1, 1, 1], [1, 2, 3])).toBeNull();
    const w = wirkungGemessen(ANTEILE, 2, GLIED_PARAMETER[2][0]);
    expect(w.gemessen).toBe(true);
    expect(w.wirkt[0]).toEqual({ nr: 2 });
    expect(w.wirkt.map((x) => x.nr)).toEqual([2, 3]);
    expect(w.wirkt[1].r).toBeGreaterThan(0.9);
  });
  it("une seule semaine, ou un maillon plat : la liste écrite, marquée angenommen ; dès deux semaines c'est mesuré (24.12. : plus de minimum de 4)", () => {
    expect(wirkungGemessen({ 2: [0.5] }, 2, GLIED_PARAMETER[2][0])).toEqual({ gemessen: false, wirkt: [{ nr: 2 }, { nr: 3 }], grund: "zu_wenig_verlauf" });
    expect(wirkungGemessen({ 2: [0.5, 0.6, 0.7] }, 2, GLIED_PARAMETER[2][0])).toEqual({ gemessen: true, wirkt: [{ nr: 2 }] });
    expect(wirkungGemessen(ANTEILE, 5, GLIED_PARAMETER[5][0]).grund).toBe("flach");
  });
});

describe("Q6 l.209 ② le contenu d'un maillon", () => {
  const zeile = async () => {
    const { GliedZeile } = await import("../reglerPremium/GliederPremium.jsx");
    const m = gliederZiele(ANTEILE, sollJeGliederVoll([], ANTEILE));
    const g = m.glieder.find((x) => x.nr === 2);
    return renderToStaticMarkup(h(GliedZeile, { g, offen: true, setOffen: () => {}, fristen: [], zuFrist: () => {}, anteile: ANTEILE }));
  };
  it("AN : Ist / Soll / Erreichbar, les Stellschrauben, « wirkt auf (gemessen) » et le rejeu sur 4 semaines", async () => {
    AN();
    const html = await zeile();
    for (const t of ["Ist", "Soll", "Erreichbar", "Stellschrauben", "Dringlichkeit vor Schichtbeginn", "Plan vor Wochenbeginn bestätigt", "Frist einstellen"]) expect(html).toContain(t);
    expect(html).toContain("95 %");   // l'Ist de la dernière semaine
    expect(html).toContain('data-wirkung="gemessen"');
    expect(html).toContain("Gleichlauf");
    expect(html).not.toContain('data-wirkung="angenommen"');
    expect((html.match(/data-anker="zwilling.regler.glieder.rejeu"/g) || []).length).toBe(GLIED_PARAMETER[2].length);
  });
  it("AUS : la liste écrite, aucun rejeu", async () => {
    AUS();
    const html = await zeile();
    expect(html).not.toContain("data-wirkung");
    expect(html).not.toContain("zwilling.regler.glieder.rejeu");
    expect(html).toContain("wirkt auf");
  });
});

describe("Q6 l.209 ③ l'onglet d'hier", () => {
  // HF3 (13.12) : depuis la fusion F2B, GliederTab monte GliederVoll (ReglerF2b.jsx) ; la Stellschraube y reçoit les deux
  // choses sous la clé (emplacement `mehr` de ZpZeile) ; AUS : « wirkt auf » écrit, comme l'onglet d'hier (Z1 · HF3,
  // q1-kapitel-1 #12 : le portage F2B l'avait perdu).
  it("GliederTab → GliederVoll : effets mesurés et rejeu sous la clé, rien sinon", () => {
    const v = readFileSync(new URL("../leitstand/ReglerVoll.jsx", import.meta.url), "utf8");
    expect(v).toContain("<GliederVoll {...props} parameter={GLIED_PARAMETER} />");
    const s = readFileSync(new URL("../leitstand/ReglerF2b.jsx", import.meta.url), "utf8");
    expect(s).toContain("mehr={q6An() ? <><WirktAuf w={wirkungGemessen(anteile, g.nr, p)} /><HebelRejeu p={p} /></> : <small>{tt(\"wirkt auf\")}: {p.wirkt.map((n) => tt(GLIEDER[n - 1].label)).join(\", \")}</small>}");
  });
});
