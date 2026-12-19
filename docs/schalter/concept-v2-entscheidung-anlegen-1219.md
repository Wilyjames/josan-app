# concept:v2_entscheidung_anlegen_1219 — V2 · Entscheidung anlegen (plan 1217, correction A2, concept 14.1, 14.2)

**Clé** : `read_from["concept:v2_entscheidung_anlegen_1219"] = "an"` — AUS par défaut (absente), client seulement. Il faut
AUSSI `concept:v2_dossier_1218` (le dossier stocké, R6). **Empfehlung: an** — après R6 et la Vernetzung
(`concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`). Lue par `src/modules/v2/ansicht/entscheidung/schalter.js` (`anlegenAn`).

**Profil** : Profile mit dem Recht „Menü: Entscheidungen“ (`ansicht.entscheidungen` in role_permissions; Standard: Master und
Geschäftsführung) — „Mein Zwilling“, über den „Aufträgen des Zwillings“. Der Server nimmt Dossiers nur vom Büro an
(`zwilling_regler_garde`) ; ein Mitarbeiter-Konto sieht nichts.

**Rückweg** : clé absente ou ≠ "an" (ou `concept:v2_dossier_1218` AUS), ou profil sans `ansicht.entscheidungen` →
`entscheidungDazu()` rend `null` : aucun nœud, aucune lecture, aucun appel ; « Mein Zwilling » identique. L'hôte
`MeinZwillingD1.jsx` (non épinglé) n'a reçu aucune ligne : l'import est ajouté à une ligne d'import existante et l'appel
`{entscheidungDazu()}` est posé sur les deux lignes existantes, avant `<ZwillingAuftraege />`. Aucune migration.
Les dossiers déjà stockés restent ; leur exécution reste lisible dans « Ausführung der Entscheidungen » (Lot E).

## Ce que fait la clé
- Carte « Entscheidung anlegen » (`EntscheidungAnlegen.jsx`) :
  - **Neues Dossier** : l'objet (texte), 1 à 6 options ; chaque option reçoit un geste de la Vernetzung choisi par boutons
    (aucune liste déroulante) ou « Nur lesen » (sans geste). Les gestes de paie ne sont jamais proposés. L'état de départ
    (sources lues, versions) vient de la lecture réelle partagée (`echtLesen(appStand())`, `ausgangAus`). → `dossierSpeichern`.
  - **Offene Dossiers** (phase « gespeichert ») : « Quellen neu prüfen » (`vorpruefen`, seulement si
    `v2audit:g7_vorpruefung_1218` est an) dit « Quellen unverändert. » ou ce qui a changé / n'est pas lu ;
    « Wählen: <Option> » (`entscheiden`) passe par l'exécuteur unique de la Vernetzung (`stufeHandeln`), avec la
    pré-vérification G7 et la réservation à deux onglets (`fix:v2_dossier_zwei_tabs_1218`) quand leurs clés sont an ;
    un ordre refusé ensuite par le serveur est retiré par `neinSagen` (« Inzwischen geändert — bitte neu laden. »).
- Le responsable du mandat est « Büro » (jamais une personne) ; QUI et QUAND sont posés par le serveur.

## Valeurs par défaut posées
- Deux lignes d'option au départ, six au plus ; objet 300 signes, option 120 signes.

## Ce que la clé ne fait PAS
- Aucun ordre n'est exécuté ici : Ja, délai, Rückgängig restent dans « Ausführung der Entscheidungen ».
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom de personne, aucun motif d'absence à l'écran.

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2.test.jsx` : clé AUS (null, rien lu, rien appelé),
  droit role_permissions, hôte sans ligne ajoutée, modèle pur, règles d'UI ; créer → pré-vérifier → décider avec la vraie
  main de la Vernetzung (ordre posé avec la clé `v2dossier:<id>:<option>`), refus G7, deux onglets.
- `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2-chromium.test.js` : Chromium 390 et 1280, réseau
  coupé, 0 erreur, aucun défilement horizontal, créer puis décider.
