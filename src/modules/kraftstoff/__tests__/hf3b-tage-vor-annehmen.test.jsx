// ============================================================
//  T44 · HF3.b — LE CHOIX DES JOURS SE VOIT AVANT « ANNEHMEN ».
//
//  Demande du propriétaire (16:20Z), ordre M3 20261116T163507Z-M3-M3_ma-b-0z5z.
//  Le Kraftstoff-Manager peut n'accorder qu'une partie DEPUIS LE 09.11
//  (cs4n, `FreigabeFahrten`) — mais le choix n'apparaît qu'APRÈS le clic
//  « Annehmen ». Qui ne clique pas ne sait pas qu'il le peut. C'est
//  l'interface seule : aucune règle de montant, aucune porte ne change.
//
//   ① AUS par défaut : la garde est fermée, la carte est celle d'aujourd'hui.
//   ② le montage est sur la CARTE, dans le bloc d'avant le clic, et il est
//     GARDÉ — si quelqu'un le déplace ou lui retire sa garde, ce banc rougit ;
//   ③ il est posé AVANT le bouton « Annehmen » : c'est tout le point ;
//   ④ MÊME état que le formulaire (`wahl={fahrtWahl}`, même onChange) : ce qui
//     est coché sur la carte est ce que « Annehmen » reprend — jamais deux
//     choix qui divergent ;
//   ⑤ ce que le chooser montre vraiment : un jour par ligne, le compte des
//     trajets, et le nombre demandé — rendu, pas décrit ;
//   ⑥ une Anfrage d'un seul jour sans trajets ne rend rien : la carte ne
//     grossit pas pour rien.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FreigabeFahrten from "../components/FreigabeFahrten.jsx";
import { tageVorAnnehmenAn, tageVorAnnehmenSetzen, TAGE_VOR_ANNEHMEN } from "../tageVorAnnehmenSchalter.js";

const KARTE = readFileSync(fileURLToPath(new URL("../components/LeitstandAnfragen.jsx", import.meta.url)), "utf8");
//  Le bloc d'avant le clic : du second `{modus === null && <>` jusqu'à la fin
//  de ses deux boutons. C'est LUI que le banc regarde, pas tout le fichier.
const VOR_KLICK = (() => {
  const i = KARTE.lastIndexOf("{modus === null && <>");
  const j = KARTE.indexOf("kraftstoff.anfrage.ablehnen", i);
  if (i < 0 || j < 0) throw new Error("bloc d'avant le clic introuvable");
  return KARTE.slice(i, j);
})();

const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const ANFRAGE = { id: "a1", betragJeFahrt: 4.5, betragVorschlag: 13.5,
  fahrten: [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 1 },
    { schichtId: sid(1), datumIso: "2026-11-10", wege: 2 }] };
const TOUT = { [sid(0)]: 1, [sid(1)]: 2 };

describe("T44 · HF3.b · le choix des jours, visible avant « Annehmen »", () => {
  it("① AUS par défaut : sans clé posée, la garde est fermée", () => {
    tageVorAnnehmenSetzen(null);
    expect(TAGE_VOR_ANNEHMEN).toBe("kraftstoff:tage_vor_annehmen");
    expect(tageVorAnnehmenAn()).toBe(false);
    tageVorAnnehmenSetzen(true);
    expect(tageVorAnnehmenAn()).toBe(true);
    tageVorAnnehmenSetzen(null);
  });

  it("② le montage est sur la carte, et il est gardé par la clé", () => {
    expect(VOR_KLICK, "le chooser n'est pas monté avant le clic")
      .toContain("tageVorAnnehmenAn() && <div data-anker=\"kraftstoff.anfrage.tage-vor-annehmen\">");
    expect(VOR_KLICK).toContain("<FreigabeFahrten anfrage={a}");
    expect(KARTE).toContain("import { tageVorAnnehmenAn } from \"../tageVorAnnehmenSchalter.js\"");
  });

  it("③ il est posé AVANT le bouton « Annehmen »", () => {
    const monte = VOR_KLICK.indexOf("kraftstoff.anfrage.tage-vor-annehmen");
    const knopf = VOR_KLICK.indexOf("kraftstoff.anfrage.annehmen");
    expect(monte, "le montage existe").toBeGreaterThan(-1);
    expect(knopf, "le bouton existe").toBeGreaterThan(-1);
    expect(monte, "le choix se voit avant le clic, pas après").toBeLessThan(knopf);
  });

  it("④ MÊME état que le formulaire : une seule source, jamais deux choix", () => {
    const ligne = "<FreigabeFahrten anfrage={a} wahl={fahrtWahl} onChange={(w, nb) => { setFahrtWahl(w); if (nb != null) setBetrag(String(nb)); }} />";
    expect(VOR_KLICK, "la carte lit et écrit le même état").toContain(ligne);
    //  Et le formulaire garde EXACTEMENT la même ligne : les deux ne peuvent
    //  pas diverger, parce qu'ils ne sont qu'un.
    expect(KARTE.split(ligne).length - 1, "la même ligne, aux deux endroits").toBe(2);
  });

  it("⑤ ce que le chooser montre : un jour par ligne, le compte, le demandé", () => {
    const html = renderToStaticMarkup(h(FreigabeFahrten, { anfrage: ANFRAGE, wahl: TOUT, onChange: () => {} }));
    expect(html).toContain("kf-lt-freigabe-fahrten");
    expect(html).toContain("Freigeben für (Tage und Fahrten):");
    expect((html.match(/type="checkbox"/g) || []).length, "un jour, une case").toBe(2);
    expect(html).toContain("3 / 3");          // 1 + 2 trajets accordés sur 3 demandés
    expect(html).toContain("beantragt");
    //  Un jour décoché : le compte suit, et rien d'autre ne bouge.
    const moins = renderToStaticMarkup(h(FreigabeFahrten, { anfrage: ANFRAGE, wahl: { [sid(1)]: 2 }, onChange: () => {} }));
    expect(moins).toContain("2 / 3");
  });

  it("⑥ rien à choisir, rien à montrer : la carte ne grossit pas pour rien", () => {
    const html = renderToStaticMarkup(h(FreigabeFahrten, { anfrage: { id: "a2" }, wahl: {}, onChange: () => {} }));
    expect(html).toBe("");
  });
});
