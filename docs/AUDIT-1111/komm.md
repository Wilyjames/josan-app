# AUDIT-1111 — Kommunikation (M2.audit-komm)

Base : prod 32i @c15b37dde7 (coord/train-ecrans-5), branche m2/audit-komm-1111.
Mode : code en lecture seule. Seuls ajouts : ce rapport et des bancs `.rouge.test.js`. Tous les cas sont inventés.
Périmètre : Team, Chat, Postfach, Glocke, Anträge, Anfragen, Notifications, dispoteam/komm.

## 1. Inventaire lu

| Zone | Fichiers lus / total | Lignes |
|---|---|---|
| src/modules/chat | 61 / 61 | 8 788 |
| src/modules/mitteilungen | 6 / 6 | 904 |
| src/modules/notifications | 40 / 40 | 9 824 |
| src/modules/dispoteam (+ komm/) | 72 / 72 | 9 028 |
| src/modules/antraege | 10 / 10 | 4 848 |
| src/modules/anforderungen | 8 / 8 | 651 |
| src/modules/maTeamB1 (sans __vorschau__, werkzeug) | 42 / 42 | 2 546 |
| src/modules/maTeamB2 | 11 / 11 | 766 |
| ln/postfach*.js, ln/anfrageRepository.js, ma-einreichen/MaC2Antrag.jsx | 10 / 10 | — |
| **Total** | **260 / 260** | **≈ 37 400** |

Serveur : pour chaque table ou RPC appelée par ces modules, la définition en vigueur (dernière migration) a été lue (§ 3).
Gros fichiers JSX (KommTeam.jsx 150 Ko, DispoTeamPanel.jsx) : gestes et compteurs lus en entier, balisage survolé.

### 1.1 Fichier → exports → écritures → bancs (résumé)

