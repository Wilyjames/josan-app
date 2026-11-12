# DISPOTEAM-ALLE — toute l'équipe Disposition dans « Team & Nachrichten »

Demande du propriétaire (06.11) : « ça ne prend que ceux qui sont online… améliore le concept ».
Branche `coord/dispoteam-alle`, depuis `coord/prod-hotfix-3e23` (c8c924263).

| date | état |
|---|---|
| 06.11.2026 | livré : trois groupes (Gespräche / Online / Team), recherche, en-tête « N online · M im Team », mention hors ligne, état vide à 4 raccourcis. Banc `dispoteam-alle.test.jsx` rouge 10/11 sur c8c924263, vert 11/11 ; 7 mutants tués. Captures dans `dispoteam-alle/`. |
| 06.11.2026 | ajout coord : plus aucun e-mail affiché comme nom (nameAusEmail dans roles.js, 4 lignes remplacées, 1901 constant ; anzeigeName dans dispoteam ; dispoIch du chat). 3 anciens bancs alignés (s61, wortlaut-260, dispoteam-logic vorname). 11 mutants tués au total. |
| 06.11.2026 | partie 2 : six modes (Nachricht, Frage, Aufgabe réservée chefin/teamleiter/master, Empfehlung, Verweis, Erinnerung) + Dringend, push A (titres par type, kritisch), bandeau B (PushEinladung paramétrée, 7 j). Banc dispoteam-arten rouge 16/16 sur c8c924263, vert ; 14 mutants tués. App.jsx:5577 (data) en attente du jeton. |
| 06.11.2026 | partie C : Erinnerung programmée (colonne notifications.sichtbar_ab, migration 20261106140000 à poser par la coordination, staging d'abord ; notification_upsert inchangée, pforte notification_upsert_geplant ; push_faellige_beanspruchen + push_uhr_ticken filtrés ; cloche filtrée côté client ; notify touché). Banc pglite 7/7, 6 mutants tués. |
| 06.11.2026 | corrections relecture partie 1 (B1, M1–M5, m1–m9) au-dessus de c817a8a2d : nameSauber, FUNKTIONS_ADRESSEN, signature « nom tiré de l'e-mail » (le propriétaire 06.11, remplace Wortlaut 260), Ehemalige + dispo_team_konten (migration 20261106140100, à poser), Aufgabe créée à l'envoi, App.jsx 8 lignes remplacées (jeton). Banc p1-korrektur rouge 13/13 sur 66817c1c6, vert ; 9 mutants tués. |
| 06.11.2026 | RECYCLE accepté à 6e4e87ca9 (en relecture adverse). Partie 4 et corrections de relecture → `coord/dispoteam-modern`. Passation ci-dessous. |

## Passation (06.11.2026, tête 6e4e87ca9)

### Décisions prises (à ne pas rouvrir)
- **Jamais une adresse comme nom.** Chaîne : `nameSauber(nom)` → `nameAusEmail(email)` → libellé du rôle → « Kollege ». `nameSauber` vide tout nom contenant « @ ». Signature (`unterzeichnerName`) : nom du profil → nom tiré de l'e-mail → rien (jamais un rôle) — le propriétaire 06.11, remplace le Wortlaut 260 ; le banc phasec wortlaut-260 a été aligné et le dit.
- **Adresses de fonction** (`FUNKTIONS_ADRESSEN` + clés/libellés `DROLE_LABEL`, comparaison translittérée ä→ae, ß→ss, sans diacritiques) : `dispoVorname` et la signature rendent « ».
- **Aufgabe** : donnée seulement par chefin / teamleiter / master (`AUFGABE_GEBER`). Créée À L'ENVOI chez l'émetteur (`besitzerRolle`, `quelle:"zugewiesen"`, `clientRequestId "dm-aufg-"+id` ⇒ idempotente) ; repli à l'ouverture chez le destinataire si `aufgabeGueltig`, sinon `aufgabeAbgelehnt`. `besitzerId` volontairement non posé (sens ambigu).
- **Compatibilité anciens clients** : toute nouvelle sorte garde un `text` lisible ; une sorte inconnue s'affiche en Nachricht.
- **Erinnerung** : `readBy: []` (sinon un rappel à soi-même n'est jamais non lu) ; visible seulement à partir de `sichtbarAb` (`sichtbarFuer`, `faden(…, jetzt)`).
- **Verlauf** : `spur()` n'écrit que l'`art`, jamais le texte.

### Points fragiles
- `state:dispomsgs` ne s'écrit QUE par `dispoNachrichtenRepository.uebernehmen` (diff + `nachrichtenZusammenfuehren`, sous `seriellesRepository`). Tout nouveau champ (coches `zugestellt`, `reaktionen`…) doit passer par là et être fusionnable champ par champ, sinon deux postes s'écrasent.
- `ungelesenJeAbsender` compte aussi les réponses (Frage) pour l'auteur ; la pastille de `DispoTeamKopf` ne compte que les absenders présents dans l'annuaire (m5).
- `quellen` du Verweis : mémoïsées sur les tranches `weeks` / `stammdaten.mitarbeiter` + le cache queryClient. Sans `data` ni cache, le bouton « Verweis » disparaît (banc dédié).
- Lignes d'App.jsx changées sous jeton (1350, 5577, 17783, 17864, 17874, 18180, 18191, 18254) : trois anciens bancs figent leur texte source (q21-zugang-entzug, n471, wortlaut-260). Toucher ces lignes = aligner ces bancs.
- Mutants : sauvegardes à chemin complet (deux `logic.js` se sont écrasés une fois).

### Drapeaux / fichiers d'autres lots touchés (déclarés)
- `src/lib/roles.js` lignes 100-115 remplacées (1901 constant). App.jsx 22520 constant.
- `src/modules/notifications/` (logic `nochGeplant`, repository filtre, notifyForm `sichtbarAb`, `PushEinladung` paramétrée — défauts inchangés), `src/modules/chat/` (`vonNameAnzeige`), `supabase/functions/notify/index.ts`.
- Aucun drapeau de fonctionnalité ajouté ; la partie 4 prévoit le bouton micro derrière un drapeau.

### Les 2 migrations (NON posées, écrites et jouées en pglite seulement)
- **20261106140000_dispoteam_erinnerung_sichtbar_ab** : colonne `notifications.sichtbar_ab` ; trigger `trg_10_sichtbar_ab` la remplit depuis `daten.sichtbarAb` ; `notification_upsert_geplant(…, p_sichtbar_ab)` enveloppe `notification_upsert` (INCHANGÉE — une 10ᵉ param recréait une surcharge et cassait le banc de rejeu O4) et remet les champs push si l'heure change ; `push_faellige_beanspruchen` et `push_uhr_ticken` filtrés par `sichtbar_ab`, fenêtre 6 h comptée depuis `coalesce(sichtbar_ab, created_at)`. Sans elle : la cloche est filtrée côté client (`nochGeplant`), mais le push partirait tout de suite ; `notify` appelle `notification_upsert_geplant` seulement si `sichtbarAb` est posé → poser la migration AVANT de déployer notify.
- **20261106140100_dispoteam_konten_aktiv** : `dispo_team_konten()` → (id, email, drole, aktiv), security definer, lisible seulement par un compte Dispo actif, grant authenticated + service_role. Sans elle : `kontenLeser` rend `{konten:null, grund:"fehler"}` et l'équipe retombe sur l'annuaire (pas de groupe « Ehemalige »), sans casse.
- Ordre : 140000 puis 140100, staging d'abord, par la coordination. Banc : `src/__tests__/dispoteam-erinnerung-sichtbar-ab-pglite.test.js` (8 tests).

### Bancs
`npx vitest run src/modules/dispoteam` (75 tests) + le banc pglite ci-dessus ; portes liens/refus à 0 ; build 0.
