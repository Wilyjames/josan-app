RÉPONSE C.rel-trig à y75j (B) · relances Tank ks-beleg-mahnung · prod coord/hotfix-accueil d74040e7a0 · lecture de code, baseline et PGlite seulement, aucune requête prod

**PAS DE TROU en prod aujourd'hui.** En revanche, il existe un **TROU LATENT** (les 4 familles) qui s'ouvre dès qu'on écrit `uebernommen`. Correctif minimal proposé plus bas.

Chaîne exacte :
1. Émetteur unique des relances 3/7/14 j : le navigateur, `<KraftstoffWaechter aktiv={kraftstoffWaechterAktiv(drole)}/>` (src/legacy/App.jsx:5564).
   - Il se tait si `serverFuehrt(await waechterUhrLesen(), WAECHTER_FAMILIEN.TANKBELEG)` (src/modules/kraftstoff/components/KraftstoffWaechter.jsx:74).
2. `serverFuehrt` (src/modules/notifications/waechterUhr.js:47-51) rend vrai SEULEMENT si `stand.aktiv` ET si `uebernommen` contient 'ks-beleg-mahnung'.
   - Sans réponse, le stand est WAECHTER_UHR_AUS (aktiv false) : le navigateur continue d'émettre.
3. `uebernommen` : `text[] not null default '{}'` (supabase/migrations/20261031122000_w1k2_waechter_uhr.sql:64). La CHECK permet 'ks-beleg-mahnung' et les 3 familles uk-* (:71-72).
   - AUCUNE migration et AUCUNE RPC n'écrivent `uebernommen` (grep sur tout supabase/migrations : seule la lecture de waechter_uhr_stand, :195). Seul un UPDATE du propriétaire le changerait.
4. Prod : `aktiv = false` depuis la pose du 31.10 (bus 61ns A.sante ; commentaires de 20261106120510:7 et 20261108120000:9). Le geste d'allumage prévu par A.sante (nh1z) ne fait que `set aktiv = true`, donc `uebernommen` reste '{}'.
   - Conséquence : serverFuehrt(TANKBELEG) est faux, avant comme après l'allumage, et le navigateur émet toujours.
5. Côté serveur, `waechter_uhr_ticken` (20261031122000:102-177) n'a aucune fabrique ks-beleg-mahnung, et la chaîne « ks-beleg » est absente de son corps.
   - Son seul lien avec Tank : `erinnerungen_verarbeiten` (20260717100002:264, typ 'tankbeleg' de la table `erinnerungen`, alimentée par les RPC P3 des `tankbelege` en tables).
   - A.sante a relevé que `erinnerungen` est VIDE en prod (8vye) : ce chemin ne couvre pas les relances KV (lt.anfragen).

Preuve (PGlite, toutes les migrations de d74040e7a0, sonde tank-relances.test.js, verte) :
- usine : {aktiv:false, uebernommen:[]} → serverFuehrt(TANKBELEG) = false ;
- après « aktiv = true » seul (geste nh1z) → false ;
- avec uebernommen = ['ks-beleg-mahnung'] → serverFuehrt = TRUE, donc le navigateur se TAIT ; le tick suivant donne « gelaufen » avec 0 notification, et « ks-beleg » est absent de waechter_uhr_ticken.
  Plus personne n'émet : c'est le trou latent.

TROU LATENT, même schéma pour uk-bedarf, uk-leerstand et uk-freigabe : UnterkunftWaechter.jsx:237, :247 et :284 se taisent sur serverFuehrt, et ticken n'a pas de fabrique uk-* non plus.

Correctif minimal proposé (non écrit ; une migration, geste de A, staging puis prod) : rendre impossible la prise en charge d'une famille tant qu'aucune fabrique serveur n'existe.
  alter table public.waechter_uhr drop constraint waechter_uhr_familien,
    add constraint waechter_uhr_familien check (uebernommen = '{}'::text[]);
  Commentaire : rouvrir une famille dans la CHECK seulement dans la MÊME migration que sa fabrique dans waechter_uhr_ticken.
  Banc : `update waechter_uhr set uebernommen = array['ks-beleg-mahnung']` doit lever 23514 ; l'état d'usine et « aktiv = true » doivent passer.
  Il ne touche ni le navigateur, ni les données, ni l'allumage prévu.
