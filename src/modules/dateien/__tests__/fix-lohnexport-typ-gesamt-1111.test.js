// ============================================================
//  12.11.2026 · FIX-LOHNEXPORT-TYP (M2) — LE GESAMT TOMBAIT SANS UN MOT.
//
//  CONSTAT : `exportTyp(art, modul)` rangeait une art hors de ses cas « sous
//  son propre nom en capitales ». La décision 42 (01.10.2026, 5eb6cf7467) a
//  ajouté au Lohn-Monat le fichier Gesamt, `exportSpur("gesamt", …)` — un
//  CSV — et personne ne l'a câblé : il devenait « GESAMT ». L'art `gesamt`
//  est bien admise par `lohn_exporte_art_liste` (E9), mais le TYPE « GESAMT »
//  n'est pas dans `lohn_exporte_typ` (DATEV, CSV, PDF, Excel, Nachweis,
//  Verlauf) : la reprise vers `lohn_exporte` l'écartait par son filtre de
//  type, et rien ne le disait — ni console, ni toast, ni statut.
//
//  CE QUE CE BANC GARDE :
//   ① les listes du SERVEUR, lues dans les migrations (art : E9 ; type :
//     20260912170000 ; filtre de la reprise : 20261008100000) ;
//   ② chaque porte RÉELLE (lue dans le code : exportSpur + DATEV Büro) donne
//     une art de la liste E9 ET un type que la table accepte ;
//   ③ « gesamt » est un CSV du Lohn-Monat, mais une PIÈCE à part : il ne
//     remplace pas le CSV du mois, il remplace le Gesamt précédent (et celui
//     d'avant le fix, rangé sous « GESAMT ») ;
//   ④ une porte inconnue ne se perd pas SANS TRACE : la pièce reste au dépôt,
//     `console.warn` parle, la porte rend `typAusserListe`, et l'écran a sa
//     phrase (`lohnExportMeldung`, branchée dans exportSpur).
//  DONNÉES INVENTÉES. Magasin en mémoire, portes réelles.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
// P11 (train 40) : le comportement est derrière read_from["lohn:export_gesamt_csv"] (AUS par défaut).
// Les blocs ①–④ le jouent EIN ; le bloc ⑤ garde l'AUS (la porte d'avant, mot pour mot).
const SCH = vi.hoisted(() => ({ an: true }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (k) => (k === "lohn:export_gesamt_csv" ? SCH.an : false) }));
import {
  exportTyp, exportSchluessel, lohnExportEintrag, lohnExportAblegen, lohnExportMeldung,
  glockenDateien, lohnExportRepository, EXPORT_TYPEN, LOHNEXPORT_KEY,
} from "../lohnexport.js";

const ROOT = process.cwd();
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const liste = (s) => [...s.matchAll(/'([^']*)'/g)].map((m) => m[1]).sort();

/** ① Les listes du serveur, telles que les migrations les posent. */
function artListeE9() {
  const s = lies("supabase/migrations/20261105090000_audit_e9_status_check_4.sql");
  const m = /'lohn_exporte_art_liste',\s*\$c\$art is null or art in \(([^)]*)\)\$c\$/.exec(s);
  return m ? liste(m[1]) : null;
}
function typListeTabelle() {
  const s = lies("supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql");
  const m = /constraint lohn_exporte_typ check \(typ in \(([^)]*)\)\)/.exec(s);
  return m ? liste(m[1]) : null;
}
function typFilterReprise() {
  const s = lies("supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql");
  const m = /\(e->>'typ'\) in \(([^)]*)\)/.exec(s);
  return m ? liste(m[1]) : null;
}

/** ② Les portes réelles : chaque `exportSpur("art", { modul: "…" …` de
 *  LohnBereich.jsx, plus le témoin direct du DATEV Büro (BueroTab.jsx). */
