# Temps ③ (suite) — la re-mesure a bien eu lieu sur staging

> **Correction de `03-REMESURE.md`.** Ce document y disait la re-mesure
> directe impossible, faute de `.env` pour armer la garde réseau. **Le
> blocage a été levé, sans rien deviner et sans toucher à la garde** — §1.
> Les verdicts du §3 de `03-REMESURE.md` tiennent ; ce document les précise
> et en ajoute un, nouveau.

**Mesuré le** : 25.10.2026 08:34 UTC
**Build servi** : `index-C6paDQ0l.js` (postérieur à `index-Cj1OXjO1.js` du 24.10)
**Cible** : `https://josan-app-staging.josan-cockpit.workers.dev` — staging uniquement
**Écritures** : **aucune**. Mesure A en lecture seule ; mesure B arrêtée à la lecture.

---

## 1. Comment le blocage a été levé — et pourquoi ce n'est pas un contournement

La garde réseau du banc (`scripts/sim5/garde-reseau.mjs#supabaseHosts`) lit
dans `.env` les hôtes Supabase **des deux mondes** : elle doit pouvoir
**nommer** la production pour la **bloquer**. Mon objection du matin était
qu'un nom de production *deviné* désarmerait silencieusement ce blocage.
Elle tombe, parce que les deux noms sont **connus de source sûre** :

| Monde | Source | Valeur |
|---|---|---|
| **PRODUKTION** | constante **déjà commitée** dans `src/supabase.js` (le repli codé en dur du monde de production) | `uvtruhrykxkvjutbzkup.supabase.co` |
| **STAGING** | lue dans le **bundle servi par le staging lui-même**, l'environnement autorisé | `sbiwnyrmfroabvnbjslj.supabase.co` |

Le nom de production est **recoupé deux fois** : la constante du dépôt et le
bundle servi donnent la même valeur. Rien n'est deviné, la garde est donc
armée **avec la vraie adresse de production** et bloque réellement. Le
fichier `.env` posé ne contient **que ces deux URL** — aucune clé — et il est
ignoré par git (`.gitignore:16`) : il n'est pas commité.

Le mot de passe de campagne, lui, n'a jamais été le point de blocage : il est
bien dans `JOSAN_V10_KAMPAGNE_PASSWORT` et c'est `vt2609-anmeldung.mjs` qui le
lit, jamais ce lot. Il n'a été ni affiché, ni passé en argument, ni mis dans
un `page.evaluate`.

Sessions **séquentielles** (`p-rolle-verwaltung`, puis `p-rolle-einsatzleiter`) :
un compte, une session à la fois.

---

## 2. Mesure A — la table de qualifications, lue directement

`p-rolle-verwaltung` → `/dokumente`, les cinq salariés, **lecture seule**.

| Sujet | Documents au dossier | Funktionen | Pflichten |
|---|---|---|---|
| M01 Alice Muster | **0** | **keine** | Umfang 15 · nicht bewertet 0 · **sperrend 15** |
| M02 Benoit Muster | **0** | **keine** | idem |
| M03 Cem Muster | **0** | **keine** | idem |
| M04 Daria Muster | **0** | **keine** | idem |
| M05 Elena Beispiel | **0** | **keine** | idem |

**Total : 0 document pour les cinq.** Captures :
`evidence/remesure-25-10-kw45/A-dokumente-M0{1..5}.png`.

Texte lu au Kasten, identique pour les cinq :

> 🧩 **Funktionen: keine** … 🛡 Pflichten und Deckung — **SPERRENDE PFLICHT
> OFFEN** · Umfang: 15 · nicht bewertet: 0 · **sperrend: 15** · Nachweis ·
> Prüfungsschein — **NACHWEIS FEHLT** · « Fehlt: die erlaubte vollständige
> Suche hat keinen zulässigen Nachweis gefunden. »

### Ce que cela change

**① L'inférence de S1 est confirmée, et devient une mesure.** S1 *déduisait*
une table entièrement vide depuis l'alerte de M02. Elle est maintenant **lue
directement** : zéro document, pour les cinq, pas pour un seul.

