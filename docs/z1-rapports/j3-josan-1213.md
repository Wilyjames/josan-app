# J3 · Josan exécute vraiment (13.12.2026) — rapport

Branche `z1/j3-josan-1213` (partie de `z1/zwilling-fusion-1213` f3f33bb1ab). Clé : `josan:voll_handeln_1213` (éteinte, aucune sous-clé nouvelle). Rien n'est posé, aucune clé allumée.

## Ce qui est livré

### 1. Chaque « Ja » est mesuré, la montée reste à la Leitung
- **Migration additive** `supabase/migrations/20261213153000_josan_voll_messung_baustelle.sql` :
  - journal `zwilling_josan_ja` (RLS, aucun accès direct, nie löschen ; un fait = un compte + un lauf + une phase) ;
  - `zwilling_josan_ja_messen(auftrag, lauf, ausgang, vorbereitet)`, SECURITY DEFINER : clé éteinte → 55000 ; connecté, compte du bureau (ou compte actif pour Tankbeleg/Antrag) → sinon 42501 ; la ligne du catalogue est déduite PAR LE SERVEUR à partir des 18 Aufträge ; `korrigiert` seulement sur son propre « Ja » réussi du même Auftrag, en 28 jours ; plafond 200 mesures par jour et par compte ; puis `zwilling_autonomie_messen` (ausgefuehrt → ausgefuehrt, abgebrochen → fehler, korrigiert → korrigiert).
  - La fonction ne touche JAMAIS `zwilling_autonomie` : elle rend le niveau en vigueur et le verlauf.
- **Branchements** (crochets d'une ligne, aucune ligne dans AssistentFrage.jsx ni App.jsx) :
  - `src/lib/assistent/auftragLauf.js` : après `auftragAusfuehren` → `tueren.jaMessen({auftrag, lauf, ausgang})` si la porte existe ; après `rueckgaengigAusfuehren` (quelque chose à défaire ou à reprendre) → `korrigiert`. Hors du chemin : le lauf rendu est identique.
  - `src/modules/assistent/vollHandelnTueren.js` : porte `jaMessen` offerte par `mitVollTueren` (donc seulement sous la clé) ; ce qui n'est pas une ligne du catalogue (Als Szenario speichern, relais) n'est pas mesuré ; toute erreur est avalée.
  - Le « Ja » d'une préparation (ligne au niveau 2 : Josan ouvre l'écran) est mesuré, marqué `vorbereitet` : c'est ce qui permet de sortir de la boucle « jamais exécuté donc jamais mesuré ».
- **Preuve PGlite** (`src/modules/assistent/__tests__/j3-ja-messung-baustelle-pglite.test.js`, arbre entier des migrations, base modèle) : 9 « Ja » → la Geschäftsführung est refusée (23P01) ; le 10e → `erlaubt: 3` mais `stufe` reste 2, aucune ligne dans `zwilling_autonomie`, `zwilling_autonomie_darf(…, 3)` = false ; Teamleiter, Administrator, Einsatzleitung, Mitarbeiter refusés (42501) ; la Geschäftsführung pose 3 dans le Regler, tracé au journal ; Regler éteint → 55000. Deux corrections sur 12 → la porte reste fermée.

### 2. Le simulateur commun connaît les Baustellen
- Sorte `baustelle_stopp` dans `zwilling_szenario_rechnen` (donc `vorschau` et `speichern`) : entrées bornées (fenêtre ≤ 28 jours, geplant ≤ beauftragt, entiers, ≤ 50 LV), domaines touchés déduits par le serveur, profils touchés comptés sur le catalogue commun.
- Un stopp n'est enregistré qu'en **Übung** (Entwurf refusé 0A000) : il ne s'« applique » pas dans le Regler, il se décide dans le plan. `zwilling_szenario_annehmen` est donc inchangée.
- Seuls objets existants retouchés : la contrainte `zwilling_szenario.art` élargie d'une valeur (aucune ligne touchée) ; `zwilling_szenario_rechnen` et `zwilling_szenario_speichern` = texte d'hier + la sorte neuve.
- Côté Josan (`src/lib/assistent/wissen/szenario.js`) : « Was wäre wenn <Baustelle> stoppt » compte sur 4 semaines heures et Schichten, personnes libérées, LV (numéros de commande du plan), Unterkunft liée (Häuser, Plätze, Belegungen), Fahrzeuge libérés (personne attribuée qui ne roule que pour cette Baustelle) ; sources non lues dites « nicht gelesen », jamais zéro ; aucun nom de personne envoyé au serveur. Puis la lecture `baustelle_stopp` → « Betroffene Profile » et le geste « Als Szenario speichern » → au « Ja » : `zwilling_szenario_speichern(…, 'training', …)`, retour : `verwerfen`.

