// V2 · MODELL · lot 17b (C2-CITATIONS, 19.12.2026) — concept 3.1 « Comprendre » (cause avérée / dépendance / coïncidence, avec
// preuve) et concept 1.2 « Améliorer l'entreprise » (choix argumenté entre Umorganisation, Schulung, Reservekapazität, Investition).
// Données fictives, aucun nom réel, aucune écriture. TZ=UTC et TZ=Europe/Berlin : même résultat.
import { describe, it, expect, afterEach, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import { readFileSync, statSync } from "node:fs";
import { ursacheVerstehen, verstehenText, VERSTEHEN } from "../verstehen.js";
import { verbesserungWaehlen, KATEGORIEN } from "../verbessern.js";
import { V2_VERSTEHEN, v2VerstehenAn } from "../schalter1219.js";
import { zusammenhang, wiederkehr } from "../entscheidung.js";
import { beziehung } from "../../dossier/beziehung.js";
import { fehlerMasse } from "../../zeit/zeitachse.js";
import { strategieVergleich } from "../../ziel/strategie.js";
import { berlinMinuten } from "../../kern/zeit.js";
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
const MODELL = resolve(HIER, ".."), V2 = resolve(MODELL, ".."), SRC = resolve(V2, "../..");
const S = { von: 100, bis: null };
const bz = (von, nach, extra = {}) => beziehung({ von, nach, typ: "haengt_an", segment: S, quelle: "Test", pruefung: "geprueft", ...extra });
const E = { art: "ereignis", id: "werkstatt" }, F1 = { art: "fahrzeug", id: "F1" }, F2 = { art: "fahrzeug", id: "F2" }, A = { art: "posten", id: "A-SI" };
const ZE = { von: berlinMinuten("2026-12-14", "18:00"), bis: berlinMinuten("2026-12-14", "19:00") };
const ZW = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };
const BELEG = { "ereignis:werkstatt": { quelle: "Werkstattmeldung (Test)" } };

