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
  if (!cs.length) cs.push({ typ: 'AUTRE', fam: '-', accepte, motif: o.motif, modus: (o.aufruf || {}).modus, tor });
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
export function defautDe(c, o) {
  const m = a(c.motif), me = a(c.motifErwartet);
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
  // vit derrière `if(!DEMO && istTeamModus() && …)` (src/lib/storage.js:679, la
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
  }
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
    if (/^statut lu « offen », attendu « (bestätigt|durchgeführt|freigegeben) »$/.test(m)) return 'D-SEMAINE-DU-MONDE';
    if (/« .* » absente de /.test(m)) return 'D-ANCRE-ABSENTE';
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
    if (c.fam === 'NOTIFICATION' && /^aucun avis n'est parti$/.test(m)) return 'D-AVIS-QUI-NE-PART-PAS';
    if (c.fam === 'NOTIFICATION' && /affirmé, mais .* avis partent/.test(m)) return 'D-REGISTRE-N0';
    if (c.fam === 'AUDIT' && /aucune entrée au journal|n'est pas au journal/.test(m)) return 'D-JOURNAL-MUET';
    if (c.fam === 'CLOSED MONTH' && /clos, l'écriture datée de .* passe/.test(m)) return 'D-MOIS-CLOS-SANS-GARDE';
    if (c.fam === 'CLOSED MONTH' && /M2 affirmé, mais la porte juge l'écriture et la refuse/.test(m)) return 'D-REGISTRE-M2';
    // ③ LA PORTE N'EXIGE PAS CE QUE LA MAISON EXIGE, OU NE REFAIT PAS LE CHEMIN.
    if (c.fam === 'MISSING REASON' && /l'écriture passe/.test(m)) return 'D-MOTIF-NON-EXIGE';
    if (c.fam === 'RÜCKWEG' && /ne remet pas l'état d'avant/.test(m)) return 'D-RUECKWEG-INCOMPLET';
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
  'D-IDEM-CREATION':      { classe: 'A',  chez: 'D-IDEM (présumé)',          quoi: 'queue des portes de CRÉATION sans clef — classé par lecture de source, NON rejoué un à un : le verdict est présumé et ne doit pas être cité autrement' },
  'D-AVIS-SANS-IDENTITE-AUTRES': { classe: 'A', chez: 'par domaine (présumé)', quoi: 'même forme que D-AVIS-SANS-IDENTITE sur 3 autres portes, mais leurs avis ne passent pas par ereignisse.js : la correction du train 66 ne les touche pas' },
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
  'D-STALE-VERSION-HORS-BANC': { classe: 'TROU', chez: 'K9 a l ecran · K2 · K12 au Gate Sweep', quoi: 'la garde de collision vit derriere if(!DEMO && istTeamModus()) (storage.js:679) et le banc pose setDemo(true) (sandkasten.mjs:69) : elle ne peut JAMAIS etre atteinte. 189 controles, 0 mesure. Trou de couverture, jamais vert ni rouge' },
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
  'D-RUECKWEG-INCOMPLET': { classe: 'A',  chez: 'par domaine (voir la file)', quoi: 'le geste inverse ne remet pas l état d avant' },
  'D-CONTROLE-INJOUABLE': { classe: 'RIEN', chez: 'personne',               quoi: 'un contrôle NICHT_SPIELBAR : l exécuteur dit lui-même qu il n a rien pu éprouver. RIEN À CORRIGER — compté pour ne pas le perdre, jamais mêlé à un défaut' },
  'D-PORTE-CASSE-A-VIDE': { classe: 'A',  chez: 'par domaine (robustesse)', quoi: 'appelée sans ses arguments, la porte LÈVE une TypeError au lieu de refuser — 9 portes. NON prouvé en production : l écran passe toujours un objet. Trou de robustesse d une ligne' },
  'D-NOTIF-ERWARTET':     { classe: 'C',  chez: 'K2 · pruefer.mjs:526',      quoi: 'le contrôle lit l issue ATTENDUE et non l issue OBTENUE : il appelle « un refus » une acceptation' },
  'D-MOTIF-NON-EXIGE':    { classe: 'A',  chez: 'par domaine (voir la file)', quoi: 'l écriture passe sans le motif que la maison exige' },
};

// ============================================================
//  LES DOMAINES — le §3 du mandat nomme douze domaines pour trois lots ; le
//  registre range 672 portes dans 31 modules. Ce qui est nommé est routé ; ce
//  qui ne l'est pas reste « (à attribuer) » — M4 ne s'attribue pas un domaine
//  que la coordination n'a pas donné.
// ============================================================
export const DOMAINE = {
  data: 'D1', bestaetigung: 'D1', durchfuehrung: 'D1', abwesenheit: 'D1', kraftstoff: 'D1', notifications: 'D1',
  lohn: 'D2', ln: 'D2', statistik: 'D2', dateien: 'D2', smart: 'D2', abschluss: 'D2',
  koordination: 'D3', todo: 'D3', verwaltung: 'D3', material: 'D3', fuhrpark: 'D3', unterkunft: 'D3',
};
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
/** `{ ort, modul, chez }` d'une porte : son fichier:ligne, son module, son lot. */
export function porteOrt(tor, defaut) {
  const z = registre().get(tor) || null;
  const modul = z ? z.modul : null;
  const chez = ['D-IDEM-PATRON', 'D-IDEM-SANS-GARDE', 'D-IDEM-CREATION'].includes(defaut) ? 'D-IDEM'
    : (modul && DOMAINE[modul]) || '(à attribuer)';
  return { ort: z ? `${z.datei}:${z.zeile}` : '(hors registre du Gate Sweep)', modul, chez };
}

// ---- 3. LA COURSE ------------------------------------------------------
function main() {
  const files = fs.readdirSync(LAUF4).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
  const lignes = []; const parDefaut = new Map(); const reste = new Map();
  let nFail = 0, nRange = 0;
  for (const f of files) for (const l of fs.readFileSync(path.join(LAUF4, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (o.verdict !== 'FAIL') continue;
    nFail++;
    const cs = causesDe(o);
    const rang = cs.map((c) => ({ typ: c.typ, fam: c.fam, defaut: defautDe(c, o), motif: a(c.motif).slice(0, 180) }));
    const manque = rang.filter((x) => !x.defaut);
    if (!manque.length) nRange++;
    for (const x of rang) {
      if (x.defaut) parDefaut.set(x.defaut, (parDefaut.get(x.defaut) || 0) + 1);
      else { const k = x.typ + ' | ' + (x.typ === 'KONTROLLE' ? x.fam : '-'); reste.set(k, (reste.get(k) || 0) + 1); }
    }
    lignes.push({ id: o.id, tag: o.tag, tor: o.tor || null, accepte: (o.ergebnis || {}).erhalten === 'ok',
      defauts: [...new Set(rang.map((x) => x.defaut).filter(Boolean))].sort(),
      nonRange: manque.map((x) => ({ typ: x.typ, fam: x.fam, motif: x.motif })) });
  }
  fs.writeFileSync(path.join(LAUF4, 'BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl'),
    lignes.map((x) => JSON.stringify(x)).join('\n') + '\n');
  console.log('gestes FAIL lus          = ' + nFail);
  console.log('gestes entièrement rangés = ' + nRange);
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
    app.set(k, (app.get(k) || 0) + 1);
  }
  const parLot = new Map();
  for (const [k, v] of app) { const lot = k.split(' | ')[0]; parLot.set(lot, (parLot.get(lot) || 0) + v); }
  console.log('--- la part d app, par lot (en gestes-défauts) ---');
  for (const [k, v] of [...parLot.entries()].sort((x, y) => y[1] - x[1])) console.log(String(v).padStart(6) + '  ' + k);
  fs.writeFileSync(path.join(LAUF4, 'BEFUNDE-M4-PART-D-APP.jsonl'),
    [...app.entries()].sort((x, y) => y[1] - x[1]).map(([k, v]) => {
      const [chez, defaut, tor, ort] = k.split(' | ');
      return JSON.stringify({ chez, defaut, tor, ort, gestes: v });
    }).join('\n') + '\n');
  const inconnus = [...new Set(lignes.flatMap((x) => x.defauts))].filter((d) => !DEFAUTS[d]);
  if (inconnus.length) { console.log('DÉFAUTS SANS LIGNE DANS LA TABLE : ' + inconnus.join(', ')); process.exitCode = 1; }
  process.exitCode = nFail === nRange ? 0 : 1;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
