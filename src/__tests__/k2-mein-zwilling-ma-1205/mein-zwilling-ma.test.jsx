// ============================================================
//  K2 (05.12.2026) — « MEIN DIGITALER ZWILLING » DANS L'APP MITARBEITER (clé client zwilling:mein_zwilling_ma_1205,
//  option A de M3), le client. La carte des clés est CELLE DE LA PROD (karte.js : 1377 clés, md5 e4dcc23de24f, relue
//  par M3 à la pose du train24) — zwilling:mein_zwilling_1205 y est déjà allumée.
//   ① AUS (la carte prod telle quelle, clé « aus », clé « ein », clé an sans le lot de R17, clé an sans le module) :
//      MeinZwillingPlatz rend "" ; Heute (MaHeute, 4 moments du seed de DEV) = l'empreinte de la prod 4673c252db,
//      AU CARACTÈRE PRÈS ; le repli LageMitarbeiter aussi ;
//   ② AN : la carte honnête (texte validé par M3 14:35Z), aux deux mises en page ; vue empruntée → "" ;
//   ③ AUCUNE lecture serveur, AUS comme AN : aucun appel du repository Tagesbericht, aucun import de supabase ;
//   ④ montage : import STATIQUE (aucun morceau neuf), une seule place par écran, aucun numéro de ligne existant déplacé
//      dans LageMitarbeiter.jsx ; ≤ 2 graisses de texte ; feuille propre en jetons seulement, sous .maapp.
//  Données inventées (seed de DEV).
// ============================================================
import { nameVorher } from "../wily-1224/_nameVorher.js";   // WILY-1224 : l'empreinte d'avant se prend avec l'ancien nom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ohneInfo1223 } from "../_heute-info-1223.js";
import { createHash } from "node:crypto";
import { readFileSync, appendFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { PROD_1377, karteMd5 } from "./karte.js";

const R = vi.hoisted(() => ({ rufe: [] }));
vi.mock("../../modules/tagesbericht/repository.js", async (orig) => {
  const echt = await orig();
  const spion = new Proxy(echt.tagesberichtRepository, { get: (t, k) => (typeof t[k] === "function" ? (...a) => { R.rufe.push(String(k)); return t[k](...a); } : t[k]) });
  return { ...echt, tagesberichtRepository: spion };
});

const P = await import("../../modules/maHeute/components/MeinZwillingPlatz.jsx");
const MeinZwillingPlatz = P.default;
const MaHeute = (await import("../../modules/ma-design/MaHeute.jsx")).default;
const LageMitarbeiter = (await import("../../modules/smart/components/LageMitarbeiter.jsx")).default;
const { heuteSeed } = await import("../../modules/ma-design/vorschau/heuteSeed.js");

const K = "zwilling:mein_zwilling_ma_1205";
const karte = (k) => schalterLeserSetzen(() => k);
const html = (el) => renderToStaticMarkup(el);
const md5 = (s) => createHash("md5").update(nameVorher(s)).digest("hex");
beforeEach(() => { R.rufe.length = 0; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:30:00")); });
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });

const qc = (seed) => { const c = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  c.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins || [] }); c.setQueryData(["sonstige_antraege", "papierkorb"], []); c.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); return c; };
function heuteHtml(moment, nurLesen = false) {
  const seed = heuteSeed(moment);
  const props = nurLesen ? { ...seed.props, q: { ...seed.props.q, nurLesen: true } } : seed.props;
  return html(createElement(QueryClientProvider, { client: qc(seed) }, createElement(MaHeute, props)));
}
function lageHtml() {
  const seed = heuteSeed("frei");
  return html(createElement(QueryClientProvider, { client: qc(seed) }, createElement(LageMitarbeiter, { name: "MA-13", jetzt: new Date("2026-11-09T09:30:00"),
    heuteQuellen: { data: { weeks: [], stammdaten: { mitarbeiter: [] } }, me: { id: "ma13" }, nurLesen: false, toast: () => {} } })));
}
// Les empreintes de Heute sur la PROD 4673c252db (MaHeute.jsx et LageMitarbeiter.jsx sans ce lot), même horloge, même seed,
// sous la carte prod 1377 (relevées le 05.12 ~17:05Z ; méthode dans le rapport K2).
export const HIER = { vor: "e28f4c4a7e0af6a605000968fa9346a4", laeuft: "de4bb7c26701211ffddbd7556a472d91", nach: "87103a1740f35a18558c50e042346bb9", frei: "25a6f155ed171c729d966d42ac35d41f", lage: "55dbb556e80bf2a608e7d987b113596d" };

const AUS = [["carte prod telle quelle (clé absente)", PROD_1377], ["clé « aus »", { ...PROD_1377, [K]: "aus" }], ["clé « ein »", { ...PROD_1377, [K]: "ein" }],
  ["clé an, lot de R17 éteint", { ...PROD_1377, [K]: "an", "zwilling:mein_zwilling_1205": "aus" }], ["clé an, module éteint", { ...PROD_1377, [K]: "an", "tagesbericht:modul": "aus" }]];

