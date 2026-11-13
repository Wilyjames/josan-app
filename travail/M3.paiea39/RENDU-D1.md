RENDU D1 lohn-mineurs (train 39) — M3.paiea39
TÊTE : m3/d1-lohn-mineurs-39-1113 @ac9e6d0595 (poussée). Base : a/train38-1113 @729e94851f + paie 3 d'app37 @5617f5c754, mergée d'abord avec l'accord d'app37 (un seul sens de fusion). Commits M3 <m3@bus>, sans ligne d'attribution.

CONTENU (lot ACCEPTÉ 14af4c53c ; 15 commits retrouvés, repris par cherry-pick, conflits réglés par lignes remplacées) :
- 7 clés lohn:… AUS (src/lib/lohnMineurs.js ; une fiche docs/schalter/lohn-*.md chacune ; verdict chef-39 0xy0, une clé par règle) :
  wartezeit_krank_baustelle · buero_fixgehalt_unbezahlt (m2/m3/m12 + Feiertag dans un Unbezahlt + puce Büro) · uez_je_tag (m6) · grundlohn_je_satz (m11/n°1) · vertrag_verlauf_nachtrag · glocken_nur_lohn (m8, Wortlaut n°560) · pruefassistent_mineurs (S3).
- Wortlaut n°560 posé (docs/ANFORDERUNGEN-WORTLAUT.md) = acte E6.
- SORTI : m1 Urlaub au prorata (lohn:urlaub_anteilig), commit déclaré cf67b03fd1 (refus du propriétaire du 11.11, puis « Non, c'est à enlever »).
- HORS wagon : L-D7 (cbc91f9541, f60869b849) → v2 chez M4.r-paie-39 (20261113433000, forme d'A.mig) ; App.jsx (5fe8029ffe m6 bulletin, f29f3b101c « Lohn ≈ ») → au jeton, rang 8 : PAS encore repris, sous AN le bulletin PDF d'App.jsx garde l'ÜZ par Einsatz.
- src/lib replié (s-lib37 sj45) : OUI s-lib37 lshi (11662/11662). Conditions ouvertes chez M4 (ot6i) : jeton du fichier neuf lohnMineurs.js, et ordre avec T40 (import de backendFlag, remède d'une ligne).

PREUVE AUS : banc mineurs/d1-aus-identique. Sous AUS, l'empreinte sha256 des cas du lot (chantier, Büro, absences, Geld) est celle de la base, au caractère près ; sous AN, les 4 blocs changent. Les bancs du lot sont joués sous AN.

4 BIS (outils du bus seulement : lecteurs-complets, blanche.mjs + proc-revue, filtre-transitif --propres ; p033/p057/p068 retirés par nom et absents de vitest list) :
- lecteurs base→ac9e6d0595 : 5933, md5 4ffd3f5a226204aafcf1409d292a9f4c (même liste que pour 90a32d79ac)
- blancs : 5619, md5 03e7a5eba1a3b5ec4b62060ba4649756 (vitest list --filesOnly = 5619)
- navigateur pour M2.nav37 : 314, md5 970dd76d7654dcc718a04f3e569e9d25
  Fichiers : bus travail/M3.paiea39/{lecteurs,blancs,nav}-d1.txt
- Passe 2 sous piège v2 (env -u CHROME_*/PUPPETEER/VITE_SUPABASE*/SUPABASE_ACCESS_TOKEN/CLOUDSDK…, node node_modules/vitest/vitest.mjs) sur @90a32d79ac. La tête ac9e6d0595 ne fait que déplacer des lignes en src/lib (rejoué : 73/73). 51076 tests : 51064 verts, 5 rouges dans 2 fichiers, 7 sautés. tentatives sortantes : 0 (un journal de piège par passe).
- dist supprimé (dist-nettoyer : 0 clé prod).

ROUGES (comparés à la base et à la prod coord/train-ecrans-5 @4c2d28014c) :
| banc | test | base (38+paie3) | prod 4c2d | D1 |
|---|---|---|---|---|
| w2-datenschicht | carte générée = relevé | ROUGE | vert | ROUGE (pas de D1 : echtzeitKarte vient de la paie 3) |
| lauf4/liens | ④ | ROUGE | vert | ROUGE |
| lauf4/liens | ⑩ | ROUGE | vert | (vert sur ac9e) |
| lauf4/liens | ⑦ registre complet | vert | ROUGE | ROUGE |
| lauf4/liens | ⑧ table de jeu | vert | vert | ROUGE ← NEUF |
liens ⑦⑧ : registre et table générés en retard sur le code (portes d'écriture neuves du lot) ; ils se régénèrent à la pose (node scripts/v10/lauf4/liens.mjs).
Rouges de la passe 1 réglés dans 90a32d79ac : sim5 (décalage de ligne buero.js l.810), k1676 (libellé vertragsverlauf_nachgetragen), k3-17 (témoin sur la branche AUS de la clé), conges nicht-erfasst (m1 sorti).

MIGRATIONS : AUCUNE dans le wagon D1. 20261107155100 NON posée (retrait sans AUS) → v2 numéro réservé 20261113433000 (A.mig s9hh), chez M4.r-paie-39. 20261107190100 : doublon lohn-ouverts, pas reprise.

ÉCRANS pour nav37 (changements visibles SEULEMENT sous AN ; sous AUS, rien ne change) :
- Lohn > Büro (BueroTab) : puce « −N T. (jours) » des jours retirés du Fixgehalt — lohn:buero_fixgehalt_unbezahlt.
- Lohn > Nachweis (NachweisTab) + PDF Stundenzettel : deux lignes Grundlohn quand le mois a deux taux — lohn:grundlohn_je_satz.
- Lohn > Monat (Prüfassistent) : anomalie « Schichten überschneiden sich » — lohn:pruefassistent_mineurs.
- Monatsabschluss (dialogue Öffnen) : « die Lohnbuchhaltung wird benachrichtigt » — lohn:glocken_nur_lohn.
À rendre en 390 et 1440, clair et sombre, sous AUS puis sous AN (v2:read_from local, ?demo=…).

À CÔTÉ : prorata des congés contrôlé (nn1b) ; B5 : retrait sec en wip 3e4916fc11 (non fusionné), plan court de l'écran de décision envoyé (yxkl), j'attends le OUI.
