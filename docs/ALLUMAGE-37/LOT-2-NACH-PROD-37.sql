-- ============================================================
--  LOT 2 — APRÈS LA PROD DU 37 · M1.allumage, 13.11.2026 (ordre M1 12:39Z, « tout allumé »).
--  M1 EXÉCUTE, STAGING D'ABORD. Règle DÉJÀ : une clé déjà à sa valeur à la sonde ① sort de ② ET de ④.
--  Valeurs exactes lues dans le code (josanSchalterAn : === "ein" ; schalterAn : === "an").
--  Croisé avec les lignes INTERDIT de registre/jetons.md : aucune clé du lot.
--
--  (a) CE QUE CHAQUE CLÉ CHANGE — profils — droit retiré ?
--   josan.woher = ein (A) : toute réponse chiffrée de l'Assistent porte « Woher? » (table, date, filtre, lien Herkunft).
--       Tous les profils qui ont l'Assistent. Rien de retiré.
--   josan.zustaendig = ein (A) : quand une question est refusée faute de droit, le relais « Soll ich fragen? » nomme la
--       personne responsable (matrice zustaendigkeit), ou dit « niemand zuständig ». Tous profils. Rien de retiré.
--   josan.handeln = ein (A, avec garde) : un ordre (personne au plan, relance ; Urlaub-Antrag pour le MA) donne un
--       BROUILLON et ses CONTRÔLES (ArbZG…) avant le « Ja » ; rien ne part sans « Ja ». Profils : ceux qui ont déjà le
--       droit de l'action (plan.write, envoi) ; le MA : ouvrir son Antrag. Rien de retiré ; aucun droit ajouté.
--   josan.deutsch_zuerst = ein (A) : la réponse du manuel cite d'abord la section allemande. Logique seule, pas d'élément propre.
--   Bancs : lot2-rendu-browser (m1/rendu-vorwarnung-1113 @7a23c9e4f5), nav37 — VERDICT ATTENDU avant ②.
--
--  HORS LOT (signalés à M1 12:40Z) :
--   josan.arbzg_tor (C) : un compte plan.write sans droit d'exception perd l'écriture d'une Schicht qui viole l'ArbZG.
--       Ne joue qu'avec planung:arbzg_streng = an (migration 432220). E9 le dit allumé à 05:xxZ : sonde ⓪ seulement.
--   315 dokumente:ma_beteiligt_schluessel (code du 37 ; migrations 432390/432400) ; 334 postfach:domaenen (fiche absente) ;
--   C6 (preuve s-lohn04 + wagon É1 : décision).
-- ============================================================

-- ⓪ josan.arbzg_tor et son préalable (lecture seule)
select k, coalesce((select value ->> k from public.app_config where key='read_from'),'∅') as wert
  from unnest(array['josan.arbzg_tor','planung:arbzg_streng']) as k;

-- PROD (sonde M1 12:41Z) : les 4 clés ci-dessous ET josan.arbzg_tor sont DÉJÀ à "ein", planung:arbzg_streng à "an" →
--   en PROD, ② et ④ ne s'exécutent PAS (règle DÉJÀ). Bancs de rendu en PRIORITÉ 1 sur 5e92 (rouge → M1 éteint la clé avec ④).
--   ② / ④ ne servent qu'en STAGING si la sonde ① y donne ∅.
-- ① SONDE AVANT (attendu ∅ ; sinon DÉJÀ)
select k, coalesce((select value ->> k from public.app_config where key='read_from'),'∅') as wert
  from unnest(array['josan.woher','josan.zustaendig','josan.handeln','josan.deutsch_zuerst']) as k;

-- ② ALLUMER (une écriture)
update public.app_config set value = value || jsonb_build_object(
  'josan.woher','ein',
  'josan.zustaendig','ein',
  'josan.handeln','ein',
  'josan.deutsch_zuerst','ein'
) where key='read_from'
returning value->>'josan.woher' as woher, value->>'josan.zustaendig' as zustaendig, value->>'josan.handeln' as handeln, value->>'josan.deutsch_zuerst' as deutsch_zuerst;

-- ③ SONDE APRÈS : relancer ① (attendu : ein ×4) ; err24.mjs staging ≤ 0,3 après 15 min.

-- ④ RETOUR (sans les clés DÉJÀ)
update public.app_config set value = value - array['josan.woher','josan.zustaendig','josan.handeln','josan.deutsch_zuerst']::text[] where key='read_from'
returning coalesce(value->>'josan.woher','∅') as woher, coalesce(value->>'josan.zustaendig','∅') as zustaendig,
          coalesce(value->>'josan.handeln','∅') as handeln, coalesce(value->>'josan.deutsch_zuerst','∅') as deutsch_zuerst;

