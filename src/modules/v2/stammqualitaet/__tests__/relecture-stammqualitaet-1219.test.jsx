// ============================================================
//  I24 C2-RELECTURE-C2-ECRANS (compte 2, 19.12.2026) — relecture indépendante de « Vom Büro zu erfassen » (lot F14).
//  B-S1 : quand AUCUNE des quatre familles n'est lue (état de l'app pas encore chargé), la phrase de tête disait
//  « 0 Angaben vom Büro zu erfassen · nicht gelesen: … » et `offen` valait 0 : un zéro inventé (règle « nicht gemessen au
//  lieu de 0 », et l'en-tête du module : « jamais 0 offen quand une famille n'est pas lue »). Corrigé dans
//  stammQualitaet.js (clé concept:v2_stammqualitaet_1219 ; AUS : rien n'est calculé). Une lecture partielle garde son
//  nombre, avec la liste de ce qui n'est pas lu.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { stammQualitaet, kopfSatz } from "../stammQualitaet.js";
import { V2StammQualitaet } from "../../ansicht/stammqualitaet/V2StammQualitaet.jsx";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

afterEach(() => schalterLeserSetzen(null));

describe("B-S1 · rien de lu → aucun nombre", () => {
  it("modèle : offen = null quand aucune famille n'est lue", () => {
    expect(stammQualitaet({}).offen).toBe(null);
  });
  it("phrase : « nicht gelesen », jamais « 0 Angaben »", () => {
    const s = kopfSatz(stammQualitaet({}));
    expect(s).not.toMatch(/\b0 Angaben/);
    expect(s).toMatch(/nicht gelesen/);
  });
  it("écran AN, état de l'app non chargé : aucun « 0 Angaben »", () => {
    schalterLeserSetzen(() => ({ "concept:v2_stammqualitaet_1219": "an" }));
    const html = renderToStaticMarkup(h(V2StammQualitaet, { stand: null, buero: true, heute: "2026-12-19" }));
    expect(html).toContain("data-v2-satz");
    expect(html).not.toMatch(/>0 Angaben/);
  });
  it("lecture partielle : le nombre lu reste, avec ce qui manque", () => {
    const r = stammQualitaet({ fuhrpark: { fahrzeuge: [{ id: "f1", typ: "" }] } });
    expect(r.offen).toBe(1);
    expect(kopfSatz(r)).toBe("1 Angaben vom Büro zu erfassen · nicht gelesen: Qualifikationen, Führerschein-Klassen, Mindestbestand Material");
  });
});
