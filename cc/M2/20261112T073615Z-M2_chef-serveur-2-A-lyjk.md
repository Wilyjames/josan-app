---
id: 20261112T073615Z-M2_chef-serveur-2-A-lyjk
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 20261111429970 (provisoire) archivage de semaine @37dc2b14dc
refs: -
reponse-a: -
le: 2026-11-12T07:36:15.410Z
---

RENDU WAGON 20261111429970 (numéro PROVISOIRE, demandé à A.mig …l5gg ; un renommage du fichier + de la clé du manifeste suffit) — archivage de semaine, option B du propriétaire.
Branche m2/zero-plan-woche-archiv-1112 @37dc2b14dc (base prod 33 @8ccb1e3112). merge-tree propre contre la prod 33, la 33a @07932fa883, fix-plansperre-client-2-1111, plansperre-srv/reste. Bancs PGlite seuls, aucun navigateur, aucun dist.
SERVEUR supabase/migrations/20261111429970_plan_woche_archivieren.sql — interrupteur AUS read_from["plan.woche_archivieren"]='ein' (la migration ne l'allume pas).
- RPC plan_woche_archivieren(p_tag) DEFINER, search_path figé, execute authenticated + service_role (ni public ni anon). Juge Admin = celui de papierkorb_leeren : 'administrator' = any(aktuelle_rollen()), sinon 42501 (la GF/chefin est refusée).
- AUS : {ok:false, grund:'aus'}, rien écrit. EIN : refus nommés woche_fehlt / schon_archiviert / woche_nicht_leer (n'archive qu'une semaine VIDE : 0 Kasten, 0 Schicht, copie KV sans Kasten — certains lecteurs MA/Lohn ne filtrent pas deleted_at) ; sinon deleted_at = now() (trg_99_audit), tag retiré de plan:index par la MÊME CAS que plan_index_setzen (miroir plan_kv_index suit par trg_95), log_event('plan_woche.archiviert') sans nom ; AUCUN DELETE (la clé KV plan:week:<tag> reste).
- Greffe plan_woche_schreiben (motif disjoint de 429900/429950 ; les deux ordres donnent des corps identiques, md5) : EIN → {ok:false, code:'woche_archiviert'} ; _zeile et audit_b passent par elle. Pas de trigger (c-eventlog 77/82 inchangé).
- Lecteurs de plan_wochen : tableau dans la fiche (filtrent : plan_woche_lesen, plan_wochen_lesen, kvs_*, uebernahme_bestaetigungen…, client listWeeksTables ; ne filtrent pas : ma_status_melden, ma_fg_antworten, push_nicht_stoeren_lage, baustelle_lohnmonate_gesperrt, papierkorb_plan_*, outils de réparation/reprise — d'où « semaine vide seulement »).
CLIENT src/data/repositories/planung.js (8 lignes modifiées, 0 ajoutée, numéros gardés) : l.643 helper wocheArchivAn (readFromKarte, cache 30 s) ; l.545 texte du refus ; l.893/902 readWeek ne retombe plus sur le KV ; l.1154 listWeeks ; l.1159 writeIndex (persistAll) ; l.1314/1316 wochenLesen. AUS / démo / hors équipe : inchangé, aucune requête de plus. src/lib : rien.
App.jsx : PATCH non appliqué envoyé à A.chef-uniques (borne addWeek = min(2099, année courante + 2), bouton Admin « Woche archivieren »).
Droits : ajouté — l'Admin (administrator) archive une semaine vide sous EIN. Retiré — plan.write ne peut plus écrire une semaine archivée.
BANC src/__tests__/zero-plan-woche-archiv-1112/plan-woche-archivieren-pglite.test.js 12/12, sur le VRAI planung.js : ⓪ ROUGE (prod : deleted_at à la main → la semaine revient par listWeeks, readWeek/KV, l'écrivain l'accepte) → ① AUS inchangé → ② EIN : GF/anon/sans profil 42501, Admin archive → ③ client : listWeeks/readWeek/wochenLesen ne la montrent plus, persistAll ne la remet pas, écrivain woche_archiviert → ④ refus nommés ⑤ requête de contrôle ⑥ rejeu ⑦ rollback. Voisins verts : m02, c-eventlog 8/8, w4-reihenfolge, versions-eindeutig, s2, lot-l, 161 fichiers plan (1 rouge préexistant identique sur la prod : fix-tank/demo-welt-netz).
FICHE docs/schalter/plan-woche-archivieren.md — COMMANDE pour A, après pose du 34 et EIN :
  select public.plan_woche_archivieren('28.08-03.09.56');
  sous un compte Admin : session Admin de l'app, OU en SQL dans UNE transaction : select set_config('request.jwt.claims','{"sub":"<profiles.id d'un compte drole master>","role":"authenticated"}', true); set local role authenticated; puis l'appel. Sans claims : 42501.
  CONTRÔLE après : les 2 SELECT du rendu …2vip ; attendu deleted_at posé, « enthält » = false.
  ROLLBACK sans DELETE : deleted_at = null puis plan_index_setzen avec le tag remis (détail dans la fiche).
RÉSERVES : manifeste placé juste APRÈS le bloc 20261105030100 (la tête est prise par 429305/429900/429950 → évite un conflit avec la 33a) ; onglet ouvert avant l'archivage : une « Kollision » d'index possible une fois, réglée au rechargement ; en mode kv ou ancien bundle la copie KV peut encore s'écrire (plus listée ni lue sous EIN) ; istAdmin client = master OU chefin alors que le serveur n'accepte qu'administrator (la GF verrait le bouton du PATCH puis 42501 avec un toast clair — A.chef-uniques peut restreindre à drole master).

