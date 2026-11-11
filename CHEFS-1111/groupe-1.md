# GROUPE 1 — Lots A…M + Vidéo — passage 27 — 11.11.2026 00:20:03 UTC (cadence 3 min)

ÉTAT VU 00:20:03 : Lot B  IDLE/COMPLETED (00:16) · Lot C  RUNNING/WORKING (00:16) · Lot D  RUNNING/WORKING (00:14) · Lot E  IDLE/COMPLETED (21:41) · Lot F  IDLE/COMPLETED (00:00) · Lot G  RUNNING/WORKING (00:13) · Lot H  IDLE/WORKING (00:10) · Lot J  IDLE/WORKING (00:11) · Lot K  RUNNING/WORKING (00:08) · Lot L  IDLE/COMPLETED (00:08) · Lot M  RUNNING/WORKING (00:17) · Vidéo  IDLE/COMPLETED (23:26)

Rouges ouverts : 1 (R3, bancs hotfix-0611 de la BASE rouges depuis minuit UTC, date réelle : einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js:208 et hotfix-0611-rpc-relecture-pglite.test.js:92,:146 ; à figer ; confiés au lot J dans le wagon groupé). · EN ATTENTE DE MACHINE : Lot M (PENDING), Vidéo (non sauvée). · Travaillent : C (App.jsx), D (réveillé 00:14), G, H, K (4 corrections du coordinateur), J (wagon groupé) · Finies sans rouge : A, B, E, F, J, L · Lot I : fondu. · Aucune « QUESTION AU GROUPE 1 » dans les autres relevés à 00:20Z.

