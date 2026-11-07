// Sonde C.rel-m4 · tri du rejeu K2 (7b82f8917) : les règles nouvelles rangent-elles un défaut d'app en M/K/I ?
import path from 'node:path';
const { defautDe } = await import(path.join(process.argv[2], 'docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs'));
const notif = { typ: 'KONTROLLE', verdict: 'FAIL', accepte: true, fam: 'NOTIFICATION', tor: 'durchfuehrungRepository.setzen', motif: "aucun avis n'est parti" };
const cas = [
  // glockeFuerMaGesendet (planSenden.js:99-104) SONNE sans envoi quand la semaine est finie : là, « pas d'avis » est un défaut d'app.
  ['G1 semaine 23.11-29.11 PASSÉE, constat le 02.12, plan non envoyé', notif,
    { id: '2026-12-02|einsatzleiter|durchfuehrung-feststellen|x#v3', tag: '2026-12-02', aufruf: { objekt: { woche: '23.11-29.11.26' } } },
    { avisGardeParEnvoi: true, planGesendet: false }, null],
  ['G2 semaine en cours, plan non envoyé (le cas du rejeu)', notif,
    { id: '2026-11-26|einsatzleiter|durchfuehrung-feststellen|x#v3', tag: '2026-11-26', aufruf: { objekt: { woche: '23.11-29.11.26' } } },
    { avisGardeParEnvoi: true, planGesendet: false }, 'D-MONDE-PLAN-NON-ENVOYE'],
  ['G3 plan envoyé, pas d avis', notif, { id: 'x', tag: '2026-11-26' }, { avisGardeParEnvoi: true, planGesendet: true }, 'D-AVIS-QUI-NE-PART-PAS'],
];
let ko = 0;
for (const [n, c, o, q, att] of cas) { const r = defautDe(c, o, q); ko += r !== att; console.log(r === att ? 'OK ' : 'KO ', n, '=>', r, '(attendu', att, ')'); }
process.exitCode = ko ? 1 : 0;
