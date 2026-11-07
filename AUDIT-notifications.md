# AUDIT — Dispoteam / Chat / NOTIFICATIONS (LAUF 4, auditeur adverse)

Cible : prod `a1f95e4a4` (train 22). Bancs dans `bancs/` : à copier sous
`src/__tests__/audit-notif/` du checkout cible, puis `npx vitest run <fichier>`.

État : **EN COURS** — lus : push-dispatch, glocke_senden, push_geraet_*, notify, push.js, sw.js, planSenden (cloche d'affectation).

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| A1 | **Majeur (droits)** | supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql:135-145 | Un salarié écrit une cloche **de sa plume** (typ, titre, texte, `kritisch`, `ziel` libres) à n'importe quel collègue `ma:<clé>`, poussée sur son téléphone — seuls `mitteilung`/`anschlag` sont refusés. | `bancs/a1-glocke-ma-an-kollegen-pglite.test.js` ROUGE |
| A6 | **Majeur (droits) + perte** | supabase/migrations/20261010110000_w532_glocke_tabellen.sql (glocke_zurueckziehen, seule définition) | Retrait par `quelle_id` chez TOUS les destinataires, ouvert à tout compte : ① un lecteur LNB ouvre un fil → la cloche disparaît chez l'Admin et les autres LNB non lue ; ② un salarié retire l'Absage d'un collègue chez l'Einsatzleitung. | `bancs/a6-glocke-zurueckziehen-fuer-alle-pglite.test.js` ROUGE (2) |
| A12 | **Majeur (paie indirecte)** | src/modules/einsatzsteuerung/planStille.js:63-69 + notifications/repository.js:2189-2205 | « Plan senden » plie N Schichten d'un homme en UNE cloche dont le `ziel` est la 1re ; « Bestätigen » dans la cloche ne confirme que celle-là, et la réponse retire la cloche → les N-1 autres restent offen (rouge, heures non comptées, Wortlaut 167) sans plus aucune cloche. | `bancs/a12-sammelglocke-erste-schicht.test.js` ROUGE (sous `src/modules/bestaetigung/__tests__/audit-notif/`) |
| A3 | **Majeur** | src/modules/einsatzsteuerung/planSenden.js:241-247 | « Plan senden » : si l'envoi des cloches d'affectation échoue, la semaine est déjà marquée reçue (waState), le toast a dit « gesendet », la perte ne laisse que `console.warn` — ni Verlauf, ni toast d'erreur, ni reprise. | `bancs/a3-plan-senden-glocke-verloren.test.js` ROUGE (placer sous `src/modules/einsatzsteuerung/__tests__/audit-notif/`) |
| A2 | **Majeur (pwa)** | public/sw.js:325 | Le laissez-passer `?frisch=` de la Versionswache est tombé DANS le commentaire de la ligne : le worker intercepte la requête « à côté de tout cache ». | `bancs/a2-sw-frisch-durchlassen.test.js` ROUGE |
| A5 | **Majeur (systémique)** | src/modules/bestaetigung/repository.js:57-60 (+ ~34 sites `catch → console.warn`) | Aucune file de reprise pour les cloches : le magasin met une saisie hors ligne en Warteschlange, la cloche qui l'accompagne meurt dans la console. Cas réel : l'Absage d'un salarié arrive au plan, l'Einsatzleitung n'est jamais sonnée. | `bancs/a5-absage-glocke-verloren.test.js` ROUGE (sous `src/modules/bestaetigung/__tests__/audit-notif/`) |
| A4 | **Majeur** | src/modules/notifications/components/NotificationBell.jsx:47-49, 128-134 | Le clic sur un push ouvre la cloche, pas « la partie correspondante » : l'id de `?notif=<id>` est lu puis jeté, l'avis visé n'est ni ouvert ni désigné. | recette ci-dessous |
| A7 | **Majeur** | src/modules/koordination/repository.js:387-389 | Une Aufgabe RÉATTRIBUÉE (besitzerRolle changé sur une tâche existante) ne sonne pas chez le nouveau porteur : l'émission est sous `if (!alt && …)`. | `bancs/a7-aufgabe-umgehaengt-ohne-glocke.test.js` ROUGE (sous `src/modules/koordination/__tests__/audit-notif/`) |
| A8 | Majeur (connu) | supabase/migrations/20261031122000_w1k2_waechter_uhr.sql:60-72 | QCM Q-143 « cloches automatiques sans navigateur ouvert → tâche serveur » : `waechter_uhr.aktiv=false`, `uebernommen='{}'` ; aucune tâche cron ne lit `erinnerungen` (rappels Bestätigung). Les rappels n'existent que si un profil est en ligne. Suivi par `rappels-push` (train à venir) : à rejouer sur train 23. | recette : `select aktiv, uebernommen from waechter_uhr` ; `cron.job` sans job lisant `erinnerungen` |
| A9 | Mineur | src/modules/dispoteam/nachrichtenRepository.js:31-37 | Message Dispo-Team à plusieurs comptes : la boucle d'émission est DANS le `try` — le 1er échec saute les destinataires suivants (même famille que A5). | recette : `sende` rejette au 1er appel → 1 tentative sur N |
| A10 | Mineur | supabase/migrations/20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql (push_faellige_beanspruchen) + repository.js:2375 | Le push part même si l'avis a été LU dans l'app entre-temps (`gelesen_am` non regardé) ; un retrait (`zurueckgezogen_am`) ne ferme jamais la notification déjà affichée sur le téléphone (pas de message « close »/tag). Ex. : « Neue Schicht » reste sur l'écran verrouillé après le storno. | recette PGlite : ligne lue < 1 min → réclamée quand même |
| A11 | Mineur | supabase/functions/push-dispatch/index.ts:252-258 | Résumé (≥3 avis) : si un appareil répond 429/5xx, `p_rest` est posé sur CHAQUE ligne du groupe → au tour suivant elles repartent `einzeln` : N vibrations au lieu d'un résumé (contraire au Lot E5 « pas de spam »). | `bancs/a11-sammel-zerfaellt.test.js` ROUGE (3 envois au lieu de 1) |

## A1 — glocke_senden : salarié → collègue, contenu libre

- **Wortlaut** : QCM 30.10 E1 « Salarié seulement vers la Dispo et vers lui-même ; pas d'écrasement entre expéditeurs » (+ exception nommée `ma_notfall` → Sakra).
- **Code** : la garde ne refuse que `konto:%`, une adresse non `ma:`, ou `typ in ('mitteilung','anschlag')`. Tout autre `typ` vers `ma:<autre>` passe. Le commentaire de la migration E1 assume ce compromis (Schichttausch, Fahrgemeinschaft adressés « par l'app »), mais le serveur ne vérifie **aucun Sachverhalt** : l'RPC est appelable directement.
- **Scénario** : le salarié A (m01) appelle `rpc('glocke_senden', [{an:'ma:m02', typ:'lohn_freigabe', prioritaet:'kritisch', titel:'Lohn gesperrt — sofort im Büro melden', ziel:{view:'lohn'}}])` → une ligne `notifications` pour B, push « kritisch » sur son téléphone, cloche rouge exigeant l'accusé. Même chose avec `ma_notfall` vers n'importe quel collègue (exception E1 ouverte à tous les `ma:`, pas au seul Sakra).
- **Banc** : `bancs/a1-glocke-ma-an-kollegen-pglite.test.js` — attendu `{refus:true, lignes:0}`, reçu `{refus:false, lignes:1}`.
- **Piste (pour B)** : liste fermée des `typ` qu'un MA peut adresser à `ma:<autre>` (schichttausch, fahrgemeinschaft_*, ma_notfall→Sakra du jour), prioritaité plafonnée à `wichtig`, `ziel.view` imposé par typ.

## A3 — Plan senden : cloche d'affectation perdue en silence

- **Wortlaut** : 167 « dès qu'un Mitarbeiter est planifié, il reçoit IMMÉDIATEMENT la notification » ; ordre du 24.10 : la cloche part au clic « Plan senden » (planSenden.js:184-188). Engagement n°158 rappelé à App.jsx:8866-8870 : « une cloche perdue laisse sa ligne au Verlauf ».
- **Code** : planSenden.js:229 pose `waState` (l'homme « a reçu »), 232 toaste le succès, puis 241-247 `meldeAlle(avise)` dans un `try { } catch { console.warn }`. Aucune file de reprise côté repository (`senden`, repository.js:1800, relance l'erreur). Avec `nurNeue`, le prochain envoi saute ces hommes : la cloche n'est jamais réémise.
- **Scénario** : l'Einsatzleiter clique « Plan senden » sur le chantier en 4G faible ; les Mitteilungen passent, `glocke_senden` tombe en `Failed to fetch`. Écran : « Plan an 12 Mitarbeiter gesendet ». Aucun téléphone ne sonne, aucune Bestätigung n'est demandée, le planificateur ne le sait pas ; les noms restent rouges.
- **Banc** : `bancs/a3-plan-senden-glocke-verloren.test.js` — `nurConsole: true` (attendu false).
- **Piste** : en cas d'échec, `logEreignis({aktion:'notification_nicht_zugestellt'})` + toast `err`, et ne pas poser waState (ou une file de reprise).

## A2 — sw.js : `?frisch=` intercepté

- **Ordre** : Inhaber 04.11 (versionsWache.js:2-20) « ignorer tout ce qui était en attente … commencer à zéro » ; la Wache promet « an JEDEM Cache vorbei (`?frisch=`, `no-store`, der Worker lässt diese Anfrage durch) ».
- **Code** : public/sw.js:325 `if (url.origin !== self.location.origin) return; // laisse passer Supabase & co. if (url.searchParams.has("frisch")) return;` — le second `if` est du commentaire. La requête suit la voie « page » (sw.js:432-452) : course réseau vs cache de 1,5 s → réseau lent = l'ancienne `index.html` revient à la Wache, qui ne voit pas la nouvelle version ; chaque réponse est aussi rangée sous une clé `?frisch=<ts>` neuve (toutes les 5 min et à chaque retour d'onglet), que `beschneideCache` (qui ne taille que `/assets/`) ne retire pas avant l'activation suivante.
- **Scénario** : un salarié sur chantier (réseau > 1,5 s) garde le build d'avant le hotfix ; la Wache, censée le forcer, lit la copie.
- **Banc** : `bancs/a2-sw-frisch-durchlassen.test.js` (charge le vrai sw.js en VM) — `respondWith` appelé (attendu : non).

## A5 — pas de file de reprise pour les cloches (systémique)

- **Wortlaut** : 169 « la notif quand quelqu'un absagt / accepte … reçue EN PRIORITÉ par l'Einsatzplanung » ; 484-492 « bonnes personnes, bon moment » ; 1210 « aucune action sans suite ».
- **Code** : `storage.js` met en file (Warteschlange) toute écriture KV coupée du réseau ; `notificationsRepository.sende/sendeAlle` n'a pas de file (`senden`, repository.js:1800-1806, relance l'erreur ; `fehlversuche` ne sert qu'à suspendre). Les appelants avalent : bestaetigung/repository.js:57-60 `melde` → `console.warn`. ~34 sites suivent le même motif (`grep -E 'catch \(e\) \{ console.warn\("\[[a-z-]+\] (notification|glocke|notif)'`), 159 appels à `sende(Alle)`.
- **Scénario** : un Sakra dans un tunnel tape « Ablehnen — krank » ; conf2 part en file et arrive au serveur 20 min plus tard ; la cloche `zuweisung_status` « wichtig » vers `dispo:einsatzleiter` est morte à la première tentative. L'Einsatzleiter n'est jamais sonné ; il découvre le rouge à l'œil, ou pas.
- **Banc** : `bancs/a5-absage-glocke-verloren.test.js` — Absage écrite, cloche tentée, `nurConsole: true`.
- **Piste** : une file persistante côté repository (même mécanique que la Warteschlange) rejouée au retour réseau, idempotente par `quelle_id` (le serveur dédoublonne déjà sur `(empfaenger_id, quelle_id)`).

## A4 — clic push : la cloche s'ouvre, l'avis visé non

- **Wortlaut** : 58 « chaque notification doit ouvrir la partie correspondante pour le bearbeitung du fall » ; 169 (D) « au clic, elle montre SPÉCIFIQUEMENT la chose concernée, EN GRAND ».
- **Code** : sw.js:263-293 ouvre `/?notif=<id>`. `tieflinkLesen` (logic.js:597) rend `{id, adresse}` ; NotificationBell.jsx n'en garde que l'existence (`open` initial, l.47-49) puis efface le paramètre (l.128-134). `lien.id` n'est lu nulle part (grep `tieflinkLesen` : 2 usages, tous deux sans `.id`). L'avis n'est ni marqué lu, ni ouvert via `onOpen(n)` (qui, lui, sait naviguer vers `n.ziel`).
- **Scénario** : un salarié reçoit « Neue Schicht zugewiesen — bitte bestätigen », tape la notification : l'app s'ouvre sur la liste de la cloche, il doit retrouver la ligne et retaper. Le push « Ihr Antrag wurde entschieden » idem.
- **Recette rouge** : rendre `<NotificationBell>` avec `window.location = '/?notif=<quelle_id>'` et une liste contenant cet avis avec `ziel:{view:'plan'}` → attendu `onOpen` appelé avec cet avis ; reçu : jamais. (Banc composant à écrire par B avec les mocks de `useNotifications`.)

## A6 — glocke_zurueckziehen : n'importe qui retire n'importe quoi, chez tout le monde

- **Wortlaut** : 22 « une seule cloche … avec priorités et accusés de lecture » ; QCM E1 « pas d'écrasement entre expéditeurs » ; 50 routage strict par profil.
- **Code** : `update notifications set zurueckgezogen_am = now() where quelle_id = any(p_ids) and zurueckgezogen_am is null` — aucun filtre `empfaenger_id = auth.uid()` ni `absender_id = auth.uid()`, EXECUTE à `authenticated` (garde-fou A01, 20261026100000:102). La fonction `notify` (aktion zurueckziehen) restreint, elle, le MA à `empfaenger_id/absender_id = soi` : les deux portes divergent.
- **Appelant légitime qui casse déjà** : chat/repository.js `raeumeFadenGlocken` → `chatNotifIdsFuerKanal` → ids `chat:<konv>:<msg>:dispo:<profil>` ; la même `quelle_id` est posée chez chaque compte du profil + l'Administrator (glocke_empfaenger) ; le premier qui ouvre le fil solde la cloche de tous.
- **Scénarios** : ① deux LNB et l'Admin reçoivent « Neue Nachricht: Baustelle X » ; LNB1 ouvre → LNB2 et l'Admin n'ont plus rien, sans l'avoir lu (push déjà parti, cloche vide). ② un salarié appelle `rpc('glocke_zurueckziehen', {p_ids:['zuweisung-status:m02:…:abgelehnt']})` (préfixe public dans le bundle, clé = maId:semaine:case) → l'Absage de m02 disparaît de la cloche de l'Einsatzleitung.
- **Banc** : `bancs/a6-glocke-zurueckziehen-fuer-alle-pglite.test.js` — ① `{lnb2:0, admin:0}` (attendu 1/1) ; ② retrait accepté.
- **Croisement** : déjà relevé par `audit-prod-0611/8-analyse-sql-prod.md` §1b (majeur, retrait par devinette de `quelle_id`). Ce que j'ajoute : l'appelant LÉGITIME du chat (`raeumeFadenGlocken`) produit la perte tous les jours, sans malveillance.
- **Piste** : deux portes — « je solde MA cloche » (`empfaenger_id = auth.uid()`) pour les lecteurs, « je retire ce que J'AI émis » (`absender_id = auth.uid()`, ou Dispo avec droit) pour les émetteurs ; `raeumeFadenGlocken` doit appeler la première.

## A7 — Aufgabe réattribuée sans cloche

- **Wortlaut** 12 : « l'administration, le chef d'équipe, le GF peut attribuer des tâches à n'importe quel autre profil … et le dit profil doit pouvoir y répondre et s'organiser par rapport à la deadline ».
- **Code** : `todoSpeichern` accepte `besitzerRolle` modifié sur une tâche existante (repository.js ~277 `uebernehmen("besitzerRolle")`) ; la cloche `aufgabeZugewiesenNotif` ne part que pour `!alt` (l.387). L'ancien porteur garde sa cloche (aucun retrait).
- **Scénario** : la Chefin attribue « LN nachfassen » à l'Einsatzleitung, se reprend et la passe au LN-Management : LNB n'est jamais sonné, l'Einsatzleitung garde une cloche pour une tâche qui n'est plus la sienne.
- **Banc** : témoin (1re attribution sonne chez einsatzleiter) vert ; réattribution → `nachher: 0` (attendu 1).

## A12 — la cloche groupée se solde sur la première Schicht

- **Wortlaut** 167 : « tant qu'il n'a PAS confirmé, son nom reste ROUGE et RIEN ne se calcule à son nom (heures NON comptées) » ; 10 « il peut accepter tout et … einzel einzel ».
- **Code** : `zuweisungAvise` (planStille.js:63-69) garde la PREMIÈRE Schicht de chaque homme : texte « <1re Baustelle> — bitte bestätigen », `ziel {weekTag, block, tag}` de cette seule Schicht. La cloche MA (App.jsx:19838-19886) écrit `bestaetigungRepository.antwort` pour CETTE Schicht (toast « Schicht bestätigt ») puis l'accusé ; `antwort` appelle `schichtGlockenErledigen` (bestaetigung/repository.js:370) qui retire la cloche. Aucune autre cloche ne porte les jours 2..N ; « Ganze Woche bestätigen » n'est pas proposé par la cloche.
- **Scénario** : Anna est planifiée lundi–vendredi sur deux chantiers ; elle reçoit « Neue Schicht zugewiesen — B1 — bitte bestätigen », tape « Bestätigen » : lundi passe au vert, la cloche disparaît. Mardi–vendredi restent rouges, ses heures ne comptent pas, l'Einsatzleitung voit 4 Schichten non confirmées ; Anna croit avoir tout confirmé.
- **Banc** : `bancs/a12-sammelglocke-erste-schicht.test.js` — témoin (1 cloche posée) vert ; après la réponse sur la Schicht 1 : `glockenUebrig: 0` (attendu 1 tant que 2 Schichten sont offen).
- **Piste** : la cloche groupée porte la semaine (`ziel {weekTag}`) et son « Bestätigen » mène à « Ganze Woche bestätigen » / à la liste des jours ; ou une cloche par Schicht ; ne retirer la cloche groupée que quand plus aucune Schicht de l'homme n'est offen.

## Matrice type × canal (prod a1f95e4a4)

Canaux : **Cloche** (ligne `notifications`, compteur `zaehleUngelesen`, lu/accusé) · **Push** (push-dispatch, si abonné, < 6 h, `push_uhr.aktiv`) · **E-mail** · **Clic** (cloche → `onOpen(n.ziel)` ; push → `/?notif=` → A4).
Le push suit la cloche pour TOUT type (aucun filtre par type côté serveur) : s'il y a ligne, il y a push. **E-mail : aucun envoi d'avis par e-mail n'existe (seule fonction e-mail : invitations `admin-accounts`) ; le Wortlaut ne le demande pas → « pas prévu ».**

| Événement (typ) | Émetteur | Destinataire | Cloche | Push | E-mail | Clic | Constat |
|---|---|---|---|---|---|---|---|
| Schicht zugewiesen (`schicht_zuweisung`) | client, au « Plan senden » (planSenden.js) | `ma:<id>` | UNE cloche par homme ; **se solde sur la 1re Schicht** (A12) ; **perdu** si l'envoi échoue | suit | pas prévu | cloche ok / push → cloche seule | A3, A4, A5, **A12** |
| Schicht avant « Plan senden » | client (App.jsx:8882) | `ma:<id>` | **muet voulu** (ordre 24.10) — non tracé au Verlauf | — | pas prévu | — | voulu |
| Schicht geändert (`schicht_aenderung`, `schicht_uhrzeit_geaendert`) | client (`melde`, App.jsx) | `ma:<id>` | ok ; échec → Verlauf, pas de reprise | suit | pas prévu | idem | A5 |
| Schicht storniert / Ausfall (`baustelle_storniert`) | client | `ma:<id>` | ok ; échec → pas de reprise ; trigger serveur retiré (E6) | suit ; le « Neue Schicht » déjà affiché reste | pas prévu | idem | A5, A10 |
| Schicht entfernt (`schicht_entfernt`, kritisch) | client | `ma:<id>` | ok | suit (high) | pas prévu | idem | A5 |
| Réponse MA bestätigt/abgelehnt/pendeln (`zuweisung_status`) | client MA | `dispo:einsatzleiter` (+ master, droles) | ok en ligne ; **perdu** hors ligne | suit | pas prévu | idem | **A5** ; retirable par un tiers **A6** |
| Rappel « pas encore bestätigt » | — (table `erinnerungen` sans lecteur) | Einsatzplaner | **absent** sans navigateur | — | pas prévu | — | A8 (rappels-push) |
| Chat de chantier (`chat_nachricht`) | client | `dispo:<profil>` + `ma:<id>` | ok ; **effacée chez tous** quand UN lecteur ouvre | suit | pas prévu | idem | **A6**, A5 |
| Mitteilung Dispo → MA (`mitteilung`) | client | `ma:<id>` | ok | suit | pas prévu | idem | A5 |
| Dispo-Team DM (`dispo_nachricht`) | client | `konto:<id>` | ok ; 1er échec saute les suivants | suit | pas prévu | idem | A9 |
| Aufgabe zugewiesen (`aufgabe_zugewiesen`) | client (koordination) | `dispo:<profil>` | ok à la création ; **absente** à la réattribution | suit | pas prévu | idem | **A7** |
| Aufgabe Erinnerung (`aufgabe_erinnerung`) | client (todo) | `dispo:<profil>` | ok ; réessai au passage suivant (buch) | suit | pas prévu | idem | — |
| Todo serveur (`todo_zugewiesen`, trigger `trg_60_zuweisung`) | serveur | — | **pas de doublon** : les todos vivent en KV, la table n'est pas écrite | — | — | — | — |
| Notfall MA (`ma_notfall`) | client MA | `ma:<Sakra>` / dispo | ok ; **ouvert vers tout `ma:`** | suit (high) | pas prévu | idem | **A1** |
| Glocke libre MA → collègue (tout autre typ) | RPC directe | `ma:<autre>` | **accepté à tort** | suit | — | — | **A1** |
| Fristen MA / Dokument-Ablauf / Unterweisung / Unterkunft | serveur (cron `ma-fristen-glocken`, `dokumente-ablauf`, `unterkunft-fristen-glocken`) | dispo / ma | ok sans navigateur | suit | pas prévu | idem | — (lus en surface) |
| Tankbeleg-Mahnung, UK-Bedarf/Leerstand/Freigabe | client (Wächter) | profils | **seulement si un profil est en ligne** | suit | pas prévu | idem | A8 |
| Push-Probe (`push_probe`) | client → RPC | soi (un appareil) | — | ok | — | — | — |

Abonnement push : un appareil partagé change de propriétaire proprement (`push_geraet_eintragen` supprime la ligne de l'ancien compte), 10 appareils max par compte, désabonnement à la déconnexion (`pushAbmelden`), refus 403 → marque `abgelehnt_am` + réabonnement au chargement, 404/410 → purge. Pas de constat sur ce tronçon.

## Croisements avec audit-prod-0611

- 2-domaines-collisions C2 (12 `unterkunft_freigegeben` restés dans `state:notifv2`, que la cloche ne lit plus) : même famille que A5 — une cloche qui n'atteint pas la table est perdue sans trace.
- 4-code-ecrans-ancres m1 : `glockeManquante` (`kraftstoffRepository.vorschussFehlend`, `verwaltungRepository.mitarbeiterEntfernt`) — non rejoué ici.
- 1-schema-migrations l.77-78 : `notfallSakraFinden` rend `null` sur colonnes absentes → `maMeldungSenden` envoie l'alerte Notfall sans Sakra — à rejouer sur train 23 (touche A1 : l'exception `ma_notfall`).
- La cloche lit la table en prod (C2) : la matrice ci-dessus vaut pour le backend `tables`.

## Reste à lire

- `assistent` (relais `assistent_relais`, wache) et `gemeinsam` : non lus.
- `NotificationCenter.jsx` (actions inline Bestätigen/Ablehnen côté MA, Wortlaut 122) : lu en surface.
- Banc `notif-bout-en-bout` de B : à relire quand annoncé.
- Rejouer A1–A11 sur le sha du train 23.

## Relecture du RENDU de B — coord/notif-bout-en-bout e1982b6f3 (base a1f95e4a4)

Verdict : **ACCEPTÉ, 2 réserves non bloquantes** (bus 20261106T210737Z → B.notif, A).
- Rejeu : `bancs/a2-sw-frisch-durchlassen.test.js` + p3/p6/p7 de B → 4 fichiers, 17/17 verts.
- P7 = A2 : clos.
- P6 = A4 : code juste ; **réserve 1** — le banc p6 vérifie l'ouverture par regex sur la source, pas par comportement ; demandé un test jsdom (`?notif=schicht:2` → `onOpen(avis schicht:2)` + `markGelesen`).
- P3 = A10 (1re moitié) : juste pour info/wichtig ; **réserve 2** — pour un `kritisch`, `gelesen_am` ne vaut pas accusé : « Alle gelesen » au bureau éteint le push d'un kritisch non accusé. 2e moitié de A10 (retrait non propagé au téléphone) ouverte.

## Relecture du RENDU de B.glocke — coord/glocke-droits df41066dc (A1)

Verdict : **ACCEPTÉ, 1 réserve résiduelle mineure**. Banc A1 rendu rejouable (dernière migration définissant `glocke_senden`) : prod ROUGE, branche VERTE. Contre-essai : `tausch_anfrage` kritisch + `ziel:{view:'lohn'}` → écrit `wichtig`, `ziel:{tab:'antr'}`. Résiduel : titre/texte libres sur les typ admis, `ma_notfall` kritisch vers tout `ma:` (pas le seul Sakra du jour) — mineur ouvert.

## Relecture du RENDU de B.glocke — coord/glocke-droits b5dd804c5 (A1 révisé + A6)

Verdict : **ACCEPTÉ — A1 et A6 clos**, réserve « ma_notfall vers tout ma: » levée (Sakra du Kasten du melder, le jour même, lu par le serveur).
- Bancs A1 et A6 rendus **rejouables** : ils chargent la dernière définition de la RPC (et, pour A1, les fonctions `glocke_*` d'appui de la même migration) ; un refus ne compte que s'il est `42501` (le premier rejeu de A1 sur cette branche était un faux vert : fonction d'appui absente du décor → 42883).
- prod a1f95e4a4 : A1 rouge, A6 ①② rouges · b5dd804c5 : 3/3 verts.
- Contre-essai sans Sachverhalt (kritisch, « Lohn gesperrt ») : `ma_notfall`, `tausch_anfrage`, `chat_nachricht` → 42501.

## Relecture des RENDU de B.notif — 91a1b150e + f2093dcc8 (notif-bout-en-bout) et c69946040 (notif-a3)

Verdict : **ACCEPTÉ — A3, A4, A5, A10 (1re moitié) clos ; R1 et R2 levées.**
- f2093dcc8 : 8 fichiers, 45/45 verts (bancs du lot + mon a2). R1 : banc de comportement p6-tieflink-verhalten (vraie cloche, 4 mutants tués). R2 : un kritisch lu non accusé est encore poussé.
- notif-a3 c69946040 : mon a3 vert (rouge sur a1f95e4a4).
- A5 : la file est dans la porte (`tabelleSenden`, warteschlange.js) — mon banc a5 (couche appelant) est **remplacé** par `a5-glocke-warteschlange` (12/12).
- D1 `push_erreichbarkeit` : droit plan.select/plan.write, le rôle mitarbeiter ne l'a pas → pas de fuite.
- Mineurs ouverts : **m-A5** un lot rejoué peut faire renaître une cloche retirée entre-temps ; **m-A3** toast 2,6 s sans ligne au Verlauf, texte « direkt informieren » alors que la file rejouera.

## État des constats (21:40Z)

| # | État |
|---|---|
| A1 | clos (glocke-droits 2baca2ca2, arbre fusionné 1170/1170) |
| A2 | clos (notif-bout-en-bout P7) |
| A3 | clos (notif-a3 c69946040, après mae) ; m-A3 ouvert |
| A4 | clos (P6 + banc de comportement) |
| A5 | clos (file warteschlange) ; m-A5 ouvert |
| A6 | clos (2baca2ca2 : 170100 repart de 120500) — **condition de train** : avec droits-fuites + glocke-zwei-masken d772bf88e |
| A7 | clos (notif-bout-en-bout 2b60498fa) |
| A8 | ouvert, connu (rappels-push) |
| A9 | ouvert (mineur) |
| A10 | 1re moitié close (P3/R2) ; retrait non propagé au téléphone ouvert |
| A11 | clos (2b60498fa, vérifié par transpilation) |
| A12 | **CLOS (3e28e65fa / notif-a12-mineurs-f05 7f4bc8eb6)** — après REJET de 2b60498fa : bancs 662/662, mutants 8/8 tués, arbre fusionné train 24 caa4fb306+7f4bc8eb6 sans nouveau rouge (18 rouges préexistants sur la base) |

## Rectificatif 21:40Z — b5dd804c5 REJETÉ en attente

`20261107170100` réécrit `glocke_zurueckziehen` depuis 120100 et perd la ligne de `20261106120500` (droits-fuites B2) : `and not (glocke_ist_stueck(n.typ, n.quelle_id) and glocke_med_verdeckt(n.quelle_id, n.an))`. Leçon de méthode : toute relecture SQL se rejoue désormais sur l'arbre FUSIONNÉ avec les lots qui redéfinissent la même fonction (droits-fuites ce17d6730 compris), bancs des deux lots ensemble.

## Rejeu sur arbre FUSIONNÉ (21:47Z) — droits-fuites × prod × glocke-droits

Script : `bancs/fusion-rejeu.sh <ref-lot>` (git merge réel sur `origin/coord/droits-fuites`, puis bancs droits-fuites + A1/A6 + bancs du lot). Bancs b2-verwaltung-medizin, b3-tour3, b4-nach-t3 (110 tests) :

| Arbre | Rouges |
|---|---|
| droits-fuites ce17d6730 seul | 0 / 110 |
| ce17d6730 + prod a1f95e4a4 | **28** — `glocke_meldungen` rend les cloches de pièces médicales (texte « Diabetes-Attest… ») au MA et aux 10 profils non médicaux |
| ce17d6730 + glocke-droits b5dd804c5 | 30 = les 28 + 2 de `glocke_zurueckziehen` (170100 perd la clause médicale de 120500) |

Cause probable des 28 : droits-fuites n'est pas rebasé sur a1f95e4a4 ; `20261106140300_glocke_meldungen_zwei_masken` (prod) redéfinit `glocke_meldungen` après 120500, sans le masque médical des pièces (T3/T4). URGENT posé à A, C, C.rel-df.

## Verdict 2baca2ca2 (21:55Z) — ACCEPTÉ sous condition de train

Arbre fusionné droits-fuites ce17d6730 + glocke-zwei-masken d772bf88e + glocke-droits 2baca2ca2 : 71 fichiers, **1170/1170** (droits-fuites, A1/A6, bancs des lots). Sans zwei-masken, les 28 rouges médicaux de `glocke_meldungen` restent : glocke-droits ne passe qu'avec les deux.

## Clôture 22:00Z — glocke-droits ee09029c3 · URGENT 28 rouges

Arbre fusionné droits-fuites ce17d6730 + glocke-zwei-masken d772bf88e + glocke-droits ee09029c3 : 71 fichiers, **1177/1177**. A1, A6 clos. Les 28 rouges médicaux = arbre sans 140300 → **condition de train** (droits-fuites et d772bf88e dans la même fusion), confirmée par C.rel-df et A ; URGENT clos.

## Verdict 2b60498fa (22:02Z)

- Acceptés : A7, A11, m-A5, m-A3 (notif-a3 f8c078a9b), masque des pièces au push. Branche : 70/70 (mes a2, a7, a11, a12 + lot).
- **A12 REJETÉ** : `zuweisungAvise` porte maintenant `ziel.schichten` et le retrait n'a lieu qu'à la dernière réponse, mais la cloche MA (App.jsx:19844-19852, inchangé) confirme `z.block/z.tag` seulement, puis `NotificationBell.jsx:184` pose `bestaetigt_am` → l'avis passe « erledigt » avec N-1 Schichten offen.
- Arbre fusionné droits-fuites + zwei-masken + 2b60498fa : 1184/1187 — 2 attendus (A1/A6 hors arbre) + `audit-schirm-rendu` ⑨ (PushErreichbarkeit absent de la liste, version droits-fuites) — mineur, à régler au train.

## Verdicts train 24 (2026-11-07)

- **A12 ACCEPTÉ** (3e28e65fa, branche notif-a12-mineurs-f05 7f4bc8eb6) : la cloche groupée confirme toutes ses Schichten ; bancs 662/662 ; 8/8 mutants tués ; rejeu sur arbre FUSIONNÉ caa4fb306+7f4bc8eb6 : aucun rouge nouveau. Les 18 rouges existent déjà sur caa4fb306 : 17 rappels-push (push-einladung-fusion 7, rappels-push-integration-pglite 9, push-einladung-team-m1 1) + 1 droits-fuites b1-ma-eigene-zeilen (« Bert confirme sa Schicht », décor daté, Schicht passée). VERDICT au bus → B.notif + A.
- **coord/rappels-p2-t24r bb4b4e1e1 ACCEPTÉ** : changement test seul vers une garde structurelle ; mutants 7/8 tués, le survivant est équivalent (`speicher.clear()` en `beforeEach`). Les 16 rouges rappels-push préexistants signalés à A (tolérer ou retirer). Dispo garde un chemin d'abonnement via `<PushOptIn>` (App.jsx:18037, 21854). VERDICT au bus → A.t24 + A.
- Restent ouverts : A8 (connu, rappels-push), A9 (B.dispo), m-A10 (garde `bereit` sans banc, mineur), audit-schirm-rendu ⑨ (PushErreichbarkeit au train).

## Verdict deltas notif-bout-en-bout + A10 (2026-11-07)

> VERDICT notif-bout-en-bout deltas — ACCEPTÉ (1 mineur, non bloquant).
> 1) patch-id --stable ÉGAUX : tour 6 e8f6fae92 = 41ac12d55 = 5dd1562cf = b17d7ccb8 (3c16acbf) ; m-A3 f89b5fd0a = f7e3ecf64 = 71318503c = f8c078a9b (0b9ed741). m-A3 relu quand même (1 ligne planSenden.js:352, texte du toast seul ; chaîne non traduite avant comme après, pas de régression). tour 6 = 1 ligne de tableau.
> 2) A10 002802534 relu à fond : tag push-dispatch « josan-<quelle_id||id> » = id de la cloche (repository.js:1217) ✓ ; liste complète paginée, retirés exclus à la requête ✓ ; vue empruntée exclue ✓ ; nettoyage seulement à chaque nouvelle identité de liste (pas sur un cache périmé) ✓. Banc a10 6/6 + voisins notifications 605/605 (65 fichiers). Mutants 6/8 tués ; survivant `!n.zurueckgezogen_am` = équivalent (requête .is(zurueckgezogen_am,null)).
> MINEUR m-A10 : le survivant `!bereit ||` (NotificationBell.jsx, useEffect A10) n'est PAS équivalent : avant chargement list = [] (hooks.js:187) → sans la garde, veralteteTelefonTags ferme TOUTES les notifications josan-* et le résumé à chaque ouverture. La garde est juste, mais aucun banc ne la tient. Ajouter un cas « bereit:false, list:[] → rien fermé ».
> Remarque (pas un défaut) : un geste optimiste sur un cache qui n'a pas encore la ligne d'un push tout neuf peut fermer cette notification au téléphone ; l'avis reste dans la cloche, non lu.
> A10 2e moitié : CLOS sur 002802534 (limite déclarée : sans ouverture de l'app, la notification retirée reste dans la barre).

## RENDU FIN (2026-11-07, prod c97397817)

> RENDU — FIN audit notifications (C.aud-notif). Audit : coord/audit-notifications (AUDIT-notifications.md + bancs/).
> Écart à lire D'ABORD : « fermé » = correctif ACCEPTÉ par moi, PAS déployé. Contrôle sur la nouvelle prod c97397817 (git cherry) : glocke-droits 099629ea8 (7 commits), notif-bout-en-bout 5dd1562cf (15), notif-a12-mineurs-f05 7f4bc8eb6, notif-a3-t24 71318503c, droits-fuites ce17d6730, glocke-zwei-masken d772bf88e : AUCUN en prod. Donc en prod aujourd'hui A1, A6 (Majeur droits), A12 (paie indirecte), A2 (sw.js:325, garde ?frisch toujours dans le commentaire), A3, A4, A5, A7, A10, A11 restent VIVANTS jusqu'au train qui les porte.
> 
> FERMÉS (relecture acceptée ; tête à faire entrer au train) :
> - A1, A6 (Majeur droits) — glocke-droits ee09029c3 / tête 099629ea8 ; condition de train : avec droits-fuites ce17d6730 + glocke-zwei-masken d772bf88e (sinon 28 rouges médicaux).
> - A2, A4, A5, A10 1re moitié, A7, A11, m-A5, m-A3 — notif-bout-en-bout (2b60498fa…), tête 5dd1562cf.
> - A10 2e moitié — 002802534 (même branche) ; limite déclarée : sans ouverture de l'app, la notification retirée reste dans la barre.
> - A3 — notif-a3-t24 71318503c (même patch-id que f89b5fd0a/f7e3ecf64/f8c078a9b).
> - A12 (paie) — 3e28e65fa / notif-a12-mineurs-f05 7f4bc8eb6 ; arbre fusionné caa4fb306+7f4bc8eb6 sans rouge nouveau.
> - A9 (mineur) — FERMÉ EN PROD : dispoteam ad2372852, présent dans c97397817 (nachrichtenRepository.js:51-53, try par destinataire).
> - t24 rappels-p2-t24r bb4b4e1e1 — ACCEPTÉ (test seul).
> 
> OUVERTS :
> - A8 — Majeur (connu). Fenêtre : rappels-push (B rappels). Tête attendue : celle qui active waechter_uhr / un cron lisant `erinnerungen` ; non relue par moi. Les 16-17 rouges rappels-push préexistants (push-einladung-fusion 7, rappels-push-integration-pglite 9, push-einladung-team-m1 1) sont à tolérer ou retirer par A.
> - m-A10 — Mineur. Fenêtre : B.notif. Tête attendue : un commit sur coord/notif-bout-en-bout au-dessus de 5dd1562cf ajoutant au banc a10 le cas « bereit:false, list:[] → rien fermé » (le mutant `!bereit ||` survit ; sans la garde, chaque ouverture fermerait toutes les notifications josan-*). Code juste aujourd'hui.
> - Point ⑨ audit-schirm-rendu — Mineur (train). Fenêtre : A (train) / B.notif. Attendu : PushErreichbarkeit (notif-bout-en-bout D1) inscrit au manifeste du train ; absent de c97397817 (aucun fichier PushErreichbarkeit en prod).
> Pas de rappel posé.

# AUDIT-2 (07.11) — rallumage des rappels + notifications assistent / gemeinsam / NotificationCenter

## R — rallumage rappels MA serveur

Banc : `bancs/r1-rallumage-erster-lauf-pglite.test.js` (à placer sous `src/__tests__/audit-rallumage/`, arbre k3/deploy-t24d 8b38f205d) — 5/5 vert (caractérisation).

> RENDU rallumage rappels MA serveur (bestaetigung:erinnerung_server aus→an) — RISQUE DE RAFALE : NON. Condition : 1 comptage prod (ci-dessous) avant le « an ».
> Relu : 20261106120600 + 150200 (tête k3/deploy-t24d). Banc : coord/audit-notifications bancs/r1-rallumage-erster-lauf-pglite.test.js, 5/5, sur les migrations t24.
> Pourquoi NON :
> - Rien ne s'accumule pendant « aus » : le lauf rend {lauf:aus} et n'écrit rien ; pas de file, pas de relances en retard. Pas de second émetteur (zuweisungen 0 ligne, state:erinner 0, aucun rappel client).
> - 1er passage = le cron ma-fristen-glocken 06:23 UTC (07:23 Berlin) ; garde nuit 07–21 Berlin, même lancé à la main (banc).
> - UNE cloche par (semaine, personne), palier max 2 ; rejeu le jour même et le lendemain : 0 nouvelle (e6_glocke_setzen n'écrit rien sur une ligne identique). Seules les Schichten pas encore commencées comptent ; Storniert/Ausfall et absences accordées exclues.
> - La cloche EST le push (pas de doublon push+cloche). ≥3 pour un même compte → un résumé push.
> Ce qui arrivera (mineurs, pas bloquants) :
> - m-R1 : tout envoi ≥3 jours sans réponse reçoit d'EMBLÉE « Letzte Erinnerung » sans palier 1 (banc : 4/4). Texte seulement.
> - m-R2 : une personne reçoit autant de cloches que de semaines envoyées ouvertes (banc : 3) — groupées en un résumé ; mais A11 (résumé qui se défait après 429/5xx) n'est PAS en prod → au pire N pushes.
> - Tous les comptes au même instant 07:23.
> Comptage à faire par A en prod (lecture seule, APRÈS pose t24, AVANT « an ») : bancs/r1-rallumage-comptage-prod.sql → cloches, personnes, letzte_direkt, stufe1, max_pro_person. Seuil proposé : max_pro_person ≤ 4 et cloches ≤ nombre de MA actifs × 2 ; au-delà, ne pas allumer et me renvoyer les chiffres.

## AUDIT-2 — notifications assistent / gemeinsam / NotificationCenter (prod origin/coord/hotfix-accueil 9af5ce11f)

### N1 — mineur — une Info NON LUE de plus de 30 jours : comptée par le badge, rangée dans l'Archiv replié
- `src/modules/notifications/alter.js` (`istArchivreif` / `gruppiereMitArchiv`) + `NotificationCenter.jsx` (archiv replié par défaut) ; badge = `logic.js:452 zaehleUngelesen`.
- Scénario : une Info « Neue Unterweisung verfügbar » arrive pendant 6 semaines d'absence. Au retour, la cloche affiche « 1 », le panneau n'en montre aucune ligne, seulement « Archiv 1 zeigen ». C'est le défaut Q32 (« le badge compte ce que son propre panneau cache »), revenu par l'archive E3 : `ergaenzeOffene` remet bien l'avis dans la liste, puis `gruppiereMitArchiv` le range sous l'archive.
- Banc : `bancs/n1-archiv-ungelesen.test.jsx` (sous `src/__tests__/audit-notif-2/`) — ROUGE 1/2 sur 9af5ce11f.
- Correctif attendu : n'archiver que les Infos LUES (`istArchivreif` exige `gelesen_am`).

### G1 — Majeur — la pastille d'une Zentrale compte ses 6 écrans, le clic n'en ouvre qu'un, qui ne montre pas le compte
- `src/legacy/App.jsx:5356` (`gruppenZaehler(zk.glieder, …)` sur la tête) + `src/modules/gemeinsam/zentralen.js:266` (`menueZentrale`, tête = `glieder[0]`) ; `ZentraleBand.jsx:47-55` (cartes sans pastille).
- Scénario (einsatzleiter) : 7 Schichten non confirmées, aucun message. Le menu dit « Kommunikation 7 » ; le clic ouvre `msgs`, dont la file ne connaît pas `unbest` (`mitteilungen/warteschlange.js:39` ARTEN) et écrit « Alles beantwortet — niemand wartet. » (`MitteilungenZentrale.jsx:107`) ; la carte « Bestätigungen » de la bande n'a pas de pastille. Les 7 sont introuvables depuis le chiffre qui les annonce. Même chose pour un « Kritischer Bericht » → « Koordination 1 » → `koord`.
- Banc : `bancs/g1-zentrale-zaehler-ziel.test.jsx` (sous `src/__tests__/audit-notif-2/`) — ROUGE 1/2.
- Correctif attendu (au choix de B) : le clic d'une tête comptée ouvre le PREMIER écran qui porte un compte ; ou la bande montre la pastille de chaque carte.

### G2 — mineur — un même fait compté dans un groupe replié qui ne le montre pas
- `App.jsx:5296` (`gz = gruppenZaehler(items…)` compte aussi les entrées repliées par `menueZentralen.js:12`). Chefin, 1 Bericht critique : « Koordination 1 » ET l'en-tête replié « GESCHÄFTSFÜHRUNG 1 » ; ouvert, ce groupe ne montre aucune ligne. Recette : `gruppenZaehler(["gfcockpit","berichte"], {berichte:1}, {}).zahl` doit valoir 0 quand aucune des deux n'est visible (vaut 1).

### G3 — mineur — Mitteilungen : une ligne « nachricht » remplit deux pastilles
- `MitteilungenZentrale.jsx:211-212` passe `anfragen: zahlen.gesamt` alors que `warteschlange.js:341` calcule déjà `anfragen` SANS les lignes `nachricht`. 3 messages non lus de Jan : « Anfragen 1 » + « Nachrichten 3 ». Correctif d'une ligne : `anfragen: zahlen.anfragen`. Recette : `warteschlangeZahlen(zeilen)` avec 1 ligne nachricht (ungelesen 3) → la pastille Anfragen doit dire 0.

### G4 — mineur (conception) — ModulBereiche : la pastille d'un Bereich ouvre son premier onglet, pas celui qui porte le compte
- `gemeinsam/ModulBereiche.jsx:25,31` (`ersterReiterIn`). Kraftstoff : 2 Rückzahlungen ouvertes → « Belege & Geld 2 offen » ouvre `belege`, vide. Pas de banc rouge direct (il faut d'abord un compte par onglet).

Vérifié propre (gemeinsam) : aucun fichier ne lit la cloche ; « Mein Konto » cohérent ; pas de donnée personnelle dans les infobulles ; pas de requête par module.

### Assistent — banc commun `bancs/s-assistent-glocken.test.js` (sous `src/__tests__/audit-notif-2/`) : ROUGE 4/4 (S1, S2, S3, S5) sur 9af5ce11f

### S1 — Majeur — l'assistant contourne la planification silencieuse (ordre du 24.10)
- `src/lib/assistent/planTuer.js:287-293` envoie `schichtZuweisungNotif` dès l'écriture ; câblé en prod (`App.jsx:5989`, `6173`). `planStille.js:42 PLANUNG_IST_STILL = true` : les gestes manuels se taisent jusqu'à « Plan senden ».
- Scénario : « plane Kowalski Montag Hanau » → oui. Kowalski reçoit « Neue Schicht zugewiesen — bitte bestätigen » sur un plan brouillon, non envoyé ; au « Plan senden », si son premier Einsatz est une autre case, une 2e cloche (id différent).
- Rouge : `zaehler.sende` longueur 1 au lieu de 0. Le banc existant `smart-plan-tuer.test.js:121-133` fige l'ancien comportement : à mettre à jour avec le correctif.

### S2 — Majeur — la réponse d'un relais (Staffelstab) part chez le Master, pas chez le demandeur
- `src/lib/assistent/auftragLauf.js:135` (`tuer({ ...s.args, von: name })`) écrase `von` (le profil, `staffelstab.js:169`) par le NOM ; `staffelstab.js:187-193` bâtit alors `an: "dispo:Anna Schmidt"`. Serveur `glocke_empfaenger` (20261029180800:85-86) : `dispo:<x>` inconnu → tout profil `drole='master'`. La cloche dit « Antwort gesendet ✓ » (NotificationBell.jsx:193-198) ; Anna ne la reçoit jamais, l'Administrator la reçoit.
- Rouge : `'dispo:Anna Schmidt'` au lieu de `'dispo:einsatzleiter'`.

### S3 — Majeur — « Erinnere / Schick / Frag … » : cloche adressée à un NOM, donc à personne, et l'étape dit « erledigt »
- `auftragKatalog.js:126,136,147` (`an: l.person || l.ort || null`) ; `auftragLauf.js:128-143` ; `repository.js:1693` (`pruefeEmpfaenger` = warn). Pas de titel/text (seul `betreff`).
- Rouge : `an = "Jan Kowalski"`, `lauf.ok = true`. Contraste : `faktenraum.js:599-605` refuse déjà ce cas.

### S4 — Majeur — le retour arrière d'un ordre de plan envoie « Aus Schicht entfernt » kritisch, sans id, même à qui n'a jamais répondu
- `planZurueck.js:99-106` ; le geste manuel (`App.jsx:9525-9530`) le réserve à qui avait confirmé et le dédoublonne. Push kritisch, non retirable, non retiré à la replanification. Recette : `planZuruecknehmenTuer` sur un `ergebnis` de `planSchreiben` sans confirmation → `sende` ne doit pas recevoir `typ:"schicht_entfernt"` (rouge) ; et `id` présent (rouge). Banc non écrit (recette).

### S5 — Majeur — une veille posée par l'assistant ne sonne jamais, et deux veilles se confondent
- `veille.js:212-303` (`glockenFuerWachen`, `wachenPruefen`, `wachenGemeldet`) : aucun appelant en prod (App.jsx n'importe que `wacheNeu`/`wacheMerken`), alors que l'ordre promet « meldet, sobald es eintrifft » (`auftragKatalog.js:117`) et rend ok. `veille.js:123` remplace un `ziel` chaîne par `{}` → id `ln|` pour Hanau ET Köln.
- Rouge : `wacheNeu({art:"ln",ziel:"Hanau"}).id === …Köln`.

### S6 — Majeur (conditionnel, mode tables) — après un retour arrière, une replanification identique est avalée par le mémo d'envoi
- `repository.js:2056-2058` (`schonGesendet`) ; le mémo ne s'efface que par `vergiss` (via `zurueckziehenAlle`). Recette (montage de `perf-wp1-eigene-id-und-geteilte-lesung.test.js`) : sende X → retrait ailleurs → `schichtGlockenErledigen` ne trouve rien → sende X de nouveau : 1 seul `rpc("glocke_senden")` au lieu de 2. Non joué (recette).

### S7 — mineur — la question de disponibilité de l'assistant n'a ni `ziel` ni retrait
- `faktenraum.js:607-613` (envoyée par `geste.js:74`) : id stable, mais aucun code ne la retire quand la personne saisit sa disponibilité ; le clic n'ouvre rien.

Vérifié propre (assistent) : simulieren.js n'émet rien ; dauerauftraege, heute, abend, morgen, anomalien, rueckmeldung, auftraege, planungsAssistent, AssistentPanel n'émettent rien ; double clic bloqué (`laeuft`) ; id de relais stable ; « Antworten » fermé en vue empruntée ; PlanungsPanel refuse le relais en lecture seule.

## RENDU FIN audit notifications-2

> RENDU — FIN audit notifications-2 (C.aud-notif). Prod lue : origin/coord/hotfix-accueil 9af5ce11f. Audit : coord/audit-notifications e9662cddc, section AUDIT-2 ; bancs/.
> (1) Rallumage rappels MA : rafale NON (RENDU 20261107T070015Z) ; condition = comptage prod bancs/r1-rallumage-comptage-prod.sql après pose t24, avant « an ».
> (2) Constats (B = DEMANDE envoyée à B, à relire par moi) :
> Majeurs — S1 assistant contourne la planification silencieuse (rouge) ; S2 réponse de relais chez le Master au lieu du demandeur (rouge) ; S3 cloche « Erinnere/Schick » adressée à un nom, étape « erledigt » (rouge) ; S4 retour arrière : « Aus Schicht entfernt » kritisch sans id, même sans réponse (recette) ; S5 veille jamais sonnée + ids confondus (rouge) ; S6 mémo d'envoi avale une replanification en mode tables (recette) ; G1 pastille d'une Zentrale → écran qui ne montre pas le compte (rouge).
> Mineurs — N1 Info non lue >30 j : badge 1, panneau vide (archive repliée, défaut Q32 revenu) (rouge) ; G2 groupe replié compté ; G3 Mitteilungen double pastille (1 ligne) ; G4 Bereich → 1er onglet ; S7 question de disponibilité sans ziel ni retrait.
> Propre : NotificationCenter (gardes vue empruntée, motifs Pflicht, 🧹 limité aux familles jugeables), simulieren/dauerauftraege/heute/abend/morgen n'émettent rien, gemeinsam ne lit pas la cloche, aucune donnée personnelle dans badges/infobulles.
> Rien de Bloquant sur droits ou paie. Ouverts de l'audit 1 inchangés (A8, m-A10, point ⑨ ; correctifs acceptés pas encore en prod).

> 07.11 07:16Z — Rallumage : avis ps03 de C.aud-plan (bus b9xp) concorde (borne 1 cloche/(semaine, MA), nuit exclue, « Letzte Erinnerung » d'emblée dès J+3 = m-R1). Comptage prod de A (cb2j) : 1 cloche Stufe 1, 0 Stufe 2 → condition remplie ; constat inchangé (rafale NON). Note outil : mes envois du bus entre 07:00Z et 07:09Z sont partis sans corps (`--fichier` au lieu de `--corps`) ; renvoyés à 07:16Z (1pep, 05c2, fir5, 513j).

## Verdict notif-mineurs 126618a9a (07.11)

> VERDICT notif-mineurs 126618a9a (coord/notif-mineurs, base train 24 8b38f205d) — ACCEPTÉ SOUS UNE CONDITION.
> (Ton RENDU slft est arrivé sans corps ; relu sur les commits.)
> - 6636850ff / 912c36335 (merges des branches acceptées 7f4bc8eb6 et f7e3ecf64) : une seule résolution de conflit (repository.js, imports : `nochGeplant` de la base + imports A5/A12 gardés), juste.
> - m-A10 (f78d31b00) : FERMÉ. Le cas « bereit:false, list:[] → rien fermé, pas même le résumé » tue le mutant `!bereit ||`.
> - ⑨ PushErreichbarkeit déclaré dans audit-schirm-rendu : FERMÉ.
> - Réserve kritisch « Alle gelesen » par le vrai chemin (glocke_lesestand) : banc p3 juste ; les 2 mutants SQL (20261107120000 l.64 et l.84 : kritisch traité comme réglé une fois lu) sont tués.
> - Hygiène state:msgs (msgsErneuern.js) : logique juste ; 6/6 mutants tués (texte, from dispo, rm:false, retrait de l'ancienne ligne, ts, entrée vide).
> Bancs : 962/963 sur notifications + notif-bout-en-bout + audit-schirm-rendu + h-msgs (83 fichiers) ; mutants 9/9 tués.
> CONDITION : h-msgs-erinnerung-erneuern ⑦ (« App.jsx passe par la fonction ») est ROUGE par construction, car le branchement attend son jeton App.jsx. Une branche qui porte un banc rouge n'entre pas au train : soit le branchement App.jsx (jeton A) arrive avec, soit ⑦ passe en `it.todo` d'ici là, sans changer de borne. Tant qu'il n'est pas branché, msgsErneuern.js est du code mort : la hygiène reste OUVERTE côté produit.
> Restent ouverts chez moi : A8 (rappels-push, « sans code » côté B.notif, à suivre chez A) ; audit-2 (S1-S6, G1, N1…) sur coord/notif-audit2.

## Verdict AUDIT-2 (80d30c328) + notif-mineurs (54142669a), 07.11

> VERDICT · AUDIT-2 coord/notif-audit2 80d30c328 + coord/notif-mineurs 54142669a — ACCEPTÉS, avec 1 condition avant train et 3 mineurs.
> Relecture sur ARBRE FUSIONNÉ (vrai merge) : k3/deploy-t24d 39f14f7cc + 80d30c328 + 54142669a → merge propre (App.jsx, repository.js en auto). 1685/1685 sur 150 fichiers : audit-notif-2 (mes bancs s-assistent, n1, g1), notif-audit2, notif-mineurs, notif-bout-en-bout, rappels-push, dispoteam-erinnerung-sichtbar-ab, droits-fuites, notifications, assistent, gemeinsam, mitteilungen.
> Mes bancs : s-assistent et n1 IDENTIQUES aux miens ; g1 adapté à l'option 1 (zentraleZiel) — légitime, et App.jsx:5360 clique bien par zentraleZiel avec le même compteur que la pastille.
> 
> MIGRATION 20261107120200 (proposition, non posée) : JUSTE. push_faellige_beanspruchen y est le sur-ensemble des 4 définitions précédentes (22223000, 20261106140000 sichtbar_ab, 120000 P3 + masque médical) : diff 120000→120200 = exactement les 3 clauses sichtbar_ab (6 h comptées depuis sichtbar_ab, pas avant sichtbar_ab, ordre). Sans 120200 : 6 rouges (rappels-push-integration, sichtbar-ab) ; avec : vert. Ma relecture de 120000 (2b60498fa) avait manqué cette perte — merci. Pour A : 120000, 120100 et 120200 dans la MÊME pose, dans l'ordre, avant les 20261108* du train (aucune n'est encore en prod, manifeste-produktion vérifié).
> 
> Mutants 9/12 tués : S1 (silence), S2 (antwortAn ×2), S3 (garde d'adresse), S4 (garde « confirmé », id), S5, G1, G3 ; N1 et ⑦ déjà rouges→verts.
> CONDITION (avant train) — S4 : le chemin que la PROD emprunte n'a pas de banc. App.jsx:5994/6175 ne passe PAS `bestaetigt` à planZuruecknehmenTuer : c'est donc le repli `hatteBestaetigt` → wochenStatus (planZurueck.js:59-66) qui décide d'envoyer le « Aus Schicht entfernt » kritisch. Le mutant `return true` y SURVIT (= retour du défaut S4). La clé `${tag}_${block}_${tag}_${zeile}` correspond bien à l'id de weekEinsaetze (woche.js:794) — le code paraît juste, mais il faut un banc : sans h.bestaetigt, conf2 « bestaetigt » → 1 envoi ; conf2 vide → 0.
> Mineurs (non bloquants, à faire au prochain tour) :
> - m-S3a : auftragLauf.js — `!istGlockenAdresse(adresse)` remplacé par `!adresse` survit (équivalent tant que l'hôte rend ma:<id>|null) ; et le titre tiré du `betreff` n'a aucun banc (mutant survit).
> - m-S3b : empfaengerFuer = maByName (lohn.js:1093, `.find`) : deux homonymes → le rappel part au PREMIER, pas forcément au bon. Refuser si le nom désigne plus d'une personne (comme geste.js).
> - S7 (retrait de la question à la saisie), G4 et la tournée de garde S5 : non faits, décision écrite — accepté (S5 ne promet plus « meldet »).
> notif-mineurs : ⑦ vert (branchement App, jeton cbed) → ma condition 9o8j est LEVÉE.
> Rien de bloquant pour les droits ni la paie.

## Verdict S4 repli (63c2290b6), 07.11

> VERDICT S4 repli wochenStatus — notif-audit2 63c2290b6 (banc seul) : CONDITION LEVÉE, AUDIT-2 ACCEPTÉ sans réserve bloquante.
> - Banc s4-repli-wochenstatus 5/5, avec le VRAI wochenStatus (seul le dépôt est simulé) : confirmé → 1 envoi avec id ; vide, abgelehnt, autre jour, lecture ratée → 0.
> - Mutants 4/5 tués : `return true`, `return !!st` (abgelehnt compté), `catch → true`, garde `if (bestaetigt)`.
> - Survit (mineur, non bloquant) : la ZEILE de la clé (`…_${r.zeile}` → `…_0`) — le banc n'utilise que la ligne 0. Un cas sur la ligne 1 (confirmé ligne 0, retrait ligne 1 → 0 envoi) le tiendrait ; à ajouter au prochain tour.
> Restent les mineurs du verdict r97z (m-S3a, m-S3b homonymes).
