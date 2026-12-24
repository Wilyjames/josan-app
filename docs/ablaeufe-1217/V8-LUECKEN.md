# V8 — les trous (Lücken) : ce qui est fait par le socle, ce qui reste

GÉNÉRÉ par `scripts/vernetzung/luecken-bauen.mjs` depuis `VERNETZUNG-ZUORDNUNG.json` (« luecken », hors paie V11) et `KATALOG.json`. Ne pas éditer à la main.

- Trous hors paie : 686.
- **Socle (données)** : 18 suites de plus (E1 avec cible, sous la clé du domaine) ; 139 fins de chaîne confirmées (E4).
- **Écartés** (E1 avec cible) : 18, raison dite plus bas.
- **Restent** (code, trou par trou, un lot par domaine) : 503 — E1 sans cible 255, E2 112, E3 136.

## Par lot

| Lot | Trous | Suites (E1) | Fins (E4) | Restent |
|---|---|---|---|---|
| V8.geld | 42 | 0 | 1 | 40 |
| V8.komm.1 | 49 | 0 | 13 | 36 |
| V8.komm.2 | 22 | 1 | 3 | 18 |
| V8.ln | 35 | 2 | 2 | 29 |
| V8.netz.1 | 62 | 0 | 3 | 59 |
| V8.netz.2 | 65 | 6 | 6 | 36 |
| V8.netz.3 | 9 | 2 | 0 | 6 |
| V8.notation | 14 | 2 | 0 | 12 |
| V8.plan.1 | 40 | 0 | 34 | 6 |
| V8.plan.2 | 48 | 3 | 22 | 20 |
| V8.plan.3 | 2 | 0 | 0 | 2 |
| V8.plan.4 | 3 | 0 | 3 | 0 |
| V8.projekte.1 | 76 | 0 | 3 | 73 |
| V8.projekte.2 | 3 | 0 | 0 | 3 |
| V8.projekte.3 | 1 | 0 | 1 | 0 |
| V8.res | 40 | 2 | 21 | 15 |
| V8.terrain.1 | 44 | 0 | 16 | 28 |
| V8.terrain.2 | 5 | 0 | 2 | 3 |
| V8.verw.1 | 54 | 0 | 0 | 54 |
| V8.verw.2 | 63 | 0 | 3 | 60 |
| V8.verw.3 | 8 | 0 | 5 | 3 |
| V8.verw.4 | 1 | 0 | 1 | 0 |

## Suites ajoutées (E1 avec cible)

| Von | Nach | Domaine | Lot |
|---|---|---|---|
| D2.ln.unterschrift | D2.ln.anfordern | ln | V8.ln |
| D2.notation.durchfuehrungMalus | D2.notation.stellungnahmeAnfordern | notation | V8.notation |
| D5.komm.vertretungGlocke | D5.zwillingRegler.vertretungVorschlag | komm | V8.komm.2 |
| D5.kraftstoff.tankbelegLexoffice | D5.notify.glockeZustellen | res | V8.res |
| D5.leitstand.wocheSichernUndLernen | D5.leitstand.ausnahmeOption | res | V8.res |
| D5.ln.kwFehlt | D2.ln.anfordern | ln | V8.ln |
| D5.messung.stundenAbgleich | D5.leitstand.engpassRegelschleife | netz | V8.netz.2 |
| D5.notation.stellungnahmeErinnern | D5.qualitaet.stellungnahmeBewertung | notation | V8.notation |
| D5.plan.abgelehntOhneErsatz | D5.ketten.ersatzVorbereiten | plan | V8.plan.2 |
| D5.plan.planungsfallErinnerung | D5.ketten.ersatzVorbereiten | plan | V8.plan.2 |
| D5.q2.abwesenheitErsatz | D5.ketten.ersatzVorbereiten | plan | V8.plan.2 |
| D5.verhalten.abwesenheitErsatz | D5.fahrgemeinschaft.neuZusammensetzen | netz | V8.netz.2 |
| D5.zustand.lnAbgelehnt | D5.zustand.lnPlanUpload | netz | V8.netz.2 |
| D5.zustand.neuerAuftrag | D5.zustand.baustellenende | netz | V8.netz.2 |
| D5.zwilling.machbarkeitPruefen | D5.ketten.neuerAuftrag | netz | V8.netz.2 |
| D5.zwillingRegler.monatsSollLernen | D5.leitstand.engpassRegelschleife | netz | V8.netz.2 |
| D5.zwillingRegler.schwellenLernen | D5.regler.stufe5Schwellen | netz | V8.netz.3 |
| D5.zwillingRegler.szenarioImPlanUebernehmen | D5.zwillingRegler.planGesendetNachziehen | netz | V8.netz.3 |

## Écartés

| Ablauf | Ziel | Raison |
|---|---|---|
| D4.statistik.wirtschaftsAlarme | D4.statistik.entscheidungVorschlag | schon im Katalog (weiter) |
| D5.antraege.tauschPruefen | D5.autopilotPlanung.tauschImPlanEintragen | Tausch: TAUSCH_AUTO_FREIGEGEBEN = false (Entscheidung der Eigentümerin) |
| D5.durchfuehrung.gesammeltFeststellen | D4.zeitbefund.istFreigabe | Lohn (V11) |
| D5.erfahrung.lehreFesthalten | D5.ketten.baustellenende | Kreis (von B führt schon ein Weg zu A): wartet auf eine Regel gegen Endlosschleifen |
| D5.ketten.baustellenende | D5.erfahrung.lehreFesthalten | Kreis (von B führt schon ein Weg zu A): wartet auf eine Regel gegen Endlosschleifen |
| D5.ketten.erneuerungFuehrerschein | D5.ketten.ersatzSchichten | schon im Katalog (weiter) |
| D5.ketten.erneuerungMaterial | D5.ketten.ersatzSchichten | schon im Katalog (weiter) |
| D5.ketten.erneuerungNachweis | D5.ketten.ersatzSchichten | schon im Katalog (weiter) |
| D5.ketten.erneuerungTuev | D5.ketten.ersatzSchichten | schon im Katalog (weiter) |
| D5.ketten.ersatzAbgelehnt | D5.ketten.ersatzVorbereiten | schon im Katalog (weiter) |
| D5.ketten.ersatzSchichten | D5.ketten.ersatzSchichten | Ablauf = Ziel |
| D5.ketten.ersatzVorbereiten | D5.ketten.ersatzAbgelehnt | Kreis (von B führt schon ein Weg zu A): wartet auf eine Regel gegen Endlosschleifen |
| D5.ln.lnMailVersand | D5.ln.ruecklaufSignal | schon im Katalog (weiter) |

## Restent, par lot

### V8.geld (40)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D4.smart.bilanzWochenbild | 1 | E2 Server-Takt | Une semaine sans ouverture de la Lage n'a pas d'image : la bilan a des trous silencieux. |
| D4.smart.dossierAbgleich | 1 | E3 Glocke/Signal fehlt | Aucune cloche quand un report expire ou qu'une solution est constatée (dossierRepository.js:141) : le responsable ne l'apprend qu'en ouvrant la Lage. |
| D4.smart.dossierFall | 1 | E1 Endsignal als Ereignis | Le QM n'a pas le droit dossier (src/lib/roles.js:1695) alors que les écarts NK passent par lui : un dossier de qualité ne peut pas être tenu par son responsable. |
| D4.smart.kiSchalter | 1 | E3 Glocke/Signal fehlt | Aucune cloche aux autres profils quand le modèle est coupé : l'assistant change de comportement sans prévenir. |
| D4.smart.radarAblage | 1 | E2 Server-Takt | Un chantier jamais ouvert n'a pas de probe : le score du Radar ignore les chantiers les moins suivis. |
| D4.smart.relaisAntwort | 1 | E3 Glocke/Signal fehlt | Aucun rappel ni échéance pour une question non répondue ; aucune cloche de retour au demandeur. |
| D4.smart.woerterbuch | 1 | E1 Endsignal als Ereignis | vorschlagen n'a aucun appelant dans l'app : l'écran du Wörterbuch n'a jamais rien à décider. |
| D4.statistik.befund | 1 | E1 Endsignal als Ereignis | La tâche finie chez le porteur ne clôt pas le Befund : brancher la fin de la tâche (koordination) sur befundAbschliessen avec nachherWert = gewinn recalculé. |
| D4.statistik.befund | 2 | E1 Endsignal als Ereignis | Le nachherWert est tapé à la main alors que Wirtschaft.jsx connaît le gewinn de la ligne. |
| D4.statistik.befund | 3 | E2 Server-Takt | Befund zurückgenommen laisse la tâche liée ouverte. |
| D4.statistik.datevEinstellungen | 1 | E2 Server-Takt | Ablauf sans suite : le réglage n'enclenche aucun export ; brancher un export mensuel préparé (niveau 3) vers le Steuerberater après Ja. |
| D4.statistik.datevEinstellungen | 2 | E3 Glocke/Signal fehlt | Aucune cloche quand des catégories restent sans compte. |
| D4.statistik.datevEinstellungen | 3 | E1 Endsignal als Ereignis | Pas de retour arrière du réglage → ajouter une restauration depuis le Verlauf. |
| D4.statistik.datevEinstellungen | 4 | E1 Endsignal als Ereignis | Regler ohne Wirkung aux niveaux 4 et 5. |
| D4.statistik.eigeneKosten | 1 | E2 Server-Takt | Les positions récurrentes (rhythmus) ne déclenchent rien à leur échéance : brancher un cron qui signale guelltigBis dépassé. |
| D4.statistik.eigeneKosten | 2 | E1 Endsignal als Ereignis | La suppression n'a pas de miroir serveur : la ligne kosten_positionen reste → ajouter un delete/soft-delete sous dualSchreiben. |
| D4.statistik.eigeneKosten | 3 | E1 Endsignal als Ereignis | Regler ohne Wirkung aux niveaux 1, 2, 5 (et 4 pour la suppression). |
| D4.statistik.entscheidungUmsetzen | 1 | E3 Glocke/Signal fehlt | Aucune cloche quand la décision avance, est refusée ou mesurée : le statistiker et la chefin ne l'apprennent qu'en rouvrant le Cockpit — brancher une cloche (niveau 1). |
| D4.statistik.entscheidungUmsetzen | 2 | E2 Server-Takt | La Wirkung est tapée à la main : brancher la mesure sur la Rentabilität de la Baustelle avant/après la Frist. |
| D4.statistik.entscheidungVorschlag | 1 | E3 Glocke/Signal fehlt | Cloche routée vers kraftstoff/fuhrpark/verwaltung/einsatzleiter, qui n'ont pas le droit « entscheidung » (roles.js:1375) : router aussi vers dispo:teamleiter. |
| D4.statistik.entscheidungVorschlag | 2 | E3 Glocke/Signal fehlt | `verantwortlich` texte libre utilisé comme destinataire de cloche (entscheidungen.js:262) : remplacer par un profil. |
| D4.statistik.kostenmodell | 1 | E3 Glocke/Signal fehlt | Aucune cloche alors que des milliers d'euros changent de chantiers → émettre une cloche vers chefin. |
| D4.statistik.kostenmodell | 2 | E1 Endsignal als Ereignis | Regler ohne Wirkung aux niveaux 2, 4, 5. |
| D4.statistik.kostenZuordnung | 1 | E3 Glocke/Signal fehlt | Aucun signal quand un Vorschlag arrive : la file attend qu'un statistiker ouvre statzuord — brancher un veilleur et une cloche (niveau 1). |
| D4.statistik.kostenZuordnung | 2 | E1 Endsignal als Ereignis | Regler ohne Wirkung : le niveau du domaine geld n'est lu par aucun pas de cet Ablauf — brancher autopilotDarf('geld', 3/4) devant alleAnnehmen (StatistikBereich.jsx:469). |
| D4.statistik.kostenZuordnung | 3 | E1 Endsignal als Ereignis | Aucun Ablauf suivant n'est déclenché : la décision change la marge sans prévenir le Cockpit ni les porteurs. |
| D4.statistik.kostenZuordnung | 4 | E2 Server-Takt | La file n'est détectée qu'à l'ouverture de l'écran : aucun événement ne la pousse au Statistiker → brancher un signal sur l'arrivée d'une Kostenposition. |
| D4.statistik.kostenZuordnung | 5 | E1 Endsignal als Ereignis | Regler ohne Wirkung : le niveau geld n'est lu par aucune porte de statistik → brancher autopilotDarf('geld', 4) devant kostenZuordnen pour les Vorschläge non ambigus. |
| D4.statistik.kostenZuordnung | 6 | E3 Glocke/Signal fehlt | « Alle Vorschläge annehmen » ne laisse ni cloche ni Verlauf récapitulatif (boucle unitaire) → la faire passer par zuordnungenEntscheiden. |
| D4.statistik.leistungszeitraum | 1 | E3 Glocke/Signal fehlt | Aucun signal pour une facture dont la période attend : brancher une cloche (niveau 1). |
| D4.statistik.leistungszeitraum | 2 | E1 Endsignal als Ereignis | La porte ne tient pas la donnée : si l'écran tombe entre la porte et setFin, le Verlauf dit « übernommen » sans écriture. |
| D4.statistik.leistungszeitraum | 3 | E1 Endsignal als Ereignis | Détection seulement au rendu de l'écran → brancher sur l'arrivée d'une Rechnung. |
| D4.statistik.leistungszeitraum | 4 | E1 Endsignal als Ereignis | Regler ohne Wirkung aux niveaux 4 et 5. |
| D4.statistik.wirtschaftsAlarme | 1 | E2 Server-Takt | Détection liée à l'écran : sans statistiker ni chefin sur « rentab », aucune alarme ne part — brancher un cron serveur. |
| D4.statistik.wirtschaftsAlarme | 3 | E1 Endsignal als Ereignis | Changer les seuils ne prévient personne (entscheidungen.js:389). |
| D4.statistik.zuordnungenZuruecksetzen | 1 | E1 Endsignal als Ereignis | Aucune détection automatique d'une décision devenue fausse → brancher la règle ci-dessus. |
| D4.statistik.zuordnungenZuruecksetzen | 2 | E1 Endsignal als Ereignis | Regler ohne Wirkung aux niveaux 1, 2, 4, 5. |
| D5.bilanz.nachtragNoetig | 1 | E1 Endsignal als Ereignis | Ablauf nachtrag — Urteil 'nachtrag' soll den Nachtrag-Ablauf (Katalog b1f574de96 'Nachtrag erfassen') beim Projektmanager starten. |
| D5.bilanz.nachtragNoetig | 2 | E3 Glocke/Signal fehlt | nachtrag (Draht S42 regel:lv_alarm, D2 projekte) — Urteil nachtrag als Fakt regel:lv_alarm melden; S42 startet nachtrag beim Projektmanager. |
| D5.geld.lexofficeFreigabe | 1 | E2 Server-Takt | D5.kraftstoff.tankbelegLexoffice — Nach der menschlichen Freigabe (Status wartet) holt der 5-Minuten-Takt den Beleg ab; Lexoffice bleibt auf jeder Stufe nie automatisch. |

