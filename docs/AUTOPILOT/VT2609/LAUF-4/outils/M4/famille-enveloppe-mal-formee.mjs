/**
 * M4 · LES GESTES DES PORTES DE LA FAMILLE DE L'ENVELOPPE MAL FORMÉE.
 *
 * LE DÉFAUT, tel que K12 l'a mesuré et tel qu'il faut l'écrire : en
 * `modus: "objet"` le banc appelle la porte avec **UN SEUL argument, l'`eingabe`
 * entière** (`scripts/v10/lauf4/banc/aufrufer.mjs:2322`, `args: [ … ]`). Donc
 *
 *   eingabe `{ n: valeur }` sur `sende(n)`            → `n = { n: valeur }`
 *     l'enveloppe DOUBLE la valeur : la porte reçoit son propre nom de
 *     paramètre comme charge. **C'est le défaut.**
 *   eingabe `{ id, kennzeichen, … }` sur `speichern(fahrzeug)`
 *     → `fahrzeug = { id, kennzeichen, … }` : **arrive CORRECTEMENT.**
 *
 * J'avais cru à une seconde forme, « la charge étalée à plat ». **Elle n'existe
 * pas** : c'est l'appel normal d'une porte à un objet. Correction de K12,
 * vérifiée à la source, et deux portes en sortent.
 *
 * USAGE : node famille-enveloppe-mal-formee.mjs [dossier] [--json <fichier>]
 *   sans dossier : le dossier LAUF-4 de ce dépôt.
 *   La liste des portes est REDÉRIVÉE de `kontrollen.mjs` (`FAKTEN`) à chaque
 *   course : aucune liste écrite à la main ne décide de rien ici.
 */
import fs from 'node:fs';
import path from 'node:path';
import { FAKTEN } from '../../../../../../scripts/v10/lauf4/kontrollen.mjs';

const args = process.argv.slice(2);
const iJson = args.indexOf('--json');
const SORTIE = iJson >= 0 ? args[iJson + 1] : null;
const DOSSIER = (iJson === 0 ? null : args[0]) || path.join(import.meta.dirname, '..', '..');

/**
 * LA LISTE DÉCLARÉE — celle que mes rapports citent. **Elle ne décide de rien** :
 * l'outil REDÉRIVE la famille de `FAKTEN` et **ROUGIT** si les deux divergent.
 * K12 a câblé cette garde avant moi (sa garde ⑳) et sa raison est meilleure que
 * mon impression : **la différence entre un instrument et un rapport est qu'un
 * instrument REFUSE.** Une liste écrite à la main est ce qui a causé mon 36.
 */
export const DECLAREE = Object.freeze([
  'notationRepository.regelnZuruecksetzen',
  'notificationsRepository.markAlleGelesen',
  'notificationsRepository.sende',
  'notificationsRepository.sendeAlle',
  'notificationsRepository.zurueckziehen',
  'notificationsRepository.zurueckziehenAlle',
  'verwaltungRepository.psaBestellungLiefern',
]);

/** Clefs que le banc ajoute pour se mesurer : jamais une charge de la porte. */
const MESURE = new Set(['basis', '_zweitesOnglet']);

/** Combien de fois chaque porte a été appelée en `modus: "objet"` au relevé. */
const MODUS = new Map();
function compterModus(dossier) {
  MODUS.clear();
  let files = [];
  try { files = fs.readdirSync(dossier).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)); } catch { return; }
  for (const f of files) for (const l of fs.readFileSync(path.join(dossier, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.aufruf && o.aufruf.modus === 'objet') MODUS.set(o.tor, (MODUS.get(o.tor) || 0) + 1);
  }
}

/**
 * Les portes de la famille, REDÉRIVÉES : l'enveloppe n'a qu'une clef utile et
 * cette clef porte le nom du paramètre unique de la porte, donc l'appel à un
 * argument la lui passe enveloppée dans son propre nom.
 */
