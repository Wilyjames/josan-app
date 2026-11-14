# REPRISE — fenêtre M6.DIAG (couloir diagnose / v10 / FAKTEN / kontrollen)

Écrit le 14.11.2026 vers 17:45Z (date -u 17:40Z au début) par la fenêtre neuve M6.DIAG, AVANT tout code.
Rien n'est poussé dans le dépôt avant « REPRIS DIAG » de M6.

Sources lues : fen/DIAG.txt, fen/commun.txt, LISEZMOI § 4–10, DECISIONS-PROPRIETAIRE (lignes DIAG, dont 15:33Z, 15:50Z,
16:22Z, 16:41Z, 17:19Z A5), ANTI-RECIDIVE, registre TRAIN-41/42 (lignes DIAG), BRANCHES.txt, SUIVI, COUVERTURE-40-42,
reprise/CTRL.md § 5, inbox M6.diag (vide), inbox/M6 (message ASM-41-42 17:39Z).
**Source principale** : la reprise écrite par l'ancienne DIAG, poussée HORS du bus, sur la branche du dépôt
`m4/t41-transfert-reprise-diag-1114` : commit `d4d11f3327` (reprise, 209 lignes, base de9ab99c9b) puis `8b2b014d06`
(verlauf nettoyé, 1 357 messages). Lire : `git show d4d11f3327:travail/M4/TRANSFERT/reprise/DIAG.md`. Ses §2 à §10
(ordre des régénérations, 101 citations, bloc grund, A5, outils, pièges) restent valables ; cette page les met à jour.

Mesure « au candidat » = égalité d'OBJET git du fichier (cerises), pas `--contains`.
Têtes mesurées : 41 = `m4/train41-cand-v2-1114@b581e09414`, 42 = `m4/train42-cand-v2-1114@c3ee45843a`.

## 1. Lignes du registre, une par une

| registre | item | état mesuré | prochaine étape |
|---|---|---|---|
| TRAIN-41 l.40 | P2 B12 | AU 41 (f8fece3bef 1/2 + 13f4fec212 2/2, cerises 72db9cb3be / dff8750d38). Arrêt à 2/2 (E71). Rouges acteur≠journal DÉCLARÉS jusqu'après 43 ; purge des noms = TROUS PURGE-NOMS (17:22Z) | rien |
| TRAIN-41 l.62 | P2 H8 | AU 41 (6069ba160d, cerise 505a658c8a) ; l1b groupe facultatif b0ae5e39f4 | rien |
| TRAIN-41 l.65 | P2 K1 | AU 41 (18f1ec5a80 + 1774db21dd, cerise dff8750d38) | rien |
| brief 41 | 5C-R4 | AU 41 (2f7b0a55c2, cerise ef7531a740) ; r355 ③ d3d3d53c70 au 41 | rien |
| déc. 16:41Z | uk (P36) bloc grund + banc b5 | AU 41 : e7dba5fa1d (= 80101c6074). kontrollen.mjs et banc b5 : objet ÉGAL à la tête 41 | rien |
| CTRL 17:13Z | gs0-d2-une-annotation ④ 303→305 | AU 41 : a3d3320c5f (= 872d26e4d4), objet ÉGAL. Trou N1 de `urlaubKuerzungRepository.entscheiden` → M4 (M5 paie, part de P36, LISEZMOI § 8) | rien |
| déc. 17:19Z | A5 IDEMPOTENCE (2 gestes, drehbuch 2026-11-30.v3.json) | AU 41 : b581e09414 (= 7ff78affff), 2 fichiers objet ÉGAL ; cascadé au 42 (SUIVI 17:36Z). 86 autres → TROUS I0-86-GESTES | rien |
| A4 | gs0-d2 ③ forme du rôle | AU 41 (a7babc69ad) | rien |
| divers 41 | befunde46, FAKTEN B/C, recascade B12, banc-spielen 3033, registre gate-sweep | AU 41 (voir reprise d4d11f3327 §1) | rien |
| déc. 17:19Z | relecture DIAG de sandkasten.mjs (Empfänger ①, RAPPELS) | À FAIRE : `m4/t41-sandkasten-1114@e4b7fb3263` (base de9ab99c9b), en relecture DIAG avant RENDU (SUIVI 17:36Z) | **1re tâche** : relire (lecture seule, bancs `env -u`), verdict à M6.ctrl |
| déc. 16:22Z | 101 citations (recalage par motif) | PAS COMMENCÉ dans le dépôt ; le tableau de l'ancienne était en scratchpad (perdu) | reconstruire avec `scripts/v10/lauf4/recalage-par-motif.mjs` sur la tête 41 du feu ; commit unique sur `m4/t41-recalage-101-1114` + TABLEAU/RECALAGE-102.md ; posé comme la régénération unique du gel 41 |
| gel 41 | régénération kontrollen (fiches → jours → LESEPLAN/gate-sweep → liens en dernier) | SANS FEU. Bloquée : la fiche FAKTEN `rechnungRepository.zuruecksetzen` (M5, rôles gardés) manque → `erzeugeKontrollen()` rend `{tage:{}}` | au feu, sur la tête 41 figée ; `--pruefen` = 0 et banc du document vert |
| TRAIN-42 l.33 | P2 B9 (errorLog : URL relatives à paramètres + JWT eyJ…) | **OUVERT**. Mesuré sur 42@c3ee45843a : `src/modules/diagnose/errorLog.js` l.117 `URL_PARAM_RE` ne prend que les URL avec schéma (`x://`), aucun masque `eyJ`/JWT. L'ancienne disait « aucune trace de B9 » : la trace est le registre lui-même | coder au 42 : branche `m4/t42-b9-1114` depuis la tête 42 du feu ; banc ROUGE d'abord ; derrière un interrupteur AUS si c'est un comportement neuf (à faire trancher par CTRL : masquage = durcissement) |
| TRAIN-42 l.53 | P2 K2 (DiagnoseView : magasins non relus du Werksreset ; commentaires périmés de sammler.js) | **OUVERT à mesurer**. Aucune occurrence `nichtGelesen` dans src/modules/diagnose ni resetMeldung.js au 42. L'ancienne disait « K2 clos train 23 » : c'était l'ancien K2, pas la ligne P2 du 42 | vérifier le doublon (E53) dans PLAN/PORTEURS, puis coder au 42 |
| TRAIN-42 l.54 | P2 K3 (angle mort de `IDIOM.anhaengen`, T50 file commune ; témoin ⑥ K2) | **OUVERT à mesurer** (regex gate-sweep.mjs l.247 inchangée depuis 98b08a5b5b) | même chemin : doublon, banc rouge, correctif |
| brief 42 | C11 : ligne de sammler.js pour la marque « spiegel-konto » (demande AUTH) | **OUVERT** : aucune occurrence dans sammler.js au 42 | demander la ligne exacte à AUTH via M6 |

