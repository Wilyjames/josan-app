# notif-bout-en-bout — INVENTAIRE (sans code) — 06.11.2026, base a1f95e4a4

## Chaîne commune (tous les types passent par elle)
| Maillon | Où | État |
|---|---|---|
| E1 émission client `sende`/`sendeAlle` (gardes `pruefeEmpfaenger`, `zielFehler`) | src/modules/notifications/repository.js:2041, :2088 | existe |
| E2 écriture serveur `glocke_senden` (an → profils, `ma:` sans compte → Verwaltung) | 20261106140200_anrufen_glocke_melder_vom_server.sql (glocke_senden) ; `glocke_empfaenger` 20261029180800:67 | existe |
| E2' mode `kv` : copie table par Edge `notify` seulement si `istPushAdresse` | repository.js:2341 `/^(ma:.+|konto:.+|dispo:.+)$/`, :2364 | **diverge** : `an:"dispo"` nu → cloche oui, push NON en kv ; push OUI en tables |
| E3 cloche : lecture `glocke_meldungen`, compteur, Realtime `notifications` | repository.js:1130 ; realtimeTabellenKarte.js:6 ; hooks.js:145 (20 s) ; publication p9b:31 | existe |
| E3' message SW « push-eingang » → rafraîchit la cloche | hooks.js:95 | existe |
| P1 abonnement appareil (VAPID, `push_geraet_eintragen`, renouvellement) | push.js:139/:235 ; sw.js:306 ; AuthGate.jsx:679 | existe (couverture/invite = lots rappels-push, ma-erreichbarkeit) |
| P2 horloge `push-uhr` (cron * * * * *) → Edge `push-dispatch` | 20260925090100:37 ; push_uhr_ticken 20261022221000 | existe |
| P3 prise `push_faellige_beanspruchen` | 20261022223000:228 | **cassé** : aucun filtre `gelesen_am`/`bestaetigt_am` → un avis déjà lu dans l'app sonne quand même (et jusqu'à 6 h plus tard sur reprise) |
| P4 envoi, regroupement ≥3, purge 404/410 | push-dispatch/index.ts | existe |
| P5 affichage SW (vibration, pastille, kritisch persistant) | sw.js:196 | existe |
| P6 clic → `/?notif=<id>` | sw.js:263 ; NotificationBell.jsx:48, :130 | **partiel** : la cloche s'ouvre, l'avis désigné n'est ni ouvert ni mis en avant (id ignoré) ; le résumé pousse `quelle_id` au lieu de l'id de ligne (push-dispatch sammelPayload) |
| P7 mise à jour du SW / de l'app | sw.js:325 | **cassé** : `if (url.searchParams.has("frisch")) return;` est DANS le commentaire de la ligne → la Versionswache (versionsWache.js:62) peut recevoir la copie en cache : un téléphone garde l'ancien code de notification |
| M  e-mail | aucune (admin-accounts = invitation / mot de passe seulement) | **manque pour tous les types** — décision le propriétaire (hors code tant que non tranché) |

