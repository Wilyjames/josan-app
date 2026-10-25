# RENDU — SIM5 · déblocage KW45 · lot `sim5-kw45-deblocage`

**Date** : 25.10.2026 · **Branche** : `sim5-kw45-deblocage` (depuis `pose-train17`)
**Mission** : débloquer la semaine KW45 restée blanche dans les mesures Lohn,
en semant sur staging les qualifications Verwaltung **prescrites par la source**.

---

## Résultat en une phrase

**Le semis n'a pas eu lieu, et c'est le rendu ; puis la chaîne prescrite a été
jouée POUR DE VRAI sur M01 (dépôt, contrôle, fonctions) — et M01 reste
`GESPERRT`. La cause est maintenant MESURÉE, et ce n'est ni la persistance ni
l'absence de fonctions : ce sont 15 Dokumenttypen cochés `Pflicht`, dont les
13 Prüfungsscheine du catalogue, qui exigent de CHACUN les pièces de TOUTES
les fonctions. KW45 est tenue fermée par un RÉGLAGE, pas par du code.**

---

## Les temps

| Temps | État | Document |
|---|---|---|
| ① Lire le diagnostic S1 + la source | **fait** | [`01-SOURCE-ANALYSE.md`](01-SOURCE-ANALYSE.md) |
| ② Semer ce que la source prescrit | **ARRÊTÉ — condition d'arrêt remplie, zéro écriture** | [`02-SEMIS-ARRET.md`](02-SEMIS-ARRET.md) |
| ③ Re-mesurer KW45/Lohn | **verdicts rendus**, puis re-mesure faite sur staging | [`03-REMESURE.md`](03-REMESURE.md), [`04-REMESURE-STAGING.md`](04-REMESURE-STAGING.md) |
| ④ Re-mesure PAR LE GESTE | **ROUGE puis CORRIGÉ VERT par moi-même** — le geste persiste, en 20 à 111 s | [`05`](05-TEMPS4-GESTE.md), [`06`](06-TEMPS4-CORRECTION.md) |
| ⑤ Mesure PAR CLEF | ni (a) ni (b) : l'écriture part, réussit, la pièce RESTE — le défaut est la **latence** | [`07`](07-TEMPS5-VERDICT-CLEF.md), [`08`](08-TEMPS5-OU-PASSE-LE-TEMPS.md) |
| ⑤ bis | le fil est **libre** ; il attend **133 Mo** de journal pour un geste (97 % archive du jour) | [`09`](09-TEMPS5B-BLOQUE-OU-ATTEND.md) |
| ⑥ Étape 14 + fonctions | **joués, VERTS** — et **M01 reste `GESPERRT`** | [`10`](10-TEMPS6-ETAPE14-ET-FONCTIONS.md) |
| ⑦ « Wiederherstellen sans effet » | **FAUX** — refus correct (mois clos), dit en ~125 s | [`11`](11-TEMPS7-WIEDERHERSTELLEN-FAUX.md) |
| ⑧ La largeur de l'exigence | **mesurée** — **15 Dokumenttypen `Pflicht`**, qui ferment toutes les fonctions | [`12`](12-TEMPS8-LARGEUR-PFLICHT.md) |
| ⑨ Contre-épreuve train 24 + demande S2 | **le verrou ne bouge pas** sur le nouveau bundle ; le `geprüft` et les fonctions survivent au redéploiement | [`13`](13-TRAIN24-ET-DEMANDE-S2.md) |

### Les deux verdicts à moi que j'ai dû corriger

1. **Temps ④** : j'avais rendu ROUGE sur une durée **devinée**. Le geste
   persiste ; il met 20 à 135 s. Corrigé par moi, au temps ④ bis.
2. **Temps ③** : j'avais expliqué l'alerte « trop large » par
   `Funktionen: keine`. **Faux** — M01 porte maintenant trois fonctions et
   l'exigence ne s'est pas restreinte. Corrigé au temps ⑥, §4.

---

## ① Ce que la source prescrit réellement

Lecture intégrale de `paket/00-SOURCE-SIMULATION.pdf` (39 pages) et du
diagnostic S1 (`sim5-remesure-s1@08a39f44d`).

**La source ne prescrit aucune qualification Verwaltung à semer.** Elle
prescrit une **chaîne de gestes** — chapitre 3, étapes 10 à 16 (pages 8 et 9) —
par laquelle ces documents doivent venir à l'existence dans l'application :

- étape 12 (p.8) : le salarié dépose son Nachweis **dans sa propre session** ;
- étape 13 (p.8) : le bureau reprend la pièce dans le dossier typé — **le
  Speichern précisément prouvé cassé** ;
- étape 14 (p.8) : la Verwaltung juge `geprüft` / `unklar` / `ungültig` ;
- étape 15 (p.9) : l'Einsatzleitung relit l'affectation, lit les motifs de
  blocage et « **corrige le document dans le service responsable** ».

