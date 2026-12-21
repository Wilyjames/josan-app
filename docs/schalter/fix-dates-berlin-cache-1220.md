# fix:dates_berlin_cache_1220 — Heure murale de Berlin sans Intl à chaque appel (n°123/124, « l'app est devenue lente »)

**Clé** : `read_from["fix:dates_berlin_cache_1220"] = "an"` — livrée AUS (absente). Aucune ligne dans `src/modules/v2/pilot/plan.js` (clé fix:).

**Profil** : tous (code commun, `src/lib/dates.js`). Rien de visible : mêmes valeurs, plus vite.

**Rückweg** : clé ≠ "an" (absente, « aus », « AN », « 1 », illisible) → `berlinTeile` est le code d'hier (Intl `formatToParts` à chaque appel).
`update public.app_config set value = value - 'fix:dates_berlin_cache_1220' where key = 'read_from';` — effet au plus 1 s après le rechargement de la carte.

## Pourquoi
Profil CPU du Leitstand (scène de 160 personnes, P-INNEN-WOCHE-BAU) : `berlinTeile` = 980 ms en propre ; `Intl.DateTimeFormat#formatToParts`
à CHAQUE appel, deux fois par `berlinInstant` (deux passes de `berlinOffsetMs`). Appelants chauds : `minutenSeitBasis` ← `netMinutes`,
`schichtEnde` ← `premiumSchichten`. Tâche longue de 1 135 ms à l'ouverture du Leitstand.

## Ce que fait la clé AN
- Le formateur était déjà unique (`BERLIN_TEILE_FMT`, créé une fois) : le coût est l'appel `formatToParts` lui-même.
- Le décalage de Berlin est gardé par **heure UTC** : Berlin bascule à 01:00 UTC pile (dernier dimanche de mars et d'octobre), donc le décalage
  est constant dans chaque heure UTC. Un appel Intl par heure UTC vue (puffer borné à 50 000 heures, vidé quand plein).
- L'heure murale = getters UTC de (instant + décalage) : mêmes six nombres, même objet, même ordre de clés.
- Hors 1981-01-01 – 2099-12-31 (UTC) : le chemin d'hier (anciennes règles de fuseau, dates extrêmes).
- `berlinInstant` et `berlinOffsetMs` passent par `berlinTeile` : ils en profitent sans changement.
- **Lecture de la clé** : la carte des interrupteurs se charge APRÈS le module, et `backendFlag.readFromKarte` recopie la carte à chaque appel :
  la clé est donc relue **au plus une fois par seconde** (`Date.now()`), pas à chaque appel. Écart déclaré (la consigne proposait « une fois au chargement » :
  à ce moment la carte est encore vide).
- Aucun fichier de paie touché ; `dates.js` n'est pas classé paie par la garde (`istPaie` = false). Les appelants (dont le module de semaine) en profitent sans changement.

## Preuves
- Banc `src/lib/__tests__/dates-berlin-cache-1220.test.js` (UTC et Europe/Berlin) : AN = AUS à l'identique sur 120 000 instants tirés 2024–2028
  (graine fixe) + 10 000 sur 1975–2110, sur plus de 1 000 cas limites (bascules 2024–2028 à la milliseconde près, minuits UTC et de Berlin, fins
  d'année, bornes de la plage, hors plage, illisibles, chaînes et nombres), et `berlinInstant` sur 20 000 heures murales tirées + heures absentes et
  doubles ; la clé lue une fois pour 1 000 appels ; valeurs ≠ « an » et lecteur qui jette = AUS.
- Mesure (node, 200 000 appels) : `berlinTeile` AUS ≈ 560–820 ms, AN ≈ 56–92 ms (×9 à ×10) ; `berlinInstant` ×8 à ×10.

**Empfehlung: an** — aucune valeur ne change. **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom.

## Fichiers
`src/lib/dates.js` (berlinTeile + 1 import de `schalterKarte.js`, qui n'importe rien : aucun cycle), banc neuf.

## Standardwerte
Aucune valeur à régler.
