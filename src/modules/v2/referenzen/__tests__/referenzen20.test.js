// Banc C2-REFERENZEN · concept 20.1, 20.2, 20.3, 20.4, 20.5, 20.6, 20.7 — les références de code du chapitre 20
// existent-elles encore ? Le document docs/v2-1216/architektur/REFERENZEN-20.md est-il à jour ?
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseReferenzen, pruefeReferenzen, renderReferenzen, anker, verorte, istLohnPfad, sektionVon } from "../referenzen20.js";
import { knotenIo } from "../knotenIo.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const R = join(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const KONZEPT = readFileSync(join(R, "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"), "utf8");
const DOC = readFileSync(join(R, "docs/v2-1216/architektur/REFERENZEN-20.md"), "utf8");
const refs = parseReferenzen(KONZEPT);
const io = knotenIo(R);
const result = pruefeReferenzen(refs, io);
const von = (s) => result.filter((r) => r.sektion === s);
// les références que le document déclare disparues ou changées (tableau « Références disparues ou changées »)
const docWeg = new Set([...DOC.split("## 20.1")[0].matchAll(/^\| ([SNTR]\d{2}) \| 20\.\d \|/gm)].map((m) => m[1]));

function pruefeSektion(s, anzahl) {
  const rs = von(s);
  expect(rs.length).toBe(anzahl);
  for (const r of rs) {
    if (r.status === "vorhanden") expect(docWeg.has(r.id)).toBe(false);
    else expect(docWeg.has(r.id), `${r.id} ${r.status} fehlt in REFERENZEN-20.md`).toBe(true);
  }
  return rs;
}