// concept 3.1 : Comprendre — distinguer une cause avérée, une dépendance et une simple coïncidence temporelle
describe("3.1 · comprendre : la cause n'est « belegt » qu'avec sa preuve", () => {
  const rel = [bz(E, F1), bz(F1, A), bz({ art: "person", id: "X" }, { art: "posten", id: "B-SA" }), bz({ art: "person", id: "X" }, { art: "posten", id: "C-SA" })];
  it("chemin vérifié + événement attesté + avant l'effet → belegte Ursache, avec son chemin", () => {
    const r = ursacheVerstehen(rel, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW, belege: BELEG });
    expect([r.art, r.belegt, r.pfad.length, r.gruende, verstehenText(r)]).toEqual(["ursache_belegt", true, 2, [], "belegte Ursache"]);
  });
  it("le même chemin sans attestation, sans moment ou après l'effet → « Ursache nicht belegt », avec chaque motif", () => {
    expect(verstehenText(ursacheVerstehen(rel, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW })))
      .toBe("Ursache nicht belegt: Ereignis von keiner Quelle belegt");
    expect(ursacheVerstehen(rel, "ereignis:werkstatt", "posten:A-SI", { belege: BELEG }).gruende).toEqual(["Zeitpunkt nicht gelesen"]);
    const spaet = { von: ZW.bis + 60, bis: ZW.bis + 120 };
    expect(ursacheVerstehen(rel, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: spaet, zeitWirkung: ZW, belege: BELEG }).gruende).toEqual(["Ereignis beginnt erst nach der Wirkung"]);
  });
  it("relation non vérifiée, facultative ou provisoire → pas de cause ; zusammenhang seul l'aurait appelée « belegte Ursache »", () => {
    for (const [extra, motiv] of [[{ pruefung: "offen" }, "Beziehung fahrzeug:F1 → posten:A-SI nicht geprüft (offen)"], [{ bindung: "fakultativ" }, "Beziehung fahrzeug:F1 → posten:A-SI ist fakultativ"],
      [{ bindung: "provisorisch" }, "Beziehung fahrzeug:F1 → posten:A-SI ist vorläufig"]]) {
      const r2 = [bz(E, F1), bz(F1, A, extra)];
      expect(zusammenhang(r2, "ereignis:werkstatt", "posten:A-SI").art).toBe("ursache");
      const r = ursacheVerstehen(r2, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW, belege: BELEG });
      expect([r.art, r.gruende]).toEqual(["ursache_nicht_belegt", [motiv]]);
    }
  });
  it("alternative encore libre → dépendance sans cause ; alternative attestée hors service → cause", () => {
    const r2 = [bz(E, F1), bz(F1, A, { bindung: "alternativ", gruppe: "fz" }), bz(F2, A, { bindung: "alternativ", gruppe: "fz" })];
    expect(ursacheVerstehen(r2, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW, belege: BELEG }).gruende).toEqual(["Alternative vorhanden (fahrzeug:F2)"]);
    const beide = { ...BELEG, "fahrzeug:F2": { quelle: "Werkstattmeldung (Test)", ausgefallen: true } };
    expect(ursacheVerstehen(r2, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW, belege: beide }).art).toBe("ursache_belegt");
    const ohneQuelle = { ...BELEG, "fahrzeug:F2": { ausgefallen: true } };
    expect(ursacheVerstehen(r2, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW, belege: ohneQuelle }).art).toBe("ursache_nicht_belegt");
  });
  it("dépendance commune, coïncidence, aucun lien : la sortie de zusammenhang est reprise telle quelle", () => {
    expect(ursacheVerstehen(rel, "posten:B-SA", "posten:C-SA")).toMatchObject({ art: "abhaengigkeit", gemeinsam: ["person:X"], text: VERSTEHEN.abhaengigkeit, belegt: false });
    expect(ursacheVerstehen(rel, "posten:A-SI", "posten:B-SA", { zeitEreignis: { von: 0, bis: 10 }, zeitWirkung: { von: 5, bis: 20 } }).text).toBe("nur zeitlich zusammen");
    expect(ursacheVerstehen(rel, "posten:A-SI", "posten:B-SA").art).toBe("kein_zusammenhang");
    expect(ursacheVerstehen(rel, "", "posten:A-SI").art).toBe("unbekannt");
  });
  it("relation hors de la fenêtre → aucun chemin valable", () => {
    const r = ursacheVerstehen(rel, "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW, belege: BELEG, fenster: { von: 0, bis: 50 } });
    expect([r.art, r.gruende]).toEqual(["ursache_nicht_belegt", ["kein Pfad im Gültigkeitsfenster"]]);
  });
});

