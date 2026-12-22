# planspiel:plan_konzept_1222 — Planspiel : la scène du concept (Kette der Stunde, Bedingungen, Regelkreis), refonte du 22.12.2026
# planspiel:plan_konzept_1222 — Planspiel : le concept dans la ville d'aujourd'hui, 22.12.2026
# planspiel:plan_konzept_1222 — Planspiel : la ville actuelle, lisible et avec ses vraies valeurs (22.12.2026)

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE à toutes les fenêtres du plan
(docs/plan-1217/compte2/CONTRAT-PLAN-1222.md). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/tor.js`
(`planKonzeptAn`, `planAnlegen`), appelée par `host/spaet.js` (branchement unique).

**Retour / Rückweg** : « aus » ou absente → `planAnlegen` rend `app` tel quel, aucun module chargé, la ville dessinée comme hier
(dans `docs/planspiel-1215/plan/`, tout passe par `PL.planStadt()`, null sans la clé).
Retrait complet : supprimer `host/plan1222/` et rendre à `spaet.js` `datenLaden1(app, profil, …)` (commenté « PLAN 22.12 »).

**Pourquoi** : ordre du Chef (22.12) : « La ville doit rester telle qu'elle est, mais optimisée. » Rien n'est retiré ni remplacé : ni
bâtiment, ni gare, ni onglet, ni fiche. Référence : docs/planspiel-1215/konzept/1-KONZEPT.md §2, §4, §11.

## Ce que fait la clé AN

**Ordre du Chef (22.12, 09:02Z) : la ville reste.** La scène décrite plus bas n'est plus montée ; `tor.js` appelle `stadt(app)` de chaque
morceau du registre, qui s'ajoute aux fiches, aux questions et aux liens de la ville. Morceau `dinge/` :
- question « Baustellen » : la semaine des objets réels (projets, LV, Schichten, personnes, véhicules, logements, matériel, Nachweise, LN),
  le zoom projet et Schicht, « Was hängt woran? » (ce qui est demandé à deux endroits) ; la liste d'hier reste dessous ;
- fiche d'une Baustelle, d'une gare, d'une condition, d'un profil : les Schichten arrêtées à cet endroit ;
- toucher une Schicht ou une Baustelle allume ses gares, ses conditions, ses profils et ses conflits sur la carte. Rien n'est écrit.

### Avant cet ordre (scène, arrêtée)

La carte de la ville est remplacée par la scène du concept ; les fiches, les questions, la recherche et les intérieurs restent.
- au centre la **Kette der Stunde** (7 Glieder) : la largeur suit les heures, les pertes et l'Engpass sont dessinés ;
- dessous les **8 Bedingungen** qui l'alimentent, au-dessus le **Regelkreis** (Soll, Σ, Regler, Stellglieder, Störungen, Vorausschau, Beobachter) ;
- en tête 4 tuiles ; bascule Netz / Abhängigkeiten ; zoom Unternehmen → Projekt → Profil → Schicht.
**La ville reste** (règle du Chef, 22.12 09:02Z) : carte, bâtiments, onglets, fiches et intérieurs d'aujourd'hui sont gardés. `plan1222/stadt.js`
appelle chaque morceau inscrit, qui ajoute son contenu dans les panneaux existants. La scène de `bild/` n'est plus montée.
Chaque morceau s'inscrit par `plan1222/register.js`. Une lecture absente se dit « nicht gelesen », jamais 0. Rien n'est écrit.
- **Étiquettes** : jamais l'une sur l'autre, jamais coupées, jamais sous un panneau ; texte plus grand et plus contrasté. Peu de place :
  l'étiquette se raccourcit (tout → l'essentiel → le nom ou la valeur → le signe) et revient entière quand on approche.
- **7 gares** : heures prouvées sur le Ziel, heures perdues, heures encore ouvertes ; la gare où ça coince est rouge. La voie est large
  comme les heures qui passent.
- **8 ponts (Bedingungen)** : heures bloquées, « frei » ou « nicht gelesen » ; barrière et couleur suivent.
- **Anneau du Regelkreis** : sens de la marche, Ziel et Abweichung (tours), Vorschläge, Maßnahmen (Hände), Ergebnis (Sinne).
- **Fiche** : Ziel avec son origine, Gemessen avec sa source et son heure, Abstand, pertes et raisons ; le reste de la fiche est gardé.
- **En-tête** : onglets, « Echt », Karte/Liste, semaine et journal ne se recouvrent plus, au téléphone non plus ; la légende des Flüsse
  est dans le tiroir « Zeichen ».
- **Morceaux du registre** (`plan1222/register.js`) : dans la fiche ou en bas de page ; une Schicht choisie allume ses gares, sa
  condition et ses profils.
Une lecture nouvelle change la ville sans recharger. Pas lu = « nicht gelesen », jamais 0. Rien n'est écrit.

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.
- `hand/` (C2-UEBERNEHMEN) : « Übernehmen », la seule main qui écrit. Elle appelle les gestes existants de l'app (droits, règles et
  Verlauf de la personne connectée), après une liste et un Ja. AUS : `handFensterMelden` ne garde rien, aucun module n'est chargé.
- `ablaeufe/` (C2-PLAN-ABLAEUFE) : les 53 Abläufe comme trajets entre fonctions, chaque Vorgang en cours sur son étape (porteur du jour,
  Frist, motif de blocage nommé), son retard en heures à son Glied ou sa Bedingung, la comparaison au modèle, les 10 Ketten et les
  liens startet / meldet / ergänzt. Où : en tête de l'onglet « Läuft » (l'existant reste dessous), dans l'intérieur
  d'un Ablauf, et sur les pastilles de la ville (couleur et motif ; un clic ouvre le Vorgang). Deux lectures de plus, en lecture seule : `netz_messung` (Leitung) et `state:ketten`. Rien n'est écrit.

## Empfehlung

**Empfehlung: an**
