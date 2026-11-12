# CH13 — Frontière des données : la question au propriétaire (PLAN-SMART-1112)

M2.smart-f1, 12.11.2026. **Rien n'est retiré.** Ce document pose la question ; la décision appartient au propriétaire.

## La tension

- **V5 §15 réponse 4 (07.10)** : « aucun modèle » — Josan répond depuis les faits de la maison, sans modèle de langue.
- **27.10** : `src/modules/assistent/ki.js` appelle la fonction serveur `assistent-ki` (choix noté « Cloudflare Workers AI », « Répondre + proposer ») quand le moteur local ne comprend pas une phrase. Le texte part **pseudonymisé** (`src/lib/ki/pseudonym.js` : noms de personnes, chantiers, clients, adresses, téléphones, IBAN, montants → jetons). L'IA ne fait que **reformuler** ; la réponse vient toujours du Faktenraum avec les droits de l'usager, et l'écran dit « Verstanden als : … ».
- Aujourd'hui seul un 503/404 du serveur éteint l'appel (pour la session).

## Ce qui est prêt (sans rien changer par défaut)

Interrupteur `read_from["smart.kein_modell"]` (fiche `docs/schalter/smart-kein-modell.md`) :

| Valeur | Effet |
|---|---|
| absent / ≠ `"ein"` (**défaut**) | comme aujourd'hui : appel pseudonymisé possible. |
| `"ein"` | **aucun modèle** : `kiBereit()` faux, `kiUmschreiben` rend `null` sans pseudonymiser ni appeler ; l'assistant répond comme avant le 27.10 (moteur local, puis manuels, puis refus). |

Banc `src/modules/assistent/__tests__/kein-modell.test.js` : avec l'interrupteur, zéro appel ; sans, chaque corps envoyé est la sortie de `pseudonymisieren` (aucun nom en clair) ; dans `src/modules/assistent`, `supabase.functions` n'est appelé qu'en un seul endroit (`ki.js`).

Note sur le nom : le plan disait `smart.ki` avec « AUS = aucun appel ». Poser cela aurait **retiré l'appel dès la mise en ligne**, avant la décision. L'interrupteur est donc nommé dans le sens « retrait » (`smart.kein_modell`) : AUS = aujourd'hui, comme toutes les fiches de la maison.

## La question

1. **Garder** l'appel pseudonymisé (reformulation seulement) → rien à faire, l'interrupteur reste AUS.
2. **Revenir à « aucun modèle »** (V5 §15 r. 4) → A allume `smart.kein_modell` (une ligne SQL, retour en une ligne). Le retrait du code (`ki.js`, import App.jsx l.236) viendrait ensuite, par un PATCH séparé pour A.chef-uniques.
