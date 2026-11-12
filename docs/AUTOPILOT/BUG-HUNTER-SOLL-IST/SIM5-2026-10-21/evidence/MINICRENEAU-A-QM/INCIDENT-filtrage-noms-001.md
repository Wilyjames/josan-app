# Incident de parcours — capture nominative non retenue (mini-créneau QM (a), 23.10 01h41-01h42 UTC)

Le premier plein-écran de `/antr` (Anträge, Urlaub) pris par le script
`qm-minicreneau-a-urlaub.mjs` a capturé l'écran COMPLET des demandes, qui
liste des dizaines d'entrées portant des noms de personnes réelles (type
Jonas Weber, Sarah Collins, Burak Şahin, Tobias Reim, Andrei Popescu,
Kamil Nowak, Emre Kaya, Léa Martin, Mehmet Yıldız, Ioana Dumitru, Camille
Perrin, Piotr Zieliński, Stefan Huber, Oliver Grant, etc.) — très
majoritairement HORS des cinq salariés du jeu de cette campagne
(Alice/Benoit/Cem/Daria Muster, Elena Beispiel). Mêmes cause et nature que
`INCIDENT-TRAINUNTERKUNFT-filtrage-001.md` (Unterkunft, 22.10 20h46 UTC) :
ce staging est partagé avec au moins une autre campagne (VT2609/LAUF 3),
et un écran plein format sur une liste de personnes capture son contenu
réel, pas seulement mes cinq sujets.

**Geste correctif** : le fichier `1-urlaub-antr.png` a été supprimé du
disque avant tout commit — jamais poussé sur le dépôt partagé. Aucune
autre capture de cette passe (`0-apres-reload.png`, `2-tankanfragen-fuel.png`)
ne contient de telles données (QM-Übersicht et Kraftstoff/Fuel ne montrent
que des codes de Baustelle fixtures ou des compteurs).

**Constat gardé, sans la capture** : l'écran `/antr` (Anträge) CHARGE
intégralement et affiche un contenu réel et structuré sous `p-rolle-qm`
(colonnes OFFEN/IN PRÜFUNG/RÜCKFRAGE/GENEHMIGT/ABGELEHNT/STORNIERT +
CHECK-IN-PROTOKOLL, avec compteurs par colonne), sans aucun message de
refus ni redirection — contraire à ma mesure précédente (créneau 11,
22.10 20h46-20h50 UTC) où `/antr` redirigeait vers `/fuel` avec le refus
« Diese Ansicht ist für dein Profil nicht freigegeben
(Qualitätsmanagement) ». C'est donc une confirmation POSITIVE, à l'écran,
du nouveau droit de lecture accordé par le propriétaire — pas une simple absence
de refus.

**Pour la prochaine fois** : filtrer AVANT toute capture plein-écran d'un
panneau listant des personnes — soit par un cadrage réduit à l'en-tête et
aux compteurs de colonnes (sans les lignes), soit par une capture de zone
limitée aux seules entrées dont le nom correspond aux cinq sujets du jeu.
