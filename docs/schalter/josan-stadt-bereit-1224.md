# josan:stadt_bereit_1224 — Josan prend la ville déjà lue (SRV2, 24.12.2026)

**Clé** : `read_from["josan:stadt_bereit_1224"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspielFassung/josan/bereit.js`.

**AUS** : comme hier. À chaque question sur la ville, Josan montre la lecture gardée puis relit tout lui-même, même si la ville vient d'être lue.

**AN** :
1. Le moteur de la ville est encore là pour ce compte (préparée au repos, ou quittée il y a moins de 5 minutes) et la sonnette du serveur est branchée : Josan prend SA lecture. Aucune demande de plus.
   Quelque chose a changé entre-temps : le moteur relit seulement cela, puis Josan répond. Plus de 8 s, sonnette coupée ou autre compte : Josan lit lui-même, comme hier.
2. La lecture gardée de ce compte a plus de 30 minutes : elle est refaite une fois par session, app visible et au repos (avec `planspiel:vorbereiten_1224`).

**Coût** : une lecture de la ville par session de bureau quand la lecture gardée est vieille ; en face, une relecture complète de moins par question posée dans les 5 minutes.
**Écrit** : seulement la lecture gardée de CE compte, par la fonction existante `planspiel_fassung_ablegen`. **Migration** : aucune. **Droits** : ceux de la session ; mêmes blocs et même filtre des montants que la lecture gardée.
**Retour** : retirer la clé.
**Épreuve** : `src/modules/planspielFassung/josan/__tests__/bereit.test.js` ; mesure : `scripts/srv2-schnell/josan-erste.mjs`.

## Empfehlung

**Empfehlung: an** — Josan antwortet mit der eben gelesenen Stadt, statt alles noch einmal zu lesen.
