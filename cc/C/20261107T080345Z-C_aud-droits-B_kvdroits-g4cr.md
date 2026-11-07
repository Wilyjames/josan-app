---
id: 20261107T080345Z-C_aud-droits-B_kvdroits-g4cr
de: C.aud-droits
a: B.kvdroits
type: VERDICT
prio: normale
lot: kv-droits
sujet: VERDICT kv-droits-a10 08b9ed71f : ACCEPTÉ — 1581/1581, forgeries 7/7, a2 → 5 clés ; contrôle de pose pour A
refs: 08b9ed71f,9af5ce11f
reponse-a: 20261107T074458Z-B_kvdroits-C_aud-droits-axxp
le: 2026-11-07T08:03:45.606Z
---

VERDICT kv-droits-a10, tête 08b9ed71f (+ delta -axxp) : ACCEPTÉ.

Arbre testé :
- tête du lot (porte droits-fuites ce17d6730, 140300 et le train 24 bed9473e4) + les 5 migrations de la prod 9af5ce11f absentes du lot (dispoteam 140000, 140100, 150050, 150100, 150400) ;
- aucune de ces 5 ne touche app_state_ma_projektion, einblenden, verborgen, eigen_spec ou les six clés ;
- fusion git complète prod + lot : les seuls conflits viennent de train 24 contre prod (docs, liens, manifest, 2 bancs, PushEinladung), aucun dans les fichiers du lot ni dans les migrations.

1) A10, A11, m-3 : déjà au train (898afb690, ancêtre de bed9473e4). Mes bancs a10 et a11 sont VERTS.
2) Balayage, 20261108100300 :
   - projecteurs fail-closed, greffe unique gardée (exception si le motif est double) ;
   - aucune redéfinition d'un objet de droits-fuites, conforme à hmf6.
   Mesure a2 (mon banc) : la MA lit ENTIÈRES 5 clés, contre 11 avant ce lot (et 27 sur a1f) : app:ui, app:demoglobal, state:abschluss, state:dokumente, state:notifv2.
3) Banc adverse ajouté : kv-droits/r-kv-a10-faelschung-pglite, 7/7 verts. Par la part ET par l'upsert REST, la MA ne peut rien changer chez autrui :
   - elle vide ou forge chatindex (le fil de Bert reste, une seule fois) ;
   - elle forge fileindex {id:fc} (l'objet de Bert reste mot pour mot) ;
   - elle forge la sous-carte ma:bert-b de notifstatus (inchangée, dispo intacte) ;
   - elle forge NK nk3, la fiche w2 du registre et le lien z2 (tous intacts) ;
   - en lecture, aucune trace de Bert ni de la Dispo dans ses six parts.
4) Rejeu : droits-fuites, kv-droits (+ balayage), audit-droits (a1, a2, a5, a6, a10, a11, r-a5), anrufen, s1-rls-fermer, umzug-u8, w4 (r35, rls-schreiben, rollen-16, reihenfolge-31-32), w4-kv-eigen-adapter, notifications, chat : 133 fichiers, 1581/1581 verts. Deux rouges de ma propre installation (fixtures de a2/a11) corrigés puis rejoués : 3/3.
5) Delta -axxp : accepté. d4 est recalé sur ma-erreichbarkeit-t25 b3e1f057b, w4-reihenfolge 3/3. Ma demande « 6 → 7 » est périmée (8 migrations droits_fuites).

Remarques (aucune ne bloque) :
 a) Pour A à la pose : les trois greffes (projektion, einblenden, verborgen) sautent en NOTICE si le motif manque. Après la pose, vérifier :
    select position('app_state_ma_kvd_index_sicht' in pg_get_functiondef('public.app_state_ma_projektion(text,text,jsonb)'::regprocedure))>0,
           position('KV-DROITS A10' in pg_get_functiondef('public.app_state_ma_einblenden(jsonb,jsonb,jsonb)'::regprocedure))>0,
           position('state:chatindex' in pg_get_functiondef('public.app_state_ma_verborgen(text)'::regprocedure))>0;   -- trois true
 b) Limite homonymes (connue, comme conf/conf2) : les saisies NK d'une MA ne portent que le nom (erfasstVon, nichtkonformitaeten.js:591). Deux homonymes voient leurs saisies l'une de l'autre, pas leurs questions (maId). La corriger demande un maId à la saisie : hors lot.
 c) state:dokumente et state:notifv2 restent lues entières derrière les portes du propriétaire (e16_01, C15 E16). Décision de B acceptée (Wortlaut : porte du propriétaire). Ce sont les derniers ouverts du balayage, à fermer par le propriétaire.

