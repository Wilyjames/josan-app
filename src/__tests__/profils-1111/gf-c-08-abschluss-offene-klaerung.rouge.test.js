// ============================================================
//  PR-gf-c-08 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. PAIE, PRIORITÉ HAUTE.
//  Monatsabschluss : la Geschäftsführung ouvre « Monat schließen » avec 0 point
//  ouvert et doit taper SCHLIESSEN (fenêtre longue). Pendant ce temps le Lohn
//  ouvre une Klärung (ou reprend une Freigabe). Elle valide : le mois se ferme
//  « regulär » (`erzwungen:false`), avec la photo d'avant, puis tout est verrouillé.
//
//  Cause : src/modules/abschluss/components/MonatsAbschluss.jsx:202-205 (la photo
//  et `erzwungen` viennent du rendu d'AVANT la question) ; la porte
//  src/modules/abschluss/repository.js:197-204 ne relit que « bereits geschlossen » —
//  ni les Klärungen ouvertes du mois, ni les Freigaben.
//  À verdir : dans `schliessen`, relire `state:lohnklaerung` (cas du mois ni
//  « geklärt » ni « verworfen » ni libérés) et refuser sans `erzwungen`
//  (« Inzwischen ist eine Klärung offen — bitte neu prüfen ») ; l'écran recharge.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { lohnKlaerungRepository } from "../../modules/lohn/klaerung.js";

const MONAT = "2026-09";
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("PR-gf-c-08 · un mois ne se ferme pas « regulär » sur une Klärung ouverte entre-temps", () => {
  it("la porte refuse (sans erzwungen) quand une Klärung du mois est ouverte au moment d'écrire", async () => {
    // Le rendu de la GF : 0 point ouvert. Puis le Lohn ouvre un cas :
    await lohnKlaerungRepository.anlegen({ name: "P-GFC8-ERFUNDEN", monat: MONAT, grund: "Stunden unklar (erfunden)" }, "Lohn");
    await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: "chefin", akteur: "GF", erzwungen: false,
      schnappschuss: { offenBeimSchliessen: 0 } })).rejects.toThrow();
  });
});
