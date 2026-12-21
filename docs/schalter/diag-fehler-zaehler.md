# Interrupteur `diag:fehler_zaehler` (M3, 30.11.2026 — compteur anonyme des refus)

Un refus de trigger ou de RPC (42501, P0001, 22023, PT409…) et un dépassement de délai (57014) ne laissent aucune trace au serveur : la transaction refusée emporte tout. Le client, lui, reçoit la réponse. Ce compteur en garde le **nombre**, par jour de Berlin, cible et SQLSTATE.

- Où : `app_config.read_from["diag:fehler_zaehler"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Lu par le **client** (`src/lib/fehlerZaehler.js`, posé par `backendFlag.konfigSetzen` à chaque carte lue) ET par le **serveur** (`client_fehler_zaehlen`, migration `20261130040000`) : clé SERVEUR, entrée dans `ETAT-CIBLE.json`.

## Ce qui est compté
- Point de passage : le fetch du client Supabase (`src/supabase.js`, `fehlerZaehlerFetch`). Toute requête PostgREST y passe (storage.js, kvEigen.js, la file d'écriture, les repositories) : un seul point, pas de double compte.
- Cible : `rpc:<nom de la RPC>`, `tab:<table>`, `kv:<préfixe>` (clé `app_state` réduite à un préfixe de la liste blanche `KV_PRAEFIXE` — `chat:konv:…_<Name>` → `kv:chat:konv`, `ma:<Name>` → `kv:ma`), sinon `sonstige`. Le serveur revérifie : une RPC/table inexistante ou un préfixe hors liste devient `sonstige`.
- SQLSTATE : le `code` à 5 caractères de la réponse ; `netz` (fetch rejeté, navigateur « en ligne ») ; `timeout_client` (borne de lecture de storage.js). Pas comptés : 401 (sans session), codes `PGRST*`, réponses sans code, abandons volontaires, échecs hors ligne.
- Jamais : valeur, corps, message, compte, nom, montant. Une cible Lohn se compte sous son nom de RPC.

## Envoi
Au plus un appel par minute, au plus 50 entrées (k ≤ 100 chacune), seulement en ligne. L'appel du compteur ne se compte pas ; un échec est avalé, le lot perdu ; trois échecs (ou la RPC absente) : le compteur se tait jusqu'au rechargement.

## AUS (défaut, livré ainsi)
Le fetch passe la requête telle quelle (aucun regard, aucune mémoire, aucun appel). Le serveur répond `{zaehler: "aus"}` et n'écrit rien.

## Allumage
`read_from["diag:fehler_zaehler"] = "an"` — staging d'abord (la migration doit être posée avant). Lecture : Diagnose → carte « Fehler · SQLSTATE » → Laden, ou `select * from public.client_fehler_uebersicht(7)` (config.write) / `client_fehler_zaehler` (service_role).

## Retour arrière
Retirer la clé de `read_from` (le client relit la carte toutes les 5 minutes ; le serveur s'arrête aussitôt). Les agrégats restent : **aucune rétention, aucune suppression, aucun job** (règle de la propriétaire « jamais de DELETE en prod », décision de la coordination du 30.11). Volume borné par 1 000 lignes neuves par jour ; la borne de débit `client_fehler_takt` tient en 1 440 places qui se recyclent (upsert, jamais de suppression).

## Bancs
`src/__tests__/fehler-zaehler-1130/fehler-zaehler-pglite.test.js`, `fehler-zaehler-client.test.js`, `fehler-zaehler-tafel.test.jsx`.
