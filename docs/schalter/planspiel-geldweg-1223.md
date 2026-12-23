# planspiel:geldweg_1223 — Planspiel : « Weg des Geldes » et « Geplant und erreicht » (compte 4, C4-LOTS-VILLE, 23.12.2026)

**Clé** : `read_from["planspiel:geldweg_1223"] = "an"` — **livrée AUS** (absente). Lue par `src/modules/planspiel1215/host/wirtschaft1222.js` (`geldwegAn`). Elle demande aussi `planspiel:wirtschaft_1222` AN.

**Retour / Rückweg** : « aus » ou absente → les pièces ne sont pas là, rien n'est chargé ni lu pour elles. Aucune migration, aucune donnée à défaire : rien n'est écrit.

**Empfehlung: an**, après le oui du Chef : ces lots portaient « ATTEND VALIDÉ » le 22.12.2026.

**Profil** : ceux qui ont le droit aux montants (`betraegeSicht`, le même que la Wirtschaft). Les autres ne voient pas les pièces et rien n'est lu pour eux.

**Ce que fait la clé** (AN) :
- nouvelle page, maison Finanzen : « Weg des Geldes », une ligne par projet, de Vertrag à Bilanz ;
- nouvelle page, maison Statistiker : « Geplant und erreicht », constat, cause et effet mesuré séparés ;
- ancienne ville : les mêmes contenus sous Finanzen et sous Statistik und Rechnung.

**Personnes** : aucun prix ni revenu d'une personne n'est lu ni affiché ; les montants sont par projet ou par Baustelle. Une ligne de la Statistik qui touche la paie est comptée, jamais montrée.
