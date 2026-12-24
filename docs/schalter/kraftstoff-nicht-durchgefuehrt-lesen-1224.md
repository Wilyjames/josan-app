# kraftstoff:nicht_durchgefuehrt_lesen_1224 — der Leitstand liest, dass eine Schicht nicht durchgeführt wurde

**Clé** : `read_from["kraftstoff:nicht_durchgefuehrt_lesen_1224"] = "an"` — **livrée AUS** (absente). Lue par `src/modules/kraftstoff/nichtDurchgefuehrt1224.js`, pour le Kraftstoff-Leitstand (onglet Rückzahlungen) et pour les questions à Josan sur le carburant.

**Profil** : qui voit déjà le Leitstand ou reçoit déjà ces réponses. Aucun droit changé.

**Le cas** : une Schicht est constatée « nicht durchgeführt » et son avance de carburant est déjà versée. Le constat s'écrit sous `st`, avec le nom normalisé ; le Leitstand le cherchait sous `status`, avec le nom du plan. Il ne le trouvait donc jamais : aucune Rückzahlung proposée.

**Ce que fait la clé** : la même lecture que la Durchführung (`statusVon`). Le cas paraît dans « Rückzahlungen ». Si la Durchführung n'a pas pu être lue, l'écran et Josan le disent, au lieu de « alles sauber ».

**Ce qui ne change pas** : rien ne s'écrit et rien n'est réclamé tout seul ; « Rückzahlung anfordern » reste un geste humain. Deux personnes du même nom : seule la ligne constatée compte.

**Effet à l'allumage** : des cas anciens peuvent paraître d'un coup. Compter avant (nombres seulement).

**Rückweg** : « aus » ou absente → la lecture d'aujourd'hui.

**Empfehlung: an**, après le compte des cas anciens.

**Banc** : `src/modules/kraftstoff/__tests__/nicht-durchgefuehrt-lesen-1224.test.jsx`.
