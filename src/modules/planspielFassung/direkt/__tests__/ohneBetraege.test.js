import { describe, it, expect } from 'vitest';
import { fuerProfil } from '../ohneBetraege.js';
import { SEITE_VON } from '../ich.js';

// erfundene Werte ; jede Zahl, die ein Betrag ist, enthält 777
const paket = () => ({
  d1: { o: [{ n: 'Rechnung', u: 'Erlös 1.777,50 € · 12,5 Std.' }] },
  d2: { m: { kosten: { c: {
    g: { vertraege: 777000, kostenBekannt: 777.5, kosten: null, erloes: 0, ergebnis: -777, unvollstaendig: 4 },
    p: [[3, 'Projekt A', 777.1, 0, null, 'Ergebnis unbekannt', 25, 'A: 777,20 € sind umgelegt', [777000, 9000, 120.5, 8], [['Kraftstoff', 777]]]],
    b: [[3, 'Baustelle A', 777.1, 0, -777, 'Verlust', 25, 'kein Hinweis', null, [['Umlage', 777.3]], null]],
  } } } },
  d3: {
    kern: { tarif: { verbrauch: 7, preis: 1.777, toleranz: 10, kmSatz: 0.777 }, nacht: [[3, 77.77, '01.12.']], vergleich: { fahrt: { n: 3, est: 777, ist: 777 }, nacht: null }, km: [['p1', 3, 55.5]],
      vertrag: [{ t: 'Projekt A', preis: { 100: 777.4 }, soll: { 100: 9000 }, sollG: 9000, ist: 120.5, summe: 777000, verbraucht: 0, quote: 0, budget: 777000, kosten: 777, warum: 'A: 777,20 € Kosten sind umgelegt', arten: [['Kraftstoff', 777]], pos: [['01.01', 'h', 9000, 777.4, 'Einsatz', 'x']] }] },
    betr: { w: [['kr.preis', 1, 'Kraftstoffpreis', '1,777 €', '1,777 €', 0, '', '', { k: 'preis', app: 1.777, std: 1.7771, e: '€' }], ['uk.km', 1, 'Bett ab', '777 km', '', 0, '', '', { k: 'bettKm', app: 250, std: 400, e: 'km' }]] },
  },
});

describe('Paket eines Profils ohne Recht auf Beträge', () => {
  it('kein anderes Profil als die Geschäftsführung bekommt einen Betrag', () => {
    for (const k of Object.values(SEITE_VON).filter((x) => x !== 'gf')) {
      const s = JSON.stringify(fuerProfil(paket(), k)).replace('777 km', '');
      expect(s, k).not.toMatch(/77/);
    }
  });
  it('Stunden, Kilometer, Mengen und Quoten bleiben, und ob etwas gebucht ist', () => {
    const { d1, d2, d3 } = fuerProfil(paket(), 'el'), v = d3.kern.vertrag[0];
    expect(d1.o[0].u).toBe('Erlös ••• € · 12,5 Std.');
    expect(v).toMatchObject({ soll: { 100: 9000 }, sollG: 9000, ist: 120.5, preis: { 100: 1 }, kosten: 1, verbraucht: 0 });
    expect(v.warum).toBe('A: Betrag verdeckt: Kosten sind umgelegt');
    expect(d3.kern.nacht).toEqual([[3, 1, '01.12.']]);
    expect(d3.kern.vergleich).toEqual({ fahrt: null, nacht: null });
    expect(v.pos[0]).toEqual(['01.01', 'h', 9000, 1, 'Einsatz', 'x']);
    expect(d3.kern.km).toEqual([['p1', 3, 55.5]]);
    expect(d2.m.kosten.c.g).toMatchObject({ kosten: null, erloes: 0, ergebnis: -1, unvollstaendig: 4 });
    expect(d2.m.kosten.c.p[0][8]).toEqual([1, 9000, 120.5, 8]);
    expect(d3.betr.w[0][8].app).not.toBe(d3.betr.w[0][8].std);
    expect(d3.betr.w[1][8]).toMatchObject({ app: 250, std: 400 });
  });
  it('die Geschäftsführung bekommt alles, und die Eingabe bleibt unverändert', () => {
    const p = paket(); expect(fuerProfil(p, 'gf')).toEqual(p); fuerProfil(p, 'el'); expect(p).toEqual(paket());
  });
  it('fehlende Teile brechen nichts', () => {
    expect(fuerProfil({ d1: null, d2: {}, d3: { kern: null } }, 'el')).toEqual({ d1: null, d2: {}, d3: { kern: null } });
  });
});
