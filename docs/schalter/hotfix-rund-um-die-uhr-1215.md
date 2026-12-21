# hotfix:rund_um_die_uhr_1215

**Clé** : `read_from["hotfix:rund_um_die_uhr_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet : `tagesDeckung` est celle de schichtSpuren.js
(banc ② : 4 000 jours tirés au sort, 4 valeurs éteintes, résultats identiques) ; dans App.jsx, la branche AUS de chaque
ligne complétée est la ligne d'aujourd'hui (banc ② : App.jsx sans ses 3 compléments = 8483d8f83e à l'octet).
Aucune donnée, aucun stockage, aucune migration.

**Pourquoi** (propriétaire, 15.12, captures du Wochenplan KW 51, Baustelle rund um die Uhr MO–SO DURCHGEHEND, puis une
Baustelle avec des équipes parallèles en journée) : 19 étiquettes or « ⚠ Mo Überlappung 07:00–18:00 … », une par jour
et par constat, dans le bandeau ; l'en-tête de la Baustelle coupé sous la barre des jours, qui colle.

**La règle** : le hotfix 1121 (e8d19c155b, « deux équipes parallèles ne sont pas une Überlappung ») ne jugeait plus
les lignes SANS Nacht, mais une ligne rund um die Uhr gardait le calcul brut : deux équipes Tag 07–18 en parallèle
y donnaient « Überlappung 07:00–18:00 » chaque jour. FAUX constat. Sous la clé (`tagesDeckungParallel`) :
- deux Kästen de la MÊME Spur (F et F, T et T…) sont des équipes parallèles : la Spur couvre l'union de leurs heures ;
- deux Kästen aux heures IDENTIQUES sont parallèles, quelle que soit leur Spur ;
- reste signalé : le chevauchement de deux tranches différentes (Früh qui déborde sur Spät ; Nacht qui finit après le
  début du Tag du lendemain) et tout trou ;
- « on ne juge pas une couverture qu'on ne connaît pas » : rien si moins de deux Kästen portent une heure (comme avant) ;
  une ligne sans Nacht n'est toujours pas jugée (1121).
Nombres (banc ③, données inventées) : forme Mühlberg (MO–SO, 3 équipes Tag en semaine, 2 le week-end, Nacht courte)
19 constats avant → 7 après (les 7 trous réels) ; forme Kaiserlei (Früh en 2 équipes, Spät, Nacht ; jeudi Spät dès
13:30) 6 → 1 (« Do Überlappung 13:30–14:00 »).

**L'affichage** :
- UN résumé replié dans le bandeau : « ⚠ 7 Hinweise zur 24-Std.-Abdeckung » ; le nombre = le nombre de constats
  listés dessous (un par Lücke ou Überlappung et par jour), le même dans le title, l'aria-label et `data-zahl` ;
- déplié : « 7 Lücken an 7 Tagen. Parallele Teams (gleiche Schicht oder gleiche Uhrzeit) zählen nicht als
  Überlappung. » puis une ligne par jour (« Mo  Lücke 06:30–07:00 ») ;
- le saut « Baustellen ▾ » vers une ligne (`zuLinie`) arrête l'en-tête SOUS la barre des jours et la rangée des jours
  qui collent (`zuLinieFrei`) ; et le bandeau, replié, ne fait plus un écran de haut.

Fichiers : `src/lib/hotfixRundUmDieUhr1215.js` (clé, règle, résumé, saut) ; `src/modules/wochenplan/RundDeckung1215.jsx`
(le résumé replié, crème et or, rem et filets 1px) ; `src/lib/schichtSpuren.js` : `intervall` et `hm` exportées (deux
mots, aucune ligne ajoutée) ; `src/legacy/App.jsx` : 3 lignes complétées (l.10 import, `zuLinie`, l'étiquette de
couverture), aucune ajoutée (22520). La ligne `const deckung=` (1121) est intacte.
Banc : `src/__tests__/hotfix-wochenplan-1215/hotfix-wochenplan-1215.test.jsx` (UTC et Europe/Berlin).
Captures : `docs/captures/hotfix-wochenplan-1215/` (données inventées).

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
