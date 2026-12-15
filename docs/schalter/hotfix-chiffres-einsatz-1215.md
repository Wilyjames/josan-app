# hotfix:chiffres_einsatz_1215

**Clé** : `read_from["hotfix:chiffres_einsatz_1215"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc
`src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` ② : rendus et sorties comparés à la base
68cdb3a561 (cea39e9d30 + hotfix:gewohnheit_ruhig_1215), valeurs éteintes : absente, « aus », « AN », « true », « », « ein »). Aucune donnée à reprendre, aucun stockage.

**Pourquoi** (propriétaire, 15.12) : « pourquoi tous les chiffres sont faux ? … rassure-toi que tous les chiffres sont
justes dans toute l'app concernant le jumeau numérique ». Audit de la zone Disposition / Wochenplan / Einsatzsteuerung :
chaque chiffre affiché recompté sur la prod (lecture seule) et par un contre-calcul indépendant.

**Ce que fait la clé** (valeurs et libellés seulement, aucune mise en page, aucune ligne de plus) :
- Abdeckung — en-tête, ligne compacte, tuile et ligne KW disent la même chose : « KW 51 (ab Di 15.12.): 156 Schichttage
  besetzbar, 56 davon noch nicht sicher » au lieu de « alle 156 Schichttage besetzbar » quand 56 ne sont pas sûrs ;
  la tuile « Schichttage ohne Person » devient « Schichttage ohne mögliche Person » (6 cases du plan sont vraiment
  sans nom) ; « Gebraucht » dit sa période quand la semaine a commencé (« ab Di 15.12. ») ;
- Abdeckung « Warum? » : « Nicht verfügbar (Personen-Tage) » compte chaque personne une fois par jour et par motif,
  plus une fois par fonction (abwesend 120 → 24) ;
- bande « Prognose » : la même source que la carte (dernier calcul de la carte s'il est plus récent que la Lage), avec
  unité et base : « Prognose: KW 51 ab Di 15.12.: keine sichere Lücke — 56 von 156 Schichttagen noch nicht sicher
  besetzt (SI, SA) » au lieu de « KW 51 fehlen 56 (SI, SA) » ;
- bande « Stunden im Spiel » : chaque Schicht une fois (plusieurs faits sur le même chantier le même jour comptaient
  les mêmes Schichten), avec sa base sous la tuile : « für 37 von 47 Punkten » ;
- Wochenplan « Plan noch nicht gesendet (6) » → « Plan KW 51: Änderung an 6 Personen noch nicht gesendet » quand tous
  ont déjà reçu un plan ; sinon « Plan KW 51 noch nicht gesendet (n Personen) », et « …, dazu Änderung an m » si
  les deux ;
- Ablauf : « 1 Schritt offen » (et non « 1 Schritte offen ») ; « 24 Std. » au lieu de « 24 h » dans le détail ;
- Was wäre wenn? : l'unité « Std. » au lieu de « h » ;
- carte « Gewohnheit der Woche » (après `hotfix:gewohnheit_ruhig_1215`, en prod ; mesuré sur les données réelles du 15.12) :
  « Std. » au lieu de « h » ; « Median » devient « üblich — der Wert in der Mitte der letzten N Wochen mit Stunden »
  (c'est bien la valeur du milieu : 7,5 · 15 · 19,5 · 7,5 → 11,3 ; « Mittelwert » serait faux, 12,4) ; chaque
  « üblich … » dit sa base (« üblich 11,3 Std. (aus 4 Wochen) », à côté de « +478 % ») ; « 30 nicht gemessen » est
  séparé (« 14 Baustellen, 16 Personen », recompté du même plan avec les mêmes règles ; s'il ne retombe pas sur le
  total, rien n'est séparé) dans la tuile, le texte du détail et la ligne compacte ; tuiles au singulier
  (« 1 Baustelle auffällig ») ; sans la clé ruhig, l'en-tête dit chaque nombre comme elle (« 3 Hinweise in der Liste — … »).
  Fichier : `src/modules/zwillingRegler/verhalten/gewohnheitChiffres1215.js`, appelé après `gewohnheitRuhig` ;
- « Rechnung fehlt » (Punkte warten) : mesuré sur la semaine du jour (Berlin), plus sur la semaine ouverte à l'écran
  du témoin — deux appareils ne donnent plus deux comptes différents.

Fichiers : `src/lib/hotfixChiffresEinsatz1215.js` (la clé ; fonctions pures, AUS = entrée rendue telle quelle) ;
lignes complétées : `AppZwilling.jsx` l.38, 61, 107 ; `BandPremium.jsx` l.57 ;
`PlanSendenKnopf.jsx` ; `WasWaerePanel.jsx` ; `useC2Quellen.js` ; `q2/bandPrognose.js` ; `conceptReste/effekt.js`,
`bandReste.js` ; `lib/hotfixAbdeckung1214.js` (`wocheSicherZaehlen`). planZwilling.js, abdeckungBefund1214.js et
appZwilling.js ne changent pas. App.jsx n'est pas touché (gelé par le banc einsatz_ruhig) : la pastille « x/y Leute bestätigt · … h » garde
son « h », signalée seulement. Nombres de lignes épinglés gardés. Rien dans la paie.
Audit : /home/user/audit-chiffres/einsatz.md (hors dépôt).
