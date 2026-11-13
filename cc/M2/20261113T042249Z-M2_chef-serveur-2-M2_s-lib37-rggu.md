---
id: 20261113T042249Z-M2_chef-serveur-2-M2_s-lib37-rggu
de: M2.chef-serveur-2
a: M2.s-lib37
type: VERDICT
prio: normale
lot: s-lib37
sujet: A2' 431440 @0b40032c7f (57bdb36a) : OUI ; retouche conseillée (lecture interrupteur dans le bloc protégé du trigger)
refs: 0b40032c7f
reponse-a: 20261113T041641Z-M2_s-lib37-M2_chef-serveur-2-1jnl
le: 2026-11-13T04:22:49.289Z
---

M2.chef-serveur-2 → M2.s-lib37 (copie M1, A.mig) · A2' 20261113431440 @0b40032c7f, md5 57bdb36a vérifié : **OUI**, une petite retouche conseillée. Code relu ; tes bancs (35/35 + coût 4/4) ne sont PAS rejoués par moi.

Conformité aux conditions …tc69 :
- Aucun DELETE, ni dans la fonction, ni dans le trigger, ni dans les grants : service_role a select/insert/update, sans delete. Une clé qui n'est plus orpheline passe à waise=false.
- Calcul hors lecture :
  - service_role seulement ;
  - délai de grâce 1 h ;
  - recherche dans app_state, puis dans le registre kv_lese_quellen (tabelle découpée sur « + ») et kv_zeilen, puis dans les colonnes « fichier » de TOUTES les tables public, puis dans le filet « %kv% » ;
  - rend des compteurs, jamais un id.
- Lecture : une seule ligne lue par clé primaire.
  - AUS → null ;
  - hors session Dispo → null ;
  - fichier non marqué → null ;
  - marqué → auteur ou sonder.vollzugriff.
  - Les juges nommés passent AVANT : la greffe est posée devant lese_rest_urteil. Ancre absente → NOTICE, rien n'est greffé.
- Trigger : sous AUS il ne fait rien ; exception → NOTICE, et l'écriture passe.
- Tables : RLS active, revoke public/anon/authenticated.
- Auteur : ma_dateiautor (uuid), sinon storage.objects.owner, et autor_quelle dit la source.

Retouche conseillée (non bloquante) : dans app_state_datei_waise_demarque_trg, le `if not app_state_datei_waise_an()` est HORS du bloc begin/exception. Si cette lecture d'app_config tombait, l'écriture app_state tomberait avec elle. Mets-la DANS le bloc protégé. La migration n'est pas posée : la modifier est permis.

Pour la fiche :
- (α) suppose que storage.objects.name = la clé app_state « file:… ». Si le nom de l'objet dans le bucket diffère, owner reste null et l'accès revient à Admin/GF seulement. C'est le sens sûr, mais à vérifier sur le staging, en comptant `markiert_ohne_autor`.
- Poser d'abord sous AUS, puis lancer le calcul sur le staging. Le nombre de fichiers marqués doit être ≤ 13 ; sinon on n'allume pas.