export function familleRedérivée({ tout = false, dossier = DOSSIER } = {}) {
  if (!MODUS.size) compterModus(dossier);
  const out = [];
  for (const [tor, f] of Object.entries(FAKTEN)) {
    const e = f && f.eingabe;
    if (!e || typeof e !== 'object' || Array.isArray(e)) continue;
    const utiles = Object.keys(e).filter((k) => !MESURE.has(k));
    if (utiles.length !== 1) continue;
    const nom = tor.split('.').pop();
    if (!nom) continue;
    const sig = signatureDe(tor, nom);
    // ① Une porte qui DÉSTRUCTURE un objet reçoit l'enveloppe à plat et
    //    correctement : `({ id, … })` n'est pas touchée par le défaut.
    const deconstruit = sig ? /^\s*async\s+\w+\s*\(\s*\{/.test(sig) : null;
    // ② Le défaut est que la porte reçoit SON PROPRE NOM DE PARAMÈTRE comme
    //    charge : `{ n: v }` sur `sende(n)`. Si la clef de l'enveloppe ne
    //    porte pas le nom du paramètre, l'enveloppe EST l'objet attendu
    //    (`{ deltas: … }` sur `regelnSpeichern(r)`, qui lit `r.deltas`).
    const param = sig ? (sig.match(/^\s*async\s+\w+\s*\(\s*([A-Za-z_$][\w$]*)/) || [])[1] : null;
    const memeNom = !!param && param === utiles[0];
    // ③ Et le défaut n'existe qu'à l'appel en `modus: "objet"`.
    const enObjet = (MODUS.get(tor) || 0) > 0;
    const motif = deconstruit === null ? 'signature introuvable'
      : deconstruit ? 'la porte DÉSTRUCTURE un objet : l enveloppe arrive correctement'
      : !memeNom ? ('le paramètre « ' + param + ' » ne porte pas le nom de la clef : l enveloppe EST l objet attendu')
      : !enObjet ? 'jamais appelée en modus « objet » dans ce relevé : non exposée'
      : null;
    out.push({ tor, clef: utiles[0], sig, param,
      retenue: deconstruit === false && memeNom && enObjet, motif });
  }
  return tout ? out : out.filter((x) => x.retenue);
}

let REG = null;
/** La ligne de signature de la porte, corps réel si la citation est une façade. */
export function signatureDe(tor, nom) {
  if (!REG) {
    try {
      const g = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '..', '..', '..', '..', '..', '..', 'src/diagnose/gate-sweep.json'), 'utf8'));
      REG = new Map((g.tore || []).map((t) => [t.porte, t]));
    } catch { REG = new Map(); }
  }
  const z = REG.get(tor); if (!z) return null;
  let a; try { a = fs.readFileSync(path.join(import.meta.dirname, '..', '..', '..', '..', '..', '..', z.datei), 'utf8').split('\n'); } catch { return null; }
  const cite = (a[z.zeile - 1] || '').trim();
  // Façade : la vraie signature est ailleurs dans le même fichier.
  if (/^async\s+\w+\s*\([^)]*\)\s*\{\s*return\s+\w+\.\w+\(/.test(cite)) {
    for (let i = 0; i < a.length; i++) {
      if (i + 1 === z.zeile) continue;
      const l = a[i];
      if (new RegExp('^\\s*async\\s+' + nom + '\\s*\\(').test(l)
        && !/\{\s*return\s+\w+\.\w+\(/.test(l)) return l.trim();
    }
    return cite;
  }
  return cite;
}

function main() {
  const tous = familleRedérivée({ tout: true });
  const famille = tous.filter((x) => x.retenue);
  const portes = new Set(famille.map((x) => x.tor));
  const files = fs.readdirSync(DOSSIER).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
  if (!files.length) { console.log('AUCUN BEWEIS-BANC-<jour>.jsonl dans ' + DOSSIER); process.exitCode = 1; return; }
  const out = [];
  for (const f of files) for (const l of fs.readFileSync(path.join(DOSSIER, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (!portes.has(o.tor)) continue;
    out.push({ id: o.id, tor: o.tor, verdict: o.verdict, quelle: o.quelle,
      modus: o.aufruf && o.aufruf.modus, erhalten: o.ergebnis && o.ergebnis.erhalten });
  }
  console.log('dossier                        = ' + DOSSIER);
  console.log('candidates (une clef utile)    = ' + tous.length);
  console.log('RETENUES (paramètre nu)        = ' + famille.length);
  for (const x of famille) console.log('   ✔ ' + x.tor + '  « ' + x.clef + ' »\n       ' + (x.sig || '(signature introuvable)').slice(0, 92));
  for (const x of tous.filter((y) => !y.retenue))
    console.log('   ✘ ' + x.tor + '  « ' + x.clef + ' » — ' + x.motif + '\n       ' + (x.sig || '').slice(0, 92));
  const parQuelle = new Map();
  for (const r of out) parQuelle.set(r.quelle, (parQuelle.get(r.quelle) || 0) + 1);
  console.log('gestes de ces portes au relevé = ' + out.length);
  for (const [k, v] of [...parQuelle].sort((a, b) => b[1] - a[1])) console.log('   ' + String(v).padStart(4) + '  ' + k);
  const kontrolle = out.filter((r) => r.quelle === 'kontrolle');
  console.log('posés par le banc (#kontrolle) = ' + kontrolle.length
    + '  FAIL=' + kontrolle.filter((r) => r.verdict === 'FAIL').length
    + '  PASS=' + kontrolle.filter((r) => r.verdict === 'PASS').length);
  console.log('--- les verts, nommés ---');
  for (const r of kontrolle.filter((x) => x.verdict === 'PASS').sort((a, b) => a.id.localeCompare(b.id)))
    console.log('   ' + r.id);
  if (SORTIE) { fs.writeFileSync(SORTIE, JSON.stringify(out, null, 1)); console.log('relevé écrit dans ' + SORTIE); }

  // ---- LE ROUGE : la liste déclarée contre la liste redérivée ----------
  const red = new Set(famille.map((x) => x.tor));
  const dec = new Set(DECLAREE);
  const enTrop = [...dec].filter((t) => !red.has(t));
  const manquantes = [...red].filter((t) => !dec.has(t));
  if (enTrop.length || manquantes.length) {
    console.log('\n*** ROUGE — LA LISTE DÉCLARÉE A DÉRIVÉ DE LA SOURCE ***');
    for (const t of enTrop) console.log('   déclarée et NON redérivée : ' + t);
    for (const t of manquantes) console.log('   redérivée et NON déclarée : ' + t);
    console.log('Corrige DECLAREE dans cet outil, et les rapports qui la citent.');
    process.exitCode = 1;
    return;
  }
  console.log('\nVERT — la liste déclarée est exactement la liste redérivée (' + red.size + ' portes).');
}
if (import.meta.filename === process.argv[1]) main();
