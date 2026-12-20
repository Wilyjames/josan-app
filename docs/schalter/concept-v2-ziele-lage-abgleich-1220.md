# concept:v2_ziele_lage_abgleich_1220 — V2 · Ziele « Mit Lage abgleichen » : Durchgang, Zielabstand und festgestellter Verlust getrennt (concept §2.1, l. 136)

**Clé** : `read_from["concept:v2_ziele_lage_abgleich_1220"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/modules/v2/ansicht/zwilling/zieleLageAbgleich1220.js` (`zieleLageAbgleichAn`). **Empfehlung: aus** tant que l'hôte
(Zwilling-Steuerung, `concept:v2_steuerung_echt_1219` / `concept:v2_ecran_steuerung_1218`) reste OFF par décision : c'est
le moteur seul, aucun écran ne l'appelle aujourd'hui. À allumer avec l'hôte.

**Profil** : kein Bildschirm — reiner Motor (später: Geschäftsführung, Administrator in der Zwilling-Steuerung · Ziele).

**Ce que fait la clé (AN)** : `zieleLageAbgleich(ziele, lage)` compare les deux chaînes déjà lues (Ziele et Lage), maillon
par maillon (1 Beauftragt … 5 Nachweis ; le maillon 6, paie, n'est jamais lu), avec UNE règle de valeur (heures wirksam
d'un maillon mesuré ; sinon « nicht gemessen », jamais 0). Périodes différentes → l'écart est dit « anderer Zeitraum » ;
même période → « zu klären ». Pour Ziele, trois grandeurs séparées (`dreiGroessen`) : Durchgang (part du maillon
précédent), Zielabstand (Ist + noch offen − Soll, seulement avec un Soll réglé), Verlust festgestellt (heures perdues d'un
maillon mesuré) ; « noch offen » est montré à part : « kein Verlust ». Dates TT.MM.JJJJ, heures « Std. ».

**Rückweg** : clé absente ou ≠ "an" → `zieleLageAbgleich` rend null ; aucun fichier de l'app ne l'importe : l'app est
identique à l'octet. Rien n'est écrit ni lu en base : aucune donnée, aucune migration.

Lohn/Projekte : manuell, auf Wunsch des Chefs — le maillon de paie n'est jamais lu, aucun projet.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur. Le Soll par maillon vient de l'appelant (réglage existant de Ziele).

## Preuve
`src/modules/v2/ansicht/zwilling/__tests__/ziele-lage-abgleich-1220.test.js` (UTC et Europe/Berlin).