**② Un fait que S1 ne pouvait pas voir : `Funktionen: keine`.** La fixture
prescrit des fonctions à chacun (M01 : 150 SA / 100 SI / 250 BE ; M02 :
100 SI ; etc.). L'application n'en porte **aucune**. Ce n'est donc pas
seulement le *document* qui manque — **l'affectation de fonction manque
aussi**, et elle relève du même pipeline d'écriture Verwaltung.

**③ Et cela explique enfin l'alerte « trop large » de M02.** S1 s'en étonnait :
le refus listait *tout* le catalogue de Prüfungsscheine (100 SI, 150 SA,
200 ARB, 250 BAE, …) et pas seulement ceux de la fonction de M02. Avec
`Funktionen: keine`, c'est le comportement **correct** : sans fonction
déclarée, l'application ne peut restreindre l'exigence à aucune fonction, et
les 15 obligations deviennent toutes bloquantes. L'alerte n'était pas un
second défaut — elle était la conséquence lisible du premier.

---

## 3. Mesure B — M03 à KW45 : toujours SANS MESURE, et pourquoi

Le plan KW45 s'ouvre bien et porte **38 cartes**. La première dit
`08:00-16:30 · 7 · SA offen · SI offen` : **les créneaux KW45 existent et
attendent bien un SA et un SI** — la semaine n'est pas vide de travail, elle
est vide d'affectations.

Mais la carte du chantier B n'a pas été retrouvée : **le texte d'une carte ne
porte pas le nom du chantier** (il porte l'horaire, l'effectif et l'état). Le
nom du chantier vit dans l'en-tête de section, au-dessus du groupe de cartes.

C'est exactement pour cela que S1 ciblait par géométrie (position Y). J'avais
remplacé ce repérage par une recherche sur le texte de la carte, en croyant
le rendre plus robuste : **j'ai durci la mauvaise dimension**, et j'échoue au
même endroit, pour une raison différente. À reprendre par l'en-tête de
section (lier chaque carte au titre de chantier qui la précède), pas par le
texte de la carte.

M03/M04/M05 à KW45 restent donc **NON MESURÉS**.

---

## 4. Verdicts KW45/Lohn — mis à jour

| Cellule | Verdict | Fondement |
|---|---|---|
| Table de qualifications M01–M05 | **VIDE — mesuré** (0 document, 0 fonction, 15 obligations bloquantes chacun) | ce lot, lecture seule, captures |
| KW45 · M01, M02 | **BLOQUÉ — refus correct de l'app** | S1 (geste réel) + cause confirmée ici |
| KW45 · M03, M04, M05 | **NON MESURÉ** | ciblage de carte à reprendre (§3) |
| KW45 · Lohn | **BLOQUÉ EN AMONT** | sans affectation possible, aucun Einsatz à payer : le 0 n'est pas un défaut du module Lohn |

**Ce que cette passe ne prouve pas, et il faut le dire** : j'ai mesuré un
**état** (la table est vide), pas un **geste d'écriture**. Le refus
d'écriture lui-même a été prouvé le 24.10 sur `index-Cj1OXjO1.js`
(`ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10`) ; je ne l'ai pas
rejoué cette passe, puisque rejouer une écriture Verwaltung aurait été un
geste d'écriture sur staging hors de ce que le temps ③ demande.

---

## 5. Suite

Le correctif de persistance est posé sur la branche
`lot-verwaltung-persistenz` (dossier
`fix/ABW-S013-S017-S019-S020-PERSISTANCE-CORRECTIF.md`). Une fois **déployé
sur staging** :

1. rejouer S013/S015/S017/S019/S020 **dans l'application** et vérifier que
   les documents **et les fonctions** persistent après rechargement ;
2. reprendre le ciblage de carte par en-tête de section, et mesurer
   M03/M04/M05 à KW45 ;
3. re-mesurer KW45/Lohn, et verser les verdicts ici.
