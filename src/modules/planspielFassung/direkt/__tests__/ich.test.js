import { describe, it, expect } from 'vitest';
import { ALLE_PROFILE } from '../../../../lib/roles.js';
import { SEITE_VON, ichVon } from '../ich.js';

describe('Wer sitzt vor der Stadt', () => {
  it('kennt jedes Profil der App, jedes mit eigenem Platz', () => {
    expect(Object.keys(SEITE_VON).sort()).toEqual([...ALLE_PROFILE].sort());
    expect(new Set(Object.values(SEITE_VON)).size).toBe(ALLE_PROFILE.length);
  });
  it('nur die Leitung sieht andere Profile', () => {
    for (const p of ALLE_PROFILE) {
      const { k, darf } = ichVon(p);
      if (p === 'chefin' || p === 'master') expect(darf).toHaveLength(17); else expect(darf).toEqual([k]);
    }
  });
  it('Beträge wie in der App heute: alle für Geschäftsführung und Administrator, Tankgeld für jeden mit dem Bildschirm Kraftstoff', () => {
    expect(ALLE_PROFILE.filter((p) => ichVon(p).geld).sort()).toEqual(['chefin', 'master']);
    expect(ALLE_PROFILE.filter((p) => ichVon(p).tank).sort()).toEqual(['chefin', 'kraftstoff', 'lohn', 'master', 'qm', 'teamleiter']);
  });
  it('ein unbekanntes Profil wird nie zur Geschäftsführung', () => {
    for (const p of [undefined, null, '', 'mitarbeiter', 'constructor', 'gf']) expect(() => ichVon(p)).toThrow();
  });
});