## Type × maillon (familles ; émetteurs : 76 fichiers, 161 appels)
Légende : ✓ existe · ✗ manque · ⚠ cassé/partiel. Colonnes : Év.→E1 | E2 | E3 | P(push) | Clic | Mail
| Famille / types | Émetteur | E1 | E2 | E3 | P | Clic | Mail |
|---|---|---|---|---|---|---|---|
| Schicht : schicht_zuweisung/_aenderung/_problem, baustelle_storniert, zuweisung_status (triggers SQL retirés : qcm_e2, audit_e6 « nur aus der App ») | App.jsx (23 appels), planSenden.js, ereignisse.js:455/501/185 | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| Bestätigung offen / rappel J+1 J+3 (cron ma-fristen-glocken) | 20261106120600 (ma-erreichbarkeit, en vol) | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| Antrag : antrag_neu/_entschieden/_rueckfrage/…, tausch_*, vorschuss_*, urlaub_freigabe, krank_im_urlaub | antraege/repository.js, abwesenheit/wirkung.js | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| Chat / Mitteilung : chat_dispo, mitteilung, anschlag | ereignisse.js:1763/1829/675, dispoteam | ✓ | ✓ | ✓ | ⚠P3 (+E2' si `dispo` nu en kv) | ⚠P6 | ✗ |
| Dokument : dokument, dokument_ablauf (cron dokumente-ablauf 06:00) | lib/dokument/ablage.js ; 20261105040000 | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| LN : ln_unterschrift_angefordert + rappels SQL | ln/unterschriftAnfordern.js ; 20261105040200/050100 | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| Kraftstoff : tankbeleg_*, kraftstoff_* (23 types) | kraftstoff/repository.js, KraftstoffWaechter | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| Sakra / Notfall : ma_notfall, ma_problem, ma_absage (melder serveur) | notfallSakra.js, maMeldung.js | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| Material : material_*, ausgabe, rueckgabe, verbrauch, defekt_erledigt | material/repository.js, MaterialWaechter, ereignisse.js:704-1116 | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| Dispo / Aufgaben / Ziele / Entscheidungen / Rechte | koordination, statistik, ereignisse.js:1149-2063 | ✓ | ✓ | ✓ | ⚠P3 (+E2') | ⚠P6 | ✗ |
| Unterkunft-Fristen (cron 05:47), Fuhrpark TÜV, Lohn, Verwaltung | unterkunft, fuhrpark, lohn, verwaltung | ✓ | ✓ | ✓ | ⚠P3 | ⚠P6 | ✗ |
| push_fehlt (hebdo), push_probe | rappels-push (en vol) ; 20261022224000 | ✓ | ✓ | ✓ | ✓ | — | ✗ |

Aucun type « sans cloche » trouvé : chaque domaine nommé émet. Les défauts sont TRANSVERSES (P3, P6, P7, E2'), ils touchent tous les types à la fois.

## Plan des bancs et correctifs (fichiers libres de tout lot en vol)
1. **P3** — banc pglite `src/__tests__/notif-bout-en-bout/p3-gelesen-sonnt-nicht-pglite.test.js` : un avis lu (ou accusé) avant la prise n'est PAS pris ; un avis non lu l'est. Rouge sur la base. Correctif : migration `20261107120000_notif_gelesen_sonnt_nicht.sql` (`push_faellige_beanspruchen` + `gelesen_am is null and bestaetigt_am is null and abgelehnt_am is null`, `push_ergebnis='gelesen_vorher'`), non posée.
2. **P7** — banc unitaire `sw-frisch.test.js` : le SW laisse passer `?frisch=` au réseau. Correctif : sw.js:325 sur deux lignes.
3. **P6** — banc unitaire `tieflink-oeffnet-die-meldung.test.jsx` : `?notif=<id>` ouvre la cloche ET met l'avis en tête/en évidence (id de ligne ou `quelle_id`). Correctif : NotificationBell.jsx (+ logic.js).
4. **E2'** — banc unitaire : en `kv`, `an:"dispo"` suit la même règle push qu'en tables. Correctif : PUSH_ADRESSE (repository.js:2341) — seulement si le comptage (Q1) montre `read_from.notifications = kv` en prod ; sinon, déclaré sans objet.
5. **Mail** — rien sans décision.

## Après (tour 1, 06.11.2026)
| Maillon | Avant | Après | Banc |
|---|---|---|---|
| P3 prise push | ⚠ lu/accusé/refusé sonnait | ✓ non pris, motif `erledigt_vor_push` (migration 20261107120000, non posée) | p3-gelesen-sonnt-nicht-pglite (4) |
| P6 clic | ⚠ cloche ouverte, id ignoré | ✓ l'avis désigné s'ouvre comme sous un clic ; absent → cloche ouverte | p6-tieflink-oeffnet-die-meldung (6) |
| P7 SW `?frisch` | ⚠ garde dans un commentaire | ✓ garde exécuté | p7-sw-frisch (4) |
| E2' kv `dispo` nu | diverge | en attente de Q1 (comptages) | — |
| Mail | ✗ | ✗ (décision le propriétaire) | — |
Dans la matrice par famille, les colonnes P et Clic passent de ⚠ à ✓ pour toutes les familles. La colonne Mail reste ✗.
Mutants : 10 sur 10 tués (P7 ×3, P6 ×3, P3 ×4). Limite : l'effet P6 est tenu par la fonction pure et la source, car il n'y a pas de DOM dans le dépôt.

## Décision e-mail (tranchée par le lot, règle d'autonomie du 06.11)
Pas d'e-mail pour les avis, et pas de lot à part. Raisons, tirées du Wortlaut :
- Aucune clause ne demande l'e-mail pour les avis. « À l'extérieur de l'app », c'est le téléphone : 526 (« aucune notification ne fonctionne dans l'app »), 531 (« la cloche bouge »), et la chaîne push du 24.09.
- L'envoi d'e-mails a été remis à plus tard par le propriétaire (335, 01.10, 23h33 : « on va travailler sur le serveur des mail une autres fois »). Le domaine expéditeur n'a ni SPF, ni DKIM, ni DMARC : des avis par e-mail finiraient dans les spams.
- Un e-mail par avis doublerait le push, contre la règle E5 « pas de spam ».
À rouvrir le jour où la clause 335 est reprise.

## Tour 3 (06.11, après les comptages prod Q1 à Q5)
- **Q1 = tables** : E2' (mode kv) n'est pas actif en prod. Le correctif est gardé en file, non urgent.
- **Q3 : 97 % des avis restent sans push, faute d'appareil relié.**
  - Couverture de l'invitation (rappels-p2 8c7144316, lecture seule) : l'invite est sur l'écran d'arrivée de CHAQUE profil Dispo (Lage, clause 384) et sur l'écran « heute » du Mitarbeiter. La carte QR apparaît sur PC sans téléphone, l'aide d'installation sur iPhone sans PWA. Les rappels hebdomadaires visent role ∈ {disposition, mitarbeiter} : ce sont les seuls rôles de compte en prod (Q2). Aucun trou par rôle ni par appareil. Les 97 % viennent de ce que rappels-push n'est pas encore en prod.
  - **D1 (nouveau)** : indicateur « 📵 N von M Mitarbeitern erhalten keine Push-Nachricht » dans la cloche de la Dispo, qui sépare « Kein Handy verbunden » et « Kein App-Konto ». Il repose sur la RPC push_erreichbarkeit() (migration 20261107120100, non posée, droit plan.select ou plan.write). Elle ne renvoie que la clé et le nom, jamais un endpoint.
- **Q4 dokumente-ablauf** : pas de nouveau cron. Le rôle est tenu par ma-fristen-glocken (actif) et par waechter-uhr (qui appelle dokumente_ablauf_pruefen si waechter_uhr.aktiv). Q6 demandé à A.
- **A5 (audit)** : file de reprise persistante dans tabelleSenden (warteschlange.js). Le lot exact est gardé par compte, rejoué au montage et à `online`, oublié après 24 h ; un refus du serveur n'est jamais rejoué. Cela couvre A3 quand l'échec vient du réseau.
- **A3 (audit)** : branche à part coord/notif-a3, partie de 077e2e1c5 (ma-erreichbarkeit). Le toast d'erreur nomme ceux dont la cloche a échoué.

| Maillon | Avant | Après |
|---|---|---|
| Visibilité Dispo de l'injoignable | ✗ | ✓ D1 |
| Cloche émise hors réseau | ✗ perdue (console.warn) | ✓ rejouée (A5) |
| Plan senden : cloche perdue | ⚠ muette | ✓ toast err nominatif (A3, branche à part) |

## Tour 4 (06.11) — audit C.aud-notif : A12, A7, A11
| Défaut | Avant | Après | Banc |
|---|---|---|---|
| A12 PAIE : la cloche groupée « Plan senden » se soldait à la 1re Schicht ; les Schichten 2..N restaient offen sans rappel | ✗ | ✓ la cloche porte ses Schichten (ziel.schichten, planStille.js) et ne tombe qu'à la dernière réponse (schichtenGlockenErledigen relit state:conf2 ; si la lecture échoue, la cloche reste). Le texte dit « N Schichten » | a12-sammelglocke-erste-schicht (audit) + a12-sammelglocke-zu-ende (7) |
| A7 : une Aufgabe réattribuée ne sonnait pas chez le nouveau porteur | ✗ | ✓ elle sonne chez le nouveau et se retire chez l'ancien (id stable aufgabe-zugewiesen:<id>:<rolle>). Une tâche close ne sonne pas | a7 (audit) + a7-alte-glocke-geht (4) |
| A11 : un résumé push en échec (429/5xx) repartait en N pushes | ✗ | ✓ regroupé de nouveau par appareils manqués | a11-sammel-nach-fehler (5) |
Hors lot : A9 (dispoteam) → B.dispo. A10, 2e moitié (retrait non propagé au téléphone) : ouvert.
Limites : l'ancienne cloche d'une Aufgabe émise AVANT ce correctif n'a pas d'id stable et ne peut pas être retirée. push-dispatch n'est vérifié que par transpilation (pas de deno ici).

## Tour 5 (06.11)
- A12, le geste : la cloche répond pour toutes les Schichten de l'avis (schichtGruppe.js) ; l'accusé n'est posé qu'à la dernière.
- A10, 2e moitié : à l'ouverture de l'app, la barre du téléphone suit la cloche (telefonAufraeumen.js). Ce qui est retiré ou lu est fermé ; un kritisch non accusé et le résumé restent tant que quelque chose est ouvert. Un push de fermeture est exclu (userVisibleOnly). Limite : sans ouverture de l'app, la notification retirée reste dans la barre.
- E2' : SANS OBJET, décision du lot. La prod lit en tables avec kv:aus (Q1) ; en kv, l'exclusion de `dispo` nu est écrite comme un choix (repository.js:2338-2340). On ne change pas une voie morte.
