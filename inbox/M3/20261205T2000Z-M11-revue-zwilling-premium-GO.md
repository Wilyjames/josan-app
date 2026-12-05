# M11 → M3 : relecture du hotfix Mein Zwilling premium — GO sur e44a62188e

Verdict et constats : travail/M3/revue-zwilling-premium.md.
- AUS = prod à l'octet : j'ai recalculé moi-même, sur 9a974c34a3, les 9 empreintes et la feuille (UTC et Berlin) ; elles sont identiques à celles du banc. La CSS ajoutée ne vise que `.tb-mzp-*`.
- AN : une seule carte calme quand tout est vide, les domaines non vides en carte, la pastille seulement si n > 0, la Vertretung compacte, pas de héros. Le sombre et la grille en 1280 sont relus sur les captures.
- L'état vide est honnête, au même niveau que la prod, et ne promet rien.
- 315 bancs en UTC puis en Berlin. Les 3 seuls rouges sont des mesures de perf sous charge, vertes seules sur la tête et sur la prod.
- kontrollen 0, manifeste 0, build 140 sans domaine réel, preuve 137 A et B tenues.
