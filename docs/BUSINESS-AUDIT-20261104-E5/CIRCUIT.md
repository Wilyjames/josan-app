# E5 · Le circuit de notification du Mitarbeiter, de bout en bout

Base : `origin/audit/integration-20261104` @ `002eff616`. Branche `audit/lot-rest2-notif`.
Lecture du code seulement ; rien appliqué sur staging ni prod, rien déployé.

## 1. La chaîne, maillon par maillon

| Maillon | Où | Ce qui s'y passe |
|---|---|---|
| ① Émission | `notificationsRepository.sende/sendeAlle` (`src/modules/notifications/repository.js:830`, `:907`) | Chaque écran pose un avis `{id, an, typ, prioritaet, titel, text, ziel}` ; `an = "ma:<id>"`, `"ma:*"` ou `"konto:<id>"`. |
| ② Glocke serveur | RPC `glocke_senden` (`supabase/migrations/20261031123600_qcm_e1_glocke_absender_tor.sql:200-240`) | Une ligne `notifications` PAR destinataire (`glocke_empfaenger(an)`), `empfaenger_id` posé. |
| ③ Push | `pg_cron` → `push_faellige_beanspruchen` (`20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql`) → Edge `push-dispatch` (`supabase/functions/push-dispatch/index.ts`) | Toute ligne avec `empfaenger_id`, de moins de 6 h, dont le destinataire a un appareil, part au téléphone. Idempotence par ligne. |
| ④ Affichage système | `public/sw.js` handler `push` | `showNotification`, lien `/?notif=<quelle_id>`. |
| ⑤ Lien profond | `sw.js` `notificationclick` → `NotificationBell.jsx:48` (`tieflinkLesen`) | La cloche s'ouvre au premier rendu ; le clic sur l'avis → `onOpen(n)` → onglet MA (`App.jsx:19892`). |
| ⑥ Liste ouverte | `useNotifications` / `glockeAbfrage` (`hooks.js`) → `NotificationCenter.jsx` | « Zu erledigen » (kritisch non accusé, wichtig non lu) puis le reste. |
| ⑦ Lu | `markGelesen` → `glocke_lesestand` (`repository.js:1245`) | Lu par compte ET profil (`notification_gelesen`), visible sur tous les appareils. |
| ⑧ Pastille | `NotificationBell.jsx:83-92` (`document.title`, `navigator.setAppBadge`) + `sw.js` `pushNachher` (E5) | Compte exact des non lus app ouverte ; app fermée : avis dans la barre (ou `anzahl` du résumé). |

## 2. Événement par événement (Mitarbeiter)

Légende : ✓ = fait par le code cité ; **E5** = corrigé dans ce lot ; ✗ = trou ouvert (§4).
Push : ✓ pour toute ligne serveur adressée à un MA qui a un compte et un appareil (maillon ③) — la colonne ne le répète pas.

