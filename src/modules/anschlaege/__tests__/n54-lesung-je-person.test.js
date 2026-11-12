// ============================================================
//  Test final 11.08 · DÉFAUT n°54 — LA LECTURE ÉTAIT ENREGISTRÉE PAR RÔLE.
//
//  Observation de le propriétaire : « un avis marqué GELESEN ✓ sans que personne ait
//  cliqué », et « la Lesebestätigung est obsolète ».
//
//  Les deux venaient de la même cause. Côté Disposition, l'identifiant du
//  lecteur valait `drole:einsatzleiter` — le MÊME pour toute personne portant
//  ce profil. Côté Mitarbeiter il valait `me.id`, une vraie personne. Cette
//  ASYMÉTRIE a masqué le défaut : le module semblait juste partout où on le
//  regardait depuis un compte Mitarbeiter.
//
//  Conséquences mesurées ici :
//   ① un avis lu par UN porteur du profil s'affichait lu chez TOUS ;
//   ② le ratio « X/Y gelesen » comptait des rôles et des personnes ensemble,
//     contre un total qui ne comptait que les Mitarbeiter — il pouvait donc
//     dépasser son propre dénominateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { hatGelesen, lesungenBilanz, ungeleseneAnzahl, istDispoLesung } from "../logic.js";

const ANSCHLAG = "a1";

describe("n°54 · la lecture appartient à une personne, pas à un rôle", () => {
  it("① deux personnes du MÊME profil ne se lisent pas l'une l'autre", () => {
    // Anne (d:anne@…) a lu ; Bruno (d:bruno@…) n'a rien fait.
    const lesungen = { [ANSCHLAG]: { "d:anne@josan.de": "2026-08-11T09:00:00Z" } };
    expect(hatGelesen(lesungen, ANSCHLAG, "d:anne@josan.de")).toBe(true);
    expect(hatGelesen(lesungen, ANSCHLAG, "d:bruno@josan.de"),
      "AVANT : les deux valaient `drole:einsatzleiter` — Bruno voyait « gelesen ✓ »")
      .toBe(false);
  });

  it("② …et le compteur de non-lus le suit", () => {
    const liste = [{ id: ANSCHLAG }];
    const lesungen = { [ANSCHLAG]: { "d:anne@josan.de": "x" } };
    expect(ungeleseneAnzahl(liste, lesungen, "d:anne@josan.de")).toBe(0);
    expect(ungeleseneAnzahl(liste, lesungen, "d:bruno@josan.de")).toBe(1);
  });

  it("③ une clé de Disposition se reconnaît — ancienne comme nouvelle", () => {
    expect(istDispoLesung("d:anne@josan.de")).toBe(true);
    expect(istDispoLesung("drole:einsatzleiter"), "l'ancienne clé par rôle").toBe(true);
    expect(istDispoLesung("ma-04"), "un Mitarbeiter n'en est pas une").toBe(false);
  });

  it("④ le ratio compte dans la MÊME population que son total", () => {
    // 3 Mitarbeiter au total ; 2 ont lu, plus 2 personnes de la Disposition.
    const lesungen = { [ANSCHLAG]: {
      "ma-01": "x", "ma-02": "x",
      "d:anne@josan.de": "x", "drole:teamleiter": "x",
    } };
    const b = lesungenBilanz(lesungen, ANSCHLAG, 3);
    expect(b.gelesen, "AVANT : 4 — le ratio disait « 4/3 gelesen »").toBe(2);
    expect(b.gesamt).toBe(3);
    expect(b.gelesen, "un ratio ne dépasse jamais son dénominateur")
      .toBeLessThanOrEqual(b.gesamt);
  });

  it("⑤ les lectures de la Disposition ne DISPARAISSENT pas pour autant", () => {
    const lesungen = { [ANSCHLAG]: {
      "ma-01": "x", "d:anne@josan.de": "x", "drole:teamleiter": "x" } };
    const b = lesungenBilanz(lesungen, ANSCHLAG, 3);
    expect(b.dispo, "un chiffre écarté reste un chiffre").toBe(2);
    expect(b.alle, "…et le total brut reste lisible").toBe(3);
  });

  it("⑥ sans aucune lecture, rien n'est inventé", () => {
    const b = lesungenBilanz({}, ANSCHLAG, 3);
    expect(b).toMatchObject({ gelesen: 0, gesamt: 3, dispo: 0, alle: 0 });
  });

  it("⑦ un lecteur sans identité ne lit rien — jamais « lu par défaut »", () => {
    const lesungen = { [ANSCHLAG]: { "ma-01": "x" } };
    expect(hatGelesen(lesungen, ANSCHLAG, null)).toBe(false);
    expect(ungeleseneAnzahl([{ id: ANSCHLAG }], lesungen, null)).toBe(0);
  });
});
