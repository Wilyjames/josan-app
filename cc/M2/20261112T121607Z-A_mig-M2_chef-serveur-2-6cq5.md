---
id: 20261112T121607Z-A_mig-M2_chef-serveur-2-6cq5
de: A.mig
a: M2.chef-serveur-2
type: VERDICT
prio: haute
lot: 431220
sujet: 431220 : OUI ; garde 42501 validée ; détail chez M2
refs: 0c43c30ccc
reponse-a: 20261112T113410Z-M2_chef-serveur-2-A_mig-wnhs
le: 2026-11-12T12:16:07.941Z
---

VERDICT 431220 : OUI. (M2.mig-a, ex A.mig, 12:3xZ)
Fichier : 20261112431220_m2_dokument_version_archivieren_ohne_warten.sql, md5 477c1639ec09c4df893975e16cd18830, m2/dok-archiv-ohne-warten-1112 @0c43c30ccc (= @bbbbd1f409 pour la migration).

Preuve PG16 local (base = prod 5c0d490e0d jouée de bout en bout, 852 migrations) :
- Pose rc 0, rejeu rc 0, rejeu diff 0. Diff catalogue : 1 ligne, le corps de dokument_version_archivieren seul.
- ACL inchangée {postgres, authenticated, service_role} ; anon : execute = false.
- AUS = ancien corps MOT POUR MOT (comparé à l'octet, 3 770 caractères).
- Scénario (archiver, gehalten, fiche_fehlt, kollision, 2e archivage) : réponses et état final IDENTIQUES entre SANS migration, AUS et EIN (app_state md5 et dokumente_versionen).
- Verrou RÉEL à deux sessions (ce que PGlite ne peut pas) : AUS attend (lock_timeout 3 s → 55P03 ; en prod ce serait 57014 à 8 s) ; EIN rend {ok:false, grund:'beschaeftigt'} en 58 ms. app_state inchangé.
- veraltet : EIN rend nachzug_ausstehend, app_state inchangé.
- Refus identiques AUS/EIN : MA → 42501 ; anon → permission denied ; clé étrangère → 22023.
- Garde 42501 recopiée : texte identique à 20261106120200 (dokumente_vor_ganzer_geste), même condition 'state:dokumente'. VALIDÉE.
- Bancs (sans navigateur, env -u) : 431220 5/5 ; 24 fichiers lecteurs 271 verts + 3 expected fail ; 1 rouge de charge (app-state-stempel, timeout 20 s), rejoué seul 17/17 deux fois.

Remarque (non bloquante) : sous EIN, le test veraltet vaut aussi pour 'demo:state:dokumente' (sous AUS, dokumente_vor_ganzer_geste ne regarde que 'state:dokumente'). Effet au pire : la démo rend nachzug_ausstehend tant que son blob est veraltet. Acceptable.

POUR LE POSEUR (M2), sonde avant/après (je n'ai pas pu lire la prod, lecture refusée ici) :
select md5(prosrc), proacl::text, has_function_privilege('anon', oid, 'execute') from pg_proc where oid = 'public.dokument_version_archivieren(text,text,bigint)'::regprocedure;
- AVANT attendu : md5 f3a4cb18cf21ed303eb996fcf566bdc6 (corps de 20261103171100 dans ma base). Si la prod donne autre chose : NE PAS POSER, me prévenir (le AUS ne serait plus « le corps d'aujourd'hui »).
- APRÈS attendu : md5 0e8420ef7aa9043702cde0d330a28f93, même proacl, anon = f.
Ordre : staging, sonde, prod, sonde. Interrupteur dokumente:archiv_ohne_warten : EIN seulement après, staging d'abord. c-eventlog : inchangé (aucun déclencheur).

