# VERDICT · banc visuel B Dialog + E Ziele (TB.2 r2)

- **Fenêtre :** M3-4 (M3), banc visuel indépendant, demandé par la session mère. Ce banc relit visuellement un code dont TB.2 est l'auteur.
- **Code :** sha `2b088865ae`, branche `claude/pensive-fermat-3zt4wa` (ls-remote à 08:15Z, inchangé). Son arbre est celui de 2c7b702064 : étape 1 B+E jusqu'à 1c7a4a286c, étape 2 A+3. A+3 n'a pas d'écran propre dans ce banc.
- **Base :** `a4b30c6b25`.
- **Formats :** 390, 360 et 1500 px de large, 900 px de haut, deviceScaleFactor 2.
- **Thèmes :** clair et sombre.
- **Clés :**
  - AN = `tagesbericht:modul` + `tagesbericht:dialog` + `tagesbericht:ziele` ;
  - `nur-dialog` et `nur-ziele` n'allument qu'une seule des deux clés ;
  - AUS = `tagesbericht:modul` seule, sur 2b088865ae ;
  - base = `tagesbericht:modul` seule, sur a4b30c6b25.
- **Lu avant le banc :**
  - le RENDU jxlp ;
  - les verdicts M3-3 : VERDICT-TB2-B, VERDICT-TB2-E, VERDICT-TB2-BED3-r2.
- **Montage :**
  - outillage T10 de TB.2, étendu par M3-4, hors dépôt ;
  - deux Vite : 2b088865ae et la base ;
  - écrans montés en démo `?demo=dispo` : `MeinTagesbericht`, `TagesberichteTeam` et `FrageHost` ;
  - horloge figée au 2026-11-25 09:40 Europe/Berlin, qui est le jour réel ;
  - toute requête hors de localhost est coupée : aucune base n'est jointe, aucune clé n'est touchée.
- **Rôle Administrator :** la démo ne le connaît pas. Le banc le pose en réécrivant en mémoire deux lignes du module de démo servi au navigateur (`rolle` = `admin`, `darf_schreiben` faux). Le dépôt n'est jamais touché.
- **Rejoué :** 2026-11-25, de 07:58Z à 08:15Z.
- **Volume :**
  - 114 captures, listées avec leurs mesures dans `be-2b08/INDEX.md` ;
  - 114 écrans mesurés ;
  - 30 comparaisons AUS ↔ base.

## Scénarios × formats

Légende des colonnes : c = clair, s = sombre. Légende des cellules :
- **OK** : aucun débord, aucune cible < 44 px, aucun `<select>`, contraste texte ≥ 4,5:1, aucune erreur console.
- **≡** : la capture AUS est identique à la base, image au pixel près ET DOM du module.
- Une cellule vide veut dire que le format n'a pas été joué.

| scénario | 390 c | 390 s | 360 c | 360 s | 1500 c | 1500 s |
|---|---|---|---|---|---|---|
| ① Mein · aujourd'hui (B+E sous chaque tâche, `zusatzVereint`) : fil, « Braucht GF · offen », « Weitergeben … », offres reçues (Annehmen / Ablehnen), « Bezug zu Ziel », « Hindernis » | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ② Mein · avant-hier : fil du jour et d'une tâche (Rückmeldung de la GF, Antwort) | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ③ « Braucht GF » ouvert : « Worum geht's? », « Dringend », « An die GF » | OK | OK | OK | OK | OK | OK |
| ④ « Weitergeben … » ouvert : collègue par JosanWahl, note, « Anbieten » avec son motif S38 | OK | OK | OK | OK | OK | OK |
| ⑤ répondre dans le fil (Antwort / Stellungnahme) | OK (n° 4) | OK (n° 4) | OK (n° 4) | OK (n° 4) | OK (n° 4) | OK (n° 4) |
| ⑥ la GF lit Ben, hier : Rückmeldung, « „Braucht GF“ damit erledigt », « Erledigt ohne Antwort » | OK ≡ (n° 4, 6) | OK ≡ (n° 4, 6) | OK ≡ (n° 4, 6) | OK ≡ (n° 4, 6) | OK ≡ (n° 4, 6) | OK ≡ (n° 4, 6) |
| ⑦ l'Administrator lit Ben, hier : « Nur lesen », aucun bouton d'écriture | OK | OK | OK | OK | OK | OK |
| ⑧ Team · Cockpit : tuile « Braucht GF » (3, dont 1 dringend) et « Offene Punkte » | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ⑨ « Meine Ziele » ouvert : Funktionsziele, Entwicklungsziel, Stand | OK | OK | OK | OK | OK | OK |
| ⑩ « Hindernis » coché : Art et consigne | OK (n° 5) | OK (n° 5) | OK (n° 5) | OK (n° 5) | OK (n° 5) | OK (n° 5) |
| ⑪ Team · Ziele : Zielkarten, jauges par fonction, Hindernis-Tafel, Entwicklungsziele | OK ≡ (n° 2) | OK ≡ (n° 2) | OK ≡ (n° 2) | OK ≡ (n° 2) | OK ≡ | OK ≡ |
| ⑫ Team · Ziele, case Tafel ouverte (fonction × Art, un seul auteur) : extraits | **OK\* (n° 1)** | **OK\* (n° 1)** | **OK\* (n° 1)** | **OK\* (n° 1)** | **OK\* (n° 1)** | **OK\* (n° 1)** |
| ⑬ clavier : Tab sur Mein (148 arrêts) et sur Team · Ziele (150 arrêts) | OK | OK | | | OK | OK |
| ⑭ `nur-dialog` / `nur-ziele` : une seule clé, son bloc seul sous la tâche | OK | OK | | | | |

