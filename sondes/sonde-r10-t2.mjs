// Contre-relecture T2 : les mêmes F1/F2, et trois bords nouveaux.
const { defautDe } = await import(process.argv[2]);
const K = (o) => ({ typ: 'KONTROLLE', verdict: 'FAIL', accepte: true, fam: 'RÜCKWEG', tor: 'x.aller', ...o });
const nf = K({ motif: "l'inverse x.inv refuse : Objekt nicht gefunden", mesure: { tor: 'x.inv', details: [{ id: 'a1' }] } });
const ks = K({ motif: "l'inverse x.inv refuse : Kein Schreibrecht „Fuhrpark“", mesure: { tor: 'x.inv' } });
const o = (rid) => ({ id: 'g|x|ohne-r2|x.aller', ergebnis: { rueckgabe: rid === undefined ? {} : { id: rid } } });
const cas = [
 ['F1 même objet (vise = rendu)', nf, o('a1'), { recette: { eingabe: { id: 'a1' } } }, null],
 ['F1b recette gabarit {id}', nf, o('a1'), { recette: { eingabe: { id: '{antragId}' } } }, null],
 ['F1c aller sans rendu', nf, o(undefined), { recette: { eingabe: { id: 'b2' } } }, null],
 ['F1d autre objet (vrai DB)', nf, o('a1'), { recette: { eingabe: { id: 'b2' } } }, 'D-RUECKWEG-AUTRE-OBJET'],
 ['F2 recette nomme l acteur', ks, o('a1'), { recette: { akteur: { profil: 'fuhrpark' } } }, null],
 ['F2b pas de recette', ks, o('a1'), { recette: null }, null],
 ['F2c recette sans acteur (vrai DB)', ks, o('a1'), { recette: { eingabe: {} } }, 'D-RUECKWEG-SANS-AKTEUR'],
];
let ko = 0;
for (const [n, c, oo, q, att] of cas) { const r = defautDe(c, oo, q); const ok = r === att; ko += !ok; console.log(ok ? 'OK ' : 'KO ', n, '=>', r); }
process.exitCode = ko ? 1 : 0;
