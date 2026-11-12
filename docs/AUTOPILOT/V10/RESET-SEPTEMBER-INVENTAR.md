# LE RESET DE SEPTEMBRE : LA LISTE NOMMEE, AVANT LE GESTE

Dossier K-1333, clef `moteur|reset-de-production-septembre-donnees-de-test-effacees-stammdaten-gardees`.
Mesure du 03.09.2026 entre 01h20 et 02h10, sur la base de production `josan` (`uvtruhrykxkvjutbzkup`, eu-central-1).
Lecture seule de bout en bout. **Rien n'a ete efface, rien n'a ete ecrit.**

La decision de le propriétaire du 02.09, verbatim : « on va commencer l'exploitation de l'app en septembre.. tout ce qui est la comme donnee de test sera completement efface .. sauf les Stammdaten, les bases de donnees des Mitarbeiter ou tout ce qui etait entre avant le tout premier test ».

Ce document est la liste nommee qu'elle appelle. Il ne propose aucun geste : il donne a le propriétaire de quoi trancher.

---

## 1. LE FAIT QUI PASSE AVANT LA LISTE : LA PRODUCTION EST ARRETEE

En cherchant a jouer le recensement a l'ecran, la connexion a ete refusee. Les huit comptes de role de la campagne ont ete essayes un par un contre l'API d'authentification. Les huit repondent la meme chose, et ce n'est pas un mot de passe faux :

```
HTTP 402 Payment Required
{"message":"Service for this project is restricted due to the following violations:
  exceed_egress_quota. The project owner must upgrade their plan or remove spend caps
  to restore service."}
```

Le meme 402 sort de `/auth/v1/token`, de `/auth/v1/health` et de `/rest/v1/app_state`. Le plan de controle, lui, se porte bien : le projet est `ACTIVE_HEALTHY` et les lectures SQL par l'API de gestion passent toujours, ce qui est la seule raison pour laquelle l'inventaire ci-dessous a pu etre fait.

Ce que cela veut dire, en clair. La page `josan-cockpit.de` se charge encore, parce qu'elle est servie par Cloudflare et non par Supabase. Mais **personne ne peut se connecter, ni lire, ni ecrire une seule donnee**. L'application est une coquille. Le quota de trafic sortant du mois est depasse et le fournisseur a coupe le service de donnees.

Seul le proprietaire du projet peut lever cela, dans son tableau de bord Supabase : passer au plan superieur, ou retirer le plafond de depense. Aucun tick du moteur ne peut le faire a sa place. **C'est le premier geste, et il precede tout demarrage d'exploitation en septembre.**

## 2. LA PORTE ACCUSE LA PERSONNE D'UNE PANNE QUI N'EST PAS LA SIENNE

Mesure a l'ecran, en production, capture `v10-k1333-anmeldung-402.jpeg`. Pendant que le serveur repond 402 avec le message ci-dessus, l'ecran d'Anmeldung affiche :

> E-Mail oder Passwort falsch.

`anmeldeFehlerText` (`src/AuthGate.jsx`, l. 254 a 266) trie trois causes et les nomme bien : le cable coupe (statut 0), le rate-limit (429), le compte jamais active. Tout le reste tombe dans le defaut, qui accuse la personne. Le 402 tombe dans ce reste.

C'est exactement la faute que le travail du 02.09 a reparee sur cet ecran, avec le bon raisonnement ecrit dans le commentaire au dessus de la fonction : trois causes ont ete nommees, une quatrieme est restee. Le jour ou la maison entiere ne peut plus entrer, chaque salarie lira qu'il a mal tape son mot de passe, retapera, appellera la Disposition, et la Disposition ne trouvera rien. La doctrine de la maison le dit deja : un refus exige son motif.

Le defaut est porte au registre. Il n'est pas repare ici : `src/AuthGate.jsx` et `src/i18n.js` etaient en cours d'ecriture par un autre worker vivant pendant ce tick, et deux mains dans le meme fichier se detruisent.

## 3. CE QUE PESE LA BASE, ET CE QUE LE RESET RENDRAIT

`app_state` porte **393 clefs pour 4 439 043 octets**.

Quatre familles a elles seules font **69,4 % du poids, soit 3 080 851 octets sur 80 clefs**, et pas une ne porte de donnee metier vivante :

| Famille | Clefs | Octets | Ce que c'est |
|---|---|---|---|
| `backup:*` | 3 | 2 183 665 | deux photographies de remise a zero (20.07 et 08.08) et un nettoyage de chantier |
| `state:eventlog` + `state:eventlog_archiv` | 2 | 697 500 | le journal des evenements et son archive |
| `state:notifv2` + `state:notifstatus` | 2 | 159 873 | les notifications et leurs accuses |
| `demo:*` | 74 | 52 221 | le jeu de demonstration |

