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

## Empfehlung

**Empfehlung: an**
