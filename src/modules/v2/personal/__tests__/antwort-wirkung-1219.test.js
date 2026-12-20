// V2 · C2-AUDIT-07 — concept 7.4 (5e point) et 7.6 : une personne sans réponse n'est jamais sûre ; l'effet de son
// acceptation et celui de son refus sont calculés sur copie. Clé concept:v2_antwort_1219 (AUS).
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { personalPruefen } from "../motor.js";
import { antwortWirkung, MAX_PERSONEN } from "../antwortWirkung.js";
import { antwortPruefen, V2_ANTWORT_SCHALTER } from "../antwortTor.js";
import * as personalTor from "../index.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { NACHT, GELESEN, IMMER, person, bedarf } from "./_welt.js";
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

const eingabe = (x) => ({ quellen: GELESEN, ...x });
afterEach(() => schalterLeserSetzen(null));

// A : une équipe indivisible SI + SA, 8 Std. (nuit 22:00 → 06:00). X (SI) sûr ; Y (SA) n'a pas déclaré sa disponibilité.
const welt = () => eingabe({
  bedarfe: [bedarf("A", [["SI"], ["SA"]])],
  ressourcen: [person("X", ["SI"]), person("Y", ["SA"], { unsicher: IMMER })],
});

describe("concept 7.4 · une personne sans réponse n'est pas disponible avec certitude", () => {
  it("l'état lu : Y reste « zu bestätigen », 0 Std. prête sur 16 Std.", () => {
    const r = antwortWirkung(welt());
    expect(r.basis).toMatchObject({ minutenBereit: 0, minutenGefordert: 960, zustand: { A: "zu_bestaetigen" } });
    expect(r.kopie).toBe(true); expect(r.schreibt).toBe(false);
  });
  it("Zusage : 16 Std. prêtes, A devient « bereit » ; Absage : 0 Std., 1 poste manque, A devient « nicht möglich »", () => {
    const [y] = antwortWirkung(welt()).personen;
    expect(y.ressourceId).toBe("Y");
    expect(y.zusage).toMatchObject({ minutenBereit: 960, postenFehlend: 0, wechsel: [{ engagementId: "A", vorher: "zu_bestaetigen", nachher: "bereit" }] });
    expect(y.absage).toMatchObject({ minutenBereit: 0, postenFehlend: 1, wechsel: [{ engagementId: "A", vorher: "zu_bestaetigen", nachher: "nicht_moeglich" }] });
    expect(y.text).toBe("Y · Antwort offen (nicht als sicher verfügbar gezählt). "
      + "Bei Zusage: 16 Std. von 16 Std. bereit (jetzt 0 Std.), 0 Posten fehlen; A wird bereit. "
      + "Bei Absage: 0 Std. von 16 Std. bereit (jetzt 0 Std.), 1 Posten fehlt; A wird nicht möglich.");
  });
  it("7.6 · un renfort simulé est une seconde simulation conditionnelle : Absage = il disparaît", () => {
    const e = eingabe({ bedarfe: [bedarf("A", [["SI"], ["SA"]])], ressourcen: [person("X", ["SI"]), person("V", ["SA"], { fiktiv: true })] });
    const [v] = antwortWirkung(e).personen;
    expect(v.ressourceId).toBe("V");
    expect(v.zusage.zustand.A).toBe("bereit");
    expect(v.absage.zustand.A).toBe("nicht_moeglich");
  });
  it("une personne sûre n'est jamais traitée ; un titre « offen » n'est pas une réponse de la personne", () => {
    const z = person("Z", [], { funktionen: { SA: { gueltig: [], offen: IMMER } } });
    const r = antwortWirkung(eingabe({ bedarfe: [bedarf("A", [["SI"], ["SA"]])], ressourcen: [person("X", ["SI"]), z] }));
    expect(r.personen).toEqual([]);
    expect(r.text).toBe("Keine Person mit offener Antwort unter den zulässigen Kandidaten.");
  });
  it(`au-delà de ${MAX_PERSONEN} personnes : les autres sont nommées « nicht gerechnet », jamais devinées`, () => {
    const ressourcen = [person("X", ["SI"]), ...["P1", "P2", "P3", "P4", "P5", "P6", "P7"].map((id) => person(id, ["SA"], { unsicher: IMMER }))];
    const r = antwortWirkung(eingabe({ bedarfe: [bedarf("A", [["SI"], ["SA"]])], ressourcen }));
    expect(MAX_PERSONEN).toBe(6);
    expect(r.personen.map((p) => p.ressourceId)).toEqual(["P1", "P2", "P3", "P4", "P5", "P6"]);
    expect(r.nichtGerechnet).toEqual(["P7"]);
    expect(r.text).toContain("Nicht gerechnet (Grenze 6 Personen): P7.");
    expect(antwortWirkung(eingabe({ bedarfe: [bedarf("A", [["SI"], ["SA"]])], ressourcen }), { ressourceId: "P3" }).personen.map((p) => p.ressourceId)).toEqual(["P3"]);
  });
  it("aucun texte en « h », aucun motif d'absence", () => {
    const e = welt();
    e.ressourcen.push(person("W", ["SA"], { sperren: IMMER }));
    const t = JSON.stringify(antwortWirkung(e));
    expect(t).not.toMatch(/\d ?h\b/);
    expect(t).not.toMatch(/Urlaub|Krank|Schulung|Grund/);
  });
});

describe("clé concept:v2_antwort_1219 (AUS) — app identique à l'octet, moteur aktiviert inchangé", () => {
  it("AUS (sans carte, « aus ») : null, rien n'est calculé ; AN : le calcul", () => {
    expect(V2_ANTWORT_SCHALTER).toBe("concept:v2_antwort_1219");
    expect(antwortPruefen(welt())).toBeNull();
    schalterLeserSetzen(() => ({ [V2_ANTWORT_SCHALTER]: "aus" }));
    expect(antwortPruefen(welt())).toBeNull();
    schalterLeserSetzen(() => ({ [V2_ANTWORT_SCHALTER]: "an" }));
    expect(antwortPruefen(welt()).personen).toHaveLength(1);
  });
  it("personalPruefen rend la même sortie avant et après ; l'entrée n'est pas modifiée ; la porte aktiviert est intacte", () => {
    const e = welt();
    const gel = JSON.stringify(e);
    const vorher = JSON.stringify(personalPruefen(JSON.parse(gel)));
    antwortWirkung(e);
    expect(JSON.stringify(e)).toBe(gel);
    expect(JSON.stringify(personalPruefen(JSON.parse(gel)))).toBe(vorher);
    expect(Object.keys(personalTor).sort()).toEqual(["FRAGE_TEILEN", "V2_PERSONAL_SCHALTER", "neueBaustelleTesten", "personalLage", "teilenPruefen", "verstaerkungTesten"]);
  });
  it("aucun fichier hors de v2/personal n'importe antwortWirkung.js ni antwortTor.js", () => {
    const fichiers = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") lauf(p); } else if (/\.(js|jsx)$/.test(n)) fichiers.push(p); } };
    lauf("src");
    const importeurs = fichiers.filter((f) => !f.includes(join("v2", "personal")) && /antwort(Wirkung|Tor)\.js/.test(readFileSync(f, "utf8")));
    expect(importeurs.map((f) => f.split("\\").join("/")).sort()).toEqual([
      "src/modules/v2/ansicht/antwort1220/antwortEcht.js",   // 4d78b7b24f9 (train 6) : concept:v2_antwort_ecran_1220 (AUS = octet), concept l.506 — LISTE EXACTE
    ]);
  });
});
void NACHT;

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
