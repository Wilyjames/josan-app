// ============================================================
//  WORTLAUT 526 — L'ÉCRAN REND CE QUE LA RÈGLE DIT.
//
//  Le banc mesure l'écran rendu (react-dom/server) de `LnNachweisListe`, la
//  liste commune du haut du LN-Management et du pied de chaque Kasten : un
//  LN rendu signé y montre qui l'a rendu et quand, ses signatures, et les
//  trois gestes (voir, télécharger, ouvrir) ; un LN sans pièce le DIT au lieu
//  d'offrir un bouton muet ; une lecture qui n'a pas eu lieu ne passe pas
//  pour une liste vide.
//
//  DONNÉES INVENTÉES : « Baustelle Muster », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnNachweisListe from "../components/LnNachweisListe.jsx";
import { postfachLesen } from "../postfach.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../../lib/kunden.js";

const KASTEN = { key: "05.10-11.10.26|0", weekTag: "05.10-11.10.26", bi: 0,
  titel: "Baustelle Muster", kunde: "Kunde Muster", anr: "A-MUSTER", tage: { 0: "2026-10-05" } };
const dok = (over = {}) => ({
  id: "dok-526", wurzel: "dok-526", version: 7, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KASTEN.key, zeitraum: { von: "2026-10-05", bis: "2026-10-09" },
  felder: { anr: { wert: "A-MUSTER", schicht: "plan" } }, zustand: "Entwurf", erstelltAm: "2026-10-09T08:00:00.000Z",
  unterschriften: [{ zone: "bauueberwacher", name: "Bauüberwacher Muster", zeit: "2026-10-09T10:06:00.000Z",
    bild: "data:image/png;base64,AAA", maId: null, geraet: null, von: null }],
  ...over,
});
const dossiers = (d) => postfachLesen({ dokumente: d, klassisch: {}, kaesten: [KASTEN] }).dossiers;
const render = (props) => renderToStaticMarkup(createElement(LnNachweisListe, props));

describe("526 · la liste rendue", () => {
  it("un LN rendu : qui, quand, la signature, et voir / télécharger / ouvrir", () => {
    const html = render({ dossiers: dossiers([dok({ rueckmeldung: {
      am: "2026-10-09T10:07:00.000Z", von: "Alex Muster", dateiId: "f-526", version: 7,
      unterschriften: 1, papierOffen: [], original: "o", beiblattSeiten: 0 } })]), anker: "ln.zurueckgemeldet" });
    expect(html).toContain("Baustelle Muster");
    expect(html).toContain("Vom Empfänger zurückgemeldet");
    expect(html).toContain("Alex Muster");
    // L'heure de Berlin (12:07), pas celle du serveur de rendu.
    expect(html).toContain("09.10.2026, 12:07");
    expect(html).toContain("Bauüberwacher Muster");
    expect(html).toContain('data-anker="ln.zurueckgemeldet.ansehen"');
    expect(html).toContain('data-anker="ln.zurueckgemeldet.herunterladen"');
    expect(html).toContain('data-anker="ln.zurueckgemeldet.oeffnen"');
    expect(html).toContain('data-dokument="dok-526"');
  });

  it("un LN sans pièce le dit, sans bouton de téléchargement muet", () => {
    const html = render({ dossiers: dossiers([dok()]), anker: "k" });
    expect(html).toContain('data-anker="k.ohne-datei"');
    expect(html).not.toContain('data-anker="k.herunterladen"');
    expect(html).toContain('data-anker="k.oeffnen"');
  });

  it("une liste vide dit sa phrase ; une lecture absente dit qu'elle n'a pas eu lieu", () => {
    expect(render({ dossiers: [], leer: "Nichts zugeordnet.", anker: "k" })).toContain("Nichts zugeordnet.");
    expect(render({ dossiers: null, anker: "k" })).toContain('data-anker="k.ungelesen"');
  });
});
