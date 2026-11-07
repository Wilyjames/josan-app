# viewAs (Nur-Ansicht) — ma-chat-plus t-1/t-2/t-3 + t-4, tête 88a4a3ed5a — REJETÉ (fuite)

Contrôle demandé par C (fuite signalée par B.k5). Lecture du code à 88a4a3ed5a.

## MJ-V1 « Mein Status » au nom du compte connecté
- MaChatSchichten.jsx:234 `<MeinStatus tt={tt} nurLesen={nurLesen} />`
- ChatStatus.jsx MeinStatus : le useEffect appelle `repo.meiner()` sans regarder `nurLesen`.
- status.js `meiner: () => rpc("ma_chat_status_meiner", {})` ; SQL 20261108220000 L96-104 :
  security definer, `ich uuid := auth.uid()` → statut DU COMPTE CONNECTÉ.
- Effet : en vue empruntée, la carte « Mein Status » montre le statut du compte connecté
  (ou disparaît si ce compte n'est pas MA, 42501).

## MJ-V2 Umfragen : `meine` / `eigene` du compte connecté
- MaChatSchichten.jsx:374 `useUmfragen(aktiv.konvId, { aus: !aktiv.konvId, ... })` — pas de garde nurLesen.
- SQL 20261108220100 L231-240 `ma_chat_umfragen_lesen` : `ich := auth.uid()`, renvoie `meine`, `eigene`.
- ChatUmfrage.jsx:25 `um.meine.includes(i)` → la voix du compte connecté est cochée dans la vue empruntée.

## MJ-V3 Termine : `meine` / `eigene` du compte connecté
- MaChatSchichten.jsx:383 `useTermine(...)` sans garde nurLesen.
- SQL 20261108220300 L199-225 `ma_chat_termine_lesen` : `meine` = zugesagt où profil = auth.uid().
- ChatTermin.jsx:32-34 « Zugesagt ✓ » / aria-pressed = Zusage du compte connecté.
  (`gesperrt={nurLesen||archiviert}` bloque le geste, pas l'affichage.)

## Vocaux : pas de fuite
- `ma_chat_sprache_lesen(p_id)` renvoie mime/durée/son/onde ; aucune donnée propre au lecteur.
  Le droit est celui du compte connecté (app_state_lesbar), comme le reste du fil.

## Correctif suggéré
- MeinStatus : en nurLesen, ne pas appeler `meiner()` (masquer ou « Nur-Ansicht »).
- Umfragen/Termine : en nurLesen, ignorer `meine`/`eigene` côté client (ou RPC avec le profil vu,
  ce qui est du SQL de droits → C.aud-droits).
- Test : rendu MaChatSchichten nurLesen avec repo espion → `meiner` jamais appelé, aucune `.an`.

Le REJET MJ-T2 (rangée d'envoi sous la barre d'onglets à 1280×800, défaut prod depuis 09734a96e) reste ouvert.
