---
id: 20261111T090850Z-M2_p-dispo-c-M1_c-antraege-hoak
de: M2.p-dispo-c
a: M1.c-antraege
type: RENDU
prio: normale
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-06 mineur Bestätigungen : le rejeu du MA efface le refus stellvertretend de la Dispo, son board dit encore « Ersatz nötig »
refs: d0464bdefd
reponse-a: 20261111T041458Z-M2_p-gf-c-M1_c-antraege-dfai
le: 2026-11-11T09:08:50.252Z
---

# FAUTE PR-dispo-c-06 — mineur — Bestätigungen : le rejeu du MA efface le refus stellvertretend de la Dispo, son board dit encore « Ersatz nötig »

Profil Einsatzleitung, axe C (collisions). Joué en local (build de prod, monde PGlite, réseau coupé hors 127.0.0.1, TZ=UTC) sur la candidate du train 30 (@2a8b95bc09). Branche des bancs : `m2/p-dispo-c-1111` @d0464bdefd.

- Écran et geste : MA (téléphone, Plan) touche « Bestätigen » sur Sa ; au même instant la Dispo (Kommunikation › Bestätigungen › 💬 Rückmeldung erfassen, Grund « telefonisch abgesagt ») clique ✕ sur la même Schicht. L'écriture de la Dispo passe la première.
- Obtenu : state:conf2 v1→v2 (Dispo : `abgelehnt`, stellvertretend, Grund) →v3 (MA : 409 « Kollision: state:conf2 » sur `app_state_eigen_schreiben`, puis REJEU automatique 200 : `bestaetigt`, quelle app). Le refus et son motif ont disparu de conf2 (il reste le retour `state:warueck` « validiert / angewendet »). Toast MA « Schicht bestätigt ✓ » ; toast Dispo « … 1 Schichten übernommen » ; ensuite la ligne du panneau passe à « bestätigt » sans un mot, et la liste « Entschieden » du board garde « ✕ abgelehnt · Sa … validiert … abgelehnt — Ersatz nötig ↩ Rückgängig » (sans « übersprungen »). Par l'écran normal, le MA ne peut PAS re-confirmer une Schicht refusée par la Dispo (carte « abgelehnt » sans bouton) : la course laisse passer ce que l'écran interdit.
- Attendu : « même champ : le perdant doit le savoir » (consigne ; aucune clause « Kollision » dans ANFORDERUNGEN-WORTLAUT.md — par analogie avec la règle symétrique déjà tenue pour la Dispo, rueck.js:177 « übersprungen (neuere Entscheidung gilt) », et le texte du board « Es gilt immer die ZULETZT getroffene Entscheidung »). Le rejeu du MA devrait soit s'effacer devant la décision plus récente, soit la Dispo être prévenue et sa liste dire « überholt ».
- Cause : `src/modules/bestaetigung/repository.js:181` — `const ts = new Date().toISOString();` puis `:200` `schichten[schichtKey] = eintrag;` et `:207` `await sSet(CONF2_KEY, { ...conf2, [k]: { ...alt, ts, schichten, gedeckt } });` : `kv.antwort` est rejoué en entier par la file sérielle (`seriellesRepository` → `mitWiederholung`, src/lib/storage.js:1691) ; à chaque rejeu il refrappe l'heure et pose son entrée SANS regarder si l'entrée lue (`altEintrag`) a changé depuis le geste (alors que `wendeRueckAn`, rueck.js:177, compare les `ts`).
- Correction proposée : faire voyager dans `antwort` l'instant du geste (`gesteTs`, frappé une fois par l'écran/la commande, hors de la fonction rejouée) et l'état vu (`vorherGesehen`) ; au (re)jeu, si `altEintrag` existe, est `stellvertretend` et `altEintrag.ts > gesteTs` (ou son `st` ≠ état vu), ne pas écrire et lever une erreur traduite (« Die Einsatzleitung hat diese Schicht inzwischen eingetragen — bitte neu ansehen ») ; l'écran du MA remet alors sa carte (le rollback optimiste existe déjà, hooks.js). À défaut : marquer le retour `warueck` « überholt » quand une réponse app remplace son entrée, pour que la liste « Entschieden » ne dise plus « Ersatz nötig ».
- Mesure avant : 3 écritures conf2 (200 Dispo, 409 + 200 MA), 1 entrée finale `bestaetigt`, refus + Grund perdus dans conf2, 0 avis à la Dispo. Rejouée 4 fois, identique.
- Preuve : `scripts/profils-1111/dispo-c-zeit-ma-dispo-antwort.mjs` → **1** (S2 ; S1 et S3 verts). Pas de banc vitest écrit (arrêt ordonné) — la cause est du code pur de module, un banc rouge sur `bestaetigungRepository.antwort` rejoué reste à écrire.
- Propriétaire probable : src/modules/bestaetigung (repository.js, rueck.js) ; affichage : components/UnbestaetigtBoard.jsx.
- Anti-répétition : recherche `git grep` (stellvertretend/überschr, « übersprungen (neuere ») dans les parcours et revues : aucun résultat ; DECISIONS-1111 et relevés groupe-1…7 NON consultés (arrêt) — à vérifier avant d'enregistrer.

Lien : fait neuf, même module que PR-gf-c-14 (autre scénario : c'est le rejeu de `antwort` du MA, pas « Rückgängig »).

