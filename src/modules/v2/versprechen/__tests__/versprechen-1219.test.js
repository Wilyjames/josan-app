// V2 · VERSPRECHEN (C2-AUDIT-00-01, 19.12.2026) — banc ciblé sur les écarts du chapitre 01 relevés par
// docs/plan-1217/audit/AUDIT-00-01.md : concept 1.1 (cinq questions dans l'ordre), 1.2 (quatre états), 1.3 (amélioré ou
// seulement déplacé), 1.4 (critère directeur). Données fictives, aucun nom réel. TZ=UTC et TZ=Europe/Berlin : même résultat.
import { describe, it, expect, afterEach, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import { readFileSync, statSync } from "node:fs";
import { fuenfFragen, FRAGEN, dienstStand, dienstZaehlen, belegteEntlastung, verbessertOderVerlagert } from "../versprechen.js";
import { V2_VERSPRECHEN, v2VersprechenAn } from "../schalter.js";
import { verdikt, schichtSegment, GRUND } from "../../kern/index.js";
import { reinheit } from "../../kern/__tests__/reinheit.js"; import { istPaie as __istPaieC } from "../../../../../scripts/paie-garde.mjs";   // K-REVUE-2 (COORD3) : garde propre du parcours ⑥
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
// K-REVUE-2 R1 : UNE seule liste d'exceptions (égalité EXACTE, règle 13:18Z), pour __ohnePaie ET __wegPaie.
const __AUSNAHMEN = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); if (__AUSNAHMEN.has(r)) return false; return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const HIER = dirname(fileURLToPath(import.meta.url));
const MOD = resolve(HIER, ".."), V2 = resolve(MOD, ".."), SRC = resolve(V2, "../..");
const SEG = schichtSegment("2026-12-14", "22:00", "06:00");
// K-REVUE-2 (COORD3, 19.12) : le banc se garde LUI-MÊME (sans compter sur le setup de C) — `istPaie` de scripts/paie-garde.mjs OU « lohn »
// n'importe où dans le chemin ENTIER (relatif au dépôt, \\ → /), testé AVANT tout stat et toute lecture ; seules les 2 exceptions
// EXACTES de la règle 13:18Z (« digita·lOhne », « signa·lOhne », pas de la paie) passent.
const __wegPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return !__AUSNAHMEN.has(r) && (__istPaieC(r) || /lohn/i.test(r)); };
/** Le parcours ⑥ de src (fichiers de code), garde par le NOM avant stat et lecture ; partagé avec sa contre-épreuve. */
function __alleQuellen() {
  const alle = [];
  const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (__wegPaie(p)) continue; if (statSync(p).isDirectory()) { if (n !== "node_modules") lauf(p); } else if (/\.(js|jsx|mjs)$/.test(n)) alle.push(p); } };   // K-REVUE-2 : le NOM d'abord (chemin entier), avant stat et lecture
  lauf(SRC);
  return alle;
}

describe("concept 1.1 · le premier écran répond à cinq questions, dans cet ordre", () => {
  it("ordre fixe 1 → 5, textes allemands, sans réponse → « nicht gelesen » (rien d'inventé)", () => {
    const r = fuenfFragen({ zusammen: { text: "2 von 3 Zusagen zusammen haltbar" } });
    expect(r.map((x) => x.nr)).toEqual([1, 2, 3, 4, 5]);
    expect(r.map((x) => x.frage)).toEqual(["Was müssen wir sicherstellen?", "Was können wir zusammen halten?",
      "Was kann den Plan noch scheitern lassen?", "Was ändert jede Option?", "Was ist wirklich passiert?"]);
    expect(r.map((x) => x.zustand)).toEqual(["nicht gelesen", "gelesen", "nicht gelesen", "nicht gelesen", "nicht gelesen"]);
    expect(r[1].antwort).toBe("2 von 3 Zusagen zusammen haltbar");
    expect(r[0].antwort).toBe("nicht gelesen");
    expect(fuenfFragen(null).every((x) => x.antwort === "nicht gelesen")).toBe(true);
    expect(FRAGEN.every((f) => f.quelle)).toBe(true);
  });
});