### 3. Les heures d'une personne nommée qui fait défaut
- « Was wäre, wenn <Name> ausfällt? » (vue « plan ») : heures du plan sur 4 semaines, nombre de Schichten et de Baustellen, les 4 premières Schichten à couvrir (jour · Baustelle · Funktion · heures), la proposition de la semaine (`wasWaereWenn`) en une ligne, geste « Ersatz suchen ». Aucun motif, aucune donnée de santé. Mitarbeiter (sans vue plan) et clé éteinte : FACH.SIMULATION comme hier.

### Inverse
`supabase/rollback/20261213153000_josan_voll_messung_baustelle_inverse.sql` : porte des mesures fermée, textes de 090000 rendus, contrainte resserrée en NOT VALID. Rien n'est effacé (journal, mesures et scénarios restent — prouvé au banc ⑤).

## Bancs

| Banc | UTC | Europe/Berlin |
|---|---|---|
| `j3-ja-messung-baustelle-pglite` (neuf) | 11/11 | 11/11 |
| `j3-josan-voll` (neuf) | 13/13 | 13/13 |
| suite `src/lib/assistent` + `src/modules/assistent` | 87 fichiers, 1726/1726 | 87 fichiers, 1726/1726 |
| bancs voisins (zwillingRegler, tests de auftragLauf dans src/__tests__, vertretung-pglite, migrations-versionen) | 651/655 | 651/655 |

- **Deux bancs de `voll-handeln-1213` modifiés, justifiés** : ils écrivaient la limite d'hier (« une personne reste à FACH.SIMULATION », « noch keine Baustellen, pas d'enregistrement ») que l'ordre J3 lève. La sortie clé éteinte (80 questions comparées à la base) est inchangée.
- **`vertretung-pglite`** : la liste des migrations après D1 ne connaissait pas 140000 (fix2 : rouge déjà sur la base de fusion) ni 153000 ; ajout trié.
- **Restent rouges, PAS de ce lot** (identiques sur la base f3f33bb1ab, vérifié dans un arbre à part) : `zwillingRegler/__tests__/concept-reste-1213-aus.test.jsx` (3 : rendu AUS de la bande ≠ référence) et `raccord7-1213.test.jsx` (1 : source de la Lage, import Leitstand). Ils concernent les écrans du Leitstand (fix2), à renvoyer à leur lot.

## Écrans
Aucun composant d'écran modifié : les réponses passent par la carte de réponse existante de Josan. Scène `josan-voll.html?voll=1` (KW52, LV et Unterkunft liée ajoutés seulement avec `voll=1`) ; le Regler inventé rend un résultat `baustelle_stopp`.
18 captures relues : `docs/z1-rapports/captures-j3-josan-1213/` — stopp et personne à 2560×1080, 1920×1080, 1440×900, 390, clair et sombre, plus le parcours geste → carte → « Ja » → « durchgeführt » (enregistré en Übung). Aucun débordement, aucune erreur de console.
Retouche après relecture : le titre ne répète plus deux fois les mêmes heures (« alle schon geplant »), la ligne Beauftragt redondante est retirée, les profils touchés tiennent sur une ligne (« LN-Management 64 · Einsatzleitung 52 · … »).
**Limite** : à 2560 px, la carte de réponse garde la colonne de texte de la carte commune (vide à droite). Pour la corriger, il faudrait changer le rendu de la carte, qui passe par AssistentFrage.jsx (où aucune ligne ne peut être ajoutée) ; c'est le lot D16 (`josan:antwort_premium_1213`).

