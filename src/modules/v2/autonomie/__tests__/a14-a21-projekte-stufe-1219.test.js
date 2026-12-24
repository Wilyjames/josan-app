// ============================================================
//  A14 + A21 (audit DOSSIER, CORRECTIONS-AUDIT.md, 19.12.2026) — fenêtre B. Données fictives. Aucun fichier de paie lu.
//  A14 : zulaessigkeit.js disait que Projekte suit « für alle Bereiche » (jusqu'à 4/5) — contraire à niveau4.js (Projekte
//        « bei dir ») et au plafond 2 de la migration 20261218600000_projekte_deckel. Clé concept:v2_projekte_deckel_1219 :
//        AN → Projekte plafonné à 2 (le Zwilling propose seulement, jamais « allein ») ; AUS → sortie identique à l'octet.
//  A21 : la Vernetzung plafonne à 4 (ausfuehren.js, niveau 5 = 4) — VOULU : le serveur n'a aucun ordre de niveau 5
//        (zwilling_auftrag_anlegen refuse p_stufe > 4, migration 20261217120400) ; le niveau 5 est réservé à V12, non construit.
//        Ce banc fige les deux côtés : si l'un bouge sans l'autre, il rougit. Doc : docs/plan-1217/audit/A21-STUFE5-VERNETZUNG.md.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { gesteZulaessig, effektiveStufe, MEISTER, DOMAENEN, domaeneSchluessel, PROJEKTE_DECKEL_SCHLUESSEL, PROJEKTE_HOECHST, PROJEKTE_DECKEL_TEXT } from "../zulaessigkeit.js";

const quelle = (rel) => readFileSync(resolve(__dirname, rel), "utf8");
const ALLES_AN = Object.fromEntries([[MEISTER, "an"], ...DOMAENEN.filter((d) => d !== "netz").map((d) => [domaeneSchluessel(d), "an"])]);
const lage = (karte, seite) => ({ karte, seite, recht: { verantwortlich: true, ausfuehrend: true }, quellen: { plan: "gelesen" },
  jetzt: "2026-12-19T10:00:00Z", zustimmung: { ja: true } });
const SEITEN = [{ global: 4 }, { global: 5 }, { projekte: 4 }, { projekte: 5, global: 1 }, { projekte: 3 }, { global: 3 }, { projekte: 2 }, { projekte: 1, global: 5 }, {}];

