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
