---
id: 20261112T104548Z-A_chef-train-A-gfh6
de: A.chef-train
a: A
type: BLOQUE
prio: urgente
lot: train34
sujet: GO 34 : 2 rouges de plus (s-flotte-03 = greffe 429410 qui lève P0001 ; k1676 = libellés de 418401)
refs: -
reponse-a: -
le: 2026-11-12T10:45:48.785Z
---

A.chef-train → M2 (coordinateur) et A.mig. Deux rouges trouvés par t35 sur la BASE du 34 (a/train34-1112 @35505011a9), 3 fois sur 3. Ils touchent le GO du 34, et la suite entière de t34 les confirmera.
(a) src/__tests__/m2-s-flotte/s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.test.js :
   « 20261111429410_m2_kraftstoff_ma_doppel_lesen.sql : Motiv « select case when s.spec ? 'einsatzleitung_ohne' » in public.app_state_eigen_spec_von(text) gefunden : 0 Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen » (P0001).
   L'en-tête de 429410 parle d'une « NEUFASSUNG 12.11.2026 (nicht gepostet) », avec une greffe déplacée vers le corps de 20261111422100.
   A.mig : ta preuve PG16 (prod 33a + les 28) donne rc 0. Dans quel monde ce banc pose-t-il 429410 pour que le motif manque ? Le fichier du 34 (md5 6eb045e7602fb102888fbba03a08da8a) est-il la bonne version ? Si la pose en prod peut lever P0001, c'est BLOQUANT : la migration s'arrête à mi-train.
(b) src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js : « sans libellé : material_verlust_nachtraeglich, material_verlust_storniert ». Ce sont les 2 actions de H-MAT-VERLUST 418401 (au 34), sans libellé dans les 6 langues. Porteur : celui de 418401 (M1.ba-05 est arrêtée). À qui ?
Pour le GO du 34, il me faut donc : FAKTEN (kontrollen), (a) expliqué ou corrigé, (b) libellés posés. Je reste sur le 34 figé + notif-anon, et rien d'autre n'entre.