### V8.komm.1 (36)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D4.chat.abteilungPostfach | 1 | E2 Server-Takt | Archivage purement manuel, sans délai ; brancher la règle « 14 jours sans réponse » sur komm_autopilot_1214_ticken. |
| D4.chat.abteilungPostfach | 2 | E1 Endsignal als Ereignis | En mode tables, l'état archivé n'existe qu'en KV (repository.js:1331). |
| D4.chat.alleKanal | 1 | E2 Server-Takt | Anniversaire : rien ne le rappelle hors de l'ouverture du fil ; brancher une cloche du matin aux membres. |
| D4.chat.alleModeration | 1 | E3 Glocke/Signal fehlt | Fin sans suite : l'auteur n'est pas prévenu du retrait ; brancher une cloche ma:<id> avec le motif. |
| D4.chat.alleModeration | 2 | E3 Glocke/Signal fehlt | Aucune détection d'abus (pas de signalement). |
| D4.chat.alleProfil | 1 | E1 Endsignal als Ereignis | Réglage pur, aucune suite ; rien à automatiser au-delà du niveau 3. |
| D4.chat.dispoAntwortet | 1 | E2 Server-Takt | Pas de délai de réponse ni d'escalade : brancher une Frist bureau (komm) qui relance teamleiter. |
| D4.chat.faedenVerschieben | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : plan (Wochenplan) : le Kasten dupliqué, hors lot |
| D4.chat.faktFaden | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : koordination : le profil d'en face décide le fait (Entscheidungsfeld) |
| D4.chat.gruppeBestaetigung | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : Profil › GruppenNachweise (src/modules/chat/components/TeamGruppen.jsx:216) ; QM/audit lisent les Nachweise (hors lot) |
| D4.chat.gruppeUnterweisung | 1 | E3 Glocke/Signal fehlt | Aucune cloche ni relance des membres qui n'ont pas confirmé ; brancher un rappel à J+2 et un compte au bureau (team_unterweisung_offen_buero existe, gruppen.js:121, sans écran ici). |
| D4.chat.maEingang | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : antraege : décision de l'Abteilung destinataire (EINREICHEN_ZIEL, src/modules/chat/einreichenZiel.js:19) |
| D4.chat.maImFaden | 1 | E3 Glocke/Signal fehlt | Termin : aucune cloche ni rappel avant le début ; un Termin abgesagt ne prévient pas ceux qui ont zugesagt (useTermine.js:48). Brancher une cloche serveur à l'absage et un rappel J-1. |
| D4.chat.maImFaden | 2 | E3 Glocke/Signal fehlt | Umfrage : aucune échéance ni clôture automatique ; brancher une clôture à date et une cloche du résultat à l'auteur. |
| D4.chat.maKorrigiert | 1 | E3 Glocke/Signal fehlt | Fin sans suite : la correction ne prévient personne tant que les clés chat:bearbeitung_glocke_1121 / chat:ruecknahme_glocke_1121 sont AUS ; brancher leur allumage par le niveau komm. |
| D4.chat.maKorrigiert | 2 | E1 Endsignal als Ereignis | ↩ gelesen sans effet en mode tables (repository.js:1304). |
| D4.chat.maSchreibt | 1 | E2 Server-Takt | Aucun délai de réponse : une question du chantier au bureau n'a ni Frist ni relance (cloche seule). Brancher une Frist (ex. 4 h ouvrées) lue par komm_autopilot_1214_ticken qui relance la cloche et la remonte à teamleiter |
| D4.chat.maSchreibt | 2 | E3 Glocke/Signal fehlt | La cloche n'est qu'au niveau « wichtig » sans escalade ; aucun Ablauf du Netz ne démarre sur chat.nachricht. |
| D4.chat.maTeamHeute | 1 | E3 Glocke/Signal fehlt | aucune suite lancée par le code dans le catalogue ; la dissection nomme : antraege/maHeute : Check-in et statut vorort (checkinBuchen, statusMelden) ; anforderungen : la Dispo lit la réponse (team_anforderung_antworten) |
| D4.mitteilungen.anAlle | 1 | E1 Endsignal als Ereignis | Aucune détection d'événement ne propose une annonce |
| D4.mitteilungen.fadenArchivieren | 1 | E1 Endsignal als Ereignis | Aucun archivage automatique des fils clos |
| D4.mitteilungen.maNachrichtBeantworten | 1 | E1 Endsignal als Ereignis | Le domaine autopilot komm n'est lu nulle part : aucune réponse ne peut partir seule |
| D4.mitteilungen.maNachrichtBeantworten | 2 | E1 Endsignal als Ereignis | Aucune trace Verlauf des messages (édition/suppression invisibles) |
| D4.notifications.austrittGlocken | 1 | E1 Endsignal als Ereignis | En backend kv, mitarbeiterEntfernt ne voit que la copie kv (meldungenVomTyp) : les lignes en table d'un autre profil peuvent rester. |
| D4.notifications.demoSeed | 1 | E1 Endsignal als Ereignis | Écrase state:notifv2 et vide state:notifstatus sans garde de backend (repository.js:206-207) : sans objet hors démo, mais à garder hors prod. |
| D4.notifications.glockeDispoBearbeiten | 1 | E1 Endsignal als Ereignis | « Erledigte aufräumen » est manuel (bouton NotificationCenter.jsx:453) alors que le fait clos est déjà calculé (aufraeumen.js:214) : brancher un passage automatique sous autopilotDarf("komm", 4). |
| D4.notifications.glockeDispoBearbeiten | 2 | E2 Server-Takt | Sentinelles seulement navigateur ouvert (waechterUhr.js, uebernommen vide). |
| D4.notifications.glockeMaQuittieren | 1 | E3 Glocke/Signal fehlt | La quittung (bestätigt/abgelehnt) ne relance aucun Ablauf de l'émetteur : brancher un signal komm « avis abgelehnt » vers l'Ablauf émetteur. |
| D4.notifications.glockeMaQuittieren | 2 | E1 Endsignal als Ereignis | Escalade E3 d'un avis kritisch après 7 jours : affichage seul (alter.js), aucun autre destinataire. |
| D4.notifications.meldungAnDispo | 1 | E3 Glocke/Signal fehlt | maMeldung.js:206/171/161 : si l'envoi échoue la Meldung reste seulement dans les msgs ; la file locale la rejoue mais sans signal à la personne. |
| D4.notifications.meldungAnDispo | 2 | E3 Glocke/Signal fehlt | absageGlockeZurueck derrière la clé AUS glocke:absage_zurueckziehen_1124 : la cloche d'Absage reste après la réponse. |
| D4.notifications.pushEinrichten | 1 | E3 Glocke/Signal fehlt | Aucune suite : un appareil inscrit ne déclenche ni test ni signal à la Dispo ; brancher un pushProbe automatique après inscription. |
| D4.notifications.quittungKorrigieren | 1 | E3 Glocke/Signal fehlt | Une quittung retirée ne prévient pas l'émetteur qui l'a peut-être déjà exploitée : brancher un signal komm vers l'émetteur. |
| D4.notifications.schichtAvisEntscheiden | 1 | E1 Endsignal als Ereignis | Confirmation de la Schicht → paie en aval (A12, schichtGruppe.js) : Lohn — à disséquer après décision de la Chefin. |
| D4.notifications.sitzungZustellung | 1 | E2 Server-Takt | Rejeu hors torWache (rpc direct repository.js:51) ; sans navigateur ouvert, la file locale attend. |
| D4.todo.aufgabePruefen | 1 | E2 Server-Takt | Aucun délai : une tâche erledigt peut attendre le prüfen sans fin — brancher une Frist d'Endabnahme et une escalade |

### V8.komm.2 (18)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D4.todo.aufgabeWiederoeffnen | 1 | E1 Endsignal als Ereignis | Aucun détecteur de rechute |
| D4.todo.aufgabeZuweisen | 1 | E1 Endsignal als Ereignis | Les niveaux 1 et 2 font la même chose, 4 ne fait rien de plus que 3 — brancher l'exécution seule |
| D4.todo.aufgabeZuweisen | 2 | E1 Endsignal als Ereignis | Le niveau n'est lu que par Josan, pas par le panneau AufgabePanel |
| D4.todo.berichtAnDieLeitung | 1 | E1 Endsignal als Ereignis | Aucun rappel de Bericht manquant |
| D4.todo.berichtAnDieLeitung | 2 | E1 Endsignal als Ereignis | Le brouillon Zwilling est sous clé, sans niveau |
| D4.todo.fristErinnerung | 1 | E1 Endsignal als Ereignis | Les chemins 2/3/4 existent mais sont choisis par une clé on/off, pas par autopilotDarf('komm') — brancher |
| D4.todo.fristErinnerung | 2 | E1 Endsignal als Ereignis | Le retrait d'un rappel n'a aucun appelant (repository.js:180) |
| D4.todo.selbstAufgabe | 1 | E1 Endsignal als Ereignis | Aucun lecteur de niveau (autopilotDarf('komm')) dans le module todo : brancher sur todoSpeichern/todoStatus |
| D4.todo.selbstAufgabe | 2 | E1 Endsignal als Ereignis | Fin sans suite : une tâche selbst erledigt n'alimente rien (ni Ziel ni Bericht) — brancher sur meinArbeitstag/Bericht |
| D4.todo.vorschlagUebernehmen | 1 | E2 Server-Takt | Le radar n'existe qu'à l'ouverture de TodoEcke : aucune cloche « neuer Vorschlag » — brancher un veilleur |
| D4.todo.vorschlagUebernehmen | 2 | E1 Endsignal als Ereignis | Une tâche auto_vorschlag ne peut pas être retirée (corbeille selbst seulement) |
| D4.todo.vorschlagUebernehmen | 3 | E1 Endsignal als Ereignis | Aucun lecteur de niveau komm |
| D4.todo.zugewieseneAufgabeBearbeiten | 1 | E3 Glocke/Signal fehlt | Blocage et message muets pour le poseur (Verlauf seul) — brancher une cloche |
| D4.todo.zugewieseneAufgabeBearbeiten | 2 | E1 Endsignal als Ereignis | Aucun lecteur de niveau komm sur le chemin du porteur |
| D5.chat.problemGemeldet | 1 | E2 Server-Takt | Ablauf problem_baustelle — Der Fall problem_gemeldet soll den Ablauf 'Problem Baustelle' (Einsatzleitung Schritt 1, Frist 0) mit Stufe aus autopilot_stufen_lesen starten. |
| D5.chat.problemGemeldet | 2 | E3 Glocke/Signal fehlt | problem_baustelle (Draht S23 glocke:ma_problem) — Fall problem_gemeldet als Glocke ma_problem schreiben; S23 startet problem_baustelle. |
| D5.komm.weitergabeEntscheiden | 1 | E2 Server-Takt | aucune suite lancée par le code dans le catalogue ; la dissection nomme : Schritt 3 im selben Tick (Reihenfolge) |
| D5.notify.glockeZustellen | 1 | E3 Glocke/Signal fehlt | Zwilling-Ereignisquelle — notification_upsert könnte das Zwilling-Ereignis (typ) zusätzlich in event_log schreiben, damit Abläufe auf Glocken reagieren |

