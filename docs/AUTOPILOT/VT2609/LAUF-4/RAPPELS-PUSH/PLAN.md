# RAPPELS-PUSH — PLAN (avant tout code), 06.11.2026

## 1. Mesure : la chaîne existe déjà, de bout en bout (dans 0da52d588)
| Maillon | Où |
|---|---|
| Abonnement Web Push VAPID, ré-abonnement à la connexion | `src/modules/notifications/push.js` (`subscribeToPush`, `pushAbgleich` appelé par `AuthGate.jsx:676`) |
| Service worker : `push`, `notificationclick`, `pushsubscriptionchange` | `public/sw.js:196, 263, 306` |
| Tables | `notifications` (+ colonnes push_*), `push_subscriptions`, `push_uhr` (interrupteur, `dispatch_url`, pouls) |
| HORLOGE SERVEUR | pg_cron `push-uhr` `* * * * *` → `push_uhr_ticken()` → `net.http_post` signé (secret né dans Vault) (20260925090100, 20261022221000) |
| Envoi | Edge Function `supabase/functions/push-dispatch` (web-push 3.6.7), `push_faellige_beanspruchen` (SKIP LOCKED), reprises 1/5/15 min, purge 404/410 |
| Messagerie Dispo 1:1 → cloche → push | `dispoteam/nachrichtenRepository.js:34` (`dmGlocke` → `notificationsRepository.sende`) |
| Prod (mesure de ma-erreichbarkeit, 14 j) | 34 « gesendet » contre 2 068 « ohne_abo » : la chaîne MARCHE ; ce qui manque, ce sont les ABONNÉS (MA 5/81, Dispo 2/14). |

Conclusion : **pas de Worker Cloudflare, pas de nouveau pg_cron, pas de nouvelle table.** Le « aucun canal push n'existe » de l'audit est faux pour le code ; il est vrai pour les gens (presque personne abonné).

## 2. Ce que les deux lots voisins couvrent DÉJÀ (non posé)
- **dispoteam-modern** : `20261106140000` — `notifications.sichtbar_ab` + `push_faellige_beanspruchen` et `push_uhr_ticken` « pas avant `sichtbar_ab` », 6 h comptées depuis `coalesce(sichtbar_ab, created_at)` → **l'Erinnerung sonne à la minute, envoyée par le serveur (même horloge push-uhr)** ; cloche masquée avant l'heure (client) + `useMinute()` ; cloche de réaction avec push ; groupe « Dispo » push à tous sauf l'auteur ; invite push dans « Team & Nachrichten » (7 j).
- **ma-erreichbarkeit** : `20261106120600` + `150200` — relance de la Schicht-Bestätigung côté serveur (pg_cron `ma-fristen-glocken`, 07:23 Berlin, paliers J+1/J+3) → cloche → push ; D5 : invite push montée sur l'écran d'arrivée MA, une fois par jour.
=> Les points (1) et (2) du mandat sont couverts par ces deux lots, **à condition de les poser** (140000 avant le client dispoteam).

## 3. Défaut trouvé entre les deux lots
`git merge-tree --write-tree origin/coord/ma-erreichbarkeit origin/coord/dispoteam-modern` → EXIT=1, **CONFLICT dans `src/modules/notifications/components/PushEinladung.jsx`** (les deux lots modifient `einladungRuht` et le composant). Le train cassera. Recommandation : dispoteam-modern fusionne ma-erreichbarkeit et garde les deux (paramètres `ruheKey/ruheTage/anker/titel/satz` + la règle « une fois par jour » de D5) — ou je livre la résolution en commit de fusion si tu me donnes le fichier.

## 4. Ce qui RESTE vraiment (proposition, à trancher)
- **R1 (sans code d'app)** : requêtes de lecture seule (comptes seulement) pour prouver que l'horloge vit en prod — `RAPPELS-PUSH/lecture-prod.sql`.
- **R2 banc d'intégration pglite** (nouveau fichier `src/__tests__/rappels-push-bout-en-bout-pglite.test.js`) : une Erinnerung planée à T+5 min n'est pas prise avant, est prise à T (une seule fois), une DM et une relance Bestätigung sont prises dans la minute ; rouge sur 0da52d588 (pas de `sichtbar_ab`), vert sur la fusion avec dispoteam-modern. Besoin : base de banc = fusion des deux lots (je la fais localement, je ne pousse que le banc).
- **R3 (optionnel)** : invite push aussi pour Dispo/Admin à l'ouverture de l'app (hors fenêtre Team) — 2/14 Dispo seulement. Touche App.jsx (1 ligne, JETON) ou le shell ; je déconseille tant que le conflit §3 n'est pas résolu (même composant).
- Aucun App.jsx sans jeton ; aucune migration nécessaire (réserve 150350–150399 inutilisée sauf si tu veux R3 côté serveur).

## 5. Secrets (NOMS seulement, déjà existants, rien à générer)
- Fonction `push-dispatch` : `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (posés par `push-schluessel-setzen.mjs`).
- Build : `VITE_VAPID_PUBLIC_KEY` (la même clé publique).
- Base : Vault `push_dispatch_secret` (né dans la base, ne sort jamais) ; `push_uhr.dispatch_url` + `push_uhr.aktiv` (réglage, pas un secret).
- 34 « gesendet » en prod ⇒ ils sont posés. Rien de nouveau.

## 6. Risques
- iPhone : push seulement si l'app est installée sur l'écran d'accueil (iOS ≥ 16.4) — `iosInstallation.js` gère déjà l'invite « So geht’s ».
- PC : le push n'arrive que navigateur ouvert (normal Web Push).
- Avis plus vieux de 6 h (à partir de `sichtbar_ab`) jamais poussés : voulu.
- Ordre de pose : 140000 AVANT le client dispoteam ; sinon la cloche échoue.
- Le vrai levier reste humain : faire activer le push (rappel déjà dans §10 « faire activer le push par les 12 comptes Dispo »).
