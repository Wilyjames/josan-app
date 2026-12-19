// ============================================================
//  K-R5 (compte 3, 19.12.2026) — LOT A RESTANT : LES CINQ DOMAINES SUR LE RÉEL, clé concept:v2_domaenen_alle_1219 (AUS).
//  ① AUS = l'essai à l'octet : 4 scènes (personnel seul, Fuhrpark seul, tout lu, sans noms), JSON de verdicts / Wochenplan /
//     Vergleich / Krise / Doppelbelegungen / Lage + HTML du bandeau, comparés à la fixture figée sur l'essai NON MODIFIÉ
//     (origin/reprise/pose-1218-n-essai @ e47cec2c41, même scène). Clé absente, « aus », illisible : identique.
//  ② contre-épreuve : clé AN → la sortie diffère de la fixture (le banc voit la clé).
//  ③ AN : sources manquantes des cinq domaines (Lage, Wochenplan, Vergleich, Krise) ; un domaine NON LU interdit « bereit » ;
//     « kein … erfasst » ne bloque pas ; mêmes ids de verdict qu'AUS.
//  ④ AN : une ligne par domaine (V2 + V1 à côté) ; données absentes → « nicht gelesen », jamais 0.
//  ⑤ AN : aucun id technique dans un texte (« ein Fahrzeug », « eine Unterkunft », « ein Artikel »).
//  ⑥ K-R5b AN : l'identité des moyens de chaque Schicht (véhicule, maison et nuits, article et quantité), par domaine.
//  ⑦ K-R5b AN : filtre par profil — sans le droit du domaine (Verlauf), « nicht freigegeben », ni nom ni chiffre.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
// la paie n'est jamais chargée : rechte.js:15 / roles.js:1 / backendFlag.js:413 (noms d'export relevés chez les importeurs, comme gesamt-1218)
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { szene, szenen, SZENEN, H } from "./_domaenenAlleSzenen.js";
import { V2_DOMAENEN_ALLE, domaenenAlleAn, fehlDomaenen, ungeleseneDomaenen, domaenenUebersicht, mittelGruende } from "../domaenenAlle1219.js";
import { verdiktFuerLeser } from "../sicht.js";
import { lauf, echteVerdikte, echterPlan, echterVergleich, echteKrise, _laufLeeren } from "../echt.js";
import { v2Lage } from "../lage.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren, v2Werkzeuge } from "../werkzeugTor.js";
import { _appStandLeeren } from "../appStand.js";
import { rechteLeeren } from "./_rechte.js";

const FIX = JSON.parse(fs.readFileSync(new URL("./__fixtures__/domaenen-alle-1219-aus.json", import.meta.url), "utf8"));
const karte = (wert) => () => (wert === undefined ? {} : { [V2_DOMAENEN_ALLE]: wert });
const AN = () => schalterLeserSetzen(karte("an"));
const opt = { heute: H };
const stand = (n) => { _laufLeeren(); _werkzeugeLeeren(); if (SZENEN[n].werkzeuge) v2WerkzeugeSetzen(SZENEN[n].werkzeuge); return SZENEN[n].stand(); };
beforeEach(() => { schalterLeserSetzen(null); _laufLeeren(); _werkzeugeLeeren(); _appStandLeeren(); });
afterAll(() => { schalterLeserSetzen(null); _laufLeeren(); _werkzeugeLeeren(); _appStandLeeren(); rechteLeeren(); });

describe("① AUS = l'essai à l'octet (fixture figée sur e47cec2c41)", () => {
  for (const [titel, leser] of [["clé absente", null], ["clé « aus »", karte("aus")], ["clé illisible", () => { throw new Error("x"); }], ["autre valeur", karte("ja")]]) {
    it(`${titel} : JSON et HTML identiques, 4 scènes`, () => {
      schalterLeserSetzen(leser);
      expect(domaenenAlleAn()).toBe(false);
      const s = szenen();
      for (const n of Object.keys(SZENEN)) { expect(s[n].json, n).toBe(FIX[n].json); expect(s[n].html, n).toBe(FIX[n].html); }
    });
  }
  it("AUS : les fonctions de la clé rendent la valeur d'hier", () => {
    expect(fehlDomaenen()).toEqual(["personal"]);
    expect(ungeleseneDomaenen({ fahrzeug: { geprueft: false, grund: "Fahrzeuge nicht gelesen" } })).toEqual([]);
    expect(domaenenUebersicht(lauf(stand("voll"), opt))).toBeNull();
    expect(v2Lage(stand("voll"), opt)).not.toHaveProperty("domaenen");
  });
});

