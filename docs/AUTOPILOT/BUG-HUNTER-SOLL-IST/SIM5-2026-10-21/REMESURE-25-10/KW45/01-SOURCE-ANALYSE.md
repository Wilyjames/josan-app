# Temps ① — Ce que la source PRESCRIT comme qualifications Verwaltung

Lot : `sim5-kw45-deblocage` (branche partie de `pose-train17`).
Mission reçue : débloquer la semaine KW45 restée blanche dans les mesures Lohn,
en semant sur staging « EXACTEMENT ce que la source prescrit » comme
qualifications Verwaltung.

Ce document répond à la seule question qui commande la suite :
**la source prescrit-elle des qualifications Verwaltung à semer ?**

---

## 1. Le diagnostic S1 que je reprends

Branche `origin/sim5-remesure-s1` @ `08a39f44d`, document
`REMESURE-24-10/S1/DEBLOCAGE-KW45.md`. Lu intégralement. Ce qu'il établit :

- La précondition T3 est levée depuis le 23.10 (`sim5/kap-lohn@418b2e6344`) :
  ce n'est pas la cause du 0 Einsatz.
- Le geste d'affectation KW45 **existe et fonctionne** côté Einsatzleitung.
  Il est **correctement refusé** par la validation : M01 (Alice, A/150 SA) et
  M02 (Benoit, A/100 SI) tentés pour de vrai, refus à l'écran, rien forcé.
- L'alerte de M02 liste **la totalité du catalogue de Prüfungsscheine** comme
  manquante (100 SI, 150 SA, 200 ARB, 250 BAE, 275 MO Lf, 300 SAS, 325 BÜP,
  350 HBÜP, 375 HIB, 400 ATWS BED, 425 WS HFE), pas seulement ceux de sa
  fonction — motif d'une table de qualifications **entièrement vide pour tous
  les salariés**, pas d'une lacune individuelle.
- Cause nommée : l'écart de persistance Verwaltung déjà mesuré
  (`ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10`, `ist/kapitel-03-04.json`) —
  `dokumentSpeichern` → `sSet` → `storage.js:711 seriellSchreiben` : Speichern
  cliqué, aucun toast, **zéro requête réseau** vers la ressource métier.
- Verdict S1 : « aucun geste bureau ne peut lever ce blocage ».

Point à retenir pour la suite : **la table de qualifications est vide parce que
l'application ne sait pas l'écrire**, pas parce que personne n'a joué le geste.

---

## 2. Ce que la source prescrit réellement — lecture de `paket/00-SOURCE-SIMULATION.pdf`

### 2.1 Le chapitre 3 prescrit des GESTES, pas une table de données

Le chapitre 3 « Nous réclamons puis contrôlons réellement un document »
(**page 8**, étapes 10 à 14 ; **page 9**, étapes 15 et 16) décrit la chaîne par
laquelle les documents de qualification **viennent à l'existence** :

| Étape | Page | Ce que la source prescrit |
|---|---|---|
| 10 | 8 | Verwaltung → Dokumente & Scheine → Dokumenttypen Register : ouvrir un type, examiner nom, catégorie, Pflicht, fonctions conditionnées |
| 11 | 8 | Verwaltung choisit la personne et la pièce, `Dokument anfordern`, `Anforderung senden` |
| 12 | 8 | **Le salarié** reçoit la notification et dépose son Nachweis *dans sa propre session* (Bezeichnung, Ablaufdatum, Datei, Speichern) |
| 13 | 8 | **Le bureau reprend le justificatif dans le dossier typé** : `Dokument hinzufügen`, choisir le Dokumenttyp, les dates, le fichier, puis **Speichern** |
| 14 | 8 | Verwaltung rend un jugement : `geprüft` / `unklar` / `ungültig` |
| 15 | 9 | **L'Einsatzleitung relit la situation avant l'affectation** : « Lisez les motifs de blocage ou d'alerte : document obligatoire, fonction conditionnée, contrôle manquant ou échéance. Corrigez le document **dans le service responsable**, puis relisez la situation du plan. » |
| 16 | 9 | L'autre porte du Datencenter (`Prüfen`) |

L'étape 13 est **exactement l'écriture que S1 a prouvée cassée**. L'étape 15 est
**exactement la cellule qu'on me demande de débloquer** — et la source y
prescrit de *lire les motifs de blocage*, puis de corriger **dans le service
responsable** (Verwaltung, c'est-à-dire l'étape 13), pas de contourner.

### 2.2 La source ne donne AUCUNE valeur de qualification

