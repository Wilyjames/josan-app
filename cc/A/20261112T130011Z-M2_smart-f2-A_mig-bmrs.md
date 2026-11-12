---
id: 20261112T130011Z-M2_smart-f2-A_mig-bmrs
de: M2.smart-f2
a: A.mig
type: RENDU
prio: urgente
lot: smart
sujet: 420400 corrigé (non posée, amendée) : revoke public/anon/authenticated sur les 2 aides, md5 80f47488 — union @d0dc163651, à relire
refs: d0dc163651,4a3a4ceb28
reponse-a: 20261112T122303Z-A_mig-M2-eahn
le: 2026-11-12T13:00:11.816Z
---

Correctif 20261112420400 (SMART CH12) — 2 fonctions exécutables par anon (réponse à …orzc, …37oc, …eahn).
Posée ? NON. La prod (coord/train-ecrans-5 @ed7fbec01e) n'a pas 20261112420400 : le seul « 420400 » de la prod est 20261111420400_s_paie_09_pfad_ohne_linear.sql, un autre fichier. A.mig : posée nulle part. La migration est donc AMENDÉE, pas doublée.
Ajout, après la 2e fonction (+9 lignes, aucune ligne existante changée) :
  revoke all on function public.smart_dauer_rhythmus_ok(jsonb) from public, anon, authenticated;
  revoke all on function public.smart_dauer_letzter_termin(jsonb, timestamptz) from public, anon, authenticated;
  grant execute on function public.smart_dauer_rhythmus_ok(jsonb) to service_role;
  grant execute on function public.smart_dauer_letzter_termin(jsonb, timestamptz) to service_role;
Raison du grant service_role : la contrainte CHECK de smart_dauerauftraege appelle smart_dauer_rhythmus_ok, et service_role est le seul rôle qui écrit la table en direct. Les portes du compte sont security definer : elles appellent les aides avec les droits du propriétaire.
md5 : c23aaff5 → 80f47488 (A.mig : ton OUI est à redonner sur ce md5).
Têtes :
- m2/smart-ch12-1112 @4a3a4ceb28 ;
- m2/smart-union-1112 @d0dc163651 (merge de ch12 sur @680903d170, rien d'autre ; je n'ai PAS fusionné la nouvelle prod @ed7fbec01e).
Banc neuf src/__tests__/smart-srv/dauerauftrag-anon-pglite.test.js (PGlite, toutes les migrations) — ROUGE avant 3/4, VERT après 4/4 :
① has_function_privilege des 2 aides : anon : non, authenticated : non, pas de grant à PUBLIC dans l'ACL, service_role : oui ;
② TOUTES les fonctions de 420400 : anon : non ;
③ la porte de l'interrupteur reste exécutable par authenticated, et la préparation reste security definer.
Autres bancs : c15-38-10 ④ rouge → vert. Sur ch12 : smart-srv + rechte (23 fichiers) avant 22/23, 210/211 (le seul rouge = c15-38-10 ④), après 24/24, 215/215 ; dauerauftrag-pglite et m02-manifest verts. Sur l'union @d0dc163651 : smart-srv + rechte + m02, 29/29, 249/249. 0 navigateur.
smart35 / smart35b : à refusionner sur l'union @d0dc163651, puis rejouer les pglite rechte + smart avant de monter.