Et elle laisse explicitement les **valeurs** au choix de l'équipe (p.1 :
« Choisissez vos personnes, vos dates, vos montants et vos pièces
d'exercice »), ce que la fixture confirme d'elle-même (`03-FIXTURE-5-MA.json`,
champ `origin` : « le PDF laisse les valeurs au choix »).

Recherche exhaustive sur les 39 pages : **aucune** table fonction → document,
**aucun** catalogue de Prüfungsscheine. Le catalogue listé dans l'alerte de
M02 vient du **code de l'application**, pas de la source.

Enfin, le champ de fixture s'appelle littéralement
`qualification_state_after_step_15` : un état **attendu après** l'étape 15,
donc un **résultat de mesure**, pas un socle à installer.

## ② Pourquoi le semis est arrêté

Ma mission portait sa propre condition d'arrêt : « si la source ne prescrit
PAS ces qualifications, ARRÊTE le semis et consigne-le — on ne fabrique jamais
de données pour faire passer une mesure. » Elle est remplie. Trois motifs :

1. **Il n'y a rien à recopier.** La source ne porte aucun contenu à semer :
   tout semis serait inventé par moi, ce que la consigne « rien d'inventé »
   interdit à elle seule.
2. **Semer fabriquerait la sortie d'étapes mesurées.** Les documents manquants
   sont le produit des étapes 13/14, qui sont des cellules de ce banc et
   portent déjà l'écart `ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10`.
   Le semis corromprait le chapitre 3 en plus de KW45.
3. **Le blocage n'est pas une lacune de fixture : c'est le défaut lui-même.**
   La table de qualifications est vide **parce que l'application ne sait pas
   l'écrire** (`dokumentSpeichern` → `sSet` → `storage.js:711`, Speichern
   cliqué, aucun toast, **zéro requête réseau**). Le refus d'affectation KW45
   est donc un **refus correct**. Semer ferait disparaître le symptôme sans
   toucher au défaut, et afficherait une KW45 verte dans un état qu'aucun
   utilisateur réel ne peut atteindre — un faux vert.

La source prescrit d'ailleurs explicitement la conduite à tenir dans ce cas
exact (p.2) : « **Si ce n'est pas le cas, notez simplement le repère de
l'étape et ce qui bloque.** » Repère : **étapes 13/14, page 8.**

### Journal du semis

| Quoi | Où | Pourquoi | Page source |
|---|---|---|---|
| *(aucune écriture)* | — | semis arrêté avant tout geste | — |

Aucune session navigateur ouverte pour écrire. **La production n'a été touchée
à aucun moment, ni en lecture ni en écriture.**

## ③ Verdicts KW45/Lohn

| Cellule | Verdict |
|---|---|
| KW45 · M01 (Alice, A/150 SA) | **BLOQUÉ — refus correct de l'app** (mesuré par S1) |
| KW45 · M02 (Benoit, A/100 SI) | **BLOQUÉ — refus correct de l'app** (mesuré par S1) |
| Table de qualifications M01–M05 | **VIDE — mesuré** : 0 document, 0 fonction, 15 obligations bloquantes chacun |
| KW45 · M03, M04, M05 | **NON MESURÉ** — ciblage de carte à reprendre par l'en-tête de section |
| KW45 · Lohn | **BLOQUÉ EN AMONT** — le 0 Einsatz est la conséquence correcte d'un blocage amont, pas un défaut du module Lohn |

La re-mesure a ensuite **réellement eu lieu** (25.10, 08h34 UTC, build
`index-C6paDQ0l.js`) : le blocage `.env` a été levé sans rien deviner — le
nom d'hôte de **production** est une constante **déjà commitée** dans
`src/supabase.js`, recoupée avec le bundle servi, et celui du **staging** est
lu dans le bundle du staging lui-même. La garde anti-production est donc
armée avec la **vraie** adresse de production, et bloque réellement.