describe("② contre-épreuve : clé AN → la sortie n'est plus celle de la fixture", () => {
  it("chaque scène diffère (JSON), et le bandeau porte les lignes par domaine", () => {
    AN();
    for (const n of Object.keys(SZENEN)) {
      const s = szene(n);
      expect(s.json, n).not.toBe(FIX[n].json);
      expect(s.html, n).toMatch(/data-v2-domaenen=""/);
      expect(FIX[n].html, n).not.toMatch(/data-v2-domaenen/);
    }
  });
});

describe("③ AN : sources manquantes des cinq domaines, « nicht gelesen » interdit « bereit », mêmes ids", () => {
  it("personnel seul : Lage, Wochenplan, Vergleich et Krise nomment Fahrzeuge, Unterkünfte, Material, Vertretungsplan", () => {
    AN();
    const S = stand("nurPersonal");
    for (const f of [v2Lage(S, opt).kopf.fehlend, echterPlan(S, opt).fehlend, echterVergleich(S, opt).fehlend])
      for (const q of ["Fahrzeuge", "Fahrzeug-Zuordnungen", "Unterkünfte", "Material", "Material-Bewegungen", "Vertretungsplan"]) expect(f, q).toContain(q);
    const k = echteKrise(S, opt).ereignisse.map((e) => e.text);
    expect(k).toContain("Quelle nicht gelesen: Fahrzeuge");
    expect(k).toContain("Quelle nicht gelesen: Vertretungsplan");
  });
  it("aucune Schicht « bereit » quand un domaine n'est pas lu ; « Daten fehlen » le dit ; ids identiques à AUS", () => {
    const aus = echteVerdikte(stand("nurPersonal"), opt);
    AN();
    const an = echteVerdikte(stand("nurPersonal"), opt);
    expect(an.map((v) => v.id)).toEqual(aus.map((v) => v.id));
    expect(an.some((v) => v.zustand === "bereit")).toBe(false);
    for (const v of an) expect(v.zeile).toMatch(/Daten fehlen: .*Fahrzeuge/);
    // jamais une montée : ce qui était nicht_moeglich le reste
    aus.forEach((v, i) => { if (v.zustand === "nicht_moeglich") expect(an[i].zustand).toBe("nicht_moeglich"); });
  });
  it("« kein … erfasst » (source lue, aucun besoin) ne bloque pas : seul le non-lu entre dans les sources obligatoires", () => {
    AN();
    expect(ungeleseneDomaenen({ fahrzeug: { geprueft: false, grund: "kein Fahrzeug für dieses Team zugeordnet" }, bett: { geprueft: false, grund: "Unterkünfte nicht gelesen" },
      material: { geprueft: false, grund: "Material nicht gelesen" } })).toEqual(["betten", "material"]);
    const S = stand("voll");
    const vs = echteVerdikte(S, opt);
    expect(vs.filter((v) => /Daten fehlen/.test(v.zeile)).length).toBe(0);   // tout lu : rien ne manque
  });
});

