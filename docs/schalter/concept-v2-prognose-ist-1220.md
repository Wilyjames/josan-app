# `concept:v2_prognose_ist_1220` — Prognose gegen Ist : deux bases séparées, dire laquelle existe (concept 2.4, l. 169, compte 3)

**Profil** : Geschäftsführung und Master (wer die Lage mit „Vorausblick“ und der Karte „Prognose gegen Ist“ sieht): der zweite Block „Zwei Vergleichsbasen“, nur lesen. Alle anderen Profile und Mitarbeiter: nichts.

**Clé** : `read_from["concept:v2_prognose_ist_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/zwillingRegler/q2rest/prognoseBasen.js#prognoseBasenAn`, « an » strict). **Elle ne montre rien sans `concept:v2_echte_daten_1217` AN**
(règle : aucun écran V2 sans données réelles). Aucune migration, aucune écriture, aucun réseau.

**Retour** : clé absente, ≠ "an", illisible, ou `concept:v2_echte_daten_1217` ≠ "an" → l'écran est celui de la prod 437ee538df, à l'octet. Le banc lit
la prod dans git à l'exécution : `PrognoseIstKarte.jsx` identique ; `Vorausblick.jsx` et `bildschirme.js` = la prod + les éditions nommées (un import, un
`{null}` clé AUS ; un paramètre `einheit` dont le défaut « Std. » redonne la sortie d'hier).

**Pourquoi** : concept 2.4 (l. 169) : *comparer séparément à un planning relu plus tard et à l'exécution documentée ; indiquer lequel est disponible*.
La carte d'hier (clé `n3:q2_reste_1213`, AN en prod) compare la prévision gardée au plan relu aujourd'hui et à rien d'autre ; le moteur
`prognoseGegenIst` (`v2/bildschirme/bildschirme.js`) était en prod sans appelant.

**Ce que fait la clé AN**
- Sous la carte « Prognose gegen Ist » (montée par `Vorausblick.jsx`), un bloc « Zwei Vergleichsbasen » : pour chaque semaine close qui a une prévision gardée,
  deux lignes SÉPARÉES — « gegen den später gelesenen Plan : Prognose n · Ist m · Abweichung d » et « gegen die dokumentierte Ausführung : … » —, puis la phrase
  « nur gegen den später gelesenen Plan verfügbar » / « beide Vergleiche verfügbar » / « kein Vergleich verfügbar ». Les deux écarts ne sont jamais additionnés.
- Valeurs : la lacune prévue en **Schichten** (Deckung) et les personnes sûrement absentes (Abwesenheiten) — la grandeur que la prévision a gardée ; aucune heure inventée.
- **Ausführung dokumentiert : « nicht gelesen »** — aucune lecture de l'exécution documentée par semaine n'existe à cet endroit (le Vorausblick ne reçoit que
  plan, Anträge, Verfügbarkeit). Le bloc accepte la lecture d'un hôte (`ausfuehrung(art, montag)` → nombre dans la même unité | null) ; personne ne la fournit encore.
  Jamais 0, jamais le plan à sa place. **BESOIN** : un lecteur de l'exécution documentée par semaine (même unité : Schichten / Personen) — décision COORD2.
- Carte d'hier tombée ou illisible → « Prognose gegen Ist nicht gelesen » ; en calcul → rien (la carte d'hier dit « Wird berechnet … »).

**Empfehlung: an** — avec `concept:v2_echte_daten_1217` AN ; lecture seule du résultat déjà calculé par la carte d'hier.
**Rückweg** : retirer la clé (ou `concept:v2_echte_daten_1217`) → le bloc disparaît, écran d'avant.

**À allumer avec** : `concept:v2_echte_daten_1217` (déjà AN) ; hôtes déjà AN en prod : `zwilling:ablauf_kontrolle_1213` (Vorausblick), `n3:q2_reste_1213` (carte d'hier),
`hotfix:prognose_klar_1216`.

**Fichiers** : `src/modules/zwillingRegler/q2rest/prognoseBasen.js` (clé, sicht — pur), `PrognoseBasen.jsx` (bloc), `src/modules/zwillingRegler/etape6/components/Vorausblick.jsx`
(montage, 2 lignes), `src/modules/v2/bildschirme/bildschirme.js` (paramètre `einheit`), `src/modules/v2/pilot/plan.js` (1 ligne). `PrognoseIstKarte.jsx` : inchangé.

**Bancs** : `src/modules/zwillingRegler/q2rest/__tests__/prognose-basen-1220.test.jsx` (deux bases, « nicht gelesen », clé, AUS = octet contre `git show 437ee538df`, lecture seule).
Plus `src/__tests__/n3-q2-1213/4-prognose-ist.test.jsx`, `bildschirme-1219`, `echt-i149e-bildschirme-1219`. UTC et Europe/Berlin, sous la wache.

**Standardwerte** : semaines closes de la carte d'hier (les 6 dernières) ; unité : Schichten (Deckung), Personen (Abwesenheiten) ; défaut du moteur : « Std. » (inchangé).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie, aucun Projekt, aucun motif d'absence, aucun nom de personne.
