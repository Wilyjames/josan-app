# Audit design TB.2 face à la prod (2e passe, 26.11, code servi `wt-dg-int` @fc5a00fd16)

Lecture seule. Démo vite locale (port 5241, arrêté), clés posées comme en prod par `_readFromFuerBank` (24 clés AN, `datenschutz`/`dialog`/`aufbewahrung_loeschen` AUS, `ui:entete_alle_1123` AN).
- Captures (1440×900, dsf 1) : `/tmp/claude-0/-home-user-josan-app/2e46a636-27a5-5a5b-a5e3-f07ed952f9d5/scratchpad/design-audit/` :
  - `app_01…14*.png` (code servi) ;
  - `maquette_*.png` (les 7 planches, rendues par `tools/dc2html.mjs`, car `support.js` est absent) ;
  - `cote_*.png` : 6 paires côte à côte, Tag, KW, Cockpit, Kalender, Lesen et Ziele.
- Il n'y a pas d'onglet « Signale » : Signale = une tuile du Cockpit et une section du Stamm, toutes deux capturées.

## Décompte (37 lignes = inventaire §B ; les 7 planches sont rattachées à leur écran)
- **FAIT 16 · PARTIEL 15 · ABSENT 4 · hors module, non audité 2.**
- Les 4 ABSENT viennent tous d'une clé, aucun d'un code manquant :
  - `dialog` AUS : 1.3 ;
  - `kompakt` AN : 1.4 ;
  - `datenschutz` AUS : 1.12 et 1.13.
- Planches : Main PARTIEL · Woche PARTIEL · Cockpit PARTIEL · Kalender FAIT · Lesen PARTIEL · Ziele PARTIEL · Datenschutz ABSENT (clé AUS, décision).
- Les planches Kalender, Lesen et Ziele sont dans l'ancien style sarcelle (en-tête noir) et non dans la palette Atelier : la source est incohérente.

