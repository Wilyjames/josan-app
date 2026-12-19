// C2-RUECKWEG (compte 2, lot 12) · concept 16.6 « Compatibilité et réversibilité ».
//  ① Inventaire : chaque clé de MOTEUR V2 a sa constante dans le code, sa fiche docs/schalter (Profil + Rückweg), son entrée
//    dans fichenIndex.json (retour = true) et un banc AUS DÉJÀ LÀ qui la nomme. Ces bancs ne sont PAS relancés ici (§0bis) :
//    on vérifie seulement qu'ils existent et nomment la clé.
//  ② « Une désactivation retire les nouvelles propositions et empêche les nouveaux départs. Elle ne doit ni annuler
//    automatiquement une prestation réelle ni faire disparaître les décisions déjà lancées. La reprise des dossiers ouverts
//    doit rester possible. » — prouvé sur le moteur d'exécution (clé concept:v2_ausfuehrung_1216), dossier fictif (ch. 09).
//  Déjà là (non refait) : AUS = app identique hors v2 (zeit.test.js « AUS = l'app identique ») ; szenario AUS = null
//  (szenario/__tests__/schalter.test.js) ; R33 « aucun geste neuf, ce qui est parti reste vérifiable » (ausfuehren.test.js).
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { ausfuehren, menschAntwort } from "../ausfuehrung/ausfuehren.js";
import { vorAnwendung } from "../ausfuehrung/vorpruefung.js";
import { teilStand, wasRueckgaengig } from "../ausfuehrung/wiederaufnahme.js";
import { dossierBereit, modulTuer, LAGE, GELESEN, alleRechte } from "../ausfuehrung/__tests__/_bank.js";

const W = resolve(__dirname, "../../../..");
const lies = (p) => readFileSync(resolve(W, p), "utf8");
const V2 = "src/modules/v2";

// clé → [module, fichier qui déclare la clé, banc AUS/pureté déjà là]
const MOTOREN = {
  "concept:v2_zeit_1216": ["zeit", "zeit/index.js", "zeit/__tests__/zeit.test.js"],
  "concept:v2_l0_1216": ["l0", "l0/messung.js", "l0/__tests__/messung.test.js"],
  "concept:v2_dossier_1216": ["dossier", "dossier/index.js", "dossier/__tests__/reinheit.test.js"],
  "concept:v2_personal_1216": ["personal", "personal/schalter.js", "personal/__tests__/lesen.test.js"],
  "concept:v2_propagation_1216": ["propagation", "propagation/index.js", "propagation/__tests__/propagation.test.js"],
  "concept:v2_resilienz_1216": ["resilienz", "resilienz/modell.js", "resilienz/__tests__/reinheit.test.js"],
  "concept:v2_ressourcen_1216": ["ressourcen", "ressourcen/index.js", "ressourcen/__tests__/r-c-ressourcen.test.js"],
  "concept:v2_ausfuehrung_1216": ["ausfuehrung", "ausfuehrung/ausfuehren.js", "ausfuehrung/__tests__/ausfuehren.test.js"],
  "concept:v2_szenario_1216": ["szenario", "szenario/schalter.js", "szenario/__tests__/schalter.test.js"],
  "concept:v2_ziel_1216": ["ziel", "ziel/index.js", "ziel/__tests__/ziel.test.js"],
  "concept:v2_gedaechtnis_1216": ["gedaechtnis", "gedaechtnis/index.js", "gedaechtnis/__tests__/reinheit.test.js"],
  "concept:v2_autonomie_1216": ["autonomie", "autonomie/index.js", "autonomie/__tests__/zulaessigkeit.test.js"],
  "concept:v2_modell_1218": ["modell", "modell/schalter.js", "szenario/__tests__/gesamt-modell-1218.test.js"],
};
const fiche = (k) => `docs/schalter/${k.replace("concept:", "concept-").replace(/_/g, "-")}.md`;

