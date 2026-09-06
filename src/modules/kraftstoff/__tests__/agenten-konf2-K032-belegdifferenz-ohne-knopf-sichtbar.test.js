// ============================================================
//  06.09.2026 — K032 (registre KONF2), RENTRÉ ROUGE À LA CONFIRMATION.
//
//  LA LIGNE. « DÉCISION 7 — LE PIÈGE ÉVITÉ, ET IL EST LE CŒUR. Les cas sont
//  DÉRIVÉS, jamais écrits : rien n'entre dans `rueckzahlungen`, aucune porte
//  neuve vers la paie, AUCUN BOUTON dans la section. »
//
//  CE QUE LE MESUREUR A LU (K032.confirm.json, voie2, 06.09 ~02h45) :
//  « Section absente ce passage — aucune carte disponible », ecran_manquant.
//  Même cause pour K031. Le mécanisme source était pourtant juste, et la
//  plomberie complète : `useLeitstand` expose bien `bewegungen` ET
//  `lohnabzuege` (hooks.js:133 et 172), `belegdifferenzFaelle` les lit.
//
//  LA CAUSE, ET ELLE EST À L'ÉCRAN. La section ne se rendait QUE si un cas
//  qualifiait — `{differenzen.length > 0 && <section …>}`. Or la promesse la
//  plus lourde de K032 est NÉGATIVE : « aucun bouton ici ». Une absence ne se
//  lit pas dans une section absente. Les jours sans écart — c'est-à-dire la
//  quasi-totalité des jours — l'écran promis par la décision n°7 n'existait
//  tout simplement pas, et AUCUNE mesure ne pouvait donc rendre VERT sans
//  d'abord fabriquer de l'argent. Ses deux voisines du même écran
//  (ERKANNTE FÄLLE, OFFENE RÜCKZAHLUNGEN) se rendent toujours, avec leur
//  ligne de vide ; celle-ci disparaissait.
//
//  CE BANC MESURE LE HTML RENDU, PAS LE TEXTE DE LA SOURCE. Le banc ⑫ de
//  `agenten-phase2-kraftstoff-entscheidung-07-belegdifferenz.test.js` lit le
//  FICHIER JSX et y cherche « <button » — il était donc VERT pendant tout le
//  temps où la section n'existait pas à l'écran. C'est exactement l'angle
//  mort qui a laissé passer le défaut. Ici, on découpe le bloc dans le DOM
//  produit par `react-dom/server` — la même chose que ce que la sonde compte
//  dans le navigateur, à l'ancre stable `data-testid="kf-belegdifferenzen"`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import LeitstandRueckzahlungen from "../components/LeitstandRueckzahlungen.jsx";

const MA = { id: "P-KETTE-K032-MA", name: "P-KETTE-K032 Muster" };

/** Le modèle de lecture VIDE — l'état de la production les jours sans écart,
 *  celui que la voie2 avait sous les yeux. */
const LEER = { laedt: false, anfragen: [], bewegungen: [], konten: {}, chats: [],
  rueckzahlungen: [], lohnabzuege: [], belegverluste: [] };

const rendern = (lt) => renderToStaticMarkup(createElement(LeitstandRueckzahlungen,
  { lt: { ...LEER, ...lt }, weeks: [], toast: null, drole: "kraftstoff",
    durchfuehrungNicht: null }));

/** Le bloc de la section, découpé dans le HTML RENDU — l'ancre que la sonde
 *  vise, puis tout jusqu'à la section suivante. */
const blockAus = (html) => {
  const von = html.indexOf('data-testid="kf-belegdifferenzen"');
  expect(von, "la section est DANS LE DOM").toBeGreaterThan(-1);
  const bis = html.indexOf("OFFENE RÜCKZAHLUNGEN", von);
  expect(bis, "…et elle vient avant les Rückzahlungen ouvertes").toBeGreaterThan(von);
  return html.slice(von, bis);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("K032 · la section BELEGDIFFERENZEN est LÀ, et elle n'a aucun bouton", () => {
  it("① SANS AUCUN ÉCART, l'écran existe quand même — c'est ce qui manquait", () => {
    const bloc = blockAus(rendern({}));
    expect(bloc, "le titre de la section").toContain("BELEGDIFFERENZEN — AUF DEM KRAFTSTOFF-KONTO");
    expect(bloc, "le compteur dit zéro, il ne se tait pas").toContain("(0)");
    expect(bloc, "la ligne de vide, comme chez les deux voisines")
      .toContain("Keine Belegdifferenz");
  });

  it("② …et la DOCTRINE de la décision n°7 se lit en clair, sans qu'un euro existe", () => {
    const bloc = blockAus(rendern({}));
    expect(bloc, "montrer, pas réclamer").toContain("Sie wird hier nur ANGEZEIGT");
    expect(bloc, "et pourquoi : jamais deux fois le même montant")
      .toContain("damit derselbe Betrag nie zweimal einbehalten wird");
  });

  it("③ AUCUN BOUTON dans le bloc rendu — la clause de K032, lue dans le DOM", () => {
    expect(blockAus(rendern({})), "section vide : rien à cliquer").not.toContain("<button");
  });

  it("④ le cas VIVANT de la décision n°7 s'y lit — 100,00 / 87,43 / 12,57 / offen", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "P-KETTE-K032-Ziel", betragVorschlag: 100 });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 100, notiz: "P-KETTE K032", bearbeiter: "Kraftstoff" });
    const u = await kraftstoffRepository.uebersicht(MA.id);
    const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "f-k032", belegBetrag: 87.43 });

    const lt = await kraftstoffRepository.leitstand();
    const bloc = blockAus(rendern(lt));
    expect(bloc, "l'écart lui-même").toContain("12,57 €");
    expect(bloc, "versé").toContain("100,00 €");
    expect(bloc, "justifié au ticket").toContain("87,43 €");
    expect(bloc, "le statut se lit sur le compte, pas sur un drapeau").toContain("offen");
    expect(bloc, "le compteur suit").toContain("(1)");
  });

  it("⑤ …et MÊME AVEC le cas à l'écran, toujours AUCUN bouton, et aucune créance neuve", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "P-KETTE-K032-Ziel", betragVorschlag: 100 });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 100, notiz: "P-KETTE K032", bearbeiter: "Kraftstoff" });
    const u = await kraftstoffRepository.uebersicht(MA.id);
    const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "f-k032", belegBetrag: 87.43 });

    const html = rendern(await kraftstoffRepository.leitstand());
    expect(blockAus(html), "AUCUN BOUTON — le piège de K032").not.toContain("<button");
    // L'autre moitié de la clause : rien n'est parti en seconde créance.
    expect((await sGet(FUELREQ_KEY, {})).rueckzahlungen,
      "le cas est DÉRIVÉ, jamais écrit").toHaveLength(0);
    expect(html, "…et l'écran le confirme juste en dessous")
      .toContain("Keine offene Rückzahlung.");
  });
});
