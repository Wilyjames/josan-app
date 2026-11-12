# VT-LOHN-NACHWEIS-STATISTIK — le cahier allégé (le propriétaire, 05.09.2026)

Oui. Alors on réduit le Volltest à **deux blocs seulement** :

> **1. Lohn / Nachweis rempli au maximum**
> **2. Statistik / Rentabilität à partir de ce Lohn**

Tout le reste de l’application n’est utilisé **que comme donnée minimale nécessaire**. Pas de grande simulation Fuhrpark/Material/Unterkunft/Anträge.

# TEST ALLÉGÉ — `VT-LOHN-NACHWEIS-STATISTIK`

## 1. Objectif

Le test doit répondre à trois questions :

1. Est-ce que **Lohn** calcule correctement toutes les situations ?
2. Est-ce que le **Nachweis PDF** récupère et affiche correctement toutes les cases possibles ?
3. Est-ce que **Statistik** récupère correctement les Lohnkosten, les Kosten complémentaires et les Erlöse pour calculer la Rentabilität des Baustellen ?

Le Statistiker doit recevoir la masse salariale **agrégée par Baustelle**, sans noms ni taux individuels. 

---

# 2. Seulement 3 Mitarbeiter

Cela suffit pour remplir pratiquement tout le Nachweis sans créer 15 personnes.

| MA       | Funktionen                  |
| -------- | --------------------------- |
| **NW01** | 100 / 150 / 250 / 300 / 325 |
| **NW02** | 175 / 200 / 225 / 275 / 350 |
| **NW03** | 375 / 400 / 425 / 100 / 250 |

Ainsi les **13 codes de fonction** sont réellement utilisés au moins une fois.

---

# 3. Seulement 3 Baustellen

| Baustelle            |   Erlös fixé |
| -------------------- | -----------: |
| **NW-B01 Frankfurt** |     18.000 € |
| **NW-B02 Mannheim**  |     14.000 € |
| **NW-B03 Karlsruhe** |      9.000 € |
| **TOTAL**            | **41.000 €** |

Cela permet de tester :

* une Baustelle très rentable ;
* une Baustelle moyenne ;
* une Baustelle déficitaire.

---

# 4. NW01 = Nachweis « maximal »

C’est le salarié principal.

Son mois doit volontairement contenir presque tout.

### Planning mensuel NW01

| Jour                | Fonction | Horaire     | Besonderheit   |
| ------------------- | -------: | ----------- | -------------- |
| 01                  |      100 | 06:00–14:00 | normal         |
| 02                  |      150 | 14:00–22:00 | normal         |
| 03                  |      250 | 22:00–06:00 | **NZ**         |
| 04                  |      300 | 06:00–16:00 | **ÜZ**         |
| 05                  |      325 | 12:00–20:00 | autre fonction |
| dimanche            |      100 | 06:00–14:00 | **SZ**         |
| 03.10               |      325 | 22:00–06:00 | **FZ + NZ**    |
| jour supplémentaire |      250 | long trajet | **VMA**        |
| autre jour          |        — | —           | **Krank**      |
| autre jour          |        — | —           | **Urlaub**     |
| autre jour          |        — | —           | **UP**         |
| autre jour          |     Büro | 08:00–12:00 | **Büro**       |

Son Nachweis doit donc contenir :

**Funktion, von, bis, Pause, Std., ÜZ, NZ, SZ, FZ, Baustelle, VMA, Krank, Urlaub, Feiertag, UP, Büro et AZK.**

---

# 5. NW02 et NW03 servent à couvrir toutes les fonctions restantes

Ils ne doivent pas être aussi compliqués que NW01.

### NW02

Doit réellement travailler :

**175 / 200 / 225 / 275 / 350**

avec au moins :

* une nuit ;
* un dimanche ;
* un Büro ;
* un Urlaub ;
* un Krank ;
* un UP ;
* un cas ÜZ.

### NW03

Doit réellement travailler :

**375 / 400 / 425 / 100 / 250**

avec également :

* Nacht ;
* Sonntag ;
* Feiertag ;
* VMA ;
* Büro ;
* Krank ;
* Urlaub ;
* UP.

---

# 6. On teste également Baustelle + Büro

Les trois salariés doivent avoir du travail :

**Baustelle**

et

**Büro**.

L’application doit donc proposer les deux Nachweise séparés lorsque les deux existent réellement. Les deux documents ont également des chaînes AZK distinctes. 

Pour septembre + octobre :

> **3 MA × 2 Bereiche × 2 Monate = jusqu’à 12 Nachweise.**

Beaucoup plus léger que 60, mais suffisant.

