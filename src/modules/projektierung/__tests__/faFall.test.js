// Le cas « Feste Absperrung » : l'Abschnitt 1, et rien d'autre (propriétaire, 17.11.2026 : « Pour les FA, il suffit
// juste de remplir le Abschnitt 1 et puis tu t'arrêtes. Pas de Projektierung. »). Données inventées.
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { FA_FALL, faFall } from "../faFall.js";
import { ohneFaProjektierung } from "../logic.js";
import { planVon } from "../dossier.js";
import { SCHALTER_FA_NUR_ABSCHNITT1 } from "../schalter.js";
import FaOhneProjektierung from "../components/FaOhneProjektierung.jsx";
import { agl, ngl, rechnen } from "./szenarienFixture.js";

afterEach(() => _readFromFuerBank(null));
const GLEIS = { name: "XMS / Bf Musterstadt, Gleis 302", km: [71.44, 72.043] };
// le plan des travaux : voie de travail fermée, une voisine fermée, une voisine avec Feste Absperrung
const arbeiten = () => rechnen({ gleise: [agl({ ...GLEIS, massnahme: 1 }), ngl({ nr: 1, name: "XMS / Bf Musterstadt, Gleis 303", km: GLEIS.km, massnahme: 1, v: 0 }), ngl({ nr: 2, name: "XMS / Bf Musterstadt, Gleis 101", km: GLEIS.km, massnahme: 2, v: 60 })] });
// le plan « Auf- und Abbau Feste Absperrung » : voies fermées, son 1.2 le dit
const aufAbbau = () => { const r = rechnen({ gleise: [agl({ ...GLEIS, massnahme: 1 })] }); return { ...r, modell: { ...r.modell, abschnitte1: [{ arbeiten: "Auf- und Abbau Feste Absperrung", ort: "bahnhof" }] } }; };

describe("① quel cas", () => {
  it("le plan des travaux avec une Feste Absperrung et aucune feuille : l'Abschnitt 1, rien d'autre", () => {
    const f = arbeiten();
    expect(f.plan.blaetter).toEqual([]);
    expect(faFall(f.modell, ohneFaProjektierung(f.plan))).toBe(FA_FALL.ABSCHNITT1);
  });
  it("sans la clé (calcul d'avant, sans faGleise) : pas de cas FA", () => {
    const f = arbeiten();
    expect(f.plan.faGleise).toBeUndefined();
    expect(faFall(f.modell, f.plan)).toBeNull();
  });
  it("le plan « Auf- und Abbau Feste Absperrung » : rien à projeter", () => {
    const f = aufAbbau();
    expect(faFall(f.modell, ohneFaProjektierung(f.plan))).toBe(FA_FALL.AUF_ABBAU);
    for (const wort of ["Auf- u. Abbau der Festen Absperrung", "Auf-/Abbau Feste Absperrung", "Aufbau und Abbau Feste Absperrung".replace("Aufbau und Abbau", "Auf und Abbau")]) {
      expect([wort, faFall({ abschnitte1: [{ arbeiten: wort }] }, ohneFaProjektierung(f.plan))]).toEqual([wort, FA_FALL.AUF_ABBAU]);
    }
    // d'autres travaux à côté : un plan ordinaire
    expect(faFall({ abschnitte1: [{ arbeiten: "Auf- und Abbau Feste Absperrung" }, { arbeiten: "Kabelarbeiten" }] }, ohneFaProjektierung(f.plan))).toBeNull();
    expect(faFall({ abschnitte1: [{ arbeiten: "Kabelarbeiten" }] }, ohneFaProjektierung(f.plan))).toBeNull();
  });
  it("un plan qui demande AUSSI une feuille d'avertissement garde ses fonctions", () => {
    const f = rechnen({ gleise: [agl({ ...GLEIS, massnahme: 1 }), ngl({ nr: 1, name: "9998-2", km: GLEIS.km, massnahme: 2, v: 60 }), ngl({ nr: 2, name: "9998-3", km: GLEIS.km, massnahme: 5, v: 100 })] });
    const p = ohneFaProjektierung(f.plan);
    if (p.blaetter.length > 0 || p.projektierungNoetig) expect(faFall(f.modell, p)).toBeNull();
    expect(faFall(null, null)).toBeNull();
  });
  it("planVon sous la clé donne le cas ; éteinte, jamais", () => {
    const f = arbeiten();
    expect(faFall(f.modell, planVon(f.dossier))).toBeNull();
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_FA_NUR_ABSCHNITT1]: "an" });
    expect(faFall(f.modell, planVon(f.dossier))).toBe(FA_FALL.ABSCHNITT1);
  });
});

describe("② l'écran", () => {
  const hier = (rel) => fileURLToPath(new URL(rel, import.meta.url));
  it("dans le cas FA, l'écran n'ouvre que l'Abschnitt 1 : ni étapes, ni liste des fonctions, ni résultat", () => {
    const text = readFileSync(hier("../components/ProjektierungBereich.jsx"), "utf8");
    expect(text).toContain('const faNur = dossier && plan && faNurAbschnitt1An() ? faFall(m, plan) : null;');
    expect(text).toContain('const da = (k) => (faZiel ? k === faZiel : Boolean(fest[k] || zusatz[k]));');
    expect(text).toContain('const aktiv = faZiel || (da(reiter) ? reiter : "uebersicht");');
    expect(text).toContain("{!faZiel && <Schritte ");
    expect(text).toContain('{!faZiel && bereichAktiv === "werkzeuge"');
  });
  it("le plan « Auf- und Abbau » : la phrase, et le renvoi au plan des travaux", () => {
    const geoeffnet = [];
    const html = renderToStaticMarkup(createElement(FaOhneProjektierung, { nummer: "XX9-26-00002", bezug: { zu: [{ nummer: "XX9-26-00001", id: "d-1" }, { nummer: "XX9-26-00009", id: null }], von: [] }, onPlanOeffnen: (id) => geoeffnet.push(id) }));
    expect(html).toContain("Für ihn ist keine Projektierung nötig.");
    expect(html).toContain("XX9-26-00002");
    expect(html).toContain('data-anker="projektierung-fa-ohne-oeffnen-0"');
    expect(html).not.toContain('data-anker="projektierung-fa-ohne-oeffnen-1"');
    expect(html).toContain("XX9-26-00009");
    const ohne = renderToStaticMarkup(createElement(FaOhneProjektierung, { nummer: "XX9-26-00002" }));
    expect(ohne).not.toContain("projektierung-fa-ohne-bezug");
  });
});