## Commits
cb601fdfb4 (migration, inverse, PGlite) · client et bancs · vertretung-pglite · scène, fiche, captures, rapport (voir `git log z1/j3-josan-1213`).

---

# J3 · suite (13.12.2026) — la carte de réponse à 2560 px, les conditions de la Kette à venir

Partie de `z1/zwilling-fusion-1213` (a50bf171f5, puis 7e0a28726b fusionnée).

## 1. La carte de réponse de Josan sur la largeur du moniteur — clé neuve `josan:antwort_breit_1213` (AUS)
- `src/modules/assistent/antwortPremium/AntwortBreit.jsx` : la MÊME carte, rangée selon la largeur de la carte (container query, sans `ui:responsive_gesamt`) :
  - en tête : l'en-tête Josan et « Verstanden » ;
  - à gauche : la réponse (phrase de tête ou tuiles D16, Quelle, blocs, « Woher? ») ;
  - à droite : « Zu beachten », Rückfrage, Relais, gestes.
  - Dès 1700 px : les blocs passent en grille, une liste de 4 faits ou plus passe sur deux colonnes, les gestes se partagent la colonne. Sous 1100 px : l'écran d'hier.
- Branché dans `AntwortPremium.jsx` (D16), deux appels. **AssistentFrage.jsx : 951 lignes, aucune ajoutée.** Fiche : `docs/schalter/josan-antwort-breit-1213.md`.
- Mesuré à 2560 : carte de 2438 px, réponse 1493 px, colonne d'action 878 px ; plus de grand vide à droite. Toute réponse tient sans défilement à 1080 px de haut.
- Banc `j3-antwort-breit` 6/6 : AUS au caractère près ; texte et ordre inchangés ; rappels d'origine ; classes reconnues présentes dans AssistentFrage ; carte sans hook ; jetons existants seulement. D16 : 33/33 inchangé.

## 2. Les conditions de la Kette sur les 4 semaines À VENIR (reste de fix1), sous `josan:wissen_kette_1213`
- `gruppe-zwilling.js` (réponse « Kette der Stunde ») et `gruppe-zwilling-kette.js` (Engpass, « Welche Bedingungen blockieren Stunden? », Regelkreise) mesurent les conditions sur `bedingungsEinsaetze`, la même mesure que l'écran de la chaîne. La chaîne elle-même reste sur cette semaine et la précédente. Clé éteinte : la mesure d'hier.
- `s6-kette-erfahrung` : je reprends le lecteur pur de t4 (cherry-pick de 35630f6490 : `gruppe-zwilling.js` nommé, ses deux imports purs figés). Aucun import de la mémoire ajouté.
- Banc `j3-kette-kommend` 3/3. Avec la clé :
  - 22.12 → 15 Std. ;
  - 08.12 (passé) → 1 Fall ;
  - 19.01 (au-delà des 4 semaines) → 1 Fall.

  Clé éteinte : l'inverse (08.12 → 15 Std.). Rouge avant le correctif : 22.12 donnait « 1 Fall ».

## Bancs (UTC puis Europe/Berlin)
| Ensemble | UTC | Berlin |
|---|---|---|
| src/lib/assistent + src/modules/assistent + src/lib/erfahrung + src/modules/zwillingRegler | 2217/2218 | 2217/2218 |

Reste rouge, **pas de ce lot** : `s6-kette-erfahrung` ⑥. `modules/zwillingRegler/r36/LehrenNebenan.jsx` et `r36/gedaechtnis.js` importent la mémoire sans être nommés dans la liste du garde (lot r36).

## Captures
32 captures relues dans `docs/z1-rapports/captures-j3b-josan-1213/` : stopp, personne, Regelkreis (tuiles D16) et Bedingungen, à 2560, 1920, 1440 et 390, en clair et en sombre. Aucun débordement, aucune erreur de console.
