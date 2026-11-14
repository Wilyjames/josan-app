# Quatre yeux · 20261113432590_m1_unterkunft_probleme_fall.sql (m4/t40-sql-v2-1114 @38e8cb5c0d) + ligne client UK-01 — M2.a2-droits, 14.11
## Verdict : ACCEPTÉ
- md5 7834f9f3, identique à la source 5beb0fe3f2. DELETE seulement dans le commentaire ROLLBACK.
- **Droits sur state:unterkunft_probleme :**
  - lecture complète : app_state_lesematrix → permission schreiben.unterkunft (scharf) ;
  - écriture complète : app_state_schreibmatrix → domaine « unterkunft » (prendre, clore, répondre) ;
  - **Mitarbeiter** : leseliste « teil » + projecteur uk_probleme (app_state_ma_uk_probleme_sicht, fail-closed sur forme inattendue) → SES signalements seulement (maId ; repli par le nom `von` seulement sans maId, comme 20261108100000) ; schreibregel nur_neu + kein_weg + eigen id:maId + neu statut=offen → il AJOUTE le sien, ne change ni ne retire rien ; ni les autres profils sans schreiben.unterkunft, ni anon ;
  - fonction neuve fermée (revoke public/anon/authenticated).
- Greffes (projektion, verborgen) : ancre unique, sinon P0001 ; marque de rejeu présente.
- Remarque, sans blocage : une entrée posée par la Dispo SANS maId tombe au repli par nom → un homonyme pourrait la voir. Les entrées du MA portent toujours leur maId (règle « neu »). Même règle que l'Unterkunft d'origine.
## Ligne client UK-01 · m4/t40-ld-P04-1114 @d830b3ea85
- kvEigen.js l.38 : + "state:unterkunft_probleme" (EIGEN_SCHLUESSEL, miroir de eigen_spec).
- w4-kv-eigen-adapter l.227/229 : 432590 ajoutée à la liste des semeurs. ⚠ A.mig a posé la même ligne sur t40-sql (avec 432590 seule) et P04 avec 433000 : à l'assemblage, CONFLIT d'une ligne ; la résolution est l'UNION (« 20261113433000 », « 20261113432590 ») = la ligne de P04 @d830b3ea85.
- Commande : t40-sql @38e8cb5c0d + P04 @d830b3ea85 fusionnés, adapter = union, `PIEGE_LOG=… lanceur-sur.sh node vitest run` sur 41 fichiers (kv-eigen, EIGEN_SCHLUESSEL, unterkunft_probleme, uk-droits-16, eigen_spec, w4-kv-eigen-adapter) → **40/41 fichiers, 426/427**, tentatives sortantes : 0.
- Le seul rouge, rechte/zurueck-auf-27-10-entscheide ③, ne vient PAS de 432590 : il reçoit « state:lohnfreigabe » (433000, serveur de P04) dans la spec « ma ». Rouge aussi sur t40-sql seule, vert sur e0744362ca. Sa liste attendue doit apprendre 433000 : à décider (épingle → OUI écrit).
