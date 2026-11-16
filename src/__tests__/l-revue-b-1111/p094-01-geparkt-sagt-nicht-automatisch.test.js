// l-revue-b (11.11.2026) : banc repris de a/parcours-094-1111 (P094-01), verdi par KONTO/H2_URSACHE dans src/lib/kollisionsText.js.
// ============================================================
//  PARCOURS 094 (11.11.2026) · P094-01 — LE BANDEAU PROMET CE QUE LA FILE NE FERA PAS.
//
//  Mesuré au navigateur (Administrator, 1366 × 768, monde de banc local) :
//  Material › Planung & Ausgabe › Woche (bearbeiten) › « + Material » ›
//  « Handlampe LED », puis Menge « 7 » et RECHARGEMENT de la page avant la
//  pause de 800 ms du champ. La saisie déposée au `pagehide` (« vorab ») n'a
//  pas de base : `storage.js` la GARE (`h2ParkGrund` → « vorab_ohne_ausgangsstand »,
//  console : « Zusammenfuehrung nicht automatisch — wartet auf Entscheidung »).
//  Le pied du menu montre alors :
//    « Wochenplan 08.11-14.11.26 — Jemand anderes hat inzwischen gespeichert —
//      deine Eingabe wird automatisch zusammengeführt und gesendet. »
//  Deux phrases fausses : personne d'autre n'a écrit (c'est le même compte qui
//  a rechargé) ; et rien ne part seul — 45 s plus tard l'entrée est toujours
//  garée, la Menge vide au serveur et à l'écran. Seul « Prüfen & senden » la
//  libère. L'utilisateur, rassuré par « automatisch », ne clique pas : sa
//  saisie reste sur l'appareil.
//
//  CAUSE : `haltZeile` (src/lib/kollisionsText.js l. 213-219) ne connaît pour
//  une entrée garée que les causes de COMPTE (`KONTO_URSACHE`, l. 208-212) ;
//  les causes de fusion H2 (`positionell`, `liste_ohne_id`,
//  `vorab_ohne_ausgangsstand`, `ohne_ausgangsstand`, storage.js l. 2984-2991)
//  retombent sur la phrase du grund « kollision », écrite le 22.10 pour la
//  collision qui, ELLE, se fusionne seule.
//
//  Ce banc ne touche pas à la phrase de la collision ordinaire (non garée) :
//  elle reste vraie et ses bancs (S97) restent verts.
// ============================================================
import { describe, it, expect } from "vitest";
import { haltZeile, haltGrundSatz } from "../../lib/kollisionsText.js";

const GARAGE_H2 = ["vorab_ohne_ausgangsstand", "positionell", "liste_ohne_id", "ohne_ausgangsstand"];
const eintrag = (ursache) => ({ key: "plan:week:08.11-14.11.26", grund: "kollision", ts: Date.parse("2026-11-11T00:21:00Z"),
  wartetAufBestaetigung: true, geparkt: { ursache, am: Date.parse("2026-11-11T00:21:00Z") } });

describe("PARCOURS 094 · P094-01 · une saisie garée ne se dit pas « automatisch gesendet »", () => {
  for (const ursache of GARAGE_H2) {
    it(`garée pour « ${ursache} » : le bandeau ne promet pas l'envoi automatique et demande le geste`, () => {
      const z = haltZeile(eintrag(ursache));
      expect(z.was).toBe("Wochenplan 08.11-14.11.26");
      expect(z.warum).not.toMatch(/automatisch zusammengeführt und gesendet/);
      expect(z.warum).toMatch(/prüfen/i);
    });
  }
  it("vorab_ohne_ausgangsstand : on n'accuse pas « jemand anderes » d'avoir écrit", () => {
    expect(haltZeile(eintrag("vorab_ohne_ausgangsstand")).warum).not.toMatch(/Jemand anderes/);
  });
  it("témoin : la collision ORDINAIRE (non garée) garde sa phrase du 22.10", () => {
    const z = haltZeile({ key: "plan:week:08.11-14.11.26", grund: "kollision", ts: Date.now() });
    expect(z.warum).toBe(haltGrundSatz("kollision"));
    expect(z.warum).toMatch(/automatisch zusammengeführt und gesendet/);
  });
});

describe("P094-01 · une cause de garage encore inconnue de ce fichier", () => {
  it("garée = jamais envoyée seule : la phrase demande le geste, sans promettre l'envoi", () => {
    const z = haltZeile(eintrag("eine_neue_ursache"));
    expect(z.warum).toMatch(/prüfen/i);
    expect(z.warum).not.toMatch(/automatisch zusammengeführt und gesendet/);
  });
  it("les causes de compte (H2-ter) gardent leurs phrases", () => {
    expect(haltZeile(eintrag("teil_umfang")).warum).toBe("Nur ein Teil war sichtbar — bitte prüfen");
    expect(haltZeile(eintrag("konto_unbekannt")).warum).toBe("Ohne angemeldetes Konto gespeichert — bitte prüfen");
  });
});
