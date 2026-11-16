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
| 1 | 47 | P4 MT-10 | `material:stueck_familien` | `"an"` | client seul, 2 fichiers src (+5 bancs) | material-stueck-familien.md | — (clé client, correct) | 47-MT-10.md |
| 2 | 48 | P4 KS-13 | `kraftstoff:wochen_archiv` | `"an"` | client 6 fichiers src (+3 bancs) + migration 20261112431150 (en prod) | kraftstoff-wochen-archiv.md | oui (l.1008) | 48-KS-13.md |
| 3 | 39 | P4 PN-13 | `projekte:nachtrag_tracker` | `"an"` | client seul, 20 fichiers src (+13 bancs) | projekte-nachtrag-tracker.md | — (clé client, correct) | 39-PN-13.md |

Condition du n°39 levée : `nachtragEinreichen`/`pruefen` transmet `mengenGenehmigt` dans la prod
(src/lib/befehle.metier.js l.224 et l.254-256 @852d1a0f0e). Les montants d'un Nachtrag sont ceux du client, pas de la paie.

Pourquoi cet ordre : le plus petit d'abord (client seul, rien retiré), puis la seule clé avec une
migration (déjà en prod), puis la plus large (20 fichiers).

Pour chacun, le chemin est celui d'ALLUMAGES-43 :
1. nav37 : captures LOCALES AUS/EIN 390/1440 clair/sombre, 0 défaut (écrans dans le dossier) ;
2. CTRL : verrou, prérequis, aucun autre allumage en cours ;
3. M4 : geste staging (texte du dossier), sondes, puis prod ;
4. err24 +2/+15.

L'UPDATE app_config de la prod se fait seulement sur la phrase du propriétaire (règle maintenue), mais il ne retient aucun train.

RÈGLE M4 (jfhz, 06:32Z), pour chaque n° avant ses captures : on prouve d'abord dans le source que le code visé est ATTEIGNABLE à l'écran sous EIN. Sinon, on écrit « non observable, cause : … », jamais « 0 défaut ». Pour le n°47, c'est déjà fait : la Bestandskorrektur est non observable, car material:bestand_streng est AUS (dossier 47 corrigé, CTRL nbs7). Pour les n°48 et n°39, M5 rend la preuve avant les captures NAV37.

## Méthode de comptage (corrigée à 05:50Z, à la demande de CTRL)
Mes premiers chiffres (7, 9, 32) étaient faux : `git grep -l "<clé>" 852d1a0f0e -- src` comptait AUSSI les bancs.
La méthode est maintenant la suivante, sur la prod 852d1a0f0e :
(A) les fichiers src qui citent la chaîne exacte de la clé, sans les bancs (`__tests__/`, `*.test.*`) ;
(B) les fichiers src qui citent la constante de l'interrupteur, sans les bancs ;
la surface est A ∪ B. Les importeurs indirects ne sont PAS comptés : l'écran qui change, c'est celui qui lit A ∪ B.
- n°47 `material:stueck_familien` : A = materialName.js, stueckJuge.js ; B (STUECK_FAMILIEN_SCHALTER) = stueckJuge.js. Surface : 2.
- n°48 `kraftstoff:wochen_archiv` : A = kraftstoff/{wochenArchiv.js, repository.js, components/KraftstoffDossier.jsx, KraftstoffLeitstand.jsx, VerbrauchMeineWoche.jsx}, maB3/TankMa.jsx ; B (WOCHEN_ARCHIV_SCHALTER) = wochenArchiv.js. Surface : 6.
- n°39 `projekte:nachtrag_tracker` : A = 19 fichiers de src/modules/projekte (alarmZentrale, einsatzProjekt, export, ntAntrag, trackerEinstellungen, trackerStatus, et les composants EinsatzProjektChip, ProjekteBereich, Tracker{Antrag,Cockpit,Kurve,Los,LosWahl,LoseVergleich,Lv,MengeGenehmigt,Parameter,Register}, plus tracker.css où ce n'est qu'un commentaire) ; B (NACHTRAG_TRACKER_SCHALTER) ajoute ProjektFacette.jsx. Surface : 20, dont 1 CSS.
Écrans à capturer pour NAV37 : ceux du dossier M3 de chaque n°. Pour le n°39, il faut AUSSI la facette Projekt (ProjektFacette.jsx) et la puce Einsatz (EinsatzProjektChip.jsx).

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

## Preuve d'atteignabilité (règle M4 jfhz) — M5, 06:34Z, sur la prod 852d1a0f0e, git seul
n°48 `kraftstoff:wochen_archiv` : ATTEIGNABLE. Trois chemins mènent à l'écran :
1. src/legacy/App.jsx → KraftstoffLeitstand.jsx (l.35 importe KraftstoffDossier) → segment « verbrauch » (l.172) → KraftstoffDossier, qui lit `an = wochenArchivAn(readFromKarte())` à la l.108 ;
2. App.jsx → KraftstoffBereich.jsx → VerbrauchMeineWoche.jsx l.111 → MeineKraftstoffWochen (KraftstoffDossier.jsx l.190, même lecture) ;
3. App.jsx → maB3/KraftstoffEinstieg.jsx → maB3/TankMa.jsx l.203 (carte), puis l.339 et l.347 → MeineKraftstoffWochen.
Condition de données : avant EIN, l'archive est vide (sonde du dossier : 0/0). Sous EIN, une semaine PASSÉE doit exister dans le jeu local (zuArchivieren, wochenArchiv.js l.126), sinon l'écran reste vide. Dans ce cas, NAV37 écrit « vide, cause : aucune semaine passée », jamais « 0 défaut ».
n°39 `projekte:nachtrag_tracker` : ATTEIGNABLE. Les chemins :
1. App.jsx → ProjekteBereich.jsx :
   · TrackerRegister, TrackerMengeGenehmigt et TrackerLosWahl (l.36 ; l.1041 sous schalterAn(NACHTRAG_TRACKER_SCHALTER)) ;
   · mengenGenehmigt au moment de la décision (l.360) ;
   · LvLosePanel.jsx → TrackerCockpit et TrackerAntrag.
2. App.jsx → ProjektFacette.jsx et EinsatzProjektChip.jsx (constante B).
Logique sans écran propre : alarmZentrale.js, export.js, ntAntrag.js, trackerEinstellungen.js et trackerStatus.js. On les observe à travers les écrans ci-dessus (alarmes, export, demande).
Condition de données : un projet AVEC des Lose (LV) et au moins un Nachtrag. Sans Lose, le cockpit et le choix du Los restent vides. Dans ce cas, NAV37 écrit « non observable, cause : aucun Los », jamais « 0 défaut ».
