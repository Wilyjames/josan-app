// ============================================================
//  BUGS-947 · L09 · JOSAN-V2-F09 (= S098-3) — LE DOUBLE-CLIC POSAIT DEUX
//  CRANS D'ESCALADE.
//
//  `rueckRepository.erinnern` dédoublonnait sur l'horodatage EXACT
//  (`bisher.includes(ts)`). Or le lien WhatsApp par MA
//  (UnbestaetigtBoard.jsx l.577) appelle la porte sans aucun verrou `busy` :
//  deux clics séparés de quelques millisecondes posaient deux horodatages
//  DIFFÉRENTS sous la même clé, et `stufeFuer` rendait 3 — « Eskalation
//  Teamleitung » — pour un homme relancé UNE fois.
//
//  Mesure : deux appels à 20 ms d'intervalle. Avant : 2 entrées. Après : 1.
//  Et deux relances réellement distinctes (une heure plus tard) comptent
//  toujours pour deux crans.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { rueckRepository, ERINNER_KEY } from "../../../modules/bestaetigung/repository.js";
import { wKey } from "../../../modules/bestaetigung/logic.js";
import { stufeFuer } from "../../../modules/bestaetigung/rueck.js";

const TAG = "03.08-09.08.26";
const NOM = "Hans Müller";
const posees = () => (MEM[ERINNER_KEY] || {})[wKey(TAG, NOM)] || [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("F09 · la relance ne monte qu'un cran par geste", () => {
  it("DÉFAUT · deux clics à 20 ms ne posent qu'un rappel", async () => {
    const t0 = new Date(2026, 7, 3, 9, 0, 0, 0);
    await rueckRepository.erinnern(TAG, [NOM], t0);
    await rueckRepository.erinnern(TAG, [NOM], new Date(t0.getTime() + 20));
    expect(posees()).toHaveLength(1);
    expect(stufeFuer(posees())).toBe(2);
  });

  it("DÉFAUT · un rejeu à 59 s compte encore pour le même geste", async () => {
    const t0 = new Date(2026, 7, 3, 9, 0, 0, 0);
    await rueckRepository.erinnern(TAG, [NOM], t0);
    await rueckRepository.erinnern(TAG, [NOM], new Date(t0.getTime() + 59000));
    expect(posees()).toHaveLength(1);
  });

  it("SAIN · deux relances vraiment décidées restent deux crans", async () => {
    const t0 = new Date(2026, 7, 3, 9, 0, 0, 0);
    await rueckRepository.erinnern(TAG, [NOM], t0);
    await rueckRepository.erinnern(TAG, [NOM], new Date(t0.getTime() + 3600000));
    expect(posees()).toHaveLength(2);
    expect(stufeFuer(posees())).toBe(3);
  });

  it("SAIN · le retour annonce toujours COMBIEN de MA la relance visait", async () => {
    const t0 = new Date(2026, 7, 3, 9, 0, 0, 0);
    await rueckRepository.erinnern(TAG, [NOM], t0);
    expect(await rueckRepository.erinnern(TAG, [NOM], new Date(t0.getTime() + 20))).toBe(1);
  });
});
