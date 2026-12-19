# `dokumente:blob` — LOT B : le texte de state:dokumente devient un « Nachzug » (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["dokumente:blob"]` = « nachzug ». Valeur de MODE (pas « an ») ; absente = AUS (chaque chemin comme avant, mot pour mot). Serveur : `supabase/migrations/20261103171100_lotb_dokumente_blob_nachzug.sql` (posée allumée par `20261103171300_lotb_dokumente_blob_nachzug_ein.sql`).

**Profil** : Kein Bildschirm: alle, die Dokumente-Fiches schreiben (Büro, Mitarbeiter über dokument_ma_setzen).

**Ce que fait la clé** : « nachzug » : écrire une fiche écrit la fiche (lignes kv_zeilen / ausgangsdokumente), plus les 2,8 Mo du texte de state:dokumente ; le texte est rattrapé ensuite (`dokumente_blob_nachziehen`, pg_cron chaque minute). Mesure prod 03.11 : 2 Mo de WAL par écriture avant.

**État prod (relevé COORD 19.12 05:32Z)** : valeur « nachzug ».

**Rückweg** : `update public.app_config set value = value - 'dokumente:blob' where key = 'read_from';` puis `select public.dokumente_blob_nachziehen();` (le texte = les lignes s'il était en retard). Retour complet des corps : voir l'en-tête de 20261103171100.

**Banc** : `src/__tests__/audit-e4/e4-dokument-setzen-messung-pglite.test.js`, `src/__tests__/audit-e7/e7-dokument-ma-direkt-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
