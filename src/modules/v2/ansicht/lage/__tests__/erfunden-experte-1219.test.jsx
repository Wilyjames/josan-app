// ============================================================
//  ERFUNDEN-1219 (DOSSIER, 19.12.2026, règle du Chef « rien d'inventé ») — Lage complète, mode Experte.
//  Constat (banc c2-sans-kopie-1219, scène F « lecture cassée ») : la lecture réelle tombe, V2LageVoll construit une source
//  SANS champ `kopie` ; experte() (lage/modell.js) a `kopie = true` par défaut → « Version: Kopie · Referenz 17.2 (erfunden) »
//  dans <details> Experte, alors qu'aucune copie n'est montrée.
//  Correctif : V2LageVoll.jsx l.45 (ligne complétée) — concept:v2_echte_daten_1217 AN et `kopie` absent → false.
//   ① echte_daten AN, source sans `kopie` : 0 « erfunden », 0 « Kopie · Referenz » ; « Rechnung nicht gelesen ».
//   ② echte_daten AN, vraie copie (kopie: true) : le bandeau et la version de copie restent (rien n'est caché).
//   ③ echte_daten AUS (absente, « aus », « AN », « true », vide) : rendu = V2LageVoll.jsx de 65399fc859, à l'octet, sur les
//      trois sources (sans `kopie`, kopie true, kopie false) et les trois modes.
//  Prod (1ec2cda549 + PROD-CLES-0602 + R0 + R1) : concept:v2_ecran_lage_1217 et _lage_voll_1218 sont « aus » → la Lage
//  n'est pas montée (relevé DOSSIER 19.12 : 0 caractère pour chefin, einsatzleiter, master, verwaltung). Données inventées.
// ============================================================
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";
import { basisOrdner } from "../../../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const HOST = "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
const BASIS = "65399fc859";
const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

const OHNE_KOPIE = () => ({ verdikte: [], jetzt: null, bis: null, stand: "nicht gelesen", kopf: null, quellen: {} });   // la forme de la scène F
const MIT_KOPIE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "Mo 14.12.2026, 18:00", kopf: null, quellen: {} });
const ECHTE = () => ({ verdikte: [], kopie: false, jetzt: KOPIE_JETZT, bis: null, stand: "Fr 18.12.2026", kopf: null, quellen: { Wochenplan: "gelesen" } });

describe("ERFUNDEN-1219 · Lage complète, Experte", () => {
  it("① echte_daten AN, source sans `kopie` : rien d'inventé", () => {
    karte({ [ECHT]: "an" });
    const html = r(h(LageVollAnsicht, { quelle: OHNE_KOPIE(), kette: null }));
    expect(html).not.toMatch(/erfunden/);
    expect(html).not.toContain("Kopie · Referenz");
    // fusion prod → essai (SELBST 19.12) : R-8 de la prod (320835c3a2, echte AN) — la version dit l'heure de l'affichage, jamais un id :
    // « angezeigt TT.MM.JJJJ, hh:mm » (ou « angezeigt: nicht gelesen ») au lieu de « Rechnung nicht gelesen »
    expect(html).toMatch(/angezeigt(?: \d\d\.\d\d\.\d{4}, \d\d:\d\d|: nicht gelesen)/);
    expect(html).not.toMatch(/Rechnung [0-9a-f-]{6,}/);
  });
  it("② echte_daten AN, vraie copie : la version de copie reste dite", () => {
    karte({ [ECHT]: "an" });
    expect(r(h(LageVollAnsicht, { quelle: MIT_KOPIE(), kette: null }))).toContain("Kopie · Referenz 17.2 (erfunden)");
  });
  it("③ echte_daten AUS : le rendu de 65399fc859, à l'octet", async () => {
    const B = basisOrdner(WURZEL);
    const tmp = B.datei("src/modules/v2/ansicht/lage/.basis-erfunden-1219.tmp.jsx", execFileSync("git", ["show", `${BASIS}:${HOST}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8"));
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      for (const w of [undefined, "aus", "AN", "true", ""]) {
        karte({ ...(w === undefined ? {} : { [ECHT]: w }), "fix:lage_voll_c1_1219": "an", "fix:lage_voll_datum_1219": "an" });   // SELBST 19.12 : 65399fc859 portait sans clé ce que V2LageVoll (1)+(6) met sous ces deux clés (AUS = l'écran de prod, banc lage-voll-c1-1219) → AN ici pour comparer au même écran
        for (const [name, q] of [["sans kopie", OHNE_KOPIE], ["kopie", MIT_KOPIE], ["echt", ECHTE]]) for (const startModus of ["prognose", "festgestellt", "simulation"]) {
          const p = { quelle: q(), kette: null, startModus };
          expect(r(h(LageVollAnsicht, p)), `${String(w)} · ${name} · ${startModus}`).toBe(r(h(alt.LageVollAnsicht, p)));
        }
      }
      karte({});
      expect(r(h(LageVollAnsicht, { quelle: OHNE_KOPIE(), kette: null }))).toContain("Kopie · Referenz 17.2 (erfunden)");   // AUS : comme hier
    } finally { B.weg(); }
  });
});
