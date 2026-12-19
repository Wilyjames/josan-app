# `perf:zwilling_vorrang_1219` — « Mein digitaler Zwilling » passe devant la vague du démarrage (V2-MZ)

Ordre du Chef (19.12.2026) : « Zwilling ultra rapide ». Clé client `read_from["perf:zwilling_vorrang_1219"]`.
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS : chaque appel va au fetch d'origine, tel quel.
Lue par `src/lib/vorrang1219.js` (`vorrangAn`), installée une fois par `src/main.jsx` (`vorrangInstallieren`).

**Empfehlung: an** — rien n'est écrit, lu en plus ni affecté ; mêmes requêtes, mêmes droits, même écran ; seul l'ordre de départ change.

**Profil** : jedes Profil mit „Mein digitaler Zwilling“ (Büro). **Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue.

## Le défaut (mesuré par P, etat/P.md)
Ouvert dès le menu, l'écran attend 9,4–9,6 s : sa lecture `tagesbericht_mein_zwilling_lesen` fait la queue derrière toutes
les lectures du démarrage, déjà confiées au navigateur (6 connexions par hôte en HTTP/1.1). Une requête confiée au
navigateur ne se rattrape plus.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| chaque fetch part aussitôt vers le navigateur | les lectures ordinaires vers Supabase passent par une file à l'app, au plus 6 en vol (12 dès qu'une réponse de l'hôte est venue en HTTP/2 ou 3) |
| la lecture de Mein Zwilling attend la fin de la vague | `tagesbericht_mein_zwilling_lesen`, `zwilling_mein_zwilling_profil_lesen`, `zwilling_mein_zwilling_spiegeln` et l'auth partent tout de suite |

Garde-fous : l'ordre d'arrivée est gardé ; une place est rendue après 10 s même si la réponse traîne ; une requête
annulée pendant l'attente sort de la file (AbortError) sans partir ; tout ce qui ne va pas vers Supabase est intact.
Aucune ligne de `src/supabase.js` n'est changée (il relit `globalThis.fetch` à chaque requête). `MeinZwilling.jsx` n'est pas touché.

Allumer : `read_from["perf:zwilling_vorrang_1219"] = "an"`. **Rückweg** : la remettre à « aus » (ou l'ôter) ; effet à la requête suivante.

## Banc
`src/lib/__tests__/zwilling-vorrang-1219.test.js` : faux réseau déterministe (6 connexions ou HTTP/2, 600 ms par réponse),
vague de 60 lectures puis l'écran. AUS : même objet rendu, mêmes arguments, synchrone ; l'écran finit après 10 tours.
AN : l'écran finit au 1er tour libre ; la vague entière, dans l'ordre, pas plus lente. Annulation, frist, hors Supabase, auth.
