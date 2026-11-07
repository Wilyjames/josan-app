// ============================================================
//  M4 · LA FILE DES DÉFAUTS — l'outil qui range CHAQUE geste FAIL du banc.
//
//  POURQUOI UN OUTIL ET PAS UNE LISTE À LA MAIN. Le banc a rendu 2 579 gestes
//  FAIL sur les 28 jours. Un geste FAIL n'a pas une cause : il en a de une à
//  huit (un contrôle en échec, une issue qui ne tient pas, une lecture qui ne
//  trouve rien). Rangé à la main, l'un des 2 579 se perd, et c'est toujours
//  celui qui portait de l'argent. L'outil lit les 28 `BEWEIS-BANC-*.jsonl`,
//  éclate chaque geste en CAUSES, donne à chaque cause son défaut (`D-…`), et
//  rend la liste des gestes dont une cause N'A PAS de défaut : c'est ce
//  nombre-là — et lui seul — qui doit tomber à zéro.
//
//  CE QU'IL NE FAIT PAS. Il ne juge rien. Les verdicts vivent dans la table
//  DEFAUTS ci-dessous, chacun avec sa preuve, et c'est M4 qui les écrit après
//  les avoir mesurés. L'outil ne fait que l'arithmétique et le rangement.
//
//  COMMENT LE JOUER (depuis la racine du dépôt) :
//    node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs
//  Il écrit `BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl` (une ligne par geste FAIL) et
//  dit au code de sortie nu s'il reste un geste non rangé (0 = zéro reste).
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
// LA CITATION DOIT POINTER LE CORPS, PAS LA FAÇADE. Mesuré par la seconde
// fenêtre M4 et repris ici sur ordre de COORD (15.10) : sur mes 62 citations,
// **19 (30,6 %, 54 gestes-défauts) tombaient sur une FAÇADE** —
// `async X(a) { return kv.X(a); }` — et le lot qui l'ouvre lit une délégation
// d'une ligne, ne voit AUCUNE garde, et conclut honnêtement que la porte n'en a
// pas. C'est le mécanisme exact par lequel une file juste produit un travail
// faux. Le corps est retrouvé pour les 19, dans le même fichier.
// `citations-facade.mjs` est l'outil de l'autre fenêtre, importé tel quel :
// `facadeLongue` reconnaît aussi la façade de DOUZE lignes (le piège de
// `belegPruefen`, citée :2534, corps :1536, mille lignes plus haut).
import { corpsDe, facadeLongue } from './citations-facade.mjs';


const RACINE = path.resolve(import.meta.dirname, '../../../../../..');
const LAUF4 = path.join(RACINE, 'docs/AUTOPILOT/VT2609/LAUF-4');

// ---- 1. LES CAUSES D'UN GESTE FAIL ------------------------------------
// Un geste FAIL porte : les contrôles du Gate Sweep en échec, l'issue qui ne
// tient pas (`ergebnis.erwartet` ≠ `ergebnis.erhalten`), les lectures d'écran
// qui ne trouvent pas, les valeurs qui ne collent pas. Si rien de tout cela,
// le motif du geste est la cause.
export function causesDe(o) {
  const erg = o.ergebnis || {};
  const accepte = erg.erhalten === 'ok';
  const tor = o.tor || '(sans porte)';
  // Un geste FEHLER n'a qu'une cause : l'exécuteur n'a pas pu le jouer (07.11).
  if (o.verdict === 'FEHLER') return [{ typ: 'FEHLER', fam: '-', accepte, motif: o.motif, tor }];
  const cs = [];
  // IL Y A TROIS VERDICTS DE CONTRÔLE, PAS DEUX. Mesuré sur les 2 579 gestes
  // FAIL : 1 226 `FAIL`, 2 874 `NICHT_SPIELBAR`, 3 351 `PASS`. `NICHT_SPIELBAR`
  // est le mot par lequel l'exécuteur dit LUI-MÊME qu'il n'a rien pu éprouver :
  // il ne rend pas le geste rouge et il n'y a RIEN à corriger. La première
  // version de cet outil les comptait avec les `FAIL`, ce qui gonflait son
  // premier poste de plus du double. Ils restent comptés — les perdre
  // cacherait ce que l'exécuteur a renoncé à mesurer — mais sous leur propre
  // nom (`D-CONTROLE-INJOUABLE`, classe RIEN), jamais mêlés à un défaut.
  // (Forme reprise de la seconde fenêtre M4, session …Nt2EGb : la nommer vaut
  // mieux que la laisser tomber, et c'est sa trouvaille.)
  for (const k of (o.kontrollen || [])) if (k.verdict !== 'PASS')
    cs.push({ typ: 'KONTROLLE', fam: k.kontrolle, verdict: k.verdict, accepte, motif: k.motif, mesure: k.mesure, tor });
  if (erg.erwartet != null && erg.erhalten != null && erg.erwartet !== erg.erhalten)
    cs.push({ typ: 'ISSUE', fam: erg.erwartet + '->' + erg.erhalten, accepte, motif: erg.motif, motifErwartet: erg.motifErwartet, modus: (o.aufruf || {}).modus, tor });
  for (const x of (o.lesen || [])) if (x.ok === false)
    cs.push({ typ: 'LESEN', fam: (x.schirm || '?') + '#' + (x.anker || '?'), accepte, motif: x.motif || (x.balisage || {}).motif, balisage: x.balisage, soll: x.soll, tor });
  for (const x of (o.werte || [])) if (x.ok === false)
    cs.push({ typ: 'WERTE', fam: String(x.was), accepte, motif: x.motif, tor });
  // 07.11.2026 (rejeu K2) — UN CONTRÔLE INJOUABLE N'EXPLIQUE PAS UN ROUGE.
  //  Mesuré : 50 gestes FAIL ne portaient QUE des contrôles NICHT_SPIELBAR, et
  //  la file les disait « rangés » (D-CONTROLE-INJOUABLE, classe RIEN) alors
  //  que la raison du rouge — le motif du geste, « refus attendu pour X,
  //  obtenu Y » — n'était rangée nulle part. Le motif devient alors une cause.
  if (!cs.some((c) => !(c.typ === 'KONTROLLE' && c.verdict !== 'FAIL')))
    cs.push({ typ: 'AUTRE', fam: '-', accepte, motif: o.motif, modus: (o.aufruf || {}).modus, tor });
  return cs;
}

// ---- 2. LE RANGEMENT : une cause → un défaut de la table ---------------
const a = (s) => String(s == null ? '' : s);
// LES PORTES « EXPOSÉES » — mesure de K8, pas de M4 (voir portes-exposees-K8.json) :
// leur DÉCLARATION prend deux arguments ou plus et le banc les appelle avec un
// objet unique. Le refus qu'elles rendent alors est un refus que le banc a
// écrit lui-même. Une porte qui prend UN objet tombe en `modus: objet` à bon
// droit : elle n'est pas dans cette liste.
const EXPOSEES = new Set(JSON.parse(
  fs.readFileSync(path.join(import.meta.dirname, 'portes-exposees-K8.json'), 'utf8')).portes);