describe("concept 1.2 · tenir le service : bereit, fragil, verhindert, zu prüfen — avec chemin de résolution", () => {
  const v = (zustand, extra = {}) => verdikt({ engagementId: "A", segment: SEG, domaene: "personal", zustand, ...extra });
  it("les quatre états sont distincts ; « fragil » ≠ « zu prüfen »", () => {
    const bereit = dienstStand(v("bereit"));
    const fragil = dienstStand(v("bereit"), { einzelpunkte: ["F-1"] });
    const verh = dienstStand(v("nicht_moeglich", { fehlend: [{ funktion: "SI", anzahl: 1, segment: SEG }], gruende: [{ code: GRUND.FEHLT, text: "SI fehlt" }] }));
    const pruef = dienstStand(v("bereit", { quellen: { personal: "nicht gelesen" } }));
    expect([bereit.stand, fragil.stand, verh.stand, pruef.stand]).toEqual(["bereit", "fragil", "verhindert", "zu_pruefen"]);
    expect([bereit.text, fragil.text, verh.text, pruef.text]).toEqual(["bereit", "fragil", "verhindert", "zu prüfen"]);
    expect(fragil.weg).toEqual(["Hängt allein an F-1: Reserve oder Ersatz vorsehen"]);
    expect(verh.weg).toEqual(["Fehlt: SI × 1 – Ersatz suchen oder Zusage neu verhandeln"]);
    expect(pruef.weg[0]).toBe("Quelle nicht gelesen: personal. Prüfe sie, bevor du dich darauf verlässt.");
    expect(dienstStand(null).stand).toBe("zu_pruefen");
    expect(dienstZaehlen([bereit, fragil, verh, pruef, pruef])).toEqual({ bereit: 1, fragil: 1, verhindert: 1, zu_pruefen: 2 });
    for (const s of [bereit, fragil, verh, pruef]) expect(s.weg.length).toBeGreaterThan(0);
  });
});

describe("concept 1.4 · critère directeur : quelles vacations changent, quand, à quelles conditions, avec quelle preuve", () => {
  const e = { engagementId: "T", baustelle: "Baustelle T", segment: SEG, fest: false, posten: [{ funktion: "SI", anzahl: 2, pflicht: true }] };
  const p = (id, bestaetigt = true) => ({ typ: "person", id, verfuegbar: [SEG], eigenschaften: { funktionen: ["SI"], hebel: "intern", bestaetigt } });
  const mandat = { ziel: { neue: ["T"] }, geschuetzt: [] };
  it("tout lu, renfort confirmé → belegt : la vacation, son heure Berlin, 8 Std.", () => {
    const r = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [p("X")], quellen: { personal: "gelesen" } },
      aktionen: [{ id: "y", label: "Y einsetzen", ressourcen: [p("Y")] }] });
    expect(r.belegt).toBe(true);
    expect(r.schichten.map((s) => [s.engagementId, s.ab, s.bis, s.vorher, s.nachher, s.minuten])).toEqual([["T", "14.12. 22:00", "15.12. 06:00", "nicht bereit", "bereit", 480]]);
    expect(r.text).toBe("8 Std. belegt: Baustelle T ab 14.12. 22:00");
    expect(r.belege).toEqual(["personal: gelesen"]);
    expect(r.kopie).toBe(true);
  });
  it("renfort non confirmé ou source non lue → « Prüfhinweis », jamais un gain affirmé", () => {
    const offen = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [p("X")], quellen: { personal: "gelesen" } },
      aktionen: [{ id: "y", label: "Y einsetzen", ressourcen: [p("Y", false)] }] });
    expect(offen.belegt).toBe(false);
    expect(offen.text).toBe("Prüfhinweis: 8 Std. möglich, erst prüfen – Y noch nicht bestätigt (Y einsetzen)");
    const ungelesen = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [p("X")], quellen: { personal: "nicht gelesen" } },
      aktionen: [{ id: "y", label: "Y einsetzen", ressourcen: [p("Y")] }] });
    expect(ungelesen.belegt).toBe(false);
    expect(ungelesen.text).toContain("Quelle nicht gelesen: personal");
    const nichts = belegteEntlastung({ mandat, zustand: { engagements: [e], ressourcen: [], quellen: {} }, aktionen: [] });
    expect(nichts.text).toBe("Prüfhinweis: erst prüfen – keine Schicht wechselt nachweisbar auf bereit");
  });
});

