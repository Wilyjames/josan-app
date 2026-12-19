# concept:v2_ziel_haus_1219 — V2 · Jumeau inversé mit den Regeln des Hauses (concept 8.1)

**Profil** : jedes Büro-Profil, das die Zwilling-Steuerung › Szenarien sieht (Abwägung „Kosten vor Reserve“, Strategie 30/90 der Geschäftsführung, Inverse auf dem echten Plan); kein eigenes Recht, kein Mitarbeiter-Profil.

**Livrée : AUS. Empfehlung: an** (après la pose, par la COORDINATION 1). Clé `read_from["concept:v2_ziel_haus_1219"] = "an"`, client seulement.
Lue par `src/modules/v2/ansicht/haus/hausSchalter.js` (`zielHausAn`, `sucheFuer`). AUS, absente, illisible ou autre valeur :
`sucheFuer()` rend `zielSuche` (ziel/varianten.js) LUI-MÊME → app identique à l'octet.

**Rückweg** : clé absente ou ≠ "an" → `sucheFuer()` rend `zielSuche` lui-même : app identique à l'octet. Rien n'est écrit (aucune donnée, aucune migration dans ce lot).

## Ce que la clé couvre

Le banc croisé direct ↔ inversé (C2-FRISTEN-FRAGIL, `ziel/__tests__/kreuz-8-1-1219.test.js`) a trouvé l'écart : sans
`zustand.regeln`, le jumeau inversé prenait un repos de 0 min, le calcul direct (R-B, `personal/motor.js`) 11 Std. → 21
variantes sur 400 mondes proposées par l'inversé et refusées par le direct. La correction `zielSucheHaus` / `hausZustand`
(`ziel/hausregeln.js`, clé concept:v2_fristen_fragil_1219) existait sans appelant. Cette clé la branche :

- **Écrans** (lisent la clé) : `ansicht/choix/choixWelt.js` `abwaegungTafel`, `ansicht/inverse/strategieWelt.js`
  `strategieTafel`, `ansicht/inverse/reelWelt.js` `zielEcht` et `strategieReal`. Clé AN : `zielSucheHaus`.
- **Moteurs purs** (ne lisent aucune clé, règle de pureté de ziel/) : `ziel/strategie.js` `strategieVergleich`,
  `ziel/gewinn.js` `gewinnRechnen`, `ziel/rahmen.js` `erwerbWirkung`, `ziel/probe.js` `belastungsprobe`,
  `versprechen/versprechen.js` `belegteEntlastung` reçoivent la recherche en option `suche` (défaut `zielSuche`). Aucun écran
  ne les appelle encore ; un futur appelant passe `suche: sucheFuer()`.
- Données réelles : `ziel/lesen/realZustand.js` passe déjà `regeln.ruheMinuten` → `hausZustand` garde la règle donnée,
  le résultat sur le plan réel ne change pas.

## Valeurs par défaut posées (sources)

| Valeur | Défaut | Source |
|---|---|---|
| Ruhezeit du jumeau inversé, si l'état n'en porte pas | 660 Min. (11 Std.) | `personal/motor.js` `RUHE_STANDARD` = ARBZG_MINUTEN.ruhe |
| Règle donnée par l'état (même 0) | gardée telle quelle | `ziel/hausregeln.js` `hausZustand` |

**Signale** : aucun signal créé (calcul à la demande).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les projets, Aufträge, Nachträge
ou Angebote. Aucun montant, aucun nom, aucun motif d'absence, aucune ville.

## Rückweg

Clé absente ou ≠ « an » → `sucheFuer()` = `zielSuche`, chaque appelant calcule comme avant (banc : JSON identique). Aucune
donnée écrite, aucune migration. Retrait complet : supprimer `src/modules/v2/ansicht/haus/`, rendre aux appelants leur
`zielSuche(` direct (retirer l'option `suche`), et remettre `toEqual([])` dans le banc kreuz-8-1-1219 (importeurs de hausregeln).

## Preuves

- `src/modules/v2/ansicht/haus/__tests__/ziel-haus-1219.test.js` (concept 8.1 ; AUS = même sortie à l'octet ; AN = 0 variante
  refusée par le calcul direct sur les 400 mondes du banc kreuz-8-1-1219 ; branchement de chaque appelant).
- `src/modules/v2/ansicht/haus/__tests__/fragilitaet-fahrzeug-1219.test.js` (écart documenté, moteur resilienz non modifié).

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**À allumer avec** : `concept:v2_echte_daten_1217` ; `concept:v2_banc_croise_1219` la remplace si elle est AN.
