// V2 · BILDSCHIRME (C2-AUDIT-02-03, 19.12.2026) — banc ciblé sur les écarts du chapitre 02 relevés par
// docs/plan-1217/audit/AUDIT-02-03.md : concept 2.1 (Abläufe par dossier ; trois listes de Mein digitaler Zwilling),
// concept 2.4 (Prognose gegen Ist, deux références), concept 2.5 (inventaires comparés par identifiants).
// Données fictives, aucun nom réel. TZ=UTC et TZ=Europe/Berlin : même résultat (jours ISO seulement).
import { describe, it, expect, afterEach, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import { readFileSync, statSync } from "node:fs";
import { ablaeufeNachDossier, dreiListen, LISTEN, prognoseGegenIst, katalogeVergleichen, NICHT_GELESEN } from "../bildschirme.js";
import { V2_BILDSCHIRME, v2BildschirmeAn } from "../schalter.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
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

const HIER = dirname(fileURLToPath(import.meta.url));
const MOD = resolve(HIER, ".."), V2 = resolve(MOD, ".."), SRC = resolve(V2, "../..");

describe("concept 2.1 · Entscheidungen & Abläufe : 29 étapes en retard sur 30, regroupées par dossier", () => {
  // 30 étapes ouvertes sur 3 dossiers et 2 Abläufe ; 29 échues avant le 15.12, une (D0) le 16.12 ; 2 décisions (D0 en retard) ; 1 processus ouvert.
  const schritte = Array.from({ length: 30 }, (_, i) => ({ id: `s${i}`, art: "schritt", dossier: `D${i % 3}`, ablauf: i % 2 ? "A1" : "A2", faelligAm: i === 0 ? "2026-12-16" : "2026-12-10" }));
  const rest = [{ id: "e1", art: "entscheidung", dossier: "D0", faelligAm: "2026-12-14" }, { id: "e2", art: "entscheidung", faelligAm: null },
    { id: "p1", art: "prozess" }, { id: "s-fertig", art: "schritt", dossier: "D1", faelligAm: "2026-12-01", erledigt: true }];
  it("processus, étapes et décisions comptés séparément ; jamais additionnés", () => {
    const r = ablaeufeNachDossier([...schritte, ...rest], { heute: "2026-12-15" });
    expect([r.schritte.offen, r.schritte.verspaetet]).toEqual([30, 29]);
    expect([r.entscheidungen.offen, r.entscheidungen.verspaetet, r.entscheidungen.ohneFrist]).toEqual([2, 1, 1]);
    expect(r.prozesse).toBe(3);   // p1 + A1 + A2
    expect(r.text).toBe("30 offene Schritte · 29 verspätet · 2 offene Entscheidungen · 1 verspätet · 3 Abläufe · 3 Dossiers · 1 ohne Dossier");
  });
  it("regroupement par dossier, le plus en retard d'abord ; une échéance absente n'est jamais « verspätet »", () => {
    const r = ablaeufeNachDossier([...schritte, ...rest], { heute: "2026-12-15" });
    expect(r.dossiers.map((d) => [d.dossier, d.schritte, d.entscheidungen, d.verspaetet, d.prozesse])).toEqual([["D0", 10, 1, 10, 2], ["D1", 10, 0, 10, 2], ["D2", 10, 0, 10, 2]]);
  });
  it("sans jour de référence → « verspätet nicht gemessen » ; rien lu → « nicht gelesen »", () => {
    const r = ablaeufeNachDossier(schritte);
    expect(r.schritte.verspaetet).toBe(null);
    expect(r.text.startsWith("30 offene Schritte · verspätet nicht gemessen")).toBe(true);
    expect(ablaeufeNachDossier(null).stand).toBe(NICHT_GELESEN);
  });
});

describe("concept 2.1 · Mein digitaler Zwilling : trois listes, jamais un total", () => {
  const punkte = [
    { id: "a", profil: "dispo", faelligAm: "2026-12-14" },                                 // ma propre obligation échue
    { id: "b", profil: "dispo", faelligAm: "2026-12-20" },                                 // la mienne, pas encore échue
    { id: "c", profil: "buchhaltung", blockiert: true, hilfeVon: ["dispo"] },               // blocage partagé qui me demande
    { id: "d", profil: "buchhaltung", blockiert: true, hilfeVon: ["einsatzleitung"] },      // blocage d'un autre
    { id: "e", profil: "einsatzleitung" },
    { id: "f", profil: "dispo", faelligAm: "2026-12-01", erledigt: true },
  ];
  it("« Alles erledigt » n'efface pas la file commune : 1 échue, 1 blocage à aider, 3 autres cas", () => {
    const r = dreiListen(punkte, { ich: ["dispo"], heute: "2026-12-15" });
    expect(r.listen.map((l) => [l.titel, l.anzahl, l.ids])).toEqual([
      ["Meine fälligen Pflichten", 1, ["a"]], ["Geteilte Blockaden, die meine Hilfe brauchen", 1, ["c"]], ["Weitere sichtbare Fälle", 3, ["b", "d", "e"]]]);
    expect(r.text).toBe("Meine fälligen Pflichten: 1 · Geteilte Blockaden, die meine Hilfe brauchen: 1 · Weitere sichtbare Fälle: 3");
    expect(r).not.toHaveProperty("gesamt");
  });
  it("sans jour → la liste « fällig » est « nicht gemessen » ; sans profil ou sans lecture → « nicht gelesen »", () => {
    expect(dreiListen(punkte, { ich: ["dispo"] }).listen[0].anzahl).toBe(null);
    expect(dreiListen(punkte, { ich: [] }).stand).toBe(NICHT_GELESEN);
    expect(dreiListen(null, { ich: ["dispo"] }).listen.map((l) => l.anzahl)).toEqual([null, null, null]);
    expect(LISTEN).toHaveLength(3);
  });
});

describe("concept 2.4 · Prognose gegen Ist : plan relu plus tard et exécution documentée, séparément", () => {
  it("les deux disponibles → deux écarts distincts, jamais fondus", () => {
    const r = prognoseGegenIst({ prognose: { stunden: 280.5 }, plan: { stunden: 270, gelesen: true }, ausfuehrung: { stunden: 211.5, gelesen: true }, abgeschlossen: true });
    expect(r.vergleiche.map((v) => [v.key, v.abweichung])).toEqual([["plan", -10.5], ["ausfuehrung", -69]]);
    expect(r.vergleiche[1].text).toBe("gegen die dokumentierte Ausführung: Prognose 280,5 Std. · Ist 211,5 Std. · Abweichung -69 Std.");
    expect(r.text).toBe("beide Vergleiche verfügbar · getrennt, nie zusammengezählt");
  });
  it("on dit laquelle est disponible ; semaine non close ou prévision absente → aucune comparaison", () => {
    const r = prognoseGegenIst({ prognose: { stunden: 100 }, plan: { stunden: 96, gelesen: true }, ausfuehrung: { stunden: 0, gelesen: false }, abgeschlossen: true });
    expect(r.verfuegbar).toEqual(["plan"]);
    expect(r.vergleiche[1]).toMatchObject({ stand: NICHT_GELESEN, abweichung: null });
    expect(r.text).toBe("nur gegen den später gelesenen Plan verfügbar · getrennt, nie zusammengezählt");
    expect(prognoseGegenIst({ prognose: { stunden: 100 }, plan: { stunden: 96, gelesen: true } }).text).toBe("Woche noch nicht abgeschlossen · kein Vergleich");
    expect(prognoseGegenIst({}).text).toBe("Keine Prognose gespeichert");
  });
});

describe("concept 2.5 · 1 535 actions, 3 116 lignes, 765 entrées : comparer les identifiants avant un taux", () => {
  const ids = (p, n, von = 0) => Array.from({ length: n }, (_, i) => `${p}${i + von}`);
  it("unités différentes → aucune quote, seulement les identifiants communs", () => {
    const r = katalogeVergleichen({ name: "Konzept V1", einheit: "Aktionen", ids: ids("x", 1535) }, { name: "Katalog 14.12", einheit: "Katalogzeilen", stand: "14.12", ids: ids("x", 3116, 1000) });
    expect([r.gemeinsam, r.nurA, r.nurB]).toEqual([535, 1000, 2581]);
    expect(r.quote).toEqual({ wert: null, text: "keine Abdeckungsquote: Einheit oder Filter verschieden" });
    expect(r.hinweise).toEqual(["Einheiten verschieden: Aktionen / Katalogzeilen", "Stand verschieden: unbekannt / 14.12"]);
  });
  it("même unité et même filtre → quote sur les identifiants communs ; rien lu → « nicht gelesen »", () => {
    const r = katalogeVergleichen({ name: "Inventar 15.12", einheit: "Einträge", ids: ids("y", 765) }, { name: "Katalog 14.12", einheit: "Einträge", ids: ids("y", 661) });
    expect(r.quote.wert).toBe(86.4);
    expect(r.quote.text).toBe("661 von 765 Einträge aus „Inventar 15.12“ auch in „Katalog 14.12“");
    expect(katalogeVergleichen(null, { einheit: "x", ids: [] }).stand).toBe(NICHT_GELESEN);
  });
});

describe("pureté, paie, clé AUS", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("aucun supabase, paquet, réseau ; n'importe rien, ni la paie", () => {
    expect(reinheit(join(MOD, "bildschirme.js"), { erlaubtUnter: V2 }).verboten).toEqual([]);
    expect([...readFileSync(join(MOD, "bildschirme.js"), "utf8").matchAll(/from\s+["']([^"']+)["']/g)]).toEqual([]);
  });
  it("la clé ne vaut que pour « an » ; absente, aus ou ja → AUS", () => {
    expect(V2_BILDSCHIRME).toBe("concept:v2_bildschirme_1219");
    for (const [karte, an] of [[{}, false], [{ [V2_BILDSCHIRME]: "aus" }, false], [{ [V2_BILDSCHIRME]: "ja" }, false], [{ [V2_BILDSCHIRME]: "an" }, true]]) {
      schalterLeserSetzen(() => karte);
      expect(v2BildschirmeAn()).toBe(an);
    }
  });
  it("AUS = l'app identique à l'octet : aucun fichier de src n'importe bildschirme/ (hors ce banc et la liste APPELANTS)", () => {
    const alle = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "node_modules") lauf(p); } else if (/\.(js|jsx|mjs)$/.test(n)) alle.push(p); } };
    lauf(SRC);
    // 20.12 (C3, lot concept:v2_ablaeufe_dossier_1220) : UN appelant sous sa PROPRE clé AUS (ablaeufeNeu/dossier.js, ablaeufeNachDossier) ; sa clé éteinte, il n'est jamais atteint (banc ablaeufe-dossier-1220)
    const APPELANTS = [join(SRC, "modules/zwillingRegler/ablaeufeNeu/dossier.js"), join(SRC, "modules/zwillingRegler/q2rest/prognoseBasen.js"), join(SRC, "modules/zwillingRegler/q2rest/__tests__/prognose-basen-1220.test.jsx"), join(SRC, "modules/v2/ansicht/selbst/katalogVergleich.js")];   // 20.12 (C3, lot concept:v2_kataloge_vergleich_1220) : katalogeVergleichen sous sa PROPRE clé AUS (selbst/katalogVergleich.js ; banc kataloge-vergleich-1220)   // + concept:v2_prognose_ist_1220 (prognoseBasen.js et son banc)
    const importeure = alle.filter((p) => p !== fileURLToPath(import.meta.url) && !APPELANTS.includes(p) && !p.startsWith(MOD + "/bildschirme.js") && !p.startsWith(join(MOD, "schalter.js"))
      && /from\s+["'][^"']*\/bildschirme\/(bildschirme|schalter)(\.js)?["']/.test(readFileSync(p, "utf8"))).map((p) => relative(SRC, p));
    expect(importeure).toEqual([]);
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
