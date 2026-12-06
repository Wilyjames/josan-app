# P8-netz-libelles-alt-fusionne 3085de1ca1

- `p8/netz-libelles-alt-1206` @ **3085de1ca1** (poussée en avance rapide depuis 27b1e4e7df).
- Delta : la seule fusion de `m3/registres-pose-1206` @baa00c0dff, dans un commit à part (D67), sans conflit. Elle apporte `src/lib/echtzeitKarte.js` régénéré par W2 et `perf-0511/diagnose-register-projektion-lecteurs`. **La prod baa00c0dff est contenue.** Les commits ① à ④ et les témoins sont inchangés.
- `node scripts/echtzeit-karte.mjs --check` : « echtzeitKarte.js aktuell ». Aucune régénération nécessaire, donc pas de commit.
- lauf4 par ses générateurs : seul l'horodatage change, donc pas de commit. `kontrollen --pruefen` à 0.
- Bancs légers du lot, en UTC puis Berlin : 273 verts, 1 sauté (déjà sauté), 0 rouge, dans les deux fuseaux. Fichiers : m10-t15bis, m10-t15, t45-client, t45-schirm-rendu, signal-kanal-karte, verbindungen-sicht, netz-vorschlaege, v4-g2, w2-datenschicht, echtzeit-karte-chat-bilanz, diagnose-register-projektion-lecteurs. **w2-datenschicht est désormais vert.**
- Textes neufs (« Rechnung eingegangen », « Auslagen beantragt ») : validés par M3 à 11:12Z.
