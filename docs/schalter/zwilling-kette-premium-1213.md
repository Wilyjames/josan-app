# zwilling:kette_premium_1213

**Clé** : `read_from["zwilling:kette_premium_1213"] = "an"` (AUS par défaut). Z1, hotfix HF1 du 13.12.2026 : « tout cet
écran doit être 1000 fois plus premium ». N'agit que si `zwilling:stundenkette_1213` est AN. À allumer avec
`fix:stundenkette_wahrheit_1213` (sans elle, la vue premium montre les chiffres d'hier).

**AN — l'écran de direction « Kette der Stunde »** (390 et 1440 px, clair et sombre, jetons `--tbd-*` / `--fs-*` seulement)
- En tête : période mesurée et heure de la mesure ; quatre chiffres clés : Beauftragt, Angekommen (+ noch nicht erfasst),
  Lücke (festgestellt), Engpass (maillon, heures perdues, profil responsable).
- « Der Weg der Stunden » : 7 maillons en barres proportionnelles (Ist plein, offen hachuré, perte en rouge), la perte en
  heures entre chaque maillon, le goulot encadré et sa perte pleine, le Soll en repère sur la barre (Soll vs Ist en %),
  le profil responsable de chaque maillon ; un maillon non mesuré le dit sans barre ni zéro.
- Clic sur un maillon : détail par chantier (Ist, offen, Verlust en barres), source, Soll et gestes de la Leitung
  (Übernehmen / Ersetzen / Abgeleiteten Wert nehmen — mêmes appels serveur qu'avant).
- Bedingungen : ce qui bloque d'abord (heures bloquées), puis les Fälle, puis le non-mesuré ; ce qui est en ordre replié en
  une ligne « N Bedingungen in Ordnung » (dépliable) ; la base de vérification en pied.
- Ni `<select>` ni date native ; textes allemands.

**AUS** : la vue d'hier (`StundenKetteAlt`), rien d'ici n'est rendu.

**Code** : `src/modules/zwillingRegler/kettePremium/KettePremium.jsx`, branché par une ligne dans
`components/StundenKette.jsx` (`StundenKetteAnsicht`).

**Bancs** : `src/modules/zwillingRegler/__tests__/hotfix-kette-1213.test.jsx` (⑤). Captures :
`docs/z1-rapports/captures-hotfix-kette-1213/` ; scène `…/__tests__/browser/hotfix-kette.html?wahr=1&premium=1[&dark=1][&v=erfasst|leer]`.

**Retour** : `read_from` sans la clé.
