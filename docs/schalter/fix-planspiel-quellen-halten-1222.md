# fix:planspiel_quellen_halten_1222

**Clé** : `read_from["fix:planspiel_quellen_halten_1222"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture, aucune fonction serveur neuve, aucun droit élargi.
**Profil** : tout profil qui ouvre le Planspiel (concept:planspiel_1215 AN).
**Rückweg** : clé absente, illisible ou ≠ "an" → `host/quellen.js` lit exactement comme hier et rien n'est posé sous la ville. SQL : `update public.app_config set value = value - 'fix:planspiel_quellen_halten_1222' where key = 'read_from';`

**Pourquoi** (lu dans le code, h90) : dans `quellenLesen`, une lecture tombée valait `null` sans motif ni nouvel essai ; toutes les lectures étaient attendues ensemble, une seule lente retenait la ville entière ; une relecture complète tombée (droits changés, canal revenu, après un « Ja ») remplaçait une bonne valeur par « nicht gelesen ». Le Leitstand est un objet même quand ses parties sont tombées : `weeks: null` passait pour une lecture réussie.

**Ce que la clé fait** (`host/plan1222/quellen/halten.js`) :
- au plus 12 s d'attente par source ; une réponse plus tardive entre quand même dans la ville, seule ;
- un nouvel essai après 0,6 s, puis 5 s, 20 s, 60 s, 180 s en arrière-plan, seulement ville à l'écran et onglet visible (6 appels au plus par source en panne) ;
- la dernière valeur bonne reste avec SON heure (même compte, même profil, même jour ; mémoire de l'onglet seulement). Un refus de droit n'est ni réessayé ni couvert par une valeur gardée ;
- le Leitstand est tenu partie par partie, le Wochenplan semaine par semaine ; une copie de l'appareil rendue après une lecture tombée n'est plus datée d'aujourd'hui ;
- sous la ville, une ligne « Quellen » : somme fermée, détail ouvert avec cinq mots distincts (« gelesen », « noch nichts erfasst », « Stand von … », « kein Recht », « nicht gelesen »), le motif, et « Neu lesen ». `PL_APP.quellenStand()` rend le même état aux autres fenêtres.

**Fichiers** : `host/plan1222/quellen/{halten,warum,anlegen,leisteText,leisteHost}.js` et `leiste.jsx` (neufs), `host/quellen.js`, `host/appDaten.jsx`. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `host/plan1222/quellen/__tests__/` (UTC et Europe/Berlin) ; app montée : `scripts/c2-plan-quellen/app.mjs` (monde inventé ; toutes les lectures en 503 puis la panne finit) — GF : AUS 14 sources vides, et elles le restent après la panne ; AN 0 vide, et la ville se remet seule.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an.**
