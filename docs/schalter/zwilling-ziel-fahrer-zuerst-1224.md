# zwilling:ziel_fahrer_zuerst_1224 — à valeur égale, la recherche prend d'abord qui amène un véhicule (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:ziel_fahrer_zuerst_1224"] = "an"` — **livrée AUS** (absente). Elle ne vaut qu'avec `zwilling:ziel_alle_quellen_1224` et `zwilling:ziel_mittel_suche_1224` allumées. Client seulement ; aucune migration, aucune écriture.
Modules : `src/modules/v2/ziel/vorzugRang.js` (neuf), une ligne dans `src/modules/v2/ziel/varianten.js`, `src/modules/v2/ansicht/inverse/alleQuellen1224.js` (`fahrerVorzug`, `sucheMitVorzug`), `reelWelt.js`.

**Retour / Rückweg** : « aus » ou absente → `mandat.vorzug` n'existe pas, la recherche d'hier elle-même, sortie identique.

## Le défaut

« Ziel suchen » : pour un poste ouvert, quand deux personnes conviennent aussi bien l'une que l'autre (mêmes heures, même réserve, mêmes coûts, mêmes changements), la recherche prenait la première par ordre alphabétique d'identifiant. Elle ne regardait pas laquelle amène un véhicule ; le moteur des véhicules pouvait ensuite refuser la Schicht (« Kein zulässiger Fahrer »).

## Ce qui change, clé allumée

- Entre deux solutions que le classement 8.2 laisse à égalité et qui couvrent les mêmes Schichten, passe d'abord celle dont les personnes ont un véhicule ce jour-là (Zuordnung du Fuhrpark : 2 points par affectation), puis un permis valable (1 point, seulement si les permis sont lus, `fix:v2_fahrer_echt_1219`). Ensuite les préférences 7.3, puis l'ordre d'hier.
- Garde : la recherche est aussi faite sans ce départage ; le résultat « avec » n'est gardé que si tous les critères 8.2 de tous les plans sont les mêmes (même garde que `concept:v2_praeferenzen_1220`). Sinon le résultat d'hier.
- Aucun poste tenu ne bouge, aucune règle n'est levée, aucune heure ne change : seul le choix entre personnes équivalentes.

## Ce qui ne change pas

Le véhicule lui-même reste jugé par le moteur des véhicules avec l'équipe du plan (`zwilling:ziel_mittel_suche_1224`), les heures par `zwilling:ziel_mittel_stunden_1224`. Rien n'est écrit. Aucun nom.

## Essais

`src/modules/v2/ansicht/inverse/__tests__/mittel-suche-1224.test.js` (15, dont 5 pour ce pas) ; la garde des lignes du moteur de recherche : `entlastung-belegt-1219.test.jsx`, deux lignes déclarées à l'octet. Banc : écran identique avec et sans la clé (une seule Schicht ouverte, pas d'égalité à départager) ; temps de la Strategie pareil (0,4 s à 30 jours, 0,7 s à 90).
