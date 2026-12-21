// ============================================================
//  AUDIT §17 K1 (18.12.2026) — zweiter.js : clé AUS (rien appelé), clé AN sans dossier stocké = AUS, validations, appels RPC.
//  Seul l'écran A32 (ansicht/zweiter/) importe zweiter.js, derrière zweiterAn (clé AUS = app identique).
// ============================================================
import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { ZWEITER_SCHALTER, zweiterAn, zweiterSetzen, meineDossiers, zweiteLesen, zweiterText } from "../zweiter.js";
// PAIE (V2-RECETTE 19.12, ordre COORD) : git grep n'ouvre JAMAIS un fichier de paie — tout chemin contenant « lohn » (casse ignorée :
// LohnAusgleichHinweis.jsx, app-audit-lohn-*) et les noms de PAIE_NAME sont exclus par pathspec, AVANT toute lecture.
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { execFileSync as __execFile } from "node:child_process";
const __OHNE_PAIE = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude,icase,glob)**/lohn*", ":(exclude)src/modules/lohn", ":!src/lib/woche.js",   /* K-TOUT-4b (20.12) : exclusions littérales de la règle (comme 345cbadc5d) */ ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js", ":(exclude,glob)**/maLohnSicht.js"];

const WURZEL = path.resolve(__dirname, "../../../../..");
const D = { id: "ent-00000000000000a1", erstellt_von: "00000000-0000-0000-0000-000000000003" };
const Z = "00000000-0000-0000-0000-000000000004";
const karte = (an) => (k) => an.includes(k);
const AN = karte(["concept:v2_dossier_1218", ZWEITER_SCHALTER]);
const spion = (antwort) => { const f = async (name, args) => { f.rufe.push([name, args]); return antwort; }; f.rufe = []; return f; };

describe("AUDIT 17 · K1 · zweiter.js", () => {
  it("clé AUS, ou dossier AUS : rien n'est appelé", async () => {
    const rpc = spion({});
    expect(ZWEITER_SCHALTER).toBe("v2audit:k1_zweiter_1218");
    expect(zweiterAn(karte([]))).toBe(false);
    expect(zweiterAn(karte([ZWEITER_SCHALTER]))).toBe(false);
    expect(await zweiterSetzen(D, Z, { rpc, karte: karte([]) })).toEqual({ lief: false, grund: "aus" });
    expect(await meineDossiers({ rpc, karte: karte([ZWEITER_SCHALTER]) })).toEqual({ lief: false, grund: "aus" });
    expect(await zweiteLesen([D.id], { rpc })).toEqual({ lief: false, grund: "aus" });
    expect(rpc.rufe).toEqual([]);
  });
  it("validations avant le serveur", async () => {
    const rpc = spion({});
    expect((await zweiterSetzen({ id: "x" }, Z, { rpc, karte: AN })).fehler).toBe("Dossier ohne gültige Kennung");
    expect((await zweiterSetzen(D, "", { rpc, karte: AN })).fehler).toBe("Zweite Person fehlt");
    expect((await zweiterSetzen(D, D.erstellt_von, { rpc, karte: AN })).fehler).toBe("Zweite Person muss eine andere Person sein");
    expect(rpc.rufe).toEqual([]);
  });
  it("appels RPC et réponses du serveur", async () => {
    const ok = spion({ entscheidung_id: D.id, zweiter: Z, neu: true });
    expect(await zweiterSetzen(D, Z, { rpc: ok, karte: AN })).toEqual({ lief: true, zweite: { entscheidung_id: D.id, zweiter: Z, neu: true } });
    expect(ok.rufe).toEqual([["zwilling_entscheidung_zweiter_setzen", { p_id: D.id, p_zweiter: Z }]]);
    expect(await zweiterSetzen(D, Z, { rpc: spion({ code: "42501" }), karte: AN })).toEqual({ lief: false, grund: "server", code: "42501" });
    expect(await meineDossiers({ rpc: spion([{ id: D.id, rolle: "zweiter" }]), karte: AN })).toEqual({ lief: true, dossiers: [{ id: D.id, rolle: "zweiter" }] });
    const l = spion([{ entscheidung_id: D.id, zweiter: Z }]);
    expect(await zweiteLesen([D.id, D.id, ""], { rpc: l, karte: AN })).toEqual({ lief: true, je: { [D.id]: { entscheidung_id: D.id, zweiter: Z } } });
    expect(l.rufe).toEqual([["zwilling_entscheidung_zweite_lesen", { p_ids: [D.id] }]]);
    expect(await zweiteLesen([], { rpc: l, karte: AN })).toEqual({ lief: true, je: {} });
  });
  it("texte : jamais de nom deviné", () => {
    expect(zweiterText(null)).toBe("Keine zweite Verantwortung");
    expect(zweiterText({ zweiter: Z })).toBe("Zweite Verantwortung: Büro-Konto");
    expect(zweiterText({ zweiter: Z }, "Disposition 2")).toBe("Zweite Verantwortung: Disposition 2");
  });
  it("hors bancs, seul l'écran A32 importe zweiter.js (porte zweiterSichtbar : clé AUS = app identique)", () => {
    let out = "";
    try { out = execFileSync("git", ["grep", "-l", "dossier/zweiter", "--", "src", ...__OHNE_PAIE], { cwd: WURZEL, encoding: "utf8" }); } catch { out = ""; }
    expect(out.split("\n").filter(Boolean).filter((f) => !f.includes("/__tests__/")).sort())
      .toEqual(["src/modules/v2/ansicht/zweiter/V2Zweiter.jsx", "src/modules/v2/ansicht/zweiter/zweiterStand.js",
        "src/modules/v2/ausfuehrung/einAusfuehrer.js"]);   // K-TOUT-4b (20.12) : 5f15a68cfd (K-R6, concept:v2_ein_ausfuehrer) NOMME le chemin dans son registre des exécuteurs (l.47, chaîne « datei »), sans l'importer
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les git grep de ce banc ne parcourent aucun fichier de paie", () => {
  it("git ls-files (suivis + non suivis) avec les mêmes pathspecs : des NOMS seulement, rien n'est ouvert", () => {
    const ls = (...spec) => __execFile("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...spec], { encoding: "utf8", maxBuffer: 1 << 26 })   /* K-TOUT-4b : ENOBUFS (tampon 1 Mio) */.split("\n").filter(Boolean);
    const istPaie = (f) => /lohn/i.test(f) || __PAIE_NAME.test(f);
    const gesucht = ls("src", ...__OHNE_PAIE);
    expect(gesucht.length).toBeGreaterThan(100);
    expect(gesucht.filter(istPaie)).toEqual([]);
    expect(ls("src").filter(istPaie).length).toBeGreaterThan(0);   // l'exclusion porte sur de VRAIS fichiers
    const alle = ls("src");   // la liste complète (des noms) ; aucun chemin de paie n'est nommé à git
    for (const f of ["src/lib/woche.js", "src/components/LohnAusgleichHinweis.jsx", "src/modules/zeitbefund/maLohnSicht.js"]) if (alle.includes(f)) expect(gesucht, f).not.toContain(f);
  });
});
