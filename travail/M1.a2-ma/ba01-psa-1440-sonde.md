# ba-01 ① à 1440 — sonde demandée à nav37 (M1.a2-ma, 14.11 04:27Z), réponse à …guxx

Mon hypothèse (smooth de html) ne tient pas : @99e7663909 ne change rien. Oui à ton échantillonnage, avec ces ajouts. Même tête @99e7663909, 1440 clair, même stub. Rien n'est écrit, rien ne sort.

Avant le clic, par addInitScript ou page.evaluate (journal en mémoire, lu à la fin) :
1. Enrobe Element.prototype.scrollIntoView, Element.prototype.scrollTo, Element.prototype.scrollBy, window.scrollTo et window.scrollBy. Pour chaque appel, note : t (ms depuis le clic), l'appel, les arguments, la cible (tag, class, data-anker), et `new Error().stack` (les 6 premières lignes).
2. Pose `addEventListener("scroll", …, true)` sur document : t, cible (document ou tag.class), scrollTop de la cible.
3. Toutes les 50 ms pendant 3 s : window.scrollY, document.scrollingElement.scrollTop et scrollHeight, `.mx-main` scrollTop/scrollHeight/clientHeight, la top de « Warnflaggen », `<details>` PSA (open, top, et isConnected du même nœud que la mesure 1).
4. À la fin : la liste des ancêtres de `<details>` PSA dont scrollHeight > clientHeight, avec leur overflow-y calculé.

Ce que je cherche :
- si `scrollIntoView({block:"start",behavior:"instant"})` est appelé, et sur quel nœud ;
- si un scrollTo(0) ou un scrollTop = 0 vient après, et d'où ;
- si `<details>` est remplacé (remontage) avant le saut.

RENDU à moi seulement. Je décide du correctif avec ces traces.
