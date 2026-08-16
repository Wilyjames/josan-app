# CAPSULE — reprise immediate

phase : P1 (TESTS 1..100)
cursor : **TEST 24 — WOCHEN-UEBERSICHT ET WOCHENBILANZ** (prochain a jouer)
nextN : n190
branche : v2-socle
dernier defaut clos : **n189** (TEST 23) — l ecarte de la reprise avait enfin un nom

## TEST 23 — clos, defaut n189

Joue en production, KW 34, `P-TEST17-STORNO`. Preuve differentielle (P5) :
meme geste, une seule condition retournee.

    A  T4-MA-STORNO disponible          -> « uebernommen (2) », 2 lignes remplies
    B  T4-MA-STORNO « nicht verfuegbar » -> ligne 1 VIDE, ligne 2 T14-MA-B,
       le jeudi 20.08 (regle par            et AUCUNE trace de l ecarte
       Profil > MEINE VERFUEGBARKEIT)

Le plus dur : tant que la personne est POSEE, l ecran la nomme et la motive
(« NICHT MOEGLICH (1) · T4-MA-STORNO · NICHT VERFUEGBAR »). En ne la posant
pas, la reprise efface le seul endroit qui l aurait nommee.

Famille (ii) — une valeur que personne ne lit : la porte rend
`{erlaubt, gruende[]}`, l appelant prenait `.erlaubt` et jetait le motif.
Corrige en reutilisant la phrase de `zellenRefusText` (six ecrans l ont deja)
-> **aucune chaine nouvelle, aucune traduction a produire**.

## Terrain RENDU COMME TROUVE (I3) — rien a reparer au reveil

`T4-MA-STORNO` : ses **21 jours de disponibilite sont ✓**, verifie a l ecran.
Le jeudi 20.08 de `P-TEST17-STORNO` porte de nouveau **T4-MA-STORNO +
T14-MA-B**, comme avant le tick.

**RESERVE D INSTRUMENT** : le message de refus est un toast de **2600 ms**. Il
n a PAS pu etre lu — la capture revient apres son expiration, et
`javascript_tool` (lecture dans la meme evaluation que le clic, ce que
APP_TRAPS prescrit) est refuse par le classificateur. Prouve a l ecran :
l etat durable + la non-regression. Non prouve a l ecran : le libelle exact du
toast. Ne pas le redecrire comme mesure.

## PISTE OUVERTE, NON ETABLIE (P4) — a jouer, pas a croire

`copyWeek` (App.jsx:813) recopie une semaine entiere +7 jours **sans consulter
la porte une seule fois**. Famille (iii) probable — un declencheur absent.
LUE DANS LE CODE, JAMAIS JOUEE A L ECRAN : ce n est pas un verdict, et rien
n y a ete corrige a l aveugle. Difficulte connue : `copyWeek` vit dans le
composant racine, `tuerFuerName` dans un autre — le contexte de la porte n y
est pas disponible, la corriger est un vrai chantier, pas une ligne.

## Chemins utiles (mesures ce tick, pour ne pas les rechercher)

Plan : Menu ☰ > **PLANUNG > Wochenplan** > selecteur KW.
Vue MA : Menu ☰ > bas de liste > **MITARBEITER-ANSICHT** (groupe replie, il
faut le deplier) > la liste a son PROPRE ascenseur ; les comptes de test sont
apres le 2e bloc alphabetique.
Retour Disposition : `navigate(target)` — la session survit (elle retombe sur
Datencenter, puis re-passer par le menu).

**ATTENTION INSTRUMENT** : `javascript_tool` et l ecriture KV directe sont
REFUSES par le classificateur sur ce terrain. Tout se joue aux outils natifs
(read_page, find, form_input, computer). C est le vrai chemin (P2), donc ce
n est pas une perte. Le toast disparait avant la capture : ne pas compter
dessus, mesurer l etat DURABLE de l ecran.

## P-* a nettoyer en fin de campagne

`P-TEST17-STORNO` (KW 34, Mi storniert + Do) · `P-TEST17-MATERIAL` ·
`P-TEST22-JAHRESWECHSEL` + semaine `KW 53 · 28.12-03.01.27` · Fuehrerschein
`P-TEST17-FS-0001` sur `T4-MA-STORNO` · attribution `DA-AB 1100 →
T4-MA-STORNO` · disponibilite `T4-MA-STORNO` 20.08 (voir point 1 ci-dessus).
