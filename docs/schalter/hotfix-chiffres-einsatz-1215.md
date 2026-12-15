# hotfix:chiffres_einsatz_1215

**Clé** : `read_from["hotfix:chiffres_einsatz_1215"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc
`src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` ② : rendus et sorties comparés à la base cea39e9d30,
valeurs éteintes : absente, « aus », « AN », « true », « », « ein »). Aucune donnée à reprendre, aucun stockage.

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
- « Rechnung fehlt » (Punkte warten) : mesuré sur la semaine du jour (Berlin), plus sur la semaine ouverte à l'écran
  du témoin — deux appareils ne donnent plus deux comptes différents.

Fichiers : `src/lib/hotfixChiffresEinsatz1215.js` (la clé ; fonctions pures, AUS = entrée rendue telle quelle) ;
lignes complétées : `AppZwilling.jsx` l.38, 61, 107 ; `BandPremium.jsx` l.57 ;
`PlanSendenKnopf.jsx` ; `WasWaerePanel.jsx` ; `useC2Quellen.js` ; `q2/bandPrognose.js` ; `conceptReste/effekt.js`,
`bandReste.js` ; `lib/hotfixAbdeckung1214.js` (`wocheSicherZaehlen`). planZwilling.js, abdeckungBefund1214.js et
appZwilling.js ne changent pas. App.jsx n'est pas touché (gelé par le banc einsatz_ruhig) : la pastille « x/y Leute bestätigt · … h » garde
son « h », signalée seulement. Nombres de lignes épinglés gardés. Rien dans la paie.
Hors clé, signalé seulement : la carte « Gewohnheit der Woche » (autre branche).
Audit : /home/user/audit-chiffres/einsatz.md (hors dépôt).
