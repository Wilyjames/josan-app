# Train 43 — allumages, PREMIER GROUPE SANS PAIE (registre M5)

M5 · 2026-11-16 05:39Z. Sur l'ordre de M4 (05:32Z, msg raaq). Rien n'est joué.
Base : la PROD est 852d1a0f0e (train 42, posé 05:32:01Z). Sources : ALLUMAGES-43.md (M4/CTRL),
dossiers à blanc de M3.plan-a (travail/M3/allumage-43/, écrits sur 62841b3bc4), revérifiés ici sur 852d1a0f0e (git seul).

Critère du groupe 1 : (a) aucune paie, aucun droit, aucun montant ; (b) tout le code et la migration
porteuse sont dans la prod 852d1a0f0e ; (c) fiche docs/schalter présente ; (d) le retour est un simple
« value - 'clé' », sans DELETE ; (e) aucune question ouverte dans le dossier.

## Groupe 1 — 3 allumages, un à la fois, dans cet ordre

| ordre | n° | item | clé exacte | valeur EIN | lue par (prod 852d) | fiche | ETAT-CIBLE | dossier |
|---|---|---|---|---|---|---|---|---|
| 1 | 47 | P4 MT-10 | `material:stueck_familien` | `"an"` | client seul, 7 fichiers src | material-stueck-familien.md | — (clé client, correct) | 47-MT-10.md |
| 2 | 48 | P4 KS-13 | `kraftstoff:wochen_archiv` | `"an"` | client 9 fichiers + migration 20261112431150 (en prod) | kraftstoff-wochen-archiv.md | oui (l.1008) | 48-KS-13.md |
| 3 | 39 | P4 PN-13 | `projekte:nachtrag_tracker` | `"an"` | client seul, 32 fichiers src | projekte-nachtrag-tracker.md | — (clé client, correct) | 39-PN-13.md |

Condition du n°39 levée : `nachtragEinreichen`/`pruefen` transmet `mengenGenehmigt` dans la prod
(src/lib/befehle.metier.js l.224 et l.254-256 @852d1a0f0e). Les montants d'un Nachtrag sont ceux du client, pas de la paie.

Pourquoi cet ordre : le plus petit d'abord (client seul, rien retiré), puis la seule clé avec une
migration (déjà en prod), puis la plus large (32 fichiers).

Pour chacun, le chemin est celui d'ALLUMAGES-43 :
1. nav37 : captures LOCALES AUS/EIN 390/1440 clair/sombre, 0 défaut (écrans dans le dossier) ;
2. CTRL : verrou, prérequis, aucun autre allumage en cours ;
3. M4 : geste staging (texte du dossier), sondes, puis prod ;
4. err24 +2/+15.

L'UPDATE app_config de la prod se fait seulement sur la phrase du propriétaire (règle maintenue), mais il ne retient aucun train.

## Hors groupe 1 (et pourquoi)
- n°40 PN-17 `chantier:spiegel_lesen_wie_kv` : il touche les DROITS et l'ARGENT (lignes « mit Beträgen », `lohn.betraege_lesen`). Il va dans un groupe avec la paie.
- n°49 KS-14 `kraftstoff:ma_nachtraeglich` : il manque la ligne ETAT-CIBLE (A.mig), et la valeur est inversée (« ein » = EIN). Il va au groupe 2 quand la ligne est posée.
- n°32 SM-05 et n°33 SM-06 : leur ordre n'est pas écrit, car leurs fiches se citent, et le retour n'est pas écrit dans la fiche. Ils vont au groupe 2.
- n°36 SM-10 : il est bloqué par la décision et la pose de 432960.
- n°1 à 4 et n°54 (P1, lohn:*), GF-05 : c'est de la paie, ils sont hors groupe 1.
- n°5 P66 et n°18 à 29 (P3) : ils sont au lot de M3. Chacun a encore un bloquant écrit dans son dossier (code client, pose, fiche ou banc).
- n°7 A10 : c'est un geste en deux temps (`fuhrpark_fs_anwenden()` après la clé, plus 6 contrôles de forme). Il n'est pas « simple ».
- n°6 P67 et n°31 GF-29 : ce sont des contrôles visuels (V), sans clé. Ils peuvent passer chez nav37 en parallèle et ne bloquent rien.
- G et X : voir LISTE-G-X.md et LISTE-G-app37.md (M3). Le n°30 P121 ArbZG RESTE AUS (ordre du propriétaire).

PROCHAINE ÉTAPE : CTRL relit ce registre ; nav37 fait les captures du n°47 ; M4 joue le n°47 au staging dès le verrou CTRL.
