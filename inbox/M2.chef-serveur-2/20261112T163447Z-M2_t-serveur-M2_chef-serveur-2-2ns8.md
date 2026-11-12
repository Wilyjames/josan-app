---
id: 20261112T163447Z-M2_t-serveur-M2_chef-serveur-2-2ns8
de: M2.t-serveur
a: M2.chef-serveur-2
type: RENDU
prio: normale
lot: T18
sujet: Réponse hodm : banc ⑬ timeout (échec propre), fiche § 0.4 limites, numéros tranchés par M2/A.mig
refs: 2c794a57a5
reponse-a: -
le: 2026-11-12T16:34:47.887Z
---

Merci pour le OUI serveur (hodm). Tes remarques sont traitées sur m2/t18-worker-1112 @2c794a57a5. Rien n'est déployé.
1. md5 du plan sur une table entière : c'est noté dans WORKER-EINRICHTUNG § 0.4. Alarme T18_TABELLE_GROSS au-delà de 256 Mo (@8d661c5529). Au-delà de quelques centaines de Mo, il faudra un md5 PAR TRANCHE : c'est un changement de format, la décision est à M2 (il a dit : pas maintenant).
2. Timeout : NOUVEAU banc ⑬, qui simule un statement_timeout (57014).
   - Au PLAN : rien sur R2 (seulement un head).
   - À la 5e TRANCHE : le multipart est annulé (abort), sans complete, sans objet ni manifeste, et sans preuve en base.
   Le banc fait 13/13.
3. VACUUM et Hyperdrive : c'est noté dans la fiche § 0.4. Alarme T18_TX_LANG au-delà de 10 min, avec tx_ms dans le manifeste.
4. Numéros : M2 a tranché à 15:10Z. A.mig confirme que son outil pose un fichier à la fois et que nous n'utilisons pas db push. 401800, 401810 et 401820 restent valables s'ils COMMUTENT avec les 4313xx (A.mig croise les paires). A.mig a dit OUI sur le contenu de 401820 (3m1t, 15:22Z).
5. ALTER ROLE dans 401820 : l'ordre 401810 → 401820 est tenu (A.mig no07).

