# VT2609 : point de reprise du 13.09.2026, 14 h

## LE 07.10 EST COMPLET SUR SES PAS

`node scripts/v10/kampagne/bilan.mjs --tag 2026-10-07`

**77 pas joués, 77 PASS, 0 FAIL, 0 BLOCKED.** Toutes les familles sont vertes :
schicht 42/42, fg-team 17/17, lohn-vorschuss 10/10, ma-rueckgabe 6/6,
ks-beleg 2/2.

Gestes libres : trois sur cinq en PASS (verwaltung, lnb, lohn). Les deux autres
sont décrits plus bas ; aucun des deux ne se débloque par un geste d'écran.

## CE QUI EST EN LIGNE

Commit `1ff92f8c`, déployé sur staging **et** production (josan-cockpit.de) au
commit `437c706d` pour la partie applicative. Suite complète : 20 624 verts,
0 rouge. Le registre du Gate Sweep servi en production porte 1 171 rouges,
inchangé : aucune régression d'affichage.

## RIEN N'A ÉTÉ EFFACÉ, ET RIEN NE DOIT L'ÊTRE

Ordre de le propriétaire du 13.09 : ne pas effacer les données de test. Aucune porte de
suppression n'a été actionnée de la journée. Les quatre écritures posées sont
toutes réversibles et tracées :

1. Covoiturage B02 Mannheim : Treffpunkt neutralisé puis `⏹ beenden`. La carte
   reste en liste au statut `BEENDET` et `↺ wieder aktivieren` la ramène.
2. Deux Anfragen carburant de M11 : `✕ Ablehnen` avec motif écrit. Elles restent
   en liste au statut `ABGELEHNT` et `↩ Entscheidung zurücknehmen` les rouvre.
3. Anfrage nr 12 redéposée, libérée, Tankbeleg déposé puis contrôlé.
4. Une Klärung posée sur B01 Frankfurt.

Le geste `2026-10-07|master|0` porte « cleanup par le manifeste VT2609-* » et
« Diagnose zero residue » : c'est LUI qui efface les données de test. Il reste
BLOCKED volontairement et ne doit pas être joué sans ordre exprès.

## LES DEUX BLOCAGES DU MATIN, ET CE QU'ILS CACHAIENT

### ① Le covoiturage se complétait en se dissolvant

La note du matin concluait qu'aucune porte ne permet d'ajouter un homme à un
équipage. La ligne de `BEFUNDE.jsonl` est amendée, avec son texte d'origine
conservé pour que la correction reste auditable. Le tour de portes s'était
arrêté une porte trop tôt : il avait lu celles qui ajoutent sans lire celle qui
libère. `⏹ beenden` l'annonce dans son propre `title`, `unterwegsFahrten`
n'écarte que les équipages au statut exact `Bestätigt`, et `baustellenMitBedarf`
ne reçoit ni covoiturages ni trajets, donc n'a jamais exclu le chantier.

L'ordre des deux gestes n'est pas libre : `✏ ändern` n'est offert que tant que
le statut vaut `Bestätigt`, et il faut neutraliser le Treffpunkt AVANT de
dissoudre, sinon `rz-fg-team` retrouve la carte morte par son nom et son
Treffpunkt, puis la réactive à deux hommes.

### ② L'Anfrage nr 12 n'était pas indiscernable, elle était mal datée

Le monde place cette demande de carburant le 05.10, jour où M11 est en Urlaub et
n'a donc aucune Schicht. L'application avait raison de n'en offrir aucune.
Troisième occurrence de la même forme après nr 16 de M10 et nr 22 de M07 : un
contrôle manque au générateur du monde, et il est demandé au registre.

## CE QUI RESTE, ET CE QUI VOUS APPARTIENT

### Le statistiker attend une décision, pas un correctif

Défaut de **classe A** mesuré et tranché aujourd'hui. Sur le même écran, le même
jour, le même monde :

| profil | Lohn | Kosten |
|---|---|---|
| master | 88 131,80 € | 131 181,80 € |
| statistiker | inconnu | 43 050,00 € |

Le cahier attend 130 830 € et 30,89 % de marge. Le master tombe juste ; le
statistiker, dont c'est le métier, lisait 77 % de marge sur les mêmes chantiers,
parce que la vue `loehne` ne lui est pas accordée et que `rateFor` rend zéro
sans le dire. L'écran ne ment plus : la colonne affiche « ? », les coûts dérivés
portent une astérisque, un bandeau nomme le manque.

Ce qui reste au pupitre : donner à ce profil le coût AGRÉGÉ de la main d'oeuvre
par chantier, sans lui ouvrir les fiches de paie individuelles. Cela demande une
porte serveur étroite. Tant que ce n'est pas tranché, il lui manque un chiffre
dont il a besoin, mais il ne lit plus un chiffre faux.

### Le master est la clôture de la campagne

Gate Sweep, registre de couverture, cleanup, feuille de validation. Opération de
fin, réservée au pupitre, et destructrice par son cleanup. Elle n'est pas jouée.

## PIÈGES PAYÉS AUJOURD'HUI

**La première sonde après ouverture du navigateur ne mesure rien.** « Execution
context was destroyed » : cinq fois dans la journée, toujours au premier appel
sur un profil fraîchement ouvert. Relancer, sans rien conclure.

**Un correctif écrit au registre n'est pas un correctif posé dans le code.**
`rz-frei-lohn` lisait toujours `document.body` tronqué à 600 caractères, c'est à
dire la barre latérale, alors que le remède était décrit dans `BEFUNDE.jsonl`
depuis le 11.09. Le geste avait été contourné, pas réparé, et le premier rejeu
venu a réinscrit le faux rouge par dessus le contournement.

**Un correctif jamais exécuté ne corrige rien.** `rz-ma-kraftstoff-anfrage`
passait `tag` sans le déstructurer : la règle datée de la veille tombait sur
« tag is not defined » dès sa première ligne utile et n'avait jamais tourné une
seule fois.

**Un verdict qui ne rapporte pas la réponse de la porte envoie chercher la cause
dans l'application, où elle n'est pas.** Le geste du lnb accusait la relecture
d'un fait qui n'était peut-être qu'une écriture refusée, sans permettre de
distinguer les deux. Quatre fichiers de l'application lus pour rien : il
manquait 1 200 millisecondes d'attente, et le toast qu'on ne relevait pas.

**Un compte faux dans un rapport vaut un faux vert.** La sonde de nettoyage a
écrit « 4 refusées » pour un seul refus réel, en comptant ses tours de boucle.

**Mesurer l'effet, pas la cause présumée.** La première version du garde-fou de
la rentabilité regardait `data.loehne` et faisait dire « ? » au master lui-même,
dont la paie se calcule parfaitement. Le garde-fou s'était mis à cacher ce qu'il
devait révéler.

## OUTILS AJOUTÉS AUJOURD'HUI

Six sondes, toutes rejouables par `rz-direkt.mjs` :
`rz-fg-b02-lesen` et `rz-fg-b02-aufloesen` pour le covoiturage,
`rz-ks-m11-lesen` et `rz-ks-m11-putzen` pour les Anfragen,
`rz-lohn-summe-lesen` et `rz-rentabilitaet-lesen` pour départager la paie et la
rentabilité. Les quatre premières portent une garde qui les empêche d'écrire si
le monde est déjà dans l'état voulu.
