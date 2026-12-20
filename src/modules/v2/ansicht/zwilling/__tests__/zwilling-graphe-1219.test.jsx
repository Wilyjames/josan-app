// ============================================================
//  I13 C2-ZWILLING-GRAPHE (compte 2, 19.12.2026) — concept 10.3 (l. 781 « Karte und Abhängigkeiten ») : le graphe dessiné,
//  clé concept:v2_zwilling_graphe_1219 :
//   ① clé AUS (absente, « aus », « AN », « true », « », « ein ») : l'écran C2-ZWILLING-REEL à l'octet (KarteEcht et V2Modi) ;
//   ② concept 10.3 graphe : lieux, Unterkünfte, ressources, dépendances ; mise en page DÉTERMINISTE (même entrée, même
//      dessin, quel que soit l'ordre reçu ; même SVG deux fois) ; ouverture sur le lieu le plus mal en point ;
//   ③ accessibilité : bascule Graph | Liste (aria-pressed), chaque nœud Tab-atteignable (tabindex 0, role button) et son
//      étiquette annonce sa prochaine conséquence ; donnée absente → « nicht gelesen » ; téléphone + trop de nœuds → liste ;
//   ④ jamais une ville de Mitarbeiter ; source sans bibliothèque, sans réseau, sans <select>, sans px (sauf 1px).
//  Semaine INVENTÉE (anschluss/__tests__/_echtWelt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING, V2_ZWILLING_REEL, V2_ZWILLING_GRAPHE, v2ZwillingGrapheAn } from "../schalter.js";
import { V2Modi } from "../V2Zwilling.jsx";
import { KarteEcht } from "../ReelModi.jsx";
import { GraphAnsicht } from "../GraphKarte.jsx";
import { karteEcht, karteFiltern } from "../reel.js";
import { graphDaten, graphLayout, nachbarn, startKnoten, knotenAnsage, standardAnsicht, SCHMAL_MAX_KNOTEN, MASS } from "../graph.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { _laufLeeren } from "../../../anschluss/echt.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const MODI = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ZWILLING_ECHT]: "an", [V2_AUDIT_ZWILLING]: "an" };
const REEL = { ...MODI, [V2_ECHTE_DATEN]: "an", [V2_ZWILLING_REEL]: "an" };
const ALLE = { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true };
const L = Object.freeze({ profil: "chefin", gelesen: true, darf: Object.freeze({ ...ALLE }) });
const ohne = (...weg) => Object.freeze({ profil: "disponent", gelesen: true, darf: Object.freeze(Object.fromEntries(Object.entries(ALLE).map(([k, v]) => [k, weg.includes(k) ? false : v]))) });
const GEHEIM = "Geheimstadt";

/** La même semaine que le banc C2-ZWILLING-REEL : une adresse de chantier (Nord), Unterkünfte Ost (avec km) et West
 *  (sans), une Unterkunft beendet, et des fiches personnes qui portent une ville (jamais lue). */
function stand(extra = {}) {
  const s = echtStand();
  for (const id of ["e03", "e06"]) s.verf[id] = { ...s.verf[id], "2026-12-15": "nein", "2026-12-16": "nein" };
  s.sd = { ...s.sd, mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, start: `${GEHEIM}, Ringweg 3`, adresse: `Ringweg 3, 99999 ${GEHEIM}`, wohnort: GEHEIM, ort: GEHEIM, plz: "99999" })),
    baustellenAdr: { Nord: "Hauptstr. 1, 12345 Nordstadt" } };
  s.unterkuenfte = [
    { id: "H1", name: "Haus Ost", baustelle: "Ost", adresse: "Am Hang 2, 12345 Nordstadt", entfernungKm: 12.5, status: "Aktiv", belegungen: [] },
    { id: "H2", name: "Haus West", baustelle: "West", adresse: "", status: "Aktiv", belegungen: [] },
    { id: "H3", name: "Haus Alt", baustelle: "Nord", status: "beendet", belegungen: [] },
  ];
  return Object.assign(s, extra);
}
const karte = (s = stand(), leser = L) => karteEcht(s, { heute: "2026-12-15", leser });

