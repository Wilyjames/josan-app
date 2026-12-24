# zwilling:ruhe_1224 — la ville calme : moins d'informations à la fois (ordre du Chef, 24.12.2026, 14:32)

**Clé** : `read_from["zwilling:ruhe_1224"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/ruheMarke.js`, appelée par l'hôte de la ville ; la page (`public/planspiel-fassung/`) lit la marque de session `josan-planspiel-ruhe-an`.
**Profil** : tous ceux qui voient la ville aujourd'hui. Aucun droit élargi. **Migration** : aucune. Rien n'est écrit en base.
**Retour / Rückweg** : clé absente ou ≠ "an" → la page d'aujourd'hui. SQL : `update public.app_config set value = value - 'zwilling:ruhe_1224' where key = 'read_from';`

## Ce qu'elle change
- Téléphone et tablette (jusqu'à 950) : la ville prend près de la moitié de l'écran ; une feuille en bas à trois hauteurs (phrase, cas, tout) ; une seule recherche, qui demande aussi à Josan et qui écoute ; un menu « Mehr » ; aucune bulle sur la carte.
- Ordinateur : les neuf questions en une ligne basse, les noms utiles seulement sur la ville, la ligne du temps fine, le cas le plus pressant d'abord.

## Ce qu'elle ne change pas
- Aucune fonction ne part : chaque geste reste à deux clics au plus. Mêmes chiffres, mêmes calculs, mêmes droits, même menu et même navigation de l'app.

**Dépend de** : la page `/planspiel-fassung/` rebâtie avec `ruhe-grund.js`. Avec une page plus ancienne, la clé ne fait rien.

**Empfehlung: aus** — jusqu'au contrôle sur un vrai téléphone et à 1440.
