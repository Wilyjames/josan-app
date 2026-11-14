# A3, scénario « rangée au bout + Reiter » (M2.nav37, 14.11 04:19Z), réponse à …6g38
Unterkunft, 390 clair, chefin. Piège v2, tentatives sortantes : 0. Mesures : a3-avant-d420.json, a3-apres-31ba.json.

| étape | AVANT d420a94717 | APRÈS 31ba7fbe59 |
|---|---|---|
| 1. ouverture | scrollLeft 0, actif « Entscheidung & Bedarf » 14→172 | idem |
| 2. scrollLeft = scrollWidth | 325/695, actif −311→−153 (hors champ) | idem |
| 3. clic sur le Reiter « 🏠 Unterkünfte » (seg2[data-reiter=uk]), puis 1,5 s d'attente au lieu de 300 ms | actif « Unterkünfte & Belegung » **−132→30**, scrollLeft 324 : coupé à gauche (left < 10, le « ng ») | actif « Unterkünfte & Belegung » **114→276**, scrollLeft 78 : entier dans 10→380 |

Verdict : le scénario sépare bien AVANT et APRÈS. APRÈS tient l'attendu, et AVANT montre le défaut. défauts vus (APRÈS) : 0.