---

# 7. AZK doit être testé sur deux mois

### Septembre

| MA   | AZK Vormonat |
| ---- | -----------: |
| NW01 |       +4,0 h |
| NW02 |       −2,0 h |
| NW03 |       +6,0 h |

Pendant le mois :

* Aufbau ;
* Abbau ;
* calcul NEU.

### Octobre

Le **NEU septembre** doit automatiquement devenir :

**Vormonat octobre**.

Puis sur NW02 :

on saisit volontairement une valeur manuelle.

On vérifie que la valeur manuelle prend le dessus.

Puis on efface le manuel.

On doit revenir à la chaîne automatique.

---

# 8. Lohn doit être volontairement riche

Je fixe des Lohnkosten de test.

| Mitarbeiter | Lohnkosten septembre/octobre de test |
| ----------- | -----------------------------------: |
| NW01        |                          **6.800 €** |
| NW02        |                          **5.900 €** |
| NW03        |                          **5.300 €** |
| **Total**   |                         **18.000 €** |

Ce ne sont pas des vrais salaires Josan : ce sont des **valeurs synthétiques de test**.

Les 18.000 € doivent être obtenus par :

**Grundlohn**

* Funktionen

* ÜZ

* NZ

* SZ

* FZ

* Krank/Urlaub/UP/Feiertag selon règles

* Büro

* VMA

± AZK selon logique de l’app

− Abzüge.

---

# 9. Abzüge

Pour tester également le bas du Lohn :

### NW01

Vorschuss :

**300 €**

Kraftstoff-Abzug :

**25 €**

### NW02

Vorschuss :

**200 €**

### NW03

Kraftstoff-Abzug :

**40 €**

Cela permet de vérifier :

* Lohnart 2000 ;
* deux lignes différentes sur NW01 ;
* absence de fusion incorrecte ;
* Auszahlung finale.

---

# 10. Une Klärung par salarié

On garde uniquement trois Klärungen.

### NW01

Ist-Zeit ne correspond pas à Durchführung.

### NW02

Krank + Arbeitsstunden le même jour.

### NW03

Fonction sans Satz correct.

Le Lohn doit :

détecter

→ créer Klärung

→ recevoir correction

→ recalculer

→ libérer.

---

# 11. Les Nachweise générés doivent être comparés au Lohn

Pour chaque salarié :

### A. Fonction

Les heures par fonction du Nachweis doivent correspondre au détail Lohn.

### B. Temps

`von/bis/Pause/Std.`

doivent correspondre à Ist.

### C. Zuschläge

ÜZ/NZ/SZ/FZ doivent correspondre à la règle active du Lohn.

### D. catégories

Krank / Urlaub / Feiertag / UP / Büro.

### E. AZK

Vormonat / Aufbau / Abbau / NEU.

### F. VMA

Même quantité entre Lohn et Nachweis.

---

# 12. Test FZ important

On ne hardcode pas 100 %, 125 % ou une autre valeur.

Le test fait :

**Konditionen**

→ lire règle FZ active

→ calcul Lohn

→ générer Nachweis

→ comparer le taux imprimé

→ comparer le montant.

Toute différence :

> **FAIL CRITIQUE LOHN ↔ NACHWEIS**

---

# 13. Ensuite seulement intervient Statistik

Ici nous n’avons plus besoin de simuler toute l’entreprise.

On crée uniquement les Kosten nécessaires à la Rentabilität.

## Lohnkosten par Baustelle

| Baustelle |         Lohn |
| --------- | -----------: |
| B01       |      8.000 € |
| B02       |      6.000 € |
| B03       |      4.000 € |
| **TOTAL** | **18.000 €** |

Le total doit être exactement le même que celui du Lohn.

---

# 14. Quelques Kosten supplémentaires seulement

Pour vraiment tester le Statistiker, on ajoute quatre familles.

| Baustelle |  Lohn | Kraftstoff | Material | Unterkunft | Autres |
| --------- | ----: | ---------: | -------: | ---------: | -----: |
| B01       | 8.000 |        500 |      300 |          0 |    200 |
| B02       | 6.000 |        700 |      500 |        700 |    300 |
| B03       | 4.000 |        600 |      800 |      1.000 |    500 |

### Total

**Lohn : 18.000 €**

**Kraftstoff : 1.800 €**

**Material : 1.600 €**

**Unterkunft : 1.700 €**

**Autres : 1.000 €**

### Kosten Gesamt

**24.100 €**

Ces coûts servent uniquement à exercer Statistik. Il n’est pas nécessaire de faire une énorme simulation opérationnelle de chaque module.

---

