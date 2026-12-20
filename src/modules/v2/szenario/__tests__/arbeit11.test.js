// concept 11 · 11.1 · 11.2 — banc des corrections C2-AUDIT-11 (docs/plan-1217/audit/AUDIT-11.md). Seulement les écarts :
// les bancs existants de profile.js (profile.test.js) ne sont ni relancés ni réécrits.
import { describe, it, expect, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import fsRoh from "node:fs";
import path from "node:path";
import katalog from "./_katalog.json";
import { gesamtPruefen } from "../gesamt.js";
import { mitOptionen } from "../krise.js";
import { welt09, OPTIONEN } from "./_welt09.js";
import { ergebnisVerantwortung, ergebnisseAusGesamt, bueroZwilling } from "../profile.js";
import { rechteAbgleich, pilotSicht, abwesendeKonten, kapazitaetAusPlagen, ersteRisikoFrist, PROFILE_11, GRENZE_MIN_TAG } from "../arbeit11.js";
import * as tor from "../arbeit11Tor.js";
import { istProfil, ansichtenVon, DROLE_LABEL } from "../../../../lib/roles.js";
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
// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const fs = { ...fsRoh, readdirSync: (d, o) => fsRoh.readdirSync(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`)) };

const traeger = { profile: [
  { profil: "einsatzleiter", konten: ["k1", "k2"] }, { profil: "fuhrpark", konten: ["k3"] }, { profil: "unterkunft", konten: ["k4"] },
  { profil: "projektmanager", konten: ["k5"] }, { profil: "material", konten: [] }, { profil: "chefin", konten: ["k6"] }, { profil: "statistiker", konten: [] },
] };
const H = 60;
const offen = [
  { ablauf: "fahrzeug_schaden", nr: 1, teil: "fuhrpark", frist: 10 * H, dauerMin: 30, engagementId: "B" },
  { ablauf: "fahrzeug_schaden", nr: 2, frist: 30 * H, dauerMin: 60 },
  { ablauf: "unterkunft", nr: 3, frist: 20 * H, engagementId: "C" },
  { ablauf: "abwesenheit_ersatz", nr: 1, frist: 4 * H, dauerMin: 45, engagementId: "A" },
  { ablauf: "wochenbedarf", nr: 1, teil: "material", frist: 8 * H, dauerMin: 20 },
];

describe("concept 11 · le tableau des 15 profils rapproché des droits réellement configurés", () => {
  it("les 15 profils du tableau existent dans la matrice réelle (roles.js) et ont des vues ; aucun droit créé", () => {
    expect(PROFILE_11.length).toBe(15);
    expect(PROFILE_11.every((p) => p in DROLE_LABEL)).toBe(true);
    const r = rechteAbgleich({ istProfil, ansichtenVon });
    expect(r.zeilen.map((z) => z.profil)).toEqual(PROFILE_11);
    expect(r.zeilen.every((z) => z.stand === "konfiguriert" && z.ansichten > 0)).toBe(true);
    expect(r.rechteZusaetzlich).toEqual([]);
    expect(r.text).toBe("15 von 15 Profilen mit konfigurierten Rechten; die Tabelle schafft kein Recht.");
  });
  it("matrice non lue → « nicht gelesen » ; profil hors matrice → dit, jamais inventé", () => {
    expect(rechteAbgleich(null).zeilen.every((z) => z.stand === "nicht gelesen" && z.ansichten === null)).toBe(true);
    const r = rechteAbgleich({ istProfil: (p) => p !== "qm", ansichtenVon: () => ["x"] });
    expect(r.zeilen.find((z) => z.profil === "qm")).toEqual({ profil: "qm", stand: "kein Profil in der Rechtematrix", ansichten: null });
  });
});

describe("concept 11.1 · le pilote voit les dépendances et les délais", () => {
  const g = gesamtPruefen(mitOptionen(welt09(), OPTIONEN.filter((o) => ["E-A", "V-L", "Bett-C"].includes(o.id))));
  const v = ergebnisVerantwortung({ id: "D09", ergebnisse: ergebnisseAusGesamt(g) }, katalog, { traeger });
  it("ch. 09 : délai du catalogue et engagement par résultat ; aucun droit en plus", () => {
    const s = pilotSicht(v, katalog);
    expect(s.pilot).toBe("projektmanager");
    expect(s.rechteZusaetzlich).toEqual([]);
    expect(s.zeilen.find((z) => z.ergebnis === "A:team")).toMatchObject({ profil: "einsatzleiter", abhaengigVon: "A", frist: "4 Std.", status: "offen" });
    expect(s.zeilen.find((z) => z.ergebnis === "C:bett")).toMatchObject({ profil: "unterkunft", frist: "3 Werktage" });
    expect(s.zeilen.find((z) => z.ergebnis === "dossier:entscheidung")).toMatchObject({ abhaengigVon: null, frist: "2 Werktage" });
    expect(s.abhaengigkeiten.map((a) => a.engagementId)).toEqual([...new Set(s.zeilen.map((z) => z.abhaengigVon).filter(Boolean))].sort());
    expect(JSON.stringify(s)).not.toMatch(/"k\d"/);
  });
  it("sortie de profile.js inchangée (voisin seulement)", () => {
    expect(v.pilot).toEqual({ profil: "projektmanager", rechteZusaetzlich: [], sieht: "Abhängigkeiten und Fristen" });
    expect(pilotSicht(null, katalog)).toBeNull();
  });
});

describe("concept 11.2 · personne, comptes, capacité, première échéance à risque", () => {
  it("une personne à deux comptes (deux fonctions) absente : ses deux comptes partent, la fonction reste aux autres", () => {
    const personen = [{ person: "p1", konten: ["k1", "k6"] }, { person: "p2", konten: ["k2"] }];
    const ab = abwesendeKonten(personen, ["p1"]);
    expect(ab).toEqual(["k1", "k6"]);
    const r = bueroZwilling({ katalog, traeger, abwesend: ab, offen, kapazitaet: {} });
    expect(r.uebernommen.find((x) => x.ablauf === "abwesenheit_ersatz")).toMatchObject({ durch: "verbleibender Träger", anProfil: "einsatzleiter", konten: 1 });
    expect(abwesendeKonten(null, ["p1"])).toBeNull();
  });
  it("capacité déduite des plages de travail, plafonnée à 10 Std. par jour ; non lue → null, jamais 0", () => {
    expect(GRENZE_MIN_TAG).toBe(600);
    const plagen = [{ profil: "chefin", von: 0, bis: 8 * H }, { profil: "chefin", von: 24 * H, bis: 36 * H }, { profil: "fuhrpark", von: 30 * H, bis: 40 * H }];
    expect(kapazitaetAusPlagen(plagen, { profile: ["chefin", "fuhrpark", "material"] })).toEqual({ chefin: 8 * H + 600, fuhrpark: 10 * H, material: 0 });
    expect(kapazitaetAusPlagen(plagen, { zeitraum: { von: 0, bis: 32 * H }, profile: ["chefin", "fuhrpark"] })).toEqual({ chefin: 16 * H, fuhrpark: 2 * H });
    expect(kapazitaetAusPlagen(null, { profile: ["chefin"] })).toEqual({ chefin: null });
  });
  it("la capacité déduite alimente les quatre listes : V-R repris par la direction", () => {
    const kap = kapazitaetAusPlagen([{ profil: "chefin", von: 0, bis: 8 * H }], { profile: ["chefin"] });
    const r = bueroZwilling({ katalog, traeger, abwesend: ["k3"], offen: offen.slice(0, 1), kapazitaet: kap });
    expect(r.uebernommen).toMatchObject([{ durch: "Vertretung", anProfil: "chefin" }]);
  });
  it("première échéance à risque : capacité inconnue comptée (bueroZwilling.ersteFrist ne voyait que ④)", () => {
    const r = bueroZwilling({ katalog, traeger, abwesend: ["k1", "k3", "k4"], offen, kapazitaet: { chefin: 60, einsatzleiter: null } });
    expect(r.ohneEmpfaenger).toEqual([]);
    expect(r.ersteFrist).toBeNull();
    expect(ersteRisikoFrist(r)).toMatchObject({ frist: 8 * H, liste: "kapazitaet", ablauf: "wochenbedarf" });
    const r2 = bueroZwilling({ katalog, traeger, abwesend: ["k3", "k6", "k4", "k1", "k2"], offen, kapazitaet: {} });
    expect(ersteRisikoFrist(r2)).toMatchObject({ frist: r2.ersteFrist, liste: "ohneEmpfaenger" });
    expect(ersteRisikoFrist(null)).toBeNull();
  });
});

describe("concept 11 · clé concept:v2_audit11_1219 AUS = app identique", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("AUS → null partout ; an → même résultat que le moteur", () => {
    expect(tor.V2_AUDIT11_SCHALTER).toBe("concept:v2_audit11_1219");
    for (const f of [tor.rechte, tor.pilot, tor.kontenAbwesend, tor.kapazitaet, tor.risikoFrist]) expect(f(null)).toBeNull();
    schalterLeserSetzen(() => ({ [tor.V2_AUDIT11_SCHALTER]: "an" }));
    expect(tor.rechte({ istProfil, ansichtenVon })).toEqual(rechteAbgleich({ istProfil, ansichtenVon }));
    expect(tor.kapazitaet(null, { profile: ["chefin"] })).toEqual({ chefin: null });
  });
  it("aucun fichier de l'app n'importe arbeit11 (sauf arbeit/organisation.js, c3 V2-PROFILE15, clé concept:v2_profile15_ecran_1220) ; fiche avec Profil et Empfehlung", () => {
    const treffer = [];
    const lauf = (d) => { for (const e of __ohnePaie(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lauf(p); }
      else if (/\.(js|jsx)$/.test(e.name) && !/szenario[\\/]arbeit11(Tor)?\.js$/.test(p) && !/arbeit[\\/]organisation\.js$/.test(p) && /arbeit11/.test(fs.readFileSync(p, "utf8"))) treffer.push(p);
    } };
    lauf("src");
    expect(treffer).toEqual([]);
    const fiche = fs.readFileSync("docs/schalter/concept-v2-audit11-1219.md", "utf8");
    expect(fiche).toMatch(/\*\*Profil\*\* :/);
    expect(fiche).toMatch(/Empfehlung: an/);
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
