// ============================================================
//  M4 · LES CONTRÔLES « CLOSED MONTH » EN ÉCHEC, ET CE QU'ILS ONT VU ÉCRIRE.
//
//  LE CRITÈRE : `mesure.geschrieben` est le champ du contrôle lui-même — la
//  liste des clefs qu'il a vues changer. VIDE, il n'a rien vu changer, et
//  conclure « l'écriture datée de ce mois passe » revient alors à juger
//  l'ABSENCE D'UN REFUS, pas la PRÉSENCE d'une écriture.
//
//  CE QUE CE SCRIPT A MESURÉ LE 15.10.2026 : 88 contrôles CLOSED MONTH en
//  échec, dont 86 avec `geschrieben` VIDE et 2 qui nomment une clef.
//
//  ET LA SECONDE QUESTION, qui ne se déduit d'aucun champ : « ce qui passe,
//  est-il AUTORISÉ à passer ? » Des deux qui nomment une clef, l'une est
//  `zeitbefundRepository.abrechnungNachtragen`, qui EXIGE le mois clos
//  (zeitbefund/repository.js:802) : écrire après la clôture est son métier.
//
//  Lecture seule.
// ============================================================
import fs from 'node:fs'; import path from 'node:path';
const LAUF4 = path.resolve(import.meta.dirname, '../..');
const lignes = [];
for (const f of fs.readdirSync(LAUF4).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort())
  for (const l of fs.readFileSync(path.join(LAUF4, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.verdict !== 'FAIL') continue;
    for (const k of o.kontrollen || []) {
      if (k.kontrolle !== 'CLOSED MONTH' || k.verdict !== 'FAIL') continue;
      const g = (k.mesure || {}).geschrieben;
      lignes.push({ id: o.id, tor: o.tor,
        geschrieben: Array.isArray(g) ? g.length : (g == null ? -1 : 1),
        clefs: Array.isArray(g) ? g.slice(0, 4) : g, motif: k.motif });
    }
  }
const vide = lignes.filter((x) => x.geschrieben === 0);
console.log('contrôles CLOSED MONTH en FAIL          = ' + lignes.length);
console.log('  dont `geschrieben` VIDE (rien écrit)   = ' + vide.length);
console.log('  dont une clef écrite est NOMMÉE        = ' + lignes.filter((x) => x.geschrieben > 0).length);
console.log('  dont le champ est absent               = ' + lignes.filter((x) => x.geschrieben < 0).length);
console.log('--- ceux qui NOMMENT une clef (les seuls à instruire) ---');
for (const x of lignes.filter((y) => y.geschrieben > 0))
  console.log('   ' + x.tor + '  ' + JSON.stringify(x.clefs) + '\n      ' + x.id);