# 15. Résultat attendu Statistik

## B01

Erlös :

**18.000 €**

Kosten :

8.000 + 500 + 300 + 0 + 200
= **9.000 €**

Ergebnis :

**+9.000 €**

Marge :

**50,00 %**

---

## B02

Erlös :

**14.000 €**

Kosten :

6.000 + 700 + 500 + 700 + 300
= **8.200 €**

Ergebnis :

**+5.800 €**

Marge :

**41,43 %**

---

## B03

Erlös :

**9.000 €**

Kosten :

4.000 + 600 + 800 + 1.000 + 500
= **6.900 €**

Ergebnis :

**+2.100 €**

Marge :

**23,33 %**

Dans cette première version, les trois sont rentables.

Pour tester le déficit, on ajoute ensuite temporairement :

**+3.000 € Fremdleistung sur B03.**

B03 devient :

Kosten :

**9.900 €**

Erlös :

**9.000 €**

Ergebnis :

**−900 €**

Marge :

**−10 %**.

Ainsi la Defizit-Analyse a un vrai cas à détecter.

---

# 16. Fonctions Statistik à tester

Le Statistiker doit réellement utiliser :

### Rentabilität

voir B01/B02/B03.

### Kosten-Zuordnung

* Vorschlag übernehmen ;
* manuell zuordnen ;
* ablehnen ;
* pauschal ;
* reset.

### Kostenmodell

créer la Fremdleistung B03 :

**3.000 €**.

Les Eigene Kosten servent précisément aux coûts qui ne proviennent pas d’un autre département, comme sous-traitance/taxi/hôtel/prestation technique. 

### Defizit-Analyse

B03 doit passer :

**rentable → déficitaire**.

### Simulation

tester :

`−1.500 € Fremdleistung`

ou

`+2.000 € Erlös`.

La simulation ne doit pas modifier les vraies données.

### Wirtschafts-Regeln

modifier temporairement le seuil vert/orange.

Puis remettre le Standard.

### Export

* PDF ;
* Excel ;
* CSV ;
* DATEV si l’écran le permet dans ce contexte.

---

# 17. Test très important : Lohn → Statistik

C’est probablement **le test transversal principal**.

Avant Lohn :

Statistik peut avoir 0 € ou une masse provisoire selon fonctionnement.

Après Ist/Lohn :

B01 = **8.000 €**

B02 = **6.000 €**

B03 = **4.000 €**.

Si Lohn NW01 change de 100 € et que cette activité appartient à B01 :

> B01 doit changer de 100 € dans Statistik.

Si B01 ne change pas :

**FAIL transversal Lohn → Statistik.**

---

# 18. Test inverse : Statistik ne doit pas modifier Lohn

Statistiker change une Zuordnung de 500 €.

Cela peut changer :

* Kosten B01 ;
* Kosten B02 ;
* Ergebnis ;
* Marge.

Mais cela ne doit jamais modifier :

* heures ;
* Grundlohn ;
* Nachweis ;
* Auszahlung du Mitarbeiter.

C’est une séparation importante.

Le Statistiker lit la paie agrégée mais pas les noms/taux individuels. 

---

# 19. Le test final devient donc très compact

## Bloc A — Lohn/Nachweis

**3 Mitarbeiter**

**13 Funktionen**

**12 Nachweise maximum**

**Krank**

**Urlaub**

**UP**

**Feiertag**

**Büro**

**ÜZ**

**NZ**

**SZ**

**FZ**

**VMA**

**AZK**

**Vorschuss**

**Kraftstoff-Abzug**

**3 Klärungen**

---

## Bloc B — Statistik

**3 Baustellen**

**41.000 € Erlös**

**18.000 € Lohnkosten**

**6.100 € autres Kosten**

**24.100 € Kosten total**

puis ajout temporaire de **3.000 € Fremdleistung** pour rendre B03 déficitaire.

---

# 20. Critères PASS

Le test est réussi uniquement si :

> **Lohn → Nachweis : identique**

> **Lohnkosten → Statistik : identiques**

> **Kostenquellen → Statistik : aucune perte/duplication**

> **Erlös → Baustelle : correct**

> **Statistik → Ergebnis/Marge : correct**

> **Modification Lohn → Statistik se met à jour**

> **Modification Statistik → ne touche jamais Lohn/Nachweis**

> **Nachweis rempli au maximum**

> **B03 est détecté comme déficit après ajout de Fremdleistung**

C’est, je pense, **le bon compromis** : beaucoup plus léger que V10, mais il teste très profondément les deux parties qui t’intéressent vraiment maintenant — **Lohn/Nachweis et Statistik**.