## Tableau par écran (preuves dans `src/modules/tagesbericht/components/` sauf mention ; « MT » = MeinTagesbericht.jsx)
| # | Écran | État | Clé (prod) | Preuve / ce qui manque |
|---|---|---|---|---|
| 0.1 | Menu TAGESBERICHT | FAIT | modul AN | schalter.js:247-275 ; les 3 entrées sont visibles en démo |
| 0.2 | Bande du Ressort | PARTIEL | entete_alle AN | ZentraleBand de la maison (bande 56 px, titre 13 px, rayon 0), pas la bande de nuit 20 px / titre 26 px / pastilles 44 px de STYLE.md |
| 0.3 | Cloches | hors module | — | non audité (notifications/logic.js) |
| 0.4 | A-ersatz | hors module | — | non audité |
| B.1 | Cadre Mein | PARTIEL | design AN | Leitsatz en bas FAIT (MT:450). Manques : Übergabe/Rückgabe en tête des vues Jahr/Monat/KW (MT:393,422) ; « Wer liest… » en haut de la colonne et non en bas |
| 1.1 | Tag · éditeur (planche Main) | PARTIEL | design AN | 2 colonnes 716+360 FAIT (tagesbericht.js:479 ; MT:418-448) ; raccourcis FAIT (MT:434). Manques : en-tête du jour de la maquette (grande date avec ‹ ›, pastille « Gespeichert », colonnes Status \| Arbeitszeit, case Std.) ; repli des Aufgaben au bureau |
| 1.2 | Saisie éclair | FAIT | schnell AN | StatusPuecke, GeplantBlock.jsx:75 (colonne contexte, n° 16), SchnellLeiste |
| 1.3 | Dialogue GF | ABSENT | dialog **AUS** | DialogTagRahmen jamais monté (MT:~315) |
| 1.4 | Ziel/Hindernis sous la tâche | ABSENT | kompakt **AN** | Kompakt retire Bezug et Hindernis (schalter.js:377) |
| 1.5 | Aus dem Cockpit | FAIT | vorschlag AN | VorschlagPanel.jsx:159, dans la colonne de contexte |
| 1.6 | Josan · Dein Tag | PARTIEL | josan AN | JosanAbendKarte.jsx:102 est placée en contexte, mais en carte blanche ; la maquette la veut sombre |
| 1.7 | Diktat | FAIT | diktat AN | DiktatKnopf ; aucune place réservée (n° 14) |
| 1.8 | Meine Vertretung | PARTIEL | vertretung AN | MT:331 en contexte, « Ich bin abwesend » en tête (n° 8). Manque : la carte n'est pas bleue (--st-info, n° 17) et n'intègre pas la note pour soi |
| 1.9 | Übergabe-Notiz | PARTIEL | uebergabe, rueckgabe AN | MT:376,393,422 : un grand formulaire dans `tb-zwei-oben`, rendu sous Jahr, Monat et KW aussi (app_02/03/04) |
| 1.10 | Aufträge | FAIT | auftrag AN | MT:337 en contexte ; vide = rien |
| 1.11 | Ablauf-Schritte | FAIT | ablauf AN | MT:420 (case du Hinweis) |
| 1.12 | Datenschutzhinweis | ABSENT | datenschutz **AUS** | MT:368 : repli « Wer liest meinen Bericht? » |
| 1.13 | Meine Daten | ABSENT | datenschutz **AUS** | MeineDaten.jsx:295 non monté |
| 1.14 | Meine Ziele | PARTIEL | ziele AN | MeineZiele.jsx:80 : un simple bouton replié ; la maquette montre une carte avec objectif et jauge |
| 1.15 | Mein Zielgespräch | FAIT | zielgespraech AN | MeinZielgespraech.jsx:115 (replié, comme prévu) |
| 1.16 | KW + Wochenvorrat (planche Woche) | PARTIEL | vorrat AN | KwLeiste MT:310, WochenVorrat.jsx:158. Manques : en-tête « KW 48 », barre Erfasst, case Stunden, tuiles de jour riches, colonne droite (Noch offen, So wirkt der Vorrat, Ziele), compteurs et puces du Vorrat ; Übergabe au-dessus |
| 1.17 | Monat | PARTIEL | modul | MonatKalender MT:307 conforme ; Übergabe au-dessus (app_03) |
| 1.18 | Jahr | PARTIEL | modul | JahrAnsicht MT:304 ; Übergabe au-dessus (app_04) |
| B.2 | Cadre Team | PARTIEL | design AN | Ordre n° 4 et « Lernen » FAIT (TagesberichteTeam.jsx:222-238,262) ; Leitsatz en bas FAIT (:401). Manques : bande (voir 0.2) ; « Nur lesen » de l'Admin (n° 12) absent car il exige dialog (:273) |
| 2.1 | Cockpit (planche) | PARTIEL | modul, signale, ungedeckt, fristen AN | Manques : Offene Punkte (dialog AUS) ; Kennzahlen hors carte de section, sans libellé MAJ + sous-ligne ; Arbeitsstunden toujours en carte de chaleur or par personne (MonatsMatrix.jsx:66, neutre seulement pour les Tage ; contraire au n° 10) ; Status-Spiegel en plus, absent de la maquette |
| 2.2 | Kalender (planche) | FAIT | modul | TeamKalender.jsx:137 ; Atelier, plus récent que la planche sarcelle |
| 2.3 | Lesen (planche) | PARTIEL | modul | PersonLeser.jsx:30 « Wessen Bericht lesen? » FAIT. Manques : liste à gauche + rapport à droite ; 3 colonnes Erledigt/Geplant/Zielbezug en lecture ; Dialog (AUS) |
| 2.4 | Stamm | PARTIEL | modul, signale AN | Rang et « geteilt » FAIT (StammEditor.jsx:308,355). Manque : section Signale avec textes superposés et codes techniques visibles (`schicht_problem`, `ln_*`) (app_14) |
| 2.5 | Angaben Art. 13 | FAIT | datenschutz_angaben AN | HinweisAngaben (TagesberichteTeam.jsx:384) |
| 2.6 | Stand | FAIT | erinnerung AN | TagesberichteTeam.jsx:385 |
| 2.7 | Vertretungsplan | FAIT | vertretung AN | Vertretungsplan.jsx:67,108 |
| 2.8 | Ziele + Zielgespräche (planche) | PARTIEL | ziele, zielgespraech AN | ZieleTeam.jsx:226. Manques : rangée de 3 cartes à grand chiffre ; Hindernis-Tafel et Entwicklungsziele en vrac, sans carte ; carte d'appel « Neues Ziel » ; formulaires réduits à des boutons nus |
| 2.9 | Aufträge | FAIT | auftrag AN | AuftraegeLeitung.jsx:133 |
| 2.10 | Abläufe | FAIT (code) | ablauf AN | AblaufVerwaltung.jsx:117 ; la démo dit « nicht verfügbar », donc non vu |
| 2.11 | Lernen | FAIT | lernen AN | LernVorschlaege.jsx:20, onglet renommé |
| 2.12 | Übergabe-Notizen (Leitung) | FAIT | uebergabe AN | TagesberichteTeam.jsx:391 ; UebergabeNotiz.jsx:355 |
| B.3 | Vue Stand autonome | FAIT | erinnerung AN | legacy/App.jsx:6127 |

## Causes techniques possibles (le code est là, la propriétaire ne le voit pas)
1. **Rôle et profil** : « Mein Tagesbericht » n'entre au menu que si `account.role` vaut "disposition" (ou est vide) **et** si la session est sur le profil principal du compte (schalter.js:234-240 ; legacy/App.jsx:4037).
   - Un compte administrateur ou un profil chefin qui n'est pas le principal ne voit que « Tagesberichte Team » (istAdmin : master, chefin).
   - Or les planches Main, Woche et Datenschutz, l'essentiel du design, ne vivent que là. **À vérifier sur son compte** (lecture DB non faite).
2. **Lecture leitung** : le design « Tag » exige `!nurLesen && !profil` (MT:389).
   - Dans Team › Lesen, elle voit l'ancien éditeur sur une colonne ; seul le Leitsatz est déplacé (MT:492).