| Fichier | Exports clés | Écritures | Bancs (ex.) |
|---|---|---|---|
| chat/repository.js | chatRepository (senden, dispoSenden, alsGelesen, nachrichtBearbeiten/Zuruecknehmen, lesungZuruecknehmen, archivieren, direktOeffnen…), chatUngelesenServer/Tables | KV `chat:konv:<id>`, `state:chatindex` ; tables `nachrichten`, `konversation_teilnehmer` (mode tables, obsolète) ; RPC `direkt_konversation_oeffnen`, `chat_ungelesen_tabellen`, `chat_faeden_nebendaten_verschieben` | agenten-r16-chat-backends, n440/n442/n485, S100-2, aud-d20-g5-002 |
| chat/logic.js | chatBilanz, darfBearbeiten, konvArchiviert, partnerAus… | — | logic.test, sim5, agenten-* |
| chat/{status,reaktionen,umfragen,termine,sprache,gruppen,teamRechte,alleKanal,alleProfil}.js | *Repository | RPC `ma_chat_*`, `team_reaktion_setzen`, `team_gruppe_*`, `team_alle_*`, `alle_kanal_profil_setzen` | ma-chat-*-ui, gruppen-ui, lot-m-alle-* |
| chat/pultAntwort.js, privatEmpfaenger.js | fadenGlockenEmpfaenger, privatEmpfaenger | → dispoSenden / cloches | pult-antwort-empfaenger (privatEmpfaenger : **aucun**) |
| mitteilungen/* | anfragenWarteschlange, sortiereChatListe, useQuellen, MitteilungenZentrale | Zentrale → chatRepository.archivieren ; localStorage `josan-mitteilungen-bereich` | warteschlange.test, chatListe.test, r1-zentrale |
| notifications/repository.js | notificationsRepository (list, markGelesen, bestaetigen, ablehnen, erinnern, sende*, zurueckziehen*, quittungZuruecknehmen…), faecherZusammenfassen | table `notifications` ; RPC `glocke_*`, `push_*` ; KV `state:notifv2`, `state:notifstatus` ; Edge `notify` | glocke-master-doppelt, mod-notifications-1111-*, bugs947/l11 |
| notifications/{logic,hooks,postfach,warteschlange,push,glockeZeilen,nichtStoeren,…}.js | zaehleUngelesen, tieflink*, usePostfach, merken/abspielen, bauePushPayload… | localStorage `josan.glocke.warteschlange`, `PUSH_INHABER_KEY`, `josan.push.*` ; RPC `nicht_stoeren_*`, `push_*` | ≈ 90 bancs ; zielAdresseNotif : **aucun** |
| dispoteam/nachrichtenRepository.js | dispoNachrichtenRepository.* | RPC `dispo_nachricht_{senden,vermerken,reagieren,feld}` ; koordination.todoSpeichern | p2c-korrektur, dispomsgs-garde |
| dispoteam/gruppe.js, gruppeSpeicher.js | dispoGruppeRepository.*, gruppeLaden/Leeren | RPC `dispo_gruppe_*` | ≈ 25 bancs |
| dispoteam/kommServer.js | kommServer.* | RPC `team_alle_*`, `dispo_gruppe_erledigt_setzen`, `team_gruppe_gelesen_setzen`, `dispo_*_anheften`, `dispo_chat_umfrage_*`, `dispo_chat_termin_zusagen` | komm-vertrag |
| dispoteam/komm/{chatArchiv,chatMerker,dmStumm,nachrichtBearbeiten,markiert,postfachAktionen,teamNamen}.js | .lesen/.setzen | RPC `team_chat_archiv_setzen`, `team_chat_merker_setzen`, `dispo_dm_stumm_setzen`, `team_nachricht_*`, `team_checkin_*`, `team_schulung_*`, `team_name_setzen` | 1 à 4 chacun |
| dispoteam/komm/KommTeam.jsx | composant | tous les gestes Team | ≈ 45 (rendu surtout) |
| dispoteam/kontenLeser.js | dispoKontenLesen | lecture `dispo_team_konten` | **aucun** |
| antraege/repository.js | sonstigeAntraegeRepository (antragStellen, antragBearbeiten, tauschUmsetzen, vorschussAbziehen, checkin*) | `state:sonstige_antraege`, cloches, Verlauf | repository, tausch-*, agenten-* |
| antraege/{logic,timeline}.js | abzugStand, checkinWort, antragTimeline, antraegeZuEntscheiden… | — | logic, timeline, s10/s30 |
| anforderungen/* | anforderungenRepository, tauschRepository | RPC `team_anforderung_*`, `team_tausch_*`, `team_fuer_dich_lesen` | mod-anforderungen |
| maTeamB1/*, maTeamB2/* | chatsZeilen, hinweisZiel, useMaGruppe… | `state:msgs`, RPC tausch/anforderung/`team_gruppe_*` | team-* (≈ 40), ma-gruppe |
| ln/postfach*.js, ln/anfrageRepository.js | postfachLesen, lnAnfrageRepository | `state:ln_postfach`, `state:lnanfragen` | postfach-*, ln-anfrage |

## 2. Fautes NEUVES (banc rouge sur 32i)

Tous les bancs sont rouges sur 32i @c15b37dde7, et chacun a un témoin vert.

| Id | Gravité | fichier:ligne | Cause | Banc | Porteur |
|---|---|---|---|---|---|
| S2 | **MAJEURE** (conditionnelle) | supabase/migrations/20261107152800_*.sql:44 (`app_state_vorschuss_garde`) ; antraege/repository.js antragBearbeiten | La garde passe dès que `authorize('antraege.vorschuss_entscheiden')` est vrai, sans comparer `profiles.mitarbeiter_id` au bénéficiaire. Un compte Lohn lié à sa fiche MA accorde son propre Vorschuss. | src/__tests__/audit-komm-1111/s2-vorschuss-selbst-genehmigen-pglite.rouge.test.js | chef-serveur-2 (+ M2 côté client). Envoyée au bus 21:40Z |
| N1 | **MAJEURE** | notifications/repository.js:1938-1940 | Chez le Master, la liste fusionne les copies d'un avis (`faecherZusammenfassen`). `markGelesen` traite les sœurs (`faecherGeschwister`), mais `bestaetigen`, `ablehnen` et `erinnern` ne traitent que l'id visible : après « Bestätigen », la sœur remonte et la cloche reste à 1. | src/modules/notifications/__tests__/audit-komm-1111-n1-master-bestaetigen-geschwister.rouge.test.js | M2 |
| D1 | **MAJEURE** | dispoteam/komm/KommTeam.jsx:934 | Dans un DM, « Erledigt » d'une Aufgabe appelle seulement `aufgabeErledigt` (JSON du message, RPC 423200:150-158). Le todo de koordination `dm-aufg-<id>` reste « offen ». L'ancien écran (DispoTeamPanel.jsx:489-490) appelait d'abord `todoStatus`. | src/modules/dispoteam/__tests__/audit-komm-1111-f1-dm-aufgabe-erledigt-todo.rouge.test.js | M2 |
| D2 | MINEURE | dispoteam/komm/KommTeam.jsx:945 (`gelesenKann`) vs :620 (`chatsU`) | La puce « Ungelesen N » compte les fils `ma:` et `bs:`, mais « Alle als gelesen markieren » ne les traite pas. Il répond « Keine ungelesenen Chats » alors que la puce affiche N. Ce n'est pas P057-1, qui concerne le Postfach. | src/__tests__/audit-komm-1111/d2-alle-gelesen-ma-bs-zeilen.rouge.test.js | M2 |
| D3 | MINEURE | dispoteam/logic.js:272-274 (`teamGruppen`) | Un compte désactivé encore en ligne est retiré de `on` avant la boucle. Son fil n'est ni dans `gespraeche` ni dans `ehemalige`, mais ses non-lus restent comptés dans la pastille (DispoTeamKopf.jsx:79). | src/modules/dispoteam/__tests__/audit-komm-1111-f3-deaktiviert-online-ehemalige.rouge.test.js | M2 |
| N2 | MINEURE | notifications/push.js:69 (`bauePushPayload`) ; miroir supabase/functions/push-dispatch/index.ts:91,186 | `"/?notif=" + id` n'est pas encodé. Les ids issus d'un nom de Baustelle contenant `+`, `&` ou `#` reviennent faux par `tieflinkLesen` : la cloche s'ouvre, mais pas l'avis. | src/modules/notifications/__tests__/audit-komm-1111-n2-tieflink-sonderzeichen.rouge.test.js | M2 (client) + chef-serveur-2 (edge) |
| N3 | MINEURE (mode KV) | notifications/repository.js:655-657 | `kv.quittungZuruecknehmen` ne remet que `b` à null. Le mode tables (l. 1485) efface aussi `abgelehnt_am` et `ablehnung_grund`. Après refus puis retrait de l'accusé, « Grund: krank » reste affiché. | src/modules/notifications/__tests__/audit-komm-1111-n3-kv-quittung-zurueck-nach-ablehnen.rouge.test.js | M2 |
| C6 | MINEURE | chat/pultAntwort.js:72-79 (`fadenGlockenEmpfaenger`) | Un membre hors registre reçoit l'id `slug(nom)` : la cloche part vers `ma:<slug>`, adresse que personne ne porte, sans avertir. | src/__tests__/audit-komm-1111/c6-faden-glocke-slug.rouge.test.js | M2 |
| A4 | MINEURE | antraege/logic.js:1033 (`checkinWort`) | Toute avance (minutes ≤ 0) donne « pünktlich », même `zu_frueh`. Ce mot part dans la cloche « Dein Check-in wurde korrigiert » (repository.js:1732). | src/__tests__/audit-komm-1111/a4-checkinwort-zu-frueh.rouge.test.js | M1 (module antraege) |
| A5 | MINEURE | antraege/timeline.js:153-180 (`antragTimeline`) | `entfallen` n'a pas de rang : toutes les étapes sortent « offen », et la carte (SonstigeAntraegeBereich.jsx:195) montre une demande en attente. | src/__tests__/audit-komm-1111/a5-timeline-entfallen.rouge.test.js | M1 |
| T7 | MINEURE | maTeamB1/chatsZeilen.js:159 | `/\bLN\b/i` : en JS, `\b` ne connaît que l'ASCII, donc « Köln » envoie le MA au LN au lieu de ses Anträge. | src/__tests__/audit-komm-1111/t7-hinweisziel-koeln.rouge.test.js | M2 |
| C1 | MINEURE (latente, mode tables obsolète) | chat/repository.js:1254 | La façade `lesungZuruecknehmen` appelle toujours le KV ; en mode tables, « ↩ gelesen » ne recule pas `letzte_lesung_am`. | src/__tests__/audit-komm-1111/c1-lesung-zuruecknehmen-tables.rouge.test.js | M2 |
| C3 | MINEURE (latente, mode tables obsolète) | chat/components/MaChatSchichten.jsx:198 ; maTeamB1/TeamMaB1.jsx:129 | `partnerProfilId: partner.id` passe l'id Stammdaten ou un slug, alors que la RPC `direkt_konversation_oeffnen(uuid)` attend `profiles.id` (20260718500000:306-325). En tables, le fil privé ne s'ouvre jamais. Le banc team-privat-schreiben.test.jsx fige l'argument faux. | src/__tests__/audit-komm-1111/c3-direkt-oeffnen-profil-id.rouge.test.js | M2 |

Compte : MAJEURES 3 (S2, N1, D1), MINEURES 10. Aucune BLOQUANTE neuve. Aucun BLOQUANT TERRAIN.
Note : C1 et C3 sont passées de MAJEURE latente à MINEURE, car le mode « tables » du chat est obsolète et bloqué dans System-Health (docs/schalter/zeile-lesen.md:37).

## 3. Serveur — tables et RPC (en vigueur)

| Table / RPC | Migration | Policy / contrôle | Constat |
|---|---|---|---|
| nachrichten | select 20261111423400 ; insert/update 20260718500000 | update = tout participant | **CONNUE S-KOMM-13** : interrupteur `chat:tabellen_schutz` AUS (fiche docs/schalter/chat-tabellen-schutz.md, banc m2-s-komm/lot3-chat-tabellen-pglite). Tables vides en prod (zeile-lesen.md:37), donc pas d'usage aujourd'hui. |
| konversation_teilnehmer | 20260718500000:387-395 | update `profil_id = moi`, `konversation_id` libre | **CONNUE S-KOMM-14**, même interrupteur |
| interne_post_empfaenger | — | `post_id` libre | **CONNUE S-KOMM-15**, même interrupteur ; aucun client ne l'utilise |
| notifications | select 20261103120400 ; update 20260717100000:281 ; garde 20261111423110 | destinataire / propre canal | **CONNUE** : interrupteur `glocke:empfaenger_schutz` AUS. Un destinataire peut « ressusciter » SA cloche retirée. MINEURE. |
| notification_gelesen | 20261029130200 | propre ligne ; écriture par `glocke_lesestand` (definer, vérifie le profil) | OK |
| chat_ungelesen_tabellen | 20261111423230 | invoker, `autor_id <> uid` | OK. Les messages sans auteur ne comptent pas : choix assumé (banc lot3). |
| team_gruppe_* | 20261108260300 / 203200 / 20261111423020-21 | definer, `search_path=''`, membre actif, auteur = moi | OK |
| dispo_nachricht_feld | 20261111423200 | participant (`_dispo_nachricht_beteiligt`) | OK (lien vers le todo : voir D1) |
| glocke_senden / zurueckziehen / meldungen | 20261107170000 (+ 20261111111800, 423110) / 423120 / 423100 | definer | OK |
| state:sonstige_antraege | 20261108250600 (MA), 20261107152800 + 20261111420500 (Vorschuss), 20261028020600 (Tausch MA) | MA borné | **S2** (Vorschuss : droit seul). Tausch « genehmigt » écrit par un profil Dispo non décideur : aucune garde (NON COUVERT). |
| direkt_konversation_oeffnen | 20260718500000:306 | definer, `ist_kollege` | OK côté serveur (voir C3 côté client) |
| antraege_daten_nur_ansicht | 428500/428510 | — | **CONNUE** (m2/zero-ein-fix-antraege-1111 @2068321b35, train 33) |
| cloche Team | 428000/430100 | — | **CONNUE** (AN en prod) |

## 4. NON COUVERT (aucun banc ne mesure l'effet)

| Chemin | Risque |
|---|---|
| dispoteam gruppeSpeicher : `gruppeLaden` en vol puis `gruppeLeeren` (déconnexion) | Le groupe du compte précédent réapparaît dans le magasin jusqu'à la lecture suivante. |
| dispoteam kontenLeser.dispoKontenLesen | 0 banc. Sur erreur → null, et repli sur le registre (Aufgabe et ehemalige jugées côté client). |
| dispoteam weiterSenden, postfachAktionen.korrigieren | Nouvel id à chaque essai : doublon après une réponse perdue (le double clic, lui, est gardé). |
| dispoteam MaFaden.senden | Réécrit toute la liste `state:msgs` depuis une image locale ; la cloche part même si l'écriture échoue. |
| dispoteam kommServer.terminZusagen / anheften | Pas de garde nurLesen ni de banc ; le serveur seul tranche. |
| dispoteam erinnerungAb("Heute") sans heure | Après 08:00, l'Erinnerung est due tout de suite (C6 n'a traité que « Freitag »). À trancher. |
| dispoteam KommTeam DM : « Aufgabe » proposée à tout profil | Refus 42501 au serveur, toast d'erreur. Si un profil a le droit `sonder.aufgabe_geben` mais n'est pas dans `AUFGABE_GEBER`, le message part sans Aufgabe. |
| dispoteam App.jsx:6136 ne passe jamais `nurLesen` à TeamChat | Les gardes Nur-Ansicht sont mortes. Si on les active, KommRubriken.jsx:56 (markAlleGelesen) et KommTeam.jsx:1074 (markGelesen) restent sans garde. Porteur : A.chef-uniques. |
| notifications tables._lesen(id) (repository.js:1308-1314) | Filtre sur `quelle_id` seul : peut lire la copie d'un collègue du même `dispo:<drole>`. « vorher » est faux au Verlauf, et ablehnungGrundKorrigieren peut lever une fausse KOLLISION. |
| notifications warteschlange : deux échecs identiques hors ligne | Les deux repartent (ids différents). À trancher : la maison accepte deux envois identiques en ligne. |
| notifications zielAdresseNotif.zielGesendetNotif | 0 banc (`datum.slice(0,10)`). |
| notifications PushOptIn.deaktivieren | Ignore `r.ok` : affiche « ausgeschaltet » même en cas d'échec. |
| notifications waechterUhrLesen après un échec | Une RPC par appel, sans délai. |
| chat MaChatSchichten : refus → toujours « Nur-Ansicht » (l. 456/552/569/592/606) | `fensterAbgelaufen`, `nichtMeins`, `zurueckgezogen`, `leer` s'affichent comme « Nur-Ansicht ». Message faux. |
| chat tables : correction ou retrait sans miroir KV ni journal (repository.js:809-832) | Latent (mode tables obsolète). Le banc S100-2 ne lit que le texte. |
| mitteilungen MitteilungenZentrale « Archivieren » | Pas de garde nurLesen ni d'Abteilung (latent : App.jsx:5810 ne passe pas nurLesen). |
| chat chatBilanz : un message retiré compte comme non lu | Badge 1 pour une bulle « Gelöscht ». À trancher. |
| chat privatEmpfaenger / privatSlugs | 0 banc. Homonymes au slug : la cloche peut partir vers le mauvais collègue. |
| chat chatIndexEintragen depuis deux appareils | Lecture puis écriture non atomique : une entrée d'index peut se perdre. |
| antraege antragBearbeiten / tauschUmsetzen / vorschussAbziehen | Défense client absente (rôle non vérifié si `rolle` est null). Tausch « genehmigt » sans garde serveur. |
| antraege abzugStand (logic.js:223, `isoDay` local) | Faux uniquement sur un appareil hors Europe/Berlin, autour de minuit. |
| antraege antraegeZuEntscheiden | Compte les Tausch `kollege` et `rueckfrage`. Pas encore branché : voir le banc rouge p055-01 (CONNUE P055). |
| antraege antraegeFuer / antraegeVon / offeneAnzahl / anforderungen tauschKarten sur un élément null | TypeError, l'écran plante si le magasin contient un null. |
| maTeamB2 useMaGruppe.verlassenGeste | Toute erreur (réseau, 42501) devient « noch nicht freigeschaltet ». |
| ln anfrageRepository.fuerMitarbeiter (l. 151) | Repli sur le nom même quand les ids diffèrent : un homonyme voit la demande LN d'un autre. |
| maTeamB1 heldImmer tag0(new Date("YYYY-MM-DD")) | Glisse d'un jour sur un appareil à fuseau négatif (correct à Berlin). |

## 5. CONNUES (non refaites)
P057-1, P057-5, P067-2/3, antraege_daten_nur_ansicht (428500/428510), cloche Team (428000/430100), S-KOMM-13/14/15 (`chat:tabellen_schutz` AUS), `glocke:empfaenger_schutz` AUS, P055 (antraegeZuEntscheiden, banc p055-01).

## 6. Anciens audits
(section en cours — remplie au retour des deux lectures)