Recherche exhaustive dans les 39 pages (`qualifik`, `qualific`, `Prüfungsschein`,
`Bahnarzt`, `psychologisch`, `Aufenthaltstitel`, puis les codes de fonction
`150 SA`, `100 SI`, `250 BE`, `200 ARB`, `325 BÜP`, `Tauglichkeit`, `Sehtest`) :

- **Aucune table fonction → document requis** dans la source.
- **Aucun catalogue de Prüfungsscheine** dans la source. Le catalogue listé dans
  l'alerte de M02 est celui du **code de l'application**, pas de la source.
- La seule occurrence nominative est à l'étape 12, page 8 :
  « Meine Nachweise (**Sehtest, Tauglichkeit …**) » — deux exemples, suivis de
  points de suspension, et dans la session **du salarié**.

La source dit au contraire, dès la **page 1** :

> « **Choisissez vos personnes, vos dates, vos montants et vos pièces
> d'exercice.** »

Et la fixture du banc le confirme elle-même — `paket/03-FIXTURE-5-MA.json`,
champ `origin` :

> « CHOIX SYNTHÉTIQUES DU CONCEPTEUR DE BANC ; **le PDF laisse les valeurs au
> choix** »

### 2.3 La fixture attend ces documents comme un RÉSULTAT, pas comme un socle

`paket/03-FIXTURE-5-MA.json` porte pour chaque salarié M01–M05 le champ :

```
"qualification_state_after_step_15":
    "documents typés requis valides pour la fonction et la date ; contrôle effectué"
```

Le nom du champ est littéralement **`after_step_15`** : c'est l'état **attendu
après** que les étapes 10 à 15 ont été jouées. C'est la description d'un
**résultat de mesure**, pas la description d'un état initial à installer.

### 2.4 La source interdit explicitement de présumer le succès

Page 2, « Comment nous jouons ensemble » :

> « Le document décrit des actions à réaliser ; **il ne déclare pas que la
> simulation a déjà réussi.** »

Même page, et c'est la consigne qui couvre *exactement* ma situation :

> « **Pour finir une situation** Le collègue suivant retrouve le bon objet et
> son nouvel état. **Si ce n'est pas le cas, notez simplement le repère de
> l'étape et ce qui bloque.** La séance se reprend à cet endroit, sans
> formulaire de protocole supplémentaire. »

La source prescrit donc, mot pour mot, le comportement à tenir quand le
collègue suivant (Einsatzleitung, étape 15) ne retrouve pas l'objet dans l'état
attendu : **noter l'étape et le blocage**. Elle ne prescrit pas de fabriquer
l'état.

### 2.5 La seule phrase qui pourrait ressembler à une autorisation de semis

Page 2 :

> « **Au départ** Répartissez les métiers et ouvrez les comptes de l'exercice.
> **Les données nécessaires peuvent être préparées par le bureau**, mais les
> confirmations, signatures et demandes du salarié se font dans sa propre
> session. »

Elle ne couvre pas ce semis, pour trois raisons :

1. « préparées **par le bureau** » = préparées **par le profil Verwaltung, dans
   l'application** — c'est-à-dire précisément les étapes 10 à 14. C'est la route
   que S1 a empruntée et que l'application refuse d'écrire. Un semis direct en
   base n'est pas « le bureau qui prépare », c'est le contournement de
   l'application.
2. La phrase réserve explicitement au salarié ce qui est à lui : l'étape 12
   (dépôt du Nachweis) se joue « dans sa propre session ». Un semis les
   fabriquerait toutes les cinq sans aucune session salarié.
3. « Au départ » vise l'ouverture de l'exercice (chapitres 1–2, étapes 1 à 9),
   pas la sortie d'un chapitre 3 déjà mesuré.

De même, « Pour les écritures » (page 2) réserve « les importations de
remplacement, purges et bascules globales à un environnement d'exercice préparé
pour cela » : cela autorise un environnement de banc, cela n'autorise pas à
produire le résultat d'une étape mesurée.

---

## 3. Réponse à la question du temps ①

> **La source ne prescrit AUCUNE qualification Verwaltung à semer.**

Elle prescrit une **chaîne de gestes** (étapes 10 à 16, pages 8 et 9) par
laquelle ces documents doivent être créés dans l'application, et elle laisse
explicitement les **valeurs** au choix de l'équipe (page 1). Il n'existe donc
aucun contenu « prescrit par la source » qu'on pourrait semer à l'identique :
il n'y a rien à copier.

Conséquence directe pour le temps ② — développée dans `02-SEMIS-ARRET.md` :
la condition d'arrêt inscrite dans ma propre mission est remplie.
