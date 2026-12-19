// ============================================================
//  A23 · 19.12.2026 (CORRECTIONS-AUDIT, DOSSIER) — « selbst.js:44-45 écrit 661/104/765 en dur, périmé après AUTO-MAX ».
//  Constat : ces chiffres n'étaient QUE des exemples dans deux commentaires (corrigés) ; aucune phrase de l'écran ne les
//  écrit : vorschauSatz, katalogSatz, katalogSatzKlar et katalogStand prennent les nombres de la lecture, et le serveur
//  les COMPTE (zwilling_selbst_vorschau : count(*) sur zwilling_katalog, art = 'aktion'). Ce banc le prouve et garde la
//  règle : ① les phrases suivent la lecture ; ② aucun 661/104/765 dans le code affiché ; INVENTAR_1214 reste un témoin
//  d'archive, importé par aucun écran ; ③ le serveur (PGlite, toutes les migrations) compte le vrai catalogue.
//  Aucune clé : aucune ligne d'écran ne change (deux commentaires seulement). Données inventées ; aucune paie.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { vorschauSatz } from "../../../zwillingRegler/selbst/selbst.js";
import { katalogSatz } from "../../../../lib/lesbarZahlen1215.js";
import { katalogSatzKlar } from "../../../../lib/hotfixChiffresRegler1215.js";
import { katalogStand } from "../katalog.js";
import { serverBauen } from "../../../../__tests__/zwei-tabs-c1/_zwei-tabs.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));

afterEach(() => schalterLeserSetzen(null));
const V = (allein, bleiben, nach = 0) => ({ stufe: 3, aktionen: allein + bleiben + nach, allein, nach_ja: nach, bleiben, warum: { lohn: 3, projekte: bleiben - 3 } });

describe("① les phrases suivent la lecture (aucun chiffre figé)", () => {
  for (const karte of [{}, { "hotfix:lesbar_1215": "an" }, { "hotfix:lesbar_1215": "an", "hotfix:chiffres_regler_1215": "an" }]) {
    it(`vorschauSatz · clés ${JSON.stringify(karte)}`, () => {
      schalterLeserSetzen(() => karte);
      for (const [a, b] of [[812, 93], [7, 1], [0, 40]]) {
        const s = vorschauSatz(V(a, b), { ausgefuehrt: 5 });
        expect(s).toContain(String(a));
        expect(s).not.toMatch(/\b661\b|\b104\b|\b765\b/);
      }
    });
  }
  it("katalogSatz / katalogSatzKlar : le total lu (aktionen), sinon allein + bleiben", () => {
    expect(katalogSatz({ aktionen: 905 })).toBe("905 Katalogeinträge");
    expect(katalogSatz({ allein: 10, bleiben: 2 })).toBe("12 Katalogeinträge");
    expect(katalogSatzKlar({ aktionen: 905 })).toMatch(/^905 Aktionen im Katalog$/);
  });
  it("katalogStand (V2) : les trois nombres de la lecture, « nicht gelesen » sans trace", () => {
    const k = katalogStand({ eintraege: 905, allein: 800, bleiben: 105 }, null);
    expect(k.text).toBe("800 Aktionen laut Einstellung automatisch · 105 bleiben bei dir · 905 Katalogeinträge · heute ausgeführt: nicht gelesen");
    expect(katalogStand({}, null).text).toBe("Einstellung nicht gelesen · heute ausgeführt: nicht gelesen");
  });
});

describe("② le code affiché n'écrit pas 661 / 104 / 765", () => {
  const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const DATEIEN = ["src/modules/zwillingRegler/selbst", "src/modules/v2/ansicht/selbst", "src/modules/v2/autonomie", "src/lib/lesbarZahlen1215.js", "src/lib/hotfixChiffresRegler1215.js"]
    .flatMap((p) => (fs.statSync(p).isDirectory() ? __ohnePaie(p).filter((f) => /\.jsx?$/.test(f)).map((f) => path.join(p, f)) : [p]));
  it("hors commentaires, le seul endroit est le témoin d'archive INVENTAR_1214 (katalog.js)", () => {
    const treffer = [];
    for (const f of DATEIEN) {
      ohneKommentare(fs.readFileSync(f, "utf8")).split("\n").forEach((z, i) => { if (/\b(661|104|765)\b/.test(z)) treffer.push(`${f}:${i + 1}`); });
    }
    expect(treffer.every((t) => t.startsWith("src/modules/v2/autonomie/katalog.js:"))).toBe(true);
    expect(fs.readFileSync("src/modules/v2/autonomie/katalog.js", "utf8")).toContain("eintraege: 765, allein: 661, bleiben: 104,");
  });
  it("INVENTAR_1214 n'est importé par aucun fichier de l'app (bancs seulement)", () => {
    const funde = [];
    const lauf = (d) => { for (const e of __ohnePaie(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/__tests__|node_modules/.test(e.name)) lauf(p); } else if (/\.jsx?$/.test(e.name) && p !== path.join("src", "modules", "v2", "autonomie", "katalog.js") && fs.readFileSync(p, "utf8").includes("INVENTAR_1214")) funde.push(p); } };
    lauf("src");
    expect(funde).toEqual([]);
  });
  it("selbst.js : les deux commentaires d'exemple ne portent plus de chiffre figé", () => {
    const s = fs.readFileSync("src/modules/zwillingRegler/selbst/selbst.js", "utf8");
    expect(s).toContain("« N Aktionen laufen von allein · M bleiben bei dir");
    expect(s).toContain("« K Katalogeinträge, heute X ausgeführt »");
    expect(s).not.toContain("« 661 Aktionen laufen von allein");
  });
});

describe("③ le serveur compte le catalogue (PGlite, toutes les migrations)", () => {
  let S;
  beforeAll(async () => { S = await serverBauen(); await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an" }); }, 600_000);
  afterAll(async () => { if (S) await S.db.close(); });
  it("zwilling_selbststaendigkeit_lesen : aktionen = count(*) du catalogue, allein + nach_ja + vorschlag = aktionen, à chaque niveau", async () => {
    const r = await S.rpc("zwilling_selbststaendigkeit_lesen", {});
    expect(r && r.__fehler).toBeUndefined();
    const n = (await S.q("select count(*)::int n from public.zwilling_katalog where art = 'aktion'"))[0].n;
    expect(n).toBeGreaterThan(0);   // le catalogue des migrations (AUTO-MAX compris), pas un monde vide
    expect(Array.isArray(r.vorschau)).toBe(true);
    expect(r.vorschau).toHaveLength(5);
    for (const v of r.vorschau) {
      expect(v.aktionen).toBe(n);
      expect(v.allein + v.nach_ja + v.vorschlag).toBe(v.aktionen);
      expect(v.allein + v.bleiben).toBe(v.aktionen);
    }
  }, 120_000);
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
