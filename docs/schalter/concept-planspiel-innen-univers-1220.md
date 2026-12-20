# concept:planspiel_innen_univers_1220 — Planspiel : l'intérieur DESSINÉ (C3, 20.12.2026, ordre n°92, P-INNEN-UNIVERS)

**Clé** : `read_from["concept:planspiel_innen_univers_1220"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/lesen/innen/ansicht/univers/universSchalter.js` (`universAn`, `universFuer`), appelée par `host/innenAnsichten.js#ansichtFuer`.
**Retour** : « aus » ou absente → `ansichtFuer` rend la vue d'hier (la même fonction), rendu identique à l'octet ; le morceau `univers/UniversAnsicht.jsx` n'est jamais chargé. Aucune donnée écrite.

**Pourquoi** : demande du Chef (« L'intérieur, c'est toujours la liste »). Au clic sur un élément de la ville, l'intérieur s'ouvrait en page de cartes et de listes ; aucune vue dessinée n'existait.

**Profil** : wer heute das Innere eines Elements öffnen darf (gleiche Rechte, gleiche Lesung). Ein Profil ohne Recht sieht wie heute „Kein Recht auf dieses Innere.“ (ohne Reiter).

## Ce que fait la clé AN

- Domaines dessinés : `UNIVERS_DOMAENEN` (17 : kraftstoff, mitarbeiter, baustelle, fuhrpark, material, unterkunft, fahrgemeinschaft, antraege, finanzen, berichte, qm, verwaltung, kommunikation, signale, zwilling, wochenplan, profil). **Projekte n'est PAS dessiné** (Projekte reste OFF, règle du compte) : sa vue d'hier, même clé AN. Les autres : la vue d'hier. Vide : « Keine Einträge. » quand les sources d'où viennent les maisons (`universModell.js#BILD_QUELLEN`) sont lues.
- L'intérieur s'ouvre sur l'onglet **Bild** : même barre (Zurück, fil « Stadt › … », KW), un dessin en nuit ps1215 (bâtiments isométriques, sol en losange, rues, couleurs de la ville) : l'élément au centre avec son Stand ; autour, un quartier par sorte d'objet lu (Tankanfrage, Tankbeleg, Rückzahlung, Papierkorb, Fahrzeug), une maison par objet, toit à la couleur de son état + icône (✓ ◷ ! ·) ; les Abläufe en cours = tours ; les Signale actifs = balises. Au plus 12 maisons par quartier, puis « +n weitere » (ouvre la Liste).
- Clic (ou Entrée) sur une maison : la fiche = la carte de la Liste (copie conforme `univers/karte.jsx`, prouvée à l'octet : mêmes valeurs, mêmes liens) ; un lien ouvre l'intérieur suivant dans le même fil (ex. Fahrzeug → Fuhrpark). Un Ablauf : « Ablauf öffnen » si la clé des Abläufe le permet.
- Vide : « Keine Einträge. » au centre. Source des objets non lue : « Objekte: nicht gelesen. ». Rien n'est inventé.
- Onglet **Liste** : la vue d'hier, montée telle quelle.
- Montants : le dessin n'en montre aucun ; la fiche montre ce que la Liste montre déjà (Rückzahlung seulement pour les profils de la vue fuel, décision n°90). Aucune donnée de paie lue ni dessinée. Profil : le dessin ne lit que `austausch` et `schirme`, jamais `arbeit` ni la partie de paie ; un écran ou un profil de paie (`istPaieView`) n'a pas de maison.

## Empfehlung

**Empfehlung: an** — après relecture des captures (docs/plan-1217/compte3/captures-innen-univers/). À allumer avec `planspiel:innen_ansicht_1218` et la clé `planspiel:innen_<domaine>_1218` de chaque domaine (sans elles, l'intérieur ne s'ouvre pas).

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `src/modules/planspiel1215/lesen/innen/ansicht/univers/`, rendre à `ansichtFuer` ses trois lignes d'hier (et retirer l'import de `universSchalter.js`, `UNIVERS`, `universUm`), la ligne de `src/modules/v2/pilot/plan.js`.

## Ajouter un domaine (fenêtres suivantes)

1 ligne dans `UNIVERS_DOMAENEN` ; si `objekte` n'est pas un tableau (Baustelle, Mitarbeiter), un adaptateur dans `universModell.js#ADAPTER` ; un banc copié de `univers/__tests__/univers-kraftstoff-1220.test.jsx`.

## Fichiers

`src/modules/planspiel1215/lesen/innen/ansicht/univers/{universSchalter.js,universModell.js,karte.jsx,UniversBild.jsx,UniversAnsicht.jsx}`, `src/modules/planspiel1215/host/innenAnsichten.js`, `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche. InnenAnsicht.jsx n'est pas touchée. Bancs d'autrui : `maxBuffer` ajouté à `git ls-files src` dans `v2/pilot/__tests__/{a27-abweichung-rejeu-1219,population-1219}.test.js` (la liste dépassait 1 Mo, tampon par défaut ; aucune assertion changée).

## Bancs

`univers/__tests__/univers-kraftstoff-1220.test.jsx` (AUS = même fonction et même HTML ; AN : maisons = objets lus, vide, non lu, clic → fiche, Liste = rendu d'avant, refus, règles d'écran) ; `univers/__tests__/univers-capture-1220.test.jsx` (chromium, 390 et 1440 : pas de défilement horizontal, maisons à l'écran ; PNG avec UNIVERS_CAPTURE=1).

## Standardwerte

12 maisons par quartier au plus (lisibilité), le reste compté et dans la Liste. Aucune durée, aucun seuil, aucun prix.
