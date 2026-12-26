// Abnahme 80 · Gleichstand der Vorschläge (entschieden am 26.12.2026): Sind alle Merkmale gleich, zählt weniger offene Punkte, dann der Preis (nur wenn er bei beiden ganz bekannt ist), dann weniger Personen, dann weniger Fahrten. „gleichwertig“ nur, wenn alles gleich ist.
//   PS_NUR=390|1440 PS_DIREKT=<ordner> PS_APP_DATEN=<daten.json> node abnahme/test-80-gleichstand.mjs        Daten: erfundene Musterwoche.
import { direktDa, mitD3, probe } from './lib.mjs';
if (!direktDa) { console.log('test-80-gleichstand: nur mit PS_DIREKT'); process.exit(2); }
mitD3.dossier1225 = true;
await probe('test-80-gleichstand', null, async T => {
  const { js, pruefe, p } = T;
  const lies = async id => { for (let k = 0; k < 120; k++) { const r = await js(i => { S.fall = i; const a = R.fall(i), g = R.gegen(i); if (!a || !g || R.laeuft) return null; if (!a.gelesen) return { l: [] }; const l = ALT(a), e = A5K.rat();
    return { e, l: l.map((o, n) => ({ ger: o.x.ger, sic: o.x.sic, ms: o.x.ms, pr: preisO(o), gleich: n === e || e < 0 ? null : gleichO(l[e], o, g), p: o.x.p, b: o.x.wahl[0] && o.x.wahl[0].b })), grund: l.length > 1 && e >= 0 ? rangGrund(l, e, g) : '' }; }, id); if (r) return r; await p.waitForTimeout(200); } return { l: [] }; };
  const ids = await js(() => FALL.filter(f => GERECHNET(f.id)).map(f => f.id)); let mehrere = 0, frei = null;
  for (const id of ids) {
    const r = await lies(id); if (r.l.length < 2) continue; mehrere++;
    const saetze = r.grund.replace(/<small>.*/, '').split('Gegenüber ').slice(1), andere = r.l.filter((_, i) => i !== r.e), E = r.l[r.e];
    pruefe(`${id}: Wer an der Spitze steht, hat bei gleichen Merkmalen nicht mehr offene Punkte als ein anderer`, andere.every(o => !o.ms || !E.ms || !/^[\d.,]+ offene?r? Punkte? mehr/.test(E.ms.gegen[o.ms.kr] || '')));
    pruefe(`${id}: „gleichwertig“ steht nur, wenn Punkte, bekannter Preis, Personen und Fahrten gleich sind`, saetze.length === andere.length && andere.every((o, i) => /gleichwertig/.test(saetze[i]) === !!(o.gleich && (o.pr == null || E.pr == null || Math.abs(o.pr - E.pr) < .005) && o.ms.personen === E.ms.personen && o.ms.fahrten === E.ms.fahrten)), saetze.join('|'));
    if (!frei && andere.some(o => o.gleich && o.p.length === 1 && E.p.length === 1 && o.p[0] !== E.p[0])) frei = id;
  }
  pruefe('Mehrere Fälle haben mehr als einen Vorschlag', mehrere >= 5, String(mehrere)); pruefe('Ein Fall hat zwei Vorschläge mit gleichen Merkmalen', !!frei);
  if (!frei) return;
  /* derselbe Fall, gleiche Merkmale: A kostet 38 €, B kostet 19 € (kurze Strecken, damit kein Bett nötig wird; Strecke und Fahrzeit als eigene Annahme) */
  const v = await lies(frei), a = v.e, b = v.l.findIndex((o, i) => i !== a && o.gleich && o.p.length === 1 && o.p[0] !== v.l[a].p[0]);
  const setz = async (ea, eb) => { await js(([A, B, ea, eb]) => { const k = q => q.p[0] + '|' + q.b; AN.geld.km = {}; AN.geld.min = {}; const jeKm = (() => { AN.geld.km[k(A)] = 100; const x = ALT(R.fall(S.fall)).find(o => o.x.p[0] === A.p[0]), e = KOSTEN.von(x.x).eur; AN.geld.km = {}; return e / 100; })();
    for (const [q, e] of [[A, ea], [B, eb]]) { if (e != null) AN.geld.km[k(q)] = e / jeKm; AN.geld.min[k(q)] = 30; } AN.geaendert(); }, [v.l[a], v.l[b], ea, eb]); await p.waitForTimeout(400); return lies(frei); };
  let r = await setz(38, 19); pruefe('38 € und 19 €: Empfohlen ist der Vorschlag zu 19 €', r.e === b, JSON.stringify([r.e, r.l.map(o => o.pr)])); pruefe('Der Grund nennt den Preis', /kostet (18,99|19,0[01])\s€ weniger/.test(r.grund), r.grund.slice(0, 260));
  r = await setz(19, 38); pruefe('Umgekehrt: Der erste Vorschlag bleibt vorn', r.e === a);
  r = await setz(38, null); pruefe('Fehlt ein Betrag, entscheidet der Preis nicht: Die Reihenfolge bleibt', r.e === a, JSON.stringify(r.l.map(o => o.pr)));
  await setz(38, 19); const ohne = await js(() => { const war = KOSTEN.darf; KOSTEN.darf = () => false; try { return rangGrund(ALT(R.fall(S.fall)), A5K.rat(), R.gegen(S.fall)); } finally { KOSTEN.darf = war; } });
  pruefe('Ohne das Recht auf Beträge: der Grund ohne eine Zahl in Euro', /kostet weniger/.test(ohne) && !/€/.test(ohne), ohne.slice(0, 200));
  await js(() => { AN.geld.km = {}; AN.geld.min = {}; AN.geaendert(); }); r = await lies(frei); pruefe('Ohne Annahmen steht wieder der Ausgang da', r.e === a);
});