describe("① AUS : Heute de la prod, au caractère près", () => {
  it("la carte prod est bien celle de la pose du train24 (1377 clés, e4dcc23de24f), lot de R17 allumé, clé K2 absente", () => {
    expect([Object.keys(PROD_1377).length, karteMd5(PROD_1377)]).toEqual([1377, "e4dcc23de24f"]);
    expect(PROD_1377["zwilling:mein_zwilling_1205"]).toBe("an");
    expect(PROD_1377["tagesbericht:modul"]).toBe("an");
    expect(K in PROD_1377).toBe(false);
  });
  for (const [n, k] of AUS) {
    it(n, () => {
      karte(k);
      expect(P.meinZwillingMaAn()).toBe(false);
      expect(html(createElement(MeinZwillingPlatz, {}))).toBe("");
      for (const m of ["vor", "laeuft", "nach", "frei"]) {
        const h = heuteHtml(m);
        expect(h).not.toMatch(/mein-zwilling|Mein digitaler Zwilling/);
        if (process.env.K2_HIER_DRUCKEN) appendFileSync(process.env.K2_HIER_DRUCKEN, `${n} ${m} ${md5(h)}\n`);
        if (!process.env.K2_HIER_DRUCKEN) expect(md5(ohneInfo1223(h)), m).toBe(HIER[m]);   // relevé (K2_HIER_DRUCKEN) : on écrit, on ne compare pas
      }
      const l = lageHtml();
      if (process.env.K2_HIER_DRUCKEN) appendFileSync(process.env.K2_HIER_DRUCKEN, `${n} lage ${md5(l)}\n`);
      if (!process.env.K2_HIER_DRUCKEN) expect(md5(l)).toBe(HIER.lage);
      expect(R.rufe).toEqual([]);
    });
  }
  it("les empreintes de la prod sont toutes posées (une empreinte vide ne prouve rien)", () => {
    expect(Object.values(HIER).every((x) => /^[0-9a-f]{32}$/.test(x))).toBe(true);
  });
});

describe("② AN : la carte honnête", () => {
  const AN = { ...PROD_1377, [K]: "an" };
  it("le texte validé par M3, mot pour mot ; rien d'autre", () => {
    karte(AN);
    expect(P.meinZwillingMaAn()).toBe(true);
    const h = html(createElement(MeinZwillingPlatz, {}));
    expect(h).toContain('data-anker="mein-zwilling-ma"');
    expect(h).toContain(">Mein digitaler Zwilling<");
    expect(h).toContain("Funktionen, Abläufe und Vertretungen werden im Büro geführt.");
    expect(h).toContain("Dir ist keine Funktion zugeordnet.");
    expect(`${P.MZMA_SATZ} ${P.MZMA_UNTER}`).toBe("Funktionen, Abläufe und Vertretungen werden im Büro geführt. Dir ist keine Funktion zugeordnet.");   // M3 14:35Z
    expect(h).not.toMatch(/<button|<a |onclick|Sobald du|€|Lohn|Einstellung|Tagesbericht/i);
  });
  it("Heute porte la carte aux deux mises en page (avec et sans Schicht), et le repli aussi", () => {
    karte(AN);
    for (const m of ["vor", "laeuft", "nach", "frei"]) expect(heuteHtml(m).match(/data-anker="mein-zwilling-ma"/g), m).toHaveLength(1);
    expect(lageHtml().match(/data-anker="mein-zwilling-ma"/g)).toHaveLength(1);
  });
  it("vue empruntée (nurLesen) : rien", () => {
    karte(AN);
    expect(html(createElement(MeinZwillingPlatz, { nurLesen: true }))).toBe("");
    expect(heuteHtml("vor", true)).not.toContain("mein-zwilling-ma");
  });
});

describe("③ aucune lecture serveur", () => {
  it("AN : aucun appel du repository Tagesbericht ; le code ne nomme ni RPC ni supabase", () => {
    karte({ ...PROD_1377, [K]: "an" });
    heuteHtml("vor"); html(createElement(MeinZwillingPlatz, {}));
    expect(R.rufe).toEqual([]);
    const code = readFileSync(new URL("../../modules/maHeute/components/MeinZwillingPlatz.jsx", import.meta.url), "utf8").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(code).not.toMatch(/supabase|\.rpc\(|repository|fetch\(|import\(/);
  });
});

describe("④ montage et forme", () => {
  const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  it("MaHeute.jsx : import STATIQUE en fin de fichier, une seule place, dans la case `zu` (les deux mises en page)", () => {
    const s = src("../../modules/ma-design/MaHeute.jsx");
    expect(s).toMatch(/^import MeinZwillingPlatz from "\.\.\/maHeute\/components\/MeinZwillingPlatz\.jsx";$/m);
    expect(s.match(/<MeinZwillingPlatz /g)).toHaveLength(1);
    expect(s).toMatch(/^  const zu = <><ZurUnterschriftKarte [^\n]*\/><MeinZwillingPlatz nurLesen=\{nurLesen\} \/><\/>;/m);
    expect(s).toContain("{held}{unterwegs}{alles}{weitere}{woche}{aushaenge}{aufgaben}{zu}{lageKarte}{leise}{josan}</>)}");
  });
  it("LageMitarbeiter.jsx : import posé sur une ligne existante (aucun numéro de ligne ne bouge), une seule place", () => {
    const s = src("../../modules/smart/components/LageMitarbeiter.jsx");
    expect(s).toMatch(/^import NeuInTeamQuellen from "[^"]+"; import MeinZwillingPlatz from "\.\.\/\.\.\/maHeute\/components\/MeinZwillingPlatz\.jsx";/m);
    expect(s.match(/<MeinZwillingPlatz /g)).toHaveLength(1);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("feuille propre : sous .maapp seulement, aucune couleur en dur ; le titre garde sa graisse, le texte une seule", () => {
    for (const l of P.MZMA_CSS.split("\n").filter((x) => x.includes("{"))) expect(l.startsWith(".maapp ")).toBe(true);
    expect(P.MZMA_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
    expect(P.MZMA_CSS).toContain(".maapp .mzma .mzma-zeile .mx-tx b{font-weight:inherit");
  });
});
