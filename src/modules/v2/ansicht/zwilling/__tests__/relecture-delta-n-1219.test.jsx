// ============================================================
//  C2-RELECTURE-DELTA-N (I64) puis C2-CORRIGE-DELTA-N (I70), compte 2, 19.12.2026 — rapport
//  docs/plan-1217/audit/RELECTURE-DELTA-N.md. I64 : bancs `it.fails` (bug prouvé) ; I70 : corrigé, retournés en `it`.
//   · D-2 (majeur) graph.js : un nœud Unterkunft était identifié par son NOM seul (`uk:${name}`) → deux maisons de même
//     nom (ou toutes celles sans nom : reel.js les appelle « Unterkunft ») ne faisaient qu'UN nœud, relié aux deux
//     Baustellen, avec la Fahrt de la première. Corrigé : identité = id de l'Unterkunft (reel.js `startpunkte[].id`).
//     « Même sortie » : sans homonyme, graphDaten rend EXACTEMENT ce que rendait graph.js de 2e03e0c140
//     (référence figée _graph-alt-2e03e0c140.js).
//   · D-3 (mineur) Kontinuitaet.jsx BueroUnterschied : clé React = titre du fait (texte du catalogue, souvent répété).
//     Corrigé : clé = id du fait. « Même DOM » : le balisage rendu est celui du composant d'avant (copie ci-dessous).
//  Données INVENTÉES. À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tt } from "../../../../../i18n.js";
import { graphDaten, graphLayout } from "../graph.js";
import { graphDaten as graphDatenAlt, graphLayout as graphLayoutAlt } from "./_graph-alt-2e03e0c140.js";
import { bueroUnterschied } from "../kontinuitaet.js";
import { BueroUnterschied } from "../Kontinuitaet.jsx";
import { tagText } from "../modell.js";

const ort = (name, startpunkte, extra = {}) => ({
  id: name, ort: name, adresse: `${name}straße 1, 04109 Leipzig`, adresseStatus: "vollstaendig", zustand: "bereit",
  schichten: [{ id: `e-${name}`, zeit: "Mo 22:00–06:00", tag: "2026-12-14", zustand: "bereit", funktionen: ["SIPO"], personen: [] }],
  personen: [], fahrzeuge: null, fahrzeugeText: "Fahrzeug: nicht freigegeben", startpunkte, startText: null, folge: "keine offene Schicht diese Woche",
  ...extra,
});
const karte = (orte) => ({ gelesen: true, von: "2026-12-14", bis: "2026-12-20", orte, ohneAdresse: [], tage: ["2026-12-14"], funktionen: ["SIPO"], gps: false });

