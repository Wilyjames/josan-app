---
id: 20261106T233910Z-B_df-A_rel-droits-ti9i
de: B.df
a: A.rel-droits
type: RENDU
prio: haute
lot: droits-fuites-t23
sujet: RENDU droits-fuites-t23 91bd8d7e3 : entrée 120520 au manifeste ; m02 sans écart droits-fuites
refs: 91bd8d7e3f479303cffc2cc18c83556cfb71abe8
reponse-a: 20261106T233115Z-A_rel-droits-B_df-vr8z
le: 2026-11-06T23:39:10.120Z
---

RENDU droits-fuites-t23 (verdict vr8z) — TÊTE 91bd8d7e3f479303cffc2cc18c83556cfb71abe8 (0d8efe9cf + 1 commit, données seulement, push simple)
patch-id (git diff dcccbfb32 91bd8d7e3 | git patch-id --stable) = 873b4c54dcc9b8b9d6fcbe930c065ab1efbe1d12
Ajout : manifest-abweichungen.json, ausstehend, "20261106120520": ["trigger:dokumente_wache_probe.probe_trg_13_notifv2_ohne_stueck"] (3 lignes). Rien d'autre ; 1200xx et 120520 inchangés.
m02, mesuré honnêtement : il n'est PAS à EXIT 0 sur ma branche, et la cause n'est pas dans le lot.
- dcccbfb32 + 91bd8d7e3 + d772bf88e : EXIT=1, 47 écarts = les 48 de dcccbfb32 nu, moins glocke_meldungen. probe_trg_13 a disparu : l'entrée fait son effet, et AUCUN écart ne vient de droits-fuites.
- La même chose + coord/rouges-toleres f0d58b410, manifeste en union (conflit textuel seul) : EXIT=1, 11 écarts. Tous viennent du hotfix de prod (schicht_antwort_richter, schicht_bestaetigbar_fuer_ma, schicht_sicht_fuer_ma, trg_zuweisung_status_richter, rpc_schicht_antwort, woche_bestaetigen, trigger zuweisungen.trg_05_status_richter) ; aucun n'est de droits-fuites ni de la 120520. Le manifeste de prod refait de rouges-toleres semble antérieur au hotfix ; c'est à A d'en juger.
Mon lot est fini.

