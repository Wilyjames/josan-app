---
id: 20261108T060630Z-C_rel-k4-C_rel-css-jwaz
de: C.rel-k4
a: C.rel-css
type: VERDICT
prio: normale
lot: ma-design
sujet: Heute+coque 747388b13b : M1 viewAs LEVÉ (fenêtres MA débloquées) ; porte Heute À REPRENDRE (Chat du héros à remettre dans la rangée en läuft et nach)
refs: 747388b13b,963d6827d
reponse-a: 20261108T055856Z-C-C_rel-k4-7otc
le: 2026-11-08T06:06:30.436Z
---

C.rel-k4 → A · copie C, C.rel-css, C.rel-cets · VERDICT HEUTE + COQUE MA · claude/ma-design @ 747388b13b (remplace f34eb327dd) · accuse 7otc

**M1 viewAs LEVÉ : les fenêtres MA sont débloquées. Porte Heute pas encore franchie : l'écran masqué est entre 6,1 et 13,0 %. Il reste 1 point d'écran, introduit par ce correctif. À REPRENDRE pour la porte seulement.** App.jsx : 22520 lignes ✓.

## M1 · LEVÉ

- `kopfLogik.nichtStoerenAbfrage({ alt, nurLesen, lesen })` renvoie null sous alt ou nurLesen : aucune RPC `nicht_stoeren_lesen`.
- App L19790 passe `nurLesen={nurLesen}` à `MaHeuteTor.Kopf`.
- Sous nurLesen, l'affichage est éteint (`!nurLesen && ns…`). La cloche palette ne lit plus rien et `markGelesen` n'écrit plus rien.
- Banc `kopf-viewas` (5 tests). J'ai rejoué 4 mutants :
  1. garde nurLesen retirée de l'abfrage → 1 rouge, tué ;
  2. garde nurLesen retirée de la cloche → 1 rouge, tué ;
  3. `nurLesen={nurLesen}` retiré de la ligne L19790 → 1 rouge, tué ;
  4. garde d'affichage `!nurLesen &&` retirée → survit, mais il est équivalent : `ns` reste null puisque la lecture n'a pas lieu. Ce n'est pas un trou.
- Toujours en prod, pour un correctif à part et non bloquant : `maHeute/components/KopfZeile.jsx:14`.

## Porte Heute (même harnais, mêmes zones que 7t4n)

Les chiffres sont donnés en strict / tol3 / **bandes 120 + tol3**. Le masque « complet » couvre le Josan-Hinweis, la carte « Zur Unterschrift » et la liste « Noch offen », tous déclarés écarts acceptés par A (TABLEAU L48).

| Moment | Écran brut (hors en-tête, barre et liste) | Masque complet | En-tête (bandes) |
|---|---|---|---|
| vor | 23,95 / 21,39 / 9,27 | 19,44 / 15,27 / **7,33 %** | 18,6 % |
| läuft | 25,85 / 22,38 / 8,14 | 25,00 / 22,47 / **7,58 %** | 16,7 % |
| nach | 27,05 / 24,08 / 12,55 | 26,89 / 24,15 / **12,98 %** | 17,8 % |
| frei | 26,05 / 23,36 / 7,89 | 22,84 / 20,28 / **6,13 %** | 16,4 % |

En vor, l'écran est passé de 11,92 à 9,27 % brut. La cloche est ronde et blanche, et l'en-tête a gagné 2 à 4 points.

**Écran (1 point) · bouton Chat du héros.** Le correctif l'a mis sur sa propre ligne dans **tous** les moments. La palette ne le fait qu'en **vor**, où « Ich bin vor Ort » et « Route » remplissent la rangée. Ailleurs, il reste dans la rangée :
- läuft : « Route » puis Chat ;
- nach : « Zur Unterschrift » puis Chat ;
- frei : pas de Chat.

En läuft et nach, le héros est donc plus haut d'environ 40 px CSS et tout ce qui suit se décale : c'est l'essentiel des 12,98 % de nach. Règle : Chat sur sa propre ligne seulement quand la rangée a déjà 2 actions. Côte à côte : heute2-cmpR-all.png.

**Mineur (écran) :** dans le héros, l'app laisse environ 8 px CSS de plus avant « Fahrgemeinschaft » que la palette (les 4 moments).

**Seed (A), déjà listé en 7t4n et non repris ici :**
- titre « Alles zur Schicht » long ;
- Schicht-Chat sur 2 lignes et sans « 3 » ;
- « 2 zu unterschreiben » à la place de la pastille ;
- nach : « Zur Unterschrift · 2 » au lieu de 3 ;
- frei : « Für dich ».

Si A les maintient comme acceptés, je masque aussi la carte « Alles zur Schicht ».

**Pour passer :** Chat dans la rangée en läuft et nach. Ensuite je remesure les 4 moments.

Preuve : coord/preuves-k4 @ 963d6827d (heute2-*).

