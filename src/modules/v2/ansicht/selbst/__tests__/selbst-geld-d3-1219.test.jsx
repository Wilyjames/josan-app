// ============================================================
//  AUDIT-SELBST D3 (19.12.2026, V2-SELBST) — Geld, une ligne ordinaire de la Selbstständigkeit V2 (fix:selbst_geld_zeile_1219).
//  ① AUS : l'écran d'hier (Geld « ausgeschlossen · nie automatisch », aucune ligne, aucun Stopp), rendu identique avec et
//     sans la clé posée à « aus » ; ② AN : la ligne Geld (niveau, Stopp, place après Abläufe & Netz), la phrase Lexoffice en
//     sous-texte, ses Fälle « nicht gemessen » ; Lohn reste exclu ; ③ le Stopp Geld est accepté par le serveur et coupe
//     le domaine (monde PGlite, toutes les migrations) ; ④ aucune clé allumée par le code (autopilot:geld_1214 non citée).
//  Données inventées ; aucune paie.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { faelleZeilen, faelleLesen, stoppPlan } from "../faelle.js";
import { SELBST_GELD_SCHALTER, GELD_HINWEIS, GELD_NICHT_ALLEIN } from "../geldZeile1219.js";
import { serverBauen } from "../../../../../__tests__/zwei-tabs-c1/_zwei-tabs.js";

const B = ["planung", "terrain", "leistung", "projekte", "geld", "ressourcen", "konformitaet", "kommunikation", "ablaeufe", "zentral"];
const SEITE = { global: 4, darf: true, bereiche: B.map((b) => ({ bereich: b, stufe: b === "projekte" ? 2 : null, wirksam: b === "projekte" ? 2 : 4 })) };
const FAELLE = { tage: 1, von: "2026-12-19", bis: "2026-12-19", bereiche: { planung: { losgeschickt: 2, versuche: 2, beantwortet: 1, geschlossen: null } } };
const an = (wert) => schalterLeserSetzen(() => (wert ? { [SELBST_GELD_SCHALTER]: wert } : {}));
afterEach(() => schalterLeserSetzen(null));

describe("① AUS : l'écran d'hier", () => {
  it("aucune ligne Geld ; Geld « ausgeschlossen » ; même rendu sans clé et clé « aus »", () => {
    an(null);
    const m = faelleZeilen(SEITE, faelleLesen(FAELLE));
    expect(m.zeilen.map((z) => z.bereich)).not.toContain("geld");
    expect(m.ausgeschlossen.map((x) => x.key)).toEqual(["lohn", "geld"]);
    an("aus");
    expect(faelleZeilen(SEITE, faelleLesen(FAELLE))).toEqual(m);   // clé « aus » = absente
  });
});

describe("② AN : Geld, une ligne ordinaire", () => {
  it("la ligne (niveau 4, place après Abläufe & Netz), le sous-texte Lexoffice, Fälle « nicht gemessen » ; Lohn seul exclu", () => {
    an("an");
    const m = faelleZeilen(SEITE, faelleLesen(FAELLE));
    const reihe = m.zeilen.map((z) => z.bereich);
    expect(reihe.indexOf("geld")).toBe(reihe.indexOf("ablaeufe") + 1);
    const g = m.zeilen.find((z) => z.bereich === "geld");
    expect(g).toMatchObject({ name: "Geld", wirksam: 4, gestoppt: false, losgeschickt: null, beantwortet: null, geschlossen: null, hinweis: GELD_HINWEIS });
    expect(m.ausgeschlossen.map((x) => x.key)).toEqual(["lohn"]);
    expect(m.summe.losgeschickt).toBe(2);   // Geld non mesuré : n'entre dans aucune somme
    expect(stoppPlan(g)).toEqual({ stufe: 1, bereich: "geld", art: "stopp", vorher: null });
  });
  it("le rendu dans Chromium : selbst-faelle-1217-chromium.test.js « AUDIT-SELBST D3 » (le rendu serveur ne lit pas la page)", () => {
    const src = fs.readFileSync("src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js", "utf8");
    expect(src).toContain('describe("AUDIT-SELBST D3 · Geld, ligne ordinaire (Chromium)"');
  });
});

describe("③ le serveur : le Stopp Geld passe (GF) et coupe le domaine", () => {
  let S;
  beforeAll(async () => { S = await serverBauen(); await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an" }); }, 900_000);
  afterAll(async () => { if (S) await S.db.close(); });
  it("setzen(1, geld) → niveau Geld 1 ; hors GF 42501 ; Rückgängig → 4", async () => {
    expect((await S.q("select public.autopilot_stufe('geld') s"))[0].s).toBe(4);
    const st = await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "geld", p_grund: null });
    expect(st).toMatchObject({ bereich: "geld", stufe: 1, vorher: null });
    expect((await S.q("select public.autopilot_stufe('geld') s"))[0].s).toBe(1);
    expect(await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 1, p_domaene: "geld", p_grund: null }, "einsatzleiter")).toEqual({ __fehler: "42501" });
    await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: null, p_domaene: "geld", p_grund: null });
    expect((await S.q("select public.autopilot_stufe('geld') s"))[0].s).toBe(4);
  }, 600_000);
});

describe("④ aucune clé allumée par le code", () => {
  it("geldZeile1219.js et faelle.js lisent autopilot:geld_1214 au plus, sans jamais rien régler", () => {
    for (const f of ["geldZeile1219.js", "faelle.js"]) expect(fs.readFileSync(`src/modules/v2/ansicht/selbst/${f}`, "utf8")).not.toMatch(/read_from|schalterSetzen|\.rpc\(|localStorage/);
  });
  it("Stufe 4 mit ausgeschaltetem Geld-Autopilot: die Zeile sagt nicht mehr « allein »; mit beiden Schlüsseln wie die anderen Bereiche; Stufe 3 unverändert", () => {
    const text = (karte, stufe = 4) => { schalterLeserSetzen(() => ({ [SELBST_GELD_SCHALTER]: "an", ...karte })); return faelleZeilen({ ...SEITE, bereiche: SEITE.bereiche.map((b) => (b.bereich === "geld" ? { ...b, wirksam: stufe } : b)) }, faelleLesen(FAELLE)).zeilen; };
    const geld = (l) => l.find((z) => z.bereich === "geld").modusText, plan = (l) => l.find((z) => z.bereich === "planung").modusText;
    expect(geld(text({}))).toBe(GELD_NICHT_ALLEIN); expect(plan(text({}))).toBe("allein, du kannst widersprechen");
    expect(geld(text({ "autopilot:geld_1214": "an" }))).toBe(GELD_NICHT_ALLEIN);
    expect(geld(text({ "autopilot:geld_1214": "an", "zwilling:autopilot_1214": "an" }))).toBe("allein, du kannst widersprechen");
    expect(geld(text({}, 3))).toBe("nach deinem Ja");
  });
});
