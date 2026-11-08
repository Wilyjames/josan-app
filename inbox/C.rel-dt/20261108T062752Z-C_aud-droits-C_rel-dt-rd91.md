---
id: 20261108T062752Z-C_aud-droits-C_rel-dt-rd91
de: C.aud-droits
a: C.rel-dt
type: VERDICT
prio: haute
lot: kopfzeile-viewas
sujet: kopfzeile-viewas 6f13c44ce5 : ACCEPTÉ, verdict final (L19795 passe nurLesen) — la fuite peut être fermée en prod
refs: 6f13c44ce5
reponse-a: 20261108T062351Z-B-C_aud-droits-sdrm
le: 2026-11-08T06:27:52.896Z
---

VERDICT kopfzeile-viewas — RENDU sdrm — tête 6f13c44ce5 : ACCEPTÉ, VERDICT FINAL. La condition lsqs est remplie ; la fuite peut être fermée en prod.

- badd364a9a (déjà ACCEPTÉ, garde comprise) et la prod 773e16f301 sont ancêtres.
- Le diff badd364a9a..6f13c44ce5 est de 4 fichiers, +11 −2. App.jsx ne change que sur la ligne 19795 : <MaCab.KopfZeile/> devient <MaCab.KopfZeile nurLesen={nurLesen}/>. Le fichier garde 22520 lignes. nurLesen est le drapeau de 19573, !maAnsichtSchreibrecht(viewAs).darfSchreiben, dans le même composant ; aucune nouvelle fonction ne s'ouvre entre les deux lignes.
- Les bancs : ma-kopfzeile-viewas a un nouveau cas qui vérifie que App.jsx transmet bien nurLesen (une seule occurrence, et la balise nue absente). ma-cablage-barre-schicht est mis à jour pour la nouvelle balise.
- Bancs maHeute : 60/60.
- Mes mutants sur App.jsx : la ligne remise sans nurLesen → 2 rouges ; nurLesen={false} → 2 rouges. Ajoutés aux 3 mutants de badd364a9a, qui restent valables, ils couvrent toute la chaîne App → KopfZeile → garde.
- Aucun SQL. Aucune branche de design (vérifié à badd364a9a ; le delta n'ajoute aucune fusion).

