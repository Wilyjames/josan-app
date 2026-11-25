> Tête plus récente vue à 09:56 : b60512939e (ersatz/tb-g1-auftrag-r2, 09:55, hors fenêtre de surveillance) — aucun changement dans components/ ni styles/ (repository.js et bancs seulement) : ce verdict d’écran vaut pour elle.

# SYNTHÈSE TB-3 · étape G1 Auftrag (M8.ersatz-m3) @ 9decd87738 (origin/ersatz/tb-g1-auftrag-r1, sur a4b30c6b25) — **OUI, partiel** (Team › Aufträge : 0 écart du module ; le bloc « Aufträge » de Mein Tagesbericht n'est pas atteignable en démo)

- Banc : copie TB-3, `--app` (vraie coque), `?demo=dispo&tagesbericht=an`, clés : tagesbericht:modul, tagesbericht:erinnerung, **tagesbericht:auftrag**, ui:entete_modell_1123, ui:entete_alle_1123 ; 390 / 360 / 1500 × clair / sombre, dsf 2 ; port 5193 ; 24 + 18 captures (envoi/VERDICT.md).
- Scènes : Team › Aufträge (formulaire « Auftrag an Funktion » + « Aufträge der letzten 60 Tage » : « Noch keine Aufträge. ») ; envoi (Funktion Disposition, Abteilung Einsatzleitung, « Abteilung speichern », Titel, « Auftrag senden ») ; Mein Tagesbericht › bloc Aufträge ; « Übernehmen » ; clé auftrag AUS.
- **Module (tb-auftrag*) sur ce qui s'affiche : 0 écart** — débord 0 à 360/390 ; contraste ≥ 4,5 (pire du module 5,78:1 `tb-auftrag-kopf` ; pire de la page 4,88:1 « Marker » `tb-marker-gelb`, d'hier) ; cibles 44 px (MODULE 0) ; en-tête : bande du Ressort, onglet « Aufträge » ; libellés entiers ; console propre.
- **Clé auftrag AUS = rendu d'hier** : empreinte DOM `.tb-modul` (Tag heute) `27006:26be47b3` à 9decd87738 = `27006:26be47b3` à a4b30c6b25 (hier/a4b/VERDICT.md).
- **Limite de démo** : auftragDemo.js:13-16 — `auftraege: []` toujours, `anlegen()` et `abteilungSetzen()` rendent « Aufträge sind in der Demo nicht verfügbar » (42501). Donc AuftraegeBlock (Mein, `if (!liste.length) return null`, AuftraegeBlock.jsx:52) ne paraît jamais en démo : « Übernehmen », « Wird übernommen … », « Von der Vertretung übernommen » ne sont **pas** passés au banc (les lignes g1-mein / g1-uebernommen / g1-mein-mit / g1-mein-ueber du tableau sont des « absent » pour cette raison, pas des défauts d'écran).
- Remarques (non bloquantes) :
  1. Après « Abteilung speichern » refusé, « Auftrag senden » affiche « Funktion ohne Abteilung — bitte zuerst eine Abteilung zuordnen » alors que le choix montre « Einsatzleitung » : le contrôle lit la rôle ENREGISTRÉE (AuftraegeLeitung.jsx:82 `rolle: gespeicherteRolle`), le message ne dit pas « noch nicht gespeichert ». Le message du refus de démo est écrasé par celui-là.
  2. Double cadre des JosanWahl `className="tb-feld-text"` (AuftraegeLeitung.jsx:112, 121, 148) : grande boîte de champ autour d'une pilule (même motif que WochenVorrat / StammEditor).
- Bloquants : **aucun vu** ; à rejouer avec une démo qui porte au moins un Auftrag.

---

# VERDICT · banc visuel CSS du Tagesbericht · lot `G1-9decd87`

- Tête : `9decd87738` (/home/user/tb3-g1) · rejoué le 2026-11-25T08:06Z
- Feuille A9 `src/styles/tagesbericht.js` : PRÉSENTE
- Clé `tagesbericht:modul` : AN par `?tagesbericht=an` (DEV) ; le menu porte les deux entrées (le banc y navigue)
- Carte effective dans la page (tagesbericht:* et ui:entete*) : tagesbericht:modul=an, tagesbericht:erinnerung=an, ui:entete_modell_1123=an, ui:entete_alle_1123=an, tagesbericht:auftrag=an · entrées tagesbericht du menu : tagesbericht, tagesberichte_team, tagesbericht_stand
- Jours de démo : aujourd'hui 2026-11-25 · vide 2026-11-19 · saisi 2026-11-24 · Ben (lecture) (carte Lesen) · futur 2026-11-28
- Montage : la VRAIE coque (App.jsx de la tête, câblage déjà dans le code), `/?demo=dispo&tagesbericht=an`, navigation par le menu (`[data-view]`) ; clé `ui:entete_modell_1123` posée AN comme en prod (bande du Ressort) ; onglets Tag/KW/Monat/Jahr par l'onglet gardé (localStorage), jours par ◀ ▶, onglets d'équipe par la bande.
- Critères : débord = `scrollWidth ≤ innerWidth` (390) · contraste = pire texte visible (hors désactivé) ≥ 4,5:1 · cibles = min(l,h) ≥ 44 px · en-tête = bande du Ressort, pas de `tb-kopf` ni d'onglets propres · libellés = ni scrollWidth > clientWidth (overflow ≠ visible) ni ellipsis · console = aucune erreur.

| capture | débord 390 | contraste | cibles 44 px | en-tête | libellés · mesures propres (mois A9, KW, Lesen, dialog) | console |
|---|---|---|---|---|---|---|
| g1-mein_390_hell<br>G1 · Mein Tagesbericht : bloc « Aufträge » | — | — | — | — | — | ÉCART : absent : [data-anker="tagesbericht.auftraege"] |
| g1-uebernommen_390_hell<br>G1 · Mein : « Übernehmen » un Auftrag | — | — | — | — | — | ÉCART : bouton absent : Übernehmen |
| g1-team_390_hell<br>G1 · Team › Aufträge (formulaire + liste 60 jours) | OK (390 ≤ 390) | OK (pire 5.78:1) | OK (12 cibles ≥ 44) | OK (bande du Ressort, mainbar h=61px, 0px avant le contenu) | OK · texte « Aufträge der letzten 60 Tage Je Funktion, nie je Person. Noch keine Aufträge. » · empreinte .tb-modul 1917:bd864c4f | OK |
| g1-aus_390_hell<br>G1 · clé auftrag AUS : Tag heute (rendu d'hier) | OK (390 ≤ 390) | OK (pire 5.26:1) | ÉCART 2/111 < 44 px (MODULE 0 · coque/bande 2) ; min 42×44 « KWDie sieben Tage de » `?` (?) ; 43×44 « TagDer Bericht des T » `?` (?) | OK (bande du Ressort, mainbar h=61px, 171px avant le contenu) | OK · `tb-werkzeugleiste` 10 boutons, défile (611>313) · étape : pas de Wochenvorrat ; pas de carte Josan ; micros 0 · empreinte .tb-modul 27006:26be47b3 | OK |
| g1-mein_390_dunkel<br>G1 · Mein Tagesbericht : bloc « Aufträge » | — | — | — | — | — | ÉCART : absent : [data-anker="tagesbericht.auftraege"] |
| g1-uebernommen_390_dunkel<br>G1 · Mein : « Übernehmen » un Auftrag | — | — | — | — | — | ÉCART : bouton absent : Übernehmen |
| g1-team_390_dunkel<br>G1 · Team › Aufträge (formulaire + liste 60 jours) | OK (390 ≤ 390) | OK (pire 6.34:1) | OK (12 cibles ≥ 44) | OK (bande du Ressort, mainbar h=61px, 0px avant le contenu) | OK · texte « Aufträge der letzten 60 Tage Je Funktion, nie je Person. Noch keine Aufträge. » · empreinte .tb-modul 1917:bd864c4f | OK |
| g1-aus_390_dunkel<br>G1 · clé auftrag AUS : Tag heute (rendu d'hier) | OK (390 ≤ 390) | OK (pire 4.88:1) | ÉCART 2/111 < 44 px (MODULE 0 · coque/bande 2) ; min 42×44 « KWDie sieben Tage de » `?` (?) ; 43×44 « TagDer Bericht des T » `?` (?) | OK (bande du Ressort, mainbar h=61px, 171px avant le contenu) | OK · `tb-werkzeugleiste` 10 boutons, défile (611>313) · étape : pas de Wochenvorrat ; pas de carte Josan ; micros 0 · empreinte .tb-modul 27006:26be47b3 | OK |
| g1-mein_360_hell<br>G1 · Mein Tagesbericht : bloc « Aufträge » | — | — | — | — | — | ÉCART : absent : [data-anker="tagesbericht.auftraege"] |
| g1-uebernommen_360_hell<br>G1 · Mein : « Übernehmen » un Auftrag | — | — | — | — | — | ÉCART : bouton absent : Übernehmen |
| g1-team_360_hell<br>G1 · Team › Aufträge (formulaire + liste 60 jours) | OK (360 ≤ 360) | OK (pire 5.78:1) | OK (12 cibles ≥ 44) | OK (bande du Ressort, mainbar h=61px, 0px avant le contenu) | OK · texte « Aufträge der letzten 60 Tage Je Funktion, nie je Person. Noch keine Aufträge. » · empreinte .tb-modul 1917:bd864c4f | OK |
| g1-aus_360_hell<br>G1 · clé auftrag AUS : Tag heute (rendu d'hier) | OK (360 ≤ 360) | OK (pire 5.26:1) | ÉCART 2/111 < 44 px (MODULE 0 · coque/bande 2) ; min 42×44 « KWDie sieben Tage de » `?` (?) ; 43×44 « TagDer Bericht des T » `?` (?) | OK (bande du Ressort, mainbar h=61px, 171px avant le contenu) | OK · `tb-werkzeugleiste` 10 boutons, défile (611>283) · étape : pas de Wochenvorrat ; pas de carte Josan ; micros 0 · empreinte .tb-modul 27006:26be47b3 | OK |
| g1-mein_360_dunkel<br>G1 · Mein Tagesbericht : bloc « Aufträge » | — | — | — | — | — | ÉCART : absent : [data-anker="tagesbericht.auftraege"] |
| g1-uebernommen_360_dunkel<br>G1 · Mein : « Übernehmen » un Auftrag | — | — | — | — | — | ÉCART : bouton absent : Übernehmen |
| g1-team_360_dunkel<br>G1 · Team › Aufträge (formulaire + liste 60 jours) | OK (360 ≤ 360) | OK (pire 6.34:1) | OK (12 cibles ≥ 44) | OK (bande du Ressort, mainbar h=61px, 0px avant le contenu) | OK · texte « Aufträge der letzten 60 Tage Je Funktion, nie je Person. Noch keine Aufträge. » · empreinte .tb-modul 1917:bd864c4f | OK |
| g1-aus_360_dunkel<br>G1 · clé auftrag AUS : Tag heute (rendu d'hier) | OK (360 ≤ 360) | OK (pire 4.88:1) | ÉCART 2/111 < 44 px (MODULE 0 · coque/bande 2) ; min 42×44 « KWDie sieben Tage de » `?` (?) ; 43×44 « TagDer Bericht des T » `?` (?) | OK (bande du Ressort, mainbar h=61px, 171px avant le contenu) | OK · `tb-werkzeugleiste` 10 boutons, défile (611>283) · étape : pas de Wochenvorrat ; pas de carte Josan ; micros 0 · empreinte .tb-modul 27006:26be47b3 | OK |
| g1-mein_1500_hell<br>G1 · Mein Tagesbericht : bloc « Aufträge » | — | — | — | — | — | ÉCART : absent : [data-anker="tagesbericht.auftraege"] |
| g1-uebernommen_1500_hell<br>G1 · Mein : « Übernehmen » un Auftrag | — | — | — | — | — | ÉCART : bouton absent : Übernehmen |
| g1-team_1500_hell<br>G1 · Team › Aufträge (formulaire + liste 60 jours) | n/a (1500) | OK (pire 5.78:1) | ÉCART 6/12 < 44 px (MODULE 0 · coque/bande 6) ; min 66×34 « CockpitQuoten, Stund » `?` (?) ; 73×34 « KalenderEine Zeile j » `?` (?) ; 56×34 « LesenDen Tagesberich » `?` (?) | OK (bande du Ressort, mainbar h=57px, 0px avant le contenu) | OK · texte « Aufträge der letzten 60 Tage Je Funktion, nie je Person. Noch keine Aufträge. » · empreinte .tb-modul 1917:bd864c4f | OK |
| g1-aus_1500_hell<br>G1 · clé auftrag AUS : Tag heute (rendu d'hier) | n/a (1500) | OK (pire 5.26:1) | ÉCART 4/111 < 44 px (MODULE 0 · coque/bande 4) ; min 47×34 « JahrZwölf Monate, Qu » `?` (?) ; 58×34 « MonatDer Kalender de » `?` (?) ; 41×34 « KWDie sieben Tage de » `?` (?) | OK (bande du Ressort, mainbar h=57px, 162px avant le contenu) | OK · `tb-werkzeugleiste` 10 boutons, tient · étape : pas de Wochenvorrat ; pas de carte Josan ; micros 0 · empreinte .tb-modul 27006:26be47b3 | OK |
| g1-mein_1500_dunkel<br>G1 · Mein Tagesbericht : bloc « Aufträge » | — | — | — | — | — | ÉCART : absent : [data-anker="tagesbericht.auftraege"] |
| g1-uebernommen_1500_dunkel<br>G1 · Mein : « Übernehmen » un Auftrag | — | — | — | — | — | ÉCART : bouton absent : Übernehmen |
| g1-team_1500_dunkel<br>G1 · Team › Aufträge (formulaire + liste 60 jours) | n/a (1500) | OK (pire 6.34:1) | ÉCART 6/12 < 44 px (MODULE 0 · coque/bande 6) ; min 66×34 « CockpitQuoten, Stund » `?` (?) ; 73×34 « KalenderEine Zeile j » `?` (?) ; 56×34 « LesenDen Tagesberich » `?` (?) | OK (bande du Ressort, mainbar h=57px, 0px avant le contenu) | OK · texte « Aufträge der letzten 60 Tage Je Funktion, nie je Person. Noch keine Aufträge. » · empreinte .tb-modul 1917:bd864c4f | OK |
| g1-aus_1500_dunkel<br>G1 · clé auftrag AUS : Tag heute (rendu d'hier) | n/a (1500) | OK (pire 4.88:1) | ÉCART 4/111 < 44 px (MODULE 0 · coque/bande 4) ; min 47×34 « JahrZwölf Monate, Qu » `?` (?) ; 58×34 « MonatDer Kalender de » `?` (?) ; 41×34 « KWDie sieben Tage de » `?` (?) | OK (bande du Ressort, mainbar h=57px, 162px avant le contenu) | OK · `tb-werkzeugleiste` 10 boutons, tient · étape : pas de Wochenvorrat ; pas de carte Josan ; micros 0 · empreinte .tb-modul 27006:26be47b3 | OK |

**24 captures, 20 écarts.**

## Détails (pires valeurs)

- **g1-mein_390_hell** : absent : [data-anker="tagesbericht.auftraege"]
- **g1-uebernommen_390_hell** : bouton absent : Übernehmen
- **g1-team_390_hell** — contraste (5 pires) : 5.78 « Die Person des Tages erhält ih » tb-auftrag-kopf ; 5.78 « Je Funktion, nie je Person. » tb-auftrag-kopf ; 5.78 « Noch keine Aufträge. » tb-hinweis ; 6.51 « Tagesberichte · Team » h2 ; 6.51 « Aufträge » b
- **g1-aus_390_hell** — contraste (5 pires) : 5.26 « Wer liest meinen Bericht? » tb-hinweis ; 5.52 « Gespeichert » tb-gespeichert ; 5.78 « KW 48 · 23.11.2026 – 29.11.202 » tb-kopf-unter ; 5.78 « Pro Thema konkret, mit Bezug u » tb-hinweis ; 5.78 « 0 / 20000 » tb-hinweis
  - cibles < 44 : [coque] 42×44 button « KWDie sieben Tage de » ; [coque] 43×44 button « TagDer Bericht des T »
- **g1-mein_390_dunkel** : absent : [data-anker="tagesbericht.auftraege"]
- **g1-uebernommen_390_dunkel** : bouton absent : Übernehmen
- **g1-team_390_dunkel** — contraste (5 pires) : 6.34 « Die Person des Tages erhält ih » tb-auftrag-kopf ; 6.34 « Je Funktion, nie je Person. » tb-auftrag-kopf ; 6.34 « Noch keine Aufträge. » tb-hinweis ; 6.51 « Tagesberichte · Team » h2 ; 6.51 « Aufträge » b
- **g1-aus_390_dunkel** — contraste (5 pires) : 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb
  - cibles < 44 : [coque] 42×44 button « KWDie sieben Tage de » ; [coque] 43×44 button « TagDer Bericht des T »
- **g1-mein_360_hell** : absent : [data-anker="tagesbericht.auftraege"]
- **g1-uebernommen_360_hell** : bouton absent : Übernehmen
- **g1-team_360_hell** — contraste (5 pires) : 5.78 « Die Person des Tages erhält ih » tb-auftrag-kopf ; 5.78 « Je Funktion, nie je Person. » tb-auftrag-kopf ; 5.78 « Noch keine Aufträge. » tb-hinweis ; 6.51 « Tagesberichte · Team » h2 ; 6.51 « Aufträge » b
- **g1-aus_360_hell** — contraste (5 pires) : 5.26 « Wer liest meinen Bericht? » tb-hinweis ; 5.52 « Gespeichert » tb-gespeichert ; 5.78 « KW 48 · 23.11.2026 – 29.11.202 » tb-kopf-unter ; 5.78 « Pro Thema konkret, mit Bezug u » tb-hinweis ; 5.78 « 0 / 20000 » tb-hinweis
  - cibles < 44 : [coque] 42×44 button « KWDie sieben Tage de » ; [coque] 43×44 button « TagDer Bericht des T »
- **g1-mein_360_dunkel** : absent : [data-anker="tagesbericht.auftraege"]
- **g1-uebernommen_360_dunkel** : bouton absent : Übernehmen
- **g1-team_360_dunkel** — contraste (5 pires) : 6.34 « Die Person des Tages erhält ih » tb-auftrag-kopf ; 6.34 « Je Funktion, nie je Person. » tb-auftrag-kopf ; 6.34 « Noch keine Aufträge. » tb-hinweis ; 6.51 « Tagesberichte · Team » h2 ; 6.51 « Aufträge » b
- **g1-aus_360_dunkel** — contraste (5 pires) : 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb
  - cibles < 44 : [coque] 42×44 button « KWDie sieben Tage de » ; [coque] 43×44 button « TagDer Bericht des T »
- **g1-mein_1500_hell** : absent : [data-anker="tagesbericht.auftraege"]
- **g1-uebernommen_1500_hell** : bouton absent : Übernehmen
- **g1-team_1500_hell** — contraste (5 pires) : 5.78 « Die Person des Tages erhält ih » tb-auftrag-kopf ; 5.78 « Je Funktion, nie je Person. » tb-auftrag-kopf ; 5.78 « Noch keine Aufträge. » tb-hinweis ; 6.51 « Tagesberichte · Team » h2 ; 6.51 « Aufträge » b
  - cibles < 44 : [coque] 66×34 button « CockpitQuoten, Stund » ; [coque] 73×34 button « KalenderEine Zeile j » ; [coque] 56×34 button « LesenDen Tagesberich »
- **g1-aus_1500_hell** — contraste (5 pires) : 5.26 « Wer liest meinen Bericht? » tb-hinweis ; 5.52 « Gespeichert » tb-gespeichert ; 5.78 « KW 48 · 23.11.2026 – 29.11.202 » tb-kopf-unter ; 5.78 « Pro Thema konkret, mit Bezug u » tb-hinweis ; 5.78 « 0 / 20000 » tb-hinweis
  - cibles < 44 : [coque] 47×34 button « JahrZwölf Monate, Qu » ; [coque] 58×34 button « MonatDer Kalender de » ; [coque] 41×34 button « KWDie sieben Tage de »
- **g1-mein_1500_dunkel** : absent : [data-anker="tagesbericht.auftraege"]
- **g1-uebernommen_1500_dunkel** : bouton absent : Übernehmen
- **g1-team_1500_dunkel** — contraste (5 pires) : 6.34 « Die Person des Tages erhält ih » tb-auftrag-kopf ; 6.34 « Je Funktion, nie je Person. » tb-auftrag-kopf ; 6.34 « Noch keine Aufträge. » tb-hinweis ; 6.51 « Tagesberichte · Team » h2 ; 6.51 « Aufträge » b
  - cibles < 44 : [coque] 66×34 button « CockpitQuoten, Stund » ; [coque] 73×34 button « KalenderEine Zeile j » ; [coque] 56×34 button « LesenDen Tagesberich »
- **g1-aus_1500_dunkel** — contraste (5 pires) : 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb ; 4.88 « Marker » tb-marker-gelb
  - cibles < 44 : [coque] 47×34 button « JahrZwölf Monate, Qu » ; [coque] 58×34 button « MonatDer Kalender de » ; [coque] 41×34 button « KWDie sieben Tage de »
