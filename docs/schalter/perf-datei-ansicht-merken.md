# `perf:datei_ansicht_merken` — une pièce affichée ne redescend plus entière à chaque montage

* **Clé CLIENT.** Fiche seule (comme les autres clés `perf:`).
* **AUS par défaut** = le comportement d'aujourd'hui, au bit près : `getFile(id)` à chaque montage.
* Lot lenteur-1118 (M3.lent, 18.11.2026), ordre du propriétaire.
* Lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`), dans `src/lib/dateiGemerkt.js`.

## Ce qui se passait
Une bulle de chat avec pièce jointe (`src/modules/chat/components/ChatAnhang.jsx`) et les deux photos du
matériel côté Mitarbeiter (`src/modules/material/components/MaterialMaBereich.jsx`) lisaient `file:<id>` ENTIER
dans un effet de montage, sans rien garder. Revenir sur Team, rouvrir un fil, repasser par Kommunikation :
chaque pièce redescend (en prod, des clés `file:*` de 1,5 à 2,9 Mo). Ces lectures occupent les six connexions
que toutes les autres lectures de l'écran attendent.

Lot 2 (même jour), même forme, même clé : la bulle audio (`dispoteam/audio/AudioBlase.jsx`, `dispoteam/komm/KommAudio.jsx`),
la photo de l'Ablageort (`maB3/MaterialBlattFoto.jsx`), la photo de contrôle de la Rückgabe (`material/components/MaterialVerfolgung.jsx`,
PruefFoto), la vignette d'un Mangel (`projekte/components/KontrolleErfassung.jsx`) et la vignette du Baustellen-Postfach
(`dateien/components/BaustellenPostfach.jsx`, déjà lue seulement à l'entrée en vue).
NON rangés ici, exprès : la Vorschau du LN-Postfach (pièce d'une décision d'acceptation) et tous les clics « öffnen ».

## Allumée ("an")
1. La pièce lue pour être AFFICHÉE est gardée en mémoire 5 minutes, pour le compte connecté, 48 Mo au plus
   (les plus anciennes partent d'abord). Deux lecteurs au même instant partagent une lecture.
2. La pièce d'une bulle ne part que lorsque la bulle approche de l'écran (600 px). Sans
   `IntersectionObserver` : tout de suite, comme avant.
3. Jamais gardé : une pièce introuvable, sans contenu, une lecture qui lève.
4. Oubliée tout de suite : écriture ou suppression LOCALE de `file:<id>` ; autre compte.

## Ce qui change à l'écran (pourquoi une clé)
Une pièce supprimée sur un AUTRE appareil peut rester visible jusqu'à 5 minutes dans une vignette déjà lue.
Les gestes de décision (ouvrir par `useDateiAnsicht`, télécharger, tourner, accepter, prüfen) ne passent pas par
cette mémoire : ils relisent le magasin.

## Retour en arrière
Retirer la valeur : la carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
`src/__tests__/lenteur-1118/datei-gemerkt.test.js` (10 cas).
