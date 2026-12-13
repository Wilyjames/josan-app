// ============================================================
//  Z1 · Q2 ligne 89 (13.12.2026) — maquette 5.M « une demande d'Urlaub : heures, profils, TROIS options »
//  (clé zwilling:q2_konzept_1213). La 3e option est le geste réel déjà sous la demande : « → in Prüfung ».
//   ① le calcul : AUS = les deux options d'hier, à l'objet près ; AN = les mêmes + « In Prüfung lassen », rangée par effet
//      (aucune heure ouverte), sa ligne de profil (Einsatzleitung) seulement si une Schicht est touchée ;
//   ② l'aperçu rendu (raccord 7) : AUS à l'octet ; AN : la 3e option dans la carte, aucun mot technique.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import { Q2_SCHALTER } from "../q2/schalter.js";
import { urlaubImpakt, urlaubPruefenOption } from "../raccord7/stimme.js";
import ImpaktVorschau from "../etape5/ImpaktVorschau.jsx";

const an = (...k) => { KARTE.an = new Set(k); };
beforeEach(() => { KARTE.an = new Set(); });
const ANTRAG = { id: "u1", typ: "urlaub", name: "Testperson A", von: "2026-12-15", bis: "2026-12-16" };
const E = [{ baustelle: "Baustelle Nord", datum: "2026-12-15", uhrzeit: "07:00-15:30" }, { baustelle: "Baustelle Nord", datum: "2026-12-16", uhrzeit: "07:00-15:30" }];

describe("① le calcul", () => {
  it("AUS : les deux options d'hier ; AN : + « In Prüfung lassen », rangée par effet", () => {
    const hier = urlaubImpakt({ antrag: ANTRAG, einsaetze: E });
    expect(hier.optionen.map((o) => o.key)).toEqual(["abgelehnt", "genehmigt"]);
    an("zwilling:q2_konzept_1213x");
    expect(urlaubImpakt({ antrag: ANTRAG, einsaetze: E })).toEqual(hier);
    an(Q2_SCHALTER);
    const x = urlaubImpakt({ antrag: ANTRAG, einsaetze: E });
    expect(x.optionen.map((o) => o.key)).toEqual(["abgelehnt", "pruefen", "genehmigt"]);
    const ohneRang = (i) => ({ ...i, optionen: i.optionen.filter((o) => o.key !== "pruefen").map(({ rang, ...o }) => o) });   // le rang suit la place (une option de plus)
    expect(ohneRang(x)).toEqual(ohneRang(hier));
    expect(x.optionen[1]).toMatchObject({ label: "In Prüfung lassen — erst den Ersatz klären", offeneStunden: 0, rot: 0 });
    expect(x.optionen[1].betroffen.map((b) => b.profil)).toEqual(["einsatzleiter"]);
    expect(x.optionen[1].punkte[1]).toMatchObject({ zahl: 2 });
  });
  it("sans Schicht touchée : aucun profil, « Keine geplante Schicht im Zeitraum »", () => {
    expect(urlaubPruefenOption(0)).toMatchObject({ betroffen: [], punkte: [{ art: "info" }, { art: "ok", text: "Keine geplante Schicht im Zeitraum" }] });
  });
});

describe("② l'aperçu rendu", () => {
  const P = { geste: "urlaub", antrag: ANTRAG, einsaetze: E, an: true, welt: {}, profil: "verwaltung", lektionen: [] };
  it("AUS à l'octet ; AN : la 3e option dans la carte", () => {
    const hier = r(h(ImpaktVorschau, P));
    expect(hier).not.toContain("In Prüfung lassen");
    an(Q2_SCHALTER);
    const x = r(h(ImpaktVorschau, P));
    expect(x).toContain("In Prüfung lassen — erst den Ersatz klären");
    expect(x).toContain("Noch keine Entscheidung: der Plan bleibt, der Antrag wartet");
    expect(x.replace(/<[^>]*>/g, " ")).not.toMatch(/pruefen|in_pruefung|undefined|NaN/);   // le texte visible (data-option porte la clé, comme les deux autres)
  });
});
