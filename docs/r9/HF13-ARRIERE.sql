-- ============================================================================
--  HF13 · L'ARRIÉRÉ DES VERSIONS DÉPASSÉES DE state:dokumente — MODE D'EMPLOI
--  17.11.2026. Geste de déploiement (M6 seul, service_role), STAGING D'ABORD.
--
--  Constat en prod (lecture seule, 17.11 ~11:00Z) : state:dokumente = 7 600 015 octets,
--  846 fiches, version 7435. Rejoué avec la règle du client (auslagerPlan) : 529 versions
--  dépassées archivables (~4,6 Mo). LE NOMBRE QUI FAIT FOI EST CELUI DE LA VORSCHAU (étape 1) :
--  le rôle de lecture seule ne peut pas l'exécuter, et la règle serveur rejuge.
--
--  CE QUE FAIT LE PASSAGE (migration 20261031124000, fonction dokumente_vorversionen_auslagern,
--  déjà jouée en prod le 31.10 sous le nom « prod-4s-1 », 869 fiches) :
--    ① il range D'ABORD le texte entier de la clé dans dokumente_auslagerung_laeufe.vorher_text ;
--    ② il copie le TEXTE de chaque version qui part dans dokumente_versionen (octet pour octet) ;
--    ③ il réécrit state:dokumente SANS ces fiches (CAS sur la version lue, version + 1).
--  IL RETIRE DONC DES FICHES DE LA CLÉ state:dokumente. Elles ne sont pas détruites, elles sont gardées
--  à TROIS endroits : dokumente_versionen (une ligne par fiche, lauf = le nom du passage),
--  dokumente_auslagerung_laeufe.vorher_text (la clé entière d'avant), et le Papierkorb
--  (trg_93_dokumente_papierkorb les y dépose, avec le motif « DOK-SCHLANK … NICHT geloescht (Lauf …) »).
--  « Versionen anzeigen » les relit par dokumente_versionen_lesen. Le passage lui-même ne fait AUCUN
--  DELETE sur une table de données (seulement sur sa table temporaire _dok_plan).
--
--  LE RETOUR (dokumente_vorversionen_rueckweg) réécrit vorher_text dans la clé, PUIS FAIT UN DELETE des
--  lignes de CE passage dans dokumente_versionen (elles sont revenues dans la clé : rien n'est perdu).
--  Il REFUSE (« kollision ») dès que la clé a été écrite après le passage : il ne vaut que tout de suite.
--
--  ⚠ LE PASSAGE DATE D'AVANT LE CHEMIN PAR LIGNES (LOT B, 03.11 : dokumente_kopf_zeile, kv_zeilen,
--  dokumente_blob_stand). Il lit le TEXTE de la clé. Si le texte est « veraltet » (les lignes ont de
--  l'avance), il réécrirait à partir d'un texte en retard, et trg_99_dokumente_blob_nachzug peut refuser
--  (PT409) ou comparer fiche par fiche. D'où l'étape 0 : ne jamais lancer le passage tant que
--  dokumente_blob_stand.veraltet est vrai, et le vérifier DANS la transaction du passage.
--  Ce point est À PROUVER AU STAGING avant la prod (étapes 2 et 3 complètes, puis 4 à blanc).
--  Heure conseillée : hors des heures de bureau (dernière écriture de prod observée : 01:23Z).
-- ============================================================================

-- ---------------------------------------------------------------------------
--  0. ÉTAT AVANT (lecture seule) — à garder pour comparer
-- ---------------------------------------------------------------------------
select a.version, a.updated_at, octet_length(a.value) as octets
  from public.app_state a where a.key = 'state:dokumente';
select * from public.dokumente_blob_stand  where key = 'state:dokumente';   -- veraltet DOIT être false
select * from public.dokumente_zeilen_stand where key = 'state:dokumente';  -- version = celle de app_state
select count(*) as kopf_zeilen from public.dokumente_kopf_zeile where key = 'state:dokumente';
select count(*) filter (where daten is not null) as zeilen_mit_daten, count(*) as zeilen
  from public.kv_zeilen where schluessel = 'state:dokumente' and teil = '';
select count(*) as schon_archiviert from public.dokumente_versionen where key = 'state:dokumente';
select lauf, gefahren_am, anzahl_vorher, anzahl_ausgelagert, bytes_vorher, bytes_nachher, zurueckgenommen_am
  from public.dokumente_auslagerung_laeufe order by gefahren_am desc limit 5;

-- ---------------------------------------------------------------------------
--  1. LA VORSCHAU (lecture seule, service_role) — donne les deux paramètres du passage
--     · version      → :VERSION   (la version lue ; le passage refuse « kollision » si elle a bougé)
--     · auslagerbar  → :ERWARTET  (le nombre de fiches qui partent ; le passage refuse « abweichung » s'il diffère)
--     À lire aussi : haltegruende (ce qui reste et pourquoi), bytes_vorher, bytes_nachher.
--     Si la vorschau rend un haltegrund « unlesbar » : NE PAS LANCER (le passage refuserait « unlesbare_fiche »).
-- ---------------------------------------------------------------------------
select public.dokumente_vorversionen_vorschau('state:dokumente');

-- ---------------------------------------------------------------------------
--  2. LE PASSAGE — UNE transaction ; remplacer :VERSION, :ERWARTET et le nom du passage (unique, jamais réutilisé)
-- ---------------------------------------------------------------------------
begin;
  set local statement_timeout = '120s';
  -- la ligne est tenue : aucune écriture ne passe entre le contrôle et le passage
  select a.version from public.app_state a where a.key = 'state:dokumente' for update;
  -- garde du chemin par lignes : si cette requête rend une ligne, ROLLBACK et attendre le cron de la minute
  select 'VERALTET — ROLLBACK' as stop from public.dokumente_blob_stand s
   where s.key = 'state:dokumente' and s.veraltet;
  select public.dokumente_vorversionen_auslagern('state:dokumente', :VERSION, :ERWARTET, 'prod-hf13-1');
  -- attendu : {"ok": true, "lauf": "prod-hf13-1", "version": :VERSION + 1, "gesamt": …, "ausgelagert": :ERWARTET,
  --            "geblieben": …, "bytes_vorher": …, "bytes_nachher": …}
  -- {"ok": false, "grund": "kollision" | "abweichung" | "unlesbare_fiche"} : rien n'a changé → ROLLBACK, reprendre à 1.
commit;   -- seulement si ok = true ; sinon : rollback;

-- ---------------------------------------------------------------------------
--  3. LE CONTRÔLE (lecture seule) — tout de suite après
-- ---------------------------------------------------------------------------
select a.version, octet_length(a.value) as octets,
       json_array_length(a.value::json) as fiches
  from public.app_state a where a.key = 'state:dokumente';               -- octets = bytes_nachher ; fiches = geblieben
select lauf, kv_version_vorher, kv_version_nachher, anzahl_vorher, anzahl_ausgelagert, bytes_vorher, bytes_nachher,
       octet_length(vorher_text) = bytes_vorher as sicherung_ganz
  from public.dokumente_auslagerung_laeufe where lauf = 'prod-hf13-1';   -- sicherung_ganz = true
select count(*) as archiviert_in_diesem_lauf from public.dokumente_versionen
 where key = 'state:dokumente' and lauf = 'prod-hf13-1';                 -- = :ERWARTET
-- le chemin par lignes a suivi (À CONSTATER AU STAGING : ces trois lectures doivent concorder avec la clé)
select * from public.dokumente_blob_stand   where key = 'state:dokumente';   -- veraltet = false
select * from public.dokumente_zeilen_stand where key = 'state:dokumente';   -- version, am, laenge = ceux de app_state
select count(*) as kopf_zeilen from public.dokumente_kopf_zeile where key = 'state:dokumente';   -- = fiches
select count(*) filter (where daten is not null) as zeilen_mit_daten
  from public.kv_zeilen where schluessel = 'state:dokumente' and teil = '';  -- = fiches
-- aucune fiche partie n'est une version en vigueur : pour chaque racine, la tête est restée dans la clé
select count(*) as wurzeln_ohne_kopf from (
  select v.wurzel from public.dokumente_versionen v
   where v.key = 'state:dokumente' and v.lauf = 'prod-hf13-1'
   group by v.wurzel
  having not exists (select 1 from public.dokumente_kopf_zeile k
                      where k.key = 'state:dokumente' and k.wurzel = v.wurzel)) x;   -- = 0
-- puis au navigateur : ouvrir UN document dont une version est partie → « Versionen anzeigen » montre la chaîne entière.

-- ---------------------------------------------------------------------------
--  4. LE RETOUR — seulement tout de suite (il refuse « kollision » dès qu'une écriture a suivi le passage)
--     Il réécrit la sauvegarde dans la clé et SUPPRIME (DELETE) les lignes de CE passage dans dokumente_versionen.
-- ---------------------------------------------------------------------------
-- select public.dokumente_vorversionen_rueckweg('state:dokumente', 'prod-hf13-1');
-- attendu : {"ok": true, "lauf": "prod-hf13-1", "version": …, "zurueck": :ERWARTET, "anzahl": …, "byte_gleich": true}
-- puis rejouer l'étape 0 : octets, fiches et lignes sont ceux d'avant.

-- ---------------------------------------------------------------------------
--  5. ENSUITE — pour que l'arriéré ne se reforme pas
--     Allumer dokumente:archiv_nachholen = "an" (HF13, docs/schalter/dokumente-archiv-nachholen.md) après R9,
--     et relire chaque semaine :
-- ---------------------------------------------------------------------------
select lauf, count(*) as n, max(ausgelagert_am) as letzter from public.dokumente_versionen
 where key = 'state:dokumente' group by 1 order by 3 desc limit 3;      -- « automatisch » doit avancer de nouveau
