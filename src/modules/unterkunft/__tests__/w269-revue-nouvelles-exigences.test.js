// ============================================================
//  REVUE DU 30.09 AU SOIR — « update selon les nouvelles exigences, update
//  et corrige » (le propriétaire). Les clauses 269, 271, 272 et 273 relues contre le
//  code ; quatre écarts trouvés, corrigés ici :
//
//   A. 269 ③ « celui-ci habite où ? La Baustelle est où ? » : l'onglet
//      Entscheidung ne lisait AUCUNE distance existante (ni la matrice du
//      Wochenplan, ni la route des demandes de Tank). 17 dossiers de la démo
//      sur 21 restaient « Entfernung unbekannt ».
//   B. 269 ③ « Ça va représenter telle ou telle somme » AVANT le Plan : le
//      signal Coût ne parlait qu'avec un historique de Tank ; la première
//      mission lointaine passait sans un mot.
//   C. 273 ③ « le planning prévient » et concept §9 « Le Wochenplan affiche
//      un indicateur simple » : rien dans le Wochenplan.
//   D. Défaut : un homme DÉJÀ LOGÉ qui fait deux petits trajets locaux
//      (concept §7 « Lokale Fahrten ») déclenchait une « contradiction »
//      urgente à la Freigabe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tagesKosten, kmEinfachAusAnfragen, wochenplanSignal } from "../tankgeld.js";
import { regelMitKraftstoff } from "../entscheidung.js";

const REGEL = regelMitKraftstoff(null, { verbrauchL100: 8, preisEurL: 1.8 });
const MA = "P-REV-MA", BS = "P-REV-BS", TAG = "p-rev-kw41";
function woche(tage) {
  const titles = Array(7).fill(""), perDay = Array(7).fill(null);
  const days = Array(7).fill(null).map(() => ({ status: "", uhrzeit: "07:00 - 16:00" }));
  for (const d of tage) { titles[d] = BS; perDay[d] = { gemeldet: MA }; }
  return { tag: TAG, monday: "2099-10-05T12:00:00", blocks: [{ titles, days, pers: [{ perDay }] }] };
}

describe("B · le coût d'un jour de route, avant la première demande", () => {
  it("① le Tank passé fait foi ; sinon la distance × la règle ; sinon rien", () => {
    expect(tagesKosten({ verlaufProTag: 87.5, kmEinfach: 250, regeln: REGEL })).toEqual({ proTag: 87.5, quelle: "tank" });
    const r = tagesKosten({ verlaufProTag: null, kmEinfach: 250, regeln: REGEL });
    expect(r.proTag, "2 × 250 km × 8 l/100 × 1,80 €").toBe(72);
    expect(r.quelle).toBe("regel");
    expect(tagesKosten({ verlaufProTag: null, kmEinfach: null, regeln: REGEL }).proTag).toBeNull();
    expect(tagesKosten({ verlaufProTag: null, kmEinfach: 250, regeln: null }).proTag, "sans règle, pas de somme").toBeNull();
  });
});

describe("A · la distance que la maison connaît déjà", () => {
  it("② la route calculée d'une demande de Tank de cet homme vers ce chantier, la plus récente", () => {
    const anfragen = [
      { id: "1", name: MA, status: "angenommen", schichtInfo: { baustelle: BS }, kmEinfach: 240, createdAt: "2099-09-01T06:00:00Z" },
      { id: "2", name: MA, status: "angenommen", schichtInfo: { baustelle: BS }, kmEinfach: 251, createdAt: "2099-09-20T06:00:00Z" },
      { id: "3", name: MA, status: "abgelehnt", schichtInfo: { baustelle: BS }, kmEinfach: 999, createdAt: "2099-09-25T06:00:00Z" },
      { id: "4", name: MA, status: "angenommen", schichtInfo: { baustelle: "ANDERE" }, kmEinfach: 10, createdAt: "2099-09-26T06:00:00Z" },
    ];
    expect(kmEinfachAusAnfragen({ anfragen, maName: MA, baustelle: BS })).toBe(251);
    expect(kmEinfachAusAnfragen({ anfragen: [], maName: MA, baustelle: BS })).toBeNull();
  });

  it("③ le cockpit lit la matrice du Wochenplan (relevée seulement) et la route des demandes", () => {
    // WORTLAUT 322 — la Prüfung a quitté le rendu pour `pruefung.js` (elle
    // doit tourner SANS que personne ouvre l'écran). Le fait vérifié ici n'a
    // pas changé ; seul le fichier qui le porte a changé.
    const src = readFileSync(new URL("../pruefung.js", import.meta.url), "utf8");
    expect(src).toMatch(/planungsDistanz\(distanzMatrix/);
    expect(src).toMatch(/ausMatrix\.rankfaehig/);
    expect(src).toMatch(/kmEinfachAusAnfragen\(/);
  });
});

describe("C · le Wochenplan prévient, sans bloquer", () => {
  it("④ cinq jours d'affilée à 250 km, aucune demande encore : le repère s'allume, avec la somme", () => {
    const s = wochenplanSignal({ weeks: [woche([0, 1, 2, 3, 4])], anfragen: [], maName: MA, baustelle: BS,
      tagIso: "2099-10-07", kmEinfach: 250, regeln: REGEL });
    expect(s.aktiv).toBe(true);
    expect(s.tage).toBe(5);
    expect(s.kostenQuelle).toBe("regel");
    expect(s.gruende.join(" | ")).toContain("täglich pendeln ≈ 360,00 € für 5 Tage");
  });

  it("⑤ un jour hors du plan, ou un homme logé, ne s'allument pas", () => {
    const w = [woche([0, 1, 2, 3, 4])];
    expect(wochenplanSignal({ weeks: w, maName: MA, baustelle: BS, tagIso: "2099-10-11", kmEinfach: 250, regeln: REGEL }).aktiv).toBe(false);
    expect(wochenplanSignal({ weeks: w, maName: MA, baustelle: BS, tagIso: "2099-10-07", kmEinfach: 250, regeln: REGEL,
      unterkunftVorhanden: { id: "u" } }).aktiv).toBe(false);
  });

  it("⑥ la cellule 🏠 du Wochenplan porte le repère, par la même fonction, sans aucun blocage", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain('data-anker="wochenplan.unterkunft-pruefen"');
    expect(app).toMatch(/wochenplanSignal\(\{weeks:data\.weeks/);
    // Le repère ne désactive rien : aucun `disabled` ne lit le signal.
    expect(app).not.toMatch(/disabled=\{[^}]*tankSignalVon/);
  });
});