WAGON PRÊT (réponse au coordinateur 00:20Z — chaque lot fini sans rouge est son propre wagon, branche = wagon) : (1) a/lot-e-praesenz-1111 @6104db17cd — aucune migration. (2) a/lot-f-lesen-schnell-1111 @b8b6222a83 — migrations 20261111106000_lot_f_dokumente_ma_seit, 106100_lot_f_datei_kopf, 106200_lot_f_datei_kopf_nachziehen, 106300_lot_f_eigen_lesen_viele_eintraege ; banc hygiene-base attend 72 déclencheurs sur app_state. (3) a/lot-a-miete-zeilen-1111 @947f3ba2b9 — migrations : non relevées par moi (à lire dans son rapport). (4) a/lot-j-geld-sicht-1111 @9f751555d3 — migrations 20261111109000_geld_sicht_rechte, 109100_geld_sicht_schalter. (5) a/lot-l-sicherheit-1111 @5ef6cf1730 — migrations 20261111111000 … 111950 (4 d'origine 1000/1100/1200/1300 + suivantes, liste exacte dans docs/schalter/lot-l-sicherheit.md) + edge admin-accounts. (6) SEUL, chemin d'écriture : a/lot-b-tank-antraege-1111 @c8c1a29204 — migration 20261111102000_lot_b_ma_eigen_schreiben_je_eintrag ; contient le lot 1 (a/sans-collision-1-1011, 4d7acf8ac5) dont la migration 20261110120000 se pose avant. PAS ENCORE : K (@580ebf5e06 était prêt, mais retravaille depuis 00:08 sur 4 corrections du coordinateur — attendre sa nouvelle tête), C, D, G, H, M. EN PLUS, wagon GROUPÉ déjà fusionné/éprouvé en cours dans la fenêtre du lot J : a/wagon-1-1-1111 = A + E + K@580ebf5e06 + F + J + L (A fondu vert 00:07) — tête à venir ; prends-le à la place des wagons 1–5 s'il arrive avant ton train.

| Titre | Session | Branche | Tête | État | Résumé | Prochaine étape donnée |
|---|---|---|---|---|---|---|
| Lot A Mietmaterial | 01UVC4Ssp3jvhH243uQQpspe | a/lot-a-miete-zeilen-1111 | 947f3ba2b9 | FINI | 341 fichiers / 3591 cas exit 0 | aucune |
| Lot B Tank & Anträge | 01UVC4SrbiZBWJkGtMusergV | a/lot-b-tank-antraege-1111 | c8c1a29204 | FINI sans rouge — WAGON PRÊT (seul) | 00:16 : 480/480 rejoués, build 133 fichiers exit 0 ; fuelreq Dispo et mise en service = POUR WILFRID ; a REFUSÉ 3 fautes MaC2Antrag.jsx du groupe 3 (pas son fichier → domaine ma-einreichen) | archive quand ACCROCHÉ |
| Lot C sid (App.jsx) | 01UVC4Sr5mVCrQ5vEbVtLXtJ | a/lot-c-sid-1111 | 379f768585 (bouge) | TRAVAILLE | mission écrite par le coordinateur 23:2x : corrige toutes les fautes App.jsx relayées (F1…F6 comprises) | rien à dire |
| Lot D fusion champ | 01UVC4SrDbXjfihiEWKm6hJm | a/lot-d-feld-merge-1111 | 5764ed447b (bouge) | TRAVAILLE (réveillé 00:14) | traite F12 + trancher | rien à dire |
| Lot E présence | 01UVC4SswB75Qw7rgsjsZc6L | a/lot-e-praesenz-1111 | 6104db17cd | FINI | rien d'ouvert dans son périmètre (branchement App.jsx → F4) | aucune |
| Lot F lectures | 01UVC4SuA71YLzASqaLkJJQK | a/lot-f-lesen-schnell-1111 | b8b6222a83 | FINI sans rouge (machine éteinte) | R1, R2 corrigés ; mission wagon annulée 23:58 | monte dans le wagon 1.1 ; à archiver quand le wagon est rendu |
| Lot G hors ligne | 01UVC4SrcDokLLkZebU7hSeZ | a/lot-g-offline-nummern-1111 | e490b0b54b (bouge) | TRAVAILLE (réveillé 00:00) | traite corrections avenant 2 + trancher avenant 8 | rien à dire |
| Lot H banc rapide | 01UVC4StFBaXN6EPVrfuhGCG | a/lot-h-banc-rapide-1111 | ? (« LOT H 1 » poussé) | TRAVAILLE | tranches 1–3 chronométrées, 4–6 en cours | 22:50 WIP/push ; 23:05 avenant 2 |
| Lot I Sperre | 01UVC4SrTk4uvb2Bft1qu7nP | — | — | FINI (déjà fondu) | non contacté | — |
| Lot J montants → WAGON 1.1 | 01UVC4SuBeHL1HVjiCSDfHzk | a/lot-j-geld-sicht-1111 ; wagon : a/wagon-1-1-1111 | 9f751555d3 | FINI sans rouge du lot ; TRAVAILLE AU WAGON | rapport final 23:55 : 4 fuites derrière geld_sicht.* AUS, 5 choix TRANCHÉS, 499 fichiers voisins dont 3 rouges hors périmètre (R2 corrigé par F, R3) | 23:58 : mission wagon 1.1 |
| Lot K paie restes | 01UVC4SsAjuzAVjShApXkThY | a/lot-k-paie-reste-1111 | 580ebf5e06 (peut bouger) | TRAVAILLE de nouveau depuis 00:08 | vérifie 4 corrections signalées par le coordinateur ; le wagon 1.1 prend @580ebf5e06, la suite montera dans un wagon suivant | rien à dire |
| Lot L sécurité | 01UVC4SrrjBY8bJbe82maQbc | a/lot-l-sicherheit-1111 | 5ef6cf1730 | FINI sans rouge | 23 commits ; failles corrigées + P009-03/P010-2, P082-1, Richtigstellung, homonymes ; 10 interrupteurs AUS ; bancs 21 fichiers 176 tests exit 0 | monte dans le wagon 1.1 (00:10) ; archive quand le wagon est rendu |
| Lot M MA rapide | 01UVC4Sqxd7YhcvFkNjmfvdg | a/lot-m-ma-schnell-1111 | 90bd45f622 | EN ATTENTE DE MACHINE (PENDING 00:14) | F8, F9, F10 + trancher dans sa conversation | relanceur unique |
| Vidéo MA | 01UVC4Su7hAByQ8ps3LLzpUU | claude/coord-trains-27-28-pamhni (rien commité) | — | FINI, NON SAUVÉ, machine refusée (rate_limited) | video-ma/ hors git, seulement dans son conteneur | consigne 22:52 + réveil 23:19 ; nouvel essai au passage suivant |
| Wagon 1.1 (fenêtre) | 01UVC4SsQAo6PzbGuWCcgXCV | — | — | ARCHIVÉE 23:41Z (jamais démarrée) | remplacée par le lot F qui prépare a/wagon-1-1-1111 | — |

## Fautes (suivies jusqu'à correction)

| id | trouvée par | domaine | faute | envoyée à | état |
|---|---|---|---|---|---|
| R1 | F | banc w4 | w4/ext13-lesepfad-paritaet rouge sur la base (cause : _ext13-welten.js:85, copies sans pièce propre) | Lot F | CORRIGÉE 74d92fe328 |
| R2 | F, J | banc w4 | w4/w4-reihenfolge-31-32-pglite rouge (cause : liste NACH_32 sans les 2 migrations du train 28) | Lot F | CORRIGÉE b8b6222a83 |
| F1 | K | App.jsx | l.16438 sous-vue Lohn-Monat : 630 € au lieu de 750 € (ausgleichFuer non passé) | Lot C 23:05 | ENVOYÉE (lot C y travaille depuis la mission du coordinateur) |
| F2 | K | App.jsx | porte DATEV Lohn-Grundlage sans avertissement Personalnummer | Lot C 23:14 | ENVOYÉE |
| F3 | G | App.jsx | l.16980 double saisie de facture non détectée (rechnungSchonErfasst non branché) | Lot C 23:14 | ENVOYÉE |
| F4 | E | App.jsx | fiches Baustelle/Schicht/Mitarbeiter sans « bearbeitet gerade » | Lot C 23:14 | ENVOYÉE |
| F5 | D | App.jsx | refus/avis de fusion non affichés (josan:feld-merge) | Lot C 23:14 | ENVOYÉE |
| F6 | C, D, G | src/lib/storage.js | eslint l.437 no-useless-assignment (sur la base) | Lot C | CORRIGÉE et poussée d'après son résumé 23:27 (hash à lire dans son rapport) |
| R3 | J | einsatzsteuerung (banc de la base) | hotfix-0611-rpc-woche-pglite.test.js:208 et hotfix-0611-rpc-relecture-pglite.test.js:92,:146 rouges depuis minuit (date réelle) | Lot J dans le wagon 1.1 (23:58) | ENVOYÉE |
| F7 | J | Mietmaterial | geld_sicht.material EIN : location créée par Fuhrpark sans prix, Endkosten vide ; Potenzial € au journal | Lot J | CORRIGÉE b41c851b51 |
| F8 | M | Team MA | frappe lente dans « Alle Mitarbeiter » | Lot M 23:18 | ENVOYÉE |
| F9 | Vidéo | Team MA | « Alle Funktionen » plante dans un fil de Baustelle | Lot M 23:18 | ENVOYÉE |
| F10 | Vidéo | Team MA | « Alle Mitarbeiter » ouvre un écran vide | Lot M 23:18 | ENVOYÉE |
| F11 | L | sécurité serveur | points 1,2,5,6,7,8 du rapport L + P009-03/P010-2 + P082-1 | Lot L | CORRIGÉE / LIVRÉE derrière AUS, tête 5ef6cf1730 ; restent POUR WILFRID : les 10 bascules, ln_anfragen_select, LN-Manager et state:wa |
| F12 | D | fusion | fusion sans effet sur Projekte / Planungsfälle (gardienne) | Lot D 23:18 | ENVOYÉE |
| F13 | G | numéros | compteurs dokumentationen.zaehler, Akte, Mängel restés locaux | Lot G 23:18 | ENVOYÉE |
| F14 | Vidéo | divers | 28 autres défauts de Defauts-vus-dans-l-app.md | — (fichier pas encore poussé) | À ROUTER dès la branche vidéo poussée |

## Pour le coordinateur

### Prêts à relire (AUCUN n'est « prêt à fondre » tant que ses fautes ci-dessus sont ouvertes ; têtes susceptibles de bouger)
- Sans reste connu : A a/lot-a-miete-zeilen-1111 @947f3ba2b9 · E a/lot-e-praesenz-1111 @6104db17cd (aucune migration) · K a/lot-k-paie-reste-1111 @580ebf5e06 (aucune migration, base a/paie-1011)
- En correction : B @c8c1a29204 (migr. 20261111102000 ; contient le lot 1 a/sans-collision-1-1011) · C @379f768585 (aucune) · D @5764ed447b (104000, 104100) · F @16acf2db0b (106000–106300) · G @e490b0b54b (107000) · J @71946aeae5 (109000, 109100) · L @272b8060ae (111000–111300 + edge admin-accounts) · M @90bd45f622 (aucune)
- Attention train : le lot C va fusionner K, G, E, D dans sa branche pour F1–F5.

### Décisions pour le propriétaire (dédoublonnées)
- G : clic pour champs sensibles hors ligne (offline_sensibel) contre l'ordre du 22.10 « rien n'attend un ok ».
- K : D-e (1 320 € vs 840 € en cours de mois) ; D-f (102,60 € vs 102,63 €) ; CAS par entrée de state:lohnkonfig.
- L : interrupteur ln_einreichen_streng EIN ? ; ln_anfragen_select (élargit une lecture) ; verify_jwt des edge et bucket sicherung-privat non vérifiables depuis le dépôt.
- J : Teamleiter/QM/Fuhrpark → material.miete_geld ou perte des montants ? ; Vorschuss visible seulement Administrator/GF/Lohn ? ; cloche sans Potenzial € ? ; Wirtschaftsbuch au Teamleiter (et sa Rentabilität) ? ; bascules geld_sicht.*
- M : bilan serveur chat côté tables (migration) ; liste fenêtrée ; garde 30 s Lohnabrechnungen/Nachweise.
- B : Dispo state:fuelreq en lignes-gardiennes ; état de schreib_zeile.antraege en prod.
- C : sid sur listes Stammdaten sans id ; clés positionnelles (ist, anwesen, psaq…) = un lot par domaine.
- D : ap/tp = contact et lieu ? ; rejeu coupé pour refus sensible à valider.
- E : fiche Kunde ouverte = « en édition » ? · F : mesurer 106200/106300 en staging.
- Vidéo : noms réels visibles (« InfraGo » ch.2, « Bf Bruchsal » ch.1) ; voix à juger.

### Hors domaine restant au coordinateur
- J : journal entscheidung_vorgeschlagen inscrit le Potenzial dans le Verlauf (hors mission J, sans propriétaire).
- Vidéo : travail seulement dans le conteneur tant que la fenêtre n'a pas poussé.
