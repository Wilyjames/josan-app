# VERDICT · banc visuel F1 « Saisie éclair » (`tagesbericht:schnell`)

- **Fenêtre :** M3-4 (M3), ordre fzy6 de M8.ctrl. RENDU examiné : 1thu.
- **Code :** sha `78c3ff23a5`, tête de `claude/nice-brown-3bubyx` à la fetch, au-dessus de `ac40963b77`. La base d'avant F1 est `ac40963b77` (= la tête moins F1), car `d44266ad49` est introuvable dans le dépôt local.
- **Formats :** 390, 360 et 1500 px de large, 900 px de haut, deviceScaleFactor 2.
- **Thèmes :** clair et sombre (`data-theme`, plus `colorScheme` du navigateur).
- **Clés :**
  - AN = `tagesbericht:modul` + `tagesbericht:schnell` ;
  - AUS = `tagesbericht:modul` seule ;
  - base = `tagesbericht:modul` seule, servie par la base.
- **Montage :**
  - outillage T10 de TB.2, copié hors du dépôt et étendu (entrée F1, deux Vite : F1 et la base) ;
  - `MeinTagesbericht` monté en démo `?demo=dispo` dans `.app-bg > main > .content`, avec la feuille de l'app et `FrageHost` ;
  - horloge figée au 2026-11-25 09:40 Europe/Berlin, qui est le jour réel ;
  - toute requête hors de localhost est coupée : aucune base n'est jointe, aucune clé n'est touchée.
- **Rejoué :** 2026-11-25, de 06:52Z à 07:31Z.
- **Volume :**
  - 192 captures livrées (AN et AUS), listées avec leurs mesures dans `f1-78c3ff23a5/INDEX.md` ;
  - 180 écrans mesurés ;
  - 66 comparaisons AUS ↔ base.

## Scénarios × formats

Légende des colonnes : c = clair, s = sombre. Légende des cellules :
- **OK** : aucun débord, aucune cible < 44 px, aucun `<select>`, aucune erreur console, contraste texte ≥ 4,5:1, focus visible.
- **≡** : la capture AUS est identique à la base au pixel près, ET le DOM du module est identique.
- Une cellule vide veut dire que le format n'a pas été joué.

| scénario | 390 c | 390 s | 360 c | 360 s | 1500 c | 1500 s |
|---|---|---|---|---|---|---|
| ① aujourd'hui (mer. 25.11) : puces, « Wie immer », bloc Geplant, repli, barre | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ② lundi 23.11 (jour déjà saisi) | OK ≡ (n° 2) | OK ≡ (n° 2) | OK ≡ (n° 2) | OK ≡ (n° 2) | OK ≡ | OK ≡ |
| ③ lundi vide 02.11 : bloc « Seit deinem letzten Bericht (Fr 30.10.) » | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ④ jour futur 30.11 (J+5) : Urlaub et Frei seulement | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ⑤ J+91 : lecture seule, AN = AUS | OK ≡ | OK ≡ | | | | |
| ⑥ la GF lit Ben (nurLesen) : AN = AUS | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ⑦ `?tb_fehler=40001` puis « Tag fertig » | OK ≡ (n° 7) | OK ≡ (n° 7) | OK ≡ (n° 7) | OK ≡ (n° 7) | OK ≡ | OK ≡ |
| ⑧ 40001 puis « Neu laden » : saisie en deux colonnes | OK ≡ (1 col.) | OK ≡ (1 col.) | OK ≡ (1 col.) | OK ≡ (1 col.) | OK ≡ (2 col.) | OK ≡ (2 col.) |
| ⑨ `?tb_fehler=offline` (lecture hors ligne) | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ⑩ hors ligne après chargement, puis « Tag fertig » | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ⑪ brouillon non envoyé d'un autre jour (bandeau) | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ | OK ≡ |
| ⑫ `<dialog>` « Groß schreiben » | OK ≡ (390×900) | OK ≡ | OK ≡ (360×900) | OK ≡ | | |
| ⑬ « Tag fertig » : « Gespeichert · 09:40 · 1 von 3 Themen », « Nächster offener Tag: Do 19.11. » | OK | OK | OK | OK | OK | OK |
| ⑭ « Alles wie geplant » : boîte de confirmation | OK (n° 3, 4, 5) | OK (n° 3, 4) | OK (n° 3, 4, 5) | OK (n° 3, 4) | OK (n° 3, 4, 5) | OK (n° 3, 4) |
| ⑮ « Mehr … » (JosanWahl, 7 options, 0 `<select>`) | OK | OK | OK | OK | OK | OK |
| ⑯ « Alle aufklappen » | OK | OK | OK | OK | | |
| ⑰ « Mehr … » un jour futur | OK | OK | | | | |
| ⑱ barre collante : mi-défilement, focus sur les champs, dernier champ | OK | OK | OK | OK | OK (n° 6) | OK (n° 6) |
| ⑲ barre collante après un tap sur une puce | **KO (n° 1)** | **KO (n° 1)** | **KO (n° 1)** | **KO (n° 1)** | OK | OK |
| ⑳ clavier : Tab sur 67 à 68 arrêts, flèches dans les puces | OK | OK | OK | OK | OK | OK |

