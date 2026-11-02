// ============================================================
//  SIM5 — relecture C du coordinateur cloud (23.10, 03 h 17/03 h 22) sur
//  mes propres commits b00a01f02 (A3) et 62fa92ce2 (A2) :
//  ① les bancs « -ecran » ne testaient QUE les fonctions pures
//    (treffpunktVorschlag, doppelbelegSignale) — ni le bouton, ni son
//    câblage, ni son ancre, ni tt() n'étaient vérifiés : le JSX pouvait
//    disparaître, les bancs restaient verts.
//  ② LeitstandBelege.jsx:125 affichait `title={doppelSig.grund}` en
//    FRANÇAIS hors tt() (DOPPEL_GRUND, doppelbeleg.js).
//
//  CE BANC-CI est le rouge d'abord de la correction : il importe deux
//  feuilles qui n'existent PAS ENCORE comme exports nommés
//  (TreffpunktUebernehmenKnopf, DoppelbelegChip) — extraites du JSX déjà
//  construit, pour le rendre testable sans refaire la décision.
//
//  Convention de la maison vérifiée avant d'écrire ce banc : AUCUNE trace
//  réelle de @testing-library/react dans ce dépôt (ni dans package.json,
//  ni un seul `import ... from "@testing-library/..."`) — seulement des
//  commentaires qui EN NOMMENT L'ABSENCE comme règle. Le commit cité en
//  précédent par le relais (« 0e2592a2d ») n'existe pas dans l'historique
//  (`git show` : « unknown revision »). Je ne fabrique donc pas une
//  dépendance neuve sur une citation fausse : renderToStaticMarkup, comme
//  partout ailleurs dans ce module (MitAutoRecap, KraftstoffEinstellungen).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TreffpunktUebernehmenKnopf } from "../components/KraftstoffAnfrage.jsx";
import { DoppelbelegChip } from "../components/LeitstandBelege.jsx";
import { doppelSignal } from "../doppelbeleg.js";

describe("relecture C ① — le bouton Treffpunkt est réellement à l'écran, pas seulement sa décision", () => {
  it("un vorschlag present rend le bouton, son ancre et le libellé traduit", () => {
    const html = renderToStaticMarkup(createElement(TreffpunktUebernehmenKnopf, {
      vorschlag: { adresse: "Rheinhafenstr. 4, 67343 Speyer" }, onUebernehmen: () => {},
    }));
    expect(html).toMatch(/data-anker="kraftstoff\.treffpunkt-uebernehmen"/);
    expect(html).toMatch(/Treffpunkt der Baustelle/);
  });

  it("vorschlag absent (null) : rien n'est rendu — jamais de bouton pour une adresse vide", () => {
    const html = renderToStaticMarkup(createElement(TreffpunktUebernehmenKnopf, {
      vorschlag: null, onUebernehmen: () => {},
    }));
    expect(html).toBe("");
  });
});

describe("relecture C ① — la puce Doppelbeleg est réellement à l'écran, avec son ancre et tt()", () => {
  const sig = () => doppelSignal({ rang: "ticket", sicher: true, grund: null,
    andere: { id: "b2" } }, { tt: (x) => x });

  it("un signal present rend la puce, son ancre, le titre et le texte", () => {
    const html = renderToStaticMarkup(createElement(DoppelbelegChip, { doppelSig: sig() }));
    expect(html).toMatch(/data-anker="kraftstoff\.doppelbeleg-signal"/);
    expect(html).toMatch(/Doppelter Tankbeleg/);
  });

  it("signal absent (null) : rien n'est rendu", () => {
    const html = renderToStaticMarkup(createElement(DoppelbelegChip, { doppelSig: null }));
    expect(html).toBe("");
  });

  it("② le motif (title) passe par tt() — une traduction custom se voit dans l'attribut", () => {
    const tt = (x) => "·TR· " + x;
    const sigTraduit = doppelSignal({ rang: "ticket", sicher: true, grund: null,
      andere: { id: "b2" } }, { tt });
    const html = renderToStaticMarkup(createElement(DoppelbelegChip, { doppelSig: sigTraduit }));
    expect(sigTraduit.grund.startsWith("·TR· ")).toBe(true);
    expect(html).toMatch(/title="·TR· /);
  });

  it("② sans traduction (tt identité), le motif reste un texte ALLEMAND — plus de français brut", () => {
    const sigIdentite = sig();
    // Diacritiques propres au français (le français brut d'avant le correctif
    // en portait : "numero", "meme", pas d'accent — donc on vérifie le texte
    // EXACT attendu plutôt qu'une absence d'accent, insuffisante à elle seule).
    expect(sigIdentite.grund).toBe("gleiche Ticketnummer an derselben Station");
    expect(sigIdentite.grund).not.toBe("meme numero de ticket a la meme station");
  });
});
