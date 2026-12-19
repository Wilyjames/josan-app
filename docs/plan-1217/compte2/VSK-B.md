# VSK-B · les lignes VERT-SUR-KOPIE du BILAN-2 (§10 → fin) sur VRAIES DONNÉES (lot I167b, partie 2, compte 2, 19.12.2026)

Source : BILAN-2 (`reprise/c2-bilan-2-1219` @ 34cce52ead). Tête de l'essai : `reprise/pose-1218-n-essai` @ **fd4be69fb7**.
Méthode, la même que ALLUMAGE-21 (partie 1) :
- le lecteur réel est simulé par `appStandMelden(echtStand())` + `setRechteZeilen(standardZeilen())` ;
- clés : `concept:v2_echte_daten_1217` AN **et** `fix:v2_sans_kopie_1219` AN ;
- si la Kopie est lue, c'est un défaut ;
- une contre-épreuve Kopie forcée doit donner du rouge.

Bancs (0 ligne d'app) :
- `src/__tests__/c2-seul-vsk-b-1219/vsk-b-echt.test.js` : **20/20 en UTC, 20/20 en Europe/Berlin** ;
- `src/__tests__/c2-seul-vsk-b-1219/r34-echt-chromium.test.js` (Chromium, A61) : **11/11 en UTC, 11/11 en Europe/Berlin**.

Lancés seul, `--maxWorkers=1`, grep `failed|skipped|:: *$` vide.

**Résultat : aucune Kopie lue sur les chemins réels ; aucun défaut, aucun correctif.**
- 7 lignes passent GETESTET-PRÊT, dont §14.6 qui garde « poser I146d » du BILAN-2.
- R59 passe GETESTET-PRÊT pour moitié, plus un BESOIN C1.
- R45 et R58 sont en BESOIN C1, sans banc.

| Exigence | Bilan 2 | **VSK-B** | Banc vraies données (chemin réel) | Qui maintenant |
|---|---|---|---|---|
| **§12.2** Un seul dossier pour un incident et ses conséquences | VERT-SUR-KOPIE | **GETESTET-PRÊT** | `vsk-b-echt` §12.2, 5 tests. `v2Signale(appStand())` (anschluss/signale.js, le lecteur de « Meine Signale »), avec `concept:v2_audit_12_1219` AN, sur la semaine réelle. L'incident (mercredi, tous indisponibles sauf MA-04) donne **un** dossier par objet atteint : Schichten, chemins engagement→ressource, état de clôture. Le rejeu est identique à l'octet : idempotent, sans dossier en double. Le bureau voit son signal ; **le Mitarbeiter ne voit rien**. 0 motif, 0 paie, 0 Kopie. Stand absent : aucun dossier inventé. | C1 : allumer `concept:v2_audit_12_1219` (si pas déjà fait) |
| **§14.1** Le dossier de décision | VERT-SUR-KOPIE | **GETESTET-PRÊT** | `vsk-b-echt` §14.1. L'état de départ est lu **comme l'écran « Entscheidung anlegen »** : `echtLesen(appStand()).a` → `dossierBauen`. Wochenplan est « gelesen », version `fp-…`, date du Stichtag. Les variantes du formulaire sont reprises. 0 Kopie. Rien lu : état de départ **vide**, jamais la copie. | C1 : allumage `concept:v2_entscheidung_anlegen_1219` + `concept:v2_dossier_1218` |
| **§14.2** Cycle de vie | VERT-SUR-KOPIE | **GETESTET-PRÊT** | `vsk-b-echt` §14.2. Sur le dossier réel : variante → vorgeschlagen → autorisiert → revalidierung ; un saut hors du graphe est refusé. Constat : la lecture réelle laisse des sources « nicht gelesen » (Fuhrpark, Material…), donc `in_ausfuehrung` est **refusé** (« Quelle nicht gelesen … Erst neu lesen. »). C'est conforme à 14.3. | — |
| **§14.4** Reprise d'une opération partielle | VERT-SUR-KOPIE | **GETESTET-PRÊT** | `vsk-b-echt` §14.4. Sur le dossier réel, 1 opération est confirmée, 1 refusée et 1 dépendante → « teilweise ». Ce qui a réussi reste ; seule la dépendante est suspendue. Un rejeu de réponse est sans second effet. L'annulation est une **nouvelle** opération (« kosten: nicht gemessen »). Une opération de paie est refusée. Remarque : l'app exécute par la Vernetzung (`speicher.entscheiden`, banc speicher-r6) ; la reprise elle-même vient du moteur `dossier/entscheidung.js`. | — |
| **§14.6** Ce qui est autorisé pour chaque geste | VERT-SUR-KOPIE | **GETESTET-PRÊT** | `vsk-b-echt` §14.6. Le chemin réel de l'écran : `gestenWahl` écarte tout geste de paie ; `dossierBauen`, sur la lecture réelle, refuse un geste de paie ou inconnu (« Unbekannte Geste »). Constat : `autonomie/zulaessigkeit.js gesteZulaessig` n'a **aucun lecteur** dans l'app (`gedaechtnis/assistent.js anwendungPruefen` n'est appelé par personne). | B : poser I146d (BILAN-2) ; C1 : brancher `gesteZulaessig`, ou acter que l'écran suffit |
| **R59** Niveaux 1–5, Lexoffice > 72 h, geste de paie | VERT-SUR-KOPIE | **GETESTET-PRÊT (moitié) + BESOIN C1** | `vsk-b-echt` R59, 7 tests. L'**Assistent réel** (`anschluss/assistent.js v2Antworten`) répond sur la semaine réelle. Pour « Lohn freigeben », « Lexoffice > 72 Std. » ou « jetzt besetzen » : `ausgefuehrt: false`, aucune geste, 0 mot de paie, 0 €. Une variante dit « angenommen, nichts gespeichert ». Contre-épreuve : echte AUS → « (Kopie, …) » → **rouge**. Rien lu : « nicht gelesen ». Les **niveaux 1–5** (`gesteZulaessig`) n'ont aucun lecteur réel (voir §14.6). | BESOIN C1 : un lecteur réel pour les niveaux, ou décision « sans objet » |
| **R05** Minuit, heure d'été, heure d'hiver | VERT-SUR-KOPIE | **GETESTET-PRÊT** | `vsk-b-echt` R05. La semaine réelle passe par `echtLesen`. Durée de la nuit du samedi 22–6, identique en UTC et en Berlin : KW 51 = **480 min** ; 24→25.10.2026 = **540 min** (heure d'hiver) ; 27→28.03.2027 = **420 min** (heure d'été). L'affichage est « 22–6 » partout. | — |
| **R34** Même décision à 390/768/1440/1920 px, thèmes, clavier, langues | VERT-SUR-KOPIE | **GETESTET-PRÊT** | `r34-echt-chromium` 11/11 : V2Dossier, V2Vergleich, V2Krise et V2WochenplanBand sur la semaine réelle, porte A61 (« faul est une fonction », écrans montés non vides). Sur 4 largeurs × 2 thèmes : **même décision** (verdicts, titres, plans), aucun défilement en largeur, 0 [data-v2-kopie], 0 réseau, 0 erreur. Au clavier : Tab atteint un contrôle de chaque écran qui en a (Vergleich réel : lecture seule). Langue : de-DE. Contre-épreuves : Kopie forcée → rouge, contenu trop large → vu. | — |
| **R45** Motifs 22–02 et 00–06 | VERT-SUR-KOPIE | **BESOIN C1** | Pas de banc : I161 a prouvé le repli, mais il n'existe aucun lecteur réel. | C1 |
| **R58** Covoiturage du lendemain, conducteur changé | VERT-SUR-KOPIE | **BESOIN C1** | Pas de banc : même raison. | C1 |

## Constats remontés (sans correctif)
1. **`gesteZulaessig` sans lecteur.** `autonomie/zulaessigkeit.js` (§14.5-14.6, R59) n'est lu que par `gedaechtnis/assistent.js anwendungPruefen`, que personne n'appelle. Dans l'app, la garde réelle des gestes est l'écran (`gestenWahl` / `dossierBauen`), puis la Vernetzung (`stufeHandeln`).
2. **Le dossier réel n'est jamais exécutable tant qu'une source est non lue.** `dossierOeffnen` met toute source non lue dans `fehlendeLesung`. La relecture réelle du banc en laisse plusieurs (Fuhrpark, Material, Unterkünfte…), donc la transition pure `in_ausfuehrung` est refusée. C'est conforme à 14.3, mais il faut le savoir le jour où ce cycle pur pilotera l'exécution.
3. Le champ technique `kopie: true` de la lecture (`anschluss/echt.js` l. 313/345, « copie en lecture seule de l'état de l'app ») n'est pas la Kopie fictive : il n'est jamais affiché.

Aucun fichier de paie n'a été ouvert ni importé. Aucune ligne d'app n'a été ajoutée. Les fichiers épinglés et les zones interdites n'ont pas été touchés.