### V8.ln (29)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D2.ln.anfordern | 1 | E1 Endsignal als Ereignis | Le premier anfordern est toujours un clic humain par box. |
| D2.ln.anfordern | 2 | E2 Server-Takt | Mahnung nach Frist — Mahnung zur Frist als Vorschlag (Stufe 2) statt nie, da Zähler nicht umkehrbar |
| D2.ln.dossierPhase | 1 | E1 Endsignal als Ereignis | Archivieren jamais proposé automatiquement alors que la règle est calculable. |
| D2.ln.dossierPhase | 2 | E3 Glocke/Signal fehlt | Cloche ln-phase envoyée à dispo:lnb, donc à l'auteur du geste. |
| D2.ln.einreichung | 1 | E2 Server-Takt | Aucun rappel automatique au Sakra quand la Schicht est finie : lnOffenFuerMa (src/modules/ln/logic.js:646) ne fait qu'un badge ; brancher une cloche par Frist (24 h après lnSchichtEnde). |
| D2.ln.erloes | 1 | E1 Endsignal als Ereignis | Leistungszeitraum/Kosten-Zuordnung exclus du Geld-Autopilot (supabase/migrations/20261214160100_geld_autopilot_lot2.sql:9-10). |
| D2.ln.kanal | 1 | E3 Glocke/Signal fehlt | Un message adressé nommément ne sonne pas chez son destinataire (aucune cloche, seulement le badge) : brancher une cloche ma:<id> pour anListe. |
| D2.ln.kanal | 2 | E3 Glocke/Signal fehlt | Aucun endSignal : le message ne déclenche aucun Ablauf (ni réponse attendue, ni dépôt). |
| D2.ln.klaerung | 1 | E2 Server-Takt | Aucune Frist ne relance une Klärung restée sans réponse (KlaerungFristChip affiche seulement). |
| D2.ln.korrekturGrundListe | 1 | E1 Endsignal als Ereignis | Réglage isolé (aucune suite) : normal pour un réglage, noté pour complétude. |
| D2.ln.mahnen | 1 | E1 Endsignal als Ereignis | Deux chemins de relance parallèles (Mitteilung ici, réclamation lnanfrage en ln1) sans lien : la Mitteilung ne s'éteint pas au dépôt. |
| D2.ln.postfachWoche | 1 | E1 Endsignal als Ereignis | La confirmation des Erwartungen reste manuelle alors que le plan les porte (zu_bestaetigen). |
| D2.ln.postfachWoche | 2 | E1 Endsignal als Ereignis | Une Ausnahme ne prévient personne (devrait : chefin). |
| D2.ln.pruefung | 1 | E1 Endsignal als Ereignis | L'escalade du refus ouvre une entrée Koordination pour l'einsatzleiter (src/modules/ln/managementRepository.js:312) : changement de profil sans Ablauf de suite dans ce lot (module koordination). |
| D2.ln.pruefung | 2 | E3 Glocke/Signal fehlt | Aucune règle n'accepte seule un LN conforme : la cloche ln-eingereicht attend un clic. |
| D2.ln.pruefung | 3 | E1 Endsignal als Ereignis | ln.lnNeuZuordnen et ln.lnEntkoppeln ne préviennent pas l'Einsatzleitung ni la facturation. |
| D2.ln.rechnung | 1 | E3 Glocke/Signal fehlt | Aucune suite automatique de la Rechnung vers le Zahlungseingang ; la cloche abrechenbar est AUS par défaut (clé ln:abrechenbar_glocke_1130). |
| D2.ln.rechnungBestaetigen | 1 | E2 Server-Takt | Kein Auslöser beim Import des Rechnungsausgangs: die Vorschläge und die Kästen « Rechnung fehlt » erscheinen erst, wenn der Bildschirm im Browser geöffnet wird; einen Wächter nach dem Import mit Glocke an lnb anschließen |
| D2.ln.rechnungBestaetigen | 2 | E3 Glocke/Signal fehlt | La cloche rechnung_zugeordnet ne lance rien chez chefin/projektmanager (info seulement) ; le Zahlungseingang reste un geste manuel sans événement (aucun lien Lexoffice/banque). |
| D2.ln.selbstHochladen | 1 | E1 Endsignal als Ereignis | Les boxes sœurs refusées (uebersprungen, src/modules/ln/managementRepository.js:1661) ne sont dites à personne. |
| D2.ln.tankbeleg | 1 | E3 Glocke/Signal fehlt | Aucun weiter : la Freigabe n'enchaîne pas vers les coûts du chantier autrement que par la cloche au Kraftstoff. |
| D2.ln.unterschrift | 1 | E3 Glocke/Signal fehlt | Le retour signé n'ouvre pas d'Ablauf de contrôle côté lnb par un signal : la règle ln_ruecklauf_zu_pruefen n'existe que dans la file ; brancher une cloche lnb au dépôt de la signature (rueckmeldung, postfach.js:556). |
| D2.ln.zahlungseingang | 1 | E1 Endsignal als Ereignis | Saisie manuelle d'une information déjà présente dans le registre importé. |
| D2.ln.zeitraum | 1 | E1 Endsignal als Ereignis | Le Vorschlag existe (lnBaustellenboxen, src/modules/ln/management.js:549) mais rien ne l'accepte seul quand le LN est déjà geprüft. |
| D5.ln.kwFehlt | 1 | E1 Endsignal als Ereignis | ln_anforderung — Bei Stufe >= 3 LN-Entwurf vorbereiten und auf Ja warten (heute gibt es keinen Stufenregler) |
| D5.ln.lnMailVersand | 1 | E3 Glocke/Signal fehlt | LN-Postfach Übernahme des Rücklaufs — Neuer ln_mail_eingang mit eindeutiger Zuordnung (via dateiname/betreff) als Signal für einen Vorschlag « Unterschrift übernehmen » mit Stufe aus dem Regler |
| D5.ln.ruecklaufSignal | 1 | E3 Glocke/Signal fehlt | ln_anforderung Schritt 3 / einsatz_zur_rechnung — Fakt ln_ruecklauf_bestaetigt direkt als Startsignal verdrahten (heute nur Vorschlag laut Kommentar in drahtLnOffenbach1208.js, im Code dieses Loses nicht belegt) |
| D2.ln.erloes | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.ln.zahlungseingang | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |

