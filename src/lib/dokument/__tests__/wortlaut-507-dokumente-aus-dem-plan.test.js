// ============================================================
//  WORTLAUT 507 ② et 452 · 08.10.2026 — LES DOCUMENTS NAISSENT DU PLAN, SANS
//  GESTE, HORS DÉMO.
//
//  « il ya pas les ecrans neccessaire pour la signature...ca existe seulement
//  dans la demo..mais pas en production » (le propriétaire, CEO, 08.10.2026, 13 h 05).
//
//  CE QUE CE BANC TIENT : avec le plan de la maison (demoData : semaines et
//  Stammdaten, AUCUN semis de documents) et une doublure de porte qui ne fait
//  que compter, `planFolgen` dérive un Leistungsnachweis sur l'original de
//  le propriétaire et une Checkliste pour les grappes qui le permettent, passe les
//  autres en le disant, ne crée jamais par `entwurfAnlegen` ni ne libère par
//  `freigeben`, et ne rend « né » que ce qui est né (une version reliée en
//  silence ne fait pas de toast). Et l'hôte : App.jsx l'appelle pour le
//  profil Disposition à chaque changement du plan, chargé à la demande.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { demoData } from "../../demoData.js";
import { planAbleiten, planFolgen, planFolgerSatz, PLANFOLGER_GRUND_LN, PLANFOLGER_GRUND_CKL } from "../planFolger.js";
import { checklisteGrappen, CHECKLISTE_VORLAGE } from "../../checkliste.js";
import { istLeistungsnachweisVorlage } from "../../lnwVordruck.js";
import { vomSystemErzeugt } from "../nurOriginal.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const data = demoData();

function doublure(antwort = () => ({ art: "angelegt", dokument: { id: "dok-neu" } })) {
  const rufe = [];
  return {
    rufe,
    nachfuehren: async (args) => { rufe.push(args); return antwort(args, rufe.length); },
    entwurfAnlegen: async () => { throw new Error("entwurfAnlegen darf hier nicht laufen"); },
    freigeben: async () => { throw new Error("freigeben darf hier nicht laufen"); },
  };
}

describe("① ce que le plan dérive, sans rien écrire", () => {
  const grappen = checklisteGrappen({ weeks: data.weeks });
  it("le plan de la maison porte des grappes, et au moins une donne un Leistungsnachweis ET une Checkliste", () => {
    expect(grappen.length).toBeGreaterThan(2);
    const ab = grappen.map((g) => planAbleiten(data, g));
    expect(ab.some((a) => a.ln.length > 0)).toBe(true);
    expect(ab.some((a) => a.checkliste)).toBe(true);
  });
  it("le Leistungsnachweis dérivé est sur l'original de le propriétaire, pas une pièce du système (449, 451)", () => {
    for (const g of grappen) {
      for (const v of planAbleiten(data, g).ln) {
        expect(istLeistungsnachweisVorlage(v.entwurf.vorlage), v.entwurf.vorlage).toBe(true);
        expect(vomSystemErzeugt({ vorlage: v.entwurf.vorlage, felder: v.entwurf.felder })).toBe(false);
        expect(v.entwurf.zeitraum && v.entwurf.zeitraum.von).toBeTruthy();
        expect(Array.isArray(v.entwurf.sids)).toBe(true);
      }
    }
  });
  it("la Checkliste dérivée porte le modèle de la Checkliste et UNE A-Nummer", () => {
    for (const g of grappen) {
      const c = planAbleiten(data, g).checkliste;
      if (!c) continue;
      expect(c.vorlage).toBe(CHECKLISTE_VORLAGE);
      expect(c.anr).toBeTruthy();
    }
  });
  // 516 (08.10.2026, 17 h 25) : une grappe sans client tranché ou sans Sakra
  // N'EST PLUS passée ; le document naît avec la Pflichtangabe ouverte
  // (« LNW-Typ des Kunden bestätigen », « Sakra »). Ne reste passé que ce
  // qui n'a pas une ligne à écrire (kein_kasten, lnw_keine_tage) ; le banc
  // wortlaut-516 tient la loi neuve, celui-ci garde la forme des motifs.
  it("ce qui est encore passé l'est en le disant, et une grappe sans client ou sans Sakra ne l'est plus (516)", () => {
    const ab = grappen.map((g) => planAbleiten(data, g));
    const gesagt = ab.flatMap((a) => a.uebersprungen);
    for (const u of gesagt) expect(u).toMatch(/^(kein_kasten|lnw_|checkliste_anr_)/);
    expect(gesagt.some((u) => /^(kunde_nicht_geregelt|keine_sakra)$/.test(u))).toBe(false);
    const offen = ab.filter((a) => a.ln.length && a.offen.length);
    expect(offen.length).toBeGreaterThan(0);
  });
  it("sans grappe, rien", () => {
    expect(planAbleiten(data, null)).toEqual({ ln: [], checkliste: null, checklisten: [], uebersprungen: [], offen: [], vorgabe: null });
  });
});