// Une attente de lecture qui décrit une ABSENCE, ou l'état d'avant le geste.
const NEGATIF = /^(aucun|aucune|kein|keine|nichts|rien|pas de|niemand|l'état d'avant|unverändert|unveraendert)/i;
// 07.11.2026 (M4, verdict C.rel-m4 T1) — LA RECETTE D'INVERSE SE LIT AU DREHBUCH.
//  Deux règles RÜCKWEG jugeaient sur le seul motif ; elles doivent voir la
//  recette que le geste a écrite (`kontrollParameter.RÜCKWEG`), sinon un vrai
//  défaut d'app (une porte inverse qui perd l'objet, un droit cassé) passerait
//  pour une recette fausse. Lue paresseusement, une fois.
let RECETTES = null;
function recetteRueckweg(id) {
  if (!RECETTES) {
    RECETTES = new Map();
    const dir = path.join(LAUF4, 'drehbuch');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      for (const g of j.gesten || []) if (g && g.id && g.kontrollParameter && g.kontrollParameter['RÜCKWEG']) RECETTES.set(g.id, g.kontrollParameter['RÜCKWEG']);
    }
  }
  return RECETTES.get(id) || null;
}
// ---- LES PREUVES LUES À LA SOURCE (07.11.2026, rejeu K2) ----------------
//  Chaque règle nouvelle ne range que sur une preuve relue à chaque course ;
//  `quellen.<nom>` la remplace dans les bancs.
const lireSource = (rel) => { try { return fs.readFileSync(path.join(RACINE, rel), 'utf8'); } catch { return ''; } };
const lire = (rel) => { try { return fs.readFileSync(path.join(RACINE, rel), 'utf8'); } catch { return ''; } };
// La porte dont l'avis est gardé par l'envoi du plan : sa garde est relue.
const AVIS_APRES_ENVOI = Object.freeze({ 'durchfuehrungRepository.setzen': 'src/modules/durchfuehrung/repository.js' });
function avisGardeParEnvoi(tor, quellen) {
  if ('avisGardeParEnvoi' in quellen) return !!quellen.avisGardeParEnvoi;
  // `quellen.texte` : le texte d'un fichier de source, donné par le banc.
  const lire = (rel) => (quellen.texte && rel in quellen.texte ? quellen.texte[rel] : lireSource(rel));
  const f = AVIS_APRES_ENVOI[tor];
  return !!f && /glockeFuerMaGesendet\(\{[^}]*waState: await sGet\("state:wa"/.test(lire(f))
    // … et la garde elle-même, ses DEUX branches relues (verdict C.rel-m4) :
    && /if \(\(waState \|\| \{\}\)\[wKey\(tag, name\)\]\) return true;/.test(lire('src/modules/einsatzsteuerung/planSenden.js'))
    && /return berlinTagPlus\(isoDay\(mo\), 6\) < \(heute \|\| heuteIso\(\)\);/.test(lire('src/modules/einsatzsteuerung/planSenden.js'));
}
// Le dimanche de la semaine de la Schicht (AAAA-MM-JJ) : `aufruf.objekt.woche`
// (« 23.11-29.11.26 »), sinon la date de l'entrée ; null si illisible.
export function finDeSemaine(o) {
  const w = a(((o.aufruf || {}).objekt || {}).woche).match(/^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$/);
  if (w) return `20${w[3]}-${w[2]}-${w[1]}`;
  const d = a((((o.gespielt || {}).eingabeRoh) || {}).datum).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!d) return null;
  const t = new Date(Date.UTC(+d[1], +d[2] - 1, +d[3]));
  t.setUTCDate(t.getUTCDate() + ((7 - t.getUTCDay()) % 7));
  return t.toISOString().slice(0, 10);
}
// L'envoi du plan au monde du jour : `demo:state:wa` de l'instantané.
const WA = new Map();
function planGesendet(tag, quellen) {
  if ('planGesendet' in quellen) return !!quellen.planGesendet;
  if (!WA.has(tag)) {
    let v = null;
    try {
      const j = JSON.parse(fs.readFileSync(path.join(LAUF4, `SCHNAPPSCHUSS-BANC-${tag}.json`), 'utf8'));
      const wa = ((j.zustand || {}).mem || {})['demo:state:wa'];
      v = !!wa && typeof wa === 'object' && Object.keys(wa).length > 0;
    } catch { v = true; }   // sans instantané, rien ne prouve l'absence : la règle ne range pas
    WA.set(tag, v);
  }
  return WA.get(tag);
}
// Le résolveur a-t-il une règle pour la porte (`<methode>:` dans gabarit-aufloesen.mjs) ?
function gabaritSansRegle(tor, quellen) {
  if ('gabaritSansRegle' in quellen) return !!quellen.gabaritSansRegle;
  const meth = a(tor).split('.')[1];
  return !!meth && !new RegExp('\\b' + meth + ':').test(lire('scripts/v10/lauf4/gabarit-aufloesen.mjs'));
}
// L'id manque-t-il à l'instantané de la veille (le dernier avant le jour joué) ?
function objetAbsentDeLaVeille(id, tag, quellen) {
  if ('objetAbsent' in quellen) return !!quellen.objetAbsent;
  const veille = fs.readdirSync(LAUF4).filter((f) => /^SCHNAPPSCHUSS-BANC-\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => f.slice(19, 29)).filter((d) => d < a(tag)).sort().pop();
  if (!veille) return false;
  return !lire(`docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-${veille}.json`).includes(JSON.stringify(id).slice(1, -1));
}
// Les fichiers de l'app qui portent `data-anker="<anker>"`.
let ANKER = null;
function ankerOrte(anker, quellen) {
  if ('ankerOrte' in quellen) return quellen.ankerOrte;
  if (!anker) return [];
  if (!ANKER) {
    ANKER = new Map();
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== '__tests__' && e.name !== 'diagnose') walk(p); }
      else if (/\.(jsx?|mjs)$/.test(e.name)) for (const x of fs.readFileSync(p, 'utf8').matchAll(/data-anker="([^"]+)"/g)) {
        const rel = path.relative(RACINE, p); const l = ANKER.get(x[1]) || []; if (!l.includes(rel)) l.push(rel); ANKER.set(x[1], l);
      } } };
    walk(path.join(RACINE, 'src'));
  }
  return ANKER.get(anker) || [];
}
// La phase « freigegeben » d'une Anfrage « angenommen » (kraftstoff/logic.js).
function phaseKraftstoffFreigegeben(quellen) {
  if ('phaseKraftstoff' in quellen) return !!quellen.phaseKraftstoff;
  return /case "angenommen":\s*\n\s*case "ausgezahlt":\s*return "freigegeben";/.test(lire('src/modules/kraftstoff/logic.js'));
}
// Une porte que le Gate Sweep ne connaît pas : vit-elle au SERVEUR (fonction
// Supabase), ou NULLE PART dans l'app (hors des relevés de diagnostic) ?
function porteAilleurs(tor, quellen) {
  if ('porteAilleurs' in quellen) return quellen.porteAilleurs;
  const [mod, meth] = a(tor).split('.');
  if (!mod || !meth) return null;
  if (fs.existsSync(path.join(RACINE, 'supabase/functions', mod))) return 'serveur';
  let trouve = false;
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (trouve) return; const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== '__tests__' && e.name !== 'diagnose') walk(p); }
    else if (/\.(jsx?|mjs)$/.test(e.name) && fs.readFileSync(p, 'utf8').includes(meth)) trouve = true; } };
  walk(path.join(RACINE, 'src'));
  return trouve ? null : 'nulle-part';
}
/** `quellen.recette` : la recette d'inverse du geste, donnée par l'appelant (banc) ; sinon lue au Drehbuch. */
export function defautDe(c, o, quellen = {}) {
  const m = a(c.motif), me = a(c.motifErwartet);
  // 07.11.2026 (rejeu K2) — LE REGISTRE RANGE LA PORTE EN LECTURE (« L ») ET
  //  LE BANC LA VOIT ÉCRIRE : les ONZE contrôles du geste le disent d'une même
  //  voix (dispoGruppeRepository.stumm). C'est le rang du registre qui est
  //  faux, pas la porte. Avant toute règle de famille : IDEMPOTENCE, GOOD
  //  ACTOR ou WRONG ACTOR prendraient sinon ce motif pour le leur.
  if (c.typ === 'KONTROLLE' && /^la porte rangée « L » \(lecture\) ÉCRIT : /.test(m)) return 'D-REGISTRE-LECTURE-QUI-ECRIT';
  // Les contrôles joués sur un geste que la porte a REFUSÉ : rien n'a été
  // écrit, donc le contrôle juge le vide. Deux exceptions nommées, qui ne
  // sont pas du vide et se rangent ailleurs.
  // GOOD ACTOR POSE L'INVERSE DE WRONG ACTOR, et les deux règles ci-dessous le
  // lui doivent. Le registre nomme un BON ACTEUR, et il doit être ACCEPTÉ : le
  // contrôle échoue donc, par construction, sur un geste REFUSÉ. « Un contrôle
  // en échec sur un refus juge le vide » vaut pour ceux qui cherchent CE QUI A
  // ÉTÉ ÉCRIT (AUDIT, NOTIFICATION, CLOSED MONTH, IDEMPOTENCE) ; GOOD ACTOR
  // regarde SI LE GESTE A ÉTÉ ACCEPTÉ — le refus n'est pas l'absence de sa
  // mesure, c'est SA mesure. Le ranger en D-CONTROLE-SUR-REFUS l'enterrait.
  // (Instruit le 14.10.2026 sur demande de la coordination, fenêtre …Nt2EGb.)
  if (c.typ === 'KONTROLLE' && c.fam === 'GOOD ACTOR' && c.verdict === 'FAIL')
    return (/ohne Rolle/.test(m) || !/Keine Berechtigung: Rolle/.test(m))
      ? 'D-GOOD-ACTOR-SANS-ROLE' : 'D-REGISTRE-BON-ACTEUR';

  // STALE VERSION/CAS : 189 causes, ZÉRO FAIL. La famille entière est hors
  // d'atteinte du banc, et c'est la SOURCE qui le dit : le refus de collision
  // vit derrière `if(!DEMO && istTeamModus() && …)` (src/lib/storage.js:682, la
  // ligne que le contrôle cite est la 691) et le bac à sable pose
  // `setDemo(true)` (banc/sandkasten.mjs:69). Ce n'est pas un défaut : c'est un
  // TROU DE COUVERTURE, et le confondre avec « injouable » le ferait disparaître.
  if (c.typ === 'KONTROLLE' && c.fam === 'STALE VERSION/CAS') return 'D-STALE-VERSION-HORS-BANC';

  if (c.typ === 'KONTROLLE' && c.verdict !== 'FAIL') return 'D-CONTROLE-INJOUABLE';
  if (c.typ === 'KONTROLLE' && !c.accepte) {
    const mes = c.mesure || {};
    if (c.fam === 'WRONG ACTOR' && mes.ergebnis === 'ok') return 'D-TORBEREICH';
    if (c.fam === 'CLOSED MONTH' && /M2 affirmé, mais la porte juge l'écriture et la refuse/.test(m)) return 'D-REGISTRE-M2';
    return 'D-CONTROLE-SUR-REFUS';
  }
  // Le MOTIF du refus ne tient pas : la porte a bien refusé, mais pas pour la
  // raison que le geste nomme.
  if (c.typ === 'AUTRE' && /^refus attendu pour/.test(m))
    return EXPOSEES.has(c.tor) ? 'D-APPEL-PAR-OBJET' : 'D-MOTIF-DE-REFUS';
  if (c.typ === 'ISSUE') {
    if (c.fam === 'refus->ok' && /nicht schreiben/.test(me)) {
      const lrr = (o.kontrollen || []).find((k) => k.kontrolle === 'LIVE RIGHT REMOVED');
      if (lrr && lrr.verdict === 'FAIL') return 'D-TORBEREICH';
      return 'D-DREHBUCH-RECHT-ENTZOGEN';
    }
    // 07.11.2026 (M4, course 10) — LE MÊME CAS, CHEZ UNE PORTE À REFUS SILENCIEUX.
    //  Cinq gestes |recht-entzogen| attendent « Keine Berechtigung … nicht
    //  schreiben » et obtiennent `still` : le geste joue AVEC le droit (seul son
    //  contrôle le retire), et ces portes refusent EN SE TAISANT, ce que
    //  LIVE RIGHT REMOVED juge et passe (« refus silencieux, sa doctrine
    //  écrite »). Le droit EST retiré (rechte.mjs) et la porte s'est TUE : c'est
    //  son contrat. L'attente juste est « still », pas « ok » (correction du
    //  verdict C.rel-m4 T1 : « ok » ferait rougir le rejeu). D'où un nom à part,
    //  parce que le remède diffère de D-DREHBUCH-RECHT-ENTZOGEN.
    if (c.fam === 'refus->still' && /nicht schreiben/.test(me)) {
      const lrr = (o.kontrollen || []).find((k) => k.kontrolle === 'LIVE RIGHT REMOVED');
      if (lrr && lrr.verdict === 'FAIL') return 'D-TORBEREICH';
      return 'D-DREHBUCH-REFUS-SILENCIEUX';
    }
  }
  // 07.11.2026 (M4) — « refus introuvable dans la source » est le libellé de K4
  //  quand la fiche ne cite pas la phrase. Le joueur (`spieler.mjs:342-345`) le
  //  lit TOUJOURS comme un essai de motif manquant ; sur un geste |monat-zu|, la
  //  porte refuse pour le mois clos, et elle a raison. C'est la lecture du
  //  joueur qui est fausse.
  // 07.11.2026 (rejeu K2) — LA GARDE DU MOTIF N'EST PAS ATTEINTE. La porte
  //  refuse sur une garde d'ÉTAT qui la précède (objet introuvable, déjà
  //  repris, mois pas clos) : l'essai « sans motif » se joue sur un objet qui
  //  n'est pas dans l'état où la porte demande le motif. Le refus est juste ;
  //  c'est l'essai qu'il faut poser sur le bon objet. (Le cas du mois clos
  //  |monat-zu| est rangé juste après, sous son nom.)
  //  (verdict C.rel-m4, mineur 1) « nicht gefunden » n'est un essai mal posé
  //  que sur PREUVE que l'objet manque au monde : un id littéral absent de
  //  l'instantané de la veille. Un gabarit « {…} » que le résolveur ne sait
  //  pas lire (aucune règle pour la porte) arrive tel quel à la porte : c'est
  //  l'instrument. Sinon, l'app a peut-être perdu l'objet : NON RANGÉ.
  if (c.typ === 'AUTRE' && /^refus attendu sur le motif manquant, obtenu un refus qui n'en parle pas : « .*nicht gefunden/.test(m)
    && !/\|monat-zu\|/.test(a(o.id))) {
    const id = a((((o.gespielt || {}).eingabeRoh) || {}).id);
    if (/^\{.*\}$/.test(id)) return gabaritSansRegle(c.tor, quellen) ? 'D-GABARIT-SANS-REGLE' : null;
    return id && objetAbsentDeLaVeille(id, o.tag, quellen) ? 'D-ESSAI-MOTIF-ETAT-PREALABLE' : null;
  }
  if (c.typ === 'AUTRE' && /^refus attendu sur le motif manquant, obtenu un refus qui n'en parle pas : « .*(bereits zurück|bereits zurückgenommen|ist nicht geschlossen)/.test(m)
    && !/\|monat-zu\|/.test(a(o.id))) return 'D-ESSAI-MOTIF-ETAT-PREALABLE';
  if (c.typ === 'AUTRE' && /^refus attendu sur le motif manquant/.test(m)
    && /\|monat-zu\|/.test(a(o.id)) && /geschlossen/i.test(m)) return 'D-MOTIF-FANTOME-MOIS-CLOS';
  // Les LECTURES d'écran. L'ordre compte : le motif dit POURQUOI la lecture a
  // échoué, et le balisage n'est regardé qu'en dernier.
  if (c.typ === 'LESEN') {
    const z = a((c.soll || {}).zustand), w = a((c.soll || {}).wert);
    // Une attente NÉGATIVE (« aucun avis de ce geste ») ne se cherche pas comme
    // un état : le lecteur ne sait pas juger une absence.
    if (NEGATIF.test(z) || NEGATIF.test(w)) return 'D-LECTURE-NEGATION';
    // La porte a refusé alors que le geste attendait qu'elle accepte : la
    // lecture ne trouve rien PARCE QUE le geste n'a pas eu lieu. Conséquence,
    // pas défaut : elle se corrige avec l'issue du même geste.
    if (!c.accepte && (o.ergebnis || {}).erwartet !== (o.ergebnis || {}).erhalten) return 'D-LECTURE-SUITE-DU-REFUS';
    // 07.11.2026 (rejeu K2) — sur la journée du Mitarbeiter, l'ancre de SA demande de Kraftstoff
    //  est relue sur la SCHICHT : la valeur lue est l'horaire (« 13:00-19:00 »)
    //  et le statut celui de la Bestätigung. Le lecteur lit un autre objet.
    if (/kraftstoff/.test(a(c.fam).split('#')[1] || '') && /^statut lu « offen », attendu « freigegeben »$/.test(m)) return 'D-LECTEUR-HEUTE-SCHICHT';
    if (/^statut lu « offen », attendu « (bestätigt|durchgeführt|freigegeben) »$/.test(m)) return 'D-SEMAINE-DU-MONDE';
    // 07.11.2026 (rejeu K2) — « absente du composant » n'est un défaut d'app
    //  que si l'ancre n'est NULLE PART dans l'app. Mesuré : `wochenplan.besetzung`
    //  vit à `App.jsx:6721` (le Wochenplan de l'Einsatzleitung) et le banc rend
    //  pour l'écran « plan » la pièce du Mitarbeiter, `SchichtBestaetigung`
    //  (`banc/schirme.mjs:110-115`). L'ancre manque au composant rendu, pas à
    //  l'app : c'est le banc qui rend le mauvais écran.
    if (/« .* » absente de /.test(m)) {
      const anker = a(c.fam).split('#').slice(1).join('#');
      const orte = ankerOrte(anker, quellen);
      const komp = a((c.balisage || {}).komponente);
      if (orte.length && !orte.some((x) => x.includes('/' + komp + '.'))) return 'D-BANC-MAUVAIS-COMPOSANT';
      return 'D-ANCRE-ABSENTE';
    }
    // 07.11.2026 (rejeu K2) — LE LEITSTAND MONTRE LA PHASE, LE LECTEUR LIT LE
    //  CODE. L'écran range une Anfrage « angenommen » sous la phase
    //  « freigegeben » (`kraftstoff/logic.js:783-784`, `transaktionsPhase`,
    //  lue par `LeitstandBelege.jsx:416`) ; `LESER.fuel` ne rend que le code
    //  du magasin (`banc/leser.mjs:538`). Le mot du Drehbuch est celui de
    //  l'écran : c'est le lecteur qui ne connaît pas la phase. Preuve relue
    //  dans la source à chaque course (`phaseKraftstoffFreigegeben`).
    if (phaseKraftstoffFreigegeben(quellen)
      && (/aucune ne porte « freigegeben » \(états vus : [^)]*\bangenommen\b/.test(m)
        || /^statut lu « angenommen », attendu « freigegeben »$/.test(m))) return 'D-LECTEUR-PHASE-KRAFTSTOFF';
    if (/^(aucune ligne au|0 ligne\(s\) au)|n'existe pas au plan|^aucune Schicht de /.test(m)) return 'D-MONDE-SANS-LA-LIGNE';
    if (/aucun maId dans le geste|ne peut pas etre interroge|désigné par le geste|aucun Mitarbeiter « | de undefined /.test(m)) return 'D-GESTE-SANS-CLEF';
    if (/\(états vus : /.test(m)) return 'D-MOT-D-ETAT';
    if (/\(montants vus : |aucun montant sur ces lignes/.test(m)) return 'D-MONTANT-LU';
    if ((c.balisage || {}).gerendert === false) return 'D-ECRAN-NON-RENDU';
    if (/^valeur lue |ligne\(s\) au .*, aucune ne porte /.test(m)) return 'D-VALEUR-ABSENTE';
    return null;
  }
  // Une VALEUR du geste qui ne se retrouve pas : même partage que les lectures.
  if (c.typ === 'WERTE') {
    if (!c.accepte && (o.ergebnis || {}).erwartet !== (o.ergebnis || {}).erhalten) return 'D-LECTURE-SUITE-DU-REFUS';
    return 'D-VALEUR-ABSENTE';
  }
  if (c.typ === 'ISSUE') {
    // LA PORTE LÈVE AU LIEU DE REFUSER — avant tout le reste, parce qu'une
    // TypeError est un fait de l'app même quand c'est l'appel du banc qui la
    // déclenche : l'écran passe toujours un objet, donc ce n'est PAS prouvé en
    // production, mais le trou est réel et se bouche d'une ligne. Trouvaille de
    // la seconde fenêtre M4 (session …Nt2EGb), reprise telle quelle.
    if (/is not a function|Cannot destructure|Cannot read propert|Cannot convert|of undefined|of null/.test(m)) return 'D-PORTE-CASSE-A-VIDE';
    // Une porte EXPOSÉE appelée par objet : le refus (ou le vert) vient de la
    // forme de l'appel, pas du corps de la porte. Mesure de K8.
    if (c.modus === 'objet' && EXPOSEES.has(c.tor)) return 'D-APPEL-PAR-OBJET';
    if (c.fam === 'ok->refus') {
      if (/(inzwischen geändert|neu laden|neue Fassung|veraltet)/i.test(m)) return 'D-VERSION-PERIMEE';
      if (/(ist geschlossen|geschlossen\.)/i.test(m)) return 'D-MOIS-CLOS-REFUSE';
      return 'D-DREHBUCH-ENTREE-REFUSEE';
    }
    if (c.fam === 'refus->ok') return 'D-DREHBUCH-REFUS-ATTENDU-SANS-CAUSE';
  }
  if (c.typ === 'KONTROLLE' && c.accepte) {
    if (c.fam === 'DOUBLE CLICK' || c.fam === 'IDEMPOTENCE') {
      // Les cinq causes de RAPPORTS/M4-DOUBLE-CLICK.md et M4-IDEMPOTENCE.md.
      // Elles n'ont NI la même classe NI le même propriétaire : les garder sous
      // un seul nom enverrait à D* 157 cas qui sont du bruit de banc.
      if (c.tor === 'bestaetigungRepository.antwort') return 'D-AVIS-SANS-IDENTITE';
      if (c.tor === 'sonstigeAntraegeRepository.checkinBuchen') return 'D-LANGUE-D-ECRAN';
      if (c.tor === 'bueroRepository.eintragen') return 'D-IDEM-SANS-GARDE';
      if (PORTES_IDEM.has(c.tor)) return 'D-IDEM-PATRON';
      // LE TRANSPORT N'EST PAS UNE PORTE MÉTIER. Appelé deux fois SANS `id`,
      // `notificationsRepository.sende` empile — et il DOIT empiler : un avis
      // sans `id` est un avis NOUVEAU. La maison tient déjà la réémission à
      // l'identique, et elle l'a mesurée en production le 08.08 (`state:notifv2`
      // de la version 18 à la 27 en ouvrant une page) :
      //   `if (n && n.id) { … if (meldungUnveraendert(vorhanden, neu)) return
      //    vorhanden; }`  (`notifications/repository.js:277-281`)
      // Le doublon appartient donc à la porte APPELANTE qui peut rejouer et
      // n'envoie pas d'`id` — jamais au transport. Décision de COORD du 15.10
      // sur la recommandation de D1 ; le constat est repointé, pas élargi :
      // donner un `id` à tous les appels en aveugle toucherait quatre lots.
      if (c.tor === 'notificationsRepository.sende') return 'D-TRANSPORT-SANS-ID';
      if (PORTES_AVIS_AUTRES.has(c.tor)) return 'D-AVIS-SANS-IDENTITE-AUTRES';
      return 'D-IDEM-CREATION';
    }
    if (c.fam === 'AUDIT' && c.tor === 'planungRepository.writeWeekZusammengefuehrt') return 'D-AUDIT-FUSION';
    if (c.fam === 'AUDIT' && / au nom de /.test(m)) return 'D-AUDIT-LIBELLE';
    if (c.fam === 'NOTIFICATION' && /un refus a fait partir un avis/.test(m)) return 'D-NOTIF-ERWARTET';
    if (c.fam === 'LIVE RIGHT REMOVED') return 'D-TORBEREICH';
    if (c.fam === 'WRONG ACTOR') return 'D-TORBEREICH';
    // ① LES CONTRÔLES QUI SE DÉCLARENT SANS OBJET, ET RENDENT FAIL QUAND MÊME.
    // Le geste a été accepté mais n'a rien écrit ; ou l'essai du registre n'est
    // pas écrit ; ou le contrôle dit lui-même qu'il ne s'applique pas. Dans les
    // trois cas il n'a rien mesuré. « Le geste n'écrit rien » n'est JAMAIS la
    // seule cause d'un geste FAIL (mesuré : 0 sur 105) : la vraie question
    // voyage toujours avec une autre cause du même geste.
    if (/n'ecrit rien dans l'etat/.test(m)) return 'D-CONTROLE-SANS-ACTE';
    if (/essai propre au code à écrire|n'écrit pas elle-même au journal|le geste est lui-même un refus attendu/.test(m)) return 'D-ESSAI-A-ECRIRE';
    if (/la version du magasin est inerte|ne se clôt pas au banc/.test(m)) return 'D-BANC-SANS-LE-VERROU';
    if (c.fam === 'RÜCKWEG' && /le geste inverse se nomme dans kontrollParameter/.test(m)) return 'D-RUECKWEG-SANS-PARAMETRE';
    if (c.fam === 'MISSING REASON' && /aucun champ de motif dans l'eingabe/.test(m)) return 'D-DREHBUCH-SANS-MOTIF';
    // ② CE QUE LA PORTE DEVAIT FAIRE ET N'A PAS FAIT — candidats d'app.
    // « AUCUN AVIS N'EST PARTI » — TROIS FOIS SUR QUATRE, LA PORTE N'AVAIT PAS
    // À SONNER, ET C'EST LA SOURCE QUI LE DIT. Instruit le 15.10 sur le relevé
    // de D1, chaque ligne relue par M4 dans la source :
    //   · `durchfuehrungRepository.alleDurchgefuehrt` — la maison a REFUSÉ
    //     cette cloche, mot pour mot : « le geste de MASSE (`alleDurchgefuehrt`)
    //     ne passe pas par ici et ne sonne donc pas : confirmer trente Schichten
    //     d'un clic enverrait trente cloches que personne n'a demandées »
    //     (`durchfuehrung/repository.js:433-436`). Les deux seuls `melde()` du
    //     fichier (l.359, l.441) vivent dans `setzen`. Le registre promet un
    //     avis que la maison a écarté : c'est le REGISTRE qui se trompe.
    //   · `kraftstoffRepository.belegPruefen` — l'avis ne part QUE sur une
    //     correction : `if (delta !== 0) await melde({ an: "ma:" + a.maId,
    //     typ: "tankbeleg_korrektur" … })` (`kraftstoff/repository.js:1574`).
    //     Vérifier une pièce au même montant ne sonne pas, par décision.
    //     (Que ces trois pièces soient à montant inchangé est la mesure de D1,
    //     relayée par COORD le 15.10 ; je ne l'ai pas refaite.)
    // 07.11.2026 (M4, rejeu K2 cdb7f09f5) — LA CLOCHE SUIT L'ENVOI DU PLAN.
    //  Depuis le hotfix du 06.11 (06629459c, ordre de Wilfrid : « aucune
    //  exception »), `setzen` ne sonne « Schicht erfasst » que si
    //  `glockeFuerMaGesendet` trouve l'envoi au `state:wa`
    //  (`durchfuehrung/repository.js:463`, `planSenden.js:99`). Le monde du
    //  banc n'a AUCUN envoi : `demo:state:wa` est null dans les 29 instantanés,
    //  et aucun geste du Drehbuch ne joue « Plan senden ». La porte se tait par
    //  contrat : l'objet qui manque est l'envoi, au monde. Preuve lue, pas
    //  supposée : la garde est relue dans la source, l'envoi dans l'instantané
    //  du jour. Si l'une des deux manque, la cause retombe à la règle d'avant.
    //  (verdict C.rel-m4, Majeur) LA GARDE A DEUX BRANCHES : sans envoi, la
    //  cloche part AUSSI quand la semaine de la Schicht est finie au jour joué
    //  (`planSenden.js:102-103`, `berlinTagPlus(isoDay(mo), 6) < heute`). M
    //  seulement si la semaine n'est PAS finie ; finie, ou illisible, la cloche
    //  aurait dû partir : NON RANGÉ (null), jamais au monde.
    if (c.fam === 'NOTIFICATION' && /^aucun avis n'est parti$/.test(m)
      && avisGardeParEnvoi(c.tor, quellen) && !planGesendet(o.tag, quellen)) {
      const fin = finDeSemaine(o);
      return fin && a(o.tag) && !(fin < a(o.tag)) ? 'D-MONDE-PLAN-NON-ENVOYE' : null;
    }
    if (c.fam === 'NOTIFICATION' && /^aucun avis n'est parti$/.test(m))
      return (AVIS.get(c.tor) || {}).defaut || 'D-AVIS-QUI-NE-PART-PAS';
    if (c.fam === 'NOTIFICATION' && /affirmé, mais .* avis partent/.test(m)) return 'D-REGISTRE-N0';
    if (c.fam === 'AUDIT' && /aucune entrée au journal|n'est pas au journal/.test(m)) return 'D-JOURNAL-MUET';
    // LE CONTRÔLE CONCLUT « L'ÉCRITURE PASSE » — MAIS SON PROPRE CHAMP DIT
    // QU'IL N'Y A PAS EU D'ÉCRITURE. Mesuré le 15.10 sur les 88 contrôles
    // CLOSED MONTH en échec : 86 portent `mesure.geschrieben: []`, deux seuls
    // nomment une clef écrite. Un contrôle qui ne voit AUCUNE clef changer ne
    // juge pas une garde qui cède : il juge l'ABSENCE D'UN REFUS. Et la maison
    // explique pourquoi il n'y a ni refus ni écriture — une porte de MASSE ne
    // peut pas porter de motif par Schicht, donc elle SAUTE les lignes d'un
    // mois clos et le DIT (`uebersprungen`, §5.2, Wortlaut 136,
    // `durchfuehrung/repository.js:531` : `if (!zuSetzen.length) return
    // { anzahl: 0, uebersprungen }`). Relevé par D1, vérifié ici au champ du
    // contrôle lui-même : 16 des 17 causes sortent de la part d'app.
    // ET « UNE CLEF NOMMÉE » NE SUFFIT PAS : IL FAUT AUSSI QUE L'ÉCRITURE AIT
    // ÉTÉ INTERDITE. Le seul cas où le contrôle nommait une clef écrite
    // (`state:zeitbefunde`) est `zeitbefundRepository.abrechnungNachtragen` —
    // et cette porte **EXIGE** le mois clos : `if (!kontext ||
    // !kontext.nachMonatsabschluss) throw new Error(NACHTRAG_MONAT_OFFEN);`
    // (`zeitbefund/repository.js:802`), après la garde du §5.2
    // (`abschlussWachePruefen`) et avec un motif obligatoire. **Écrire dans un
    // mois clos est son métier** : c'est un NACHTRAG. Posé par COORD le 15.10,
    // vérifié ici à la source. La leçon est pour moi : mon critère attrapait
    // les contrôles qui jugent le vide, mais une écriture MESURÉE peut être
    // parfaitement AUTORISÉE — « ce qui passe, est-il autorisé à passer ? »
    // est la seconde question, et elle ne se déduit pas d'un champ.
    // 07.11.2026 (rejeu K2) — LE MOIS QUE LE CONTRÔLE NOMME N'EST PAS CELUI DE
    //  LA LIGNE ÉCRITE. Mesuré sur les quatre `|monat-zu|` de bueroRepository du
    //  03.12 : le contrôle dit « 2026-12 clos » et la ligne rendue est datée du
    //  30.10 (`ergebnis.rueckgabe.datum`). Le gabarit « datée du 27.11 » a été
    //  résolu sur une autre ligne, et le contrôle date l'écriture du JOUR joué,
    //  pas de la ligne : aucune écriture d'un mois clos n'est prouvée.
    if (c.fam === 'CLOSED MONTH' && /clos, l'écriture datée de .* passe/.test(m)) {
      const mc = (m.match(/^(\d{4}-\d{2}) clos/) || [])[1];
      const datum = a(((o.ergebnis || {}).rueckgabe || {}).datum);
      if (mc && /^\d{4}-\d{2}-\d{2}$/.test(datum) && !datum.startsWith(mc)) return 'D-CONTROLE-MOIS-DU-JOUR';
    }
    if (c.fam === 'CLOSED MONTH' && /clos, l'écriture datée de .* passe/.test(m))
      return PORTES_DU_NACHTRAG.has(c.tor) ? 'D-PORTE-DU-NACHTRAG'
        : rienEcrit(c) ? 'D-CONTROLE-SANS-ECRITURE' : 'D-MOIS-CLOS-SANS-GARDE';
    if (c.fam === 'CLOSED MONTH' && /M2 affirmé, mais la porte juge l'écriture et la refuse/.test(m)) return 'D-REGISTRE-M2';
    // ③ LA PORTE N'EXIGE PAS CE QUE LA MAISON EXIGE, OU NE REFAIT PAS LE CHEMIN.
    // MÊME CRITÈRE POUR LE MOTIF, et il emporte le seul cas qui restait.
    // `bestaetigungRepository.zeileEntfernt` : la garde EXISTE et elle MORD —
    // `if (r.zahl.entfernt && !sauberGrund) return { ...r.zahl, refus:
    // "ohne_grund" }` (`bestaetigung/repository.js:441`), et `sauberGrund` est
    // un `trim()`, donc un motif d'espaces ne vaut pas un motif. Elle ne mord
    // pas quand RIEN n'est effacé : « une rangée dont rien ne part (seuls des
    // décalages) n'a rien à justifier » (sa propre ligne, l.433-434). Le
    // contrôle ne distinguait pas EFFACER de DÉCALER ; son `geschrieben` est
    // vide. L'armer sur le décalage serait une RÉGRESSION (D1, 15.10).
    if (c.fam === 'MISSING REASON' && /l'écriture passe/.test(m))
      return rienEcrit(c) ? 'D-CONTROLE-SANS-ECRITURE' : 'D-MOTIF-NON-EXIGE';
    if (c.fam === 'RÜCKWEG' && /ne remet pas l'état d'avant/.test(m)) return 'D-RUECKWEG-INCOMPLET';
    // 07.11.2026 (M4, course 10) — LES QUATRE RETOURS QUI RESTAIENT, chacun à sa source.
    //  ① le lecteur `ln` relit la coquille `{}` que `phaseZuruecknehmen` garde
    //    par dessein (ln/dossierRepository.js:148-152) ; l'app la lit « pas de
    //    rec » (`lnRecMitInhalt`, ln/dossier.js:332, ln/management.js:131), le
    //    lecteur du banc non (`leser.mjs:1023-1024`).
    if (c.fam === 'RÜCKWEG' && (c.mesure || {}).tor === 'lnDossierRepository.phaseZuruecknehmen'
      && /ne remet pas ce que l'écran relit : ln /.test(m)) return 'D-LECTEUR-COQUILLE-LN';
    //  ② la recette d'inverse vise un AUTRE objet que celui de l'aller. On le
    //    PROUVE : la recette porte un id littéral, l'aller a rendu un id, et les
    //    deux diffèrent. Si l'inverse vise bien l'objet de l'aller et ne le
    //    trouve pas, c'est la porte qui le perd : non rangé, à instruire.
    if (c.fam === 'RÜCKWEG' && / refuse : .*nicht gefunden/.test(m)) {
      const rec = quellen.recette !== undefined ? quellen.recette : recetteRueckweg(o.id);
      const vise = rec && rec.eingabe && typeof rec.eingabe.id === 'string' && !/^\s*[<{]/.test(rec.eingabe.id) ? rec.eingabe.id : null;
      const rendu = ((o.ergebnis || {}).rueckgabe || {}).id;
      if (vise && typeof rendu === 'string' && rendu && vise !== rendu) return 'D-RUECKWEG-AUTRE-OBJET';
    }
    //  ③ la recette ne nomme pas l'acteur de l'inverse (`kontrollParameter.
    //    RÜCKWEG.akteur`, lu par `pruefer.mjs:1149`) : elle se joue sous
    //    l'acteur de l'aller, qui n'a pas le droit de l'inverse. On l'exige :
    //    une recette qui NOMME son acteur et se fait refuser accuse la porte,
    //    non rangé, à instruire.
    if (c.fam === 'RÜCKWEG' && / refuse : Kein Schreibrecht/.test(m)) {
      const rec = quellen.recette !== undefined ? quellen.recette : recetteRueckweg(o.id);
      if (rec && !rec.akteur) return 'D-RUECKWEG-SANS-AKTEUR';
    }
    //  ④ l'inverse est la MÊME porte, et son contrat refuse une seconde décision ;
    //    le geste lui-même l'attend (« Bereits entschieden »).
    if (c.fam === 'RÜCKWEG' && / refuse : Bereits entschieden/.test(m) && (c.mesure || {}).tor === c.tor) return 'D-RUECKWEG-DECISION-DEFINITIVE';
    //  ⑤ (07.11, rejeu K2) la recette d'inverse nomme la MÊME porte que l'aller,
    //    en gabarit : le résolveur cherche l'objet dans l'état où l'écran offre
    //    l'ALLER, et l'aller vient de l'en sortir. Preuve : `recette.tor` lu au
    //    Drehbuch égale la porte du geste. L'inverse de la maison existe
    //    ailleurs (ex. `rueckzahlungWiederOeffnen`, gabarit-aufloesen.mjs:309).
    if (c.fam === 'RÜCKWEG' && /^l'objet à défaire est introuvable : /.test(m)) {
      const rec = 'recette' in quellen ? quellen.recette : recetteRueckweg(o.id);
      if (rec && rec.tor && rec.tor === c.tor) return 'D-RUECKWEG-RECETTE-MEME-PORTE';
    }
  }
  // LES FEHLER (07.11, rejeu K2) : l'exécuteur n'a pas pu jouer le geste. Ce
  //  n'est pas un rouge de l'app tant que la source ne le dit pas.
  if (c.typ === 'FEHLER') {
    if (/ n'exporte pas /.test(m)) return 'D-PORTE-DANS-UN-HOOK';
    if (/^le banc ne sait pas relire : aucun lecteur au banc/.test(m)) return 'D-LECTEUR-MANQUANT';
    if (/porte inconnue du Gate Sweep, et introuvable/.test(m)) {
      const ort = porteAilleurs(c.tor, quellen);
      return ort === 'serveur' ? 'D-PORTE-SERVEUR-HORS-BANC' : ort === 'nulle-part' ? 'D-DREHBUCH-PORTE-INEXISTANTE' : null;
    }
    return null;
  }
  return null; // pas encore rangé : M4 doit l'instruire
}


// ============================================================
//  LA TABLE DES DÉFAUTS — classe, propriétaire, et ce qu'il faut corriger.
//  classe : A = défaut d'app · C = bruit d'instrument · DB = défaut du Drehbuch
//           M = l'objet manque au monde · CONS = conséquence d'une autre cause
//  M4 écrit cette table après avoir mesuré ; l'outil ne fait que l'appliquer.
// ============================================================
export const DEFAUTS = {
  'D-AVIS-SANS-IDENTITE': { classe: 'A',  chez: 'D1 · CORRIGÉ au train 66',  quoi: 'l avis de la réponse part sans identité (bestaetigungRepository.antwort) : banc befunde-08 vert 12/12' },
  'D-LANGUE-D-ECRAN':     { classe: 'C',  chez: 'K2 · aufrufer.mjs',         quoi: 'le banc appelle checkinBuchen en langue d écran : sa clef d idempotence n arrive jamais. L app est innocente' },
  'D-IDEM-PATRON':        { classe: 'A',  chez: 'D-IDEM',                    quoi: 'la garde d idempotence est armée par l id et reste inerte à la CRÉATION — 12 portes, 4 portent de l argent. BLOQUÉ sur la forme du correctif' },
  'D-IDEM-SANS-GARDE':    { classe: 'A',  chez: 'D-IDEM',                    quoi: 'bueroRepository.eintragen : aucune garde du tout, 8 h payables au lieu de 4. Même racine que D-IDEM-PATRON, même BLOQUÉ' },
  'D-IDEM-CREATION':      { classe: 'A',  chez: 'D-IDEM',                    quoi: 'queue des portes de CRÉATION sans clef — REJOUÉ un à un le 15.10 : 49 causes sur 49 CONFIRMÉES, 0 infirmée (BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl, banc m4-rejeu-des-presumes)' },
  'D-AVIS-SANS-IDENTITE-AUTRES': { classe: 'A', chez: 'par domaine',           quoi: 'même forme que D-AVIS-SANS-IDENTITE sur 3 autres portes, mais leurs avis ne passent pas par ereignisse.js : la correction du train 66 ne les touche pas. REJOUÉ le 15.10 : 6 causes sur 6 CONFIRMÉES, écart exactement « <meldungen> »' },
  'D-APPEL-PAR-OBJET':    { classe: 'C',  chez: 'K2 · aufrufer.mjs',         quoi: 'porte EXPOSÉE (déclaration à 2 arguments ou plus) appelée avec un objet unique : le refus vient de la forme de l appel. Mesure de K8, objet-exposition.mjs' },
  'D-LECTURE-SUITE-DU-REFUS': { classe: 'CONS', chez: 'avec l issue du même geste', quoi: 'la lecture ne trouve rien parce que la porte a refusé : se corrige avec la cause du refus, jamais seule' },
  'D-DREHBUCH-ENTREE-REFUSEE': { classe: 'DB', chez: 'écrivain du jour',     quoi: 'la porte refuse l entrée du geste (objet absent, champ obligatoire manquant) et le geste attendait qu elle accepte' },
  'D-MOT-D-ETAT':         { classe: 'DB', chez: 'écrivain du jour',          quoi: 'le mot d état du Drehbuch n est pas celui de la maison : des lignes existent, elles portent d autres états (le lecteur les nomme)' },
  'D-LECTURE-NEGATION':   { classe: 'C',  chez: 'K2 · leser.mjs:312-353',    quoi: 'une attente de lecture NÉGATIVE (« aucun avis de ce geste ») est cherchée comme un état à trouver : elle ne peut jamais être satisfaite' },
  'D-SEMAINE-DU-MONDE':   { classe: 'M',  chez: 'K3 · K2',                   quoi: 'la semaine 30.11-06.12 du monde : la confirmation est journalisée et annoncée, et wochenStatus rend « offen ». Semaine 1 : 177/0 verts ; semaine 2 : 0/178' },
  'D-DREHBUCH-RECHT-ENTZOGEN': { classe: 'DB', chez: 'écrivain des jours kontrolle', quoi: 'le geste |recht-entzogen| attend le refus d un droit que seul son propre contrôle retire : erwartet.ergebnis doit être « ok »' },
  'D-MOTIF-DE-REFUS':     { classe: 'DB', chez: 'écrivain du jour',          quoi: 'la porte a refusé, mais pas pour le motif que le geste nomme (porte non exposée : le motif de l app est à relire contre le geste)' },
  'D-CONTROLE-SUR-REFUS': { classe: 'C',  chez: 'K2 · pruefer.mjs',          quoi: 'un contrôle rendu FAIL sur un geste que la porte a REFUSÉ : rien n a été écrit, il juge le vide. La clause existe déjà pour GOOD ACTOR (l.259) et manque aux autres' },
  'D-GOOD-ACTOR-SANS-ROLE': { classe: 'C', chez: 'K2 · objet-exposition.mjs', quoi: 'la porte juge le role de son ARGUMENT (darfSchreiben(d, clean(rolle))) et l appel n en portait pas : clean(undefined) rend "" et le refus NOMME le profil qui vient de jouer. Quatre portes de projekte l ecrivent : « (ohne Rolle) »' },
  'D-REGISTRE-BON-ACTEUR': { classe: 'C', chez: 'K4 · le registre',          quoi: 'le registre a deduit le BON ACTEUR du module ou vit la porte, pas du domaine que sa garde juge (carte `je` appliquee) : la matrice confirme le refus. Deux cas portent en plus une question de fond, pour Wilfrid' },
  'D-STALE-VERSION-HORS-BANC': { classe: 'TROU', chez: 'K9 a l ecran · K2 · K12 au Gate Sweep', quoi: 'la garde de collision vit derriere if(!DEMO && istTeamModus()) (storage.js:682) et le banc pose setDemo(true) (sandkasten.mjs:69) : elle ne peut JAMAIS etre atteinte. 189 controles, 0 mesure. Trou de couverture, jamais vert ni rouge' },
  'D-AUDIT-FUSION':       { classe: 'C',  chez: 'K4 · le registre',          quoi: 'writeWeekZusammengefuehrt ne trace que la FUSION, pas la pose : le registre devrait dire INJOUABLE, il dit « gruen »' },
  'D-MONDE-SANS-LA-LIGNE':{ classe: 'M',  chez: 'K3 · K2',                   quoi: 'la ligne que la lecture cherche n est pas dans le monde (0 ligne, semaine absente, Schicht absente)' },
  'D-AUDIT-LIBELLE':      { classe: 'C',  chez: 'K2 · pruefer.mjs',          quoi: 'le contrôle compare un libellé de compte à un nom de personne : c est le même homme' },
  'D-REGISTRE-M2':        { classe: 'C',  chez: 'K4 · le registre',          quoi: 'le registre affirme M2 (« la porte n est pas le verrou ») et la porte refuse après la clôture : elle EST un verrou' },
  'D-TORBEREICH':         { classe: 'C',  chez: 'K2 · tore.mjs:270-286 · K4',quoi: 'torBereich ne lit pas la carte `je` : le banc retire un droit que la porte ne juge pas. AUCUN verrou franchi' },
  'D-AVIS-QUI-NE-PART-PAS':{ classe: 'A', chez: 'par domaine (voir la file)', quoi: 'le registre dit qu un avis part, la porte a accepté, aucun avis n est parti' },
  'D-DREHBUCH-REFUS-ATTENDU-SANS-CAUSE': { classe: 'DB', chez: 'écrivain du jour', quoi: 'le geste attend un refus et la porte accepte, sans que le motif attendu nomme un droit : le monde du geste ne porte pas la condition du refus' },
  'D-ANCRE-ABSENTE':      { classe: 'A',  chez: 'ANC1-3 · K7',               quoi: 'l ancre que la lecture cite est absente du composant : la pose d ancre manque' },
  'D-VERSION-PERIMEE':    { classe: 'C',  chez: 'K2 · aufrufer.mjs',         quoi: 'le banc rejoue avec une version périmée du dossier : la porte refuse à bon droit' },
  'D-ECRAN-NON-RENDU':    { classe: 'C',  chez: 'K9 · phase écran',          quoi: 'l écran n est pas rendu en balisage au banc : la lecture ne peut pas être jugée ici' },
  'D-MOIS-CLOS-REFUSE':   { classe: 'DB', chez: 'écrivain du jour',          quoi: 'le geste écrit dans un mois que le monde a clos, et attend que ça passe' },
  'D-GESTE-SANS-CLEF':    { classe: 'DB', chez: 'écrivain du jour',          quoi: 'le geste ne nomme ni l homme ni la clef : le monde ne peut pas être interrogé' },
  'D-MOIS-CLOS-SANS-GARDE':{ classe: 'A', chez: 'par domaine (voir la file)', quoi: 'le mois est clos et l écriture datée dans ce mois passe : la porte n a pas de garde de clôture' },
  'D-MONTANT-LU':         { classe: 'DB', chez: 'écrivain du jour',          quoi: 'le montant du geste n est pas celui des lignes du monde (le lecteur nomme les montants vus)' },
  'D-JOURNAL-MUET':       { classe: 'A',  chez: 'par domaine (voir la file)', quoi: 'la porte a accepté et n a rien écrit au journal, ou son motif n y est pas' },
  'D-VALEUR-ABSENTE':     { classe: 'DB', chez: 'écrivain du jour',          quoi: 'la valeur que le geste annonce ne se retrouve pas sur les lignes qui existent' },
  'D-REGISTRE-N0':        { classe: 'C',  chez: 'K4 · le registre',          quoi: 'le registre affirme N0 (aucun avis) et des avis partent : c est le registre qui se trompe' },
  'D-DREHBUCH-REFUS-SILENCIEUX': { classe: 'DB', chez: 'écrivain des jours kontrolle (K4)', quoi: 'le geste |recht-entzogen| attend un refus parlé d une porte à refus silencieux ; le droit est bien retiré et la porte se tait, par contrat : erwartet.ergebnis doit être « still »' },
  'D-MOTIF-FANTOME-MOIS-CLOS': { classe: 'C', chez: 'K2 · spieler.mjs:342-345', quoi: 'le joueur lit « refus introuvable dans la source » comme un essai de motif manquant, même sur un geste |monat-zu| que la porte refuse à bon droit pour le mois clos. K4 peut aussi écrire la phrase de la source' },
  'D-LECTEUR-COQUILLE-LN': { classe: 'C', chez: 'K2 · leser.mjs:1023-1024', quoi: 'le lecteur ln relit la coquille {} que phaseZuruecknehmen garde par dessein ; l app la lit pas de rec (lnRecMitInhalt, ln/dossier.js:332)' },
  'D-RUECKWEG-AUTRE-OBJET': { classe: 'DB', chez: 'K4 · kontrollParameter.RÜCKWEG', quoi: 'la recette d inverse nomme un autre objet que celui de l aller (antragBearbeiten : vt2609-av-m12-vorschuss au lieu de l objet rendu par l aller)' },
  'D-RUECKWEG-SANS-AKTEUR': { classe: 'DB', chez: 'K4 · kontrollParameter.RÜCKWEG', quoi: 'la recette d inverse ne nomme pas son acteur (pruefer.mjs:1149 lit p.akteur) : l inverse se joue sous l acteur de l aller, qui n en a pas le droit' },
  'D-RUECKWEG-DECISION-DEFINITIVE': { classe: 'DB', chez: 'K4 · kontrollParameter.RÜCKWEG', quoi: 'l inverse est la même porte, dont le contrat refuse une seconde décision (« Bereits entschieden ») — le geste l attend lui-même ; la cellule est sans inverse' },
  'D-RUECKWEG-INCOMPLET': { classe: 'A',  chez: 'par domaine (voir la file)', quoi: 'le geste inverse ne remet pas l état d avant' },
  'D-CONTROLE-INJOUABLE': { classe: 'RIEN', chez: 'personne',               quoi: 'un contrôle NICHT_SPIELBAR : l exécuteur dit lui-même qu il n a rien pu éprouver. RIEN À CORRIGER — compté pour ne pas le perdre, jamais mêlé à un défaut' },
  'D-PORTE-CASSE-A-VIDE': { classe: 'A',  chez: 'par domaine (robustesse)', quoi: 'appelée sans ses arguments, la porte LÈVE une TypeError au lieu de refuser — 9 portes. NON prouvé en production : l écran passe toujours un objet. Trou de robustesse d une ligne' },
  'D-NOTIF-ERWARTET':     { classe: 'C',  chez: 'K2 · pruefer.mjs:526',      quoi: 'le contrôle lit l issue ATTENDUE et non l issue OBTENUE : il appelle « un refus » une acceptation' },
  'D-MOTIF-NON-EXIGE':    { classe: 'A',  chez: 'par domaine (voir la file)', quoi: 'l écriture passe sans le motif que la maison exige' },
  // ---- INSTRUITS LE 15.10.2026 SUR LE RELEVÉ DE D1, chaque ligne relue en
  //      source par M4. Ce ne sont pas des erreurs de D1 : ce sont des ENTRÉES
  //      FAUSSES DE MA FILE, et elles sortent de la part d app.
  'D-AVIS-MUET-SANS-RAISON': { classe: 'A', chez: 'D1 · CORRIGÉ (défaut n°1 de D1, banc vert)', quoi: 'la bonne nouvelle etait muette, seule la correction sonnait : kraftstoffRepository.belegPruefen ne sonnait que `if (delta !== 0)` (kraftstoff/repository.js:1574) alors qu elle met le ticket a geprueft, FERME la demande, FIXE le montant et CLASSE le justificatif — et trois soeurs du module (annehmen, ablehnen, revisionAnfordern) sonnent SANS condition. J avais classe ce cas en bruit de registre : ma lecture de la source etait juste et ma conclusion fausse. La loi des deux colonnes (la maison dit pourquoi ET les soeurs font pareil) le tranche, et c est ce cas qui l a faite' },
  'D-PORTE-DU-NACHTRAG':  { classe: 'C',  chez: 'K4 · K2',                  quoi: 'un contrôle CLOSED MONTH posé sur une porte QUI EXIGE le mois clos : zeitbefundRepository.abrechnungNachtragen refuse quand le mois est OUVERT (if (!kontext || !kontext.nachMonatsabschluss) throw new Error(NACHTRAG_MONAT_OFFEN), zeitbefund/repository.js:802), après la garde du §5.2 et avec un motif obligatoire. Écrire dans un mois clos est son métier : c est un NACHTRAG. Posé par COORD le 15.10, vérifié à la source' },
  'D-CONTROLE-SANS-ECRITURE': { classe: 'C', chez: 'K2 · pruefer.mjs',        quoi: 'le contrôle conclut « l écriture passe » et son propre champ `geschrieben` est VIDE : il juge l absence d un refus, pas la présence d une écriture. Mesuré : 86 des 88 CLOSED MONTH en échec n ont vu changer aucune clef. Une porte de masse SAUTE les lignes d un mois clos et le DIT (uebersprungen, §5.2 Wortlaut 136)' },
  'D-TRANSPORT-SANS-ID':  { classe: 'C',  chez: 'K2 · K4',                   quoi: 'le banc appelle le TRANSPORT des avis (notificationsRepository.sende) deux fois sans `id` : un avis sans id est un avis NOUVEAU, et la maison tient déjà la réémission à l identique (notifications/repository.js:277-281, mesurée en production le 08.08). Le doublon est à la porte APPELANTE qui peut rejouer sans id' },
  'D-REGISTRE-AVIS-REFUSE': { classe: 'C', chez: 'K4 · le registre',         quoi: 'le registre promet un avis que la MAISON A REFUSÉ, mot pour mot : « confirmer trente Schichten d un clic enverrait trente cloches que personne n a demandées » (durchfuehrung/repository.js:433-436). alleDurchgefuehrt ne contient aucun melde()' },
  'D-REGISTRE-AVIS-CONDITIONNEL': { classe: 'C', chez: 'K4 · le registre',   quoi: 'le registre promet un avis que la porte n envoie QUE SOUS UNE CONDITION DE LA MAISON, et le geste ne la remplit pas. Trois conditions, trois sources : l avis va AU CONDUCTEUR et seulement quand ce n est pas lui qui confirme (fahrgemeinschaft/repository.js:1161 — 19 gestes sur 19 : le confirmeur EST le conducteur) ; « un fil privé ne sonne pas au bureau » (chat/repository.js:737) ; il ne part QUE sur correction, if (delta !== 0) (kraftstoff/repository.js:1575). Table : outils/M4/avis-conditions.json' },
  'D-REGISTRE-AVIS-SANS-PORTE': { classe: 'C', chez: 'K4 · le registre',     quoi: 'le registre promet un avis sur une porte QUI NE SONNE PAS : aucun envoi dans son corps (4 portes), ou seulement un RETRAIT de cloche — zurueckziehen — qui n est pas un envoi (2 portes). Table : outils/M4/avis-conditions.json' },
  // ---- INSTRUITS LE 07.11.2026 SUR LE REJEU K2 (cdb7f09f5), chaque règle
  //      appuyée sur une preuve relue à la source à chaque course.
  'D-CONTROLE-MOIS-DU-JOUR': { classe: 'C', chez: 'K2 · pruefer.mjs (CLOSED MONTH) · gabarit-aufloesen.mjs', quoi: 'le contrôle CLOSED MONTH date l écriture du jour joué, pas de la ligne écrite : « 2026-12 clos » pour une ligne Büro du 30.10 ; et le gabarit « ligne datée du 27.11 » a été résolu sur une ligne d octobre. Aucune écriture dans un mois clos n est prouvée' },
  'D-ESSAI-MOTIF-ETAT-PREALABLE': { classe: 'DB', chez: 'K4 · kontrollParameter.MISSING REASON', quoi: 'l essai « sans motif » se joue sur un objet que la porte refuse AVANT de juger le motif (introuvable, déjà repris, mois pas clos) : le refus est juste, la garde du motif n est pas atteinte ; poser l essai sur un objet dans le bon état' },
  'D-GABARIT-SANS-REGLE': { classe: 'C', chez: 'K2 · gabarit-aufloesen.mjs', quoi: 'l entrée du geste est un gabarit « {…} » et le résolveur n a AUCUNE règle pour sa porte : le texte arrive tel quel, et le « nicht gefunden » est fabriqué par le banc (ex. materialRepository.uebergabeBestaetigen)' },
  'D-MONDE-PLAN-NON-ENVOYE': { classe: 'M', chez: 'K3 · le monde (et K4 : le geste « Plan senden »)', quoi: 'la cloche « Schicht erfasst » ne part que si le plan a été ENVOYÉ (hotfix 06.11, 06629459c : glockeFuerMaGesendet, durchfuehrung/repository.js:463, planSenden.js:99). demo:state:wa est null dans les 29 instantanés et aucun geste ne joue « Plan senden » : la porte se tait par contrat' },
  'D-BANC-MAUVAIS-COMPOSANT': { classe: 'C', chez: 'K2 · banc/schirme.mjs:110-115', quoi: 'le banc rend pour l écran « plan » la pièce du Mitarbeiter (SchichtBestaetigung) ; l ancre demandée vit dans un AUTRE composant de l app (wochenplan.besetzung, App.jsx:6721). Le statut lu est juste ; seul le balisage juge le mauvais écran' },
  'D-LECTEUR-PHASE-KRAFTSTOFF': { classe: 'C', chez: 'K2 · banc/leser.mjs:538 (LESER.fuel)', quoi: 'l écran range une Anfrage « angenommen » sous la phase « freigegeben » (kraftstoff/logic.js:783-784, transaktionsPhase, LeitstandBelege.jsx:416) ; le lecteur ne rend que le code du magasin. Le mot du Drehbuch est celui de l écran' },
  'D-LECTEUR-HEUTE-SCHICHT': { classe: 'C', chez: 'K2 · banc/leser.mjs (LESER.heute)', quoi: 'l ancre de la demande de Kraftstoff sur la journée du Mitarbeiter est relue sur la SCHICHT : valeur lue = l horaire, statut = celui de la Bestätigung' },
  'D-RUECKWEG-RECETTE-MEME-PORTE': { classe: 'DB', chez: 'K4 · kontrollParameter.RÜCKWEG', quoi: 'la recette d inverse nomme la MÊME porte que l aller, en gabarit : le résolveur cherche l objet là où l écran offre l aller, que l aller vient de quitter. L inverse de la maison est une autre porte (rueckzahlungErledigen → rueckzahlungWiederOeffnen)' },
  'D-REGISTRE-LECTURE-QUI-ECRIT': { classe: 'C', chez: 'K4 · le registre', quoi: 'le registre range la porte en lecture (« L ») et elle écrit (dispoGruppeRepository.stumm → demo:dispogruppe.stumm) : tous les contrôles d écriture le disent' },
  'D-PORTE-DANS-UN-HOOK': { classe: 'C', chez: 'K2 · tore.mjs (phase écran : K9)', quoi: 'la porte est une fermeture d un hook React (ln/hooks.js:856, sakraAnschreiben dans useLnManagement), pas un export : le banc ne peut pas l appeler ; elle se joue à l écran' },
  'D-LECTEUR-MANQUANT': { classe: 'C', chez: 'K2 · banc/leser.mjs', quoi: 'aucun lecteur au banc pour l écran que le geste relit (dokumentation, ma-abweichung, chargement de la Verwaltung)' },
  'D-PORTE-SERVEUR-HORS-BANC': { classe: 'C', chez: 'K2 · le banc (NICHT_SPIELBAR)', quoi: 'la porte est une fonction du serveur (supabase/functions/<module>) : le banc en mémoire ne la joue pas ; elle doit être dite NICHT_SPIELBAR, pas FEHLER' },
  'D-DREHBUCH-PORTE-INEXISTANTE': { classe: 'DB', chez: 'K4 · Drehbuch et registre', quoi: 'le geste nomme une porte qu AUCUN fichier de l app ne porte (hors des relevés de diagnostic) : le nom est à reprendre à la source' },
  'D-GESTE-SANS-LA-CONDITION-DE-L-AVIS': { classe: 'DB', chez: 'écrivain du jour', quoi: 'la porte sonne, mais le geste ne porte pas le champ dont l avis dépend — `quelle: "zugewiesen"` pour une tâche assignée (koordination/repository.js:366, défaut `selbst`), `maId` pour le refus d un Leistungsnachweis (ln/managementRepository.js:487). L écran les porte toujours' },
};

// ============================================================
//  LES DOMAINES — le §3 du mandat nomme douze domaines pour trois lots ; le
//  registre range 672 portes dans 31 modules. Ce qui est nommé est routé ; ce
//  qui ne l'est pas reste « (à attribuer) » — M4 ne s'attribue pas un domaine
//  que la coordination n'a pas donné.
// ============================================================
export const DOMAINE = {
  // Les douze domaines nommés par le §3.
  data: 'D1', bestaetigung: 'D1', durchfuehrung: 'D1', abwesenheit: 'D1', kraftstoff: 'D1', notifications: 'D1',
  lohn: 'D2', ln: 'D2', statistik: 'D2', dateien: 'D2', smart: 'D2', abschluss: 'D2',
  koordination: 'D3', todo: 'D3', verwaltung: 'D3', material: 'D3', fuhrpark: 'D3', unterkunft: 'D3',
  // ATTRIBUÉ PAR COORD LE 15.10.2026, RÈGLE DU DOMAINE — « le domaine du module
  // décide, exactement comme le §3 découpe déjà : véhicules, trajets partagés,
  // matériel, logement, coordination, administration → D3 ; paie, finances,
  // bureau, Leistungsnachweise, i18n → D2 ; plan, Schicht, carburant,
  // notifications → D1 ; et tout ce dont le défaut EST l'idempotence → D-IDEM,
  // quel que soit son domaine. » Ne pas rediscuter : c'est une attribution, pas
  // une proposition de M4.
  fahrgemeinschaft: 'D3',   // trajets partagés — nommé par COORD elle-même
  datencenter: 'D3',        // administration : les réglages de la maison
  verlauf: 'D3',            // administration : le journal
  dokumentation: 'D3',      // administration : les documents et leur archivage
  einsatzsteuerung: 'D1',   // le plan de l'Einsatz
  zeitbefund: 'D2',         // Zeiterfassung : ce qu'elle corrige entre dans la paie
};
// LES SEPT MODULES QUI RÉSISTENT À LA RÈGLE, et que COORD prend donc à elle
// (sa phrase : « si un module résiste à la règle, il est à moi : nomme-le et je
// le prends »). Aucun n'est un domaine du §3, et aucun ne s'y range sans
// trancher une question qui n'est pas celle de M4 :
//   `anschlaege`  le Schwarzes Brett — une communication, ni un plan ni une paie
//   `antraege`    les Anträge — Urlaub tire vers D1, Vorschuss vers D2
//   `chat`        les fils — une communication
//   `demo`        le mode démo — un geste système, pas un métier
//   `lib`         les fonctions partagées (`dokumentAblage`, `backup`,
//                 `ketten`, `nichtkonformitaeten`) — le domaine dépend de la
//                 fonction, pas du fichier
//   `notation`    Bewertungen & Schuldfrage — ni plan, ni paie, ni administration
//   `projekte`    Projekte & Kataloge — les prix tirent vers D2, les catalogues
//                 vers D3
export const MODULES_A_COORD = Object.freeze(['anschlaege', 'antraege', 'chat', 'demo', 'lib', 'notation', 'projekte']);
// Les 12 portes du patron d'idempotence et `bueroRepository.eintragen` vont à
// D-IDEM, jamais à D1/D2/D3 : le correctif est un PATRON, pas une porte.
export const PORTES_IDEM = new Set([
  'fuhrparkRepository.kfzKostenSpeichern', 'bueroRepository.eintragen',
  'koordinationRepository.berichtSpeichern', 'koordinationRepository.zielSpeichern',
  'rueckRepository.erfassen', 'statistikRepository.eigeneKostenSpeichern',
  'verwaltungRepository.kostenSpeichern', 'verwaltungRepository.dokumentSpeichern',
  'materialRepository.inventarSpeichern', 'fuhrparkRepository.ereignisSpeichern',
  'lnManagementRepository.lnHochladen', 'notationRepository.bewertungHinzufuegen',
  'anschlaegeRepository.loeschen',
]);
// Les 3 portes de la cause ①b : même écart « <meldungen> » que l'avis sans
// identité, mais leurs avis ne naissent pas d'un constructeur d'ereignisse.js.
/** Les portes DONT LE MÉTIER EST d'écrire après la clôture — elles EXIGENT le
 *  mois clos et refusent quand il est ouvert. Un contrôle CLOSED MONTH posé
 *  dessus juge l'inverse du contrat. */
// 07.11.2026 (rejeu K2) : `bueroRepository.monatOeffnen` EXIGE aussi le mois
// clos — `if (!monatGeschlossen(vorher)) throw … ist nicht geschlossen.`
// (`lohn/buero.js:843`). Rouvrir un mois clos est son métier.
const PORTES_DU_NACHTRAG = new Set(['zeitbefundRepository.abrechnungNachtragen', 'bueroRepository.monatOeffnen']);

/** LE CONTRÔLE A-T-IL VU UNE ÉCRITURE ? `mesure.geschrieben` est le champ du
 *  contrôle lui-même : la liste des clefs qu'il a vues changer. Vide, il n'a
 *  rien vu changer — et conclure « l'écriture passe » sur une liste vide, c'est
 *  juger l'absence d'un refus. Absent (le contrôle ne porte pas ce champ), on
 *  ne conclut rien : la fonction rend `false`. */
function rienEcrit(c) {
  const g = (c.mesure || {}).geschrieben;
  return Array.isArray(g) && g.length === 0;
}

// « AUCUN AVIS N'EST PARTI » — LA CONDITION DE LA SOURCE, PORTE PAR PORTE.
// Le registre promet un avis ; le contrôle constate qu'aucun n'est parti. Entre
// les deux il y a ce que la porte FAIT, et c'est la seule chose qui tranche.
// Les 16 portes de la famille sont instruites une par une dans
// `avis-conditions.json` : où la porte sonne (fichier:ligne), sous quelle
// condition, et si cette condition était remplie par le geste. Le partage
// mesuré le 15.10 : 34 causes au REGISTRE (la porte n'avait pas à sonner),
// 5 au DREHBUCH (le geste ne porte pas le champ dont l'avis dépend), et
// 6 seulement restent des défauts d'app.
// LE TABLEAU EST LA MESURE, L'OUTIL NE FAIT QUE L'APPLIQUER — comme pour les
// portes exposées de K8 : ce qui est lu une fois dans la source est écrit, cité,
// et relisible, jamais redéduit à chaque course.
const AVIS = new Map(JSON.parse(fs.readFileSync(
  path.join(import.meta.dirname, 'avis-conditions.json'), 'utf8')).portes.map((p) => [p.porte, p]));

export const PORTES_AVIS_AUTRES = new Set([
  'notificationsRepository.sende', 'statistikRepository.rechnungZeitraumZuruecksetzen',
  'lohnRepository.vmaRegelSetzen',
]);
let REG = null;
function registre() {
  if (!REG) {
    const g = JSON.parse(fs.readFileSync(path.join(RACINE, 'src/diagnose/gate-sweep.json'), 'utf8'));
    REG = new Map((g.tore || []).map((t) => [t.porte, t]));
  }
  return REG;
}
// LE PROPRIÉTAIRE QUE LA MESURE NOMME L'EMPORTE SUR LA RÈGLE DU DOMAINE.
// La règle du domaine route une porte par son module ; elle est muette quand le
// défaut n'est pas DANS la porte. Trois cas, et D1 a eu raison de me le dire le
// 15.10 : une phrase mesurée vaut plus qu'un champ de routage.
//   `D-ANCRE-ABSENTE`   l'ancre manque au COMPOSANT, pas au repository : la pose
//                       d'ancre est aux lots ANC et à K7, jamais à D1 parce que
//                       la porte lue vit dans `bestaetigung`.
//   `D-AVIS-SANS-IDENTITE`  CLOS au train 66, banc befunde-08 vert 12/12. Il
//                       reste écrit — perdre 163 gestes cacherait de quoi le
//                       rouge était fait — mais personne ne doit l'ouvrir.
//   le patron d'idempotence  → D-IDEM quel que soit le domaine : le correctif
//                       est un PATRON, pas une porte (tranché par Wilfrid).
export const CHEZ_FIXE = Object.freeze({
  'D-IDEM-PATRON': 'D-IDEM', 'D-IDEM-SANS-GARDE': 'D-IDEM', 'D-IDEM-CREATION': 'D-IDEM',
  'D-ANCRE-ABSENTE': 'ANC1-3 · K7', 'D-AVIS-SANS-IDENTITE': 'D1 · CLOS au train 66',
  'D-AVIS-MUET-SANS-RAISON': 'D1 · CLOS (défaut n°1 de D1)',
});
/** Les défauts clos : écrits, comptés, et à n'ouvrir par personne. */
export const CLOS = Object.freeze({ 'D-AVIS-SANS-IDENTITE': 'train 66 — banc befunde-08 vert 12/12',
  'D-AVIS-MUET-SANS-RAISON': 'défaut n°1 de D1 — corrigé et vert : correctif retiré EXIT=1 (2 rouges), en place EXIT=0 (8/8), kraftstoff + notifications 1 185 essais EXIT=0' });

const LIGNES = new Map();
function fichierLignes(f) {
  if (!LIGNES.has(f)) {
    try { LIGNES.set(f, fs.readFileSync(path.join(RACINE, f), 'utf8').split('\n')); }
    catch { LIGNES.set(f, null); }
  }
  return LIGNES.get(f);
}
/** La citation, et le CORPS quand la ligne du registre est une façade. Rend
 *  « façade f:l, corps f:c » — les deux, jamais l'une sans l'autre : le lot a
 *  besoin de la citation du registre pour se repérer, et du corps pour lire la
 *  garde. */
function citation(datei, zeile) {
  const a = fichierLignes(datei);
  if (!a) return `${datei}:${zeile}`;
  const l = a[Number(zeile) - 1] || '';
  const nom = (l.match(/^\s*async\s+(\w+)\s*\(/) || [])[1] || null;
  if (!nom || !facadeLongue(a, Number(zeile) - 1, nom)) return `${datei}:${zeile}`;
  const c = corpsDe(datei, Number(zeile), nom);
  return c && c.length ? `façade ${datei}:${zeile}, corps ${c.map((x) => `${datei}:${x}`).join(' , ')}`
    : `${datei}:${zeile} (façade — corps INTROUVABLE dans ce fichier)`;
}

/** `{ ort, modul, chez }` d'une porte : son fichier:ligne, son module, son lot. */
export function porteOrt(tor, defaut) {
  const z = registre().get(tor) || null;
  const modul = z ? z.modul : null;
  const chez = CHEZ_FIXE[defaut]
    || (modul && DOMAINE[modul]) || (MODULES_A_COORD.includes(modul) ? 'COORD (module qui résiste à la règle)' : '(hors registre)');
  return { ort: z ? citation(z.datei, z.zeile) : '(hors registre du Gate Sweep)', modul, chez };
}

// ---- 3. LA COURSE ------------------------------------------------------
function main() {
  const files = fs.readdirSync(LAUF4).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
  const lignes = []; const parDefaut = new Map(); const reste = new Map();
  let nFail = 0, nRange = 0, nFehler = 0;
  for (const f of files) for (const l of fs.readFileSync(path.join(LAUF4, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.verdict !== 'FAIL' && o.verdict !== 'FEHLER') continue;
    nFail++; if (o.verdict === 'FEHLER') nFehler++;
    const cs = causesDe(o);
    const rang = cs.map((c) => ({ typ: c.typ, fam: c.fam, defaut: defautDe(c, o), motif: a(c.motif).slice(0, 180) }));
    const manque = rang.filter((x) => !x.defaut);
    if (!manque.length) nRange++;
    for (const x of rang) {
      if (x.defaut) parDefaut.set(x.defaut, (parDefaut.get(x.defaut) || 0) + 1);
      else { const k = x.typ + ' | ' + (x.typ === 'KONTROLLE' ? x.fam : '-'); reste.set(k, (reste.get(k) || 0) + 1); }
    }
    // DEUX COMPTES, ET ILS NE DISENT PAS LA MÊME CHOSE (D1, le 15.10) :
    // `defauts` est la liste des défauts DISTINCTS du geste ; `causes` dit
    // combien de causes portent chacun — un même geste porte souvent le même
    // défaut par DOUBLE CLICK **et** par IDEMPOTENCE. Compter des causes et
    // dire « gestes » gonfle le rouge ; dire « causes » pour des gestes le
    // dégonfle. Les deux sont écrits, chacun sous son nom.
    const causes = {};
    for (const x of rang) if (x.defaut) causes[x.defaut] = (causes[x.defaut] || 0) + 1;
    lignes.push({ id: o.id, tag: o.tag, tor: o.tor || null, verdict: o.verdict, accepte: (o.ergebnis || {}).erhalten === 'ok',
      defauts: [...new Set(rang.map((x) => x.defaut).filter(Boolean))].sort(), causes,
      nonRange: manque.map((x) => ({ typ: x.typ, fam: x.fam, motif: x.motif })) });
  }
  fs.writeFileSync(path.join(LAUF4, 'BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl'),
    lignes.map((x) => JSON.stringify(x)).join('\n') + '\n');
  console.log('gestes FAIL lus          = ' + (nFail - nFehler));
  console.log('gestes FEHLER lus        = ' + nFehler);
  console.log('gestes (FAIL+FEHLER) entièrement rangés = ' + nRange);
  console.log('gestes NON rangés         = ' + (nFail - nRange));
  console.log('--- causes par défaut ---');
  for (const [k, v] of [...parDefaut.entries()].sort((x, y) => y[1] - x[1])) console.log(String(v).padStart(6) + '  ' + k);
  if (reste.size) { console.log('--- causes SANS défaut (à instruire) ---');
    for (const [k, v] of [...reste.entries()].sort((x, y) => y[1] - x[1])) console.log(String(v).padStart(6) + '  ' + k); }
  // Le partage par CLASSE, en GESTES : un geste compte pour chaque classe que
  // ses causes portent, et « au moins un défaut d'app » est le seul chiffre
  // qui dit combien de gestes apprennent quelque chose sur l'application.
  const parClasse = new Map(); let avecApp = 0, sansApp = 0;
  for (const x of lignes) {
    const cl = new Set(x.defauts.map((d) => (DEFAUTS[d] || {}).classe || '?'));
    for (const k of cl) parClasse.set(k, (parClasse.get(k) || 0) + 1);
    if ([...cl].some((k) => k === 'A' || k === 'A+C')) avecApp++; else sansApp++;
  }
  console.log('--- gestes par classe (un geste peut en porter plusieurs) ---');
  for (const [k, v] of [...parClasse.entries()].sort((x, y) => y[1] - x[1])) console.log(String(v).padStart(6) + '  classe ' + k);
  console.log('  gestes portant AU MOINS un défaut d app = ' + avecApp);
  console.log('  gestes n en portant AUCUN                = ' + sansApp);
  // LA PART D'APP, PORTE PAR PORTE ET LOT PAR LOT : c'est la seule liste que
  // D1, D2, D3 et D-IDEM ont à ouvrir.
  const app = new Map();
  for (const x of lignes) for (const d of x.defauts) {
    const cl = (DEFAUTS[d] || {}).classe; if (cl !== 'A' && cl !== 'A+C') continue;
    const o2 = porteOrt(x.tor, d); const k = [o2.chez, d, x.tor, o2.ort].join(' | ');
    const e = app.get(k) || { gestes: 0, defauts: 0 };
    e.gestes += 1;                      // un geste, compté une fois
    e.defauts += x.causes[d] || 1;      // ses causes de ce défaut
    app.set(k, e);
  }
  const parLot = new Map();
  for (const [k, e] of app) { const lot = k.split(' | ')[0]; parLot.set(lot, (parLot.get(lot) || 0) + e.gestes); }
  console.log('--- la part d app, par lot (en GESTES) ---');
  for (const [k, v] of [...parLot.entries()].sort((x, y) => y[1] - x[1])) console.log(String(v).padStart(6) + '  ' + k);
  // L'EN-TÊTE DIT CE QUE CHAQUE COLONNE COMPTE. Sans elle, `gestes` se lit
  // comme un nombre de défauts, et le rouge paraît deux fois plus gros qu'il
  // n'est. La première ligne du fichier n'est pas un défaut : elle porte
  // `_entete`, et se saute.
  const entete = { _entete: 'LA PART D APP, porte par porte. `gestes` = combien de GESTES du banc portent ce défaut sur cette porte (un geste compté UNE fois). `defauts` = combien de CAUSES le portent (un même geste en porte souvent deux : DOUBLE CLICK et IDEMPOTENCE) — `defauts` >= `gestes`, toujours. Le rouge se compte en GESTES. `chez` nomme le lot ; `clos` marque ce qui est déjà corrigé et que personne ne doit ouvrir. CETTE PREMIÈRE LIGNE N EST PAS UN DÉFAUT : elle porte `_entete`, à sauter.',
    _source: 'docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs — aucun chiffre n est tapé à la main',
    portes: new Set([...app.keys()].map((k) => k.split(' | ')[2])).size, lignes: app.size };
  fs.writeFileSync(path.join(LAUF4, 'BEFUNDE-M4-PART-D-APP.jsonl'),
    [JSON.stringify(entete), ...[...app.entries()].sort((x, y) => y[1].gestes - x[1].gestes).map(([k, e]) => {
      const [chez, defaut, tor, ort] = k.split(' | ');
      return JSON.stringify({ chez, defaut, tor, ort, gestes: e.gestes, defauts: e.defauts,
        ...(CLOS[defaut] ? { clos: CLOS[defaut] } : {}) });
    })].join('\n') + '\n');
  const inconnus = [...new Set(lignes.flatMap((x) => x.defauts))].filter((d) => !DEFAUTS[d]);
  if (inconnus.length) { console.log('DÉFAUTS SANS LIGNE DANS LA TABLE : ' + inconnus.join(', ')); process.exitCode = 1; }
  process.exitCode = nFail === nRange ? 0 : 1;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