**Mesures globales :**
- débord horizontal : 0 sur 114 écrans ;
- cibles < 44 px : 0 ;
- `<select>` natif : 0 ;
- erreurs console : 0 ;
- contraste du texte < 4,5:1 : 0, le pire étant 5,26:1 en clair ;
- focus sans indicateur visible : 0 arrêt, sur 1 192 arrêts de Tab au total ;
- nom ou profil de personne dans les Zielkarten, la Hindernis-Tafel ou les extraits : **0** ;
- clé AUS ≡ base : **30/30** comparaisons identiques, image ET DOM (Mein aujourd'hui et avant-hier, la GF lit Ben, Team · Cockpit, Team · Ziele qui retombe sur le Cockpit) ;
- S38 : 12 occurrences d'un « Senden » désactivé sans motif, voir le n° 4 ; tous les autres boutons désactivés disent pourquoi.

## Constats

1. **À CORRIGER avant `tagesbericht:ziele` « an » — confirmation à l'écran de la réserve E restée ouverte chez M3-3.**
   - **Ce qui est tenu :** aucun nom ni profil n'est affiché dans les jauges GF. La mesure trouve 0 nom de démo dans les Zielkarten, la Tafel et les extraits, aux 6 formats.
   - **Ce qui reste visible :** la case **Disposition × « Rückmeldung fehlt » = 3 jours (wiederkehrend)** n'a qu'**un seul auteur**, alors que la fonction en a 2. Le seuil est jugé par fonction (`klein`), pas par case.
   - **Les extraits :** en ouvrant la case, on lit 3 extraits datés (17.11, 09.11, 05.11), tous écrits par la même personne.
   - **Le total :** la ligne « Team gesamt » de la même Art vaut aussi 3. Dans une équipe de deux sur la Disposition, la GF peut savoir de qui il s'agit sans qu'un nom s'affiche.
   - **Captures :** `*-an-team-ziele-auszug.png` (case ouverte) et `*-an-team-ziele.png`.
   - **Code :**
     - seuil par fonction dans `20261125240000_tagesbericht_ziele.sql` (jauge et extraits, voir VERDICT-TB2-BED3-r2, réserve E 1) ;
     - écran `src/modules/tagesbericht/components/ZieleTeam.jsx:242-263` (Tafel) et `:270` (extraits) ;
     - miroir de démo `src/modules/tagesbericht/demo.js:1134` (`klein` par fonction) et `:1311-1355`.
   - **À trancher par TB.2 et M8 :** un seuil par case fonction × Art, pour la Tafel comme pour les extraits.
2. **NIT — à 390 et 360, la Hindernis-Tafel est étroite.** Elle a 7 colonnes dans une région qui défile à l'horizontale (`.tb-ziel-tafel{overflow-x:auto}`, `src/styles/tagesbericht.js:503`).
   - Sans débord de page.
   - Mais la colonne « Funktion » se coupe en syllabes (« Dis-posi-tion », « Ab-rech-nung », « Team ge-samt »), et seules 2 Arts sur 6 sont visibles sans défiler.
   - **Piste :** une largeur minimale pour la première colonne (`th[scope=row]`), ou la Tafel en liste au téléphone.
   - **Captures :** `390-*-an-team-ziele.png`, `360-*-an-team-ziele.png`.
3. **NIT — « Bezug zu Ziel » fermé tronque le titre long de l'objectif** par des points de suspension (`jw-wert` : « Rückfragen der Baustellen schn… »), sur les 16 écrans qui montrent la tâche. La liste ouverte donne le libellé entier, mais la valeur choisie ne se lit pas en entier au téléphone. `src/modules/tagesbericht/components/ZielBezugWahl.jsx:56`
4. **Info (S38) — « Senden » désactivé tant que le texte est vide,** sans `title` : `DialogFaden.jsx:149`, et de même « Speichern » de la correction à `:59`.
   - C'est l'état passager n° 2 de la doctrine (« un champ de saisie encore vide », `src/__tests__/audit-knopf-ohne-grund.test.js:36-41`), donc conforme au banc de la maison.
   - Je le signale parce que la consigne du banc dit « tout bouton désactivé ». Les autres gestes désactivés disent pourquoi, par exemple « Anbieten » : « Bitte zuerst eine Person wählen. ».
5. **NIT, déjà connu (M3-3b, NIT 4) — cocher « Hindernis » montre aussitôt « Sonstiges » choisi :** l'écriture part avant le vrai choix d'Art (`ZielBezugWahl.jsx:65`). La consigne « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » s'affiche bien. Captures : `*-an-hindernis.png`.
6. **NIT, libellé — quand la GF ouvre le jour d'une personne, l'en-tête dit « … · Nur lesen »** (`MeinTagesbericht.jsx:209`), alors que, dialogue allumé, la GF y écrit une Rückmeldung et clôt un « Braucht GF ».
   - « Nur lesen » vaut pour le rapport, pas pour le fil, mais la GF peut s'y tromper.
   - **Piste :** « Bericht nur lesen » sous la clé dialog. Clé AUS : inchangé, aucun effet.
7. **Info — l'Administrator n'a pu être joué que par simulation** (rôle `admin` posé en mémoire, voir l'en-tête). Ce qu'on voit : le fil, « Nur lesen », aucun bouton d'écriture, comme le prévoit le contrat.
   - La tuile « Offene Punkte » vue par l'Admin (`darf_schliessen` faux) n'est pas jouée : la ligne de démo n'a pas été réécrite.
   - Ajouter un rôle Admin à la démo de TB.2 rendrait ce banc rejouable sans réécriture.
8. **Info — « Offene Punkte » nomme la personne** (« Ben Bauer · 24.11. · … · dringend »).
   - C'est le contrat B : la GF ouvre le point. Aucun compte ni classement par personne n'est affiché.

**Vérifié conforme :**
- **`zusatzVereint` (deux clés AN) :** sous une même tâche, d'abord « Bezug zu Ziel » / « Hindernis » (E), puis le fil et les gestes (B). Avec une seule clé, son bloc seul.
- **Admin :** aucun bouton d'écriture.
- **Weitergabe :** le collègue choisi par JosanWahl (« — bitte wählen — »).
- **Pas de `<select>` natif.**
- **Jauges :** « Stand der Arbeit, nicht der Person » est écrit sur chaque Zielkarte. La fonction Verwaltung est rendue en « kleine Gruppe — im Teamwert enthalten ».

## Conclusion

B et E s'affichent proprement aux trois formats, en clair et en sombre :
- aucun débord, aucune cible < 44 px, aucun `<select>`, aucun contraste < 4,5:1 ;
- un focus visible partout, aucune erreur console ;
- les clés AUS rendent exactement la base a4b30c6b25 (30/30).

**B :** aucune réserve visuelle. Seuls restent des NIT (n° 4 à 6).

**E :** les jauges ne montrent jamais de nom. Mais la réserve ouverte de M3-3 se voit à l'écran : une case fonction × Art tenue par un seul auteur affiche son compte et ses extraits (n° 1). Elle est à trancher avant `tagesbericht:ziele` « an ».

**Avis du banc :**
- OUI pour poser B et E avec les clés AUS ;
- OUI pour `tagesbericht:dialog` « an » sur le plan visuel ;
- `tagesbericht:ziele` « an » : sous réserve du n° 1.

droits : banc visuel démo seule, aucune clé touchée, aucune pose