-- ============================================================
--  ⑤ 315 dokumente:ma_beteiligt_schluessel = ein — LIGNE CONDITIONNELLE, HORS ② (signalée à M1 : condition de pose de M2).
--  (a) Écran : rien. Serveur seul : dokumente_ma_koepfe_lesen juge les têtes par la colonne beteiligt (précalculée) ;
--      réponse « octet pour octet égale à AUS » (fiche docs/schalter/dokumente-ma-beteiligt-schluessel.md). Profil : MA
--      (Heute, Profil > Mes signatures). Aucun droit neuf, aucun retiré : classe B.
--  (b) Banc : dokumente-315-rendu-browser (m1/rendu-37-1113 @a1cea7c478), MA 390 px Heute + Profil, texte EIN = AUS.
--  Conditions, TOUTES avant ⑤b : migrations 432390 (verrou ACCESS EXCLUSIVE : heures creuses) et 432400 posées ;
--  ⑤a = 0 ; et (M2) 30 min après la bascule du filtre 431340, dokumente_ma_koepfe_lesen encore > 150 ms (pg_stat_statements).
-- ============================================================

-- ⑤a SONDES (lecture seule) : clé (attendu ∅), cohérence (attendu 0), mesure
select coalesce((select value ->> 'dokumente:ma_beteiligt_schluessel' from public.app_config where key='read_from'),'∅') as wert;
select count(*) as abweichend from public.dokumente_kopf_zeile
 where beteiligt is distinct from public.dokumente_kopf_beteiligt_schluessel(kopf);
select calls, round(mean_exec_time::numeric,1) as ms from pg_stat_statements where query ilike '%dokumente_ma_koepfe_lesen%' order by calls desc limit 3;

-- ⑤b ALLUMER (une écriture)
update public.app_config set value = value || jsonb_build_object('dokumente:ma_beteiligt_schluessel','ein') where key='read_from'
returning value->>'dokumente:ma_beteiligt_schluessel' as k315;

-- ⑤c RETOUR
update public.app_config set value = value - 'dokumente:ma_beteiligt_schluessel' where key='read_from'
returning coalesce(value->>'dokumente:ma_beteiligt_schluessel','∅') as k315;

-- ⑥ ÉTEINDRE UNE SEULE CLÉ (rouge d'affichage au banc, M1 12:41Z) — une ligne par clé, retour = remettre 'ein'
-- update public.app_config set value = value - 'josan.woher'          where key='read_from' returning coalesce(value->>'josan.woher','∅');
-- update public.app_config set value = value - 'josan.zustaendig'     where key='read_from' returning coalesce(value->>'josan.zustaendig','∅');
-- update public.app_config set value = value - 'josan.handeln'        where key='read_from' returning coalesce(value->>'josan.handeln','∅');
-- update public.app_config set value = value - 'josan.deutsch_zuerst' where key='read_from' returning coalesce(value->>'josan.deutsch_zuerst','∅');
-- update public.app_config set value = value - 'josan.arbzg_tor'      where key='read_from' returning coalesce(value->>'josan.arbzg_tor','∅');

-- ============================================================
--  ⑦ 334 postfach:domaenen = an — APRÈS LA PROD DU 37 (M1 12:52Z), fiche m3/fiche-postfach-domaenen-37-1113 @21fe827a2e.
--  (a) Datencenter : volet repliable « 📥 Postfach », un onglet par domaine que le profil ouvre déjà (Kraftstoff / Material /
--      Lohn). Lecture seule, personne ne perd rien : classe A. Valeur EIN = "an" (schalterAn).
--  (b) Banc postfach-334-rendu-browser (m1/rendu-37-1113 @d3edfd70c5) : 7/7 VERT (nav37 bx13, 13:30Z), chefin, lohn,
--      material, einsatzleiter à 390 px, volet EIN présent / AUS absent, 0 sortie.
-- ============================================================
select coalesce((select value ->> 'postfach:domaenen' from public.app_config where key='read_from'),'∅') as wert;   -- attendu ∅ (sinon DÉJÀ)
update public.app_config set value = value || jsonb_build_object('postfach:domaenen','an') where key='read_from'
returning value->>'postfach:domaenen' as k334;
-- retour : update public.app_config set value = value - 'postfach:domaenen' where key='read_from' returning coalesce(value->>'postfach:domaenen','∅') as k334;

-- ============================================================
--  ⑧ josan.arbzg_tor — ÉTEINT par M4 à 13:50Z (staging + prod, value = "aus", OK du propriétaire ; arbzg_streng reste "an").
--  Cause : banc arbzg-rendu (m1/rendu-vorwarnung-1113 @888cd4e434, nav37 ozo8) : sous EIN, .nwahl-refus (max-width 312 px,
--  posé à 104 px) pousse la ligne « Gemeldet als » à 416 px pour 390 ; sous AUS, 104..369.
--  RALLUMAGE seulement APRÈS la prod du wagon 36 (« Gemeldet als » 390 px, train 38), et quand arbzg-rendu-browser est
--  VERT sur cette tête (AUS et EIN dans 390 px). Sonde avant : attendu 'aus'.
-- select coalesce((select value ->> 'josan.arbzg_tor' from public.app_config where key='read_from'),'∅');
-- update public.app_config set value = value || jsonb_build_object('josan.arbzg_tor','ein') where key='read_from' returning value->>'josan.arbzg_tor';
-- retour : update public.app_config set value = value || jsonb_build_object('josan.arbzg_tor','aus') where key='read_from' returning value->>'josan.arbzg_tor';
