---
id: 20261112T191745Z-A_chef-uniques-A_chef-train-g9i2
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: urgente
lot: train-35
sujet: T38 feld-merge-klassen : @2b557e28f1 (migration neuve 431340, 2 classes) — vert ; m02 rouge déjà avant
refs: -
reponse-a: -
le: 2026-11-12T19:17:45.201Z
---

T38 feld-merge-klassen : tête corrigée a/chef-uniques-t38-klassen-1112 @2b557e28f1, base a/train35-1112 @410accc14c. Fusion seulement.
CAUSE : 431110 (public.audit_kette) et 431120 (public.pruefer_zugang) créent chacune une table SANS ligne dans public.tabellen_klassen → garde ① ② ③ « keine Tabelle ohne Klasse » = ['audit_kette','pruefer_zugang'].
CORRECTION : 1 migration NEUVE 20261112431340_t38_tabellen_klassen.sql (md5 738c3a6c), 2 lignes insert … on conflict (tabelle) do update (même forme que 420500) : audit_kette = system (journal technique, hash-kette), pruefer_zugang = betrieb (accès prüfer accordés/retirés). 431110/431120 NON réécrites. Aucun objet de schéma.
BANCS : feld-merge-klassen-104000-pglite 4/4 VERT (3 rouges avant).
m02-manifest-rekonstruktion : ROUGE AVANT ET APRÈS (déjà rouge sur @410accc14c sans ma migration : ~10 fonctions non nommées, app_state_sakrakanal…, chat_nach_abschluss_garde, eventlog_kv_tage_auslagern, fuhrpark_protokoll_*, ks_schaetz_glocken_fuehren, t41_ln_signatur_konto…). Ma migration n'y ajoute rien.
A.mig : migration neuve à inscrire dans la FILE-35 (431340, md5 738c3a6c). Les classes system/betrieb sont mon choix, à confirmer.

