// ============================================================
//  M4 · LA CONDITION QUI SÉPARE LES DEUX MOITIÉS DE
//  `fahrgemeinschaftenRepository.empfangBestaetigen` — 40 contrôles, 40 rangés.
//
//  LA QUESTION (COORD, 15.10.2026) : « la même porte notifie dans 21 cas et pas
//  dans 19, et personne n'a nommé la condition qui sépare les deux moitiés ».
//
//  LA CONDITION, lue dans la source (fahrgemeinschaft/repository.js:1161) :
//    if (fg.fahrer && fg.fahrer.maId && fg.fahrer.maId !== maId)
//      await melde({ an: "ma:" + fg.fahrer.maId, … });
//  L'avis va AU CONDUCTEUR, et seulement quand ce n'est pas lui qui confirme.
//
//  CE QUE CE SCRIPT MESURE, et pourquoi il la vérifie DANS LES DEUX SENS : il
//  compare, pour CHAQUE contrôle NOTIFICATION de cette porte dans la campagne,
//  le `maId` du confirmeur au `fahrer.maId` de la Fahrgemeinschaft du geste. Un
//  critère qui n'explique que les rouges n'explique rien : il faut qu'il
//  explique aussi les verts.
//
//  LE MONDE À LIRE EST CELUI DU JOUR, PAS CELUI DE LA VEILLE. La
//  Fahrgemeinschaft d'un jour naît d'un geste ANTÉRIEUR DU MÊME JOUR : contre
//  l'instantané de la veille, les 19 rendent « aucune Fahrgemeinschaft ce
//  jour-là » et la mesure ne dit plus rien. C'est la même leçon que le rejeu
//  des présumés, et elle se paye deux fois si on l'oublie.
//
//  Lecture seule : aucun geste n'est joué, rien n'est écrit.
// ============================================================
import fs from 'node:fs'; import path from 'node:path';
const LAUF4 = path.resolve(import.meta.dirname, '../..');
const PORTE = 'fahrgemeinschaftenRepository.empfangBestaetigen';

const jours = fs.readdirSync(LAUF4)
  .map((f) => /^SCHNAPPSCHUSS-BANC-(\d{4}-\d{2}-\d{2})\.json$/.exec(f))
  .filter(Boolean).map((m) => m[1]).sort();
const cache = new Map();
/** Le monde DU JOUR (l'instantané que la course a posé à la fin de ce jour). */
function monde(tag) {
  if (!jours.includes(tag)) return null;
  if (!cache.has(tag)) {
    const z = JSON.parse(fs.readFileSync(path.join(LAUF4, `SCHNAPPSCHUSS-BANC-${tag}.json`), 'utf8'));
    cache.set(tag, (z.zustand && z.zustand.mem) || z.mem || {});
  }
  return cache.get(tag);
}
/** Le chantier du geste est un code court (« B01 ») ; le monde porte le nom
 *  entier (« VT2609-B01 Frankfurt ») — c'est l'adaptateur qui les rapproche
 *  (aufrufer.mjs:1299), et on fait comme lui. */
const meme = (a, b) => String(a || '').toLowerCase().includes(String(b || '').toLowerCase());

const lignes = [];
for (const f of fs.readdirSync(LAUF4).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort())
  for (const l of fs.readFileSync(path.join(LAUF4, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.tor !== PORTE) continue;
    const k = (o.kontrollen || []).find((x) => x.kontrolle === 'NOTIFICATION');
    if (!k) continue;
    const tag = o.id.split('|')[0];
    const quelle = o.id.includes('#') ? o.id.split('#').pop() : 'v3';
    let g = null;
    try { g = (JSON.parse(fs.readFileSync(path.join(LAUF4, 'drehbuch', `${tag}.${quelle}.json`), 'utf8')).gesten || [])
      .find((x) => x.id === o.id); } catch { /* le geste peut venir d'un autre lot de Drehbuch */ }
    const e = (g && g.eingabe) || {};
    const mem = monde(tag);
    let cond = 'monde inconnu', conducteur = null;
    if (mem) {
      const liste = [...(((mem['state:fahrgemeinschaften'] || {}).fahrgemeinschaften) || []),
        ...(((mem['state:fahrgemeinschaft'] || {}).fahrgemeinschaften) || [])];
      const kand = liste.filter((x) => x.datum === tag && meme(x.baustelle, e.baustelle));
      const fg = kand[kand.length - 1];
      conducteur = (fg && fg.fahrer && fg.fahrer.maId) || null;
      cond = conducteur == null ? 'FG SANS CONDUCTEUR'
        : conducteur === e.maId ? 'confirmeur = conducteur' : 'confirmeur ≠ conducteur';
    }
    const avis = (k.mesure && Array.isArray(k.mesure.avis)) ? k.mesure.avis.length : null;
    lignes.push({ id: o.id, verdict: k.verdict, avis, confirmeur: e.maId || null, conducteur, cond });
  }

const T = new Map();
for (const x of lignes) {
  const key = `${x.verdict} | avis ${x.avis === null ? '?' : x.avis > 0 ? '>0' : '0'} | ${x.cond}`;
  T.set(key, (T.get(key) || 0) + 1);
}
console.log(`contrôles NOTIFICATION sur ${PORTE} = ${lignes.length}`);
for (const [k, v] of [...T.entries()].sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(4) + '  ' + k);
// La séparation doit être TOTALE : un avis part si et seulement si le
// confirmeur n'est pas le conducteur. Une seule exception et la condition
// nommée est fausse — le code de sortie le dit.
const faux = lignes.filter((x) => (x.avis > 0) !== (x.cond === 'confirmeur ≠ conducteur'));
console.log(faux.length ? `EXCEPTIONS : ${faux.length}` : 'séparation TOTALE, aucune exception');
for (const x of faux.slice(0, 5)) console.log('   ' + x.id + ' · ' + x.cond + ' · avis ' + x.avis);
process.exitCode = faux.length ? 1 : 0;
