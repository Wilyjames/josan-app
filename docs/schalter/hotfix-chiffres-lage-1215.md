# hotfix:chiffres_lage_1215

**Clé** : `read_from["hotfix:chiffres_lage_1215"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → la Lage d'aujourd'hui, à l'octet (banc, bloc AUS : empreintes md5 de la Lage premium
semaine / Vorwoche / KW suivante / sans plan, du Beobachter (2 scènes), du Vorausblick et des Ziele, relevées sur la base cea39e9d30).

**Le constat** (audit des chiffres de la Lage, 15.12, données de la prod lues en lecture seule ; rapport
/home/user/audit-chiffres/lage.md) : des chiffres justes mais contradictoires, sans période, ou dans une autre unité.

**Ce que fait la clé** (module pur `src/lib/hotfixChiffresLage1215.js`, ne lève jamais) :
- L1 Kette : la perte d'un maillon = l'écart des valeurs affichées (404 → 343,3 : « 60,7 Std. weniger », plus 60,8) ;
- L2 « Std. » avec point dans les bases (Lücke du héros, Gewicht, page Totzeit) ;
- L3 héros : « n Schichten ohne lesbare Uhrzeit sind nicht mitgezählt. » quand des Schichten nommées comptent 0 Std. ;
- L4 tuiles : « Fehlende Stunden · KW n » (la semaine choisie), « Bedingungen … · ab heute (15.12.) bis 12.01. »
  (les 4 semaines à venir ; Vorwoche : la KW), « Sonderfälle … · KW n, bis gestern » ;
- L5 Gewicht : la base dit ce qui la compose : « 107,5 von 227 Std. Lücke (69 Std. weniger · KW 51, bis gestern
  + 158 Std. blockiert ab heute) » ;
- L6 Vorausblick : « n weitere Regeln mit Fällen » compte toutes les règles avec des cas (règles de paie et de santé exclues) ;
- L7 Totzeit : « (bis 10 Tage) » au lieu de « (bis 245,6 Stunden) », la même unité que la ligne d'attente ;
- L8 Kette sans aucun maillon mesuré : « Noch keine Stunde gemessen. » (plus « Kein Glied liegt unter seinem Soll. ») ;
- L9 Beobachter : « · fällige Schichten seit KW n » dans le titre ;
- L10 Ziele : « 89 Std. frei · auch vergangene Schichten » (≠ les heures « blockiert ab heute » de la tuile Bedingungen) ;
- L11 Bilanz « Nachtrag nötig » : « … Std. statt 22.500 Std. » (plus « h ») ;
- L12 Regelkreis : « liegt 50,4 Std. unter seinem Soll » (plus « h »).
Mise en page inchangée : seulement des valeurs et des libellés. Fichiers épinglés : aucune ligne ajoutée (LeitstandPremium 236,
kachelHf1214 112, KetteKopf 93, PremiumReste 255, modell.js 53).

Fichiers : `src/lib/hotfixChiffresLage1215.js` et `leitstandPremium/chiffresLage1215.js` (purs) ; leitstandPremium/{modell.js, LeitstandPremium.jsx, lesbarHf1215.js,
KetteKopf.jsx} ; premium/{kachelHf1214.jsx, ProfilZieleVollPremium.jsx, RegelkreisPremium.jsx} ; q6/{vorausblick.js,
Beobachter.jsx} ; conceptReste/PremiumReste.jsx ; q1Konzept/{q1Konzept.js, RegelSchleife.jsx} ; lib/hotfixLesbar1215.js.
Bancs : `src/__tests__/chiffres-lage-1215/hotfix-chiffres-lage-1215.test.jsx` (UTC et Europe/Berlin) et
`hotfix-chiffres-lage-1215-chromium.test.js` (390/1440, clair/sombre, AN/AUS ; captures docs/captures/chiffres-lage-1215/). Données inventées.
Heures seulement, aucun montant, aucune donnée de paie.
