# v2audit:k1_zweiter_1218 — V2 · Zweite verantwortliche Person eines Entscheidungsdossiers (AUDIT §17 K1, concept 17.1 L6, 11.3)

**Clé** : `read_from["v2audit:k1_zweiter_1218"] = "an"` — AUS par défaut (absente), AVEC `concept:v2_dossier_1218`. **Empfehlung: an**
avec le dossier stocké (R6). Lue au serveur par `public.v2_dossier_zweiter_an()` (migration
`supabase/migrations/20261218550000_v2_dossier_zweiter.sql`) et au client par `src/modules/v2/dossier/zweiter.js` (`zweiterAn`).

**Profil** : Büro mit Zwilling-Regler. Nommer : la personne qui a stocké ou décidé le dossier, ou la Leitung (Geschäftsführung,
Administrator). Être nommé : un compte du Büro, autre que le premier responsable. Un Mitarbeiter-Konto ne voit et n'écrit rien (42501).

**Rückweg** : clé absente ou ≠ "an" → RPC 55000 avant toute lecture ; le client n'appelle rien (`{ lief: false, grund: "aus" }`) ;
seul l'écran « Zweite Verantwortung » (A32, `src/modules/v2/ansicht/zweiter/`) importe `zweiter.js`, et l'hôte `ausfuehrungDazu` (V2Ausfuehrung.jsx) ne le rend que si `zweiterSichtbar` (clé + dossier + droit) est vrai — sinon l'élément d'hier, à l'identique (bancs `k1-zweiter`, `a32-zweiter-1219` ①) : app identique à l'octet. Les fonctions de R6 ne sont pas redéfinies : `zwilling_entscheidungen_lesen`
rend exactement ses champs d'hier. Inverse : `supabase/rollback/20261218550000_v2_dossier_zweiter_inverse.sql` (fonctions retirées,
la table reste : nie löschen).

## Ce que fait la clé
- Table `zwilling_entscheidung_zweite` (classe betrieb) : un second responsable par dossier ; qui l'a nommé (auth.uid) et quand (now)
  posés par le serveur ; chaque changement **ajouté** au `verlauf` (vorher, nachher, wer, zeit), jamais réécrit.
- `zwilling_entscheidung_zweiter_setzen(p_id, p_zweiter)` ; dossier « verworfen » refusé ; même second → `neu: false`.
- `zwilling_entscheidungen_meine()` : les dossiers dont je suis le premier ou le second responsable, avec `rolle` — **le second
  responsable retrouve le dossier** (concept l. 1307). `zwilling_entscheidung_zweite_lesen(p_ids)` : le second de ces dossiers.

## Valeurs par défaut posées
Aucune valeur à régler : 200 dossiers au plus par lecture.

## Ce que la clé ne fait PAS
- Écran (A32, 19.12) : carte « Zweite Verantwortung » sous « Ausführung der Entscheidungen » (Mein Zwilling) — mes dossiers (erste / zweite Verantwortung), « Zweite Person benennen » par boutons radio parmi les comptes du Büro (zwilling_buero_offen_lesen ; illisible → « nicht gelesen », aucun bouton). Droit de l'écran : role_permissions `ansicht.entscheidungen` (hatRecht). Aucune notification ; aucun droit nouveau :
  la lecture des dossiers reste celle du Büro (R6). Aucune paie, aucun nom stocké (un uuid de compte seulement).

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/dossier/__tests__/k1-zweiter-pglite.test.js` (4) : 55000, qui nomme / qui est nommé, verworfen, verlauf ajouté,
  « meine » du second, droits (MA, anon, table), classe, R6 intacte, inverse.
- `src/modules/v2/dossier/__tests__/k1-zweiter.test.js` (5) : clé AUS (rien appelé), validations, appels RPC, texte, aucun importeur.
