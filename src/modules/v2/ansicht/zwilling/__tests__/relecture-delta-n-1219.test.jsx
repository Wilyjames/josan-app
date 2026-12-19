// ============================================================
//  C2-RELECTURE-DELTA-N (lot interne I64, compte 2, 19.12.2026) — relecture INDÉPENDANTE du delta c2 de la pose n
//  (rapport docs/plan-1217/audit/RELECTURE-DELTA-N.md). Bancs ROUGES DANS LE BON SENS : `it.fails` = le bug est là ;
//  le jour où il est corrigé, le banc passe au rouge et on le retourne en `it`. AUCUN code corrigé ici.
//   · D-2 (majeur) graph.js : un nœud Unterkunft est identifié par son NOM seul (`uk:${name}`) → deux Unterkünfte
//     distinctes de même nom (ou toutes celles sans nom : reel.js les appelle « Unterkunft ») deviennent UN nœud, relié
//     aux deux Baustellen, avec la Fahrt de la première : dépendance inventée, distance d'une autre maison.
//   · D-3 (mineur) Kontinuitaet.jsx BueroUnterschied : clé React = titre du fait ; le titre est le texte du catalogue
//     (souvent identique pour deux faits) → deux enfants avec la même clé.
//  Données INVENTÉES. À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { graphDaten } from "../graph.js";
import { bueroUnterschied } from "../kontinuitaet.js";
import { BueroUnterschied } from "../Kontinuitaet.jsx";

const ort = (name, startpunkte) => ({
  id: name, ort: name, adresse: `${name}straße 1, 04109 Leipzig`, adresseStatus: "vollstaendig", zustand: "bereit",
  schichten: [{ id: `e-${name}`, zeit: "Mo 22:00–06:00", tag: "2026-12-14", zustand: "bereit", funktionen: ["SIPO"], personen: [] }],
  personen: [], fahrzeuge: null, fahrzeugeText: "Fahrzeug: nicht freigegeben", startpunkte, startText: null, folge: "keine offene Schicht diese Woche",
});
const karte = (orte) => ({ gelesen: true, von: "2026-12-14", bis: "2026-12-20", orte, ohneAdresse: [], tage: ["2026-12-14"], funktionen: ["SIPO"], gps: false });

describe("D-2 · concept 10.3 · Karte und Abhängigkeiten : une Unterkunft = un nœud, jamais fusionnée par son nom", () => {
  // reel.js karteEcht : `name: txt(u.name) || "Unterkunft"` — deux maisons sans nom arrivent toutes deux en « Unterkunft ».
  const K = karte([
    ort("Nord", [{ name: "Unterkunft", adresse: "Am Bahnhof 2", fahrt: "12 km laut Unterkunft" }]),
    ort("Süd", [{ name: "Unterkunft", adresse: "Hauptstraße 9", fahrt: "nicht berechenbar: keine Entfernung bei der Unterkunft erfasst" }]),
  ]);
  it("constat (vert aujourd'hui) : UN seul nœud Unterkunft pour deux maisons, relié à Nord ET Süd, Fahrt de Nord", () => {
    const uk = graphDaten(K).knoten.filter((n) => n.art === "unterkunft");
    expect(uk.length).toBe(1);
    expect(uk[0].orte).toEqual(["Nord", "Süd"]);
    expect(uk[0].fahrt).toBe("12 km laut Unterkunft");
  });
  it.fails("deux Unterkünfte → deux nœuds ; Süd n'est pas relié à la maison de Nord ni à ses 12 km", () => {
    const d = graphDaten(K);
    const uk = d.knoten.filter((n) => n.art === "unterkunft");
    expect(uk.length).toBe(2);
    const vonSued = d.kanten.filter((e) => e.nach === "ort:Süd" && e.art === "start").map((e) => d.knoten.find((n) => n.id === e.von));
    expect(vonSued.map((n) => n.fahrt)).toEqual(["nicht berechenbar: keine Entfernung bei der Unterkunft erfasst"]);
  });
  it.fails("deux maisons RÉELLES de même nom (« Monteurzimmer ») sur deux chantiers → deux nœuds", () => {
    const d = graphDaten(karte([
      ort("Ost", [{ name: "Monteurzimmer", adresse: "A-Weg 1", fahrt: "5 km laut Unterkunft" }]),
      ort("West", [{ name: "Monteurzimmer", adresse: "B-Weg 2", fahrt: "40 km laut Unterkunft" }]),
    ]));
    expect(d.knoten.filter((n) => n.art === "unterkunft").length).toBe(2);
  });
});

/** Les clés des enfants (profondeur quelconque) d'un élément React, sans le rendre. */
function schluessel(el, out = []) {
  if (Array.isArray(el)) { for (const x of el) schluessel(x, out); return out; }
  if (!el || typeof el !== "object" || !el.props) return out;
  const kinder = el.props.children;
  if (Array.isArray(kinder)) { const k = kinder.flat(Infinity).filter((x) => x && typeof x === "object" && x.key != null).map((x) => x.key); if (k.length) out.push(k); }
  schluessel(kinder, out);
  return out;
}

describe("D-3 · concept 10.7 · « Seit der letzten Lesung » : une ligne par fait, clés uniques", () => {
  // Deux faits DIFFÉRENTS (ids différents) avec le même titre du catalogue (ex. deux Baustellen : « Problem im Baustellen-Chat »).
  const T = "Problem im Baustellen-Chat — Lage vor Ort klären";
  const alt = { profile: [], offen: [{ id: "f1", titel: T, frist: "2026-12-18" }, { id: "f2", titel: T, frist: "2026-12-18" }] };
  const neu = { profile: [], offen: [{ id: "f1", titel: T, frist: "2026-12-21" }, { id: "f2", titel: T, frist: "2026-12-22" }] };
  it("constat : le modèle rend bien deux changements de frist", () => {
    expect(bueroUnterschied(alt, neu).frist.length).toBe(2);
  });
  it.fails("les deux lignes de frist ont des clés React distinctes", () => {
    const el = BueroUnterschied({ u: bueroUnterschied(alt, neu) });
    for (const k of schluessel(el)) expect(new Set(k).size, `clés : ${k.join(" | ")}`).toBe(k.length);
  });
});
