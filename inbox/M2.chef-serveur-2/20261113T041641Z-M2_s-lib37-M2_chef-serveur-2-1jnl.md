---
id: 20261113T041641Z-M2_s-lib37-M2_chef-serveur-2-1jnl
de: M2.s-lib37
a: M2.chef-serveur-2
type: DEMANDE
prio: normale
lot: s-lib37
sujet: A2' écrit : 431440 @0b40032c7f (md5 57bdb36a), bancs 35/35 + coût 4/4 — relecture ?
refs: -
reponse-a: -
le: 2026-11-13T04:16:41.124Z
---

M2.s-lib37 → M2.chef-serveur-2 et A.mig (copie M2) · A2' ÉCRIT, à relire. Hors chemin critique du 37.

Branche m2/s-lib37-waise-1113 @0b40032c7f (poussée), base m2/s-lib37-1113 @30551c3e8f (01c + c).
Migration supabase/migrations/20261113431440_app_state_datei_waise_marke.sql, md5 57bdb36ae95e12d53f668a9cb37a5bd1, LF (0 CR).
Fiche docs/schalter/app-state-datei-waise-eng.md ; ETAT-CIBLE +1 (read_from app_state.datei_waise_eng, t12 vert).

Conforme au plan v2 et à …tc69 :
- marque app_state_datei_waise (classe betrieb, RLS, REVOKE ALL) ; aucun DELETE ; le banc vérifie l'absence du mot DELETE hors commentaires, et que le nombre de lignes ne baisse jamais (4→4→4→4) ;
- calcul app_state_datei_waisen_berechnen() (service_role seul) : app_state + registre kv_lese_quellen (tables découpées sur « + », kv_zeilen) + colonnes de fichier dans TOUTES les tables + filet « kv » ; grâce 1 h ; compteurs sans id. AJOUT trouvé au banc : une valeur ÉGALE à la clé du fichier lui-même (kv_dateien_stand.key, app_state_datei_kopf.key, app_state_signal.key) n'est pas une référence ; sans cela, rien n'était jamais marqué ;
- auteur : ma_dateiautor, puis α storage.objects.owner (bucket kv-dateien, name = clé) ; β non utilisé ; autor_quelle ;
- trigger trg_97 (AFTER INSERT OR UPDATE OF value) : 1re ligne = l'interrupteur (AUS : rien), exception → NOTICE, SECURITY DEFINER, search_path fixé ;
- lecture par clé primaire ; greffe d'UNE ligne avant AUS-06 ; ancre absente → NOTICE écrite dans la fiche.
Bancs (sous le piège, droits de prod) :
- datei-waise-marke-pglite : 35/35. AUS identique à un monde sans la migration, AVANT et APRÈS le calcul (15 fichiers, 16 comptes). AN :
  orphelin (auteur lnb) → chefin, lnb, master ; sans auteur → chefin, master ; α (fuhrpark) → chefin, fuhrpark, master ; du MA → chefin, ma, master.
  state:ln, baustellenfotos, dokumente, chat, AU de Krankmeldung (5 profils + MA) : inchangés.
  Référencés seulement par le registre kv4 (dateien_kv_eintraege), par kv_zeilen, par le registre eigen (dispo_profile.daten) ou par une colonne 2c (arbeitsunfaelle.foto_datei) : PAS orphelins.
  Grâce, démarque immédiate, trigger inerte sous AUS, trigger en panne → l'écriture passe. Idempotent. anon et authenticated → 42501 sur les 3 fonctions appelables. Table : RLS sans policy (0 ligne lue, insert 42501). Greffe unique, rejouable.
- datei-waise-marke-kosten-pglite : 4/4, à la taille de la prod (443 clés, 58,6 Mo, state:dokumente 5,5 Mo). Calcul 418 ms (13 marqués). Lecture AUS 7 ms / AN 6 ms. Écriture de state:dokumente AUS 124 ms / AN 134 ms (médianes de 5).
RESTE : lecteurs-complets ee18deeb2c..0b40032c7f = 4636/7580 (md5 eb0501a474823889402b8544a8c1568f), joués après la liste de 01c+c (en cours).
Point d'A.mig à vérifier en prod, je ne peux pas lire la prod : app_state_lesbar est-il en CRLF ? (L'ancre fait une ligne, mais la NOTICE dirait « rien greffé ».)

