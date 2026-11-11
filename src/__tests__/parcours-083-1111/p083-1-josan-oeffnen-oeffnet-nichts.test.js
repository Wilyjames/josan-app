// (ex-ROUGE, P083-F1 corrigé par a/l-p083-1111 le 11.11 : `view` ajouté à côté de `ziel`) l'ordre Josan « Öffnen und zeigen » se dit « Ausgeführt … durchgeführt » et n'ouvre AUCUN écran — à verdir par la correction dans src/lib/assistent/auftragKatalog.js (l.163, l.174, l.206 : `ziel:` → `view:`)
//
// Parcours 083 (Material / Lager · Kraftstoff), 11.11.2026, joué en local (build + monde de banc + Playwright, 1366×768) :
// Ctrl K « Kraftstoff » → « Josan fragen : Kraftstoff » → /assistent ; « Welche Tankanfragen sind offen? »
// → carte « Öffnen und zeigen · Den Schirm öffnen, der das zeigt » → « Ja, ausführen »
// → « Ausgeführt. Was geschehen ist: Den Schirm öffnen, der das zeigt — durchgeführt », l'URL reste /assistent.
//
// La cause : les étapes GEH_ZU du catalogue passent `{ ziel: "<vue>" }`, alors que la porte de l'hôte
// (`gehZu: (z) => oeffneZiel(z)`, src/legacy/App.jsx:5977 et 6172) n'ouvre QUE `z.view`
// (App.jsx:4735 `if(z.view&&!go(z.view))return;` — sans `view`, rien ne s'ouvre et la fonction rend `undefined`,
// que auftragLauf.js:171 compte « durch »). Les autres producteurs de gestes de l'assistant parlent déjà
// cette langue : anomalien.js `ziel: { view: "monat" }`, fachfragen.js:380 `ziel: { view: g.ziel }`.
//
// La porte ci-dessous reproduit ce contrat de l'hôte, ligne pour ligne utile : elle n'ouvre que `z.view`.
import { describe, it, expect } from "vitest";
import { zuAuftrag } from "../../lib/assistent/auftragKatalog.js";
import { auftragAusfuehren, SCHRITT_STAND } from "../../lib/assistent/auftragLauf.js";

const AKTEUR = { name: "Banc Lager", rolle: "material" };
const JETZT = "2026-11-11T00:39:00.000Z";
const speicher = () => { let w = "[]"; return { getItem: () => w, setItem: (_k, v) => { w = v; } }; };

/** La porte de l'hôte, au contrat de oeffneZiel (App.jsx:4731-4735) : seule une cible portant `view` ouvre un écran. */
function hostTuer() {
  const geoeffnet = [];
  return {
    geoeffnet,
    tueren: { gehZu: (z) => { if (!z) return; if (z.view) geoeffnet.push(z.view); } },
  };
}

async function laufen(lesart) {
  const { auftrag, fehlt } = zuAuftrag(lesart);
  expect(fehlt).toEqual([]);
  const h = hostTuer();
  const lauf = await auftragAusfuehren(auftrag, { akteur: AKTEUR, tueren: h.tueren, speicher: speicher(), jetzt: JETZT, frage: "banc" });
  return { auftrag, lauf, geoeffnet: h.geoeffnet };
}

describe("P083-1 · « Öffnen und zeigen » ouvre l'écran qu'il annonce", () => {
  it("témoin : l'ordre est bien préparé et son compte rendu dit « durchgeführt »", async () => {
    const { auftrag, lauf } = await laufen({ verb: "zeig", objekt: "material" });
    expect(auftrag.id).toBe("oeffnen");
    expect(lauf.ok).toBe(true);
    expect(lauf.bericht[0].stand).toBe(SCHRITT_STAND.DURCH);
  });

  it("« zeig Material » ouvre la vue material (sinon le compte rendu ment)", async () => {
    const { geoeffnet } = await laufen({ verb: "zeig", objekt: "material" });
    expect(geoeffnet).toEqual(["material"]);
  });

  it("objet inconnu (« Welche Tankanfragen sind offen? ») : l'écran d'arrivée annoncé, le plan, s'ouvre", async () => {
    const { geoeffnet } = await laufen({ verb: "zeig", objekt: null });
    expect(geoeffnet).toEqual(["plan"]);
  });

  it("« prüfe den Monat » ouvre lohnmonat", async () => {
    const { auftrag, geoeffnet } = await laufen({ verb: "pruefe", objekt: "monat" });
    expect(auftrag.id).toBe("monat-pruefen");
    expect(geoeffnet).toEqual(["lohnmonat"]);
  });
});
