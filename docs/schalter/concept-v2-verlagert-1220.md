# concept:v2_verlagert_1220 — Ergebnis: „verbessert oder nur verlagert“ (Konzept §1.3)

**Clé** : `read_from["concept:v2_verlagert_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`src/modules/v2/ansicht/ergebnis/verlagert1220.js`, qui s'appuie sur `versprechen/versprechen.js` `verbessertOderVerlagert`, sans appelant jusqu'ici).
Les clés de l'écran Ergebnis (`concept:v2_ergebnis_1218`, `concept:v2_ergebnis_echt_1219`) doivent aussi être « an » pour qu'un écran le montre.

**Profil** : die Leitung (wie Ergebniskontrolle). Keine Mitarbeiter.

**Rückweg** : clé ≠ "an" → `verlagertBild` rend `null` : rien à afficher, l'écran d'hier à l'octet (banc). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept 1.3 : « Le mois suivant, elle peut savoir si les interventions répétées ont amélioré le service ou seulement déplacé les problèmes. » Le jugement existait sans appelant.

## Ce que fait la clé AN
- Entrée : deux bilans mensuels de même longueur `{ wochen, probleme: [{ objekt, stunden? }] }` et les objets traités.
- Verdict : « Verbessert » (moins de problèmes au total), « Nur verlagert » (la hausse ailleurs ≥ la baisse sur les objets traités), « Nicht verbessert », « nicht vergleichbar » (longueurs inégales),
  « nicht gemessen » (bilan absent) ; jamais un verdict sans bilan.
- Une seconde ligne en Std. : « In Std.: 8 Std. weniger an den behandelten Stellen, 8 Std. mehr an anderen » ; si une valeur manque : « Std. nicht für alle Problemstellen gelesen », jamais 0.
- Aucun nom d'objet repris, aucun montant : des nombres et des Std.

## Grenze (déclarée) — BESOIN COORD3
Aucun point d'extension déjà lu par l'hôte (V2MeinZwilling épinglé ; l'écran Ergebniskontrolle ne lit pas de bilans mensuels : `beweis.bilanz` = { verbessert, rest } en heures). Le module est livré et prouvé ; il faut qu'un lot pose
(a) le lecteur des deux bilans mensuels (gewinnTafel.js ne produit pas de bilan par mois) et (b) la ligne dans `V2Ergebniskontrolle.jsx`.

**Empfehlung: an** (sans effet visible avant le branchement) — client seul, AUS = rien. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`ansicht/ergebnis/verlagert1220.js` (neuf, pur), ligne dans `pilot/plan.js`, liste fermée des importeurs de `versprechen/` complétée dans son banc.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/ergebnis/__tests__/verlagert-1220.test.js`.

## Standardwerte
Aucune valeur à régler (la règle « hausse ailleurs ≥ baisse » est celle de `verbessertOderVerlagert`).
