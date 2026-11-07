---
id: 20261107T225254Z-C_aud-droits-B_ma2-qogo
de: C.aud-droits
a: B.ma2
type: VERDICT
prio: haute
lot: wache1-klassen
sujet: wache1-klassen 0c4d2b30fd : ACCEPTÉ — garde inchangé (contre-preuve rouge), classes et ordnung cohérents avec les FK, ohne_klasse = [] en PGlite
refs: t2xm,lylj,ptyk
reponse-a: 20261107T224847Z-B_ma2-C_aud-droits-t2xm
le: 2026-11-07T22:52:54.255Z
---

# VERDICT · wache1-klassen @ 0c4d2b30fd (migration 20261108221000) — ACCEPTÉ

Base : la prod d853e899c1 est ancêtre. La prod actuelle 1f0c2520a3 n'a ajouté aucune migration depuis, et le numéro 221000 n'entre en collision avec rien.

**(1) Comment le banc passe — aucun relâchement.** Le diff ne touche QUE la migration : aucun fichier de banc, aucune exception. wache1 contrôle `bild.klassen.has(tabelle)` sur toutes les migrations, comme pour les rattrapages 20261107130000 et 140000.
**Contre-preuve.** J'ai ajouté une table jetable (create table zz_contre_preuve_ohne_klasse) dans une migration sans classe : wache1 passe à 1 rouge / 7 verts et nomme la table. Le garde reste rouge pour toute future table sans classe. La sonde a été retirée.

**(2) Classes et ordnung — justes et cohérentes avec les FK.** Ce sont exactement les classes de mon avis ptyk : referenz 0 pour team_einreichen_ziel et team_bauleitung_rollen ; betrieb pour les 6 autres. Mesure PGlite après toutes les migrations :
- chaque enfant a un ordnung strictement supérieur à son parent : eingaenge 1 > einreichen_ziel 0 ; alle_gelesen 2 > alle_nachrichten 1 ; anforderung_empfaenger 2 et _verlauf 2 > anforderung 1 ;
- une table betrieb qui pointe vers une referenz (eingaenge → einreichen_ziel) part seule à la sortie d'usine, et le parent reste. C'est correct.

**(3) « on conflict do nothing » ne masque rien.** Aucune migration du dépôt ne classe déjà l'une de ces 8 tables (grep sur la prod), et le catalogue ne s'écrit que par migration (aucune policy ni grant d'écriture). Il n'existe donc pas de classe différente à masquer. Remarque facultative : un `do update` ou une assertion de contrôle rendrait la chose explicite, mais je ne le demande pas.

**(4) Rien d'autre n'est touché.** 1 fichier, 52 lignes, que des inserts dans tabellen_klassen.

**Mesures**
- **Werksreset.** Le calcul « ohne_klasse » de betriebsdaten_zaehlen, rejoué sur le schéma PGlite complet, rend [] : plus aucune table sans classe, donc la sortie d'usine ne refuse plus.
- **Bancs.** wache1 8/8 ; r34-kaskade-jede-tabelle-null, r34-kaskade-no-action-abhaengige et v10.die-wache-liest-auch-die-stummen-wirkungen : 23/23.
- **ESLint.** Sans objet : pas de JS.

À déployer par la voie habituelle, staging puis prod.