3. **Bande** : la clé est AN, mais c'est la bande commune de la maison (`ZentraleBand`, une barre de 56 px). La bande de nuit dessinée n'existe nulle part dans le code.
4. **Largeur** : les deux colonnes n'apparaissent qu'à ≥ 1024 px CSS (tagesbericht.js:479).
   - Un portable de 1366 ou 1440 px avec un zoom de 125 à 150 % (navigateur, Windows, ou le « 100 % » du menu) passe sous ce seuil et reste sur une colonne.
5. **Onglet gardé** : `localStorage tagesbericht:ansicht` rouvre la dernière vue. Sur Monat, KW ou Jahr, la colonne de contexte n'apparaît pas, et la note Übergabe occupe le haut.
6. **Onglet ouvert avant le deploy** : la nouvelle version ne s'applique qu'après le message `neue-version`, et le rechargement attend la fin de la saisie (main.jsx:125-131 ; contrôle toutes les 60 s). Un champ en cours d'édition retarde le rechargement : un rechargement forcé (Strg+Shift+R) suffit.
7. **Carte des clés** : elle est relue toutes les 5 min (backendFlag.js:166). Le repeint de la coque n'écoute pas `design` (bits erinnerung, dialog, ziele, vertretung seulement : schalter.js:296-306), donc une bascule à onglet ouvert ne se voit qu'au premier rendu suivant.
8. **Choix de clés, pas de code** :
   - `kompakt` AN remplace la carte à 3 champs de la maquette par « Erledigt » seul ;
   - `dialog` AUS ôte Rückmeldung, Braucht GF, Anbieten, la bordure pointillée (n° 17), Offene Punkte et « Nur lesen » (n° 12) ;
   - `datenschutz` AUS ôte la planche Datenschutz entière.
9. **Prod seulement** : `<TagesberichteTeam/>` est monté sans `vorratWelt` ni `drole` (legacy/App.jsx:6127). La tuile « Wochenvorrat je Funktion » (Signale.jsx:120-126) n'a donc aucune source hors démo et affiche « nicht gemessen ».

## Écarts à coder, triés par visibilité (aucun ne demande de migration)
| # | Ce qui doit changer | Fichiers | Taille | App.jsx |
|---|---|---|---|---|
| 1 | Bande de nuit du module : rayon 20, surtitre, titre 26 px, phrase, pastilles 44 px avec icône, active en or | styles/tagesbericht.js (portée `[data-anker^="zentrale.tagesbericht"]`) ou gemeinsam/zentraleBand.css (toute la maison) | M | non |
| 2 | Übergabe/Rückgabe seulement dans la vue Tag (colonne de contexte), plus en tête de Jahr, Monat et KW | MT:393-422 | S | non |
| 3 | En-tête du jour de la maquette : grande date avec ‹ ›, « Gespeichert », Status \| Arbeitszeit, case Std., ligne Lohn | TagEditor.jsx:943, PeriodenNavi.jsx, styles/tagesbericht.js | M | non |
| 4 | KW de la planche Woche : en-tête, barre Erfasst, case Stunden, tuiles riches, colonne de droite, Vorrat à chiffres | KwLeiste.jsx, WochenVorrat.jsx, MT (data-tag pour kw), styles | L | non |
| 5 | Cockpit : cartes de section, Kennzahlen MAJ + sous-ligne, matrice Stunden neutre (n° 10) | TeamCockpit.jsx, KachelReihe.jsx, MonatsMatrix.jsx:66 | M | non |
| 6 | Lesen sur deux panneaux (liste + rapport), champs sur 3 colonnes en lecture | PersonLeser.jsx, ThemaKarte.jsx, TagEditor.jsx (nurLesen), styles | M | non |
| 7 | Ziele Team : rangée de 3 cartes à grand chiffre, Hindernis et Entwicklungsziele en cartes, carte d'appel | ZieleTeam.jsx, ZielKarte.jsx, styles | M | non |
| 8 | Aufgaben repliables au bureau (aperçu + « Aufklappen ») | ThemaKarte.jsx, TagEditor.jsx | M | non |
| 9 | Meine Vertretung en bleu --st-info, avec la note « für dich » dedans | MeineVertretung.jsx, UebergabeNotiz.jsx, styles | S | non |
| 10 | Meine Ziele : carte visible avec un objectif et sa jauge, au lieu du bouton replié | MeineZiele.jsx | S | non |
| 11 | Carte Josan sombre (maquette) | JosanAbendKarte.jsx, styles | S | non |
| 12 | Stamm › Signale : supprimer les superpositions, masquer les codes techniques | Signale.jsx (SignaleReferenz), styles | S | non |
| 13 | « Wer liest meinen Bericht? » en bas de la colonne de contexte | MT:420 | S | non |
| 14 | Passer `vorratWelt` et `drole` à TagesberichteTeam (tuile Signale en prod) | legacy/App.jsx:6127 | S | **oui (jeton)** |
| 15 | « Nur lesen » de l'Admin sans dépendre de `dialog` (n° 12) | TagesberichteTeam.jsx:273 | S | non |

Les écarts liés à `dialog`, `datenschutz` et `kompakt` sont des décisions de clés, sans code à écrire.

droits : lecture seule, aucune pose
