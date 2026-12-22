# Contrat commun des nouveaux intérieurs (COORD2, 22.12.2026) — pour travailler à plusieurs sans conflit

> # RÈGLES DU CHEF, 22.12 ~09:05Z — PRIMENT SUR TOUT CE DOCUMENT
> « Les intérieurs doivent être des chemins. Les intérieurs ne doivent pas être des listes. Je t'ai demandé de compléter le Planspiel pour que ça soit parfait, adapté au concept. Je ne t'ai pas demandé de changer quelque chose. » « Je t'ai demandé de partir de ce qui a déjà été fait, afin que tout le concept y entre. » « L'image que tu dois m'envoyer doit être complète. Tous les manquements du concept doivent être réglés dans la prochaine image. »
> 1. **UN INTÉRIEUR = UN CHEMIN.** On entre dans un bâtiment et on reste dans la ville : même dessin (voie, gares, portes, traits), une voie du début à la fin du travail de ce lieu (ex. Einsatzleitung : Bedarf → Besetzung → Bestätigung → Durchführung → Nachweis). Les vrais objets sont SUR la voie, à la gare où ils en sont. Un objet bloqué est arrêté devant la porte qui le bloque, avec la raison et le responsable. Les dépendances et les renvois en arrière sont des voies de liaison ; la sortie mène au bâtiment suivant de la ville.
> 2. **JAMAIS UNE LISTE** comme intérieur : ni liste, ni tableau, ni cartes empilées, ni colonnes de cases. Beaucoup d'objets à une gare = un groupe avec son nombre, qui s'ouvre en chemin. La fiche à droite ne montre que l'objet touché : son propre chemin (fait, ici, à venir), ce qui manque, le geste, le réglage.
> 3. Sur téléphone, le même chemin, vertical. Lecteur d'écran : le chemin est décrit en texte, sans remplacer le dessin.
> 4. **COMPLÉTER, NE PAS CHANGER** : les intérieurs, lecteurs et fiches d'aujourd'hui (lesen/innen/*, ansicht/*) restent la base ; leurs contenus sont tous conservés et placés sur le chemin. Aucun contenu perdu : chaque lot dit dans PRETS.md « contenus d'avant : N, retrouvés : N ».
> 5. **L'IMAGE DU CHEF EST COMPLÈTE** : aucune image partielle ne lui est envoyée. Elle sort de l'app assemblée, une fois que ABNAHME-PLAN-1222.md est vert ligne par ligne.
> 6. Un modèle `modell1222/domaenen/*` avec `achse: "ort"` ou `"zustand"` doit devenir une voie ordonnée (`stufen` dans l'ordre du travail) : c'est l'étape du travail qui place l'objet.

Clé unique : `planspiel:innen_modell_1222` (AUS = octet identique). Référence des défauts : INVENTAIRE-PLANSPIEL-1222.md.
## Fichiers
- SOCLE (C2-PS-INTERIEURS-3 seule) : `src/modules/planspiel1215/lesen/innen/modell1222/` → `_vertrag.js`, `bild/` (dessin, fiche, liens, retour), `register.js`, + `einsatzleitung.js`. Elle pousse `_vertrag.js` et `register.js` EN PREMIER.
- CHAQUE DOMAINE : un seul fichier `modell1222/domaenen/<domaene>.js` + `__tests__/<domaene>.test.js`. Fonction PURE, aucune lecture, aucun dessin. Un besoin du socle se demande à INTERIEURS-3, on ne modifie pas ses fichiers.
## Forme rendue par un domaine : `modell({ gelesen, heute, kw, rechte }) →`
- `frage` : la question métier du lieu en une phrase allemande (« Steht die Woche? »).
- `achse` : { art: "zeit" | "ort" | "fluss" | "zustand", stufen: [{ id, name }] } — le sens du placement.
- `objekte[]` : { id, art, name, stufe, zustand: "ok"|"offen"|"blockiert"|"ohne", grund, verantwortlich, frist, stunden, links: [ids de lieux ou d'objets], bedingungen: [{ id, name, zustand }], fuenf: { geplant, getan, beweise, fehlt, geste }, gesten: [{ id, name, ziel }] }
- `art` : person | schicht | baustelle | fahrzeug | bett | material | beleg | dokument | antrag | nachricht | rechnung | signal | pruefung | projekt (chacune a sa forme dessinée dans le socle).
- `nichtGelesen[]` : sources non lues, nommées en mots simples.
## Règles
Gestes : seulement ceux possibles dans l'ÉTAT de l'objet. Rien d'inventé : non lu = `null` + `nichtGelesen`. Pas de mot technique à l'écran. Dates TT.MM.JJJJ. Pas de vrai nom ni montant dans commits et captures. Lohn : comme aujourd'hui.
## Répartition
| Fenêtre | Domaines |
|---|---|
| INTERIEURS-3 | socle, Einsatzleitung, Teamleiter, Zentrale / Der Zwilling et ses organes |
| INNEN-W1 | baustelle, baustellen, wochenplan, berichte (+ LN-Management), mitarbeiter, sakra, projekte |
| INNEN-W2 | fuhrpark, kraftstoff, fahrgemeinschaft, unterkunft, material |
| INNEN-W3 | antraege, finanzen, kommunikation, verwaltung, qm, signale, statistiker, chefin, projektmanager, administrator |
