// ============================================================
//  M4 · LE TRI DU REJEU K2 — chaque FAIL et chaque FEHLER, par porte et par
//  cause, dans l'une des quatre cases que B a nommées (07.11.2026) :
//    A  l'app         · K  l'instrument (banc, lecteur, registre)
//    I  l'incohérence (le Drehbuch dit autre chose que le contrat de l'app)
//    M  le monde      (l'objet ou l'état que le geste suppose n'y est pas)
//
//  CE QU'IL NE FAIT PAS. Il ne juge rien : les causes et leurs défauts
//  viennent de `file-des-defauts.mjs` (`causesDe`, `defautDe`, `DEFAUTS`),
//  dont chaque règle porte sa preuve lue à la source. Ici, seulement la
//  traduction des classes de la file vers les quatre cases, et le rangement
//  d'un geste dans UNE case quand ses causes en portent plusieurs.
//
//  LA TRADUCTION (classe de la file → case) :
//    A, A+C → A · C, TROU → K · DB → I · M → M
//    CONS (conséquence d'une autre cause) et RIEN (contrôle NICHT_SPIELBAR)
//    ne rangent jamais seuls : ils suivent les autres causes du geste.
//  LA CASE D'UN GESTE, quand ses causes en portent plusieurs : A > K > M > I.
//    A d'abord, parce que c'est ce que le rejeu doit apprendre ; K ensuite,
//    parce qu'un instrument faux rend illisible tout le reste ; M avant I,
//    parce qu'un Drehbuch ne se juge pas contre un monde incomplet.
//
//  COMMENT LE JOUER (depuis la racine du dépôt) :
//    node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/tri-rejeu.mjs [--md]
//  Code de sortie nu : 0 = zéro geste sans case. Rien n'est écrit sur disque.
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { causesDe, defautDe, DEFAUTS } from './file-des-defauts.mjs';

const RACINE = path.resolve(import.meta.dirname, '../../../../../..');
const LAUF4 = path.join(RACINE, 'docs/AUTOPILOT/VT2609/LAUF-4');

export const CASE_DE_CLASSE = Object.freeze({ A: 'A', 'A+C': 'A', C: 'K', TROU: 'K', DB: 'I', M: 'M' });
export const ORDRE = Object.freeze(['A', 'K', 'M', 'I']);

/** La case d'un geste : la première de ORDRE que ses défauts portent ; null si aucune. */
export function caseDuGeste(defauts) {
  const cases = new Set(defauts.map((d) => CASE_DE_CLASSE[(DEFAUTS[d] || {}).classe]).filter(Boolean));
  return ORDRE.find((k) => cases.has(k)) || null;
}
/** Le défaut qui donne sa case au geste (le premier, dans l'ordre de la table, de cette case). */
export function defautDirecteur(defauts, k) {
  return defauts.find((d) => CASE_DE_CLASSE[(DEFAUTS[d] || {}).classe] === k) || null;
}

function obtenu(o) {
  const e = o.ergebnis || {};
  if (o.verdict === 'FEHLER') return 'FEHLER : ' + String(o.motif || '').slice(0, 140);
  return `${e.erhalten ?? '?'}${e.motif ? ' (« ' + String(e.motif).slice(0, 80) + ' »)' : ''} · ${String(o.motif || '').slice(0, 140)}`;
}

export function trier() {
  const files = fs.readdirSync(LAUF4).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
  const gestes = [];
  for (const f of files) for (const l of fs.readFileSync(path.join(LAUF4, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.verdict !== 'FAIL' && o.verdict !== 'FEHLER') continue;
    const defauts = [...new Set(causesDe(o).map((c) => defautDe(c, o)).filter(Boolean))];
    const k = caseDuGeste(defauts);
    gestes.push({ o, defauts, k, d: k ? defautDirecteur(defauts, k) : null });
  }
  return gestes;
}

function main() {
  const md = process.argv.includes('--md');
  const gestes = trier();
  const sansCase = gestes.filter((g) => !g.k);
  const parCase = Object.fromEntries(ORDRE.map((k) => [k, 0]));
  for (const g of gestes) if (g.k) parCase[g.k]++;
  const nF = gestes.filter((g) => g.o.verdict === 'FAIL').length, nE = gestes.length - nF;
  // Les grappes : (porte, défaut directeur).
  const grappes = new Map();
  for (const g of gestes) {
    if (!g.k) continue;
    const key = (g.o.tor || '(sans porte)') + ' | ' + g.d;
    const e = grappes.get(key) || { tor: g.o.tor || '(sans porte)', d: g.d, k: g.k, n: 0, fehler: 0, ex: g.o };
    e.n++; if (g.o.verdict === 'FEHLER') e.fehler++;
    grappes.set(key, e);
  }
  const parPorte = new Map();
  for (const g of gestes) parPorte.set(g.o.tor || '(sans porte)', (parPorte.get(g.o.tor || '(sans porte)') || 0) + 1);
  const liste = [...grappes.values()].sort((x, y) => (parPorte.get(y.tor) - parPorte.get(x.tor)) || x.tor.localeCompare(y.tor) || y.n - x.n);
  const out = [];
  out.push(`gestes lus = ${gestes.length} (FAIL ${nF} · FEHLER ${nE})`);
  out.push(`par case   = ${ORDRE.map((k) => `${k} ${parCase[k]}`).join(' · ')}`);
  out.push(`sans case  = ${sansCase.length}`);
  out.push(`grappes    = ${liste.length} (porte × défaut directeur), portes = ${parPorte.size}`);
  if (md) {
    out.push('', '| porte | case | défaut | gestes | lot | exemple : jour · geste · attendu → obtenu |', '|---|---|---|---|---|---|');
    for (const e of liste) {
      const o = e.ex, er = o.ergebnis || {};
      out.push(`| \`${e.tor}\` | **${e.k}** | ${e.d} | ${e.n}${e.fehler ? ` (FEHLER ${e.fehler})` : ''} | ${(DEFAUTS[e.d] || {}).chez || '?'} | ${o.tag} · \`${o.id}\` · ${er.erwartet ?? '?'} → ${obtenu(o).replace(/\|/g, '/')} |`);
    }
  } else {
    for (const e of liste) out.push(`${String(e.n).padStart(5)}  ${e.k}  ${e.tor}  ${e.d}`);
  }
  for (const g of sansCase) out.push('SANS CASE : ' + g.o.id + ' ' + JSON.stringify(g.defauts));
  console.log(out.join('\n'));
  process.exitCode = sansCase.length ? 1 : 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
