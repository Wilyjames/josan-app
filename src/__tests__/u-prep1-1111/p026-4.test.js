// 026-4 (PATCHS-APPJSX/P026-4.md) — Wochenplan : la carte marque d'un ⛔ (motif en title) la personne que la porte
// refuserait ce jour-là — le même calcul que la Bereitschaft du Kasten.
import { describe, it, expect } from "vitest";
import { nurSicher } from "../../modules/verwaltung/medizinUrteil.js";
import { APP, zeile, zeileNr, klammerAb, ausfuehren, jsxAusfuehren, elemente } from "./_app.js";

const MOTIV = "Testschein Pflicht (abgelaufen · 01.11.26)";
const dayDate = (m, d) => `${m}+${d}`;
const clean = (s) => String(s || "").trim();

/** Les membres de la carte (bloc `const team=…` de WochenboardGrid), exécutés pour un jour. */
function team(sperreVon) {
  const a = zeileNr("const team=b.pers.map((p,pi)=>({pd:p.perDay[d],pi}))");
  const e = zeileNr("uk:ukVon&&effektiveZelle(pd).name?ukVon(");
  const b = { addr: "", titles: [], pers: [{ perDay: [{ gemeldet: "Enno Sandmark", funktion: "SIPO" }] }, { perDay: [{ gemeldet: "Sverre Morgental", funktion: "SIPO" }] }, { perDay: [{ funktion: "SAKRA" }] }] };
  return ausfuehren(APP.slice(a, e + 1).join("\n") + "\nreturn team;", { b, d: 0, bi: 0, clean, funktionKurz: (f) => f, effektiveZelle: (pd) => ({ name: clean(pd.gemeldet), maId: null }), isX: () => false,
    bestVon: null, ngVon: null, ukVon: null, sperreVon,   /* D5 (39) : ngVon (lot ma-erreichbarkeit, null hors PlanEdit EIN) */ dayDate, week: { monday: "2026-11-09" } });
}
describe("A.u-prep1 · 026-4 — la carte du Wochenplan sait qui est gesperrt", () => {
  it("chaque membre porte le motif de la porte pour CE jour (ou null) ; une place sans nom n'est pas jugée", () => {
    const gefragt = [];
    const t = team((pd, dd) => { gefragt.push([pd.gemeldet, dd]); return pd.gemeldet === "Enno Sandmark" ? MOTIV : null; });
    expect(t.map((x) => x.sperre)).toEqual([MOTIV, null, null]);
    expect(gefragt).toEqual([["Enno Sandmark", "2026-11-09+0"], ["Sverre Morgental", "2026-11-09+0"]]);
  });
  it("le rendu pose un ⛔ avec le motif en title et en aria-label, dans le groupe des jetons", async () => {
    const z = zeile('<b className={t.nm&&t.farbe?"bst-nm-"+t.farbe:""}>');
    const stueck = klammerAb(z, z.indexOf("{(t.auto||t.uk")).slice(1, -1);
    const el = await jsxAusfuehren(stueck, { t: { nm: "Enno Sandmark", auto: false, uk: null, sperre: MOTIV }, tt: (s) => s });
    const zeichen = elemente(el, (x) => x.typ === "span" && /wm-sperre/.test(x.props.className || ""));
    expect(zeichen.length).toBe(1);
    expect(zeichen[0].props).toMatchObject({ role: "img", title: MOTIV, "aria-label": MOTIV });
    expect(zeichen[0].kinder).toEqual(["⛔"]);
    expect(el.props.className).toBe("wm-zusatz");
    const ohne = await jsxAusfuehren(stueck, { t: { nm: "Sverre Morgental", auto: false, uk: null, sperre: null }, tt: (s) => s });
    expect(ohne).toBeFalsy();
  });
  it("PlanEdit passe `sperreVon` : la porte (`tuer`) puis `sperrText`, comme la Bereitschaft", async () => {
    const z = zeile("ukVon={(nm,dd,bAdr,bName)=>");
    const i = z.indexOf("sperreVon={");
    expect(i).toBeGreaterThan(-1);
    const gesehen = [];
    const fn = await jsxAusfuehren(klammerAb(z, i + "sperreVon=".length).slice(1, -1), { data: { stammdaten: {} }, personDerZelle: (sd, pd) => ({ ma: { id: "m:" + pd.gemeldet } }), clean, tt: (s) => s, dateLabel: (x) => x, nurSicher,
      tuer: (...a) => { gesehen.push(a); return a[3] === "Enno Sandmark" ? { erlaubt: false, gruende: ["g"] } : { erlaubt: true }; }, sperrText: (g) => (g && g.length ? MOTIV : null) });
    expect(fn({ gemeldet: "Enno Sandmark", funktion: "SIPO", zweitfunktion: "" }, "2026-11-09")).toBe(MOTIV);
    expect(fn({ gemeldet: "Sverre Morgental", funktion: "SIPO" }, "2026-11-09")).toBeNull();
    expect(gesehen[0]).toEqual([{ id: "m:Enno Sandmark" }, "2026-11-09", "SIPO", "Enno Sandmark", ""]);
  });
  it("épingle T7 : la signature de WochenboardGrid finit par `ukVon=null}){`", () => {
    expect(zeile("function WochenboardGrid({").endsWith("ukVon=null}){")).toBe(true);
  });
});
describe("A.u-prep1 · 026-4 — témoin", () => {
  it("sans `sperreVon` (autres hôtes de la grille) : aucun jugement, la carte reste comme avant", () => {
    expect(team(null).map((x) => x.sperre == null)).toEqual([true, true, true]);
    expect(team(null).map((x) => x.nm)).toEqual(["Enno Sandmark", "Sverre Morgental", ""]);
  });
});
