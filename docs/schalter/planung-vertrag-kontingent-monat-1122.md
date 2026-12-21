# Interrupteur `planung:vertrag_kontingent_monat_1122` — le contrat au mois se juge au mois (HOTFIX 22.11.2026)

Ordre du propriétaire (22.11) : « À chaque fois il faut "Für diese Woche freigeben". La Freigabe ne doit entrer en compte que quand les heures de la semaine ou du mois sont déjà dépassées. »

Cause : une Vertragsart est un volume PAR MOIS (40, 80, 100, 168 h). La règle du 19.11 le ramène à la semaine (× 12 / 52 : 40 h → 9,2 h) et ne juge que la semaine. Deux Schichten de 8 h la même semaine = +74 % = « über » = Freigabe, alors que le mois est à 32 h sur 40.

- Où : `app_config.read_from["planung:vertrag_kontingent_monat_1122"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS. Ne vaut qu'avec `planung:vertrag_kontingent_1119` allumée.
- Lecture : `kontingentMonatAn()` (`=== true`, try/catch), à chaque jugement.
- Client seul. Aucune migration. Aucun calcul de paie touché : la Vertragsart est LUE (`vertragsWochenstunden(...).monat`), rien n'est écrit.
- Code : `src/lib/planung/vertragsKontingent.js` (fin de fichier : `monatsUrteil`), `kontingentDurchgehend.js` (les semaines chargées sont posées par `kontingentDurchgehendMerken`), `kontingentWoche.js`, `KontingentPanel.jsx` (ligne « Monat »). `App.jsx` n'est pas touché.

## La règle (AN)
- Contrat au MOIS (Vertragsart) : le juge est le MOIS civil. Heures planifiées du mois (semaines chargées par l'app, avec la Schicht qu'on pose) contre les heures du contrat : ≤ contrat = `frei` (rien à faire) · ≤ + tolérance = `toleranz` (information) · au-delà = `ueber` (blocage si la Sperre est allumée, Freigabe de la semaine comme avant).
- Contrat à la SEMAINE (saisie de la Lohnbuchhaltung, Wochenkontingent du plan) : inchangé, la semaine juge.
- Semaine à cheval sur deux mois : chaque mois avec ses jours. Une cellule = le mois du jour posé ; un lot = les mois dont les heures montent.
- Message : « Woche 16,0 h · Monat 11.2026: 32,0 h / 40,0 h Vertrag ».

## Le réglage « Gezählt wird nach » (22.11, 2)
Ordre du propriétaire : « un second réglage : bloquer par rapport au mois ou à la semaine ; un écran ; et s'il faut une Freigabe, dire pourquoi, avec la somme du mois et de la semaine ».
- Où : `app_config.read_from["planung:vertrag_kontingent_basis_1122"]`, écrit par l'écran Stammdaten › Planung nach Vertrag (ligne « Gezählt wird nach », montée seulement sous cette clé AN). Lu seulement sous cette clé AN.
- Valeurs : absent = « Vertrag » (contrat au mois → mois, contrat à la semaine → semaine) · `woche` (tous à la semaine) · `monat` (tous au mois ; un contrat à la semaine vaut h × 52 / 12 par mois) · `beide` (le plus sévère des deux).
- Chaque jugement porte `beides` : la semaine ET le mois, et lequel juge (`grund`).
- Écran du plan : pastille à deux sommes « W 16,0 / 9,2 h | M 32,0 / 40,0 h », une infobulle par somme ; la somme qui juge est en couleur, l'autre en gris. Panneau : deux barres, et s'il faut une Freigabe la phrase « Freigabe nötig: Im Monat 11.2026 sind 48,0 h geplant, erlaubt sind 40,0 h (+20 %, Toleranz 15 %). »
- Style : `.kt2…` dans `src/modules/stammdaten/planungNachVertragStil.js` (styles.js non touché).
- MIGRATION NEUVE, JAMAIS POSÉE : `supabase/migrations/20261122090000_hf_vertrag_kontingent_basis.sql` (numéro provisoire, à confirmer par M6). Greffe de `vertrag_kontingent_regelung_setzen` : accepte la clé `…_basis_1122` seulement sous cette clé AN. Sans elle, l'écran affiche le réglage mais l'enregistrement est refusé (« diese Einstellung gibt es nicht ») ; le défaut « Vertrag » vaut. Banc : `src/__tests__/t42-sql/hf-kontingent-basis-1122-pglite.test.js`.

## Bestätigungen et comptes des Mitarbeiter (22.11, 4)
Ordre du propriétaire : « Planung nach Vertrag créait des problèmes au niveau des Bestätigungen et de l'interaction avec les comptes des travailleurs. »
- Constat : Tag duplizieren, Übertragen et Team vom Vortag écrivent puis préviennent aussitôt chaque personne posée (« bitte bestätigen », cloche dans son compte). Le blocage n'était jugé qu'à l'enregistrement : refusé, rien n'était au serveur, mais le Mitarbeiter avait déjà la demande de confirmer une Schicht qui n'existe pas.
- Sous cette clé AN : ces trois gestes demandent d'abord `kontingentLotSperre` (`kontingentDurchgehend.js`, même motif que la porte d'écriture). Refusé = message à l'écran, rien n'est écrit, personne n'est prévenu. `App.jsx` : trois lignes remplacées (22520 lignes).
- Sous cette clé AN : la porte d'écriture ne s'applique plus dans un compte Mitarbeiter (il ne planifie personne ; une saisie de sa part ne peut plus être refusée pour un dépassement de contrat).
- (5) L'écran ne s'écarte plus du serveur : `updateWeek` (toute écriture de l'écran du plan) et « Woche kopieren » demandent `kontingentWocheSperre` AVANT de changer l'écran. Avant : refusée par la porte, la semaine restait modifiée à l'écran ; chaque geste suivant renvoyait la semaine entière, toujours refusée — plus rien ne s'enregistrait et tout disparaissait au rechargement.
- Zwilling « Übernehmen » et l'assistant en lot posent case par case (`setP`) : jugés case par case, et ne préviennent que ce qui est passé.
- Non couvert ici : une écriture qui ne passe pas par l'écran du plan (import, autre client) reste jugée par la porte d'écriture seule.
- Les comptes d'heures (Stundenkonto : Soll, Gutschrift) ne sont ni lus autrement ni écrits : banc `kontingent-konten-unberuehrt-1122`.
- Bancs : `kontingent-lot-vor-nachricht-1122`, `baukasten-kontingent-1122`.

## Où les défauts (4) et (5) frappent
Seulement quand le BLOCAGE est allumé (`planung:vertrag_kontingent_sperre_1119` = « an », bascule de l'écran Stammdaten › Planung nach Vertrag). Relevé M3 du 22.11 : en prod cette clé est ABSENTE (blocage éteint), seules `…_1119` et `…_durchgehend_1120` sont « an », et 0 suppression de Schicht sur 7 jours. Blocage éteint : la porte ne refuse rien, (4) et (5) ne changent rien (témoins « blocage éteint » dans les bancs). Ils frappent dès que quelqu'un allume le blocage, y compris dans l'onglet qui vient de l'allumer (réglage local, 6 min).

## Le mois est compté en entier (22.11, 8)
Avant : seules les semaines déjà chargées par la page comptaient (premières secondes après l'ouverture, semaine d'archive). Sous cette clé :
- à l'arrivée des semaines de la page (Disposition), les semaines des mois affichés que la page n'a pas sont lues en UNE lecture groupée (`kontingentMonateVorladen`, au plus 60, gardées 2 minutes) ;
- la porte d'écriture relit ce qui manque du mois de la semaine écrite avant de juger (`kontingentMonatSichern`).
Une semaine que la page tient l'emporte toujours. Lecture tombée : on juge avec ce qu'on connaît — jamais un blocage inventé. Compte Mitarbeiter, clé éteinte : aucune lecture. Banc : `kontingent-monat-vollstaendig-1122`.

## AUS (défaut, livré ainsi)
Le jugement d'hier, au caractère près (banc : JSON identique, messages identiques).

## Allumer (staging d'abord)
```sql
update public.app_config set value = value || '{"planung:vertrag_kontingent_monat_1122": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'planung:vertrag_kontingent_monat_1122' where key = 'read_from';
```

Bancs : `src/lib/planung/__tests__/vertrags-kontingent-monat-1122.test.js`, `vertrags-kontingent-basis-1122.test.js`, `src/modules/einsatzsteuerung/__tests__/kontingent-zwei-summen-1122.test.jsx`.
