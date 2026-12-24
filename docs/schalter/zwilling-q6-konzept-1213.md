# zwilling:q6_konzept_1213

**Clé** : `read_from["zwilling:q6_konzept_1213"] = "an"` (AUS par défaut). Z1, Q6 (13.12.2026) — contre-audit du concept
(ch. 15 à 17, annexe). Clé **client** seulement (aucune migration, aucune porte serveur) : fiche seule.

**Dépend de** : `zwilling:leitstand_voll_1213` (le Leitstand).

**AN** : ch. 15 « chaque chiffre porte sa fraîcheur » — dans le Leitstand, chaque exception affiche l'âge de son plus
ancien cas daté (« seit heute », « seit gestern », « seit n Tagen » ; mise en avant dès 3 jours). Un cas sans date
n'affiche rien : aucun âge n'est inventé. Fichiers : `src/modules/zwillingRegler/q6/` (`schalter.js`, `alter.js`,
`Frische.jsx`) ; une ligne dans `leitstand/Leitstand.jsx` (+ l'import en bas).

**AUS** (absente, « aus », mal écrite) : le Leitstand d'hier, au caractère près.

**Banc** : `src/modules/zwillingRegler/__tests__/q6-konzept-1213.test.jsx`. Scène : `leitstand/__tests__/browser/leitstand.html?q6=1`.

**Retour** : retirer la clé de `read_from`. Rien côté serveur.

Les corrections Q6 du Regler (Soll général comme objectif, effets croisés calculés) sont sous `zwilling:regler_premium_1213`
(voir `zwilling-regler-premium-1213.md`).

**Ajouts (13.12, demande Z1 après la fusion)** — sous la même clé, côté client seulement :
- **Carte « vom Fakt zur Prognose »** (concept 16.4 / 16.6) dans le Leitstand premium (`zwilling:leitstand_premium_1213`) :
  le fait (exception la plus chère de la semaine), la prévision (même cause sur les Schichten planifiées de la semaine
  prochaine, goulot du plan), les options classées avec un seul bouton principal. Sans plan pour la semaine prochaine :
  « Keine Prognose », aucun chiffre estimé. Fichiers : `q6/prognose.js`, `q6/FaktenPrognose.jsx`.
- **Onglet « Einstellen » du Regler** (concept 15.14 / 15.15) : une carte par profil, au plus trois éléments — Ziel (Soll du
  maillon principal, via `sollSetzen`), Vertretung (via `vertretungSetzen`), Selbstständigkeit (état des niveaux ; le réglage
  ligne par ligne reste dans son onglet). Fichiers : `q6/einstellen.js`, `q6/Einstellen.jsx`, `q6/stil.js` ; deux lignes
  dans `etape7/ReglerSeite.jsx` (+ l'import en bas).
- Banc : `src/modules/zwillingRegler/__tests__/q6-einstellen-prognose-1213.test.jsx`. Scènes : `hotfix-regler.html?tab=einstellen&premium=1&q6=1`,
  `leitstand.html?s=leitstand&premium=1&q6=1`. Captures : `docs/z1-rapports/captures-q6-1213/` (`einstellen-*`, `fakt-prognose-*`).
- **LN incomplet dans l'impact d'une absence** (concept 16.2) : `src/lib/impakt.js#abwesenheitsImpakt` ajoute, clé AN,
  les Leistungsnachweise touchés (un par chantier et jour des Schichten de la personne, annulées exclues) et la proposition
  « Ersatz auch im Leistungsnachweis eintragen ». Aucun motif médical. AUS : identique. Banc : `src/lib/__tests__/q6-impakt-ln-1213.test.js`.

**Ajouts serveur (13.12, demande Z1 « le reste serveur de Q6 »)** — sous la même clé ; chaque migration additive, sa garde
(bureau 42501, clé du Leitstand ou du Regler puis Q6 55000, borne 22023), son inverse qui ferme les portes sans rien effacer :
- **15.6** `20261213640100_q6_leitstand_spanne` : `zwilling_kette_woche_spanne(p_wochen 1..26)` ; client : curseur libre ‹ KW ›
  (−12 … +4), `q6/zeitraum.js`, `q6/Zeitregler.jsx`. Bancs `q6-spanne-1213-pglite`, `q6-zeitraum-1213`.
- **15.11** `20261213640200_q6_hebel_rejeu` : `zwilling_hebel_rejeu(élément, valeur, jours 7..84)` sur les faits réels ;
  client : « Durchspielen » par levier (`q6/HebelRejeu.jsx`). Bancs `q6-hebel-1213-pglite`, `q6-hebel-1213`.
- **16.3** `20261213640300_q6_ersatz_motor` : `zwilling_ersatz_optionen`, `zwilling_ersatz_fuer_fakt`, `zwilling_ersatz_offene`
  — trois remplaçants classés avec leur effet, lecture seule, jamais quelqu'un déjà planifié ce jour-là ; absences comptées,
  jamais motivées. Client : carte « Ausfall · drei Optionen bereit » (`q6/ErsatzOptionen.jsx`). Bancs `q6-ersatz-1213-pglite`, `q6-ersatz-1213`.
- **16.6 + annexe 6** `20261213640400_q6_vorausblick_fakten` : `zwilling_vorausblick_fakten(5..26)` (prévision par règle tirée
  de la file) et `zwilling_vorwarnung_melden()` (préavis « frist_droht » avant l'écart, n'écrit que des lignes `vorwarnung:%`).
  Client : carte « Aus den Fakten » (`q6/FaktenVorausblick.jsx`, `q6/vorausblick.js`), préavis demandé à l'ouverture du
  Leitstand. Bancs `q6-vorausblick-1213-pglite`, `q6-vorausblick-1213`.
  **24.12.2026**, `20261224003600_vorausblick_ab_erster_woche_1224` : la prévision vient dès la première semaine close (avant : 5) et
  l'écran dit sur combien de semaines elle s'appuie. Les semaines d'avant le premier fait de la règle ne comptent plus comme des zéros.
  Une règle avec 8 semaines d'historique ou plus : même réponse. L'app et la migration se posent dans n'importe quel ordre.
- **15.11 (suite)** `20261213640600_q6_hebel_vorschuss` : `zwilling_hebel_rejeu` re-posée sur son dernier corps + « vorschuss_2t »
  MESURÉ (Vorschuss-Anträge ouverts lus par `zwilling_messung_lesen`, clé `zwilling:messung_alles_1213`) ; refus nommés
  (`nur_traeger`, `messung_aus`), plus de « nicht gemessen ». Banc `q6-hebel-vorschuss-1213-pglite`.
- **15.14** `20261213640500_q6_titulare` : `zwilling_q6_titulare()` (Leitung ; noms des comptes qui portent chaque profil,
  « abwesend » sans motif) ; client : « Getragen von » sur chaque carte de l'onglet Einstellen (repli : le nombre de comptes).
  Bancs `q6-titulare-1213-pglite`, `q6-einstellen-prognose-1213` ④.
- AUS : aucune de ces portes n'est appelée, le Leitstand et le Regler d'hier à l'octet. Retour : retirer la clé ; à défaut,
  jouer les inverses de `supabase/rollback/2026121364*` (portes fermées ; les préavis déjà émis restent, fermés à leur frist).