describe("concept 16.6 · ① chaque clé de moteur V2 : code, fiche, index, banc AUS déjà là", () => {
  const index = JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys;
  for (const [k, [modul, decl, bank]] of Object.entries(MOTOREN)) {
    it(`${k} (${modul})`, () => {
      expect(lies(`${V2}/${decl}`), "la clé est déclarée dans le moteur").toContain(k);
      const f = fiche(k);
      expect(existsSync(resolve(W, f)), f).toBe(true);
      const t = lies(f);
      expect(t.split("\n").slice(0, 8).join("\n")).toMatch(/\*\*Profil\*\* :/);
      expect(t).toMatch(/Rückweg|Retour|retour/);
      expect(index[k], "fichenIndex : fiche avec retour").toBe(true);
      expect(existsSync(resolve(W, V2, bank)), bank).toBe(true);
      expect(lies(`${V2}/${bank}`), "le banc déjà là nomme la clé ou le moteur").toMatch(new RegExp(`${k}|${modul}`));
    });
  }
});

const lauf = (d, tuer, mehr = {}) => ausfuehren(d, {
  lage: LAGE, haende: { "res-fz-bedarf-zuordnen": tuer.hand, "res-uk-nachfassen": tuer.hand }, nachsehen: tuer.nachsehen,
  pruefung: vorAnwendung(d, { quellen: GELESEN }), rechte: alleRechte(d), ...mehr,
});
const op = (d, s) => d.operationen.find((o) => o.schritt === s);
const AUS = { ...LAGE, karte: { ...LAGE.karte, "concept:v2_ausfuehrung_1216": "aus" } };

describe("concept 16.6 · ② désactiver : plus de départ, rien d'annulé, rien de perdu, reprise possible", () => {
  it("clé AUS sur un dossier en cours : le dossier rendu est identique à l'octet (aucune décision effacée, aucune annulation ajoutée)", async () => {
    const tuer = modulTuer();
    let d = (await lauf(dossierBereit(), tuer)).dossier;                       // la voiture est partie (prestation réelle)
    expect(op(d, "fahrzeug-c").status).toBe("bestaetigt");
    const vorher = JSON.stringify(d);
    const aufrufeVorher = tuer.aufrufe.length;
    const r = await lauf(d, tuer, { lage: AUS });
    expect(r.lauf).toBe("aus");
    expect(JSON.stringify(r.dossier)).toBe(vorher);                            // à l'octet
    expect(JSON.stringify(d)).toBe(vorher);                                    // l'entrée n'est pas mutée
    expect(tuer.aufrufe).toHaveLength(aufrufeVorher);                          // aucun nouveau départ
    expect(r.dossier.operationen.filter((o) => /^storno:/.test(o.schritt))).toEqual([]);   // pas d'annulation automatique
    expect(r.protokoll.filter((p) => p.stand === "bestaetigt")).toEqual([]);   // rien de nouveau n'est « parti »
  });

  it("clé AUS : la reprise du dossier ouvert reste lisible (teilStand, wasRueckgaengig) et identique à clé AN", async () => {
    const tuer = modulTuer();
    let d = (await lauf(dossierBereit(), tuer)).dossier;
    d = menschAntwort(d, op(d, "bett-c").id, { status: "abgelehnt", wer: "unterkunft", text: "Kein Bett frei." }).dossier;
    const anStand = teilStand(d);
    const r = await lauf(d, tuer, { lage: AUS });
    const ausStand = teilStand(r.dossier);
    expect(ausStand).toEqual(anStand);
    expect(ausStand.phase).toBe("teilweise");
    expect(ausStand.behalten).toEqual([op(d, "fahrzeug-c").id]);              // la prestation réelle reste
    expect(ausStand.vorschlaege.map((v) => v.art)).toEqual(["alternative", "verzicht"]);
    expect(wasRueckgaengig(op(r.dossier, "fahrzeug-c")).art).toBe("wieder_frei");
  });

  it("rallumer la clé : le même dossier repart là où il était, sans redemander ce qui est déjà confirmé", async () => {
    const tuer = modulTuer();
    let d = (await lauf(dossierBereit(), tuer)).dossier;
    const n = tuer.aufrufe.length;
    d = (await lauf(d, tuer, { lage: AUS })).dossier;
    const r = await lauf(d, tuer);
    expect(r.lauf).toBe("an");
    expect(op(r.dossier, "fahrzeug-c").status).toBe("bestaetigt");
    expect(tuer.aufrufe.filter((s) => s === op(d, "fahrzeug-c").schluessel)).toHaveLength(1);
    expect(tuer.aufrufe.length).toBeGreaterThanOrEqual(n);
  });
});
