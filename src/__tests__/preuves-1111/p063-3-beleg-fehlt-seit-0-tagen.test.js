// ROUGE VOULU : le Leitstand affiche « 🧾 Beleg fehlt seit 0 Tagen » pour un Tankgeld libéré aujourd'hui (allemand faux) — à verdir par la correction dans src/modules/kraftstoff/components/LeitstandBelege.jsx (l. 299)
// ============================================================
//  PARCOURS 063 (Geschäftsführung · Kraftstoff) — F3.
//  Joué au navigateur : Freigabe à 01:24, onglet « Belege & Geld » → section
//  « FREIGEGEBEN — BELEG NOCH NICHT DA » : « 🧾 Beleg fehlt seit 0 Tagen ».
//  `belegFehltSeitTagen` compte des tranches de 24 h ; 0 est donc l'état
//  normal de toute Freigabe du jour, et la puce le dit dans un allemand
//  qu'aucun lecteur n'écrirait (« seit heute »).
//  Rendu du composant de production sur le vrai magasin (MEM/DEMO).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import LeitstandBelege from "../../modules/kraftstoff/components/LeitstandBelege.jsx";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("P063-F3 — la puce du Beleg manquant parle allemand le jour même", () => {
  it("Freigabe d'aujourd'hui : jamais « seit 0 Tagen »", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: "p063-ma", maName: "P063 Erfunden", name: "P063 Erfunden", schichtId: null,
      besonderheit: true, besonderheitGrund: "Materialfahrt", betragVorschlag: 20,
      startAdresse: "Musterweg 1, 11111 Musterstadt", zielAdresse: "Beispielstr. 2, 22222 Beispielort",
    });
    const id = (a && (a.id || (a.anfrage && a.anfrage.id))) || (await kraftstoffRepository.leitstand()).anfragen[0].id;
    await kraftstoffRepository.annehmen({ anfrageId: id, betragFreigegeben: 20, notiz: "ok", bearbeiter: "GF", rolle: "chefin" });
    const lt = await kraftstoffRepository.leitstand();
    const html = renderToStaticMarkup(createElement(LeitstandBelege, { lt, wer: "GF", toast: null, drole: "chefin" }));
    expect(html, "la section des Belege manquants est bien rendue").toContain("Beleg fehlt seit");
    expect(html, "« seit 0 Tagen » n'est pas de l'allemand : « seit heute »").not.toMatch(/seit\s*0\s*Tagen/);
  });
});
