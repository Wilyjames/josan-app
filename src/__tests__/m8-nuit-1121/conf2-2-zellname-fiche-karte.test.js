// ============================================================
//  NUIT 21.11.2026 (M8.planung, CONF2-2 / n°138) — TÉMOIN DE CARTE de `bestaetigung:zellname_fiche_1121`.
//  Seul "an" allume ; absente, "", "aus", "ein", true, "AN" = AUS, et sous AUS la clé et la lecture sont celles
//  d'aujourd'hui (conf2[wKey(tag, cellule)], rien d'autre). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { ZELLNAME_FICHE_SCHALTER, zellnameFicheAn, ficheSchluessel, zellEintrag, ficheFelder } from "../../modules/bestaetigung/zellnameFiche.js";

const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [ZELLNAME_FICHE_SCHALTER]: wert }));
afterEach(() => schalterLeserSetzen(() => ({})));

const TAG = "2026-W48";
const ZELLE = { schichten: { "b0:t1:p0": { st: "offen", ts: "2026-11-20T08:00:00.000Z" } } };
const FICHE = { ...ficheFelder("anna-a", "Arndt Anna"), schichten: { "b0:t1:p0": { st: "bestaetigt", ts: "2026-11-21T08:00:00.000Z" } } };
const CONF2 = { [`${TAG}_arndt anna`]: ZELLE, [`${TAG}_anna arndt`]: FICHE };

describe("CONF2-2 — témoin de carte bestaetigung:zellname_fiche_1121", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`ÉTEINTE (${name}) : aucune clé de fiche, la lecture rend l'entrée de la cellule telle quelle`, () => {
      karte(wert);
      expect(zellnameFicheAn()).toBe(false);
      expect(ficheSchluessel(TAG, "Arndt Anna", "anna-a", "Anna Arndt")).toBe(null);
      expect(zellEintrag(CONF2, TAG, "Arndt Anna", "anna-a")).toBe(ZELLE);
    });

  it('"an" allume : clé de la fiche, et la réponse la plus récente de la fiche revient à la cellule', () => {
    karte("an");
    expect(zellnameFicheAn()).toBe(true);
    expect(ficheSchluessel(TAG, "Arndt Anna", "anna-a", "Anna Arndt")).toBe(`${TAG}_anna arndt`);
    expect(zellEintrag(CONF2, TAG, "Arndt Anna", "anna-a").schichten["b0:t1:p0"].st).toBe("bestaetigt");
  });

  it('"an" : même nom, pas de maId, ou fiche inconnue → la clé d\'aujourd\'hui (null)', () => {
    karte("an");
    expect(ficheSchluessel(TAG, "Anna Arndt", "anna-a", "anna  arndt")).toBe(null);
    expect(ficheSchluessel(TAG, "Arndt Anna", "", "Anna Arndt")).toBe(null);
    expect(ficheSchluessel(TAG, "Arndt Anna", "anna-a", null)).toBe(null);
  });

  it('"an" : une fiche écrite pour une AUTRE cellule ou un autre maId ne se mêle pas', () => {
    karte("an");
    const autre = { [`${TAG}_arndt anna`]: ZELLE, [`${TAG}_anna arndt`]: { ...FICHE, maId: "anna-b" } };
    expect(zellEintrag(autre, TAG, "Arndt Anna", "anna-a")).toBe(ZELLE);
  });

  it('"an" : Schicht par Schicht, la plus récente vaut ; à égalité la cellule', () => {
    karte("an");
    const neu = { schichten: { "b0:t1:p0": { st: "abgelehnt", ts: "2026-11-22T08:00:00.000Z" } } };
    expect(zellEintrag({ ...CONF2, [`${TAG}_arndt anna`]: neu }, TAG, "Arndt Anna", "anna-a").schichten["b0:t1:p0"].st).toBe("abgelehnt");
    const gleich = { schichten: { "b0:t1:p0": { st: "pendeln", ts: "2026-11-21T08:00:00.000Z" } } };
    expect(zellEintrag({ ...CONF2, [`${TAG}_arndt anna`]: gleich }, TAG, "Arndt Anna", "anna-a").schichten["b0:t1:p0"].st).toBe("pendeln");
  });
});