| Événement | Glocke (destinataire, fichier:ligne) | Lien profond (`ziel`) | Remarque / preuve |
|---|---|---|---|
| Schicht ajoutée | `zuweisungAvise` au bouton « Plan an alle senden » (`einsatzsteuerung/planStille.js:63`), une par MA | `{tab:"plan", weekTag, block, tag}` | Planification silencieuse voulue (ordre 24.10) : rien ne part avant l'envoi. Une par homme = déjà résumé. |
| Schicht modifiée (heure, lieu, statut) | `meldeAenderung` (`App.jsx:9082-9100`) → `schichtAenderungNotif` / `uhrzeitAenderungNotif` | plan | **E5** : avant, seul celui qui avait CONFIRMÉ était prévenu (`bestaetigteDerSchicht`) ; celui qui avait REÇU le plan sans confirmer partait à l'ancienne heure. Maintenant : confirmé OU plan reçu (`state:wa`, `App.jsx:9085`, `personen.js:266`). Banc `e5-ma-aenderung-und-tieflink`. |
| Schicht retirée / storniert | `meldeEntfernt` → `schicht_entfernt` kritisch (`App.jsx:9533`), `stornoNotifikationen` (`ereignisse.js:532`), retrait des avis périmés (`App.jsx:9006`) | plan | ✓ |
| Disposition / Einsatz (Freigabe, Tausch, Ersatz) | `antraege/repository.js` (tausch_*), `lib/ketten/repository.js` (ersatz_information, schicht_bestaetigung) | antr / plan | ✓ |
| Antrag entschieden (Urlaub, Krank, Vorschuss, Sonstiges) | `antraege/repository.js:600`, `:1004` ; `abwesenheit/wirkung.js:227` | `{tab:"antr"}` (fix 99bad97fd) | ✓ |
| Leistungsnachweis angefordert | `ln/anfrageRepository.js:111` (`ln_angefordert`) | antr, bereich ln | ✓ |
| LN akzeptiert / abgelehnt | `ln/hooks.js:245`, `:250` ; `ln/managementRepository.js` (`ln_abgelehnt`, eskalation) | antr | ✓ |
| LN signé (dérivé du plan, à signer) | — (la Sakra-Mappe le montre, `MeineUnterschriften`) | — | ✗ pas de cloche « zur Unterschrift » au MA ; la Mappe est l'accueil, le compte est sur Heute. |
| Dokument nouveau / angefordert | `verwaltung/repository.js:1363` (`dokument_angefordert`) | profil | ✓ |
| Dokument expirant / expiré | `verwaltung/repository.js:2680-2700` (`dok-ablauf-ma:*`, paliers) | profil | ✓ mais ✗ : ne part que quand un écran Verwaltung de la Disposition se charge (aucun cron serveur). |
| Unterkunft attribuée / beendet | `unterkunft/aufenthaltEntfernen.js:45`, `unterkunft/repository.js` | antr/profil | ✓ (lot E2 en cours sur ce module, non touché). |
| Fahrzeug attribué / entzogen | `fuhrpark/repository.js:176`, `:188` | material/profil | ✓ |
| Lohn-Monat freigegeben / Nachweis prêt | `lohn/repository.js:611`, `:638`, `:977` (`nachweis_erzeugt`) | stunden/profil | ✓ (l'ancien `tab:"lohn"` mort est déjà corrigé, `lohn/repository.js:749`). |
| Kraftstoff (Anfrage angenommen/abgelehnt, Beleg fehlt) | `kraftstoff/repository.js:1299`, `:1546` ; `kraftstoff/logic.js` (tankbeleg_mahnung) | antr, bereich kraftstoff | ✓ (lot E2 sur ce module, non touché). |
| Chat / Mitteilung | `chat/repository.js:1014-1069` (`chatNachrichtNotifs`), `App.jsx:13702`, `:13717` (`mitteilungNotif`) | chat | ✓ |
| Schulung angekündigt | `verwaltung/schulungAvis.js:81` → `ereignisse.js:1912` (`ma:<id>` ou `ma:*`) | — (texte complet) | ✓ ; `ma:*` réservé à la Disposition côté serveur (`glocke_senden:154`). |
| Unterweisung fällig | — | — | ✗ aucune cloche MA (seulement la source QM `einweisungFehlt` côté Disposition). |

## 3. Ce que E5 corrige (avec preuve)

| # | Trou | Correction | Banc |
|---|---|---|---|
| 4a | La cloche lue **72 fois** au démarrage : chaque invalidation (sentinelle `sende`, rafale temps réel) annulait la lecture en vol et en relançait une (`cancelRefetch`), la lecture annulée courant quand même. | `hooks.js` `glockeGeteiltLesen` : lecture en vol partagée ; une invalidation pendant le vol commande UNE relecture neuve ; un résultat terminé n'est jamais réutilisé. Une seule définition `glockeAbfrage` (cloche, coque Dispo, assistant). | `notifications/__tests__/e5-glocke-start-hoechstens-zwei-lesungen.test.js` — sans le partage : **72** lectures (mesuré), avec : **≤ 2**, la dernière voit l'écriture. |
| 4b | « LN manquants » : Heute = 1, Anträge = 2 sur les mêmes données (deux règles, et Anträge sans les Anträge du salarié). | `ln/logic.js` `lnOffenFuerMa` = `lnBilanz(lnEintraege).offen`, appelé par Heute (`useMaLnOffen`, `App.jsx:19517`, `:19961`) et Anträge (`useSakraLn`, Anträge passés `App.jsx:21501`), même lecture `["ln","state"]`. | `ln/__tests__/e5-heute-und-antraege-zaehlen-gleich.test.js` (5 cas égaux ; cas mesuré 1≠2 → 2=2). |
| G30 | La déconnexion après 25 min d'inactivité désabonnait le téléphone du push : plus rien jusqu'à réactivation manuelle. | `lib/abmeldeGrund.js` ; `SitzungsWache` pose « inaktiv », `AuthGate.signOut` ne désabonne plus dans ce cas. Un autre compte qui entre libère l'appareil (`push_geraet_eintragen`). | `e5-push-sammeln-und-sw.test.js` (G30). |
| Réabonnement | Abonnement perdu par le navigateur (service push, worker réinstallé) : « kein_abo » jusqu'au geste manuel. | `push.js` `pushAbgleich` : appareil de CE compte (inhaber) + permission accordée → réabonnement sans question ; appareil d'un autre : rien. | `push-kette-karte-und-spiegel.test.js` (+2). |
| Spam | Une modification multiple = N messages, N vibrations. | `push-dispatch` bloc `<sammeln>` : ≥ 3 avis non critiques d'un destinataire dans le même tour → UN push « N neue Benachrichtigungen » (3 titres, lien cloche, tag `josan-sammel`, renotify) ; compte rendu par ligne. | `e5-push-sammeln-und-sw.test.js` (code livré transpilé). |
| Son / vibration / pastille | Vibration par défaut, pas de chiffre sur l'icône app fermée, app ouverte prévenue par le temps réel seul. | `sw.js` `pushSignal` (vibration selon priorité, `silent:false`, `timestamp`), `pushNachher` (`setAppBadge`, message `push-eingang` → `hooks.js` relit la cloche). | idem. |
| Lien profond | `setTab(z.tab)` tel quel : onglet inconnu → écran vide ; avis sans onglet → rien. | `notifications/maZiel.js` `maZielTab` (`App.jsx:19892`). | `e5-ma-aenderung-und-tieflink.test.js`. |
| iPhone | Safari iPhone (non installé) ne connaît pas le push : l'invitation se taisait. | `PushEinladung.jsx` : sur iPhone non installé, « Teilen → Zum Home-Bildschirm », lien `/download/`. | `pwa/__tests__/e5-app-komplett.test.js`. |

Abonnement proposé proprement : déjà en place (`PushEinladung` sur Heute/Lage, après un geste, « Später » 14 jours ; aucune demande à froid) ; état dans Mein Konto : `PushOptIn` (`App.jsx:21854`).

## 4. « App complète » — recensement puis ajouts

| Élément | Avant | E5 |
|---|---|---|
| Manifest `display`, `theme_color`, icônes, maskable | ✓ | + `display_override`, `categories`, **raccourci** « Benachrichtigungen » (`/?notif=offen`), **captures** narrow/wide (fichiers existants de `/download/`). Raccourcis par onglet MA écartés : le démarrage à froid réécrit `/ma/<onglet>` en `/ma/plan` (`lib/maStartPlan.js`). |
| Écran d'installation guidé Android/iOS | ✓ `/download/` (lien au pied de la connexion) | + renvoi depuis l'invitation push sur iPhone. |
| Hors ligne | ✓ coquille précachée, pages réseau d'abord avec échéance (`sw.js`), bancs O01/AUD-D20 | — |
| Nouvelle version | ✓ appliquée seule après la saisie (décisions 06.09/14.10) | + pastille « App aktualisiert » au démarrage suivant (`modules/pwa/updateHinweis.js`, sessionStorage `josan:pwa:`). |
| Pull-to-refresh | ✗ coupé exprès (EXT-51, TWA) | + geste maîtrisé, app installée seulement, tout en haut, seuil 90 px, jamais pendant une saisie ni hors ligne (`modules/pwa/ziehenZumAktualisieren.js`) ; la règle EXT-51 reste. |
| Flash blanc au démarrage | page blanche avant que le voile peigne | `index.html` : `:root:has(#boot0)` porte la couleur du voile tant qu'il est là. |

## 5. Ce qui reste ouvert, et pourquoi

1. **Dokument expirant** : la cloche MA ne part que quand une session Disposition charge la Verwaltung. Il faudrait un `pg_cron` serveur (comme `uk_fristen_glocken` d'E3). Pas fait : demande une fonction SQL qui recalcule les paliers de `maDokumente` côté serveur (logique client aujourd'hui) — décision du propriétaire / coordinateur.
2. **Unterweisung fällig** et **LN zur Unterschrift** : aucune cloche MA. Le contenu est visible (Sakra-Mappe sur Heute) ; une cloche demanderait une règle de déclenchement (quand, combien de rappels) à trancher.
3. **Server-Glocken G9** (`trg_70_benachrichtigung`, « Neue Schicht am … » sans ziel, doublon) : déjà au catalogue K4 (G9), non touché ici.
4. Pastille app fermée : compte des avis dans la barre, pas le compte exact des non lus (le lu est par profil, le serveur ne peut pas le donner sans lecture lourde) ; l'app ouverte pose le compte exact.
5. Unterkunft (`UnterkunftWaechter.jsx:201`, `ziel:{tab:"dispo"}` pour une cloche Disposition sans `view`) : clic mort côté Disposition, fichier du lot E2.
6. Bancs déjà rouges sur la base `002eff616` (pas causés par E5) : `w2-datenschicht` (carte `src/lib/echtzeitKarte.js` périmée — à régénérer à la pose : `node scripts/echtzeit-karte.mjs` ; E5 y retire en plus `kraftstoff` des clés LN, sur-approximation de l'ancien `lnFehltFuerMa` voisin de la requête `["kraftstoff","ma-warnung"]`), `design.klassen-existieren` (`.kf-gruppe` de `SakraLnBereich.jsx`, AUD-D08-418).

## 6. À appliquer / déployer (coordinateur)

- **Aucune migration** dans ce lot.
- **Edge `push-dispatch`** à redéployer (`node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> push-dispatch --no-verify-jwt`) pour le résumé des rafales. Sans redéploiement, tout le reste fonctionne (le SW accepte l'ancien et le nouveau payload).
- Le front (sw.js, manifest, index.html, app) part avec le build.
