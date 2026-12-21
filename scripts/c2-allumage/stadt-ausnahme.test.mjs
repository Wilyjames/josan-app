// ============================================================
//  C3 (A1, 19.12.2026, ordre COORD3 12:54Z) — POURQUOI « stadt » n'est pas monté dans simulation-n.chromium ②, ET LA PREUVE
//  que ce n'est pas un défaut de l'app.
//
//  K-TRAIN (train-essai 4) : ② rouge, « écran monté, carte complète : ['stadt@390','stadt@1280'] ». La carte complète =
//  `basis` de simulation-ordre.json + toutes les clés simulées ; `basis` porte concept:v2_echte_daten_1217 ET
//  concept:v2_ecran_stadt_1217. Or V2StadtSchicht.jsx:80 (HOTFIX7) : `if (!v2StadtAn() || ohneMaquette() || kopieGesperrt())
//  return null` — l'écran « Krise A · B · C » n'existe que sur la COPIE ; données réelles AN → rien, PAR CONCEPTION. Et stadt
//  reste AUS en prod (décision du Chef). Le banc Chromium attendait donc un écran que l'app ne doit pas montrer.
//
//  CE QUE CE BANC TIENT (sans Chromium, sans bundle : rendu React sous le surveillant de paie) :
//   ① carte complète du banc Chromium → V2StadtSchicht rend "" (null), exactement ;
//   ② contre-épreuve : la MÊME carte sans concept:v2_echte_daten_1217 → l'ancre [data-anker="v2.stadt"] est montée
//      (l'ancre du banc est la bonne, et c'est bien echte_daten qui éteint l'écran) ;
//   ③ la carte sans concept:v2_ecran_stadt_1217 → "" aussi (stadt AUS = rien, comme en prod) ;
//   ④ l'exception du banc Chromium est une liste FERMÉE d'un seul écran, et seulement pour un rendu VIDE.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../src/data/backendFlag.js";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { V2StadtSchicht } from "../../src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { ORDRE_JSON, SZENEN } from "./simulation.mjs";

const O = JSON.parse(fs.readFileSync(ORDRE_JSON, "utf8"));
const ECHT = "concept:v2_echte_daten_1217";
const STADT = "concept:v2_ecran_stadt_1217";
const VOLL = [...O.basis, ...O.cles.filter((c) => c.statut === "simulée").map((c) => c.cle)];
const setze = (cles) => { const K = Object.fromEntries(cles.map((k) => [k, "an"])); _readFromFuerBank(K); schalterLeserSetzen(() => K); };
const zeige = () => renderToStaticMarkup(h(V2StadtSchicht, null));
afterAll(() => { _readFromFuerBank(null); schalterLeserSetzen(null); });

describe("stadt dans simulation-n.chromium : non monté par conception (HOTFIX7), pas un défaut", () => {
  it("la carte complète porte echte_daten ET stadt (c'est elle que le banc Chromium joue)", () => {
    expect(VOLL).toContain(ECHT);
    expect(VOLL).toContain(STADT);
    expect(SZENEN.stadt).toBe('[data-anker="v2.stadt"]');
  });
  it("① carte complète → rendu vide, exactement", () => {
    setze(VOLL);
    expect(zeige()).toBe("");
  });
  it("② contre-épreuve : même carte SANS echte_daten → l'ancre du banc est montée", () => {
    setze(VOLL.filter((k) => k !== ECHT));
    expect(zeige()).toMatch(/data-anker="v2\.stadt"/);
  });
  it("③ stadt AUS (comme en prod) → rendu vide", () => {
    setze(VOLL.filter((k) => k !== STADT));
    expect(zeige()).toBe("");
  });
  it("④ le banc Chromium : exception FERMÉE (stadt seul), et seulement pour un rendu vide", () => {
    const s = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "simulation-n.chromium.test.mjs"), "utf8");
    const m = s.match(/const NICHT_MONTIERBAR = Object\.freeze\(\{([^}]*)\}\)/);
    expect(m).toBeTruthy();
    expect([...m[1].matchAll(/(?:^|,)\s*(\w+):\s*"/g)].map((x) => x[1])).toEqual(["stadt"]);
    expect(s).toMatch(/NICHT_MONTIERBAR\[szene\] && vor\.html === ""/);
  });
});