### V8.netz.1 (59)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D2.tagesbericht.ablaufEinrichten | 1 | E3 Glocke/Signal fehlt | Cloche « Aufgabe zugewiesen » seulement pour une tâche à profil (src/modules/koordination/repository.js:420) : un porteur nommé n'est pas averti. |
| D2.tagesbericht.ablaufEinrichten | 2 | E2 Server-Takt | Porteur absent ou non couvert → refus sans cloche à la Leitung. |
| D2.tagesbericht.ablaufFuehren | 1 | E2 Server-Takt | pg_cron de netz_motor_ticken et netz_vorschlaege_folgen non versionné (20261201001100_netz_motor_lauf.sql:10 ; 20261202000900_netz_vorschlaege_folgen.sql:25) : le niveau 3+ peut ne jamais s'exécuter. |
| D2.tagesbericht.ablaufFuehren | 2 | E3 Glocke/Signal fehlt | Aucune cloche quand une proposition attend la Leitung : visible seulement en ouvrant le Cockpit. |
| D2.tagesbericht.ablaufSchritt | 1 | E1 Endsignal als Ereignis | Le relais n'est déclenché que par le clic : statut erledigt de la tâche sans trigger (voir geste ablaufSchrittWeitergeben). |
| D2.tagesbericht.auftragAnnehmen | 1 | E3 Glocke/Signal fehlt | La quittance ne renvoie aucun signal à la Leitung. |
| D2.tagesbericht.auftragAnnehmen | 2 | E1 Endsignal als Ereignis | Übernehmen dans MeinZwilling n'écrit pas de tâche (bug MeinZwilling.jsx:122). |
| D2.tagesbericht.auftragGeben | 1 | E2 Server-Takt | Aucune Frist ni rappel si l'Auftrag n'est pas quittiert. |
| D2.tagesbericht.dialogGF | 1 | E2 Server-Takt | Point « Braucht GF » resté ouvert plusieurs jours : aucune relance (gf_punkte_offen :908 en lecture seule) — brancher une cloche à J+2 pour les points dringend. |
| D2.tagesbericht.erinnerungNachziehen | 1 | E2 Server-Takt | Double voie : le cron tagesbericht-auto-erinnerung (supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:308) rappelle déjà ; la QM ne voit pas si le rappel automatique est déjà parti. |
| D2.tagesbericht.fristenPflegen | 1 | E2 Server-Takt | Le porteur d'une nouvelle Frist n'est pas averti (aucune cloche). |
| D2.tagesbericht.fristenPflegen | 2 | E2 Server-Takt | Lernen-Vorschlag ouvert : aucune cloche à la Leitung ; il attend dans l'écran. |
| D2.tagesbericht.fristErledigen | 1 | E2 Server-Takt | Frist überfällig : aucun cron ni cloche au porteur ni à la Leitung (src/modules/tagesbericht/fristen.js:164). |
| D2.tagesbericht.fristErledigen | 2 | E3 Glocke/Signal fehlt | Erledigt : la Leitung n'est pas avertie. |
| D2.tagesbericht.hinweisBestaetigen | 1 | E3 Glocke/Signal fehlt | La Leitung ne voit aucun signal de confirmation (ni de non-confirmation). |
| D2.tagesbericht.hinweisPflegen | 1 | E3 Glocke/Signal fehlt | Aucune cloche au Mitarbeiter quand une nouvelle Fassung attend sa confirmation. |
| D2.tagesbericht.netzEskalationEinstellen | 1 | E1 Endsignal als Ereignis | Höchstlast réglée sans effet sur le moteur (supabase/migrations/20261204200900_netz_funktion_last.sql:12-13). |
| D2.tagesbericht.netzEskalationEinstellen | 2 | E3 Glocke/Signal fehlt | Aucune cloche aux fonctions dont l'escalade ou la responsabilité change. |
| D2.tagesbericht.netzLernen | 1 | E2 Server-Takt | Les propositions ne naissent qu'à l'ouverture de la carte : brancher un calcul serveur planifié + signal à la Leitung (niveau 1) et application bornée à niveau 4 du domaine « ablaeufe » (aujourd'hui aucun chemin). |
| D2.tagesbericht.netzPauseFragt | 1 | E1 Endsignal als Ereignis | Pause seulement à la main : aucun seuil (Einsprüche, actions sans destinataire) ne la propose. |
| D2.tagesbericht.netzPauseFragt | 2 | E3 Glocke/Signal fehlt | Aucune cloche à la GF quand la pause est posée ou levée. |
| D2.tagesbericht.netzSteuern | 1 | E2 Server-Takt | Le tic du moteur n'a pas de cron versionné : un réglage peut rester sans effet (supabase/migrations/20261201001100_netz_motor_lauf.sql:10). |
| D2.tagesbericht.netzSteuern | 2 | E2 Server-Takt | SignalReglerTeil : un Fuhrpark-Regler est lu sans effet dans le navigateur (voir regler_ohne_wirkung). |
| D2.tagesbericht.netzStufenEinstellen | 1 | E3 Glocke/Signal fehlt | Aucune cloche aux porteurs dont les étapes passent à Stufe 3 (le Netz agira seul chez eux) : brancher notification_upsert dans netz_stufe3_vorschlag_uebernehmen. |
| D2.tagesbericht.signalWegEinstellen | 1 | E2 Server-Takt | Fuhrpark du navigateur : réglage des paliers lu sans effet (signalRegler.js:48). |
| D2.tagesbericht.signalWegEinstellen | 2 | E3 Glocke/Signal fehlt | Aucune mesure ne propose seule un réglage de signal : brancher le comptage des cloches plafonnées et des faux départs. |
| D2.tagesbericht.stammPflegen | 1 | E3 Glocke/Signal fehlt | Une fonction sans titulaire n'alerte personne avant le jour même (stammLage le dit à l'affichage, digzwLage.js:257) : brancher une cloche Leitung à la clôture d'une affectation haupt sans successeur. |
| D2.tagesbericht.tagesberichtSchreiben | 1 | E3 Glocke/Signal fehlt | Un rapport abgegeben sans point « Braucht GF » ne prévient pas la GF (lecture seule dans TagesberichteTeam) : brancher une cloche optionnelle « neue Berichte » ou une file « ungelesen » côté serveur. |
| D2.tagesbericht.tagesberichtSchreiben | 2 | E1 Endsignal als Ereignis | vorratAlsAufgabe écrit dans koordination : aucune suite dans ce lot. |
| D2.tagesbericht.uebergabe | 1 | E3 Glocke/Signal fehlt | Rückgabe écrite : aucune cloche au titulaire — il ne la voit qu'en ouvrant « Mein Tagesbericht ». |
| D2.tagesbericht.uebergabeAbwesenheit | 1 | E1 Endsignal als Ereignis | Rien ne déclenche l'écriture de la note quand la fenêtre est posée : brancher une ligne « Übergabe-Notiz schreiben » au titulaire dans komm_autopilot_1214_tb_zusatz (supabase/migrations/20261214190000_komm_autopilot_1214 |
| D2.tagesbericht.uebergabeUebernehmen | 1 | E3 Glocke/Signal fehlt | La Rückgabe n'est signalée à personne : le/la titulaire de retour ne reçoit aucune cloche (brancher notification_upsert dans tagesbericht_rueckgabe_schreiben, supabase/migrations/20261126230000_tagesbericht_uebergabe_qui |
| D2.tagesbericht.uebergabeUebernehmen | 2 | E3 Glocke/Signal fehlt | L'accusé n'est pas signalé à l'auteur·e de la note (supabase/migrations/20261126230000_tagesbericht_uebergabe_quittung.sql:293). |
| D2.tagesbericht.verteilungAlt | 1 | E1 Endsignal als Ereignis | Ablauf isolé : dépôt sans écran (verteilungDienst.js:43, :49) — à retirer ou à rebrancher sur le Regler. |
| D2.tagesbericht.vertretungAbsagen | 1 | E2 Server-Takt | Jusqu'à 30 min (tic 11,41) entre l'Absage et la cloche à la Leitung ; rien si komm < 2. |
| D2.tagesbericht.vertretungRangPflegen | 1 | E1 Endsignal als Ereignis | useRang (src/modules/tagesbericht/hooks.js:366) n'est importé nulle part : le rang ne se pose que par StammEditor (tagesbericht.stammSpeichern, lot tagesbericht2). |
| D2.tagesbericht.zieleFuehren | 1 | E3 Glocke/Signal fehlt | Aucun signal quand un objectif devient faellig (pastille à l'affichage seulement, ZielKarte.jsx:75). |
| D2.tagesbericht.zieleFuehren | 2 | E3 Glocke/Signal fehlt | Objectif créé : les personnes ne sont pas prévenues ; elles le voient seulement dans ZielBezugWahl. |
| D2.tagesbericht.zielgespraech | 1 | E2 Server-Takt | La confirmation par la personne (« Meine Ziele », hors lot) n'est pas déclenchée par une cloche visible dans ce lot : vérifier dans le lot qui porte la vue personne ; sans cloche, la Frist de 14 jours passe en silence. |
| D2.tagesbericht.zielgespraechPerson | 1 | E2 Server-Takt | Frist de 14 jours sans rappel ni signal de fin : brancher une règle komm « zielgespraech_erinnern » (J+7, J+12) et une cloche GF à J+15 « nicht bestätigt » (supabase/migrations/20261125300000_tagesbericht_zielgespraech.s |
| D2.tagesbericht.zielStandMelden | 1 | E3 Glocke/Signal fehlt | Aucune cloche à la Leitung quand un Stand change (ou n'est jamais mis à jour). |
| D4.assistent.auftragMitJa | 1 | E1 Endsignal als Ereignis | Niveau 4 sans effet : vollHandeln.js:152 garde wartetAufJa à tout niveau ≥ 3 — brancher : à stufe ≥ 4 appeler auftragAusfuehren sans carte, avec délai d'opposition et Rückgängig |
| D4.assistent.auftragMitJa | 2 | E1 Endsignal als Ereignis | Le domaine autopilot (autopilot:plan_1214 / komm) n'est pas lu par Josan : deux échelles pour un même geste — brancher autopilotDarf(domaine, 4) en plus de la ligne |
| D4.assistent.auftragMitJa | 3 | E1 Endsignal als Ereignis | Aucun départ sans phrase humaine (voir erkennung) |
| D4.assistent.auftragsliste | 1 | E3 Glocke/Signal fehlt | La relance n'émet aucune cloche : brancher une notification à l'auteur |
| D4.assistent.dauerauftragGeraet | 1 | E1 Endsignal als Ereignis | Sur l'appareil, rien ne détecte l'échéance hors de l'onglet Heute |
| D4.assistent.geste | 1 | E1 Endsignal als Ereignis | Aucun réglage : brancher autopilotDarf("komm", 4) |
| D4.assistent.lernen | 1 | E1 Endsignal als Ereignis | Le niveau 5 « Lernt selbst » n'est relié ni aux avis ni à jaMessen : brancher josan_rueckmeldung + zwilling_autonomie_messung vers une proposition de niveau |
| D4.assistent.relais | 1 | E1 Endsignal als Ereignis | Aucun niveau ne porte sur le relais : brancher autopilotDarf("komm") pour l'envoyer seul |
| D4.assistent.relais | 2 | E2 Server-Takt | Pas de relance si le porteur ne répond pas — brancher une échéance (Frist) sur smart_relais |
| D4.assistent.szenario | 1 | E3 Glocke/Signal fehlt | Aucune suite automatique : l'Entwurf attend dans le Regler sans cloche — brancher une cloche à la Chefin à la création d'un Entwurf |
| D2.tagesbericht.ablaufFuehren | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.tagesbericht.ablaufSchritt | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.tagesbericht.auftragAnnehmen | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.tagesbericht.erinnerungNachziehen | 0 | E2 Server-Takt | reconnu seulement à la lecture d'un écran, sans ligne qui le détecte (lecture tagesbericht_stand (écran Stand, profil qm)) — trou de détection |
| D2.tagesbericht.netzSchrittErledigen | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.tagesbericht.uebergabeAbwesenheit | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.tagesbericht.zieleFuehren | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.tagesbericht.zielgespraech | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |

### V8.netz.2 (36)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D5.assistent.dauerauftragVorbereiten | 1 | E3 Glocke/Signal fehlt | Ausführung des Satzes nach Ja — stand='ja' sollte die Geste (z. B. LN vorbereiten) serverseitig oder per Signal auslösen |
| D5.assistent.dauerauftragVorbereiten | 2 | E1 Endsignal als Ereignis | Regler ohne Wirkung au niveau 4 (darf jamais lu) — brancher : si hand.darf, appeler antworten(v,true) puis onVorbereiten |
| D5.assistent.dauerauftragVorbereiten | 3 | E2 Server-Takt | Le cron prépare sans cloche : brancher une notification au profil propriétaire |
| D5.band.bandHandeln | 1 | E1 Endsignal als Ereignis | alle Fakt-Abläufe dieses Lots — Server-seitige Ausführung bei Stufe 3/4, damit der Zwilling ohne geöffneten Schirm handelt. |
| D5.erfahrung.lehreFesthalten | 2 | E1 Endsignal als Ereignis | prozess_verbesserung — F07. |
| D5.ketten.aufnahme | 1 | E1 Endsignal als Ereignis | unterweisung_schulung — F05 nach Ende. |
| D5.ketten.baustellenende | 1 | E1 Endsignal als Ereignis | unterkunft_auszug — F06 nach Ende vorschlagen. |
| D5.ketten.baustellenende | 2 | E1 Endsignal als Ereignis | prozess_verbesserung — F07 wenn Lehre festgehalten. |
| D5.ketten.erneuerungNachweis | 2 | E2 Server-Takt | D5.ketten.ersatzVorbereiten — Kette ersatz_schichten aus der Frist mit dem Ersatz-Host der Abwesenheit verbinden. |
| D5.ketten.ersatzSchichten | 2 | E2 Server-Takt | D5.ketten.ersatzVorbereiten — Kette ersatz_schichten aus einer Frist mit dem Ersatz-Host der Abwesenheit verbinden (aus dem fusionierten D5.ketten.fristErneuerung). |
| D5.ketten.ersatzVorbereiten | 1 | E1 Endsignal als Ereignis | fahrgemeinschaft_ausfall — F03: wenn der Ausfall Fahrer ist, nach dossierAbschluss fertig den Folge-Ablauf vorschlagen (heute nur Katalog-Draht, kein Code in der Kette). |
| D5.ketten.ersatzVorbereiten | 2 | E1 Endsignal als Ereignis | unterkunft_einzug — F04: Ersatz braucht ein Bett - an Bedingung unterkunft_geprueft anschliessen. |
| D5.ketten.ersatzVorbereiten | 4 | E1 Endsignal als Ereignis | Ersatz abgelehnt -> naechster Kandidat — Ablehnung des Ersatzes (im_plan_abgelehnt) sollte ohne Klick den naechsten Kandidaten vorschlagen bzw. ab Stufe 4 einplanen; heute nur Banner mit Knopf hinter ketten:ersatz_abgele |
| D5.ketten.neuerAuftrag | 1 | E1 Endsignal als Ereignis | sicherungsplan — U01 als Unteraufgabe aus Schritt 2 des Modells. |
| D5.ketten.neuerAuftrag | 2 | E1 Endsignal als Ereignis | mietmaterial — F21 wenn Mietmaterial noetig. |
| D5.netz.motorTick | 1 | E2 Server-Takt | Server-Ticker dieses Lots (L1, L2, L3, TÜV, Führerschein, PSA, AU) — ihre Glocken als Signal 'glocke:<typ>' in tagesbericht_netz_vorschlaege einspeisen, damit der Motor die Folge-Abläufe startet |
| D5.regler.szenarioUebernehmen | 1 | E1 Endsignal als Ereignis | q6/planUebernehmen.js — Plan-Szenarien (planAktionen) werden nach Ja vom Client angewendet; Kette mit zwilling_szenario_angewendet schließen |
| D5.verhalten.arbeitsunfallAnGf | 1 | E1 Endsignal als Ereignis | Verbandbuch, Sicherung, QM — Folgeschritte (Verbandbuch, Einsatzprüfung) als Aufgaben anlegen |
| D5.zustand.aufnahme | 1 | E1 Endsignal als Ereignis | admin-accounts invite — Einladung als Schritt mit Stufe 3 (nach Ja) anbinden. |
| D5.zustand.ausfallSchichtOffen | 1 | E1 Endsignal als Ereignis | Ersatz nach Wirkung (ersatzNachWirkung / abwesenheit_ersatz) — Nach dem Ausfall-Fakt die drei Ersatzvorschläge des Servers als Schritt 2 anhängen; Stufe 3/4 besetzt nach Ja bzw. selbst. |
| D5.zustand.baustellenende | 1 | E2 Server-Takt | Material-Rückgabe, Unterkunft-Auszug — Überfällige Rückgaben (materialZwilling.js:77) und Buchung beenden (unterkunftZwilling.js:162) als Schritte anhängen. |
| D5.zustand.lnPlanUpload | 1 | E1 Endsignal als Ereignis | lnZwilling.lnBefund (Rücklauf) — Eingang des LN beendet das Nachfassen. |
| D5.zustand.nachweisAblauf | 1 | E1 Endsignal als Ereignis | personalZwilling.nachweisBefund — Betroffene Schichten (nachweisZeilen) als Schritt Ersatz/Umplanung anhängen. |
| D5.zwilling.netzVorschlagRechnen | 1 | E2 Server-Takt | Start des Ablaufs durch den Netzmotor (netz_motor_ticken) — Die in tagesbericht_draht_entscheidungen entschiedene Stufe (2/3) bis in den Motor durchreichen statt auf STUFE_FREIGEGEBEN=1 zu deckeln; Deckel als Regler (Def |
| D5.zwilling.netzVorschlagRechnen | 2 | E1 Endsignal als Ereignis | Folge-Ablauf ueber ende:/schritt:-Draehte — Verkettung: Fakt ENDE eines Dossiers startet den Folge-Ablauf gemaess Draht, heute nur als Vorschlag |
| D5.zwilling.netzVorschlagRechnen | 3 | E1 Endsignal als Ereignis | Annahme eines Vorschlags — Ab Stufe 3/4 den angenommenen Vorschlag serverseitig starten statt nur zu speichern |
| D5.zwillingMa.kettenbruchErkennen | 1 | E1 Endsignal als Ereignis | Ablauf-Modelle aus ABLAUF_ZU (urlaub_antrag, vorschuss, tank_beleg_fehlt …) — Schritt ohne Empfänger-Profil → Fakt an Teamleitung; offener Antrag in geschlossenem Monat → Fakt an Leitung. |
| D5.zwillingRegler.ablaufKontrolle | 1 | E2 Server-Takt | Relance netz:erinnerung / netz:vertretung / netz:leitung — Befund verspaetet/ohne_vertretung startet die Relance-Kette mit den F2B-Fristen |
| D5.zwillingRegler.ablaufKontrolle | 2 | E2 Server-Takt | D5.netz.motorTick — Überschrittene Schrittfrist als Motor-Aktion erinnern (netz:erinnerung), Träger abwesend als weitergeben (netz:vertretung). |
| D5.zwillingRegler.ausfallVertretungRegeln | 1 | E1 Endsignal als Ereignis | Vertretung setzen (vertretungSetzen) — Vorschlag der Vertretung aus Engpass je Träger vorbelegen. |
| D5.zwillingRegler.ereignisStartAnzeige | 1 | E1 Endsignal als Ereignis | Katalog-Abläufe neue_baustelle, baustellenende, nachweis_ablauf, abwesenheit_ersatz — Serverseitigen Start mit der Katalog-Stufe (zwilling_autonomie_setzen) statt nur Netz-Stufe koppeln, damit ein Regler gilt. |
| D5.zwillingRegler.fgSzenarioUebernehmen | 1 | E3 Glocke/Signal fehlt | Fahrgemeinschaft-Bestätigung — Nach Speichern die Betroffenen über den bestehenden Bestätigen-Schritt benachrichtigen. |
| D5.zwillingRegler.monatsSollLernen | 1 | E2 Server-Takt | Cron Monatsabschluss — Am Monatsende Vorschlag als Fakt in die Schlange stellen. |
| D5.zwillingRegler.planGesendetNachziehen | 1 | E3 Glocke/Signal fehlt | Unterkunft-/Fahrgemeinschaft-Abläufe (unterkunft_einzug, fahrgemeinschaft_ausfall) — Offene Module der Mitgezogen-Karte (Bett fehlt, Fahrt neu ordnen) als Signal für den jeweiligen Ablauf auslösen statt nur anzeigen. |
| D5.zwillingRegler.planGesendetNachziehen | 2 | E3 Glocke/Signal fehlt | D5 Projekt-Controlling — Glocke plan_lv mit Priorität wichtig als Ereignis für projekt_controlling verwenden. |
| D5.zwillingRegler.planGesendetNachziehen | 3 | E1 Endsignal als Ereignis | Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, Projektmanager (Kapitel 13) — Server-Ablauf für planaenderung anlegen; laut n3Emittenten hat Planänderung kein Ablauf. |

### V8.netz.3 (6)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D5.zwillingRegler.prognoseFotoMerken | 1 | E2 Server-Takt | Cron (system) — Foto als frist_cron täglich durch eine Serverfunktion ziehen, unabhängig vom Bildschirm. |
| D5.zwillingRegler.schwellenLernen | 1 | E1 Endsignal als Ereignis | Stufe 5 (stufe5-Modul) — Bei Zeilen auf Stufe 5 sichere Vorschläge innerhalb der Grenzen selbst übernehmen. |
| D5.zwillingRegler.stoerungMelden | 1 | E1 Endsignal als Ereignis | D5.… fahrzeug_schaden (Modell fahrzeug_schaden) — Panne → n3_ereignis_start_ziel um panne→fahrzeug_schaden#1 ergänzen, Stufe aus autopilot_stufen_lesen. |
| D5.zwillingRegler.stoerungMelden | 2 | E1 Endsignal als Ereignis | Fahrgemeinschaft/Planänderung — Sperrpause entfällt → Fahrt- und Unterkunftsanpassung (fahrt_nach_planaenderung) als Folgeschritt starten. |
| D5.zwillingRegler.szenarioImPlanUebernehmen | 1 | E1 Endsignal als Ereignis | Ersatzsuche (ErsatzOptionen, zwilling_ersatz_offene) — Nach ausfall_personal entstehen offene Bedarfe; die drei Ersatzoptionen sollten automatisch für diese Zellen gerechnet werden. |
| D5.zwillingRegler.vertretungVorschlag | 1 | E1 Endsignal als Ereignis | Verteilung der Fakten an Vertretung — Gesetzte Vertretung wirkt laut Text serverseitig (bekommt, was das Profil bekommen hätte); Stufe des Vorschlags an zwilling_autonomie_setzen (Bereich Organisation) koppeln. |

### V8.notation (12)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D2.notation.barem | 1 | E3 Glocke/Signal fehlt | Le changement de barème ne prévient pas la Geschäftsführung : brancher une cloche à chefin. |
| D2.notation.objektivePunkte | 1 | E1 Endsignal als Ereignis | Chemin parallèle à la proposition : le même fait (Tankbeleg, Dokument) se pose ici sans décision ; brancher les boutons sur faktVorschlagen. |
| D2.notation.schuldfrage | 1 | E2 Server-Takt | Après la Schuldfrage, l'affaire reste « offen » tant que personne ne clique « Erledigt » : brancher la clôture automatique quand plus aucune Schuldfrage n'est ouverte. |
| D2.notation.schuldfrage | 2 | E2 Server-Takt | Aucune échéance pour trancher : brancher une Frist et la proposition « kein Verschulden » du jumeau. |
| D2.notation.schuldfrage | 3 | E1 Endsignal als Ereignis | Fin de chaîne : le malus n'alimente aucun Ablauf suivant (note interne). |
| D2.notation.stellungnahmeAnfordern | 1 | E2 Server-Takt | Aucun événement ne déclenche l'ouverture d'une Stellungnahme : brancher le constat négatif de la Durchführung comme proposition. |
| D2.notation.stellungnahmeBeantworten | 1 | E2 Server-Takt | Pas de rappel si le Mitarbeiter ne répond pas : brancher un cron de rappel (unbeantwortetVon, src/modules/notation/logic.js:310). |
| D2.notation.vorschlagEntscheiden | 1 | E2 Server-Takt | Aucune échéance pour trancher une proposition : elle peut dormir sans fin ; brancher une Frist (3 jours) et la règle automatique de ereignisEntscheiden. |
| D2.notation.vorschlagEntscheiden | 2 | E2 Server-Takt | Les faits mûrs (Tankbeleg, Nachweis) ne sont calculés qu'à l'ouverture de l'écran et faktVorschlagen ne pose aucune cloche : brancher un cron et la cloche notenvorschlag_offen. |
| D2.notation.vorschlagEntscheiden | 3 | E1 Endsignal als Ereignis | Fin de chaîne sans suite : la note n'est lue par aucun Ablauf (sauf rang du Planungsassistent sous clé éteinte) — brancher le rang (notationImRang) si la Chefin le veut. |
| D5.notation.faktVorschlag | 1 | E2 Server-Takt | Notation: Entscheidung mit Begruendung — Vorschlag soll als Kettenschritt mit Frist (MESSUNG_SCHWELLEN notenpunkte 2 Werktage) laufen. |
| D5.qualitaet.stellungnahmeBewertung | 1 | E1 Endsignal als Ereignis | Regler — Stufe 2 (Vorschlag an Einsatzleiter) als Standard anbieten, da automatische Bewertung |

### V8.plan.1 (6)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D1.app.antragEntscheidung | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.verwaltung.einsatzFreigabe ; D1.ma.antragStatusLesen |
| D1.app.maFahrgemeinschaft | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.fahrgemeinschaft.problem |
| D1.app.maFahrzeug | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.fuhrpark.panne ; D1.fuhrpark.anfrage |
| D1.app.maMaterialNichtErhalten | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.material.nichtErhalten |
| D1.app.maProfilPflegen | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.kraftstoff.startpunkt |
| D1.app.maUnterkunftProblem | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.unterkunft.problem |

### V8.plan.2 (20)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D1.app.unterkunftBedarf | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.unterkunft.bedarfBearbeiten |
| D4.anforderungen.anforderungStellen | 1 | E3 Glocke/Signal fehlt | Aucun événement ne pose une Anforderung tout seul : la détection checklisteVorSchicht (rouge) n'émet rien — brancher une relance ou une cloche au bureau |
| D4.anforderungen.anforderungStellen | 2 | E3 Glocke/Signal fehlt | Une réponse « Ablehnen » à schicht_bestaetigen ne prévient pas l'Absender (status erledigt) — émettre une cloche team_anforderung_antwort vers a.von |
| D4.anforderungen.fuerDichBeantworten | 1 | E1 Endsignal als Ereignis | Le Tap mène au flux existant (Plan, Tank, Profil) mais ce flux ne ferme pas l'Anforderung (ln_anfordern, tankbeleg_anfordern) : brancher la fermeture sur l'écriture du flux |
| D4.antraege.checkin | 1 | E1 Endsignal als Ereignis | Deux magasins pour le même fait : le check-in KV (state:sonstige_antraege) et ma_checkin_status ; le rappel serveur lit seulement ma_checkin_status — brancher l'un sur l'autre |
| D4.antraege.checkinKorrigieren | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : notation : point de ponctualité retiré et reposé |
| D4.antraege.entfallenKaskade | 1 | E2 Server-Takt | Le rapprochement schichtenAbgleichen ne tourne qu'à l'ouverture d'un écran Anträge : sans lecteur, une demande survit à sa Schicht — le brancher sur un cron serveur |
| D4.antraege.tauschEntscheiden | 1 | E1 Endsignal als Ereignis | Regler ohne Wirkung : le niveau plan ≥ 4 est lu (tauschAuto.js:57) mais la constante false l'annule — décision de la propriétaire attendue |
| D4.antraege.tauschEntscheiden | 2 | E3 Glocke/Signal fehlt | Le collègue repreneur n'est prévenu qu'à l'inscription : aucune cloche à l'accord |
| D4.antraege.tauschEntscheiden | 3 | E3 Glocke/Signal fehlt | Un Tausch genehmigt qui dort n'est signalé que par la puce liegengebliebene (timeline.js:449), sans relance |
| D4.antraege.tauschKollegeZusage | 1 | E1 Endsignal als Ereignis | Aucune relance du collègue qui ne répond pas : le Tausch reste « kollege » et bloque la case — brancher une relance (comme team_anforderung_auto_erinnern) puis un retrait à la date de la Schicht |
| D5.autopilotPlanung.tauschImPlanEintragen | 1 | E3 Glocke/Signal fehlt | D5.<fuhrpark/unterkunft/ln> Folgeschritte des Modells schicht_tausch — Nach dem Eintrag Signal 'tausch_umgesetzt' setzen, das Fuhrpark-Uebergabe, Unterkunft und LN-Ausgang (Schritte 2-4 des Altmodells) anstoesst |
| D5.bestaetigung.erinnerungUndRisiko | 1 | E1 Endsignal als Ereignis | WhatsApp-Erinnerung — Zum berechneten Zeitpunkt Erinnerung vorschlagen (Stufe 2) bzw. senden (Stufe 4); Unbestätigte erinnern ist laut bandHandeln.js:74 nicht umkehrbar |
| D5.bestaetigung.wochenplanBestaetigungErinnern | 1 | E2 Server-Takt | D5.plan.abgelehntOhneErsatz — eine Ablehnung (conf2 abgelehnt) sollte direkt den Ersatz-Ablauf starten statt erst über den stündlichen Abgleich |
| D5.bestaetigung.wochenplanBestaetigungErinnern | 2 | E2 Server-Takt | D5.plan.abgelehntOhneErsatz — Ablehnung (state:conf2 abgelehnt) direkt als Ereignis an den Ersatz-Ablauf geben statt erst über den stündlichen Abgleich. |
| D5.plan.abgelehntOhneErsatz | 1 | E1 Endsignal als Ereignis | Ersatz-Vorschlag (Planung) — Stufe 2–4 fehlen: Ersatzkandidaten vorschlagen bzw. nach Ja einplanen |
| D5.plan.planungsfallErinnerung | 1 | E1 Endsignal als Ereignis | abwesenheit_ersatz — Bei Stufe >= 3 Besetzungsvorschlag vorbereiten (ohne Lohnbezug) |
| D5.plan.zuweisungBestaetigung | 1 | E1 Endsignal als Ereignis | Ersatzsuche (abwesenheit_ersatz) — Bei abgelehnt oder Eskalation Stufe 3 einen Ersatzvorschlag starten (Stufe aus Regler) |
| D5.q1.kontoFehlt | 1 | E1 Endsignal als Ereignis | Ablauf neueinstellung (Konto) — Fall konto_fehlt soll den Schritt 'Konto anlegen' des Einstellungs-Ablaufs starten. |
| D5.q2.abwesenheitErsatz | 1 | E1 Endsignal als Ereignis | Wochenplan: Ersetzen — Auf Stufe 3 einen Knopf 'Einplanen' (gleiche Planungsregel wie WirkungPremium onEinplanen), auf Stufe 4 Platz 1 selbst einplanen. |

### V8.plan.3 (2)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D5.q2.aushangRisiko | 1 | E1 Endsignal als Ereignis | Erinnerung an Mitarbeiter / Bedingung Einweisung — Auf Stufe 4 automatische Erinnerung vor der Schicht, sonst Fall in der Liste der Einsatzleitung. |
| D5.vorausblick.nachweisVorEinsatz | 1 | E2 Server-Takt | Ablauf nachweis_ablauf — Treffer soll den Nachweis-Ablauf (Verwaltung Schritt 1) mit Frist starten; Anforderungs-Glocke, die D5.verwaltung.anforderungErfuellt wieder schliesst. |

### V8.projekte.1 (73)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D2.anschlaege.aushangVeroeffentlichen | 1 | E1 Endsignal als Ereignis | Aucune lecture de niveau : les lignes 27c2639ae9/2a82b7b142 ne changent rien — brancher un exécuteur Netz qui publie le brouillon proposé à niveau ≥ 4 |
| D2.anschlaege.aushangVeroeffentlichen | 2 | E2 Server-Takt | Un Aushang expiré n'est jamais archivé ni retiré : brancher un cron qui clôt les Aushänge dont bis est passé |
| D2.anschlaege.erinnern | 1 | E2 Server-Takt | Rappel seulement au clic : aucun cron ne relance (le cron team-anforderung-auto-erinnern de 20261108203050 ne vise pas les Aushänge) |
| D2.anschlaege.lesebestaetigung | 1 | E3 Glocke/Signal fehlt | Fin muette pour l'auteur : brancher une cloche « alle haben gelesen » vers le Projektmanager quand la liste offen est vide |
| D2.bautagebuch.eintrag | 1 | E1 Endsignal als Ereignis | Aucun rappel si le Sakra n'écrit pas |
| D2.bautagebuch.eintrag | 2 | E3 Glocke/Signal fehlt | Les Mängel ne sonnent personne : brancher une cloche vers l'Einsatzleiter |
| D2.bautagebuch.eintrag | 3 | E1 Endsignal als Ereignis | Behinderung sans suite Nachtrag/Projekte : brancher une proposition de Nachtrag au Projektmanager |
| D2.bautagebuch.freigabe | 1 | E3 Glocke/Signal fehlt | L'envoi au client n'est relancé par rien : brancher la cloche Verwaltung proposée |
| D2.dokumentation.erstellenSenden | 1 | E3 Glocke/Signal fehlt | Le destinataire reçoit une cloche info sans suite : brancher les Auffälligkeiten du livre (regeln.js) comme signaux vers l'Abteilung concernée |
| D2.dokumentation.schwellen | 1 | E3 Glocke/Signal fehlt | Les seuils ne règlent que la pièce : aucun signal ne part quand un seuil est franchi |
| D2.projektierung.besetzung | 1 | E1 Endsignal als Ereignis | Les noms ne sont pas posés : l'affectation des personnes (Wochenplan) n'est pas lancée par ce geste |
| D2.projektierung.besetzung | 2 | E2 Server-Takt | Les cloches besetzungMeldungen partent seulement d'une session ouverte (ProjektierungAnschluss, hors lot) : brancher un envoi serveur |
| D2.projektierung.dossierAblegen | 1 | E3 Glocke/Signal fehlt | Aucune cloche ni Verlauf au dépôt (ablage.js:264) : le chantier ne sait pas que le dossier signé est au registre |
| D2.projektierung.dossierAblegen | 2 | E1 Endsignal als Ereignis | pdfAblegen sans ligne d'extracteur (portes injectées) : geste décrit dans gestes_sans_ligne_extracteur |
| D2.projektierung.erinnerungen | 1 | E2 Server-Takt | Le gardien ne tourne que dans un navigateur ouvert par un profil plan : sans session, aucune Erinnerung (brancher un cron serveur) |
| D2.projektierung.pflege | 1 | E2 Server-Takt | Une règle changée ne relance pas le contrôle des dossiers ouverts : brancher un recalcul + Erinnerung |
| D2.projektierung.planErneuern | 1 | E1 Endsignal als Ereignis | Keine Anfrage der neuen Fassung an die ausstellende Stelle : der Plan wird nur angemahnt. |
| D2.projektierung.planErneuern | 2 | E3 Glocke/Signal fehlt | rechenweg_weicht_ab (rechenweg.js:309, :346) und eine neue Fassung (neueFassung.js) melden niemandem außer am Schirm. |
| D2.projektierung.pruefung | 1 | E1 Endsignal als Ereignis | Rien ne lance l'inscription au Wochenplan après la Prüfung : branchement proposé sur le passage à geprueft (repository.speichern) |
| D2.projektierung.schichtAusPlan | 1 | E3 Glocke/Signal fehlt | Personne n'est averti qu'une Schicht sans personnel est née : brancher une cloche dispo:* à PlanungAusSipla.jsx:67 |
| D2.projektierung.tafelAufgaben | 1 | E3 Glocke/Signal fehlt | Die aufgaben und die dringlichkeit der Tafel (wochenplanBindung.js:481-489) werden niemandem zugeteilt oder gemeldet : nur Schirm. |
| D2.projektierung.tafelAufgaben | 2 | E1 Endsignal als Ereignis | Schichten ohne Nummer trotz Sicherungspersonal (ohneSipla, wochenplanBindung.js:449) erzeugen keine Erinnerung. |
| D2.projektierung.wochenplan | 1 | E3 Glocke/Signal fehlt | Le Lager (profil material) n'est pas averti par « Lager melden » : brancher une cloche material à PB:519 |
| D2.projektierung.wochenplan | 2 | E1 Endsignal als Ereignis | Les Schichten créées ne lancent pas la disposition du personnel : brancher l'Abgleich Besetzung (BesetzungAbgleich) en Erinnerung au Teamleiter |
| projekte.ablauf.akteAnlegen | 1 | E1 Endsignal als Ereignis | Ambiguïté (plusieurs Akten) laissée à l'écran de celui qui a cliqué |
| projekte.ablauf.akteAnlegen | 2 | E1 Endsignal als Ereignis | Les écritures dokumentAblage de LnwTab ne sont pas vues par l'extracteur. |
| projekte.ablauf.checkliste | 1 | E3 Glocke/Signal fehlt | Aucun endSignal de Checkliste complète (volontairement sans cloche par point, mais rien au total) |
| projekte.ablauf.kontrolleErfassen | 1 | E2 Server-Takt | NK avec Frist : pas de cloche au Verantwortlich vue d'ici (lot qm) |
| projekte.ablauf.kontrolleErfassen | 2 | E1 Endsignal als Ereignis | Audit-Probe seulement au clic |
| projekte.ablauf.kontrolleVorbereiten | 1 | E2 Server-Takt | Nachführen seulement écran ouvert ; coupé par dokument:nachfuehren_auf_kommando |
| projekte.ablauf.lnVersand | 1 | E3 Glocke/Signal fehlt | Termin verpasst : liste sans cloche, « Nichts geht ohne Entscheidung raus » |
| projekte.ablauf.lnVersand | 2 | E3 Glocke/Signal fehlt | Retour signé : aucune cloche |
| projekte.ablauf.lnVersand | 3 | E1 Endsignal als Ereignis | Pas de relance du client après erinnerung_tage vue d'ici (plan.erinnerung_tage lu par l'edge seulement) |
| projekte.ablauf.lnVersandEinrichten | 1 | E1 Endsignal als Ereignis | Absence de l'adresse cochée à la main (Abwesenheiten = paie, non lu) |
| projekte.ablauf.lvLoseFuehren | 1 | E1 Endsignal als Ereignis | Double saisie du LN (déjà dans state:dokumente) : l'Abruf n'est posé qu'à la main |
| projekte.ablauf.lvLoseFuehren | 2 | E1 Endsignal als Ereignis | « Bezahlt am » saisi alors que rechnreg le connaît |
| projekte.ablauf.lvVerbrauchAlarm | 1 | E2 Server-Takt | Navigateur seul si business:lv_alarm_server_1213 AUS : sans session ouverte d'un profil projekte, aucune cloche — brancher la clé serveur par défaut (job n3_lv_verbrauch_ticken) |
| projekte.ablauf.lvVerbrauchAlarm | 2 | E3 Glocke/Signal fehlt | La cloche ne pose aucun brouillon de Nachtrag : la proposition chiffrée existe (lvLose.js:220) mais n'est jamais écrite |
| projekte.ablauf.lvVerbrauchAlarm | 3 | E1 Endsignal als Ereignis | nachtrag — Bei kritisch Ablauf nachtrag starten, Stufe >= 3 Nachtragsentwurf vorbereiten |
| projekte.ablauf.lvVerbrauchAlarm | 4 | E2 Server-Takt | nachtrag (Draht S42 regel:lv_alarm, D2 projekte) — Glocke lv_alarm hat keinen Draht; regel lv_alarm in T2_REGELN (src/lib/zwilling/drahtVorschlaege.js) mit der Regel von n3_lv_verbrauch_ticken aufnehmen. |
| projekte.ablauf.machbarkeitAnnehmen | 1 | E3 Glocke/Signal fehlt | La suite (planifier selon la variante) appartient au lot dispo/teamleiter : la cloche mb-ann est le seul pont |
| projekte.ablauf.machbarkeitAnnehmen | 2 | E1 Endsignal als Ereignis | La suite (le teamleiter planifie la variante) n'a pas d'Ablauf relié dans le code : le plan change par un geste séparé de projektierung — brancher un Ablauf projektierung déclenché par machbarkeit_angenommen |
| projekte.ablauf.mehrleistungMelden | 1 | E1 Endsignal als Ereignis | Clé projekte:nachtrag_terrain_1208 AUS : la porte refuse, le terrain n'a aucun chemin |
| projekte.ablauf.mehrleistungTerrain | 1 | E3 Glocke/Signal fehlt | Mehrleistung gemeldet/bestätigt : le projektmanager n'est pas prévenu |
| projekte.ablauf.nachtragAbrechnen | 1 | E1 Endsignal als Ereignis | La facture du Nachtrag (statut abgerechnet) se fait dans le lot ln/rechnungen : aucun pont écrit d'ici |
| projekte.ablauf.nachtragAbrechnen | 2 | E1 Endsignal als Ereignis | Paiement recopié à la main |
| projekte.ablauf.nachtragAbrechnen | 3 | E3 Glocke/Signal fehlt | Aucun signal entre abgerechnet et le paiement ; aucun état final « bezahlt » |
| projekte.ablauf.nachtragBeantragen | 1 | E3 Glocke/Signal fehlt | nachtrag_erfasst sans cloche (repository.js:673) : un Nachtrag créé attend qu'on le trouve |
| projekte.ablauf.nachtragBeantragen | 2 | E1 Endsignal als Ereignis | Envoi au client hors app : aucun envoi ni suivi d'échéance (« nachfassen » = badge seulement) |
| projekte.ablauf.nachtragBeantragen | 3 | E1 Endsignal als Ereignis | Entwürfe ln_stand_1211 calculés jamais écrits |
| projekte.ablauf.nachtragBeantragen | 4 | E3 Glocke/Signal fehlt | EP hors LV « zur Freigabe » sans cloche |
| projekte.ablauf.nachtragEntscheiden | 1 | E1 Endsignal als Ereignis | La décision du client n'est lue nulle part : la chefin recopie une réponse reçue hors app |
| projekte.ablauf.nachtragEntscheidungGF | 1 | E1 Endsignal als Ereignis | La réponse du client n'est lue nulle part : la GF reporte la décision à la main |
| projekte.ablauf.nachtragEntscheidungGF | 2 | E1 Endsignal als Ereignis | genehmigt non facturé depuis ≥ 7 j (nachtrag.js:303) : aucune relance au lnb |
| projekte.ablauf.nachtragKreislauf | 1 | E3 Glocke/Signal fehlt | Nachtrag erfasst/pruefung qui dort ≥ 14 j : calculé (nachtrag.js:296) mais jamais sonné — brancher une cloche liegenGeblieben au projektmanager |
| projekte.ablauf.nachtragKreislauf | 2 | E1 Endsignal als Ereignis | Aucun envoi au client dans le code : « eingereicht » est un statut, pas une transmission (brancher le canal mail comme ln_mail) |
| projekte.ablauf.nachtragNachweisTerrain | 1 | E3 Glocke/Signal fehlt | Aucun signal « Nachweis fehlt » avant l'envoi au client |
| projekte.ablauf.nachtragNachweisTerrain | 2 | E3 Glocke/Signal fehlt | Personne n'est prévenu qu'un Nachtrag attend un Nachweis (aucun déclencheur vers le lnb) |
| projekte.ablauf.nachtragNachweisTerrain | 3 | E1 Endsignal als Ereignis | Nachweis ergänzt → la confirmation n'est pas demandée (suite non déclenchée) |
| projekte.ablauf.projektAnlegenMachbarkeit | 1 | E3 Glocke/Signal fehlt | Variante gespeichert : aucune cloche à la GF qui doit accepter |
| projekte.ablauf.projektAufsetzen | 1 | E3 Glocke/Signal fehlt | Aucun signal pour un numéro du plan sans projet (unbekannteNummern n'est lu qu'à l'écran) |
| projekte.ablauf.projektAufsetzen | 2 | E3 Glocke/Signal fehlt | Variante gespeichert : pas de cloche à la chefin (devrait:true) |
| projekte.ablauf.projektDoku | 1 | E3 Glocke/Signal fehlt | Demande de signature sans cloche |
| D2.anschlaege.erinnern | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.bautagebuch.eintrag | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.projektierung.dossierAblegen | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| D2.projektierung.wochenplan | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| projekte.ablauf.kontrolleErfassen | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| projekte.ablauf.kontrolleVorbereiten | 0 | E2 Server-Takt | reconnu seulement à la lecture d'un écran, sans ligne qui le détecte (planStaendeDesKastens (KontrolleVorbereiten, écran ouvert)) — trou de détection |
| projekte.ablauf.mehrleistungBestaetigen | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| projekte.ablauf.projektAbschluss | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| projekte.ablauf.projektDoku | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |
| projekte.ablauf.projektDokuUnterschrift | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |

### V8.projekte.2 (3)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| projekte.ablauf.projektModusSetzen | 1 | E1 Endsignal als Ereignis | Aucun avis au projektmanager quand la Leitung allume le modèle |
| projekte.ablauf.qmFreigabe | 1 | E1 Endsignal als Ereignis | Libération sans suite : les bögen préparés gardent leur manque jusqu'à un nouveau « vorbereiten » manuel |
| projekte.ablauf.qmFreigabe | 0 | E2 Server-Takt | aucun code ne détecte l'événement (D2 : erkannt null) — trou de détection |

### V8.res (15)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D5.fuhrpark.adacFrist | 1 | E1 Endsignal als Ereignis | fahrzeug — Fakt fuhrpark:adac_faellig an Ablauf fahrzeug (Netz) mit Stufenregler; heute nur Kommentar-Behauptung (Schutz geld <= 1) ohne Code in diesem Los |
| D5.fuhrpark.fahrzeugVorschlagUebernehmen | 1 | E1 Endsignal als Ereignis | Fahrgemeinschaft neu — Nach Zuordnung Fahrgemeinschaften des Tages neu rechnen |
| D5.fuhrpark.fuehrerscheinFrist | 1 | E1 Endsignal als Ereignis | fuehrerschein_kontrolle — Bei abgelaufen: Ablauf fuehrerschein_kontrolle starten und bei Stufe >= 3 Fahrzeugsperre vorschlagen |
| D5.fuhrpark.fuehrerscheinFrist | 2 | E2 Server-Takt | D5.ketten.erneuerungFuehrerschein — Führerschein-Frist mit betroffenen Fahrten als Kette erneuerung_fuehrerschein vorschlagen. |
| D5.fuhrpark.tuevFrist | 1 | E1 Endsignal als Ereignis | fahrzeug (Netz-Fakt fuhrpark:tuev_faellig) — Fakt ist im Netz vorhanden (ADAC-Datei Zeile 294); Ablauf-Start mit Stufe verdrahten |
| D5.fuhrpark.tuevFrist | 2 | E2 Server-Takt | D5.ketten.erneuerungTuev — TÜV-Frist mit betroffenen Fahrten als Kette erneuerung_tuev vorschlagen (heute nur Rendern der Vorschau). |
| D5.kraftstoff.schaetzWaechter | 1 | E3 Glocke/Signal fehlt | kraftstoffZwilling.kraftstoffBefund — Glocke mit Anfrage/Tankbeleg-Abgleich verketten. |
| D5.kraftstoff.tankbelegLexoffice | 2 | E3 Glocke/Signal fehlt | Buchhaltung/Bilanz-Eingang (Katalogmodell tankbeleg Schritt 3–4) — Ergebnis gesendet als Endsignal des Tankbeleg-Ablaufs an die Zwilling-Kette melden |
| D5.leitstand.ausnahmeOption | 1 | E1 Endsignal als Ereignis | Zielmodul der Option — Ab Stufe 3 die Option nach Ja ausführen (Geste des Zielmoduls), ab Stufe 4 selbst innerhalb der Grenze; Stufe aus zwilling_autonomie_lesen je Katalogzeile lesen |
| D5.leitstand.engpassRegelschleife | 1 | E1 Endsignal als Ereignis | Ablauf des gewaehlten Hebels (Katalog-ID hebel.katalog) — Hebel starten soll den Katalog-Ablauf des Hebels mit der Stufe aus autopilot_stufen_lesen starten statt nur zu navigieren; Zustand serverseitig statt localStorage |
| D5.leitstand.vorwarnungMelden | 1 | E2 Server-Takt | Relance-Fristen F2B (netz:erinnerung …) — Vorwarnung zeitgesteuert und mit den Relance-Fristen verketten |
| D5.leitstand.wocheSichernUndLernen | 1 | E2 Server-Takt | Cron system — vorwocheSichern und prognoseSichern montags serverseitig als Cron ausführen, unabhängig vom Öffnen |
| D5.material.bestandNiedrig | 1 | E2 Server-Takt | materialbestellung — Bei Stufe >= 3 Bestellvorschlag vorbereiten, >= 4 mit Einspruchsfrist bestellen |
| D5.material.mieteEnde | 1 | E1 Endsignal als Ereignis | mietmaterial — Netz-Fakt material:miete_ende (laut Kommentar in 20261204200150, nicht in diesem Los) mit Stufenregler verdrahten |
| D5.unterkunft.fristenGlocken | 1 | E2 Server-Takt | Unterkunft Zahlung/Kündigung — Überfällige Miete ab Stufe 2 Mahnvorschlag, Kündigungsfrist ab Stufe 3 Kündigungsentwurf |

### V8.terrain.1 (28)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D1.maB3.materialUebergabe | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.material.ausgabePruefen |
| D1.maB3.tankAnfrage | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.kraftstoff.anfragePruefen |
| D1.maB3.tankBeleg | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.kraftstoff.belegPruefen |
| D1.maB3.tankNotfall | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.kraftstoff.anfragePruefen |
| D1.maHeute.fahrgemeinschaft | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.fahrgemeinschaft.problemKlaeren |
| D1.maTeamB1.fuerDich | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.anforderungen.anforderungPruefen ; D1.antraege.tauschEntscheiden |
| D1.maTeamB2.sakraKanal | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : D1.ln.sakraKanalAntworten |
| D4.phasec.akteUndCheckliste | 1 | E3 Glocke/Signal fehlt | Aucune cloche vers le QM quand une Checkliste naît : brancher un signal vers D4.phasec.checklistePruefen. |
| D4.phasec.akteUndCheckliste | 2 | E2 Server-Takt | Le suivi du plan n'existe que si l'écran est ouvert (src/modules/phasec/PhaseCSchirme.jsx:437). |
| D4.phasec.akteWaehlen | 1 | E3 Glocke/Signal fehlt | L'ambiguïté n'atteint pas le projektmanager : brancher une cloche. |
| D4.phasec.checklistePruefen | 1 | E3 Glocke/Signal fehlt | Aucun endSignal : une Checkliste entièrement cochée ne déclenche rien ; brancher la Kontrolle ou un avis. |
| D4.phasec.dokumentArchiv | 1 | E1 Endsignal als Ereignis | Terminal ; aucun niveau lu. |
| D4.phasec.dokumentVersand | 1 | E1 Endsignal als Ereignis | Aucun niveau lu. |
| D4.phasec.kontrolle | 1 | E1 Endsignal als Ereignis | Aucune détection de chantier sans Kontrolle. |
| D4.phasec.lnBuero | 1 | E3 Glocke/Signal fehlt | Correction demandée sans cloche visible vers le lnb. |
| D4.zeitbefund.abwesenheitZeitraum | 1 | E1 Endsignal als Ereignis | La suite (abwesenheitWirkung) est appelée par l'écran, pas par la porte : un autre appelant n'a ni compte ni avis |
| D4.zeitbefund.blick | 1 | E1 Endsignal als Ereignis | Les corrections ordinaires (korrigieren) n'ont pas de « gesehen » à l'écran |
| D4.zeitbefund.durchfuehrungBefund | 1 | E1 Endsignal als Ereignis | Pas de chemin de retour pour un constat posé par erreur depuis la Zeiterfassung |
| D4.zeitbefund.istErfassung | 1 | E3 Glocke/Signal fehlt | La cloche ist_abweichung va à dispo:einsatzleiter (repository.js:536) qui n'a pas sonder.ist_freigabe (abrechnung.js:255) : la suite (Freigeben, lohn/lnb) n'est prévenue par rien ; brancher une cloche dispo:lohn ou donne |
| D4.zeitbefund.istErfassung | 2 | E1 Endsignal als Ereignis | Les heures reprises nach Plan partent sans marque ok : rien ne déclenche leur libération |
| D4.zeitbefund.korrektur | 1 | E3 Glocke/Signal fehlt | Suite déclenchée par rien : korrigieren n'émet aucune cloche et l'écran n'a pas de bouton « gesehen » pour une correction ordinaire (Zeiterfassung.jsx:497) ; brancher une cloche aux trois regards et le bouton |
| D4.zeitbefund.namenUmhaengen | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : en équipe : mitarbeiter_umbenennen côté serveur (src/lib/bugs947/umbenennenServer.js) |
| D4.zeitbefund.praesenzQualifizieren | 1 | E3 Glocke/Signal fehlt | Le MA qualifié absent n'est pas prévenu (aucune cloche ma:<id> dans qualifizieren) |
| D4.zeitbefund.praesenzQualifizieren | 2 | E3 Glocke/Signal fehlt | Les cases jamais signalées restent « offen » sans détection jusqu'à la clôture |
| D4.zeitMeldung.folge | 1 | E2 Server-Takt | Sans écran Dispo ouvert chez un profil porteur, rien ne clôt la suite |
| D4.zeitMeldung.folge | 2 | E1 Endsignal als Ereignis | Reklamation : la correction est paie (Lohn — à disséquer après décision de la Chefin) |
| D4.zeitMeldung.nachmelden | 1 | E1 Endsignal als Ereignis | Aucune détection d'un jour travaillé hors plan (check-in sans Schicht) |
| D4.zeitMeldung.reklamieren | 1 | E1 Endsignal als Ereignis | Suite Lohn (correction) à disséquer après décision de la Chefin |

### V8.terrain.2 (3)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D4.zeitbefund.sakraMeldung | 1 | E3 Glocke/Signal fehlt | Une Ist « offen » saisie par le Sakra ne sonne pas : repository.js:533 exclut ma ; brancher la cloche ist_abweichung pour la vue sakra |
| D4.zeitbefund.sakraMeldung | 2 | E1 Endsignal als Ereignis | Une Meldung « anwesend » ne déclenche rien ; seule abwesend sonne (repository.js:403) |
| D4.zeitbefund.sakraMeldung | 3 | E1 Endsignal als Ereignis | Rien ne rappelle au Sakra de pointer : brancher un rappel fin de Schicht |

### V8.verw.1 (54)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D4.arbeitsunfall.melden | 1 | E3 Glocke/Signal fehlt | La cloche à l'Einsatzleitung (« bitte Einsatz prüfen », logic.js:68) ne mène à aucun geste de remplacement : brancher le Planungsassistent sur la Schicht suivante du MA quand arbeitsunfaehig = ja |
| D4.arbeitsunfall.verbandbuch | 1 | E1 Endsignal als Ereignis | Aucun profil ne voit l'Ausfallzeit pour la paie : la suite Lohn n'est déclenchée par rien (Lohn — à disséquer après décision de la Chefin) |
| D4.audit.auditMappeVorbereiten | 1 | E1 Endsignal als Ereignis | Aucun déclencheur d'audit (erkennung null). |
| D4.audit.auditMappeVorbereiten | 2 | E1 Endsignal als Ereignis | Le parcours dit que Umfang et Lücken ne partent pas au Datencenter (AuditParcours.jsx:702) alors que l'écran classique le fait : brancher mappePaketHerunterladen au pas 6. |
| D4.audit.nkAbschlussTl | 1 | E1 Endsignal als Ereignis | Rien ne déclenche la clôture (erkennung null). |
| D4.audit.nkAbschlussTl | 2 | E3 Glocke/Signal fehlt | wiedereroeffnen n'avertit personne — brancher une cloche au QM (nk-wiedereroeffnet). |
| D4.audit.nkBewertungQm | 1 | E3 Glocke/Signal fehlt | bewerten n'émet aucune cloche : l'Einsatzleitung n'apprend pas qu'un écart « wesentlich » attend sa Sofortmaßnahme — brancher une cloche nk-bewertet à NK_MELDEN_AN. |
| D4.audit.nkErklaerungMa | 1 | E1 Endsignal als Ereignis | Aucun rappel si la question reste sans réponse. |
| D4.audit.nkMassnahmeEinsatz | 1 | E2 Server-Takt | Le retard d'une mesure (nk_frist_ueberschritten) s'affiche au QM, pas au responsable de la mesure — brancher une cloche au verantwortlichId à l'échéance. |
| D4.audit.nkMeldungMitarbeiter | 1 | E1 Endsignal als Ereignis | Pas de retrait d'une Meldung par le Mitarbeiter (zurück fehlt) — brancher un retrait motivé tant que le dossier est « erfasst ». |
| D4.audit.nkWirksamkeitQm | 1 | E3 Glocke/Signal fehlt | Après « wirksam », aucune règle ni cloche ne demande la clôture au Teamleiter — brancher une règle « wirksam — schließen » (besitzer teamleiter). |
| D4.audit.qmNachfassen | 1 | E2 Server-Takt | Sans ouverture de l'écran, aucune relance : brancher le cron proposé. |
| D4.audit.qmNachfassen | 2 | E1 Endsignal als Ereignis | Pas de retrait d'une relance (zurück fehlt). |
| D4.dateien.auFreigeben | 1 | E1 Endsignal als Ereignis | Aucune règle de conservation : brancher une échéance |
| D4.dateien.baustelleArchiv | 1 | E3 Glocke/Signal fehlt | Personne n'est prévenu que des pièces sont archivées |
| D4.dateien.datencenterStatus | 1 | E1 Endsignal als Ereignis | Le statut ne suit pas le geste métier : brancher un abonnement aux écritures state:ln/fuelreq |
| D4.dateien.dokumentArchiv | 1 | E1 Endsignal als Ereignis | Archivage sans suite déclenchée |
| D4.dateien.dokumentAusgeben | 1 | E1 Endsignal als Ereignis | naechsteAktion calcule l'étape suivante mais personne ne la déclenche |
| D4.dateien.dokumentKorrektur | 1 | E1 Endsignal als Ereignis | Un refus ne crée rien de lui-même |
| D4.dateien.fotoDossier | 1 | E3 Glocke/Signal fehlt | La cloche d'arrivée ne déclenche aucune suite (Checkliste, Akte) : brancher la Checkliste Phase C sur postfach_eingang |
| D4.dateien.lnPostfachAblage | 1 | E3 Glocke/Signal fehlt | Aucune cloche au LN-Prüfer après un dépôt (l.401) : brancher notificationsRepository.sende au domaine ln |
| D4.dateien.lnPostfachAblage | 2 | E1 Endsignal als Ereignis | Rechnung zuordnen n'est pas proposée quand le LN est complet : brancher sur postfachLn.komplett |
| D4.dateien.lnRueckbau | 1 | E1 Endsignal als Ereignis | Le retrait de Rechnung n'a pas de corbeille : brancher une sauvegarde de la Zuordnung avant aufheben |
| D4.dateien.speicherFreigeben | 1 | E1 Endsignal als Ereignis | Aucune trace Verlauf d'un effacement définitif |
| D4.dateien.speicherFreigeben | 2 | E1 Endsignal als Ereignis | Rien ne déclenche la libération |
| D4.dateien.tankbelegPostfach | 1 | E1 Endsignal als Ereignis | Le domaine geld a un lecteur (geldAutopilot1214) mais le Postfach ne le consulte pas |
| D4.datencenter.auffaelligkeitBehandeln | 1 | E3 Glocke/Signal fehlt | Le retour d'un report à sa date ne sonne pas (zurueckstellung.js:84 ne fait que réafficher) — brancher une cloche au retour. |
| D4.datencenter.auffaelligkeitBehandeln | 2 | E1 Endsignal als Ereignis | planErledigt (repère local, interrupteur AUS) n'est pas partagé : un collègue rejoue l'étape. |
| D4.datencenter.dokumentBearbeitung | 1 | E1 Endsignal als Ereignis | Le Stand ne déclenche rien (bearbeitet ne ferme aucune tâche, archiviert ne range rien) — brancher la fermeture de la tâche/décision liée. |
| D4.datencenter.dokumentBearbeitung | 2 | E3 Glocke/Signal fehlt | Aucun signal à l'arrivée d'une pièce (seul un badge) — brancher une cloche au service de la catégorie. |
| D4.datencenter.dokumentSchicht | 1 | E1 Endsignal als Ereignis | Le Papierkorb du centre ne se vide jamais et ne prévient personne — rien à brancher sans décision (la pièce d'origine reste). |
| D4.datencenter.nachweisPaket | 1 | E1 Endsignal als Ereignis | Le paquet n'est ni rangé ni tracé (aucun Verlauf de l'export) — brancher un dépôt dans l'Audit-Mappe et une trace. |
| D4.datencenter.nachweisPaket | 2 | E1 Endsignal als Ereignis | Aucun déclencheur : pas d'échéance d'audit qui lance la préparation. |
| D4.datencenter.pflichtDeckung | 1 | E3 Glocke/Signal fehlt | Deux portes pour la même demande (Datencenter unterlage-angefordert:<dokId>, Verwaltung dokument-angefordert:<ma>:<type>) : le Mitarbeiter peut recevoir deux cloches — unifier sur une porte. |
| D4.datencenter.pflichtDeckung | 2 | E2 Server-Takt | Aucune relance si le Mitarbeiter ne dépose rien avant la vacation — brancher une échéance = première vacation (pflichtVorEinsatzAusLage frist, deckungLage.js:284). |
| D4.datencenter.registerNachfuehrung | 1 | E1 Endsignal als Ereignis | Seul le domaine tankbelege est allumé (domaenen.js:40-41) : Personalakte, Fuhrpark, Anträge, Aushang, Berichte n'entrent au registre que par le semis manuel — brancher un domaine à la fois après décision ② de la propriét |
| D4.datencenter.registerNachfuehrung | 2 | E1 Endsignal als Ereignis | weeksLesen: () => [] et von: null (src/main.jsx:190) : propositions sans plan et Verlauf sans acteur — passer le plan courant et l'acteur de session. |
| D4.datencenter.registerNachfuehrung | 3 | E2 Server-Takt | Écritures d'un autre navigateur non suivies (registerNachfuehrung.js:18-21) — brancher un déclencheur serveur. |
| D4.datencenter.vorschlagKlaeren | 1 | E1 Endsignal als Ereignis | Aucun délai : une proposition peut attendre indéfiniment (pas de rappel ni d'escalade) — brancher une relance après N jours. |
| D4.datencenter.zielZuordnen | 1 | E2 Server-Takt | Pas de suite déclenchée (la couverture lit, personne n'est prévenu) — brancher une cloche au porteur ou au service si le Zeiger couvre une exigence ouverte. |
| D4.demo.globaleDemo | 1 | E1 Endsignal als Ereignis | Aucun niveau d'autonomie ne porte sur la démo : Regler ohne Wirkung pour les deux pas. |
| D4.demo.globaleDemo | 2 | E3 Glocke/Signal fehlt | Les autres profils ne reçoivent aucune cloche en basculant : brancher un avis dispo:* à l'allumage. |
| D4.demo.werksReset | 1 | E1 Endsignal als Ereignis | Ablauf terminal sans suite ; aucun niveau lu (Regler ohne Wirkung). |
| D4.papierkorb.endgueltig | 1 | E2 Server-Takt | aucune suite lancée par le code dans le catalogue ; la dissection nomme : purge quotidienne papierkorb-frist (supabase/migrations/20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql:160) |
| D4.papierkorb.zurueckholen | 1 | E3 Glocke/Signal fehlt | Aucun signal à l'entrée d'une ligne au Papierkorb |
| D4.pflichten.deckung | 1 | E2 Server-Takt | Le constat ne naît qu'à l'ouverture du dossier : un Nachweis expiré d'un MA dont personne n'ouvre le dossier reste muet |
| D4.rechte.jeKonto | 1 | E1 Endsignal als Ereignis | Aucun lien Vertretung → droit temporaire |
| D4.rechte.rollenRechte | 1 | E3 Glocke/Signal fehlt | Aucune cloche aux comptes touchés par un changement de rôle (contrairement à Einzelne Personen) |
| D4.rueckgaengig.archivRueckgaengig | 1 | E1 Endsignal als Ereignis | Offre éteinte par défaut (ui:toast_rueckgaengig AUS) : sans clé, aucune annulation |
| D4.rueckgaengig.schichtAvis | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : Mitarbeiter : confirme de nouveau la Schicht (bestaetigung) |
| D4.stammdaten.arbzgRegelung | 1 | E1 Endsignal als Ereignis | Réglage légal : ne doit jamais être basculé par le jumeau (plafond 1) — non codé. |
| D4.stammdaten.austritt | 1 | E3 Glocke/Signal fehlt | Les postes libérés ne sont signalés à l'Einsatzleitung que par un toast (l.478) — brancher une cloche dispo:einsatzleiter avec les Schichten. |
| D4.stammdaten.austritt | 2 | E1 Endsignal als Ereignis | Le départ n'est pas planifiable à une date : le geste vide le plan au jour du clic (heuteIso). |
| D4.stammdaten.austritt | 3 | E1 Endsignal als Ereignis | Rien ne relance les Schichten non confirmées (offeneZusagen) — brancher Bestätigung stellvertretend proposée. |

### V8.verw.2 (60)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D4.stammdaten.baustelleArchivieren | 1 | E1 Endsignal als Ereignis | Aucune ligne Verlauf pour l'archivage. |
| D4.stammdaten.baustelleArchivieren | 2 | E1 Endsignal als Ereignis | Aucun déclencheur par la fin des Einsätze. |
| D4.stammdaten.baustellenAdressen | 1 | E1 Endsignal als Ereignis | Aucune trace Verlauf d'une adresse changée. |
| D4.stammdaten.baustellenAdressen | 2 | E1 Endsignal als Ereignis | La vérification (géocodage) n'est jamais lancée seule après la saisie. |
| D4.stammdaten.funktionsKatalog | 1 | E1 Endsignal als Ereignis | Aucun lien entre l'import qui perd une Schicht au sigle inconnu et cet écran. |
| D4.stammdaten.kontenPflegen | 1 | E1 Endsignal als Ereignis | Gestes de pouvoir (reset, löschen) : la règle d'autonomie doit rester ≤ 2 (proposition) ; aucun plafond codé côté jumeau. |
| D4.stammdaten.kontenPflegen | 2 | E1 Endsignal als Ereignis | Aucune suite automatique après Umhängen (réactivation proposée à la main). |
| D4.stammdaten.kontenPruefen | 1 | E2 Server-Takt | Détection seulement à l'ouverture de l'écran — brancher un contrôle serveur périodique. |
| D4.stammdaten.kontenPruefen | 2 | E3 Glocke/Signal fehlt | Aucun signal au Mitarbeiter dont le compte est relié. |
| D4.stammdaten.neueinstellung | 1 | E3 Glocke/Signal fehlt | Aucune cloche quand une invitation reste sans réponse (état « erneut ») — brancher une relance einladungErneutSenden après N jours (niveau 4) ou une cloche (niveau 1). |
| D4.stammdaten.neueinstellung | 2 | E3 Glocke/Signal fehlt | La checklist d'onboarding n'émet rien : brancher un signal par étape en retard. |
| D4.stammdaten.neueinstellung | 3 | E1 Endsignal als Ereignis | Pas de suite vers Personalakte/Nachweise (verwaltung) déclenchée par le code. |
| D4.stammdaten.parameter | 1 | E1 Endsignal als Ereignis | Aucune trace au Verlauf pour chefTel, zielStunden, social, PSA — brancher logEreignis. |
| D4.stammdaten.planungNachVertrag | 1 | E1 Endsignal als Ereignis | « automatisch » affiché pour frei/toleranz (l.216) mais aucun geste ne se fait seul pour ueber. |
| D4.stammdaten.schreibrechte | 1 | E1 Endsignal als Ereignis | Un changement de droits ne devrait jamais monter au-delà du niveau 2 : aucun plafond codé côté jumeau pour ce geste. |
| D4.stammdaten.sperrregel | 1 | E1 Endsignal als Ereignis | aucune suite lancée par le code dans le catalogue ; la dissection nomme : Wochenplan: die neu gesperrten MA sind nicht mehr planbar (außerhalb des Pakets) |
| D4.stammdaten.vorschauHorizont | 1 | E1 Endsignal als Ereignis | Sans fix_gros1, aucune trace (l.1085). |
| D4.verlauf.richtigstellen | 1 | E1 Endsignal als Ereignis | Aucun détecteur : la ligne fausse n'est trouvée qu'à la lecture humaine — brancher une comparaison avec les gestes de retour |
| D4.verlauf.richtigstellen | 2 | E1 Endsignal als Ereignis | Aucun lecteur de niveau (domaine verw) dans le module verlauf |
| D4.verlauf.richtigstellen | 3 | E3 Glocke/Signal fehlt | Fin sans suite : la cloche au rôle n'ouvre aucun geste (pas de cible pour qui n'a pas la vue verlauf, repository.js:104) |
| D4.verwaltung.austritt | 1 | E1 Endsignal als Ereignis | Cascade interrompue jamais rejouée : verwaltungKaskadenWiederaufnehmen (repository.js:4092) sans appelant — brancher dans OfflineLeiste |
| D4.verwaltung.austrittDokumente | 1 | E3 Glocke/Signal fehlt | « Später » ne laisse aucune trace : la reprise est perdue — poser une cloche persistante ou une file serveur. |
| D4.verwaltung.dokumentAblauf | 1 | E2 Server-Takt | Pas de cron : sans session Dispo qui écrit meldungen, aucune cloche d'échéance ne part — brancher un job serveur sur ablauf_am. |
| D4.verwaltung.dokumentAblauf | 2 | E2 Server-Takt | La demande automatique ne tourne que dans un navigateur ouvert sur l'écran Dokumente (useEffect) — la déplacer côté serveur (autopilot_darf('verw',4)). |
| D4.verwaltung.dokumentAblauf | 3 | E1 Endsignal als Ereignis | Le dépôt du MA (Profil) n'appelle pas nachweisUebernehmen : la reprise reste manuelle — brancher la reprise sur l'événement de dépôt. |
| D4.verwaltung.dokumentAblauf | 4 | E1 Endsignal als Ereignis | dokumentPruefen n'a aucun niveau : brancher autopilotDarf('verw',3/4) sur les pièces sans écart. |
| D4.verwaltung.dokumentRegister | 1 | E3 Glocke/Signal fehlt | Changer Pflicht ou une case de Plansperre bloque des personnes sans prévenir l'Einsatzleitung — émettre une cloche dispo:einsatzleiter avec la liste neuGesperrt. |
| D4.verwaltung.dokumentRegister | 2 | E1 Endsignal als Ereignis | Aucun niveau n'est lu sur ces gestes (Regler ohne Wirkung). |
| D4.verwaltung.dokumentTypen | 1 | E3 Glocke/Signal fehlt | Le changement de Sperrregel ne prévient pas l'Einsatzleitung : brancher une cloche dispo:einsatzleiter sur neuGesperrt (repository.js:3801) |
| D4.verwaltung.funktionenZuordnen | 1 | E1 Endsignal als Ereignis | Deux portes écrivent les fonctions (champ libre VB:1099 vs FunktionsListe) : fusionner sur funktionenBestaetigen. |
| D4.verwaltung.funktionenZuordnen | 2 | E1 Endsignal als Ereignis | Retirer une fonction ne prévient pas l'Einsatzleitung des Schichten déjà posées. |
| D4.verwaltung.kosten | 1 | E1 Endsignal als Ereignis | Le domaine geld n'est lu que par Kraftstoff : aucun niveau sur les Kosten de la Verwaltung. |
| D4.verwaltung.kundenStamm | 1 | E3 Glocke/Signal fehlt | Aucun signal hors écran pour un client non réglé. |
| D4.verwaltung.kundenStamm | 2 | E1 Endsignal als Ereignis | Aucun niveau (domaine ln) n'est lu ici. |
| D4.verwaltung.medizinisch | 1 | E1 Endsignal als Ereignis | Le 🗑 médical reste visible sans droit (VB:2634). |
| D4.verwaltung.nachweisAblauf | 1 | E2 Server-Takt | Pas de cron serveur pour dokumentAblaufMelden : personne n'ouvre l'app → aucune alerte |
| D4.verwaltung.nachweisAblauf | 2 | E3 Glocke/Signal fehlt | Pièce expirée ou retirée : pas de cloche à l'Einsatzleitung sur l'homme devenu non planifiable |
| D4.verwaltung.neueinstellung | 1 | E3 Glocke/Signal fehlt | Aucun signal « nouvel homme » vers l'Einsatzleitung ni vers la demande des pièces Pflicht : brancher dokumentAnfordern sur la création de fiche |
| D4.verwaltung.neueinstellung | 2 | E1 Endsignal als Ereignis | mitarbeiterAnlegen n'a aucun appelant dans l'app |
| D4.verwaltung.personalakteDokument | 1 | E1 Endsignal als Ereignis | Aucun niveau lu sur ces gestes. |
| D4.verwaltung.personalakteDokument | 2 | E1 Endsignal als Ereignis | La saisie n'enchaîne pas le contrôle : brancher dokumentPruefen proposé juste après dokumentSpeichern. |
| D4.verwaltung.psaAusgabe | 1 | E1 Endsignal als Ereignis | Aucun niveau lu ; la signature et son rappel sont hors lot. |
| D4.verwaltung.psaAusgabeUnterschrift | 1 | E3 Glocke/Signal fehlt | Signature terminée : aucun retour à la Verwaltung (pas de cloche « signé ») |
| D4.verwaltung.psaBestand | 1 | E1 Endsignal als Ereignis | Le radar Unterbestand n'émet rien et ne propose aucune commande — brancher une proposition de Bestellung. |
| D4.verwaltung.psaBestand | 2 | E3 Glocke/Signal fehlt | Sous-seuil sans signal ni proposition de commande |
| D4.verwaltung.schulung | 1 | E3 Glocke/Signal fehlt | Le conflit avec une Schicht déjà planifiée n'est dit qu'à l'écran de la Verwaltung — émettre une cloche à l'Einsatzleitung. |
| D4.verwaltung.schulung | 2 | E1 Endsignal als Ereignis | Aucun niveau lu. |
| D4.verwaltung.sicherheitsrisiko | 1 | E1 Endsignal als Ereignis | Aucun geste de clôture du fait Sicherheitsrisiko : il reste « offen » — brancher une fermeture chez la GF. |
| D4.verwaltung.uebertragVerfall | 1 | E3 Glocke/Signal fehlt | Le MA n'est pas prévenu de la perte de son report — émettre une cloche ma:<id>. |
| D4.verwaltung.uebertragVerfall | 2 | E2 Server-Takt | Pas de cron au 01.04. |
| D4.verwaltung.urlaubKonto | 1 | E2 Server-Takt | Le Jahreswechsel n'a pas de déclencheur serveur : un compte jamais ouvert reste sur l'an passé. |
| D4.verwaltung.urlaubKonto | 2 | E1 Endsignal als Ereignis | Aucun niveau lu. |
| D4.verwaltung.urlaubKonto | 3 | E1 Endsignal als Ereignis | urlaubEinheitUmstellen n'a aucun appelant ; écriture sans h3RegisterGeprueft (urlaubEinheitSchreiben.js:80) |
| D5.aufbewahrung.s2Purge | 1 | E1 Endsignal als Ereignis | Erfahrung/Gedächtnis des Zwillings — Vor dem Partition-Drop eine Verdichtung (Erfahrung) aus event_log ziehen, sonst verliert der Zwilling Ereignisse älter als 6 Monate |
| D5.datencenter.anfrageErledigen | 1 | E1 Endsignal als Ereignis | Nachweis gültig → Planbarkeit — Nach Erledigen die Planbarkeit (maPlanbar) neu prüfen und die Ersatzsuche schließen |
| D5.diagnose.clientFehlerMelden | 1 | E3 Glocke/Signal fehlt | Zwilling-Diagnose (DiagnoseZwillingPanel) — Haeufung eines SQLSTATE/Ziels als Ereignis fuer einen Ablauf 'Stoerung pruefen' an die Administration melden |
| D5.diagnose.meldungenOhneEmpfaengerZurueckziehen | 1 | E1 Endsignal als Ereignis | Regler Diagnose-Reparatur — Technische Reparaturen (nur REPARATUREN-Liste) als Regler 'Selbst in Grenzen' anbieten, Default = heute (nur nach Ja) |
| D5.diagnose.vorhersageFesthalten | 1 | E2 Server-Takt | frist_cron Sonntag — Wöchentlicher Server-Cron hält die Vorhersage fest (Stufe 4) |
| D5.diagnose.vorhersageFesthalten | 2 | E3 Glocke/Signal fehlt | Stufe 5 Lernt selbst — Mittlere Abweichung als Lernsignal für Schwellen nutzen. |
| D5.dokumente.ablaufPruefen | 1 | E1 Endsignal als Ereignis | Unterweisung/Schulung (unterweisung_schulung) — Gesperrter MA mit Schein-Ablauf -> Vorschlag Schulungstermin anlegen |

### V8.verw.3 (3)

| Ablauf | Nr | Art | Trou |
|---|---|---|---|
| D5.verwaltung.anforderungErfuellt | 1 | E1 Endsignal als Ereignis | D5.…nachweis_ablauf (Erneuerung) — Das Schliessen der Anforderung soll den Schritt 'Nachweis erneuert' des Nachweis-Ablaufs abschliessen und den naechsten Schritt starten. |
| D5.zugaenge.austrittKontoDeaktivieren | 1 | E3 Glocke/Signal fehlt | Austritt-Kette (Fahrzeug, Material, Unterkunft, Tank/LN, Verwaltung) — Das Endsignal profile_ausgetreten als Start der übrigen Austrittsschritte des Katalogmodells austritt nutzen (Personal/Lohn-Schritte nur mit Marke D- |
| D5.zugaenge.austrittKontoDeaktivieren | 2 | E1 Endsignal als Ereignis | austritt (Draht S13 ereignis:verwaltung:austritt) — Austritt zusätzlich in state:kaskade_journal spiegeln, das tagesbericht_netz_ereignisse_verwaltung liest; S13 startet austritt (U06 Fahrzeug, U07 Unterkunft). |

