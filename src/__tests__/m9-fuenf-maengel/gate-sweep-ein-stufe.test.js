// ============================================================
//  M9 (01.12) · LOT g ⑤ — gate-sweep : `psaArtikelAusgabeBuchen` rangée « nur Lesen ».
//  La porte (verwaltung/repository.js) délègue nue à `psaArtikelAusgabeBuchenKv` (psaAusgabeBestand.js), qui
//  écrit (sSet, logEreignis). La coque d'écriture ne suivait une fonction importée que si elle était le passe-plat
//  d'un magasin exporté : la porte restait « lecture », ses onze contrôles « ohne ». Règle `einStufe`
//  (scripts/v10/gardes/gate-sweep.mjs, `erreicht`) : une porte qui appelle nue une fonction importée dont le
//  corps écrit LUI-MÊME est d'écriture — UN niveau, jamais plus. Mesure : 614 → 615 portes d'écriture, cette seule
//  porte. ROUGE sans la règle (la porte est « L »). Arbre de banc inventé pour la borne d'un niveau.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { balayen, schreibHuelleVon, KRITERIEN } from "../../../scripts/v10/gardes/gate-sweep.mjs";

const BAUM = mkdtempSync(join(tmpdir(), "m9-einstufe-"));
mkdirSync(join(BAUM, "mod"));
writeFileSync(join(BAUM, "mod", "kv.js"), 'export async function buchenKv(a) { await sSet("k", a); return a; }\n');
writeFileSync(join(BAUM, "mod", "weiter.js"), 'import { buchenKv } from "./kv.js";\nexport async function weiter(a) { return buchenKv(a); }\n');
writeFileSync(join(BAUM, "mod", "lesen.js"), 'export async function lesenKv(k) { return sGet(k, null); }\n');
writeFileSync(join(BAUM, "mod", "repo.js"), 'import { buchenKv } from "./kv.js"; import { weiter } from "./weiter.js"; import { lesenKv } from "./lesen.js";\nexport const x = 1;\n');
afterAll(() => rmSync(BAUM, { recursive: true, force: true }));

describe("M9 ⑤ · gate-sweep, la délégation à une fonction importée qui écrit", () => {
  const h = schreibHuelleVon(BAUM);
  const repo = join(BAUM, "mod", "repo.js");
  it("UN niveau : la fonction importée qui écrit elle-même → la porte écrit", () => {
    expect(h.erreicht(repo, "xRepository", "return buchenKv(a);")).toBe(join(BAUM, "mod", "kv.js") + "|buchenKv");
  });
  it("PAS deux : la fonction importée qui n'écrit qu'à travers une autre → lecture (borne)", () => {
    expect(h.erreicht(repo, "xRepository", "return weiter(a);")).toBeNull();
  });
  it("une fonction importée qui ne fait que lire → lecture", () => {
    expect(h.erreicht(repo, "xRepository", "return lesenKv(a);")).toBeNull();
  });
  it("la règle est nommée dans l'empreinte des critères", () => {
    expect(JSON.parse(KRITERIEN).gelernt).toContain("einStufe");
  });
  it("au dépôt : verwaltungRepository.psaArtikelAusgabeBuchen est une porte d'ÉCRITURE", () => {
    const t = balayen().find((x) => x.porte === "verwaltungRepository.psaArtikelAusgabeBuchen");
    expect(t, "la porte est balayée").toBeTruthy();
    expect(t.schreibend).toBe(true);
    expect(t.kontrollen["GOOD ACTOR"].stand).not.toBe("ohne");
  }, 300000);
});
