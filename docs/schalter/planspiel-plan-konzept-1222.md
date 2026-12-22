# planspiel:plan_konzept_1222 — Planspiel : le concept dans la ville d'aujourd'hui, 22.12.2026

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE à toutes les fenêtres de la refonte
(docs/plan-1217/compte2/CONTRAT-PLAN-1222.md). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/tor.js`
(`planKonzeptAn`, `planAnlegen`), appelée par `host/spaet.js` (branchement unique).

**Retour / Rückweg** : « aus » ou absente → `planAnlegen` rend `app` tel quel, aucun module chargé, la ville d'hier à l'octet.
Retrait complet : supprimer `host/plan1222/` et rendre à `spaet.js` `datenLaden1(app, profil, …)` (commenté « PLAN 22.12 »).

**Pourquoi** : ordre du Chef (22.12) : « Le Planspiel doit être retravaillé en détail, adapté au concept. Tout le concept doit entrer
dedans. » Référence : docs/planspiel-1215/konzept/1-KONZEPT.md §2 (plan A), §4, §11.

## Ce que fait la clé AN

**La ville reste** (règle du Chef, 22.12 09:02Z) : carte, bâtiments, onglets, fiches et intérieurs d'aujourd'hui sont gardés. `plan1222/stadt.js`
appelle chaque morceau inscrit, qui ajoute son contenu dans les panneaux existants. La scène de `bild/` n'est plus montée.

Chaque morceau s'inscrit par `plan1222/register.js`. Une lecture absente se dit « nicht gelesen », jamais 0. Rien n'est écrit sans « Ja » (`hand/`).

## Morceaux
- `design/` (C2-PLAN-DESIGN) : jetons, composants communs, reprise de la feuille. FORME SEULEMENT : aucune donnée, aucune lecture,
  aucune écriture. AN : une feuille `<style id="ps1215-plan1222-design">` posée en dernier dans `<head>` ; AUS : elle n'existe pas.
- `hand/` (C2-UEBERNEHMEN) : « Übernehmen », la seule main qui écrit. Elle appelle les gestes existants de l'app (droits, règles et
  Verlauf de la personne connectée), après une liste et un Ja. AUS : `handFensterMelden` ne garde rien, aucun module n'est chargé.
- `ablaeufe/` (C2-PLAN-ABLAEUFE) : les 53 Abläufe comme trajets entre fonctions, chaque Vorgang en cours sur son étape (porteur du jour,
  Frist, motif de blocage nommé), son retard en heures à son Glied ou sa Bedingung, la comparaison au modèle, les 10 Ketten et les
  liens startet / meldet / ergänzt. Où : en tête de l'onglet « Läuft » (l'existant reste dessous), dans l'intérieur
  d'un Ablauf, et sur les pastilles de la ville (couleur et motif ; un clic ouvre le Vorgang). Deux lectures de plus, en lecture seule : `netz_messung` (Leitung) et `state:ketten`. Rien n'est écrit.
- `dinge/` (C2-PLAN-DINGE) : la semaine des objets réels (projets, LV, Schichten, personnes, véhicules, logements, matériel, Nachweise, LN).
  Où : question « Baustellen » (la liste d'hier reste dessous), fiche d'une Baustelle, d'une gare, d'une condition, d'un profil. Toucher une Schicht
  ou une Baustelle allume ses gares, conditions, profils et conflits sur la carte. Remplacer une personne et les gestes de l'objet touché
  passent par `hand/` : liste, Ja, puis le chemin existant de l'app. Sans Ja, rien n'est écrit.

## Empfehlung

**Empfehlung: an** — quand les morceaux de la refonte sont fusionnés (recette C2-PLAN-ABNAHME).