describe("concept 1.3 · le mois suivant : amélioré ou seulement déplacé ?", () => {
  const ev = (objekt, n) => Array.from({ length: n }, () => ({ objekt }));
  it("baisse sur l'objet traité compensée ailleurs → « nur verlagert » ; vraie baisse → « verbessert »", () => {
    const verl = verbessertOderVerlagert({ vorher: [...ev("A", 5), ...ev("B", 1)], nachher: [...ev("A", 1), ...ev("B", 5)], behandelt: ["A"], wochenVorher: 4, wochenNachher: 4 });
    expect([verl.urteil, verl.text]).toEqual(["nur_verlagert", "Nur verlagert: 4 weniger an den behandelten Stellen, 4 mehr an anderen"]);
    const bess = verbessertOderVerlagert({ vorher: [...ev("A", 5), ...ev("B", 1)], nachher: [...ev("A", 1), ...ev("B", 2)], behandelt: ["A"], wochenVorher: 4, wochenNachher: 4 });
    expect([bess.urteil, bess.zahlen.gesamt]).toEqual(["verbessert", -3]);
    expect(verbessertOderVerlagert({ vorher: ev("A", 2), nachher: ev("A", 3), behandelt: ["A"], wochenVorher: 4, wochenNachher: 4 }).urteil).toBe("nicht_verbessert");
  });
  it("périodes inégales → « nicht vergleichbar » ; rien lu → « nicht gemessen »", () => {
    expect(verbessertOderVerlagert({ vorher: [], nachher: [], behandelt: [], wochenVorher: 4, wochenNachher: 3 }).urteil).toBe("nicht_vergleichbar");
    expect(verbessertOderVerlagert({}).text).toBe("nicht gemessen");
  });
});