**Mesures globales :**
- débord horizontal : 0 sur 180 écrans ;
- cibles < 44 px : 0 ;
- `<select>` natif : 0 ;
- erreurs console : 0 ;
- focus sans indicateur visible : 0 arrêt (sur 67 ou 68 par écran) ;
- contraste du texte < 4,5:1 : seulement dans la boîte de la maison ouverte par ⑭ (n° 5) ;
- clé AUS ≡ base : **66/66** comparaisons identiques, image et DOM ;
- dans l'écran AN, les flèches déplacent le focus sans rien choisir (Büro → Homeoffice, aria-checked inchangé) ;
- le statut du dernier rapport est entouré, jamais choisi ;
- l'heure n'est jamais posée sans tap : Von et Bis sont vides tant qu'on n'a pas tapé « Wie immer ».

## Constats

1. **À CORRIGER — au téléphone, la barre basse cesse d'être collante dès qu'on tape sur un bouton du jour.** `src/styles/tagesbericht.js:531`
   - **La règle en cause :** `.tb-tag:focus-within>.tb-schnell-leiste:not(:focus-within){position:static}`.
   - **Ce qu'elle fait :** elle se déclenche pour TOUT focus dans `.tb-tag`, y compris celui d'un bouton : une puce, « Wie immer », « Erledigt », « Alle aufklappen ».
   - **Ce qui était prévu :** ne la déclencher que pour le focus d'un champ. Le contrat l'écrit en `src/styles/tagesbericht.js:47`, et le commentaire même de la règle en `:530` (« tant qu'un champ du jour a le focus »), et c'est l'arbitrage 6 du RENDU.
   - **Mesure à 390 et 360, clair et sombre :** après un tap sur la puce Homeoffice, puis un défilement, la barre passe en `position: static`. Elle sort de l'écran (top 1046 pour 900 de haut) jusqu'à ce que le focus quitte le jour. Captures : `*-an-sticky-nach-tap.png` et `*-an-tastatur.png` (le focus clavier sur Büro fait déjà disparaître la barre).
   - **Qui est touché :** Chrome Android et le clavier, qui donnent le focus aux boutons. iOS Safari ne le fait pas.
   - **Piste :** viser les seuls champs, par exemple `.tb-tag:has(:is(textarea,input):focus)>.tb-schnell-leiste{position:static}`. styles.test n'admet qu'une règle collante : à vérifier avec ce banc.
2. **À CORRIGER — l'aperçu d'une tâche repliée dit « „noch leer“ » alors que la tâche a du texte.** `src/modules/tagesbericht/components/ThemaKarte.jsx:101` et `:109`
   - **La cause :** `vorschauVon(werte.erledigt)` ne lit que l'Erledigt.
   - **La contradiction :** la barre compte une tâche « faite » dès qu'elle a un Erledigt, un Geplant OU un Zielbezug (`schnell.themenStand`).
   - **Mesure, lundi 23.11 :** la barre affiche « 2 von 3 Themen », mais la tâche 2 (« Rückfragen von Baustellen », qui n'a qu'un Geplant) montre « „noch leer“ ». Captures : `*-an-montag.png` (repliée) et `*-aus-montag.png` (texte visible).
   - **Piste :** un aperçu qui tombe sur Geplant puis Zielbezug, ou un libellé neutre.
3. **À CORRIGER — « Alles wie geplant » ouvre la boîte rouge des actes graves.** `src/modules/tagesbericht/components/GeplantBlock.jsx:46-49`
   - **La cause :** l'appel `frage({...})` ne passe pas `gefahr: false`, et `src/components/FrageHost.jsx:67` vaut `gefahr` par défaut.
   - **Le résultat :** une icône ⚠ et un « Übernehmen » rouge, pour un ajout de texte réversible qui n'écrase rien.
   - **La correction :** une ligne, `gefahr: false`.
   - **Captures :** `*-an-alles-wie-geplant.png`.
4. **NIT — accord grammatical :** la boîte affiche « 1 geplante Punkte als erledigt übernehmen? ». Il faut le singulier pour n = 1 (« 1 geplanten Punkt … »). `GeplantBlock.jsx:47`
5. **À CORRIGER (hors F1, composant de la maison) :** dans la boîte ouverte par ⑭, en clair, « Abbrechen » mesure **4,2:1** (rgb(138,106,31) sur le fond crème du bouton), à 390, 360 et 1500.
   - Le fichier est `src/components/Bestaetigen.jsx`, que F1 n'a pas touché, mais c'est F1 qui l'amène dans le parcours.
   - En sombre, la mesure est ≥ 4,5:1.
   - Les « 1:1 » du titre sont une limite de la mesure (dégradé de fond), pas un défaut : voir l'INDEX.
6. **NIT — à 1500, quand le focus passe d'un champ à l'autre, la barre collante (62 px) recouvre le bas de certains champs.**
   - **Mesure :** 3 ou 4 champs sur 11 sont recouverts de 20 à 62 px, sur une zone de 231 px, au moment où ils prennent le focus (le défilement les pose au bord bas).
   - **Le critère du RENDU tient :** le dernier champ n'est jamais masqué, avec 0 px de recouvrement aux trois formats. Au téléphone, la barre redevient statique et le recouvrement est nul.
   - **Piste :** `scroll-margin-bottom` sur les champs de `.tb-tag`, à la hauteur de la barre.
   - **Captures :** `1500-*-an-sticky*-fokus.png` et `-mitte.png`.
7. **NIT — en 40001, la barre basse monte à 181 px à 390 et à 360,** soit 20 % de l'écran.
   - Elle contient l'alerte, « Neu laden », l'état et un « Tag fertig » désactivé.
   - C'est voulu (le 40001 vit dans la barre), mais un « Tag fertig » désactivé n'y sert à rien pendant le conflit.
   - **Captures :** `*-an-40001.png`.
8. **NIT — non-texte en clair :** la puce choisie (`--akzent` plein) se détache du fond à 2,36:1 en clair, contre 8,63:1 en sombre. C'est sous les 3:1 du WCAG 1.4.11 pour un état. `src/styles/tagesbericht.js:500`
   - L'état reste lisible par le texte gras et `aria-checked`.
   - Le pourtour des puces non choisies (1,4:1 en clair, 1,67:1 en sombre) est celui des autres boutons de la maison.
9. **NIT, documentation :** le RENDU 1thu cite « App.jsx:717 », mais le fichier est `src/legacy/App.jsx:717`.

**Vérifié conforme au RENDU :**
- **Clé AUS :** identique à la base au bit près (66/66, image et DOM, jour vide, lundi, futur, J+91, lecture, 40001, hors ligne, brouillon, `<dialog>`). La lecture von − 1 est inchangée.
- **Arbitrage 2 :** « Nächster offener Tag » n'apparaît qu'après « Tag fertig ».
- **Arbitrage 4 :** un jour futur n'a que Urlaub et Frei, et « Mehr … » y garde « — kein Status — ».
- **Arbitrage 8 :** le bloc Geplant est absent quand il n'y a rien à reprendre (lundi 23.11 déjà saisi).
- **Le lundi reprend le vendredi :** le lundi vide du 02.11 affiche « Fr 30.10. ».
- **40001 en deux colonnes :** à 1500 ; une seule colonne, l'une sous l'autre, à 390 et 360, selon la règle `@media` (< 640 px).
- **Pas d'erreur console :** à aucun format, dans aucun thème.

## Conclusion

F1 tient la plupart de ce qu'il promet :
- la clé AUS rend exactement l'écran d'hier ;
- aucune cible < 44 px, aucun débord à 360 ni à 390 ;
- aucun `<select>`, un focus visible partout, aucun texte de F1 sous 4,5:1 ;
- rien ne s'écrit sans geste.

**Deux défauts à corriger avant la clé AN :** la barre collante qui décroche au premier tap sur téléphone (n° 1) et l'aperçu replié « noch leer » trompeur (n° 2). Plus une ligne : la boîte rouge de « Alles wie geplant » (n° 3). Le reste est du niveau NIT.

**Avis du banc :** OUI pour garder la clé AUS en déploiement. OUI sous réserve des n° 1 à 3 pour allumer la clé AN.

droits : banc visuel démo seule, aucune clé touchée, aucune pose