describe("④ AN : une ligne par domaine, la réponse V1 à côté, jamais 0 pour du non-lu", () => {
  it("personnel seul : cinq lignes ; les quatre autres « nicht gelesen » en V2 ET en V1", () => {
    AN();
    const z = domaenenUebersicht(lauf(stand("nurPersonal"), opt), { werkzeuge: v2Werkzeuge() });
    expect(z.map((r) => r.domaene)).toEqual(["personal", "fahrzeug", "bett", "material", "buero"]);
    expect(z[0].v2).toMatch(/^V2: 5 von 5 Schichten geprüft · \d+ bereit, \d+ zu bestätigen, \d+ nicht möglich$/);
    expect(z[0].v1).toBe("V1 (Machbarkeit): nicht gelesen");
    for (const r of z.slice(1)) { expect(r.gelesen, r.domaene).toBe(false); expect(r.v2, r.domaene).toMatch(/^V2: nicht gelesen/); expect(r.v1, r.domaene).toMatch(/nicht gelesen$/); expect(`${r.v2} ${r.v1}`).not.toMatch(/\b0 von/); }
  });
  it("tout lu : V2 compte les Schichten jugées et nomme le reste ; V1 du module à côté", () => {
    AN();
    const z = Object.fromEntries(domaenenUebersicht(lauf(stand("voll"), opt), { werkzeuge: v2Werkzeuge() }).map((r) => [r.domaene, r]));
    expect(z.fahrzeug.v2).toMatch(/^V2: 1 von 5 Schichten geprüft · .* · ohne Prüfung: 4 × kein Fahrzeug für dieses Team zugeordnet$/);
    expect(z.fahrzeug.v1).toBe("V1 (Fuhrpark): 0 von 1 Fahrzeugen gesperrt (TÜV)");
    expect(z.bett.v2).toMatch(/^V2: 1 von 5 Schichten geprüft/);
    expect(z.bett.v1).toBe("V1 (Unterkunft): 1 aktives Haus · 1 Bett");
    expect(z.material.v2).toMatch(/^V2: 1 von 5 Schichten geprüft · 0 bereit, 0 zu bestätigen, 1 nicht möglich/);
    expect(z.material.v1).toBe("V1 (Material): 0 von 1 Artikeln nicht im Lager");
    expect(z.buero.v2).toBe("V2: 7 Funktionstage geprüft · 1 bereit, 5 zu bestätigen, 1 nicht möglich");
    expect(z.buero.v1).toBe("V1 (Vertretungsplan): 1 Funktion mit Plan");
  });
  it("outil TÜV absent : V1 du Fuhrpark « nicht gelesen », jamais « 0 gesperrt »", () => {
    AN();
    const S = stand("teilweise");
    const z = domaenenUebersicht(lauf(S, opt), { werkzeuge: v2Werkzeuge() });
    expect(z.find((r) => r.domaene === "fahrzeug").v1).toBe("V1 (Fuhrpark, TÜV-Regel): nicht gelesen");
  });
  it("la Lage porte les mêmes lignes (un seul calcul)", () => {
    AN();
    const S = stand("voll");
    expect(v2Lage(S, opt).domaenen).toEqual(domaenenUebersicht(lauf(S, opt), { werkzeuge: v2Werkzeuge() }));
  });
});

describe("⑤ AN : aucun id technique en texte", () => {
  it("véhicule sans Kennzeichen, maison sans nom, article sans nom : « ein Fahrzeug », « eine Unterkunft », « ein Artikel »", () => {
    expect(FIX.ohneNamen.json).toMatch(/F1: Fahrzeug in der Werkstatt|Artikel A1/);   // AUS (essai) : l'id fuit — c'est ce que la clé corrige
    AN();
    const s = szene("ohneNamen");
    const texte = JSON.stringify(JSON.parse(s.json), (k, v) => (/(^id$|Id$|^kurz$|^ressourceId$|^engagementId$)/.test(k) ? undefined : v));
    expect(texte).not.toMatch(/\bF1\b|\bH1\b|\bA1\b|Artikel A1/);
    expect(texte).toMatch(/ein Fahrzeug: Fahrzeug in der Werkstatt/);
    expect(texte).toMatch(/Material: ein Artikel/);
    expect(s.html).not.toMatch(/\bF1\b|\bH1\b|\bA1\b/);
  });
});

