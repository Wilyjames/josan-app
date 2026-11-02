# Temps ③ — Re-mesure des cellules KW45/Lohn : verdicts

## 0. Rappel de la situation au moment de mesurer

Le temps ② a arrêté le semis : **aucune cellule n'a été débloquée.** La
consigne du temps ③ (« re-mesurer les cellules KW45/Lohn débloquées ») porte
donc sur un ensemble vide au sens strict. Ce que je mesure à la place, et qui
est la seule chose honnête à mesurer : **l'état réel des cellules KW45/Lohn**,
pour que la semaine cesse d'être « blanche, cause inconnue » et devienne
« bloquée, cause nommée et prouvée ».

## 1. Ce que j'ai tenté de mesurer

Script écrit et versé sur cette branche :
`scripts/sim5/kw45-remesure-25-10.mjs`. Il ne sème rien, ne clique aucun
Speichern, n'ouvre aucun formulaire de création et ne force aucune
affectation. Trois mesures prévues :

- **A · La table de qualifications, en LECTURE SEULE.** `p-rolle-verwaltung`
  → `/dokumente`, pour M01–M05 : combien de documents typés chaque dossier
  porte-t-il réellement ? S1 a **inféré** une table entièrement vide à partir
  de l'alerte de M02 ; cette mesure la **lit** directement. L'infirmer aurait
  été aussi utile que la confirmer.
- **B · M03 à KW45.** `p-rolle-einsatzleiter` → `/plan` → KW45 : la tentative
  d'affectation de Cem Muster (site B, 150 SA) que S1 a laissée **non
  concluante** (son script ciblait la carte par position Y et a expiré). Mon
  script parcourt toutes les cartes et retient celle du chantier B par son
  texte. Le geste s'arrête à la lecture du refus.
- **C · Le build servi**, pour horodater.

Sessions **séquentielles** (un compte = une session navigateur à la fois),
staging uniquement.

## 2. Résultat : SANS MESURE — et pourquoi je ne l'ai pas contourné

```
A_table_qualifications : SANS MESURE — ENOENT: .../josan-app/.env
B_m03_kw45             : SANS MESURE — ENOENT: .../josan-app/.env
```

**Ce n'est pas l'application qui a refusé : c'est la garde réseau du banc qui
n'a pas pu être armée.** `scripts/sim5/garde-reseau.mjs` → `supabaseHosts()`
lit dans `.env` les hôtes Supabase **des deux mondes**, précisément pour
pouvoir reconnaître et **abandonner toute requête vers l'hôte de
PRODUCTION**. `ouvrirCompte()` l'appelle inconditionnellement et refuse
d'ouvrir un contexte si la garde n'est pas posée.

Dans ce conteneur :

| Élément | État |
|---|---|
| `JOSAN_V10_KAMPAGNE_PASSWORT` | **présent** (coffre d'environnement, lu par `geheimnisLesen`) |
| `.env` (hôtes Supabase des deux mondes) | **absent** — seul `.env.example` existe, valeurs en placeholder |
| `~/JosanV10/sim5-state/` (sessions enregistrées) | **absent** — aucun état de compte à rejouer |

Deux contournements existaient. **Je les ai écartés tous les deux, et c'est
délibéré :**

1. **Fabriquer un `.env` en devinant les noms d'hôtes Supabase.** Le rôle de
   ce fichier ici est de nommer l'hôte de **production** pour le bloquer. Un
   nom deviné faux désarme le blocage sans rien dire : la garde laisserait
   passer la production en croyant l'avoir reconnue. Sur une mission dont la
   règle la plus dure est « la PRODUCTION est INTERDITE », deviner cette
   valeur serait le geste le plus dangereux du lot. Et je ne la connais pas.
2. **Court-circuiter `supabaseHosts()` / `gardeJeuPoser`.** Cela revient à
   retirer le garde-fou anti-production pour pouvoir mesurer. Une mesure
   obtenue en désarmant la protection qui la rend sûre ne vaut pas la mesure.

La convention du projet tranche d'ailleurs déjà le cas, en en-tête de
`scripts/v10/oeil/vt2609-anmeldung.mjs` :

> « un echec de connexion ne devient JAMAIS un vert : il devient **SANS
> MESURE, avec son motif**. »

C'est ce que je consigne : **SANS MESURE, motif : `.env` absent du conteneur,
garde réseau anti-production non armable.**

**Ce qu'il faut pour lever ce point** (configuration d'environnement, pas
code) : poser `VITE_SUPABASE_URL_STAGING` et `VITE_SUPABASE_URL_PRODUKTION`
dans les réglages de l'environnement de session, puis rejouer
`node scripts/sim5/kw45-remesure-25-10.mjs`. Le script est prêt et attend.

## 3. Verdicts des cellules KW45/Lohn

Ces verdicts ne dépendent **pas** du point 2 : ils reposent sur la mesure déjà
faite et rendue par S1 (geste réel, refus lu à l'écran, captures), que le
temps ① a relue et recoupée avec la source et avec `ist/kapitel-03-04.json`.

| Cellule | Verdict | Fondement |
|---|---|---|
| KW45 · affectation M01 (Alice, A/150 SA) | **BLOQUÉ — refus correct de l'app** | S1, geste réel, alerte « fehlt » sur les documents requis ; capture `evidence/remesure-24-10-chap6-s027-s028/s028-apres-choix.png` |
| KW45 · affectation M02 (Benoit, A/100 SI) | **BLOQUÉ — refus correct de l'app** | S1, geste réel, catalogue de Prüfungsscheine entier listé manquant ; capture `evidence/deblocage-kw45-m02-m03/m02-apres-choix.png` |
| KW45 · affectation M03 (Cem, B/150 SA) | **NON MESURÉ** | non concluant chez S1 (ciblage de carte) ; non rejoué ici (`.env` absent) — script prêt |
| KW45 · affectation M04, M05 | **NON MESURÉ** | jamais tentées ; même cause attendue, mais attendue n'est pas mesurée |
| KW45 · Lohn (paie de la semaine) | **BLOQUÉ EN AMONT — ce n'est pas un écart de paie** | sans affectation possible, aucun Einsatz à payer : le 0 mesuré par S1B est la conséquence correcte d'un blocage amont, pas un défaut du module Lohn |

**Cause unique, en amont de toutes ces cellules** : l'écart de persistance
Verwaltung `ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10`
(`ist/kapitel-03-04.json`) — `dokumentSpeichern` → `sSet` →
`storage.js:711 seriellSchreiben` : Speichern cliqué, aucun toast, **zéro
requête réseau** vers la ressource métier. Repère d'étape de la source :
**étapes 13/14, page 8.**

## 4. Le point qui compte pour la lecture du banc

La semaine KW45 blanche **n'est pas un trou de couverture à combler.** C'est
le symptôme terminal, visible côté paie, d'un défaut de persistance réel et
déjà mesuré trois chapitres plus haut. À ce titre c'est une **détection
juste**, et la laisser visible vaut mieux que la faire disparaître.

Un semis l'aurait rendue verte sans corriger quoi que ce soit, dans un état
qu'aucun utilisateur réel ne peut atteindre avec l'application d'aujourd'hui.
La KW45 redeviendra mesurable quand `storage.js:711` sera corrigé et les
étapes S013/S015/S017/S019/S020 rejouées **dans l'application** — pas avant,
et par ce chemin-là seulement.
