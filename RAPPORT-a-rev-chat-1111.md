# RAPPORT — a/rev-chat-1111 (poste M1.t-chat, module `src/modules/chat`)

Reprise de la branche de l'autre compte (Revue 08 — chat) au point d'arrêt @61524bbb84.
`a/mod-chat-1111` @3369674d20 y est déjà contenue (merge 0c630f6d5).

## 1. Fait avant la reprise (poussé, non refait)

| Commit | Sujet | Banc |
|---|---|---|
| mod-chat 1–6 | second « ok » visible ; coupe sans demi-emoji ; relecture ratée ne vide pas ; échecs dits à l'écran ; date allemande + minuit ; 2 erreurs eslint | `src/__tests__/mod-chat-1111/k1…k6` |
| rev-chat 1 (50fba4fc6) | F08 : carte Erinnerung / dokument_anfordern dans le chat MA | `f08-erinnerung-dokument-karte` |
| rev-chat 2–3 (898b2c4d2, b451a4334) | P005-01, P005-04 : Gesendet montre la question, jours ouvrés sans fériés | `p005-*` |
| rev-chat 4–6 | F20-H1/H2/H3 : « Alle » sur panne, garde audio, Dringend de groupe | `f20-h1…h3` |
| rev-chat 7 (889ab4e02) | D1 : équipe de nuit écrit après minuit | `d1-nachtschicht-bleibt-offen` |
| rev-chat 8 (4f8fd1cd5) | D2 : long fil sans perte au-delà de 300 messages | `d2-kein-verlust-ueber-300` |
| rev-chat 9 (2c3dedf4b) | D3 : Nebendaten suivent leur fil après duplication d'un Kasten (migration, interrupteur AUS) | `d3-*` |
| rev-chat 10 (bbbd8c088) | D4 : bande Gruppen, null = réponse du serveur | `d4-gruppen-null-ist-antwort` |
| rev-chat 11–14 | R1 Sprachnachricht quittée ; R2 retrait « Alle » dit son échec ; R3 groupe envoyé puis hors ligne ; R4 saisie Dispo non écrasée pendant l'envoi | `r1…r4` |
| rev-chat 15 (49c8580e5) | fautes hors module décrites : `src/__tests__/rev-chat-1111/HORS-PERIMETRE.md` | — |
| rev-chat 16 (80350c8c1) | P087-F3 : « Nachricht zu lang (höchstens 2000 Zeichen) » | `p087-alle-zu-lang` |
| rev-chat 17 (61524bbb8) | la migration D3 prend le numéro réservé 20261111208000 | — |

## 2. Fait à la reprise (11.11)

- Merge du train 29 `origin/coord/train-ecrans-5` @ac82d59cc → 7223d26d2. Un conflit, hors module mais dans le
  merge : `supabase/baseline/manifest-abweichungen.json`. Résolu = version du train (112000, 120000, 121000
  retirées de l'attente, car posées) + la seule entrée `20261111208000` du chat. Aucune autre ligne changée.
- Bancs rejoués après merge : verts (codes ci-dessous).

## 3. Migrations

- `supabase/migrations/20261111208000_chat_faeden_nebendaten_verschieben.sql` — NEUVE, NON posée. Numéro réservé
  (décision n° 17). Fonctions `chat_faeden_nebendaten_verschieben(p_paare jsonb)` et `chat_nebendaten_an()`.
  Interrupteur `chat_nebendaten` livré AUS : `docs/schalter/chat-nebendaten.md`. Le client tolère l'absence de la
  fonction (PGRST202/42883). C'est A qui pose.
- Plage du poste pour la suite : 20261111417800 à 20261111418199 (aucun numéro pris à ce jour).

## 4. Bancs (codes nus, après merge du train 29)

| Banc | Résultat | Code |
|---|---|---|
| `npx vitest run src/modules/chat src/__tests__/rev-chat-1111 --maxWorkers=4` | 77 fichiers, 526 tests | 0 |
| `npx vitest run src/__tests__/mod-chat-1111 --maxWorkers=4` | 5 fichiers, 21 tests | 0 |
| `npx vitest run src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` | 1 fichier, 2 tests | 0 |
| `npx eslint src/modules/chat src/__tests__/rev-chat-1111` | — | 0 |

## 5. Fautes hors périmètre (pour leurs propriétaires)

Décrites dans `src/__tests__/rev-chat-1111/HORS-PERIMETRE.md` : H4 (`src/lib/komm12-ma-premium.css:196`, compte A),
F20-H1/H3 suite (`dispoteam/komm/KommTeam.jsx:577, :1184`), F20-H2 suite (`dispoteam/audio/aufnahme.js`),
P005-01 part antraege (`antraege/logic.js:957`, `App.jsx:22023, :22033`).

## 6. Revue en profondeur — reste à faire

Collisions (double envoi, deux appareils, temps réel qui écrase une saisie, file hors ligne rejouée deux fois, ordre
des messages), lenteur (longs fils, pagination ; mesure avant/après), points faibles Team 1, 2, 3, 4, 8, 10 de
`RAPPORT-claude-komm-12-b.md` §4 pour ce qui vit dans `src/modules/chat`, CSS 390/820/1440.

## POINT D'ARRÊT

Branche fusionnée avec le train 29, bancs verts, wagon rendu à A (migration 20261111208000 nommée). Prochain pas :
revue en profondeur du §6, en commençant par les collisions d'envoi dans `repository.js` / `hooks.js`.