describe("D-2 · concept 10.3 · Karte und Abhängigkeiten : une Unterkunft = un nœud, jamais fusionnée par son nom", () => {
  // reel.js karteEcht : `name: txt(u.name) || "Unterkunft"` — deux maisons sans nom arrivent toutes deux en « Unterkunft ».
  const K = karte([
    ort("Nord", [{ name: "Unterkunft", id: "U7", adresse: "Am Bahnhof 2", fahrt: "12 km laut Unterkunft" }]),
    ort("Süd", [{ name: "Unterkunft", id: "U9", adresse: "Hauptstraße 9", fahrt: "nicht berechenbar: keine Entfernung bei der Unterkunft erfasst" }]),
  ]);
  it("deux Unterkünfte → deux nœuds ; Süd n'est pas relié à la maison de Nord ni à ses 12 km", () => {
    const d = graphDaten(K);
    const uk = d.knoten.filter((n) => n.art === "unterkunft");
    expect(uk.length).toBe(2);
    expect(uk.map((n) => n.orte)).toEqual([["Nord"], ["Süd"]]);
    const vonSued = d.kanten.filter((e) => e.nach === "ort:Süd" && e.art === "start").map((e) => d.knoten.find((n) => n.id === e.von));
    expect(vonSued.map((n) => n.fahrt)).toEqual(["nicht berechenbar: keine Entfernung bei der Unterkunft erfasst"]);
    expect(uk.every((n) => n.name === "Unterkunft")).toBe(true);   // le libellé reste le nom
  });
  it("deux maisons RÉELLES de même nom (« Monteurzimmer ») sur deux chantiers → deux nœuds", () => {
    const d = graphDaten(karte([
      ort("Ost", [{ name: "Monteurzimmer", id: "M1", adresse: "A-Weg 1", fahrt: "5 km laut Unterkunft" }]),
      ort("West", [{ name: "Monteurzimmer", id: "M2", adresse: "B-Weg 2", fahrt: "40 km laut Unterkunft" }]),
    ]));
    expect(d.knoten.filter((n) => n.art === "unterkunft").map((n) => n.id)).toEqual(["uk:Monteurzimmer#M1", "uk:Monteurzimmer#M2"]);
  });
  it("sans id (entrée d'avant) : deux maisons homonymes d'un MÊME lieu restent deux nœuds", () => {
    const d = graphDaten(karte([ort("Nord", [{ name: "Unterkunft", adresse: "A", fahrt: "1 km laut Unterkunft" }, { name: "Unterkunft", adresse: "B", fahrt: "2 km laut Unterkunft" }])]));
    expect(d.knoten.filter((n) => n.art === "unterkunft").map((n) => n.fahrt)).toEqual(["1 km laut Unterkunft", "2 km laut Unterkunft"]);
  });
  it("la même maison (même id) vue par deux lieux reste UN nœud", () => {
    const d = graphDaten(karte([ort("Nord", [{ name: "Haus", id: "H1", fahrt: "3 km laut Unterkunft" }]), ort("Süd", [{ name: "Haus", id: "H1", fahrt: "3 km laut Unterkunft" }])]));
    const uk = d.knoten.filter((n) => n.art === "unterkunft");
    expect(uk.map((n) => [n.id, n.orte])).toEqual([["uk:Haus", ["Nord", "Süd"]]]);
  });
  it("MÊME SORTIE sans homonyme : graphDaten et graphLayout = graph.js de 2e03e0c140 (référence figée)", () => {
    const faelle = [
      karte([
        ort("Nord", [{ name: "Haus Nord", id: "H1", adresse: "X", fahrt: "12,5 km laut Unterkunft" }], { personen: ["MA-01", "MA-02"], fahrzeuge: ["L-AB 1"], fahrzeugeText: null, zustand: "zu_bestaetigen" }),
        ort("Süd", [], { personen: ["MA-01"], fahrzeuge: [], fahrzeugeText: null }),
        ort("Ost", null, { startText: "Unterkünfte nicht gelesen", personen: ["MA-03"] }),
        ort("West", [{ name: "Unterkunft", id: "H4", fahrt: "nicht berechenbar: Adresse der Baustelle fehlt" }, { name: "Haus West", id: "H5", fahrt: "7 km laut Unterkunft" }]),
      ]),
      karte([ort("Allein", [{ name: "Pension", adresse: "Y", fahrt: "1 km laut Unterkunft" }])]),   // sans id : comme hier
      karte([]),
      { gelesen: false },
      { gelesen: true, verweigert: true, orte: [] },
    ];
    for (const k of faelle) {
      expect(graphDaten(k)).toEqual(graphDatenAlt(k));
      if (k.gelesen && !k.verweigert) expect(graphLayout(graphDaten(k))).toEqual(graphLayoutAlt(graphDatenAlt(k)));
    }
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

/** Le composant D'AVANT (Kontinuitaet.jsx @2e03e0c140), recopié pour le banc « même DOM » : seule la clé diffère. */
const fristTextAlt = (iso) => (iso ? tagText(String(iso).slice(0, 10)) : "ohne Frist");
function BueroUnterschiedAlt({ u }) {
  if (!u) return null;
  return (
    <div className="v2z-feld" data-anker="v2.buero.unterschied">
      <h3>{tt("Seit der letzten Lesung")}</h3>
      {u.leer ? <p className="v2e-leise" data-unterschied="gleich">{tt("Nichts hat sich geändert.")}</p> : <>
        {u.neu.length ? <p data-unterschied="neu"><b>{tt("Neu")} · {u.neu.length}</b> · {u.neu.join(", ")}</p> : null}
        {u.erledigt.length ? <p data-unterschied="erledigt"><b>{tt("Nicht mehr offen")} · {u.erledigt.length}</b> · {u.erledigt.join(", ")}</p> : null}
        {u.frist.map((f) => <p key={f.titel} className="v2e-leise" data-unterschied="frist">{f.titel}: {tt(fristTextAlt(f.vorher))} → {tt(fristTextAlt(f.jetzt))}</p>)}
      </>}
      <p className="v2e-leise">{tt("Unverändert offen")}: {u.gleich}</p>
      {u.gueltig ? <p className="v2e-leise" data-gueltig="">{tt("Für die gewählte Abwesenheit")}: {u.gueltig.bleibt} {tt("gelten weiter")} · {u.gueltig.geaendert} {tt("anders eingeordnet")}</p> : null}
    </div>
  );
}

describe("D-3 · concept 10.7 · « Seit der letzten Lesung » : une ligne par fait, clés uniques", () => {
  // Deux faits DIFFÉRENTS (ids différents) avec le même titre du catalogue (ex. deux Baustellen : « Problem im Baustellen-Chat »).
  const T = "Problem im Baustellen-Chat — Lage vor Ort klären";
  const alt = { profile: [], offen: [{ id: "f1", titel: T, frist: "2026-12-18" }, { id: "f2", titel: T, frist: "2026-12-18" }] };
  const neu = { profile: [], offen: [{ id: "f1", titel: T, frist: "2026-12-21" }, { id: "f2", titel: T, frist: "2026-12-22" }] };
  it("le modèle rend deux changements de frist, chacun avec l'id de son fait", () => {
    expect(bueroUnterschied(alt, neu).frist.map((f) => f.id)).toEqual(["f1", "f2"]);
  });
  it("les deux lignes de frist ont des clés React distinctes", () => {
    const el = BueroUnterschied({ u: bueroUnterschied(alt, neu) });
    for (const k of schluessel(el)) expect(new Set(k).size, `clés : ${k.join(" | ")}`).toBe(k.length);
  });
  it("MÊME DOM : le balisage rendu est celui du composant d'avant (homonymes, titres distincts, rien de changé, nouveau/fermé)", () => {
    const faelle = [
      [alt, neu],
      [{ offen: [{ id: "a", titel: "Ersatz einplanen", frist: "2026-12-21" }, { id: "b", titel: "Nachweis prüfen", frist: null }] },
        { offen: [{ id: "a", titel: "Ersatz einplanen", frist: "2026-12-20" }, { id: "c", titel: "Fahrzeug melden", frist: "2026-12-22" }] }],
      [alt, alt],
      [{ offen: [] }, { offen: [{ id: "x", titel: T, frist: "2026-03-29" }] }],
      [{ offen: [{ id: "x", titel: T, frist: "2026-10-25" }] }, { offen: [] }],
    ];
    for (const [a, n] of faelle) {
      const u = bueroUnterschied(a, n);
      expect(renderToStaticMarkup(h(BueroUnterschied, { u }))).toBe(renderToStaticMarkup(h(BueroUnterschiedAlt, { u })));
    }
    expect(renderToStaticMarkup(h(BueroUnterschied, { u: null }))).toBe("");
  });
});
