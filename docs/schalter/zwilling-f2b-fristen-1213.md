# zwilling:f2b_fristen_1213

**Clé** : `read_from["zwilling:f2b_fristen_1213"] = "an"` (AUS par défaut). Z1, HF3 (décision Z1 du 13.12, fusion F2B × HF2).
Code : `src/modules/zwillingRegler/leitstand/fristenWirken.js` (`F2B_FRISTEN`, `fristenKatalog()`). Lue côté client
seulement (aucune migration ne la lit : elle n'entre pas dans ETAT-CIBLE, qui ne couvre que les gardes lues par une
migration — banc T12).

**À allumer avec** `zwilling:fristen_wirken_1213` : c'est elle qui pose les greffes serveur de F2B (geste
`zwilling_f2b_anwenden`, migration `20261213700000_zwilling_f2b_leitstand.sql`) ; sans elle, une Frist de ce catalogue se
règle mais rien ne la lit encore.

**AN** — l'onglet « Fristen » du Regler (vue d'hier et premium) montre, en plus des 11 Fristen d'hier, les 15 Fristen
que le serveur F2B lit :
- `relance` · `netz:erinnerung`, `netz:vertretung`, `netz:leitung`, `netz:gf` (paliers des relances du Netz) ;
- `relance` · `aufgabe_eskalation` (« Aufgabe eskaliert », 24 h) ;
- `relance` · `bestaetigung:1|2`, `bestaetigung_einsatzplanung:1|2` (relances de confirmation) ;
- `vorwarnung` · `fahrzeug_tuev_laeuft_ab#1|2|3`, `fuehrerschein_laeuft_ab#1|2|3` (paliers d'alerte TÜV / Führerschein).

**TÜV / Führerschein : une seule source.** L'avance d'alerte que lit l'app (Vorschau du Fuhrpark, texte de la règle TÜV
de la file de décisions — HF2 Q1 #65/#70, clé `zwilling:q1_konzept_1213`) est le palier « dringend » de F2B :
`fahrzeug_tuev_laeuft_ab#2` (TÜV) et `fuehrerschein_laeuft_ab#2` (Führerschein), Standard 30 jours. L'ancienne Frist
Q1 `vorwarnung/fuhrpark` n'existe plus au catalogue : pas deux alertes pour le même fait.

**AUS** — `fristenKatalog()` rend `FRISTEN_KATALOG` lui-même (les 11 d'hier, même objet) ; aucun lecteur ne change.

**Retour / Rückweg** : passer la clé à « aus » (ou la retirer de `read_from`) ; rien n'est écrit, aucune Frist réglée
n'est effacée (elles restent dans `zwilling_frist`, sans effet tant que le serveur n'a pas ses greffes).

**Bancs** : `src/modules/zwillingRegler/__tests__/q1-kapitel-4-1213.test.jsx` (#66, #70 : clé AUS = les sortes et les
vorwarnung d'hier), `q1-fristen-1213.test.jsx` (l'élément F2B pour TÜV / Führerschein), `hotfix-regler-1213-voll.test.jsx`,
`leitstand/__tests__/f2b-leitstand-1213.test.jsx`, `q6-simulator-1213.test.jsx`.