describe("pureté, paie, clé AUS", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("aucun supabase, paquet, réseau ; reste dans v2 ; n'importe jamais la paie", () => {
    // K-ROUGES-ESSAI-A (c3, 19.12) : I163e (4833e8cb99, fix:datum_anzeige_1219) fait lire la clé par src/lib/schalterKarte.js.
    // Seule sortie de v2 permise : CE fichier, nommé ; reinheit l'a parcouru (supabase / réseau / paquet y sont cherchés aussi)
    // et il n'importe rien lui-même. Toute autre sortie, et tout autre défaut, rougit.
    const KARTE = resolve(V2, "../../lib/schalterKarte.js");
    const r = reinheit(join(MOD, "versprechen.js"), { erlaubtUnter: V2 });
    expect(r.verboten.filter((v) => v !== `${join(MOD, "versprechen.js")}: verlässt ${V2} → ${KARTE}`)).toEqual([]);
    expect(r.dateien).toContain(KARTE);
    expect(reinheit(KARTE, { erlaubtUnter: dirname(KARTE) }).dateien).toEqual([KARTE]);   // le lecteur de clés n'importe rien
    expect([...readFileSync(join(MOD, "versprechen.js"), "utf8").matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1])
      .filter((x) => /lohn|woche\.js|vertretungQuelle|Abwesenheiten/i.test(x))).toEqual([]);
  });
  it("la clé ne vaut que pour « an » ; absente, aus ou ja → AUS", () => {
    expect(V2_VERSPRECHEN).toBe("concept:v2_versprechen_1219");
    for (const [karte, an] of [[{}, false], [{ [V2_VERSPRECHEN]: "aus" }, false], [{ [V2_VERSPRECHEN]: "ja" }, false], [{ [V2_VERSPRECHEN]: "an" }, true]]) {
      schalterLeserSetzen(() => karte);
      expect(v2VersprechenAn()).toBe(an);
    }
  });
  it("AUS = l'app identique à l'octet : aucun fichier de src n'importe versprechen/ (hors ce banc)", () => {
    const alle = __alleQuellen();
    const importeure = alle.filter((p) => p !== fileURLToPath(import.meta.url) && !p.includes("/__tests__/") && !p.startsWith(MOD + "/versprechen.js") && !p.startsWith(join(MOD, "schalter.js"))
      && !__wegPaie(p) && /from\s+["'][^"']*\/versprechen\/(versprechen|schalter)(\.js)?["']/.test(readFileSync(p, "utf8"))).map((p) => relative(SRC, p));
    expect(importeure).toEqual(["modules/v2/ansicht/ergebnis/verlagert1220.js", "modules/v2/ansicht/inverse/EntlastungBelegt.jsx", "modules/v2/ansicht/lage/fuenfFragen1220.js", "modules/v2/ansicht/lage/zuPruefen1220.js"]);   /* C3 n°70 L2 : zuPruefen1220.js, derrière SA clé AUS fix:v2_lage_zu_pruefen_1220 (banc lage-zu-pruefen-1220 ④ : AUS = 437ee538df à l'octet) */   /* C3 ordre n°70 L1 : liste FERMÉE complétée — fuenfFragen1220.js, derrière SA clé AUS concept:v2_fuenf_fragen_1220 : AUS → fuenfFragenDazu rend null sans rien calculer (banc lage/__tests__/fuenf-fragen-1220 ③ : 72 rendus = 437ee538df à l'octet) */   // C3 K-ENTLASTUNG-BELEGT : liste FERMÉE — le seul importeur, derrière SA clé AUS concept:v2_entlastung_belegt_1219 (+ echte_daten) : AUS → rend null sans rien calculer (banc inverse/__tests__/entlastung-belegt-1219 ②, rendu d'avant calculé)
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

describe("K-REVUE-2 : le parcours ⑥ se garde lui-même (nom, chemin entier, avant toute lecture)", () => {
  it("contre-épreuve sur des noms fabriqués (aucun fichier touché) : bLohnC.js refusé, les 2 exceptions exactes passent, leurs variantes non", () => {
    const spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
    try {
      expect(["src/a/bLohnC.js", "src\\a\\bLohnC.js", "src/lohn/x.js", "src/lib/woche.js", "src/modules/ln/xdigitalOhneDokument.js", "src/modules/ln/DigitalOhneDokument.js", join(__paieWurzel, "src/a/bLohnC.js")].map(__wegPaie))
        .toEqual([true, true, true, true, true, true, true]);
      expect(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js", "src/modules/v2/ansicht/inverse/EntlastungBelegt.jsx"].map(__wegPaie)).toEqual([false, false, false]);
      expect(spione.map((x) => x.mock.calls.length)).toEqual([0, 0, 0, 0]);
    } finally { spione.forEach((x) => x.mockRestore()); }
  });
  it("PARCOURS RÉEL : les 2 exceptions exactes y sont, aucun autre chemin /lohn/i", () => {
    const rel = __alleQuellen().map((p) => __relativ(__paieWurzel, p).split("\\").join("/"));
    expect(rel.length).toBeGreaterThan(1000);
    for (const a of __AUSNAHMEN) expect(rel, a).toContain(a);
    expect(rel.filter((r) => /lohn/i.test(r) && !__AUSNAHMEN.has(r))).toEqual([]);
  });
  it("le parcours ⑥ applique la garde AVANT statSync et AVANT readFileSync (texte du banc)", () => {
    const z = readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n");
    const lauf = z.filter((l) => l.trimStart().startsWith("const lauf = (d) => {"));
    expect(lauf).toHaveLength(1);   // la ligne du parcours ⑥ elle-même (pas une citation)
    expect(lauf[0].indexOf("__wegPaie(p)")).toBeGreaterThan(-1);
    expect(lauf[0].indexOf("__wegPaie(p)")).toBeLessThan(lauf[0].indexOf("statSync(p)"));
    const lies = z.filter((l) => l.includes("readFileSync(p, ") && l.trimStart().startsWith("&&"));
    expect(lies).toHaveLength(1);
    expect(lies[0].indexOf("!__wegPaie(p)")).toBeGreaterThan(-1);
    expect(lies[0].indexOf("!__wegPaie(p)")).toBeLessThan(lies[0].indexOf("readFileSync(p, "));
  });
});