beforeEach(() => { _laufLeeren(); });
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); });

describe("① concept 10.3 · clé graphe AUS : l'écran C2-ZWILLING-REEL à l'octet", () => {
  it.each([["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s = clé absente : KarteEcht et V2Modi identiques", (v) => {
    alsProfil("chefin");
    schalterLeserSetzen(() => REEL);
    appStandMelden(stand());
    const vorher = [r(h(KarteEcht, { stand: stand(), heute: "2026-12-15", leser: L })), r(h(V2Modi))].join("\n");
    expect(vorher).toContain("data-v2-echt");
    expect(vorher).not.toContain("data-graph");
    schalterLeserSetzen(() => ({ ...REEL, [V2_ZWILLING_GRAPHE]: v }));
    expect(v2ZwillingGrapheAn()).toBe(false);
    expect([r(h(KarteEcht, { stand: stand(), heute: "2026-12-15", leser: L })), r(h(V2Modi))].join("\n")).toBe(vorher);
  });
  it("clé graphe AN mais REEL AUS : l'exercice fictif d'hier, aucun graphe", () => {
    schalterLeserSetzen(() => ({ ...MODI, [V2_ZWILLING_GRAPHE]: "an" }));
    const html = r(h(V2Modi));
    expect(html).not.toContain("data-graph");
    schalterLeserSetzen(() => MODI);
    expect(r(h(V2Modi))).toBe(html);
  });
});

describe("② concept 10.3 · le graphe : nœuds, liens, mise en page déterministe", () => {
  it("lieux, Unterkünfte actives, personnes ; un lien par dépendance ; Haus Alt (beendet) absent", () => {
    const d = graphDaten(karte());
    const ids = d.knoten.map((n) => n.id);
    for (const o of ["Nord", "Ost", "Süd", "West"]) expect(ids).toContain(`ort:${o}`);
    expect(ids).toContain("uk:Haus Ost");
    expect(ids).toContain("uk:Haus West");
    expect(ids).not.toContain("uk:Haus Alt");
    expect(d.kanten).toContainEqual({ id: "uk:Haus Ost>ort:Ost", von: "uk:Haus Ost", nach: "ort:Ost", art: "start" });
    for (const p of ["MA-01", "MA-02"]) expect(d.kanten.map((e) => e.id)).toContain(`ma:${p}>ort:Nord`);
    // chaque lien relie deux nœuds dessinés ; chaque ressource dessinée a au moins un lien
    for (const e of d.kanten) { expect(ids).toContain(e.von); expect(ids).toContain(e.nach); }
    for (const n of d.knoten.filter((x) => x.art !== "ort")) expect(n.orte.length).toBeGreaterThan(0);
  });
  it("déterministe : même entrée = même dessin, même avec les lieux et personnes reçus dans un autre ordre", () => {
    const k = karte();
    const a = graphLayout(graphDaten(k));
    expect(JSON.stringify(graphLayout(graphDaten(karte())))).toBe(JSON.stringify(a));
    const umgedreht = { ...k, orte: [...k.orte].reverse().map((o) => ({ ...o, personen: [...o.personen].reverse() })) };
    expect(JSON.stringify(graphLayout(graphDaten(umgedreht)))).toBe(JSON.stringify(a));
    // coordonnées entières, trois colonnes fixes, aucun chevauchement dans une colonne
    const xs = [...new Set(a.knoten.map((n) => n.x))].sort((x, y) => x - y);
    expect(xs).toEqual([MASS.rand, MASS.rand + MASS.breite + MASS.abstandX, MASS.rand + 2 * (MASS.breite + MASS.abstandX)]);
    for (const n of a.knoten) for (const c of ["x", "y", "w", "h"]) expect(Number.isInteger(n[c])).toBe(true);
    for (const x of xs) {
      const ys = a.knoten.filter((n) => n.x === x).map((n) => n.y).sort((p, q) => p - q);
      ys.forEach((y, i) => { if (i) expect(y - ys[i - 1]).toBeGreaterThanOrEqual(MASS.hoehe); });
    }
    expect(a.knoten.filter((n) => n.x === xs[1]).map((n) => n.name)).toEqual(["Nord", "Ost", "Süd", "West"]);
  });
  it("même SVG rendu deux fois (et indépendant du fuseau : aucune date calculée dans le dessin)", () => {
    const k = karte();
    const a = r(h(GraphAnsicht, { k }));
    expect(r(h(GraphAnsicht, { k: karte() }))).toBe(a);
    expect(a).toContain("<svg");
    expect(a).toContain('data-graph-svg=""');
    expect((a.match(/data-knoten=/g) || []).length).toBe(graphDaten(k).knoten.length);
    expect((a.match(/data-kante=/g) || []).length).toBe(graphDaten(k).kanten.length);
  });
  it("ouverture sur un objet : le lieu le plus mal en point, ses dépendances proches et sa prochaine conséquence", () => {
    const k = karte();
    const lay = graphLayout(graphDaten(k));
    const s = startKnoten(lay);
    const rang = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
    const schlimmst = Math.max(...k.orte.map((o) => rang[o.zustand]));
    const o = k.orte.filter((x) => rang[x.zustand] === schlimmst).map((x) => x.ort).sort()[0];
    expect(s).toBe(`ort:${o}`);
    const html = r(h(GraphAnsicht, { k }));
    expect(html).toContain(`data-fokus="ort:${o}"`);
    expect(html).toContain(`Nächste Folge:</b> ${k.orte.find((x) => x.ort === o).folge}`);
    for (const n of nachbarn(lay, s)) expect(html).toContain(`data-nachbar="${n.id}"`);
  });
  it("filtre par jour : le graphe suit (mercredi → Ost seul et ses dépendances)", () => {
    const d = graphDaten(karteFiltern(karte(), { tag: "2026-12-16" }));
    expect(d.knoten.filter((n) => n.art === "ort").map((n) => n.name)).toEqual(["Ost"]);
    expect(d.knoten.every((n) => n.art === "ort" || n.orte.every((x) => x === "Ost"))).toBe(true);
    expect(r(h(GraphAnsicht, { k: karteFiltern(karte(), { funktion: "nichts" }) }))).toContain('data-graph="leer"');
  });
});

describe("③ concept 10.3 · accessibilité : bascule, clavier, annonces, « nicht gelesen », téléphone", () => {
  it("clé AN : bascule Graph | Liste avec aria-pressed, graphe par défaut au bureau, la liste reste disponible", () => {
    schalterLeserSetzen(() => ({ ...REEL, [V2_ZWILLING_GRAPHE]: "an" }));
    const html = r(h(KarteEcht, { stand: stand(), heute: "2026-12-15", leser: L }));
    expect(html).toContain('data-graph-schalter=""');
    expect(html).toMatch(/aria-pressed="true" data-ansicht="graph"/);
    expect(html).toMatch(/aria-pressed="false" data-ansicht="liste"/);
    expect(html).toContain("data-graph-svg");
    expect(html).not.toContain("data-ort=");
    expect(html).toContain("nicht gemessen");   // Fahrzeiten, comme dans la liste
  });
  it("chaque nœud : role button, tabindex 0, étiquette = quoi, état, prochaine conséquence, dépendances", () => {
    const k = karte();
    const lay = graphLayout(graphDaten(k));
    const html = r(h(GraphAnsicht, { k }));
    expect((html.match(/role="button" tabindex="0"/g) || []).length).toBe(lay.knoten.length);
    const nord = lay.knoten.find((n) => n.id === "ort:Nord");
    expect(knotenAnsage(lay, nord)).toBe(`Nord, Baustelle. 2 Schichten. Adresse: Hauptstr. 1, 12345 Nordstadt. zu bestätigen. Nächste Folge: Mo 14.12., 22–6 Uhr: zu bestätigen. Fahrzeuge: nicht gelesen. ${nachbarn(lay, "ort:Nord").length} Abhängigkeiten.`);
    const ma = lay.knoten.find((n) => n.id === "ma:MA-01");
    expect(knotenAnsage(lay, ma)).toMatch(/^MA-01, Person\. .*Nächste Folge: Nord · /);
    const uk = lay.knoten.find((n) => n.id === "uk:Haus Ost");
    expect(knotenAnsage(lay, uk)).toContain("Fahrt: nicht berechenbar: Adresse der Baustelle fehlt");
    for (const n of lay.knoten) expect(html).toContain(`aria-label="${knotenAnsage(lay, n).replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`);
  });
  it("donnée absente → « nicht gelesen » : adresse, Fahrzeuge, Unterkünfte ; droit manquant → « nicht freigegeben »", () => {
    const s = stand();
    delete s.unterkuenfte;
    const d = graphDaten(karte(s));
    expect(d.knoten.find((n) => n.id === "ort:Ost").adresse).toBe("nicht gelesen");
    expect(d.hinweise).toEqual(["Fahrzeuge: nicht gelesen", "Unterkünfte: nicht gelesen"]);
    expect(d.knoten.some((n) => n.art === "unterkunft" || n.art === "fahrzeug")).toBe(false);
    const html = r(h(GraphAnsicht, { k: karte(s) }));
    expect(html).toContain("Fahrzeuge: nicht gelesen");
    const d2 = graphDaten(karte(stand(), ohne("fuhrpark", "unterkunft")));
    expect(d2.hinweise).toEqual(["Fahrzeug: nicht freigegeben", "Unterkunft: nicht freigegeben"]);
    expect(JSON.stringify(d2)).not.toContain("Haus Ost");
    expect(graphDaten(karte(stand(), ohne("plan")))).toEqual({ knoten: [], kanten: [], hinweise: [] });
  });
  it("téléphone : au-delà de 10 nœuds la liste par défaut ; au bureau toujours le graphe", () => {
    expect(SCHMAL_MAX_KNOTEN).toBe(10);
    expect(standardAnsicht({ knoten: 10, schmal: true })).toBe("graph");
    expect(standardAnsicht({ knoten: 11, schmal: true })).toBe("liste");
    expect(standardAnsicht({ knoten: 40, schmal: false })).toBe("graph");
    expect(graphDaten(karte()).knoten.length).toBeGreaterThan(SCHMAL_MAX_KNOTEN);   // la semaine d'essai : liste au téléphone
  });
});

describe("④ jamais une ville de Mitarbeiter ; source sans bibliothèque ni réseau", () => {
  it("la ville des fiches personnes ne sort nulle part (modèle, SVG, écran clé AN)", () => {
    schalterLeserSetzen(() => ({ ...REEL, [V2_ZWILLING_GRAPHE]: "an" }));
    const k = karte();
    const tout = [JSON.stringify(graphLayout(graphDaten(k))), r(h(GraphAnsicht, { k })), r(h(KarteEcht, { stand: stand(), heute: "2026-12-15", leser: L }))].join("\n");
    expect(tout).not.toContain(GEHEIM);
    expect(tout).not.toContain("99999");
    expect(tout).not.toContain("Ringweg");
    expect(tout).not.toMatch(/€|lohn|gehalt/i);
  });
  it("source : imports locaux seulement, pas de réseau, pas de <select>, pas de px sauf 1px", () => {
    for (const f of ["graph.js", "GraphKarte.jsx"]) {
      const src = lies(`src/modules/v2/ansicht/zwilling/${f}`).split("\n").filter((x) => !/^\s*\/\//.test(x)).map((x) => x.replace(/\s\/\/ .*$/, "")).join("\n");
      const imports = [...src.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
      expect(imports.every((x) => x === "react" || x.startsWith("."))).toBe(true);
      expect(src).not.toMatch(/fetch\(|supabase|https?:\/\/|<select|mitarbeiter|wohnort|lohn/i);
      expect(src.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px/);
    }
  });
});
