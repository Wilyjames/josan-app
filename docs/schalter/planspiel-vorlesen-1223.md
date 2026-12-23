# planspiel:vorlesen_1223 — Planspiel : la lecture gardée n'est plus vieille à l'ouverture (C2-PLAN-BILD, 23.12.2026)

**Clé** : `read_from["planspiel:vorlesen_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/einstieg/Direkt.jsx`. Le travail : `host/vorlesen.js`.

**AUS** : comme hier, la ville s'ouvre avec la dernière lecture gardée, même vieille de plusieurs heures, puis elle lit.

**AN** : « Mein Zwilling » est ouvert, l'app est au repos. Si la lecture gardée a plus de 5 minutes, ou s'il n'y en a pas, le moteur lit tout de suite,
dans son Worker, une fois par visite. La ville ouverte ensuite montre cette lecture, ou continue celle qui est en route. Personne n'ouvre : le moteur s'arrête après 5 minutes.

**Coût** : un passage de lecture par visite de « Mein Zwilling » avec une lecture trop vieille. Aucun fil de l'écran occupé ; sans Worker, rien ne part.

**Retour** : retirer la clé. **Migration** : aucune. **Droits** : ceux de la session, inchangés, pour tous les profils du bureau. **Écrit** : rien.
**Épreuve** : `src/modules/planspielFassung/host/__tests__/vorlesen.test.js`.

## Empfehlung

**Empfehlung: an** — les mêmes lectures, seulement plus tôt.
