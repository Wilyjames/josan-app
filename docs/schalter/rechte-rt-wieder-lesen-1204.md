# Schalter `rechte:rt_wieder_lesen_1204` — les droits se relisent au retour du canal « rechte_rt »

M10-B4, 04.12.2026 (grand chantier, équipe B, lot personal-rechte). Défaut transmis par B5 (`travail/M10/GRAND-CHANTIER/B/echtzeit-nav.md`, ligne 3) ; décision de la propriétaire relayée par M10 : (a) le refus du canal se dit — correction nue ; (b) la relecture au retour est un comportement neuf — sous cette clé, AUS.

## Befund (sur la prod ecb654f141)
- `src/lib/rechte.js`, `rtKanalAuf` : `supabase.channel("rechte_rt")…subscribe()` sans rappel de statut. Un droit modifié pendant que le canal est refusé ou fermé (CHANNEL_ERROR, TIMED_OUT, CLOSED non voulu) n'est jamais relu au retour (SUBSCRIBED) : le profil garde l'ancien droit (menus, boutons) jusqu'au rechargement de la page. Le serveur juge toujours lui-même : aucun droit n'est accordé à tort côté serveur, seul l'écran est en retard.
- (a) corrigé à part, sans clé : le statut passe par `kanalStatusLeser("rechte_rt")` (registre `kanalZustand`, console niveau error au refus, n°342) ; `rtKanalZu` marque la fermeture voulue.

## Diff
- `src/lib/rechteRtWiederLesen.js` (neuf) : `RECHTE_RT_WIEDER_LESEN_SCHALTER`, `rechteRtWiederLesenAn()` (lecteur pur `schalterKarte`, try/catch → false).
- `src/lib/rechte.js` : `rtStatus(geaendert)` (fin de fichier) — chaque canal garde son propre « trou » ; au SUBSCRIBED qui suit un trou, et seulement sous AN, appelle `geaendert()` (le chemin de l'événement temps réel : débounce, puis `lesen(gelesenFuer)`). Le premier abonnement n'est pas un retour. Lignes du haut remplacées, aucune insérée.
- Aucun droit, aucune migration, aucun texte. `roles.js`, `AuthGate.jsx`, gardes serveur : non touchés.

## Deux positions
`app_config.read_from["rechte:rt_wieder_lesen_1204"] = "an"` — seulement `"an"`. Absent, `"aus"`, `"ein"`, `true`, carte illisible → AUS.

| État | Comportement |
|---|---|
| **AUS (défaut)** | comme avant : aucune lecture de plus au retour du canal |
| `"an"` | trou (CHANNEL_ERROR / TIMED_OUT / CLOSED) puis SUBSCRIBED → UNE relecture de `role_permissions` (débouncée) |

## Contrôle après allumage
Profil Administrator, deux onglets : couper le réseau de l'onglet B, retirer un menu à un profil depuis l'onglet A, rétablir le réseau de B : au retour du canal, le menu disparaît de B sans rechargement (console : « rechte_rt : wieder verbunden »).

## Allumer / revenir
Allumer : `update public.app_config set value = value || '{"rechte:rt_wieder_lesen_1204": "an"}'::jsonb where key = 'read_from';`
Revenir : `update public.app_config set value = value - 'rechte:rt_wieder_lesen_1204' where key = 'read_from';`

## Banc
`src/lib/__tests__/b4-rechte-rt-wieder-lesen.test.js` : AUS (absente, « ein ») = aucune lecture de plus ; AN = une relecture après trou ; premier abonnement = aucune. Rouge avant (AN : 0 relecture), vert après. (a) : `src/lib/__tests__/b4-rechte-rt-kanalstatus.test.js`.