Ce que la mesure donne, en lecture seule (captures à l'appui) :

- **Table de qualifications VIDE pour les cinq** : 0 document chacun.
  L'inférence de S1 devient une mesure.
- **Et un fait que S1 ne pouvait pas voir : `Funktionen: keine`** pour les
  cinq. La fixture prescrit des fonctions à chacun ; l'application n'en porte
  aucune. Ce n'est donc pas seulement le document qui manque, **l'affectation
  de fonction manque aussi** — même pipeline d'écriture Verwaltung.
- **Cela explique l'alerte « trop large » de M02** qui étonnait S1 : sans
  fonction déclarée, l'app ne peut restreindre l'exigence à aucune fonction,
  et les 15 obligations deviennent toutes bloquantes. Ce n'était pas un
  second défaut, mais la conséquence lisible du premier.
- **KW45 n'est pas vide de travail** : 38 cartes, la première portant
  `SA offen · SI offen`. Elle est vide d'**affectations**.
- **M03/M04/M05 restent NON MESURÉS** : le texte d'une carte ne porte pas le
  nom du chantier (il est dans l'en-tête de section). S1 ciblait par
  géométrie pour cette raison ; j'ai durci la mauvaise dimension et j'échoue
  au même endroit, pour une autre raison. À reprendre par l'en-tête.

Détail : `04-REMESURE-STAGING.md`.

---

## Ce qu'il faut pour débloquer KW45 pour de vrai

1. **Correction de code** (hors de mon mandat : « AUCUNE modification de code
   d'app ») fermant l'écart de persistance Verwaltung — piste déjà donnée :
   `storage.js:711`, `ist/kapitel-03-04.json`.
2. Puis **rejeu Verwaltung** des étapes S013/S015/S017/S019/S020 **dans
   l'application**, pour que les documents existent réellement.
3. Alors seulement KW45 peut recevoir une affectation qui tienne, et la mesure
   Lohn KW45 redevient une mesure.

*Point de configuration d'environnement, indépendant* : poser
`VITE_SUPABASE_URL_STAGING` et `VITE_SUPABASE_URL_PRODUKTION` dans les
réglages de l'environnement de session rendrait
`scripts/sim5/kw45-remesure-25-10.mjs` rejouable tel quel.

## Sources et preuves

- `01-SOURCE-ANALYSE.md`, `02-SEMIS-ARRET.md`, `03-REMESURE.md` (ce lot)
- `scripts/sim5/kw45-remesure-25-10.mjs` (ce lot — mesure prête, ne sème rien)
- `REMESURE-24-10/S1/DEBLOCAGE-KW45.md` (`sim5-remesure-s1@08a39f44d`)
- `paket/00-SOURCE-SIMULATION.pdf` (p.1, p.2, p.8, p.9)
- `paket/03-FIXTURE-5-MA.json` (`origin`, `qualification_state_after_step_15`)
- `ist/kapitel-03.json`, `ist/kapitel-03-04.json`, `ist/kapitel-06.json`

## État réel de M01 sur le staging (à relire avant tout geste)

| | |
|---|---|
| Pièces **actives** | **1** × « Prüfungsschein 150 SA Sakra », **✓ GEPRÜFT** (étape 14 jouée le 25.10 à 12:31) |
| **Fonctions** | **3** — `100 SI · 150 SA · 250 BAE`, celles de la fixture |
| Pièces au **Papierkorb** | **2**, chacune avec son motif |
| Planifiable ? | **NON** — jeton `GESPERRT`, 3 fonctions sur 3 bloquées |

⚠ Les 2 pièces archivées **ne peuvent pas revenir** tant que le **mois 2026-10
est clos** (`monatsWache` refuse le retour, pas le retrait). Elles ne sont pas
perdues. Rouvrir le mois est une décision de la coordination, pas la mienne.

## Ce qui reste, et qui n'est pas à moi

1. **La LARGEUR de l'exigence — MESURÉE au temps ⑧, et la décision n'est pas
   à moi.** 15 types sur 24 sont `Pflicht` ; les 13 Prüfungsscheine le sont
   tous. Question de **Soll** à trancher par la coordination : les
   Prüfungsscheine doivent-ils être `Pflicht` (exigés de tous) ou
   `Voraussetzung für Funktionen` (exigés de qui exerce la fonction) ? Si
   c'est la seconde, KW45 se ferme avec **treize cases à décocher**, pas avec
   du code. Je n'ai rien décoché : c'est une configuration du monde.
2. **M02 à M05** : la chaîne n'a été jouée que sur **M01**. Même geste,
   ~2 min par écriture, fonctions prescrites par la fixture.
3. **Le correctif du journal** : porté par `lot-file-cliente-latenz`, pas par
   moi. Mon temps ⑦ lui ajoute un fait : **même un refus qui n'écrit rien met
   ~125 s** — le coût ne frappe donc pas que les écritures.
4. **S024** (course d'écritures `app_state` en rafale) : pas à moi. Non
   recroisé depuis.

## Le train 24 et mes mesures

Toutes les passes des temps ⑥ et ⑦ relèvent le morceau servi **au début et à
la fin**. Toutes valent `index-BpVJWF4F.js` des deux côtés : **aucune passe
mixte, rien à rejouer de ce chef.**

**La bascule a eu lieu — et de justesse.** Relevé direct du staging :
`index-BpVJWF4F.js` à 12:05:30 UTC (fin de mon dernier banc), puis
**`index-D4ndsxHK.js` à 12:08:03 UTC**, confirmé stable. La fenêtre de
bascule est ]12:05:30 ; 12:08:03] — **~2,5 min après ma dernière lecture.**

Conséquence pour la suite : **mes six points de latence (20 · 111 · 118 ·
127 · 135 · 127,9 s) appartiennent tous à `index-BpVJWF4F.js`.** Toute mesure
prise à partir de 12:08 porte sur `index-D4ndsxHK.js` et ne se compare pas
directement aux miennes sans le dire.
