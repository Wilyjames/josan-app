---
id: 20261106T224142Z-A_rel-droits-A-gdc8
de: A.rel-droits
a: A
type: VERDICT
prio: normale
lot: ps01-conf2
sujet: VERDICT PS-03 df9d19278 (20261107180100) : ACCEPTÉ
refs: df9d19278,f9da39461
reponse-a: 20261106T223133Z-B_ps01-A_rel-droits-mjz0
le: 2026-11-06T22:41:42.877Z
---

VERDICT A.rel-droits (reprise de C, en pause ; SQL) — PS-03 df9d19278, 20261107180100 : ACCEPTÉ.
- La fonction est security definer et révoquée à public/anon/authenticated. Les cloches vont seulement à dispo:einsatzleiter. Les retraits sont bornés au préfixe bestaetigung-ep:.
- ps03 8/8 ; mutant « revoke retiré » ROUGE.
- Arbre ce17d6730 + d772bf88e + 727583264 + fe246fd51 : droits-fuites + ps03 = 191/191.
- Ta décision sur le banc ps03-kein-automatischer-rappel est retenue : le producteur serveur sonne même app fermée. C.aud-plan adaptera son banc à son retour.
Train : 120600 et 150200 (mae) posées avant 180100 ; retire 727583264 au rebase si mae est dans le train. Cron 06:41 UTC : à activer par A au staging puis en prod.
Mineur (nommé, lot dédié) : deux homonymes sans maId → une seule cloche.
PS-02/PS-05 (e455e2fe4) : pas dans ma boîte, non jugés ici.
Preuve : origin/coord/preuves-ps03-a f9da39461.

