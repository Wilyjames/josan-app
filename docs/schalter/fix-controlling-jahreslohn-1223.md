# fix:controlling_jahreslohn_1223 — Controlling, « Wirtschaftlichkeit » : le travail compte dans « gemessen » (compte 4, 23.12.2026)

**Clé** : `read_from["fix:controlling_jahreslohn_1223"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/modules/zwillingRegler/verhalten/jahreslohn1223.js`.
**Profil** : ceux qui voient déjà le panneau « Zwilling · Wirtschaftlichkeit » (Controlling, Finanzen). Aucun droit neuf, aucune lecture neuve.
**Retour / Rückweg** : clé absente ou ≠ "an" → les chiffres d'hier. SQL : `update public.app_config set value = value - 'fix:controlling_jahreslohn_1223' where key = 'read_from';`

## Le défaut
Quand l'écran n'a que la somme du travail déposée par Baustelle et par période (`ausAgregat`), cette somme entre dans `kosten`, pas dans `kostenJeTag`. Le panneau lit `kostenJeTag` : « Gewinn gemessen », la marge et la prévision oublient le travail. Une Baustelle en perte sous « Defizite » y paraît en gain.

**Qui est touché** : les profils qui ont cet écran sans avoir les tarifs horaires (Statistiker, Projektmanager). Pour la direction, l'Administrator et la paie, l'app compte déjà le travail jour par jour : leurs chiffres sont justes et ne changent pas.

## Avec la clé
« Gewinn gemessen », les lignes « gemessen » et « Prognose 8 Wochen » baissent du travail déposé ; « Prognose im Minus » peut monter. Les pertes sont les mêmes que sous « Defizite ». Quand le travail est déjà compté jour par jour, rien ne change.
Seule la somme par Baustelle déjà comprise dans les Kosten de l'écran est utilisée : aucune paie d'une personne n'est lue ni montrée.

## Essai dans l'app montée (23.12., base inventée, 1440 et 390)
Statistiker sans tarifs : « Gewinn gemessen » 8.081 € → 3.351 €, « Prognose im Minus » 0 → 3, les mêmes pertes que sous « Defizite ». Direction, Administrator et Statistiker avec tarifs : identiques, clé éteinte ou allumée. Einsatzleiter : pas d'écran, aucun montant.

## Limite
La somme déposée vaut pour toute la période, sans jour : elle est comptée en entier, comme sous « Defizite », même si la période n'est pas finie.

**Empfehlung: an** — après l'accord du Chef : des chiffres lus chaque jour changent.

Bancs : `src/modules/zwillingRegler/__tests__/controlling-jahreslohn-1223.test.jsx`, `src/modules/planspiel1215/host/__tests__/finanzen-eine-quelle-1222.test.js`.
