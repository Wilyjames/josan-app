# zwilling:chat_ereignis_1219 — Problem im Baustellen-Chat → Ereignis im Zwilling (V2 · F16, concept 12.1 / 12.2, audit L5)

**Clé** : `read_from["zwilling:chat_ereignis_1219"] = "an"` — **AUS** par défaut (absente). Lue côté **poste**
(`src/modules/v2/kanal/chatEreignis.js`, `chatEreignisAn`) **et côté serveur** (`public.zwilling_chat_ereignis_an()`,
migration `20261219503600_v2_chat_ereignis.sql`, inverse `supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql`).

**Profil** : Einsatzleiter und Projektmanager erhalten das Ereignis (Inhaber des Fakts). Ausgelöst wird es vom Büro-Profil,
das die Problem-Meldungen sieht (Regel „problem_gemeldet“, Thema „problem“). Ein Mitarbeiter-Konto meldet nie selbst
(Garde `zwilling_zustand_garde`, unverändert).

**Empfehlung: an** (nach der Pose von `20261219503600` durch die COORDINATION 1).

**Rückweg** : clé absente ou ≠ "an" → le poste ne bâtit rien et n'appelle rien ; le serveur répond « Unbekanntes Ereignis »
(22023) à `chat_problem`, comme avant. Retour complet : l'inverse rend les corps de `20261213170000` ; les faits déjà écrits
restent (rien n'est effacé).
Côté app : rien n'est monté, app identique à l'octet.

## Ce que fait la clé
- Source : la file existante « problem_gemeldet » (`zwillingRegler/q2/chatProblem.js`, `problemGemeldetQuelle`) — message
  du Mitarbeiter, thème « problem », non lu, lié à la Schicht unique que le plan lui donne ce jour-là.
- Chaque Baustelle ainsi touchée devient **un** fait `ereignis:chat_problem:baustelle:<hachage>` par la **même porte**
  `zwilling_ereignis_melden` (non redéfinie). Plusieurs messages → un seul fait ; un nouveau jour rouvre le fait (frist).
- **Jamais le texte du message** : ni copie, ni extrait. Partent seulement : la sorte, le hachage de la Baustelle (le même
  que `baustellenende`), le jour, une étiquette fixe que le serveur ignore. Le titre est bâti par le serveur :
  « Problem im Baustellen-Chat · TT.MM.JJJJ — Lage vor Ort klären ».
- « ohne Schicht » (aucune Baustelle sûre) : rien n'est émis (rien n'est deviné).
- Monté dans `src/hooks/useC2Quellen.js` (un effet après le `useMemo`, même objet rendu). Aucun fichier épinglé touché.

## Valeurs par défaut posées (sources)
| Réglage | Valeur | Source |
|---|---|---|
| Destinataires | `einsatzleiter`, `projektmanager` | besitzer de la règle `problem_gemeldet` = einsatzleiter (`src/lib/entscheidungen.js:1820`) ; un problème de Baustelle touche le projet comme `planaenderung`/`baustellenende` (migration 20261213170000) |
| Délai de réaction | 4 Std. | même palier que « Panne gemeldet » et « Problem in der Fahrgemeinschaft » (`src/modules/signale1216/signalPlan.js`, `frist: { std: 4 }`) — à porter par le compte 1 (voir ci-dessous) |
| Frist du fait | le jour du message (Europe/Berlin, `berlinTag`) | `chatProblem.js` |
| Regroupement | un fait par Baustelle | id serveur `ereignis:<art>:<objet>:<ref>` (idempotent) |

**Voraussetzung** : `zwilling:ein_zustand_1213` (la porte du poste) et `zwilling:q2_konzept_1213` (la source « problem_gemeldet ») allumées.

**BESOIN COMPTE 1** : entrée `chat_problem` dans `src/modules/signale1216/signalPlan.js` (moment `ereignis`, `frist: { std: 4 }`,
destinataires `einsatzleiter`, `projektmanager`, `vorher: ["regel:problem_gemeldet"]`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la clé ne touche ni la paie ni les projets ; elle crée seulement un fait à lire.

## Allumage / Retour
```sql
insert into public.app_config (key, value) values ('read_from', '{"zwilling:chat_ereignis_1219": "an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value;
-- Retour
update public.app_config set value = value - 'zwilling:chat_ereignis_1219' where key = 'read_from';
```

## Bancs
- `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx` — poste : aucun texte, ohne Schicht, une émission, clé AUS = app identique.
- `src/modules/v2/kanal/__tests__/chat-ereignis-503600-pglite.test.js` — serveur : porte inchangée, aucun texte de chat dans `zwilling_fakten`, AUS = 22023, inverse.
