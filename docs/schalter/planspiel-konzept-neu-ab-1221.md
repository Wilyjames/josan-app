# planspiel:konzept_neu_ab_1221 — Planspiel : nouveau chantier, variantes A et B (concept §7.7) dans la crise

**Clé** : `read_from["planspiel:konzept_neu_ab_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/konzeptNeuAB1221.js` (`neuAbAn`), dans la section « Krise durchspielen » (`host/KonzeptKrise1221.jsx`, clé `planspiel:konzept_krise_1221`).
**Retour** : « aus » ou absente → la section d'avant à l'octet (aucune partie 8) ; la carte `v2/ansicht/teamEcran1219/NeueBaustelleKarte.jsx` n'est jamais chargée. Aucune donnée écrite.

**Pourquoi** : ordre du Chef (21.12) : tout le concept doit se FAIRE dans le Planspiel. §7.7 (nouveau chantier, date imposée ou négociable, comparaison A/B) n'existait que dans la carte « Neue Baustelle » du Wochenplan, éteinte en prod, et nulle part dans la ville. Un « neuer Auftrag » est une des Störungen de la ville : la partie est posée dans le lieu « Störungen ».

**Profil** : comme la section « Krise durchspielen » ; la carte garde ses droits (profil avec droit Plan, jamais Mitarbeiter ; absences et logements seulement avec leur droit, sinon « nicht gelesen » ; noms selon la règle des noms).

## Ce que fait la clé AN

Planspiel › Karte › « Störungen » › « Krise durchspielen » › **8 · Neuer Auftrag: Variante A und B** : bouton « Variante A und B vergleichen » → deux variantes côte à côte (états indépendants, `host/NeuAB1221.jsx`), chacune calculée par le modèle existant de la carte « Neue Baustelle » (`teamEcran1219/modell.js#teamEcranModell`) sur la semaine lue (`appStand`) : équipe choisie dans les Stammdaten lues, « verhandelbar » ou « fest: <Tag> », jours indissociables ±, Std. par personne ±, par jour « Ganzes Team frei » / « Personen frei » / « Erster Mangel », « x von y Std. bereit », nuits ; « Preis je Nacht: nicht festgelegt » : la carte d'origine n'est PAS montée, car son moteur pose un prix de nuit « simuliert » de 55 € (D3) ; ici tout texte avec un montant devient « nicht festgelegt » (aucun montant).
Dans le Planspiel seulement, la carte calcule même si ses clés d'écran `concept:v2_team_ecran_1219` et `concept:v2_team_unterkunft_1219` sont AUS (lecteur `kartenLeser` : ces deux clés vues « an », tout le reste tel quel ; `concept:v2_echte_daten_1217` reste exigée). Lecture seule.

## Empfehlung

**Empfehlung: an** — avec `planspiel:konzept_krise_1221`.

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/konzeptNeuAB1221.js`, `host/NeuAB1221.jsx`, les lignes « P4 » de `host/KonzeptKrise1221.jsx`, le banc, la ligne de `src/modules/v2/pilot/plan.js`, l'entrée de `HORS_V2` (pilot-173-174), cette fiche.

## Fichiers

`src/modules/planspiel1215/host/{konzeptNeuAB1221.js,NeuAB1221.jsx,KonzeptKrise1221.jsx}` ; `src/modules/v2/pilot/plan.js` (1 ligne) ; cette fiche. Aucun moteur modifié  ; le modèle `teamEcranModell` est appelé sans changement.

## Bancs

`src/modules/planspiel1215/host/__tests__/konzept-neu-ab-1221.test.jsx` (UTC et Europe/Berlin). Banc sur l'app montée : `node scripts/planspiel-konzept-1221/krise-app.mjs --karte <CLES-PROD-1330.tsv> --neu-ab`.

## Standardwerte

Aucun (ceux de la carte : 1 jour, 8 Std. par personne et jour).
