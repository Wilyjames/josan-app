-- =============================================================================
-- 20261223462000 · ZWILLING (Z1, compte 4, 23.12.2026) — UN ORDRE DIT QUI A DIT JA.
-- Un ordre peut être fini par un autre poste (appareil arrêté, Bereich redémarré après un Stopp) : la trace métier doit nommer la personne du Ja, et une
-- validation à quatre yeux ne compte que dans SA session. `vernetzung_auftrag_zeile` rend donc, pour un ordre de niveau 3 seulement (un Ja) :
--   · entschieden_name : le nom affiché du compte (team_anzeige_name : un compte du bureau sans nom le tire de son adresse, comme l'app ; jamais l'adresse), null si le compte n'existe plus ; · entschieden_ich : ce compte est celui qui demande.
-- Niveau 4 (délai passé) : null et false, personne n'a rien dit. Aucun identifiant de compte ne sort. Mêmes droits ; aucune table, aucune clé.
-- Inverse : supabase/rollback/20261223462000_vernetzung_wer_hat_ja_gesagt_inverse.sql
-- =============================================================================
create or replace function public.vernetzung_auftrag_zeile(a public.zwilling_auftraege)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'geste', a.geste, 'ablauf', a.ablauf, 'schritt', a.schritt, 'entwurf', a.entwurf,
    'stufe', a.stufe, 'status', a.status, 'einspruch_bis', a.einspruch_bis, 'erstellt_am', a.erstellt_am, 'entschieden_am', a.entschieden_am,
    'ausgefuehrt_am', a.ausgefuehrt_am, 'rueckgaengig_am', a.rueckgaengig_am, 'ergebnis', a.ergebnis, 'grund', a.grund,
    'entschieden_name', case when a.stufe = 3 then (select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = a.entschieden_von) end,
    'entschieden_ich', a.stufe = 3 and a.entschieden_von is not null and a.entschieden_von = (select auth.uid()));
$$;
revoke all on function public.vernetzung_auftrag_zeile(public.zwilling_auftraege) from public, anon, authenticated;
