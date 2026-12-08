# zwilling:ma_erweitert_1208 — jumeau numérique étendu des Mitarbeiter (M3, 08.12)

Clé client seule (`read_from`), livrée **AN** (règle du 08.12 : rien n'est livré éteint ; la clé reste le bouton de retour).
Seul `"an"` allume ; absente, `"aus"`, autre valeur, carte illisible = AUS.
Lue par `src/modules/zwillingMa/schalter.js` (`maErweitertAn()`). Ordre de la propriétaire : « crée un jumeau numérique
étendu pour les mitarbeiter » ; « la chaîne (module → mitarbeiter) doit être corrigée » ; « chaque profil reçoit tout ce
qu'il doit recevoir ».

## Ce que la clé allume

| Porte | Sous la clé (`"an"`) | AUS |
|---|---|---|
| App MA, menu de l'avatar (`ma-design/MaKopfTor.jsx`) | ligne « Mein Stand » → feuille « Mein Stand » (lecture seule) | rien |
| Vue empruntée (viewAs, `nurLesen`) | rien (les lectures seraient celles du compte qui regarde) | rien |
| Bureau, Stammdaten › Mitarbeiter, tiroir 🔗 (`stammdaten/VerbundenTiroir.jsx`) | bouton « Zwilling öffnen » → fiche « Zwilling · ‹Name› » | rien |

La vue (`zwillingMa/ZwillingMaAnsicht.jsx`) est importée **statiquement** par `Einstieg.jsx` : elle part dans le bundle de
démarrage (**+14 Ko gzip**), car un chunk de plus dépasserait la borne `MAX_ASSETS` 140 du service worker. AUS, rien n'est
monté ni lu. Les `import()` de `quellen.js` (ablaufRepository, sakra-mappe, tagesbericht/repository, abschluss) et celui de
`ZwillingMaAnsicht.jsx` (supabase) visent des **chunks existants** : aucun chunk neuf (build : 140 assets).

## Fils (pour UN Mitarbeiter) — `zwillingMa/kette.js`, pur
Schichten (à confirmer, modifiées, refusées, confirmées, Tausch, Ersatz) · Zeiten (Ist manquante 14 j, Nachmeldung,
Reklamation) · LN (à déposer, déposé, accepté, refusé, réclamé) · Anträge (Urlaub, Krank/AU, Sonstige, Gespräch, Vorschuss)
· Kraftstoff (Anfrage, Tankbeleg, Rückzahlung, Lohnabzug) · Fuhrpark (véhicule, Panne/Schaden, Fahrzeug-Anfrage, Bußgeld et
retenue — bureau) · Material (Übergabe à accepter, matériel chez lui, Verlust/Schaden) · Unterkunft (Belegung du jour,
Kaution — bureau) · Abläufe (ses étapes) · cloches non lues · documents à signer et en attente.
Chaque fil : état, qui est dran (« Du » ou un profil nommé), depuis quand, blocage et raison, geste suivant = un LIEN
(`/ma/<onglet>` ou `/<vue>` ; la coque juge le droit). Une lecture manquée = « nicht lesbar », jamais « rien ».

## Ruptures de chaîne (bureau seulement)
Rouge : cloches `ma:<id>` sans compte relié ; compte Mitarbeiter sans `mitarbeiter_id` (même e-mail) ; étape d'Ablauf ouverte
sans destinataire (ni profil, ni partie, ni fonction, ni `besitzerId`/`besitzerRolle` sur la tâche) ; demande ouverte dans un mois clos ; LN « geprüft » sans document. Orange : fiche sans compte (sans cloche
en attente) ; deux comptes sur une fiche ; homonyme ; étape de modèle sans profil NI fonction ; étape adressée à une fonction (`funktion_id`) que personne ne porte de la semaine
(Vertretungsplan lu ; illisible = aucune rupture) ; Ablauf absent pour un fil ouvert ; LN
« vorhanden » par le seul Haken du plan ; Lohnabzug ou Antrag > 14 jours sans décision ; cloche non adressée à l'id.

## Lectures — aucune neuve, aucune écriture, aucune paie
Mêmes repositories et mêmes clés TanStack que les écrans existants (`useBestaetigung`, `["ln","state"]`,
`["kraftstoff","uebersicht",maId]`, `["fuhrpark","uebersicht"]`, `["material","inventar"]`, `["sonstige_antraege",…]`,
`["notifications", notifKey]`, `ablaufGesten.meine`, `vertretungRepository.planLesen` (bureau, 7 jours), `abschlussRepository.istGeschlossen`, `admin-accounts list` via le cache
des Stammdaten). Rien de `lohn/`, ni Abrechnung, ni Zeitbefund.

**Droits de lecture manquants** (affichés « nicht lesbar ») : Abläufe pour un compte MA (le serveur rend `null` pour `state:koordination` / `state:ketten`, pas 42501 — vérifié en
staging ; `netzLesen` le dit « nicht lesbar », jamais « Nichts offen ») ; Bußgeld/retenue Fuhrpark
dans la part MA de `state:fuhrpark` ; Kaution (contrat `state:unterkunft_vertraege`) pour un MA ; cloches d'un AUTRE compte
pour le bureau ; Kontenliste hors Administrator/Zugangs-Leser ; Ablauf-Vorlagen hors Leitung ; documents d'un MA côté bureau.

**Allumer** : `update public.app_config set value = value || '{"zwilling:ma_erweitert_1208":"an"}'::jsonb where key = 'read_from';`
**Zurück** : `update public.app_config set value = value - 'zwilling:ma_erweitert_1208' where key = 'read_from';`

**Bancs** : `src/modules/zwillingMa/__tests__/kette-1208.test.js`, `…/ansicht-1208.test.jsx`, `…/ablaeufe-nicht-lesbar-1208.test.jsx`
(sans bouchon de `quellen.js`).