// concept 1.2 : Améliorer l'entreprise — choix argumenté entre réorganisation, formation, capacité de réserve, investissement
describe("1.2 · améliorer l'entreprise : un choix argumenté parmi quatre catégories", () => {
  const opt = (id, art, gewonnenMinuten, verfuegbarAb, kosten = null, annahmen = []) => ({ id, art, label: id, verfuegbarAb, gewonnenMinuten,
    kosten: kosten == null ? { betrag: null, quelle: null, text: "nicht gemessen" } : { betrag: kosten, quelle: "Testdaten", text: `${kosten} €` }, annahmen });
  const STRAT = { optionen: [opt("U1", "umorganisation", 480, "2027-01-11"), opt("S1", "schulung", 960, "2026-12-28", 1200), opt("E1", "einstellung", 960, "2027-01-25", null, ["Eine geplante Einstellung zählt nie zum bestätigten Personal."]),
    opt("M1", "langzeitmiete", 0, "2026-12-21")] };
  const belegt = ursacheVerstehen([bz(E, F1), bz(F1, A)], "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW, belege: BELEG });
  const unbelegt = ursacheVerstehen([bz(E, F1), bz(F1, A)], "ereignis:werkstatt", "posten:A-SI", { zeitEreignis: ZE, zeitWirkung: ZW });
  const fahrzeug = wiederkehr([{ id: "1", art: "fahrzeug_defekt", objekt: "F1", zeit: 10 }, { id: "2", art: "fahrzeug_defekt", objekt: "F1", zeit: 20 }, { id: "3", art: "fahrzeug_defekt", objekt: "F1", zeit: 30 }])[0];
  const gut = fehlerMasse([{ prognose: 100, ist: 98, referenz: 80 }, { prognose: 100, ist: 102, referenz: 120 }]);
  const schlecht = fehlerMasse([{ prognose: 100, ist: 90, referenz: 80 }, { prognose: 100, ist: 110, referenz: 100 }]);

  it("sans problème récurrent : plus de service, puis coût connu ; la prévision fiable rend le choix « begruendet »", () => {
    const r = verbesserungWaehlen({ strategie: STRAT, prognose: gut });
    expect([r.stand, r.empfehlung.kategorie, r.empfehlung.optionId]).toEqual(["begruendet", "Schulung", "S1"]);
    expect(r.begruendung).toEqual(["16 Std. mehr Dienst möglich ab 2026-12-28", "Kosten bekannt: 1200 €", "Prognose besser als die einfache Referenz", "vor „Reservekapazität“: geringere bekannte Kosten"]);
    expect(r.kategorien.map((k) => [k.kategorie, k.platz])).toEqual([["Umorganisation", 3], ["Schulung", 1], ["Reservekapazität", 2], ["Investition", 4]]);
    expect(r.kategorien.find((k) => k.art === "langzeitmiete").gegen).toContain("kein zusätzlicher Dienst im Horizont");
    expect([r.kopie, r.hinweis]).toEqual([true, "Vorschlag auf Kopie: nichts wird ausgeführt. Lohn und Projekte bleiben manuell."]);
  });
  it("un problème récurrent à cause belegt (véhicule) fait passer l'Investition devant, même sans Std. gagnées", () => {
    const r = verbesserungWaehlen({ strategie: STRAT, prognose: gut, wiederkehrend: [{ ...fahrzeug, ursache: belegt, ursacheKnoten: "fahrzeug:F1" }] });
    expect([r.empfehlung.kategorie, r.begruendung[0]]).toEqual(["Investition", "behebt das wiederkehrende Problem fahrzeug_defekt|F1 (3 offen, Ursache belegt)"]);
    expect(r.begruendung.at(-1)).toBe("vor „Schulung“: mehr belegte wiederkehrende Probleme behoben");
  });
  it("cause non belegt ou coïncidence : le problème n'est pas un argument, il est dit", () => {
    const r = verbesserungWaehlen({ strategie: STRAT, prognose: gut, wiederkehrend: [{ ...fahrzeug, ursache: unbelegt, ursacheKnoten: "fahrzeug:F1" }] });
    expect([r.empfehlung.kategorie, r.nichtGezaehlt]).toEqual(["Schulung", ["fahrzeug_defekt|F1: Ursache nicht belegt — zählt nicht als Argument"]]);
    const neu = verbesserungWaehlen({ strategie: STRAT, wiederkehrend: [{ signatur: "x|1", einstufung: "neu", ursache: belegt, ursacheKnoten: "fahrzeug:F1" }] });
    expect(neu.nichtGezaehlt).toEqual([]);
  });
  it("prévision pas meilleure que la référence simple, ou non mesurée → « nur_annahme » (13.4)", () => {
    expect(verbesserungWaehlen({ strategie: STRAT, prognose: schlecht })).toMatchObject({ stand: "nur_annahme" });
    expect(verbesserungWaehlen({ strategie: STRAT, prognose: schlecht }).begruendung).toContain("Prognose nicht besser als die einfache Referenz — Gewinne bleiben Annahmen");
    expect(verbesserungWaehlen({ strategie: STRAT }).begruendung).toContain("Prognosegüte nicht gemessen");
  });
  it("rien ne gagne et rien ne traite un problème → aucune recommandation ; sans comparatif → « nicht gelesen »", () => {
    const r = verbesserungWaehlen({ strategie: { optionen: [opt("M1", "langzeitmiete", 0, "2026-12-21")] }, prognose: gut });
    expect([r.stand, r.empfehlung, r.kategorien.find((k) => k.art === "schulung").gegen]).toEqual(["keine_empfehlung", null, ["keine Option dieser Art im Vergleich"]]);
    expect(verbesserungWaehlen({}).stand).toBe("nicht_gelesen");
  });
  it("lit la vraie sortie de strategieVergleich (8.5) sans la recalculer ni la modifier", () => {
    const s = strategieVergleich({ heute: "2026-12-14", horizontTage: 30, optionen: [{ id: "U", art: "umorganisation", verfuegbarAb: "2026-12-20" }, { id: "S", art: "schulung", verfuegbarAb: "2026-12-20", funktion: "SI", anzahl: 2 }] });
    const vorher = JSON.stringify(s);
    const r = verbesserungWaehlen({ strategie: s, prognose: gut });
    expect(JSON.stringify(s)).toBe(vorher);
    expect([r.stand, r.kategorien.map((k) => k.optionId)]).toEqual(["keine_empfehlung", ["U", "S", null, null]]);
    expect(Object.values(KATEGORIEN)).toEqual(["Umorganisation", "Schulung", "Reservekapazität", "Investition"]);
  });
});

describe("pureté, paie, clé AUS", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("verstehen et verbessern : aucun supabase, paquet, réseau ; restent dans v2 ; n'importent jamais la paie", () => {
    for (const f of ["verstehen.js", "verbessern.js"]) {
      expect(reinheit(join(MODELL, f), { erlaubtUnter: V2 }).verboten).toEqual([]);
      expect([...readFileSync(join(MODELL, f), "utf8").matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]).filter((x) => /lohn|woche\.js|vertretungQuelle|Abwesenheiten/i.test(x))).toEqual([]);
    }
  });
  it("la clé ne vaut que pour « an » ; absente, aus ou ja → AUS", () => {
    expect(V2_VERSTEHEN).toBe("concept:v2_verstehen_1219");
    for (const [karte, an] of [[{}, false], [{ [V2_VERSTEHEN]: "aus" }, false], [{ [V2_VERSTEHEN]: "ja" }, false], [{ [V2_VERSTEHEN]: "an" }, true]]) {
      schalterLeserSetzen(() => karte);
      expect(v2VerstehenAn()).toBe(an);
    }
  });
  it("AUS = l'app identique à l'octet : aucun fichier de src n'importe verstehen, verbessern ni schalter1219 (hors ce banc)", () => {
    const alle = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "node_modules") lauf(p); } else if (/\.(js|jsx|mjs)$/.test(n)) alle.push(p); } };
    lauf(SRC);
    const importeure = alle.filter((p) => p !== fileURLToPath(import.meta.url) && /from\s+["'][^"']*\/(verstehen|verbessern|schalter1219)(\.js)?["']/.test(readFileSync(p, "utf8")))
      .map((p) => relative(SRC, p));
    expect(importeure).toEqual([]);
  });
});

// C2-RELECTURE (F29, lot 2) — concept 1.2 : à égalité complète, la raison n'est jamais « früher verfügbar ».
describe("concept 1.2 · relecture 2 — Gleichstand wird nicht als „früher verfügbar“ begründet", () => {
  const opt = (id, art) => ({ id, art, label: id, gewonnenMinuten: 600, verfuegbarAb: "2027-01-10", kosten: { betrag: 100, text: "100 €" }, annahmen: [] });
  it("zwei gleichwertige Optionen", () => {
    const r = verbesserungWaehlen({ strategie: { optionen: [opt("a", "schulung"), opt("b", "einstellung")] }, prognose: { besserAlsReferenz: true } });
    expect(r.begruendung.join(" ")).not.toMatch(/früher verfügbar/);
    expect(r.begruendung.at(-1)).toMatch(/gleichwertig/);
  });
  it("wirklich früher verfügbar : unverändert", () => {
    const b = { ...opt("b", "einstellung"), verfuegbarAb: "2027-02-01" };
    const r = verbesserungWaehlen({ strategie: { optionen: [opt("a", "schulung"), b] }, prognose: { besserAlsReferenz: true } });
    expect(r.begruendung.at(-1)).toMatch(/früher verfügbar/);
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
