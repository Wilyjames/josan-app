# zwilling:nach_planspiel_1223 — les écrans du Zwilling refaits d'après le nouveau Planspiel (compte 4, 23.12.2026)

**Clé** : `read_from["zwilling:nach_planspiel_1223"] = "an"` — **livrée AUS** (absente). Lue par `src/modules/zwillingNeu/kern/schalter.js` (`zwillingNeuAn()`), nulle part ailleurs.
**Profil** : tous (15 profils du bureau et le Mitarbeiter), chacun avec ses droits d'aujourd'hui. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → les écrans d'hier, exactement. SQL : `update public.app_config set value = value - 'zwilling:nach_planspiel_1223' where key = 'read_from';`

## Ce qu'elle change
Mein digitaler Zwilling, Zwilling-Steuerung, Entscheidungen et Abläufe prennent les couleurs et les cartes du nouveau Planspiel et lisent la même liste « Was jetzt bei dir liegt » (`wasLiegtBei`, `src/modules/zwillingNeu/kern/liste.js`). Chaque écran a son lot ; ce fichier décrit la clé commune.

## Règles de la liste
- Mêmes cas et même nombre que la liste du profil dans le Planspiel et dans la Lage.
- Ce qui n'est pas lu est nommé dans `nichtGelesen`, jamais compté 0.
- Lecture seule. La paie d'une personne n'est ni lue ni montrée : seulement un nombre.

**Empfehlung: an** — après la réception (C4-ABNAHME-3).

Bancs : `src/modules/zwillingNeu/kern/__tests__/` (UTC et Europe/Berlin).
