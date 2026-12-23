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
    kern: { tarif: { verbrauch: 7, preis: 1.777, toleranz: 10, kmSatz: 0.777 }, nacht: [[3, 77.77, '01.12.']], welt: { betten: { unterkuenfte: [{ id: 'u1', kostenMonat: 777, betten: 4 }] } }, vergleich: { fahrt: { n: 3, est: 777, ist: 777 }, nacht: null }, km: [['p1', 3, 55.5]],
      vertrag: [{ t: 'Projekt A', preis: { 100: 777.4 }, soll: { 100: 9000 }, sollG: 9000, ist: 120.5, summe: 777000, verbraucht: 0, quote: 0, budget: 777000, kosten: 777, warum: 'A: 777,20 € Kosten sind umgelegt', arten: [['Kraftstoff', 777]], pos: [['01.01', 'h', 9000, 777.4, 'Einsatz', 'x']] }] },
    betr: { w: [['kr.preis', 1, 'Kraftstoffpreis', '1,777 €', '1,777 €', 0, '', '', { k: 'preis', app: 1.777, std: 1.7771, e: '€' }], ['uk.km', 1, 'Bett ab', '777 km', '', 0, '', '', { k: 'bettKm', app: 250, std: 400, e: 'km' }]] },
  },
});

describe('Paket eines Profils ohne Recht auf Beträge', () => {
  it('kein anderes Profil als die Geschäftsführung bekommt einen Betrag', () => {
    for (const k of Object.values(SEITE_VON).filter((x) => !['gf', 'ad'].includes(x))) {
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
  it('Tankgeld bleibt, wo die App es zeigt, und nur in der Anfrage', () => {
    const p = paket(), satz = 'Fahrt am 24.12.2026, 40 km, Vorschlag 12,50 €.';
    p.d1.o.push({ n: 'Anfrage', q: [satz, 'Freigegeben: 12,50 €, gesendet am 23.12.2026.', 'Erlös 777 €'] }, { n: 'Rechnung', q: ['Freigegeben: 777 €'] });
    for (const k of ['tl', 'lo', 'kr', 'qm']) {
      const o = fuerProfil(p, k).d1.o; expect(o[1].q).toEqual([satz, p.d1.o[1].q[1], 'Erlös ••• €']); expect(o[2].q).toEqual(['Freigegeben: ••• €']);
    }
    for (const k of ['el', 'st', 'pm', 'fp', 'uk']) expect(JSON.stringify(fuerProfil(p, k).d1)).not.toMatch(/\d €/);
  });
  it('das Paket sagt, wer davor sitzt, auch ohne Liste der ersten Fälle', () => {
    expect(fuerProfil(paket(), 'el').d3.profil).toMatchObject({ ich: { k: 'el', darf: ['el'], geld: false, tank: false } });
    expect(fuerProfil(paket(), 'el').d3.profil.liste).toHaveLength(17);
  });
  it('Geschäftsführung und Administrator bekommen alles, und die Eingabe bleibt unverändert', () => {
    const p = paket(); for (const k of ['gf', 'ad']) { const { d1, d2, d3: { profil, ...d3 } } = fuerProfil(p, k); expect({ d1, d2, d3 }).toEqual(p); expect(profil.ich.k).toBe(k); } fuerProfil(p, 'el'); expect(p).toEqual(paket());
  });
  it('fehlende Teile brechen nichts', () => {
    expect(fuerProfil({ d1: null, d2: {}, d3: { kern: null } }, 'el')).toMatchObject({ d1: null, d2: {}, d3: { kern: null } });
  });
});
