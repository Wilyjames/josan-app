# zwilling:loest_alles_1224 — le Zwilling règle chaque problème d'un bouton (JUMEAU-1, 24.12.2026 ; ordre du Chef de 23:08)

**Clé** : `read_from["zwilling:loest_alles_1224"] = "an"`. Lue par le client : `src/modules/planspiel1215/host/plan1222/hand/fenster.js` (l'oreille de la ville),
`src/modules/planspielFassung/direkt/bauer/loesen.js` (les identifiants que la ville reçoit).

**AUS** : l'app n'écoute aucun message de solution, la ville ne reçoit pas les identifiants et ne montre aucun bouton de plus.

**Migration** : `20261224016000_zwilling_erinnern_1224` (Z1) : le rappel groupé, « wer und wann » pour tout le bureau, le retour. Sans elle, le même rappel part par
la porte de toujours, une cloche par personne ; seul « wer und wann » manque.

**Droits** : aucun nouveau. Le droit d'écriture du domaine est relu à l'appui ; qui ne l'a pas donne la tâche au service qui peut.

## Ce que fait la clé AN

1. Sous « Dran: … », un bouton plein dit tout son effet (« 6 Personen jetzt erinnern »), à côté les autres chemins ; chaque ligne a son petit bouton.
2. Un appui suffit. L'app agit sur exactement les lignes montrées, par les portes des écrans. Une personne reçoit une seule cloche, qui nomme toutes ses choses.
3. Au même endroit : ce qui est fait, les noms, « Rückgängig ». Ce qui n'est pas parti dit pourquoi.
4. Le rappel d'un Tankbeleg d'ici ne monte pas la Mahnstufe (elle mène à la retenue sur salaire) ; l'écran Kraftstoff la monte toujours, un par un.

5. Avant un geste (Urlaub, Krankmeldung, refus, Tausch, personne sur deux Baustellen, jour copié, Fuhrpark, Kasten, Präsenz) : « Übernehmen » n'ouvre plus la feuille, l'appui inscrit la solution ; la réponse et « Rückgängig » restent à l'écran. Qui l'app ne sait pas placer est nommé avant l'appui. Une semaine pas chargée : la feuille, comme sans la clé.

6. Un « Ja » pour toute la chaîne, un seul « Rückgängig » (25.12., sonde `scripts/planspiel-direkt-1223/kette-ja-1225.mjs`, base relue avant, après, et après le retour) :
   - une voiture ne doit pas rouler et quelqu'un l'a : le premier bouton est « Freies Fahrzeug als Ersatz geben ». La personne reçoit la voiture libre qui convient, ses trajets inscrits partent avec, le message à l'équipage nomme la nouvelle voiture. Le retour rend la nouvelle voiture libre ; la voiture bloquée ne revient jamais à la personne, l'écran le dit.
   - une personne change de maison : lit neuf, départ de l'ancienne maison, message ; si le départ est refusé, le lit neuf est rendu et l'écran le dit. Le retour remet les deux. Ses trajets sont nommés, avec le bouton pour vérifier le lieu de départ.
   - un trajet qui ne peut pas suivre est nommé avec son motif, et le bouton ouvre la Fahrgemeinschaft.

Contrat pour ajouter une solution : l'entête de `src/lib/zwilling/loesen/vertrag.js`.

## Empfehlung

**Empfehlung: an** — l'ordre du Chef ; elle s'allume à la pose.

## Material bereitstellen (A4, 25.12.2026)

Quand quelqu'un enregistre un Sicherungsplan, la Materialwirtschaft reçoit une tâche « Material bereitstellen » : quoi, combien, quel jour, quel lieu (`src/modules/projektierung/materialAufgabe1225.js`). Aucun droit ne change : Material ne lit toujours pas la liste des plans.

- Une seule tâche ouverte par numéro de Sicherungsplan. Les quantités ou les jours changent : la même tâche change. Elle est faite et rien n'est nouveau : pas de deuxième. Le plan est supprimé : elle est stornée.
- Échéance : la veille du premier jour. Aucun jour dans le Wochenplan : dans une semaine, et la tâche le dit.
- Les jours suivent le Wochenplan à chaque enregistrement du plan, et tant que le plan est ouvert à l'écran.
- Les plans déjà enregistrés avant ce lot ont leur tâche au prochain enregistrement.
- Clé éteinte : rien n'est créé.

**Nachweis gilt nicht (25.12.2026, décision de COORD)** : quand une personne prévue n'a plus de Nachweis valable pour cette Schicht, la nouvelle personne prend SA place. Le bouton le dit avant l'appui : « … ist dort nicht mehr eingeteilt: Nachweis gilt nicht ». Un seul « Rückgängig » remet les deux. Essai : `src/modules/zwillingFolgen/__tests__/nachweis-platz-1225.test.js`.