describe("concept 20 — références vérifiables", () => {
  it("concept 20.1 — les six révisions figées et le relevé associé existent", () => {
    const rs = von("20.1");
    expect(rs.filter((r) => r.sha).map((r) => r.sha.slice(0, 10))).toEqual(["96c9acc95a", "b06fb79635", "cbc2c5caef", "9aa6f2ba71", "e81c9f001b", "ce5534b662"]);
    for (const r of rs.filter((x) => x.sha)) expect(r.status).toBe(io.flach ? "nicht gelesen" : "vorhanden");
    const relevé = rs.find((r) => !r.sha);
    expect(relevé.pfad).toBe("docs/v2-1216/concept/JOSAN-Limites-jumeau-2026-12-15.md");
    expect(relevé.status).toBe("vorhanden");
  });

  // C2 I154c : S01 (docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md) est revenu sur la ligne par 765d260e4b (« zéro oubli », 19.12) :
  // plus aucune référence S01–S16 disparue.
  it("concept 20.2 — S01–S16 : aucune n'a disparu (S01 rendu par 765d260e4b)", () => {
    const rs = pruefeSektion("20.2", 16);
    expect(rs.filter((r) => r.status !== "vorhanden").map((r) => r.id)).toEqual([]);
  });

  it("concept 20.3 — S17–S37 : les 21 fichiers existent encore", () => {
    const rs = pruefeSektion("20.3", 21);
    expect(rs.every((r) => r.status === "vorhanden")).toBe(true);
  });

  it("concept 20.4 — S38–S60 : les 23 fichiers existent encore", () => {
    const rs = pruefeSektion("20.4", 23);
    expect(rs.every((r) => r.status === "vorhanden")).toBe(true);
  });

  it("concept 20.5 — T01–T16 : fiches et migrations du 14 décembre présentes", () => {
    const rs = pruefeSektion("20.5", 16);
    expect(rs.every((r) => r.status === "vorhanden")).toBe(true);
    expect(rs.filter((r) => r.pfad.startsWith("supabase/migrations/")).map((r) => r.id)).toEqual(["T15", "T16"]);
  });

  // C2 I154c : N16 (selbst.js L42-L51) a deux lignes de commentaire corrigées par 0fec36947a (A23, exemples 661/104/765) :
  // l'extrait n'est plus qu'en partie là (« Auszug teilweise »), le document le déclare. Toutes les autres : vorhanden.
  // K-CORR-PREEX-B (20.12) : N08 (kette.js L311-L326) n'est plus qu'en partie là — f05f4bc6e6 (K-Q6, Q6 corrigé dans le Regler,
  // fix:v2_q6_korrelation_1219) a réécrit L309-L322, exprès ; 5/11 Ankerzeilen. Document régénéré par scripts/referenzen-20/referenzen.mjs.
  it("concept 20.6 — N01–N31 : extraits retrouvés (ligne approximative), N08 (f05f4bc6e6) et N16 (0fec36947a) en partie", () => {
    const rs = pruefeSektion("20.6", 31);
    expect(rs.filter((r) => r.status !== "vorhanden").map((r) => [r.id, r.status])).toEqual([["N08", "Auszug teilweise"], ["N16", "Auszug teilweise"]]);
    if (!io.flach) for (const r of rs.filter((x) => x.von && x.status === "vorhanden")) expect(r.hinweis).toMatch(/Ankerzeilen|kein eindeutiger Anker/);
  });

  it("concept 20.2–20.6 — REFERENZEN-20.md est exactement la sortie du script", () => {
    if (io.flach) { expect(DOC).toContain("Total : 114 références"); return; }
    expect(DOC).toBe(renderReferenzen(result) + "\n");
  });

  it("concept 20.7 — limites : la présence ne prouve ni activation ni résultat ; contrôle pur", () => {
    expect(DOC).toMatch(/prouve seulement la PRÉSENCE/);
    // cas synthétiques : rien de réel n'est lu
    const text = ["[S02]: https://github.com/Wilyjames/josan-app/blob/" + "a".repeat(40) + "/src/x.js#L2-L4",
      "[N05]: https://github.com/Wilyjames/josan-app/blob/" + "a".repeat(40) + "/src/weg.js",
      "[T01]: https://github.com/Wilyjames/josan-app/blob/" + "a".repeat(40) + "/src/lib/lohnsaetze.js"].join("\n");
    const rs = parseReferenzen(text);
    expect(rs.map((r) => [r.id, r.sektion])).toEqual([["S02", "20.2"], ["N05", "20.6"], ["T01", "20.5"]]);
    const gelesen = [];
    const alt = "kopf\nconst eins = rechne(1);\nconst zwei = rechne(2);\nconst drei = rechne(3);\n";
    const fake = (heute) => ({
      datei: (p) => { gelesen.push(p); return p === "src/x.js" ? heute : null; },
      alt: () => alt, commit: () => true, vorfahr: () => true, gleichnamig: (n) => (n === "weg.js" ? ["src/neu/weg.js"] : []),
    });
    const [a, b, c] = pruefeReferenzen(rs, fake("// neu\n" + alt));
    expect([a.status, a.hinweis]).toEqual(["vorhanden", "heute ~L3-L5 (+1) · 3/3 Ankerzeilen"]);
    expect([b.status, b.hinweis]).toEqual(["verschwunden", "gleichnamig heute: src/neu/weg.js"]);
    expect(c.status).toBe("nicht gelesen (Lohn)");
    expect(gelesen).not.toContain("src/lib/lohnsaetze.js");
    expect(pruefeReferenzen(rs.slice(0, 1), fake("ganz\nanders\n"))[0].status).toBe("Auszug verändert");
    expect(pruefeReferenzen(rs.slice(0, 1), fake("const eins = rechne(1);\n"))[0].status).toBe("Auszug teilweise");
    expect(verorte(anker(alt, 2, 4), alt)).toEqual({ gefunden: 3, delta: 0 });
    expect(istLohnPfad("src/modules/lohn/x.js") && istLohnPfad("src/lib/woche.js") && !istLohnPfad("src/lib/wochen.js")).toBe(true);
    expect(istLohnPfad("src/modules/zeitbefund/maLohnSicht.js") && istLohnPfad("src/lib/lohnsaetze.js")).toBe(true);
    expect(sektionVon("S16") + sektionVon("S17") + sektionVon("S38")).toBe("20.220.320.4");
  });

  it("app identique : aucun fichier de l'app n'importe v2/referenzen (outil de contrôle, sans clé)", () => {
    const treffer = [];
    const lauf = (d) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) { if (!p.endsWith(join("v2", "referenzen")) && !istLohnPfad(p.slice(R.length + 1) + "/")) lauf(p); }
        else if (/\.(jsx?|mjs)$/.test(n) && !istLohnPfad(p.slice(R.length + 1)) && /v2\/referenzen/.test(readFileSync(p, "utf8"))) treffer.push(p);
      }
    };
    lauf(join(R, "src"));
    expect(treffer).toEqual([]);
  });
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