function portenImCode() {
  const lb = lies("src/modules/lohn/components/LohnBereich.jsx");
  const bt = lies("src/modules/lohn/components/BueroTab.jsx");
  const p = [...lb.matchAll(/exportSpur\("([^"]*)",\s*\{\s*modul:\s*"([^"]*)"/g)]
    .map((m) => ({ art: m[1], modul: m[2], quelle: "exportSpur" }));
  const b = [...bt.matchAll(/aktion:\s*"export_([^"]+)",\s*ref:\s*\{\s*modul:\s*"([^"]*)"/g)]
    .map((m) => ({ art: m[1], modul: m[2], quelle: "BueroTab" }));
  return [...p, ...b];
}

const MONAT = "2026-09";
const REF = (extra = {}) => ({ modul: "Lohn-Monat", monat: MONAT, mitarbeiter: 3, ...extra });
const ablegen = (art, ref, opt = {}) =>
  lohnExportAblegen(art, ref, { akteur: "P-TEST-01", drole: "lohn", ...opt });
let warn;

beforeEach(() => {
  SCH.an = true;
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { warn.mockRestore(); });

describe("① les listes du serveur, lues dans les migrations", () => {
  it("art (E9), type (table), filtre de la reprise : trois listes lues", () => {
    expect(artListeE9()).toEqual(["csv", "datev", "excel", "gesamt", "pdf"]);
    expect(typListeTabelle()).toEqual([...EXPORT_TYPEN].sort());
    // La reprise filtre sur la MÊME liste que le CHECK de type : un type hors
    // liste y est écarté sans erreur — d'où le silence que ce banc ferme.
    expect(typFilterReprise()).toEqual(typListeTabelle());
  });
});

describe("② chaque porte réelle donne une art et un type que le serveur accepte", () => {
  it("les neuf portes sont lues dans le code (huit exportSpur + DATEV Büro)", () => {
    const p = portenImCode();
    expect(p.filter((x) => x.quelle === "exportSpur")).toHaveLength(8);
    expect(p.filter((x) => x.quelle === "BueroTab")).toHaveLength(1);
    expect(new Set(p.map((x) => x.art))).toEqual(new Set(artListeE9()));
  });

  it("art ∈ lohn_exporte_art_liste ET type ∈ lohn_exporte_typ, pour chacune", () => {
    const arten = artListeE9();
    const typen = typListeTabelle();
    for (const { art, modul } of portenImCode()) {
      expect(arten, `art ${art} (${modul})`).toContain(art);
      expect(typen, `exportTyp(${art}, ${modul})`).toContain(exportTyp(art, modul));
      const e = lohnExportEintrag(art, REF({ modul }));
      expect(typen, `pièce ${art} (${modul})`).toContain(e.typ);
      expect(arten).toContain(e.art);
    }
  });
});

describe("③ « gesamt » est un CSV du Lohn-Monat, et une pièce à part", () => {
  it("exportTyp('gesamt', 'Lohn-Monat') = CSV", () => {
    expect(exportTyp("gesamt", "Lohn-Monat")).toBe("CSV");
    expect(lohnExportEintrag("gesamt", REF()).typ).toBe("CSV");
  });

  it("sa clef n'est pas celle du CSV du même mois", () => {
    const g = lohnExportEintrag("gesamt", REF());
    const c = lohnExportEintrag("csv", REF());
    expect(g.schluessel).not.toBe(c.schluessel);
    expect(exportSchluessel(g)).toBe(g.schluessel);
    // le CSV simple garde la clef d'hier, à l'octet près
    expect(c.schluessel).toBe(`${MONAT}|CSV|`);
  });

  it("Gesamt puis CSV : aucun n'archive l'autre ; un second Gesamt remplace le premier", async () => {
    const g1 = await ablegen("gesamt", REF({ datei: "Lohn_gesamt_1.csv" }), { inhalt: "a;b\n1;2\n" });
    expect(g1.typAusserListe).toBeUndefined();
    const c = await ablegen("csv", REF({ datei: "Lohn_1.csv" }), { inhalt: "a\n1\n" });
    expect(c.ersetzt, "le CSV a archivé le Gesamt").toBe(null);
    const g2 = await ablegen("gesamt", REF({ datei: "Lohn_gesamt_2.csv" }), { inhalt: "a;b\n1;3\n" });
    expect(g2.ersetzt && g2.ersetzt.id).toBe(g1.eintrag.id);
    const S = await sGet(LOHNEXPORT_KEY, { items: [] });
    const aktuell = S.items.filter((e) => e.status === "aktuell");
    expect(aktuell.map((e) => e.datei).sort()).toEqual(["Lohn_1.csv", "Lohn_gesamt_2.csv"]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("une pièce d'avant le fix (typ « GESAMT ») est remplacée par le Gesamt suivant", async () => {
    await sSet(LOHNEXPORT_KEY, { items: [{ id: "alt-1", monat: MONAT, typ: "GESAMT", art: "gesamt",
      modul: "Lohn-Monat", kanal: "baustelle", mitarbeiter: "", status: "aktuell", ts: "2026-10-02T08:00:00Z" }] });
    const r = await ablegen("gesamt", REF());
    expect(r.ersetzt && r.ersetzt.id).toBe("alt-1");
  });

  it("la cloche compte le Gesamt à part du CSV, et une seule fois s'il est au dépôt ET au journal", async () => {
    const g = await ablegen("gesamt", REF());
    const journal = [{ aktion: "export_gesamt", ref: REF() }, { aktion: "export_csv", ref: REF() }];
    expect(glockenDateien([g.eintrag], journal, MONAT)).toBe(2);
  });
});

describe("④ une porte inconnue ne se perd pas sans trace", () => {
  it("la pièce reste, console.warn parle, la porte rend l'échec", async () => {
    const r = await ablegen("xml", REF({ datei: "Lohn.xml" }));
    expect(r && r.typAusserListe).toBe(true);
    expect(r.fehler).toBe("lohn_exporte_typ");
    expect(r.eintrag.typ).toBe("XML");
    const S = await sGet(LOHNEXPORT_KEY, { items: [] });
    expect(S.items.map((e) => e.typ), "la trace au dépôt").toEqual(["XML"]);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toMatch(/XML/);
    expect(String(warn.mock.calls[0][0])).toMatch(/lohn_exporte_typ/);
  });

  it("l'écran a sa phrase, avant celle du remplacement", async () => {
    await ablegen("xml", REF());
    const r = await ablegen("xml", REF());
    expect(r.ersetzt).toBeTruthy();
    const m = lohnExportMeldung(r);
    expect(m[1]).toBe("err");
    expect(m[0]).toMatch(/„XML“/);
    expect(lohnExportMeldung(null)).toBe(null);
    expect(lohnExportMeldung({ eintrag: { typ: "CSV" }, ersetzt: null })).toBe(null);
    expect(lohnExportMeldung({ eintrag: { typ: "CSV" }, ersetzt: { ts: "2026-09-01T08:00:00Z" } })[1]).toBe("warn");
  });

  it("exportSpur dit ce que lohnExportMeldung rend (plus seulement le remplacement)", () => {
    const lb = lies("src/modules/lohn/components/LohnBereich.jsx");
    const spur = /function exportSpur\([\s\S]*?\n\}/.exec(lb)[0];
    expect(spur).toMatch(/lohnExportMeldung\(r\)/);
  });

  it("un dépôt en panne se dit aussi (console.warn), sans lever", async () => {
    const echt = lohnExportRepository.hinterlegen;
    lohnExportRepository.hinterlegen = async () => { throw new Error("Speicher voll"); };
    try {
      await expect(ablegen("csv", REF())).resolves.toBe(null);
    } finally { lohnExportRepository.hinterlegen = echt; }
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe("⑤ P11 — interrupteur lohn:export_gesamt_csv AUS : la porte d'avant", () => {
  it("AUS : « gesamt » retombe sous « GESAMT », clef sans variante, pas de typAusserListe", async () => {
    SCH.an = false;
    expect(exportTyp("gesamt", "Lohn-Monat")).toBe("GESAMT");
    expect(exportTyp("csv", "Lohn-Monat")).toBe("CSV");
    const e = lohnExportEintrag("gesamt", REF(), "a;b");
    expect(e.typ).toBe("GESAMT");
    expect(e.schluessel).toBe(`${MONAT}|GESAMT|`);
    const r = await ablegen("gesamt", REF(), { inhalt: "a;b" });
    expect(r && r.typAusserListe).toBeUndefined();
    expect(lohnExportMeldung(r)).toBe(null);
  });
  it("EIN : le Gesamt est un CSV à sa clef propre", () => {
    SCH.an = true;
    const e = lohnExportEintrag("gesamt", REF(), "a;b");
    expect(e.typ).toBe("CSV");
    expect(e.schluessel).toBe(`${MONAT}|CSV||gesamt`);
  });
});
