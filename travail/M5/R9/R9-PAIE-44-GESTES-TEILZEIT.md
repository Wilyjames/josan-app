# R9 · PAIE 44 — les 3 gestes Teilzeit, liste exacte (M5, 18.11.2026)

Pour M6 → R9 (demande i0di). Tout se joue au STAGING, par les ÉCRANS seulement, avec des personnes INVENTÉES (VT-R9-…).
- Aucun SQL d'écriture.
- Aucun nom réel.
- Aucun montant : des jours, des heures et des oui/non.
- Login Lohn : r9-lohn-1118. Login Chefin : celui de R9.
- Juges de lecture : `R9-PAIE-44-COMPTAGE.sql` et `R9-PAIE-44-JUGE.sql` (même dossier). Ce sont des SELECT, terminés par un ROLLBACK.

## 0. Montage (clés encore AUS)
Créez 4 fiches Mitarbeiter de test par Stammdaten. Toutes ont une entrée au 01.11.2026, et le contrat est saisi à l'écran.

| Fiche | Contrat | Heures / sem. | Jours de travail | Compte Urlaub |
|---|---|---|---|---|
| VT-R9-A | Teilzeit | 24 | Mo, Di, Sa | VIDE (rien saisi) |
| VT-R9-B | Teilzeit | 24 | Mo, Di, Sa | AVEC solde : dans Verwaltung › Urlaub, saisir un Übertrag de 5 jours |
| VT-R9-C | Teilzeit | 24 | Mo, Di, Mi | VIDE |
| VT-R9-D | Vollzeit (témoin) | 40 | Mo–Fr | VIDE |

Ensuite, deux étapes :
1. Juge `R9-PAIE-44-COMPTAGE.sql`. Notez « déjà einheit = personne » (attendu 0) et « arbeitstage déjà posés » (attendu 0, ou le seul nombre de fiches R9 si la saisie des jours les pose déjà sous AUS ; notez la valeur).
2. Dans Lohn › Konditionen › FEIERTAGE, ajoutez au staging un jour férié de la MAISON : le lundi 09.11.2026. Ce jour de test sera retiré à la fin, étape 4.

## 1. Clés : `lohn:urlaub_regel` + `lohn:urlaub_regel_tage` AN ENSEMBLE au staging (930 + 931)
Il n'y a pas de geste entre les deux cartes.

### Geste 1 — un samedi sur un compte VIDE est compté 1
- **Écran :** Abwesenheit › Urlaubsantrag, au nom de VT-R9-A, pour le samedi 21.11.2026 (1 jour). Puis le profil Chefin, dans Anträge, clique « genehmigen ».
- **Attendu :**
  - l'Antrag est accordé ;
  - dans Verwaltung › Urlaub, VT-R9-A a « genommen » = 1 ;
  - le Verlauf montre l'Antrag ;
  - aucun message de refus.
- **Juge :** `R9-PAIE-44-COMPTAGE.sql` donne « déjà einheit = personne » = 1 (avant : 0).
- **Aussi, partie B1 de `R9-PAIE-44-JUGE.sql` :** écriture « ok », avec la tageListe du samedi relue.

### Geste 2 — un samedi sur un compte AVEC solde est REFUSÉ
- **Écran :** le même geste pour VT-R9-B, samedi 21.11.2026.
- **Attendu :**
  - REFUS à l'écran : un compte non converti n'accepte pas un samedi seul ;
  - dans Verwaltung › Urlaub, VT-R9-B a « genommen » = 0 et le Resturlaub est INCHANGÉ (notez-le avant et après) ;
  - rien n'est ajouté au registre, et il n'y a pas d'Antrag accordé.
- **Juge :** `R9-PAIE-44-COMPTAGE.sql` donne « déjà einheit = personne » qui reste 1 ; la partie A de `R9-PAIE-44-JUGE.sql` donne l'empreinte de `state:verwaltung` égale à celle d'après le geste 1.

### Contrôle du mois passé (d1)
- Notez le Resturlaub et l'AZK d'OCTOBRE 2026 de VT-R9-A et VT-R9-C AVANT l'étape 1, puis APRÈS le geste 2.
- **Attendu :** IDENTIQUES.

## 2. Clé : `lohn:gutschrift_personentage` AN au staging (932)
Prérequis : 930 et 931 sont AN.

### Geste 3 — un férié le lundi, Teilzeit Mo–Di–Mi : l'AZK de la semaine vaut 0
Préparation, à faire AVANT d'allumer 932 :
- Dans Zeiterfassung, au nom de VT-R9-C, deux Schichten : le mardi 10.11.2026 de 07:00 à 15:30 et le mercredi 11.11.2026 de 07:00 à 15:30, avec une pause de 30 min (8 h nettes chacune).
- Le profil Lohn r9-lohn-1118 libère l'Ist des deux jours (« ok »).
- Pour VT-R9-D : Di, Mi, Do et Fr de la même semaine, de 07:00 à 15:30, avec une pause de 30 min (4 × 8 h). Ist libéré de la même façon.

**Écran :** Lohn › Monat › Novembre 2026 › AZK, semaine du 09.11 au 15.11.2026.
- **Avec 932 AUS** (notez la valeur) :
  - VT-R9-C : AZK de la semaine NÉGATIVE (le lundi férié n'est pas crédité selon les jours de la personne) ;
  - VT-R9-D : AZK 0:00.
- **Avec 932 AN :**
  - VT-R9-C : AZK de la semaine = **0:00** (Soll 24 h = 8 h de férié créditées + 16 h travaillées) ;
  - VT-R9-D : AZK = **0:00**, IDENTIQUE à AUS, à la minute près.
- **Juge :** aucun juge SQL. t45 est client seulement et ne lit aucune clé neuve du serveur. Le juge est la lecture de l'écran, sous AUS puis sous AN, et ses deux valeurs notées. La partie B3 de `R9-PAIE-44-JUGE.sql` sert de témoin : jamais « S ».

## 3. B2 avec le compte Lohn
Avec r9-lohn-1118, rejouez la partie B2 de `R9-PAIE-44-JUGE.sql`. Attendu : écriture « ok » sur `app:stammdaten`, avec `arbeitstage` et `arbeitstageVerlauf` relus.

## 4. Fin
- Retirez le férié de test du 09.11.2026 dans Konditionen, par l'app.
- Remettez les 3 clés AUS au staging.
- err24 staging = 0.

## Verdict
- Les gestes 1, 2 et 3, le contrôle d1 et B2 sont PASS : mon OUI 89xo vaut pour la PROD (930 + 931 ensemble, cmp, puis 932, cmp).
- Une seule ligne FAIL : rien en prod. Envoyez-moi la valeur lue.
