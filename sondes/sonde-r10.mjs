// Sonde C.rel-m4 : les règles R10 de file-des-defauts.mjs rangent-elles un VRAI défaut d'app ?
const { defautDe } = await import(process.argv[2]);
const K = (o) => ({ typ: 'KONTROLLE', verdict: 'FAIL', accepte: true, fam: 'RÜCKWEG', tor: 'x.aller', ...o });
const cas = [
 ['F1 inverse "nicht gefunden" sur LE MÊME objet (app perd l objet)', K({ motif: "l'inverse x.inv refuse : Objekt nicht gefunden", mesure: { tor: 'x.inv', details: [{ id: 'a1' }] } })],
 ['F2 inverse "Kein Schreibrecht" alors que la recette NOMME le bon acteur', K({ motif: "l'inverse x.inv refuse : Kein Schreibrecht „Fuhrpark“", mesure: { tor: 'x.inv', akteur: 'fuhrpark' } })],
 ['F3 "Bereits entschieden" sur une AUTRE porte', K({ motif: "l'inverse x.inv refuse : Bereits entschieden", mesure: { tor: 'x.inv' } })],
 ['F4 refus->still nicht schreiben, LRR absent', { typ: 'ISSUE', fam: 'refus->still', motifErwartet: 'Keine Berechtigung: … nicht schreiben', motif: '' }],
 ['F5 refus->still nicht schreiben, LRR FAIL', { typ: 'ISSUE', fam: 'refus->still', motifErwartet: 'nicht schreiben', motif: '' }, { kontrollen: [{ kontrolle: 'LIVE RIGHT REMOVED', verdict: 'FAIL' }] }],
 ['F6 motif fantôme sans |monat-zu|', { typ: 'AUTRE', motif: 'refus attendu sur le motif manquant : Monat geschlossen' }, { id: '2026-12-03|unterkunft|passage|t' }],
];
for (const [n, c, o] of cas) console.log(n, '=>', defautDe(c, o || { id: '2026-12-03|unterkunft|monat-zu|t' }));
