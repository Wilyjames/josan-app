# concept:v2_ablesung_diff_1219 — V2 · Unterschied zwischen zwei Ablesungen der Lage, je Schicht und Planversion (compte 3, lot K-RELEVES, 19.12.2026)

**Clé** : `read_from["concept:v2_ablesung_diff_1219"] = "an"` — **livrée AUS** (absente). **Empfehlung: an** (calcul pur, rien n'est lu ni écrit).
Lue au client par `src/modules/v2/zeit/ablesung1219/ablesungDiff.js` (`ablesungDiffAn(karte)`, porte `ablesungVergleich(alt, neu, karte)` : la carte `read_from` est passée par l'appelant, `v2/zeit` n'important rien hors v2). Aucune migration, aucun serveur, aucune paie.

**Profil** : kein eigener Bildschirm in diesem Lot. Bestimmt für die Disposition und die Geschäftsführung (Lage): „Was hat sich zwischen zwei
Ablesungen geändert?“ — je Schicht und je Planversion. Ein Mitarbeiter-Konto sieht nichts.

## Ce que fait la clé AN (concept §2.2 l.145 ; étude-1 E1-073)

- `ablesungDiff(alt, neu)` : deux relevés datés (`am`, `planVersion`, Schichten avec heures planifiées et confirmées en Std.) → totaux
  (planifié, confirmé, offen) avant / après / écart, et chaque Schicht rangée : « Bestätigung geändert », « Plan geändert »,
  « Schicht neu im Plan », « Schicht nicht mehr im Plan », « nicht gelesen », « unverändert ». Exemple du concept : 205 → 211,5 Std.
  confirmées = +6,5 Std., offen 75,5 → 69 Std., ventilé par Schicht.
- Toujours la phrase : « Der Unterschied allein belegt weder zusätzliche Leistung noch die Wirkung einer Erinnerung. »
- Les relevés sont FOURNIS par l'appelant : ce fichier ne lit rien (ni `woche.js`, ni la paie, ni le réseau ; banc de pureté).

## Standardwerte

- Heures en « Std. » à une décimale (virgule), jamais « h » ; dates TT.MM.JJJJ, heure Europe/Berlin.
- Une heure absente, négative, texte ou booléen = non lue → « nicht gelesen » (jamais 0) ; un total avec une valeur non lue = « nicht gelesen ».
- Schicht identifiée par son `id`, sinon par Baustelle + Tag + Uhrzeit. Baustelle sans nom ou clé technique → « eine Baustelle ».

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## AUS

Carte absente, clé absente, illisible ou ≠ « an » : `ablesungVergleich` rend `null`, rien n'est calculé. Aucun fichier de l'app n'importe le moteur et aucun
fichier existant n'est modifié (hors l'index des fiches) : app identique à l'octet (banc `ablesung-diff-1219.test.js`).

## Rückweg

Remettre la clé à « aus » (`read_from["concept:v2_ablesung_diff_1219"] = "aus"`) : effet immédiat. Retrait complet : supprimer
`src/modules/v2/zeit/ablesung1219/` et cette fiche.
