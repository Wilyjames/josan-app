-- ============================================================
--  CINQ TABLES AVAIENT LA SÉCURITÉ SANS AUCUNE POLITIQUE, ET TOUS LES DROITS.
--  Wortlaut n°215 (12.09.2026).
--
--  CE QUI A ÉTÉ MESURÉ, sur la base de test, après les douze migrations du
--  jour. Les deux cent vingt-cinq tables ont toutes la sécurité au niveau des
--  lignes : c'est bien. Mais cinq d'entre elles n'ont AUCUNE politique, et
--  pendant ce temps le rôle `authenticated` y détient tout :
--      DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE
--  sur agg_kosten_baustelle, agg_kraftstoff, agg_ma_stunden, event_idempotenz
--  et geo_cache.
--
--  POURQUOI CE N'EST PAS OUVERT AUJOURD'HUI, ET POURQUOI IL FAUT QUAND MÊME
--  FERMER. Une table dont la sécurité est active et qui n'a aucune politique
--  refuse tout : les droits ci-dessus sont donc inertes, et rien ne fuit à
--  l'instant où ces lignes s'écrivent. Mais ils restent POSÉS. Le jour où
--  quelqu'un ajoute une politique de lecture pour un écran — le geste le plus
--  naturel du monde — il ouvre du même coup l'écriture, la suppression et le
--  vidage complet, sans l'avoir voulu ni remarqué. La sécurité aura l'air
--  d'avoir été « ajoutée », alors qu'elle vient d'être retirée.
--  C'est la même forme de défaut que le n°214 : ce qui garde la donnée ne
--  regarde pas au bon endroit, et le garde-fou rassure au lieu de protéger.
--
--  CE QUE CES CINQ TABLES SONT. Trois agrégats (coûts par chantier, carburant,
--  heures des salariés) que des fonctions de la maison remplissent ; le
--  registre d'idempotence du journal d'événements ; et le cache géographique.
--  Aucune n'est lue ni écrite par un seul fichier de `src/` : vérifié fichier
--  par fichier avant d'écrire cette migration. Fermer ne casse donc rien
--  aujourd'hui.
--
--  CE QUE CETTE MIGRATION LAISSE OUVERT, VOLONTAIREMENT. Le chemin pour plus
--  tard : quand un écran aura besoin de lire un de ces agrégats, il faudra
--  DEUX gestes explicites — une politique de lecture ET un `grant select`. Deux
--  gestes qu'on ne fait pas par distraction, et dont chacun se relit.
--  Les fonctions de la maison qui alimentent ces tables ne perdent rien :
--  elles s'exécutent en `security definer`, donc sous le propriétaire, que la
--  sécurité au niveau des lignes ne concerne pas.
-- ============================================================

do $$
declare t text;
begin
  foreach t in array array[
    'agg_kosten_baustelle', 'agg_kraftstoff', 'agg_ma_stunden',
    'event_idempotenz', 'geo_cache', 'dokumentation_nummernkreise'
  ] loop
    if exists (select 1 from pg_tables where schemaname = 'public' and tablename = t) then
      execute format('alter table public.%I enable row level security', t);
      execute format('revoke all on public.%I from anon, authenticated', t);
    end if;
  end loop;
end $$;

comment on table public.geo_cache is
  'Cache des calculs geographiques : une ligne = UN calcul evite. art = geo (une adresse vers ses coordonnees) ou route (deux points vers un kilometrage). La clef est une EMPREINTE depuis le n°443 : elle ne porte plus l''adresse, qui se lisait auparavant en clair dans le nom de la ligne. DROITS (12.09.2026) : ferme a anon et authenticated. Le jour ou un ecran la lira, il faudra une politique ET un grant select — deux gestes explicites, jamais un seul.';
