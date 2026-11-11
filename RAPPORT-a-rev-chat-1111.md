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

## 6. Revue en profondeur — lot 1 « collisions » (rev-chat 19–20)

Banc : `src/modules/chat/__tests__/rev2-k1-alle-und-gruppe-kollisionen.test.js` — rouge avant (8 sur 12 en échec,
commit WIP fcb662eb80), vert après (12/12).

| Faute | Où | Avant | Après |
|---|---|---|---|
| K1 | `components/AlleMitarbeiterKanal.jsx` (senden), `components/TeamGruppen.jsx` (GruppeFenster.senden) | ce que l'on tape pendant qu'un message part est effacé à son arrivée (`setTxt("")`) | `brouillonNachSenden` : on ne vide que ce qui est parti (déjà la règle du fil Schicht et du fil Dispo) |
| K2 | mêmes fichiers | un texte corrigé après un échec dont seule la réponse s'est perdue repart sous l'ancien id ; le serveur (`on conflict (id) do nothing`) garde l'ancien texte, l'écran vide la saisie : la correction disparaît sans un mot | l'id appartient à une rédaction (texte + citation / Bestätigung) : le même texte rejoue le même id (pas de doublon), un texte changé a un nouvel id |
| K3 | mêmes fichiers, aide `wiederLesen.js` | le fil ouvert n'est lu qu'à l'ouverture et après MON envoi : le message d'un collègue, ou le mien envoyé d'un deuxième appareil, n'arrive jamais | relecture toutes les 30 s (comme les réactions, Umfragen et Termine du module) et au retour sur l'onglet, jamais dans un onglet caché ; seule la dernière lecture lancée s'applique ; une panne garde le fil |

Lenteur (K3, Alle) : le tic de 30 s appelle `team_alle_lesen(p_seit = dernier ts lu)` et fusionne (`alleDeltaMischen`).
Quand rien n'est nouveau, il transmet 0 message au lieu du fil entier. Le retour sur l'onglet relit tout, pour les
retraits et les lus. Le fil de groupe se relit en entier : `team_gruppe_lesen` n'a pas de paramètre `seit`. Ça
demanderait une migration (M1.t-serveur), et ce n'est pas demandé tant que les fils restent courts.

Fichiers lus, sans faute trouvée ici : `hooks.js` (le fil Schicht a son canal `chat:<id>` et un repli 3 s),
`eigeneVorab.js`, `repository.js` (rejeu par `sende_schluessel` UNIQUE, Q31).
Le banc `maTeamB1/__tests__/team-gruppe-schreiben.test.jsx` fige la ligne
`await server.senden(id, entwurf.current, t, mitBest && darfBestaetigungVerlangen(g));`. Elle est gardée telle quelle.
CSS : aucune règle touchée dans ce lot, donc pas de nouvel écran 390/820/1440.

Bancs du lot (codes nus) :
- `npx vitest run src/modules/chat src/__tests__/rev-chat-1111 src/__tests__/mod-chat-1111 src/modules/maTeamB1 src/modules/maTeamB2 src/modules/dispoteam --maxWorkers=4` → 0 (217 fichiers, 1387 tests, 1 sauté)
- `npx eslint src/modules/chat src/__tests__/rev-chat-1111` → 0

Signalé (règle §7) : les commits 7223d26d2 et 164fb234c portent une ligne « Co-Authored-By » avec un nom de modèle.
Ils sont poussés, donc laissés tels quels (aucun force-push). Les commits suivants ne la portent plus.

## 7. Reste à faire

Lenteur des longs fils Schicht (pagination, mesure avant/après) ; file hors ligne rejouée deux fois et ordre des
messages côté `repository.js` (fil Schicht) ; points faibles Team 2, 8, 10 pour ce qui vit dans chat (1, 3 et 4
demandent une migration : M1.t-serveur) ; CSS 390/820/1440.

## 8. Merge du train 30 (11.11)

`origin/coord/train-ecrans-5` @7e8b6d789f fusionné (37fa7b71f9). Même conflit que la fois précédente, dans
`supabase/baseline/manifest-abweichungen.json` : résolu avec la version du train, plus l'entrée `20261111208000`
ajoutée à la fin de `ausstehend`. Aucune autre ligne changée.
Bancs après merge : `npx vitest run src/modules/chat src/__tests__/rev-chat-1111 src/__tests__/mod-chat-1111 src/modules/maTeamB1 src/modules/maTeamB2 src/modules/dispoteam src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js --maxWorkers=4` → 0 (221 fichiers, 1407 tests, 1 sauté) ; `npx eslint src/modules/chat src/__tests__/rev-chat-1111` → 0.

## 9. VERDICT de A (train 31) et merge de l'assemblage

A a exclu @164fb234c4 du train 31 : un bloc d'`AlleMitarbeiterKanal.jsx` entrait en conflit avec LOT M 5, déjà fondu.
J'ai fusionné `origin/a/train-31-assemblage-1111` @8f3aed2243 et résolu le bloc par l'union écrite au VERDICT :
`setGelesen` (LOT M) et `stehen` (F20-H1) sont gardés tous les deux. Pour le manifeste, j'ai pris le côté train et
rajouté les 4 lignes de 20261111208000 (rev-chat 22). Sans elles, M02 est rouge sur ces 4 lignes et sur elles seules.
Bancs : la même liste qu'au §8 → 0 (226 fichiers, 1425 tests, 1 sauté), y compris `lot-m-alle-frappe` et
`lot-m-alle-nie-leer` ; eslint → 0.

## POINT D'ARRÊT

Wagon n°2 rendu après le VERDICT. Prochain pas : les FAUTES reçues sur le bus (S-KOMM-20/22, V-01/02/04/09,
F22b, V-03), puis la lenteur des longs fils Schicht.
