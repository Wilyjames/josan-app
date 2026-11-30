# Rapport du matin — nuit du 30.11.2026 (M3, coordination)

État à 06:40Z. Toutes les heures sont en UTC (Berlin = UTC+1).

**En bref** : trois trains sont posés et allumés en prod cette nuit (train50, train51, train52), plus 4 hotfixs. Le cmp paie est resté IDENTIQUE à chaque geste. Aucun DELETE, KW49 n'est pas envoyée et aucune sauvegarde n'existe.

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

8. **B6bis (train53, m9/b6bis-l1-garde 6d83ec88a4) : relu GO, mais NON posé cette nuit, par décision de M3.**
   - Sans ① (le miroir kvs_wa des clés « # »), chaque « Plan senden » écrirait des clés `<tag>#<maId>` que le miroir refuse.
   - Conséquence : toutes les heures, une cloche `kv_spiegel_fehler` « wichtig » à la Chefin et à l'Administrator (alarme `kv.spiegel_fehler_alarm` = ein).
   - Il n'y a aucune perte de données : la Dispo retombe sur le KV.
   - Trois voies :
     - (a) accepter ce bruit, en prévenant la Chefin ;
     - (b) poser ① avec la reprise de la lecture tables de « wa » — c'est ma recommandation ;
     - (c) suspendre l'alarme, ce qui est un interrupteur de prod et ta décision.

## 4. Note de confidentialité

Pendant l'audit L3, un agrégat groupé par adresse de cloche a fait apparaître des adresses `ma:<slug>` qui contiennent des noms. Elles n'ont été reproduites nulle part, ni dans le dépôt, ni sur le bus, ni dans les rapports. Depuis, la consigne « ne jamais grouper par notifications.an » est donnée à chaque agent.

## 5. En cours / suite

- **M9** prépare m9/b6bis-l1-garde-mit-1 : B6bis avec ① et la lecture tables des clés « # », plus un banc de bout en bout (0 erreur de miroir). Il faudra le relire avant un train53.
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
