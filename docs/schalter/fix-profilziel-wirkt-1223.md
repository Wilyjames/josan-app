# fix:profilziel_wirkt_1223 — le but d'un profil décide « erreicht » ou « Abweichung » (C2-EINSTELLEN, 23.12.2026)

**Clé** : `read_from["fix:profilziel_wirkt_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture.
**Recommandation : AN.** Aucun Soll réglé = 0 cas admis, donc rien ne change le jour de l'allumage.

**Retour / Rückweg** : « aus » ou absente → les écrans d'hier, à l'identique. Les valeurs réglées restent en base.

## Le défaut (mesuré)

L'écran laisse la direction régler, pour chaque but de chaque profil, combien de cas en retard sont encore en ordre
(`zwilling_profilziel_soll`). Cette valeur n'était qu'affichée. « Meine Ziele » disait « Abweichung » dès le premier cas, quelle que soit la valeur.
Quatre buts (Material, Fahrgemeinschaft) étaient en plus enregistrés sous un nom que l'affichage ne cherchait pas.
Deux conditions (Kraftstoff, System) ne bloquent aucune heure : leur but n'agissait sur rien.

## La règle, clé AN

- « erreicht » tant que les cas **en retard** ne dépassent pas la valeur réglée ; sinon « Abweichung ». Un cas en retard reste compté et montré.
- Même règle dans « Meine Ziele », dans la ville (page d'un profil) et dans l'effet montré avant de valider.
- Les buts séparés portent chacun leur valeur, dans les trois écrans.
- Kraftstoff et System : plus de champ, une phrase le dit.

Preuve : `src/__tests__/c2-einstellen-1223/profilziel-wirkt.test.js` (chaque but mesurable : valeur changée, effet, retour).
Lohn : ses buts restent fermés, comme hier.
