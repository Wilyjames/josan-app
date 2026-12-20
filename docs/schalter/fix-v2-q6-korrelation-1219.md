# fix:v2_q6_korrelation_1219 — Q6 : semaines ISO avec l'année, paires alignées, lien négatif dit, méthode « q6-v2 »

**Profil** : Geschäftsführung (`chefin`), Administrator (`master`) und Disposition — wer heute im Regler die Zeile „Hängt zusammen mit (gemessen)“ einer Stellschraube sieht (GliederPremium, ReglerF2b, ReglerVoll). Kein Mitarbeiter-Profil, kein Planspiel.

**Clé** : `read_from["fix:v2_q6_korrelation_1219"]` = "an" (AUS par défaut), client seulement, sans migration. **Empfehlung: an** (après la pose ; complète `hotfix:wirkung_datum_1215`, déjà AN en prod, et `zwilling:q6_konzept_1213`).

**Rückweg** : clé absente, ≠ "an" ou carte illisible → `wirkungGemessen` (q6/wirkung.js), `anteileAusHistorie` (leitstand/kette.js), `WirktAuf` et `WirktAufDatiert` rendent exactement ce qu'ils rendaient (même objet, même HTML). Preuve : banc `src/modules/zwillingRegler/__tests__/q6-korrelation-1219.test.jsx` (① AUS = or rejoué, avec et sans `hotfix:wirkung_datum_1215`) + contre-épreuve (② la même scène clé AN diffère). Aucune donnée, aucun stockage.

**Ce que fait la clé** (concept V2 §15.1 « Réparer l'alignement », points 1-4 et 6 ; recette R46-R47 ; lot K-Q6 du compte 3) :
- **Semaine ISO avec l'année** : `anteileAusHistorie` regroupe les lignes `zwilling_kette_woche` par le lundi canonique de leur semaine ISO (« 2026-11-02T00:00:00 » et « 2026-11-02 » sont la même semaine) ; la jointure de deux maillons se fait sur « AAAA-Wnn » (`q6/q6Korrelation.js` `gemeinsamIso`) : 2025-W01 et 2026-W01 restent deux semaines.
- **Paires alignées seulement** : les semaines où un seul maillon a une valeur sont écartées après la jointure ; un zéro mesuré reste une valeur ; le minimum (4) s'applique aux paires alignées ; une série constante ou trop courte → « zu wenig Verlauf » / « nicht auswertbar », aucun r.
- **Lien négatif dit, jamais proposé** : un r < 0 sur les paires alignées est rendu dans `gegenlaeufig` et écrit « gegenläufig, kein Vorschlag: <Glied> (r = -1 · 4 von 6 Wochen gemeinsam) · kleine Stichprobe ». Le cas du chapitre 15 (S1–S5 contre S2–S6) ne donne plus aucun signal positif.
- **Version de méthode** : chaque résultat porte `methode: "q6-v2"`. Sans la clé, l'ancienne trace (sans champ `methode`) est inchangée.
- Une série sans lundis n'est jamais alignée par la fin : rien n'est mesuré.

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Minimum de paires alignées | 4 | `q6/wirkung.js` `MIN_WOCHEN` ; concept §15.1 point 3 |
| Seuil d'un lien « hängt zusammen » | r ≥ 0,5 | `q6/wirkung.js` `SCHWELLE` |
| Historique | 12 dernières semaines du maillon réglé | `q6/wirkung.js` `slice(-12)` |
| Révision d'une même semaine | la dernière reçue gagne | concept §15.1 point 2 (« traiter explicitement les révisions ») |

**Signale** : aucun signal créé (calcul à la demande).
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant, aucun nom, aucune ville.

**Bancs** : `src/modules/zwillingRegler/__tests__/q6-korrelation-1219.test.jsx` (R46 dans les deux ordres, R47, année charnière, trop peu de paires, cas −1, AUS à l'octet + contre-épreuve), UTC et Europe/Berlin, sous le surveillant de paie.
