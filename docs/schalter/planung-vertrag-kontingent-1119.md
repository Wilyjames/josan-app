# Interrupteur `planung:vertrag_kontingent_1119` — Planung nach Vertrag (HOTFIX 19.11.2026)

Ordre du propriétaire : planifier chaque Mitarbeiter selon son CONTRAT. Cette clé allume les messages, l'avertissement et l'alerte « sans contrat » au Wochenplan. Le blocage au-delà de +15 % a SA clé : `planung:vertrag_kontingent_sperre_1119` (fiche voisine).

- Où : `app_config.read_from["planung:vertrag_kontingent_1119"]`. `"an"` = allumé ; absente ou toute autre valeur (« ein », « true ») : AUS.
- Lecture : `schalterAn` de `src/lib/schalterKarte.js` (la carte posée par `backendFlag.js`, relue toutes les 5 min), à chaque appel.
- Client seul. Aucune migration pour cette clé. Aucune écriture de paie.
- Code : `src/lib/planung/vertragsKontingent.js` (règle pure + porte de cellule), `src/modules/einsatzsteuerung/components/KontingentMarke.jsx` (pastille), branchement dans `src/legacy/App.jsx` (`auslChip`, `zellePruefen`, `setP`, juste après la porte ArbZG) et la section « Wochenkontingent ohne Vertrag » de la vue Stammdaten (`src/modules/stammdaten/WochenkontingentListe.jsx`, montée par `App.jsx` à côté de l'écran `Stammdaten`, comme la section ArbZG-Regelung ; la fonction `Stammdaten` n'est pas touchée).

## La règle
- Quota de la semaine (lundi → dimanche), lecture seule, dans cet ordre :
  1. `sd.vertragsWochenstunden[maId]` (saisie de la Lohnbuchhaltung, « gültig ab ») ;
  2. sinon la Vertragsart `ma.vertrag` : heures MENSUELLES × 12 / 52 (Minijob 40 h → 9,2 h ; Minijob SAKRA 36 h → 8,3 h ; Teilzeit / Werkstudent 80 h → 18,5 h ; Teilzeit 100 h → 23,1 h ; Vollzeit 168 h → 38,8 h) — la même fonction que le Stundenkonto (`vertragsWochenstunden`) ;
  3. sinon `ma.planKontingentH` (h/semaine), saisi dans les Stammdaten par qui écrit le plan ;
  4. sinon : `ohne_vertrag`. Le défaut de 40 h du Stundenkonto n'est PAS un contrat.
- Heures de la semaine : `weekAuslastung(week)` (Schichten planifiées), avec la Schicht qu'on pose.
- État : `frei` (≤ quota) · `toleranz` (≤ +15 %, pile 15 % compris) · `ueber` (> +15 %) · `ohne_vertrag`.
- Messages (exemples) :
  - « 11,0 h / 10,0 h Vertrag (+10 %), im Toleranzbereich 15 % »
  - « 12,0 h / 10,0 h Vertrag (+20 %) — über dem Toleranzbereich 15 % »
  - « Kein Vertrag hinterlegt — Wochenkontingent in den Stammdaten festlegen »

## AUS (défaut, livré ainsi)
`kontingentZelle` rend `FREI` sans rien lire (banc : Stammdaten piégées), `kontingentFuerName` rend `null` : aucune pastille neuve, aucun toast, `auslChip` rend la même pastille « Σ h/W » qu'hier, la section « Wochenkontingent ohne Vertrag » n'est pas montée, le droit de déblocage n'est ni au catalogue du code ni à l'écran de réglage. L'écran (Stammdaten octet pour octet : t36/e1, t36/e2) et l'écriture sont ceux de la prod.

## AN
- Pastille à côté de « Σ h/W » : forme courte dans la liste des noms, message entier dans la cellule « abgerechnet als ».
- Après une affectation : toast du message (tolérance : info ; au-delà, sans contrat : avertissement).
- Stammdaten : section « Wochenkontingent ohne Vertrag » au-dessus de l'écran (liste des Mitarbeiter actifs SANS contrat, champ h/semaine), éditable par qui a l'écriture des fiches ET du plan ; trace au Verlauf (`mitarbeiter_geaendert`, feld `planKontingentH`). Le champ `ma.planKontingentH` voyage dans la colonne `weitere` de la fiche : il n'entre dans aucun calcul de paie (AZK, Nachweis, Stundenkonto, DATEV).
- Droits : `sonder.vertrag_kontingent_freigabe` n'entre au catalogue du code (et à l'écran de réglage) que sous cette clé AN (`SONDERRECHTE_HINTER_SCHALTER`, `rechteKatalog.js`).

## Allumer (staging d'abord)
```sql
select value -> 'planung:vertrag_kontingent_1119' from public.app_config where key = 'read_from';   -- attendu : null
update public.app_config set value = value || '{"planung:vertrag_kontingent_1119": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'planung:vertrag_kontingent_1119' where key = 'read_from';
```

## Ce que la clé ne touche pas
Les clés ArbZG (`planung:arbzg_streng`, `planung:arbzg_nacht`, `josan.arbzg_tor`) : ni lues, ni réutilisées. Aucun montant ni aucune donnée de paie.

## Bancs
- Règle pure : `src/lib/planung/__tests__/vertrags-kontingent-1119.test.js`
- Porte de cellule, pastille, AUS = hier : `src/lib/planung/__tests__/vertrags-kontingent-zelle-1119.test.jsx`
