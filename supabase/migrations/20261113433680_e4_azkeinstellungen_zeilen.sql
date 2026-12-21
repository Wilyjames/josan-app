-- =============================================================================
-- 20261113433680 · E4 (A.mig, 14.11.2026, train 42) — state:azkeinstellungen EN LIGNES : inscription KERN
-- (kv_zeilen_domaenen, los ZEILE-A). Dernier bloc de la partie ② de 20261101570200_zeile_d_freigabe_azk
-- (feat/r3638-zeile-d @ae0d95d5e5), que P26 = 20261113433305 (miroir seul) a laissé de côté.
-- Décision transmise par CTRL (12:37Z) : inscrire ; spec du client SOCLE, mot pour mot.
-- =============================================================================
-- CONSTAT : 20261031520000_umzug_d7 laissait azkeinstellungen NON inscrit au KERN, exprès (E7-verdicts.md l.34).
--   SOCLE code le client (src/lib/umzug/zeileA.js : domaine azkeinstellungen, clé state:azkeinstellungen,
--   table lohn_kv_eintraege, spec [{"teil":"","pfad":[],"form":"liste"}], gardien « ma » par ziel/maId/name comme
--   azkkorrektur, groupe w4). Côté serveur il faut trois inscriptions : kv_spiegel_quellen et kv_lese_quellen
--   (déjà posées par 433305), kv_zeilen_domaenen (ici).
-- CE QUE CE FICHIER POSE (rejouable ; aucune fonction ; aucun droit ; aucun DELETE) :
--   insert into kv_zeilen_domaenen ('azkeinstellungen', '^state:azkeinstellungen$',
--     [{"teil": "", "pfad": [], "form": "liste"}], 'ZEILE-A') on conflict (domaene) do nothing ;
--   vérifie kv_spiegel_quellen et kv_lese_quellen pour azkeinstellungen (absentes → NOTICE, rien d'autre).
-- POURQUOI C'EST INERTE SOUS AUS : l'inscription rend kv_zeilen_domaene('state:azkeinstellungen') non nulle,
--   mais chaque usage est fermé par un interrupteur absent aujourd'hui :
--   · kv_zeilen_setzen (porte) → {ok:false, grund:'aus'} tant que read_from["schreib_zeile.azkeinstellungen"] ≠ "ein" ;
--   · kv_zeilen_lesen → grund 'aus' tant que lies_zeile.azkeinstellungen ≠ "ein" ;
--   · trg_96 kv_zeilen_form_trg → rien tant que lies_zeile est AUS ; trg_97 kv_zeilen_blob_nachziehen → rien
--     tant qu'aucune clé schreib_zeile.* n'est « ein » ;
--   · Blob aus (433660) : aucune marque.
-- INTERRUPTEURS : read_from["schreib_zeile.azkeinstellungen"], read_from["lies_zeile.azkeinstellungen"] (existants,
--   Standard AUS) ; read_from["kvs:azkeinstellungen"] pour le miroir (433305).
-- ALLUMAGE (A seul, staging d'abord, après le client SOCLE) : schreib_zeile.azkeinstellungen = "ein", puis
--   lies_zeile.azkeinstellungen = "ein".
-- ROLLBACK : delete from public.kv_zeilen_domaenen where domaene = 'azkeinstellungen' ;   (geste de A, à la main)
-- BANC : src/__tests__/t42-sql/e3-blob-aus-pglite.test.js ④ ; src/__tests__/umzug/zeile-a-pglite.test.js
--   (liste serveur = liste client, lit le client).
-- =============================================================================
do $do$
begin
  -- 433680 E4
  if not exists (select 1 from public.kv_spiegel_quellen where domaene = 'azkeinstellungen') then
    raise notice '433680 E4 : kv_spiegel_quellen sans azkeinstellungen (433305 P26 non posée ?)';
  end if;
  if not exists (select 1 from public.kv_lese_quellen where domaene = 'azkeinstellungen') then
    raise notice '433680 E4 : kv_lese_quellen sans azkeinstellungen (433305 P26 non posée ?)';
  end if;
end
$do$;

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('azkeinstellungen', '^state:azkeinstellungen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A')
on conflict (domaene) do nothing;