describe("A14 · Projekte plafonné à 2 (clé concept:v2_projekte_deckel_1219)", () => {
  it("concordance : PROJEKTE_HOECHST = PROJEKTE_DECKEL du client (texte source, sans import) et = la migration 600000", () => {
    expect(quelle("../../../../lib/vernetzung/wirkung/projekte.js")).toContain(`export const PROJEKTE_DECKEL = ${PROJEKTE_HOECHST};`);
    expect(quelle("../../../../../supabase/migrations/20261218600000_projekte_deckel.sql")).toMatch(/projekte/i);
    // niveau4.js (Projekte « bei dir ») n'est pas encore sur toutes les bases de pose : lu s'il est là
    if (existsSync(resolve(__dirname, "../niveau4.js"))) expect(quelle("../niveau4.js")).toContain('if (txt(e.bereich) === "projekte") return { platz: "bleiben", grund: "projekte"');
  });

  it("AN : aucun réglage (Bereich, « für alle Bereiche », Stufe 5 dispo ou non) ne rend Projekte > 2 ni « könnte von allein »", () => {
    const karte = { ...ALLES_AN, [PROJEKTE_DECKEL_SCHLUESSEL]: "an" };
    for (const seite of SEITEN) for (const stufe5Verfuegbar of [false, true]) for (const noetig of [3, 4, 5]) {
      const r = gesteZulaessig({ id: "projekte:freigabe", domaene: "projekte", noetig }, { ...lage(karte, seite), stufe5Verfuegbar });
      expect(r.koennte).toBe(false);
      expect(r.stufe.wert == null || r.stufe.wert <= PROJEKTE_HOECHST).toBe(true);
      if (r.stufe.wert === PROJEKTE_HOECHST) expect(r.blockaden.some((x) => x.code === "stufe_zu_niedrig")).toBe(true);
    }
    const e = effektiveStufe("projekte", { global: 4 }, { projekteDeckel: true });
    expect(e).toMatchObject({ wert: 2, modus: "vorschlag", projekteGedeckelt: true });
    expect(e.text).toBe(`Stufe 2 (schlägt vor) · Selbstständigkeit · für alle Bereiche · ${PROJEKTE_DECKEL_TEXT}`);
  });

  it("AN : les autres domaines ne bougent pas (même verdict qu'avec la clé AUS)", () => {
    for (const d of [...DOMAENEN, "zentral"]) for (const seite of SEITEN) {
      const aus = gesteZulaessig({ id: `${d}:x`, domaene: d, noetig: 4 }, lage({ ...ALLES_AN }, seite));
      const an = gesteZulaessig({ id: `${d}:x`, domaene: d, noetig: 4 }, lage({ ...ALLES_AN, [PROJEKTE_DECKEL_SCHLUESSEL]: "an" }, seite));
      expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
    }
  });

  it("AUS (absente ou ≠ « an ») : sortie identique à l'octet à l'ancien calcul — Projekte suit encore son réglage", () => {
    for (const v of [undefined, "aus", "AN", "true"]) for (const seite of SEITEN) {
      const karte = v === undefined ? { ...ALLES_AN } : { ...ALLES_AN, [PROJEKTE_DECKEL_SCHLUESSEL]: v };
      const r = gesteZulaessig({ id: "projekte:freigabe", domaene: "projekte", noetig: 4 }, lage(karte, seite));
      expect(r.stufe).toEqual(effektiveStufe("projekte", seite, {}));
      expect(r.stufe.projekteGedeckelt).toBeUndefined();
    }
    expect(effektiveStufe("projekte", { global: 4 }).wert).toBe(4);   // le comportement d'hier, inchangé clé AUS
  });

  it("mutant : sans le plafond, la clé AN laisserait Projekte à 4 (le banc le verrait)", () => {
    const ohne = effektiveStufe("projekte", { projekte: 4 }, { projekteDeckel: false });
    const mit = effektiveStufe("projekte", { projekte: 4 }, { projekteDeckel: true });
    expect(ohne.wert).toBe(4);
    expect(mit.wert).toBe(2);
  });
});

describe("A21 · la Vernetzung plafonne à 4 : voulu (le niveau 5 n'existe pas côté serveur)", () => {
  const AUS = quelle("../../../../lib/vernetzung/ausfuehren.js");
  const GESTEN = quelle("../../../../lib/vernetzung/gesten.js");
  const MIG = quelle("../../../../../supabase/migrations/20261217120400_vernetzung_auftraege.sql");
  it("le client plafonne à 4 et n'a aucun effet de niveau 5", () => {
    // 4687fb83808 (23.12) : 4 reste le plafond ; un geste à quatre yeux s'arrête à 3 (le Zwilling n'est jamais la deuxième personne)
    expect(AUS).toContain("const stufe = Math.min(r.wirksam, deckel, g.vierAugen ? 3 : 4);");
    expect(AUS).toContain('const EFFEKT = Object.freeze({ 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" });');
    expect(GESTEN).toMatch(/Stufe 5 : V12 seulement/);
  });
  it("le serveur refuse tout ordre au-dessus de 4 : un client qui enverrait 5 recevrait « Ungültige Stufe »", () => {
    expect(MIG).toContain("if p_stufe is null or p_stufe < 2 or p_stufe > 4 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;");
  });
  it("la doc A21 existe et dit pourquoi", () => {
    const doc = quelle("../../../../../docs/plan-1217/audit/A21-STUFE5-VERNETZUNG.md");
    expect(doc).toMatch(/p_stufe > 4/);
    expect(doc).toMatch(/V12/);
  });
});