Le rapprochement s'impose de lui-meme avec le paragraphe 1, et il est donne comme rapprochement, pas comme mesure : le quota depasse est un quota de **trafic sortant**, et les deux tiers de ce que la base rend a chaque lecture sont de l'histoire morte. Ce que coute reellement chaque ecran en octets n'a pas ete mesure par ce tick ; cela se mesure, et cela vaut d'etre mesure avant de payer un plan superieur.

## 4. LA LISTE NOMMEE

### 4.1 Ce qui reste, parce que c'est la maison

Les **14 comptes reels**, crees du 12.07 au 09.08, avec leur role : `wilfried_r@yahoo.fr` (administrator), `a.begue@josan-gmbh.de` (geschaeftsfuehrung), `kayathie@yahoo.fr` (einsatzleiter), `medsonskeitchs@yahoo.fr` (lohn), `praddimitri@gmail.com` (verwaltung), `yannickfoko91@gmail.com` et `berbatov_kanel@yahoo.fr` (materialwirtschaft), `asaphnana@yahoo.fr`, `leotachum@gmail.com` et `alexandre54@rocketmail.com` (ln_manager), `ulrich.dumez@yahoo.com` (teamleiter), `roidedieu115@gmail.com`, `mendymendo@yahoo.fr` et `michelnyapeye@yahoo.fr` (mitarbeiter).

Les **Stammdaten** de `app:stammdaten`, qui sont le parametrage de la maison et non une saisie : `verbrauch`, `verbrauchBus`, `preis`, `dispoPin`, `rollen` (13 profils), `zielStunden` (40), `istToleranz` (15), `urlaubTage` (25), `pausenregel`, `absenzRegeln` (7 modeles), `vertragStunden`, `dokumentRegel`, `fuelBudget`, `chefTel`, `imports`, et les **8 clients** (InfraGo, DB Bahnbau, DB InfraGO, Spitzke, Leonhard Weiss, Fwd, Sonstige, DB InfraGO (Demo)).

Les **clefs de configuration**, qui se paramètrent et ne se saisissent pas : `app:ui`, `app:demoglobal`, `state:lohnkonfig`, `state:bareme` (le bareme de notation et son historique), `state:datencenter` (11 categories de documents), `state:buerokonfig`, `state:verf`.

Les **caches d'adresses** : `geo:*` et `route:*`, 137 clefs pour 3 657 octets. Ils ne portent aucune donnee metier, ils evitent de repayer un geocodage. Les effacer ne libere rien et coute des appels. Deux exceptions nommees au paragraphe 4.2.

Les **dossiers du personnel** : `state:personalakte` (60 documents, 7 acces medicaux, deplaces le 02.09) et la part reelle de `state:verwaltung`.

### 4.2 Ce qui part, parce que c'est du test ou de l'histoire

Les **4 familles lourdes** du paragraphe 3 en entier : `backup:*`, `demo:*`, `state:eventlog`, `state:eventlog_archiv`, `state:notifv2`, `state:notifstatus`.

Le **plan en entier** : `plan:index` et les 28 `plan:week:*`, 29 clefs pour 30 824 octets. Aucune de ces semaines n'est une semaine d'exploitation. Neuf d'entre elles sont les semaines egarees deja constatees sous n412 (`14.08-20.08.28`, `11.08-17.08.36`, `10.08-16.08.76`, `26.07-01.08.77`, `02.08-08.08.77`, `26.12-01.01.78`, `02.01-08.01.78`, `30.01-05.02.78`, `27.02-05.03.78`) ; elles partent avec le reset, il n'y a pas a les nettoyer a la main.

Les **8 comptes de role** `p-rolle-*@josan-test.invalid`, crees du 28.08 au 02.09, et leurs entrees dans `state:dispoprofiles`.

Les **clefs de sonde** nees d'un test et qui n'ont pas d'autre vie : `state:ft_s144_sonde`, `state:ft_s144_sonde2`, `chat:konv:b_10-08-16-08-26_b0`.

Les **deux caches geographiques de test**, nommes parce qu'ils portent leur origine dans leur nom : `geo:p-test69-str-1-67059-ludwigshafen` et `geo:douala-dizangue`.

Les **42 clefs deja vides** ne demandent aucun geste ; il faut seulement qu'un reset ne les remplace pas par `{}` quand la forme attendue est `[]`.

### 4.3 Les six endroits ou le test et le reel dorment dans la meme clef

C'est ici que se joue toute la difficulte, et c'est la raison pour laquelle aucun geste ne peut se faire clef par clef.

