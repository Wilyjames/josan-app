// VITESSE 4 · 19.12.2026 — perf:planspiel_vorladen_1218 (src/modules/planspiel1215/host/vorladen1218.js).
// AUS : rien n'est planifié, rien n'est rendu (le chemin d'hier). AN : code + lectures anticipés au repos, repris une fois,
// seulement frais (< 60 s), même profil, même jour.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { vorladenPlanen, vorgeladen, _vorladenVergessen, FRISCH_MS, VORLAUF_MS, heuteWieAppDaten, PLANSPIEL_VORLADEN_SCHALTER } from "../../modules/planspiel1215/host/vorladen1218.js";

afterEach(() => _vorladenVergessen());
const sofort = { uhr: (f) => { f(); return 0; }, ruhe: (f) => f() };
const AN = () => true; const AUS = () => false;
function M() { const rufe = []; return { rufe, quellenLesen: (a) => { rufe.push(a); return Promise.resolve({ gelesen: a.profil }); } }; }
const warten = () => new Promise((r) => setTimeout(r, 0));

describe("perf:planspiel_vorladen_1218", () => {
  it("la clé et ses constantes", () => {
    expect(PLANSPIEL_VORLADEN_SCHALTER).toBe("perf:planspiel_vorladen_1218");
    expect(FRISCH_MS).toBe(60000); expect(VORLAUF_MS).toBe(500);
  });

  it("AUS : rien n'est chargé ni lu, vorgeladen rend null", async () => {
    const m = M(); let gen = 0;
    vorladenPlanen({ gen: () => { gen++; }, daten: () => m, profil: "chefin", an: AUS, ...sofort });
    await warten(); await warten();
    expect(gen).toBe(0); expect(m.rufe).toEqual([]);
    expect(vorgeladen("chefin", { an: AUS })).toBeNull();
  });

  it("AN : code + lectures au repos, repris UNE fois avec le même « heute »", async () => {
    const m = M(); let gen = 0;
    vorladenPlanen({ gen: () => { gen++; }, daten: () => m, profil: "chefin", an: AN, ...sofort });
    await warten(); await warten();
    expect(gen).toBe(1); expect(m.rufe).toEqual([{ profil: "chefin", heute: heuteWieAppDaten() }]);
    const leser = vorgeladen("chefin", { an: AN });
    expect(await leser({ profil: "chefin", heute: heuteWieAppDaten() })).toEqual({ gelesen: "chefin" });
    expect(vorgeladen("chefin", { an: AN })).toBeNull();   // une seule fois
  });

  it("AN : un autre jour, un autre profil, ou plus de 60 s → la lecture normale", async () => {
    const m = M(); let t = 1000;
    vorladenPlanen({ gen: () => {}, daten: () => m, profil: "chefin", an: AN, jetzt: () => t, ...sofort });
    await warten(); await warten();
    expect(vorgeladen("master", { an: AN })).toBeNull();
    _vorladenVergessen(); vorladenPlanen({ gen: () => {}, daten: () => m, profil: "chefin", an: AN, jetzt: () => t, ...sofort }); await warten(); await warten();
    expect(vorgeladen("chefin", { an: AN, jetzt: () => t + FRISCH_MS + 1 })).toBeNull();
    _vorladenVergessen(); vorladenPlanen({ gen: () => {}, daten: () => m, profil: "chefin", an: AN, jetzt: () => t, ...sofort }); await warten(); await warten();
    const leser = vorgeladen("chefin", { an: AN, jetzt: () => t });
    expect(leser({ profil: "chefin", heute: "1999-01-01" })).toBeNull();   // l'hôte retombe alors sur quellenLesen
  });

  it("une fois par page, et jamais sans profil", async () => {
    const m = M(); let gen = 0;
    vorladenPlanen({ gen: () => { gen++; }, daten: () => m, profil: null, an: AN, ...sofort });
    vorladenPlanen({ gen: () => { gen++; }, daten: () => m, profil: "chefin", an: AN, ...sofort });
    vorladenPlanen({ gen: () => { gen++; }, daten: () => m, profil: "chefin", an: AN, ...sofort });
    await warten(); await warten();
    expect(gen).toBe(1);
  });

  it("un chargement qui échoue ne lève rien (la ville lira à l'ouverture)", async () => {
    vorladenPlanen({ gen: () => Promise.reject(new Error("chunk")), daten: () => M(), profil: "chefin", an: AN, ...sofort });
    await warten(); await warten();
    expect(vorgeladen("chefin", { an: AN })).toBeNull();
  });

  it("PlanspielTor.jsx : l'hôte passe par vorgeladen, et retombe sur quellenLesen", () => {
    const src = fs.readFileSync("src/modules/planspiel1215/host/PlanspielTor.jsx", "utf8");
    expect(src).toContain("laden || (vor ? (a) => vor(a) || M.quellenLesen(a) : M.quellenLesen)");
    expect(src).toContain("vorladenPlanen({ gen: genLaden, daten: datenLaden, profil })");
    expect(src).toContain('reiter !== "planspiel" ? vorladenPlanen(');   // ville ouverte : le préchargement s'annule (sinon les lectures partent deux fois — mesuré)
    expect(src).toContain("[buero, profil, starten, laden, reiter]");
  });
});