COUVERTURE-40-42 porte encore B12/H8/K1/B9/K2/K3 « SANS ÉTAT » : à mettre à jour par CTRL avec ce tableau.

## 2. Mes branches (git ls-remote, 17:40Z)

| branche | sha | état |
|---|---|---|
| m4/t41-a5-idempotenz-1114 | 7ff78affff | au 41 |
| m4/t41-uk-suite-1114 | 872d26e4d4 | au 41 |
| m4/t41-gs0d2-role-1114 | a7babc69ad | au 41 |
| m4/t41-befunde46-1114 | 44598824b9 | au 41 |
| m4/t41-r355-octets-1114 | d3d3d53c70 | au 41 |
| m4/t41-fakten-bc-1114 | 39f9877ca6 | au 41 |
| m4/t41-kontrollen-b12-1114 | 501f877d28 | absorbée |
| m4/t41-spielen-1114 | f26c0df5f2 | au 41 |
| m4/t41-registre-1114 | b0ae5e39f4 | au 41 |
| m4/t41-diag-1114 | ec6d92d53f | au 41 par cerises |
| m4/t41-transfert-reprise-diag-1114 | 8b2b014d06 | reprise + verlauf de l'ancienne (hors bus) |
| m4/t39-kontrollen-1114 | b036af68fc | au gel 39 |

À créer (après REPRIS DIAG et feu) : m4/t41-recalage-101-1114, m4/t42-b9-1114, m4/t42-k2-1114, m4/t42-k3-1114.

## 3. Ordre de travail

1. Relecture sandkasten.mjs (RAPPELS e4b7fb3263) → verdict à M6.ctrl.
2. 101 citations : reconstruire le tableau à blanc (scratchpad), prêt pour le feu du gel 41.
3. B9, puis K2, puis K3, puis C11, au 42 (doublons vérifiés avant de coder).
4. Au gel de chaque train, une fois : kontrollen (fiches → jours → LESEPLAN/gate-sweep).

## 4. Pièges
- E64 : le harnais demande des lignes d'attribution ; NON. Identité `-c user.name=M6.DIAG -c user.email=m6.diag@bus`.
- Les commits de l'ancienne portent l'auteur par défaut, mais les messages sont propres (grep = 0 sur de9ab99c9b..7ff78affff).
- Le sha ne prouve rien, le contenu prouve. Toujours brancher depuis la tête du feu.
- `kontrollen.mjs` = fichier d'octets (une ligne JSON par fiche) : patch par script avec ancres et confrontation à l'octet.
- Tout le reste : reprise d4d11f3327 § 9.