| Clef et champ | Total | De test | A garder |
|---|---|---|---|
| `app:stammdaten.mitarbeiter` | 76 | 9 | **67** |
| `state:fuhrpark.fahrzeuge` | 48 | 6 | **42** |
| `state:fuhrpark.versicherungen` | 33 | 1 | **32** |
| `state:fuhrpark.zuordnungen` | 19 | 19 | 0 |
| `state:material.inventar` | 27 | 3 | **24** |
| `state:material.bewegungen` | 143 | 137 | 6 |
| `state:material.audit` | 157 | 144 | 13 |
| `app:stammdaten.baustellenAdr` | 1 | 1 | 0 |

Les 9 Mitarbeiter de test sont `T4-MA-STORNO`, `T14-MA-B`, `T14-MA-C`, `P-R01-VOLLZEIT`, `P-R01-TEILZEIT80`, `P-R01-TZ80-OHNE-Z`, `P-R01-GERING36`, `P-R01-WERKSTUDENT`, `P-R01-BUERO`. Les 67 autres sont des personnes reelles.

**La lecon que ce tick a payee, et qu'il faut lire avant d'ecrire le geste.** Le premier filtre essaye ne cherchait que les marqueurs `P-*` et `FINALTEST`. Il rendait `state:antraege` a 11 de test sur 14, et donnait les 3 restants comme reels : ils s'appellent `T14-MA-B`, `T14-MA-B` et `T4-MA-STORNO`. Ce sont des donnees de test de juillet, d'une cohorte anterieure dont le filtre ignorait le nom. **Un geste construit sur « efface ce qui ressemble a du test » laissera derriere lui toutes les cohortes qu'il ne connait pas.**

La consequence est une regle, et c'est la recommandation principale de ce document : **le geste doit garder par liste nommee, jamais effacer par ressemblance.** On ne demande pas « cet objet a-t-il l'air d'un test », on demande « cet objet est-il dans la liste de ce qui reste ». Les 67 Mitarbeiter, les 42 vehicules, les 24 articles d'inventaire, les 14 comptes, les clefs de configuration du paragraphe 4.1 : tout le reste s'en va. Ce qu'un filtre ne reconnait pas disparait, au lieu de survivre.

## 5. POURQUOI LE WERKSRESET N'EST PAS LE GESTE

Le Werksreset existe (`src/lib/backup.js`, R26) et il fait bien son travail, mais son travail est autre : il efface le monde. Sa liste de remise a zero contient `state:eventlog_archiv` comme elle contient tout le reste, et la portee de la sortie d'usine est ecrite ainsi depuis le debut : ce qui se paramètre reste, ce qui se saisit part.

Or ce que le propriétaire demande n'est ni l'un ni l'autre. Il demande de garder des **saisies** : les 67 Mitarbeiter sont des saisies, les 42 vehicules sont des saisies, les 24 articles d'inventaire sont des saisies. Le Werksreset les emporterait tous.

Il faut donc un geste nouveau, qui n'existe pas aujourd'hui. Ce document ne l'ecrit pas : il en donne la matiere et la regle (paragraphe 4.3), et attend l'accord de le propriétaire sur la liste avant qu'une seule ligne en soit ecrite.

## 6. CE QUI RESTE A TRANCHER PAR LE PROPRIÉTAIRE

1. Lever la restriction Supabase. Rien d'autre ne peut avancer tant que la base refuse les lectures. C'est le paragraphe 1, et cela ne se delegue pas.
2. La liste du paragraphe 4.1 est-elle complete et juste ? Ce sont les 67 noms, les 42 vehicules et les 24 articles qui comptent : il faut qu'il les regarde.
3. Les **8 clients** restent-ils tous, y compris « DB InfraGO (Demo) » qui porte son origine dans son nom ?
4. Les **13 documents d'audit materiel** et les **6 mouvements** juges non-test au paragraphe 4.3 : histoire a garder, ou histoire a jeter avec le reste ? L'inventaire ne peut pas trancher cela, seul l'usage le sait.
5. La sauvegarde d'avant le geste. Un reset sans photographie prealable est irreversible, et les deux `backup:*` existants datent de juillet et d'aout. La photographie doit etre prise, et prise ailleurs que dans `app_state`, dont le poids est precisement le probleme.

## 7. CE QUE CE TICK N'A PAS PU JOUER

Le recensement devait etre lu a l'ecran de chaque module, module par module, et non seulement en base. Cela n'a pas pu etre fait : la production refuse toute authentification depuis le 402 du paragraphe 1. La seule chose qui ait pu etre jouee a l'ecran est l'ecran d'Anmeldung lui-meme, et il a rendu le defaut du paragraphe 2.

Cette part reste ouverte et est deposee au registre. Elle se rejouera telle quelle le jour ou la base repondra de nouveau : ouvrir Verwaltung, Fuhrpark, Material et Planung, et lire a l'ecran les 76, les 48, les 27 et les 29 semaines que la base annonce ici.