describe("⑥ K-R5b AN : l'identité de chaque moyen dans le verdict de la Schicht (même id)", () => {
  it("tout lu : West « Fahrzeug: eingesetzt XX-1 » ; Nord « Material: eingesetzt ein Artikel × 1 » ; AUS : aucun motif EINGESETZT", () => {
    const aus = echteVerdikte(stand("voll"), opt);
    expect(aus.flatMap((v) => v.gruende).some((g) => / eingesetzt /.test(g))).toBe(false);
    AN();
    const an = echteVerdikte(stand("voll"), opt);
    expect(an.map((v) => v.id)).toEqual(aus.map((v) => v.id));
    const west = an.find((v) => v.baustelle === "West"), nord = an.find((v) => v.baustelle === "Nord" && v.gruende.some((g) => g.startsWith("Material")));
    expect(west.gruende).toContain("Fahrzeug: eingesetzt XX-1");
    expect(nord.gruende).toContain("Material: eingesetzt ein Artikel × 1");
    expect(nord.gruende.join(" ")).not.toMatch(/Material: : /);
    for (const v of an) expect(v.gruende.at(-1)).toMatch(/^Geprüft: /);   // la ligne « Geprüft » reste la dernière
  });
  it("lits : la maison et ses nuits, sans id (maison sans nom → « eine Unterkunft ») ; véhicule sans Kennzeichen → « ein Fahrzeug »", () => {
    AN();
    const l = { welt: { betten: { unterkuenfte: [{ id: "H1", name: "Haus Ost" }, { id: "H2", name: "" }] }, fahrzeug: { fahrzeuge: [{ id: "F9", eigenschaften: { kennzeichen: "F9" } }] }, material: { artikel: [{ id: "A1", name: "Funkgerät" }] } },
      g: { zuteilungen: [{ ressourceId: "bett:H1:B1", engagementId: "E", rolle: "p0" }, { ressourceId: "bett:H1:B2", engagementId: "E", rolle: "p1" }, { ressourceId: "bett:H2:B1", engagementId: "E", rolle: "p2" },
        { ressourceId: "F9", engagementId: "E", rolle: "fahrzeug" }, { ressourceId: "artikel:A1", engagementId: "E", rolle: "menge:2" }, { ressourceId: "bett:H1:B3", engagementId: "ANDERS", rolle: "p0" }] } };
    expect(mittelGruende(l, "E").map((g) => g.text)).toEqual(["Fahrzeug: eingesetzt ein Fahrzeug", "Unterkunft: eingesetzt Haus Ost (2 Personennächte), eine Unterkunft (1 Personennacht)", "Material: eingesetzt Funkgerät × 2"]);
    schalterLeserSetzen(null);
    expect(mittelGruende(l, "E")).toEqual([]);
  });
});

describe("⑦ K-R5b AN : filtre par profil (droits du Verlauf par domaine)", () => {
  const L = (darf) => ({ profil: "einsatzleiter", gelesen: true, darf: { plan: true, antraege: false, verwaltung: false, personalakte: false, fuhrpark: false, unterkunft: false, material: false, ...darf } });
  it("sans droit fuhrpark : le motif d'identité devient « Fahrzeug: nicht freigegeben » ; avec : le Kennzeichen", () => {
    AN();
    const west = echteVerdikte(stand("voll"), opt).find((v) => v.baustelle === "West");
    expect(verdiktFuerLeser(west, L({})).gruende.join(" ")).not.toMatch(/XX-1/);
    expect(verdiktFuerLeser(west, L({})).gruende).toContain("Fahrzeug: nicht freigegeben");
    expect(verdiktFuerLeser(west, L({ fuhrpark: true })).gruende).toContain("Fahrzeug: eingesetzt XX-1");
  });
  it("lignes par domaine : sans droit, « nicht freigegeben » (ni chiffre ni V1) ; Personal suit le droit plan", () => {
    AN();
    const l = lauf(stand("voll"), opt);
    const z = Object.fromEntries(domaenenUebersicht(l, { werkzeuge: v2Werkzeuge(), L: L({ material: true }) }).map((r) => [r.domaene, r]));
    for (const d of ["fahrzeug", "bett", "buero"]) { expect(z[d].v2, d).toBe("nicht freigegeben"); expect(z[d].v1, d).toBe("nicht freigegeben"); }
    expect(z.material.v2).toMatch(/^V2: 1 von 5/);
    expect(z.personal.v2).toMatch(/^V2: 5 von 5/);
    expect(domaenenUebersicht(l, { L: null }).every((r) => r.v2 === "nicht freigegeben")).toBe(true);   // aucun profil : rien
  });
});
