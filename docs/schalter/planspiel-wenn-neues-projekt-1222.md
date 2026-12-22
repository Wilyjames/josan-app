# planspiel:wenn_neues_projekt_1222 — Planspiel : aus der durchgespielten Baustelle ein echtes Projekt vorbereiten (Konzept §16.7)

**Clé** : `read_from["planspiel:wenn_neues_projekt_1222"] = "an"` — livrée **AUS** (absente). Client seulement, aucune migration.

**Empfehlung: an** — avec `planspiel:konzept_neu_ab_1221` et `zwilling:q6_konzept_1213` (les deux déjà an en prod).

**Profil** : wer Projekte sieht **und** anlegen darf (`ansicht.projekte` + `schreiben.projekte`). Andere lesen den Grund.

## Ce que fait la clé AN
Planspiel › « Krise durchspielen » › « Neuer Auftrag: Variante A und B » : dès qu'une équipe est choisie, chaque variante montre
« Als neues Projekt vorbereiten ». Le geste ouvre **le formulaire existant** « Neues Projekt » de Projekte (le chemin de
Zwilling-Steuerung › Szenarien, `zwillingRegler/q6`) : période préremplie, et une note « Aus der Simulation » dit le besoin
(personnes × jours, heures). **Rien n'est écrit** : le projet n'existe que si la personne appuie sur « Anlegen ».
- Date à négocier : aucune date n'est inventée, le champ reste vide.
- Aucun nom n'est transmis : l'équipe de la probe n'est pas reprise, et l'écran le dit.
- Sans le droit : le motif est dit, rien n'est noté. Si l'écran ne s'ouvre pas, la note est retirée.

## Pour les autres fenêtres
`host/plan1222/projekt/neuesProjekt1222.js` : `neuesProjektOeffnen({ von, tage, personen, stundenJeTag })` → `{ ok, grund }`.

## Rückweg
« aus » : aucun bouton, la variante d'avant à l'octet. Rien n'est stocké (une note de session, lue une fois).

## Fichiers
`src/modules/planspiel1215/host/plan1222/projekt/{neuesProjekt1222.js,NeuesProjektKnopf.jsx}` ; `host/NeuAB1221.jsx` (2 lignes) ;
`src/modules/zwillingRegler/q6/weitere.js` (une fonction ajoutée).

## Bancs (UTC et Europe/Berlin)
`src/modules/planspiel1215/host/plan1222/projekt/__tests__/neues-projekt-1222.test.jsx`.

## Justificatif de faisabilité (concept V2 §7.7, §7.9 ; ligne G.9)
Dans l'entrée unique « Wenn? » (`planspiel:wenn_eins_1222`, dont cette branche contient le lot P1), sous le résultat d'un « Neuer Auftrag » :
- **Machbarkeit** : résultat, équipe trouvée sur demandée, réserves par personne, qui resterait libre (admissible, 11 Std. de repos), ce qui
  manque, quelles Schichten deviennent plus difficiles, la première à régler, l'heure du contrôle.
- **« Andere Tage prüfen »** : la même demande, avec tes autres événements, rejouée chaque autre jour encore possible de la semaine.
- **« An die Disposition geben »** : une Mitteilung (Glocke) à l'Einsatzleitung, avec l'heure du contrôle, **sans aucun nom**. C'est la seule
  écriture, au geste. Si le résultat change ensuite : « Der abgegebene Stand gilt nicht mehr », et on peut donner le nouvel état.
- **« Als neues Projekt vorbereiten »** : le formulaire « Neues Projekt », ce jour prérempli.
Le même bouton existe sous « Störungen › Krise durchspielen › Variante A und B ».

Fichiers : `host/plan1222/projekt/{auftragNachweis1222.js,AuftragNachweis.jsx}` ; `WennEins1222.jsx` (2 lignes) ; `wennEinsModell1222.js` (la
réserve d'un nouvel Auftrag). Banc : `…/projekt/__tests__/auftrag-nachweis-1222.test.jsx` (valeurs à la main).
Limite : ce qui a été remis est retenu dans l'onglet ouvert seulement ; la Mitteilung, elle, reste chez l'Einsatzleitung.

## Le justificatif horodaté, le même des deux côtés (audit du Chef AU-6.2, AU-6.22, AU-8.3)
« Ganzen Nachweis zeigen » sous le résultat : périmètre, version (heure et empreinte du plan lu), contraintes vérifiées, **non vérifiées**
(« Bitte klären », jamais « nicht nötig »), hypothèses, confirmations attendues, durée, responsable, et chaque ligne du résultat.
- « An die Disposition geben » envoie **l'enregistrement entier** dans la Mitteilung (`ziel.nachweis`) : des ids, aucun nom, aucune Baustelle,
  aucun montant ; le texte ne nomme plus les Baustellen. Chaque lecteur résout les noms et les Baustellen avec ses propres droits.
- **Bâtiment Einsatzleiter** › « Machbarkeit neuer Aufträge » (`host/pied1221/machbarkeit.js`) : les mêmes lignes, par le même affichage.
  « Gilt noch » ou « Der Plan hat sich geändert » ; « Mit dem heutigen Plan prüfen » rejoue la même demande.
- **Convertir en vrai projet est un geste à part** : la demande est rejouée au moment de l'accord ; résultat changé → il est montré et il faut un
  nouvel accord ; puis le formulaire Projekte. **Refuser** demande une raison, la garde (Mitteilung et Verlauf), répond à l'auteur, n'exécute rien.
- Durée : « solange der Plan so bleibt, längstens bis zum Beginn ». Aucune autre durée n'est inventée.
- Limite : si l'Einsatzleitung a déjà confirmé la réception dans la Glocke, le refus n'est plus possible (règle de la Glocke) ; l'écran le dit.
Banc : `…/projekt/__tests__/nachweis-blatt-1222.test.jsx` (deux Aufträge faisables seuls avec les mêmes personnes ou la même voiture : refusés ensemble).
