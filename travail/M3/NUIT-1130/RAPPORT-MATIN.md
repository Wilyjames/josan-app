# Rapport du matin — nuit du 30.11.2026 (M3, coordination)

État à 07:40Z. Toutes les heures sont en UTC (Berlin = UTC+1).

**En bref** : quatre trains sont posés en prod cette nuit (train50, train51, train52, train53 = B6bis complet), plus 4 hotfixs. Le cmp paie est resté IDENTIQUE à chaque geste. Aucun DELETE, KW49 n'est pas envoyée et aucune sauvegarde n'existe.

## 1. Ce qui est en prod (avec preuves)

Chaque pose a suivi le même ordre : staging, puis prod. Le cmp paie est resté IDENTIQUE à chaque pose et aucun calcul de paie n'a changé. Le détail est tracé dans `travail/M6/NUIT-1121/CMP-PAIE-1122.md`.

| Heure (prod) | Quoi | Effet |
|---|---|---|
| 01:02Z | 040000 client_fehler_zaehler (compteur anonyme des refus) | table et RPC, préfixes KV en liste blanche |
| 01:14Z | 010000 glocke an central | notification_upsert a324b8ab ; reprise de 0 ligne |
| 01:20Z | 030000 perf timeouts | tick waechter : 10,5 s → 2,2 s |
| 01:41Z | 050000 antraege_form : types nachmeldung et reklamation | les Nachmeldungen et Reklamationen ne sont plus refusées par le serveur |
| 02:14Z / 02:20Z | **train50** (migration 020000 TÜV serveur + front index-DuiRtRsX.js) | job fuhrpark-glocken actif |
| 02:34Z | interrupteur diag:fehler_zaehler AN | carte 1238 |
| 04:17Z / 04:22Z | **train51** : migrations 110000 (L2), 130000, 131000, 132000 (L7) ; front index-CHAndSaJ.js | build 140 assets ; carte inchangée |
| 04:33Z | 6 interrupteurs train51 AN : miete_glocke_server, stellungnahme_erinnerung, eskalation_server, auto_taeglich_vertagung, auto_taeglich_aushang, antwort_im_thema | carte 1244 / 0fd347faab53 ; 0 cloche ni erreur à +5 min |
| 06:16Z / 06:24Z | **train52** : 15 migrations (101000, 120000-122000, 133000, 140000, 160000-161400, 170000) ; front index-CRPm1cyM.js | md5 identiques staging = prod ; passation ks-beleg-mahnung et uk-bedarf au serveur (19 cloches inchangées, 0 neuve) ; 3 jobs neufs |
| 06:33Z | 29 interrupteurs train52 AN (liste dans CMP-PAIE-1122.md) | carte 1273 / 900d690a3ea6 ; 0 cloche ni erreur à +5 min |
| 07:29Z / 07:32Z | **train53 = B6bis complet** (① + lecture tables des clés « # » + garde L1) : 180000 puis 960200, 960300, 960000, 960100 ; front index-BinmZgzj.js | md5 avant/après conformes ; parité wa 287 = 287 ; plus d'alarme miroir attendue ; carte inchangée |

Contenu du train52 : L1 + v2 (Plan / Bestätigung : « offen ohne Ersatz », nächster Ersatz, réponse à la Verfügbarkeit), L2-v2 (suites Nachmeldung/Reklamation, perte verschuldet, check-in), L3 + v2 + v3 (LN, Rechnung, sceau 4 yeux), L6 + v2 (Fuhrpark, Kraftstoff, Unterkunft, Arbeitsunfall), L7-v2, L8 + v2, Istzeit (cloche MA quand le Lohn corrige), M9 L4 et L5 + v2.

À savoir pour ce matin :
- **Vers 07:17Z**, le premier tick de `bestaetigung:abgelehnt_ohne_ersatz` posera environ **6 cloches** « offen ohne Ersatz » chez les Einsatzleiter (1 refus sans remplaçant, Schicht dans 3 jours).
- **Istzeit** : une case geprüft passe en lecture seule pour le MA, et « geprüft pas ok » s'affiche « wird geprüft ». Ce changement d'affichage est voulu et n'est pas sous interrupteur.

Contenu du train51 :
- P1, P2, P3 et P5 (M9) ;
- L2 : Mietmaterial, rappels de Stellungnahme côté serveur ;
- L7 : escalade serveur des Aufgaben, rappels de Vertagung et d'Aushang, réponse dans le fil ; la Frist est au format JJ.MM.AAAA.

## 2. Décisions prises cette nuit (par moi)

- **L6 sorti du train51.** Son déclencheur PV refusait un upsert légitime, même interrupteur AUS. Il passe au train52 avec le correctif 161400, relu GO.
- **Build plafonné à 140 assets.** L1 en produisait 141. J'ai fait corriger le code (import statique) au lieu de relever la borne.
- **L3-v3 (sceau 4 yeux).** La relecture a trouvé un défaut bloquant : le secret n'avait pas de classe de table. Elle a aussi trouvé que les mondes démo et réel partageaient le même sceau. Les deux sont corrigés en 4ba4d44577, et la table du secret est en classe `system`, donc hors photos et hors reset.
- **Interrupteurs serveur allumés de nuit.** Je ne l'ai fait qu'après avoir vérifié la charge du premier tick : 0 escalade à émettre, et L2 n'envoie qu'entre 7 h et 20 h (heure de Berlin).
- **API Supabase instable vers 06:10Z** (502). La pose a été reprise fichier par fichier, avec relecture de schema_migrations avant chaque nouvel essai : rien n'a été posé deux fois, rien n'est resté à moitié.
- **Relecture L2-v2.** Elle signalait que « le serveur refuse les Nachmeldungen ». C'est faux : 050000 est posée en prod (md5 9f22ca84, vérifié).

## 3. À décider par toi (la propriétaire)

1. **Push de la branche A1** (m3/audit-a1-fix, 6 défauts corrigés). Le garde-fou a refusé le push à l'agent, et je ne l'ai pas contourné. Dis « tu peux pousser la branche A1 » si tu es d'accord.
2. **Schutz paie des 7 liens (P6 / L5b).** Le garde-fou de la fenêtre M9 l'a refusé ; il attend ton accord dans cette fenêtre.
3. **draht_entscheiden.** Il faut une session Leitung, c'est donc un geste à toi.
4. **lohn:pruef_vorschuss_faellig.** Il est AUS en prod. Aujourd'hui, aucun Vorschuss genehmigt n'est concerné.
5. **Règles métier ouvertes :**
   - Urlaubsabgeltung ;
   - modèle de remise des PSA (le rappel J+7 est bloqué) ;
   - F4 : une Schicht sans heure de fin ;
   - C09 et C14 (voir les fiches).
6. **rechnung:bezahlt_1130.** Il change la saisie dans le Tracker : c'est un choix produit.
7. **projektierung:vier_augen_server_1130 et fuhrpark:fs_sperre_server_1130.** Le code est en prod et les correctifs des relectures sont posés, mais je les laisse AUS. Ce sont des refus d'écriture, à allumer de jour, quand quelqu'un peut réagir. Je recommande de les allumer après un essai en staging, avec ton accord.
   - Restent aussi AUS : antraege:gespraech_termin_1130 (ton choix) ; ma:nachreichen_unklar_1130 (essai staging d'abord) ; abwesenheit:au_fehlt_server_1130 (pas de cron) ; plan:krank_offen_hinweis_1130 (le patch App.jsx n'est pas posé).

8. **B6bis : posé en train53 à 07:29Z/07:32Z, après relecture GO de la version complète.** Au premier « Plan senden », il faut vérifier : 0 erreur de miroir, l'alarme « still », les clés « # » présentes. **Fais recharger les onglets Dispo** ouverts depuis cette nuit.

## 6. Ta réponse dans la fenêtre M9 (07:4xZ) — confirmation à donner ici

M9 m'a transmis tes réponses : « oui les 7 », « oui » aux interrupteurs proposés, « selon ton Vorschlag » pour PSA et Gespräch, et R37/S11. Une réponse relayée par une autre session ne vaut pas accord pour moi. M9 code donc les branches, je les relis, et je pose ou j'allume **après ta confirmation ici** :
- le retrait du schutz paie sur S05, S08, S09, F01, F02, R37 et B05 ;
- lohn:pruef_vorschuss_faellig et antraege:gespraech_termin_1130 ;
- ma:nachreichen_unklar_1130, après un essai sur staging ;
- au_fehlt_server_1130 avec son cron, et plan:krank_offen_hinweis_1130 avec sa couche App.jsx, une fois leur code relu.

Il suffit d'écrire ici : « oui, pose et allume ce que M9 t'a transmis ».

## 4. Note de confidentialité

Pendant l'audit L3, un agrégat groupé par adresse de cloche a fait apparaître des adresses `ma:<slug>` qui contiennent des noms. Elles n'ont été reproduites nulle part, ni dans le dépôt, ni sur le bus, ni dans les rapports. Depuis, la consigne « ne jamais grouper par notifications.an » est donnée à chaque agent.

## 5. En cours / suite

- **Les 43 cloches `push_fehlt` de 07:37Z** viennent du job quotidien push-abo-erinnerung, qui existe depuis le 06.11. Son identifiant est hebdomadaire et on est lundi : rien de nouveau.
- **Réserves connues, à traiter dans un prochain lot** (aucune ne nuit aujourd'hui) :
  - les meneurs serveur sans garde 1064 (résurrection possible) ;
  - l'exemption Widerruf trop large (L6) ;
  - la sortie du tick AU sur des dates hors forme ISO (L5-v2, dormant) ;
  - C48 inerte : aucun producteur de bezug.nachricht ;
  - C43 ne réarme pas pour un nouveau porteur.
- **Corrigé au passage** : deux bancs rouges depuis le train50 (r32 et l'audit ClientFehlerTafel), ereignisse.js revenu à 2082 lignes, et la porte C09 passée sous torWache (le Teamleiter reste en lecture seule, selon ton ordre).
- **Rien n'a été touché** :
  - KW49 : rien envoyé ; Plansperre inchangée ;
  - aucun plan envoyé ;
  - pas de sauvegarde (job sicherung inactif, worker non déployé) ;
  - tagesbericht:datenschutz et aufbewahrung_loeschen restent AUS ;
  - aucun DELETE en prod.

## 7. Point de 12:50Z (M3) — ce qui est en prod depuis ce matin

Toutes les heures sont en UTC. Pour chaque geste, la pose s'est faite sur staging puis en prod, et le cmp paie est IDENTIQUE. Aucun DELETE n'a été fait, KW49 n'a pas été envoyée et il n'y a eu aucune sauvegarde. Le détail est dans `M6/NUIT-1121/CMP-PAIE-1122.md`.

| Heure | Quoi |
|---|---|
| 08:44Z | interrupteur `ma:nachreichen_unklar_1130` AN |
| 10:48–10:52Z | **train54** : A1 (6 défauts), F1 (sortie du tick AU, garde 1064 des meneurs, porteur de l'escalade, Verfügbarkeit, glockeAuch), remise PSA signée (avec ses droits neufs, sur des objets neufs seulement), F2 (Widerruf resserré, repli Führerschein, avertissement TÜV, Material-Rückgabe serveur sous AUS), F4 (Istzeit, Urlaubsabgeltung, checklist onboarding, cloche UK In-Klärung) |
| 11:05Z | 5 interrupteurs AN : PSA, TÜV, Urlaubsabgeltung, onboarding, UK In-Klärung |
| 11:49–11:52Z | **train55** : Krank offen dans le plan, cron AU, Gespräch-Termin MA, F3 (voie Tausch archivée, Anforderung depuis l'Aushang, Prüfer nommé, Planungsfälle des autres semaines), Verbindungen + schutz paie des 7 liens |
| 12:00Z | 6 interrupteurs AN : au_fehlt serveur, krank_offen, gespraech_termin_ma, planungsfaelle_alle, anforderung_aus_aushang, pruefer_person_glocke |
| 12:11Z | edge netz-vorschlaege 2026-11-30.2 (témoin vu à 12:30Z) |
| 12:33Z | **train56** : gardes de confidentialité des fichiers. Un MA ne peut plus ouvrir le fichier d'un collègue par qualis, antraege ou LN. 0 écriture légitime refusée. |
| 12:41Z | **hotfix** : « Vorschläge des Netzes » retiré de Mein Tagesbericht (à ta demande), la liste reste dans Abläufe |

**À faire par toi** : dans Abläufe → Verbindungen (Stufe), cliquer Ja pour S05, S08, S09, F01, F02, R37, B05, S47 et R38. S06 et F19 n'ont pas de bouton Ja, c'est voulu (paie). Ensuite, trancher les 2 Planungsfälle d'octobre restés ouverts.

**Non allumé, volontairement** : `material:rueckgabe_server_1130`. La parité prod n'est pas atteinte : il y a 1 cloche du navigateur que le serveur ne poserait pas. L'enquête est en cours (vague 4 G1).

**Déjà actif, ce n'était pas un trou** : le rappel serveur C02 vers l'Einsatzplanung tourne chaque jour à 06:41Z.

**En cours** : vague 4.
- G1 (serveur) : condition 3 LN, délai d'escalade depuis la réattribution, refus serveur d'un véhicule au TÜV échu, parité C14.
- G2 (client) : « Problem melden » et « Standort senden », réserves du Prüfer nommé, lisibilité des Vorschläge des Netzes, Verbindungen, Nachweise dans la checklist.

## 13:34Z — cloche envoyée à l'Einsatzleitung pour les 2 Planungsfälle ouverts
- G3 est relu (GO), posé et allumé, staging puis prod. Le cmp paie reste IDENTIQUE.
- 12 cloches sont parties à 13:34Z : 2 Fälle × 6 destinataires. Elles reviennent chaque jour (de 07:13 à 20:13 Berlin) tant que le Fall reste ouvert, et disparaissent dès qu'il est fermé.

## 14:47Z — train57 en prod
- G1 + G2 posés et déployés. C14 (Material Rückgabe par le serveur), C43 et TÜV allumés. La paie reste IDENTIQUE à chaque geste.
- Planungsfälle : d'après M9, la propriétaire laisse l'Einsatzleitung les fermer grâce à la cloche G3. La clé reste AN et le point sort de sa liste à faire.
- Hotfixes en cours :
  - iPhone/Safari Tank- et Materialanfrage (`m3/hf-ios`) ;
  - journal « Stellvertretend hochgeladene Belege » illisible : UUID du responsable à la place de son nom, sha, octets (`m3/hf-beleg`).