describe("② ce que la porte reçoit", () => {
  it("chaque brouillon passe par nachfuehren avec les Kästen de la grappe, l'acteur et le motif 452", async () => {
    const d = doublure();
    const b = await planFolgen(data, { ablage: d, von: "Test-Dispo" });
    expect(d.rufe.length).toBeGreaterThan(1);
    for (const r of d.rufe) {
      expect(Array.isArray(r.baustellen) && r.baustellen.length > 0).toBe(true);
      expect(r.von).toBe("Test-Dispo");
      expect([PLANFOLGER_GRUND_LN, PLANFOLGER_GRUND_CKL]).toContain(r.grund);
      expect(r.vorlage).toBeTruthy();
    }
    expect(b.grappen).toBe(checklisteGrappen({ weeks: data.weeks }).length);
    expect(b.ln.angelegt.length + b.checkliste.angelegt.length).toBe(d.rufe.length);
    expect(planFolgerSatz(b)).toMatch(/Leistungsnachweis\(e\)|Checkliste\(n\)/);
  });
  it("rejoué sans changement : la porte dit unveraendert, rien n'est né, pas de phrase", async () => {
    const d = doublure(() => ({ art: "unveraendert", dokument: { id: "dok-alt" } }));
    const b = await planFolgen(data, { ablage: d, von: "Test-Dispo" });
    expect(b.ln.unveraendert + b.checkliste.unveraendert).toBe(d.rufe.length);
    expect(b.ln.angelegt).toEqual([]);
    expect(planFolgerSatz(b)).toBeNull();
  });
  it("une version reliée en silence n'est pas « née » : pas de toast", async () => {
    const d = doublure(() => ({ art: "neue_version", dokument: { id: "dok-v2" } }));
    const b = await planFolgen(data, { ablage: d });
    expect(b.ln.neue_version.length + b.checkliste.neue_version.length).toBe(d.rufe.length);
    expect(planFolgerSatz(b)).toBeNull();
  });
  it("un refus de la porte (droit) est compté, jamais caché, et n'arrête pas les autres grappes", async () => {
    const d = doublure(() => ({ refus: { code: "keine_berechtigung" } }));
    const b = await planFolgen(data, { ablage: d });
    expect(b.ln.refus.length + b.checkliste.refus.length).toBe(d.rufe.length);
    expect(b.ln.refus.concat(b.checkliste.refus).every((r) => r.code === "keine_berechtigung")).toBe(true);
  });
  it("sans porte ou sans plan : nicht gemessen, pas zéro", async () => {
    expect((await planFolgen(data, {})).nichtGemessen).toBe(true);
    expect((await planFolgen({ weeks: [] }, { ablage: doublure() })).nichtGemessen).toBe(true);
  });
});

describe("③ l'hôte : la Disposition dérive à chaque changement du plan", () => {
  const app = lies("src/legacy/App.jsx");
  it("App.jsx appelle planFolgen pour le profil Disposition, chargé à la demande, après une pause", () => {
    expect(app).toMatch(/import\("\.\.\/lib\/dokument\/planFolger\.js"\)/);
    // 516 : plus de garde sur `account.role` ; toute session de la Disposition
    // (PIN master compris) dérive, la porte juge le droit.
    expect(app).toMatch(/if\(!session\|\|session\.role!=="dispo"\)return undefined;\s*if\(!data\|\|!Array\.isArray\(data\.weeks\)/);
    expect(app).not.toMatch(/account\.role!=="disposition"\)return undefined;\s*if\(!session\|\|session\.role!=="dispo"\)/);
    // R3.4 · 28.10.2026 (perf boot) : par `planFolgenAufGeraet` (qui appelle
    // `planFolgen`, sauté seulement à entrées et catalogue inchangés).
    expect(app).toMatch(/planFolgenAufGeraet\(data,\{ablage:dokumentAblage,von,wer,anlass\}\)/);   // K4 · DOK-BOOT 30.10.2026 : + anlass
    expect(app).toMatch(/tt\("Aus dem Wochenplan abgeleitet"\)/);
  });
  it("App.jsx ne tire pas planFolger.js au démarrage (aucun import statique)", () => {
    expect(app).not.toMatch(/^import .*planFolger\.js/m);
  });
  it("le code de production ne lit aucune clé que seule la démo écrit", () => {
    const quelle = lies("src/lib/dokument/planFolger.js").replace(/^\s*\/\/.*$/gm, "");
    expect(quelle).not.toMatch(/demo-lnw|demo-checkliste|demodata|__devDemo/);
  });
});
