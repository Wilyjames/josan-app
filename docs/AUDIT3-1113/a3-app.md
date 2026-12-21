# AUDIT3 · M1.a3-app — App.jsx de bout en bout, roles.js, styles.js, manques du 1er tour (13.11)

Base : ee18deeb2c (train 36, en prod). Branche : m1/a3-app-1113. Lecture seule : aucun fichier de l'app n'a été modifié.

## Couverture
- **src/legacy/App.jsx** : les 22 520 lignes, lues en 8 tranches (T1 1-3341, T2 3342-6222, T3 6223-9000, T4 9001-12333, T5 12334-14838, T6 14839-17007, T7 17008-19529, T8 19530-22520).
  - Lignes vides vers 18495-19499 : c'est Stammdaten déplacé, hors périmètre.
  - Code mort en prod, seulement survolé :
    - ShowroomView, que rien n'appelle ;
    - MaPlan 20801-21218, MaStunden, MaChat, MaProfil et les panneaux MA du profil, car les drapeaux MQ2 et MQ_PROFIL valent true.
- **src/lib/roles.js** : 1 901 lignes, lues en entier, avec leurs appelants (grep).
- **src/styles.js** : la feuille exportée, évaluée par script.
  - Calculés : contrastes WCAG, texte caché ou coupé, boutons désactivés.
  - Les cas suspects ont été vus à la main.
  - Pas couverts : le mode sombre (en partie seulement) et src/styles/*.js.
- **Manques du 1er tour** (T10) : lnOptimierung, belegPruefen côté serveur, mois clos de fuhrpark, et les 11 chemins de dispoteam, un par un.

## Compte
- **12 MAJEUR distincts**, 25 moyennes et 23 mineures, soit 60 fautes distinctes.
- Un doublon : T3-03 et T4-01 sont la même faute (la bulle Zwilling ne prévient pas la personne retirée), trouvée par deux tranches. Les deux bancs sont gardés.
- **Bancs rouges** dans src/__tests__/audit3-1113/a3-app/ : 13 fichiers, avec 16 assertions de faute ROUGES et 5 témoins verts.
  - Ils ont été joués sous le piège v2 (@497c453ffc), avec env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY et vitest lancé par node : **tentatives sortantes : 0**.
  - Aucun banc navigateur.

## Les MAJEUR
| id | faute | App.jsx (ee18) | plage M3 | banc |
|---|---|---|---|---|
| A3-app-T3-01 | « Team vom Vortag » écrit dans un mois clos, sans ligne de Verlauf | 7917 | non (PlanEdit) | T3-01 |
| A3-app-T3-02 | « Duplizieren » d'un Kasten écrit dans un mois clos | 8487 | non | T3-02 |
| A3-app-T3-03 = T4-01 | Zwilling d'un Kasten : la personne confirmée qu'on retire n'est jamais prévenue | 8874-8899, 9517 | non | T3-03, T4-01 |
| A3-app-T3-04 | Mode Zwilling (simulation) : Team vom Vortag, Tag duplizieren et Übertragen écrivent pour de vrai et préviennent | 7917, 8236, 8190 | non | T3-04 |
| A3-app-T4-02 | Uhrzeit quittée par Tab ou par un clic : l'heure est enregistrée, mais ni cloche ni Verlauf (relecture de l'ancienne semaine) | 9144, 10240, 10718 | non | T4-02 |
| A3-app-T4-03 | Simulation : × d'une case et 🗑 d'une ligne écrivent pour de vrai et envoient « Aus Schicht entfernt » | 9822, 9448, 9676 | non | T4-03 |
| A3-app-T5-01 | Krankmeldung accordée par « → genehmigen » (groupe Abgelehnt) : les Ist du jour ne sont pas remis à offen, le jour est payé deux fois | 13607-13614 | oui W15 | T5-01 |
| A3-app-T5-02 | Funktionszusatz « Ausgangswert » : aucune date d'effet, il réécrit les mois clos | 14012 | oui W8 | T5-02 |
| A3-app-T5-03 | Mitteilungen : tout profil de bureau édite ou efface le message d'un autre auteur (moins de 30 min) | 13812-13826 | oui W3 | T5-03 |
| A3-app-T6-01 | Bulletin PDF : Einsätze choisis sur wirk.zaehlt seul, donc des Schichten futures sont payées ; il manque VMA, AZK et absences | 16143 (appel 16866, Verlauf 16597) | fonction non, appel oui W13 | T6-01 |
| A3-app-T6-02 | « Position entfernen » (cascade Storno) sans le droit material, et le serveur accepte | 15942 | oui W12 | T6-02 |
| A3-app-T10-01 | Bouton « Außendienst » du Nachweis : il change le VMA d'un jour dans un mois clos (latent jusqu'à la clôture de 12/2026) | modules/…/nachweis/AussendienstKnopf.jsx:24-28 | non | T10-01 |

## À envoyer à d'autres fenêtres
- **M3** (plages T36) :
  - MAJEUR : T5-01 (W15), T5-02 (W8), T5-03 (W3), T6-01 (W13 pour l'appel), T6-02 (W12) ;
  - moyennes et mineures : T3-06/07/08/09 (W14), T5-04 (W15), T5-06 (W10), T6-03 (W1), T7-01 à T7-08 (W11, W9), T8-02 (W17), et le topic-chip Lohn signalé par T9 (W3).
- **M2.s-maplan37** (logique de MaPlan) : T8-01 et T8-03.

## Détail : les fiches complètes, tranche par tranche


---

<!-- fiche A3-app-T1 -->

# Fiche A3-app-T1 — App.jsx 1–3341 (imports, helpers, coque App)

Base : m1/a3-app-1113 = ee18deeb2c. Lecture seule. Aucune ligne de la plage n'est dans une plage du plan T36 (la plus basse est W14, l.6223) : « plage M3 » = non partout.

Bilan : 0 MAJEUR · 3 moyennes · 2 mineures. Aucun banc rouge (pas de MAJEUR).

### A3-app-T1-01 — Démo / Tutorial : le profil de bureau choisi est aussitôt retiré, avec un faux « rôle modifié »
- gravité : moyenne
- geste : l'Administrator (ou la GF) est connecté avec son vrai compte. (a) Stammdaten › « Demo-Modus starten », puis dans la barre Demo il choisit « Lohnbuchhaltung » (ou un autre profil de bureau que son compte ne porte pas). (b) Ou bien Tutorial › un chapitre d'un AUTRE profil (ex. Lohn) : TutorialHost écrit l'ordre et recharge la page en démo.
- attendu : la session passe sur le profil choisi (c'est le but du sélecteur et du « rôle d'exercice » du Tutorial).
- obtenu : `applyDemoRole("d:lohn")` pose `session.drole="lohn"`. Au rendu suivant, l'effet « droit retiré » (l.1325-1339) voit que "lohn" n'est pas dans `droleList`, qui vient du VRAI compte (`droleListe(account)`, l.1213). Il remet `droleList[0]` (Administrator) et affiche un toast warn : « Lohnbuchhaltung — Deine Rolle wurde geändert. Diese Ansicht ist für dein Profil nicht mehr freigegeben. » Personne n'a changé aucun droit. Le Tutorial se joue alors dans le mauvais rôle.
- fichier:ligne : App.jsx:1071-1075 (`applyDemoRole`), 1430-1435 (effet Tutorial), 1325-1339 (effet de retrait, sans garde démo), 1213 (`droleList`) ; TutorialHost.jsx:58, 112-114.
- preuve : l'effet ne regarde ni `demoOn` ni `DEMO` : `if(!account||account.role!=="disposition")return; if(!session||session.role!=="dispo")return; const jetzt=session.drole; if(!jetzt||droleList.includes(jetzt))return; … setSession({role:"dispo",drole:neu}); … toast(\`${DROLE_LABEL[jetzt]||jetzt} — ${tt("Deine Rolle wurde geändert. …")}\`,"warn")`. En démo, un compte réel est bien présent (AuthGate le passe) et `account.role==="disposition"`. Seul cas épargné : un compte qui porte déjà le profil choisi. Le choix « m:<Mitarbeiter> » n'est pas touché (`session.role==="ma"`).
- plage M3 ? non

### A3-app-T1-02 — « Einsatzplanung entfernen » dit « ✓ … vollständig bereinigt » après un échec partiel
- gravité : moyenne (geste destructif, le succès annoncé est faux)
- geste : Stammdaten › « 🗑 Einsatzplanung entfernen » (profil qui a le droit `plan`), saisie du mot LÖSCHEN, OK. Une partie des `writeWeek(tag,{blocks:[]})` est refusée (réseau, collision, session).
- attendu : le geste s'arrête, ou dit clairement que le plan n'est PAS entièrement retiré.
- obtenu : toast err « Nicht gespeichert — 2/10 », puis le code continue. `persistAll` écrit l'index vide, puis un toast de succès « ✓ Einsatzplanung entfernt · N Baustellenkasten vollständig bereinigt ». Les deux messages se contredisent à l'écran. Entre-temps, les données liées (Material/QR, Dateien, Benachrichtigungen…) sont DÉJÀ effacées (`baustelleSidecarsLoeschen` passe avant). Les semaines refusées gardent leurs Schichten. En mode tables, `listWeeks` les relit depuis `plan_wochen` (union, planung.js:1152) : elles réapparaissent au rechargement, privées de leurs données liées. En mode kv, elles sortent de l'index tout en gardant leur contenu.
- second aspect, conditionnel : le plan ne porte que les semaines DÉJÀ chargées (`data.weeks`). Si l'effacement arrive pendant le chargement progressif des archives (`archivPlanen`, interrupteur `archive_auf_abruf` sur AN : jusqu'à 20 s), les archives ne sont ni vidées ni nettoyées, alors que la boîte promet « Alle importierten Wochen ».
- fichier:ligne : App.jsx:2949-2973 (succès l.2968, refus compté l.2965).
- preuve : `const erg=await Promise.allSettled(...writeWeek...);const kaputt=…;if(kaputt)toast(tt("Nicht gespeichert")+" — "+kaputt+"/"+erg.length,"err");` suivi, sans `return`, de `setData(nd);setWi(0);await persistAll(nd); … toast(\`✓ Einsatzplanung entfernt · ${plan.refs.length} Baustellenkasten vollständig bereinigt\`)`.
- plage M3 ? non

### A3-app-T1-03 — « Woche kopieren → +7 » écrit au Verlauf une copie qui n'a peut-être jamais été enregistrée
- gravité : moyenne (journal trompeur)
- geste : Einsatzleitung, Wochenplan › « Woche kopieren → +7 Tage ». L'écriture (`persistAll`) échoue : réseau, collision sur `plan:index`, session expirée.
- attendu : la ligne `plan/woche_kopiert` ne part QU'APRÈS l'écriture réussie. C'est la règle que la maison a déjà appliquée à `laufendeWocheAnlegen` (commentaire l.1550-1560) et à l'import Excel (l.2813 : « une ligne posée avant aurait annoncé un import qui peut encore échouer »).
- obtenu : `persistAll(...)` est lancé SANS `await`, puis `logEreignis({domaene:"plan",aktion:"woche_kopiert",…})` part aussitôt, quel que soit le résultat. Le Verlauf affirme donc « Woche kopiert, N Kästen, abgewiesen … » pour une semaine qui n'existe pas au serveur. L'utilisateur reçoit plus tard un toast err, mais la trace reste.
- fichier:ligne : App.jsx:2713-2719
- preuve : `persistAll(nd,{tags:…}).catch(e=>{…toast(…,"err");}); logEreignis({domaene:"plan",aktion:"woche_kopiert",ref:tag,…}).catch(()=>{});`
- plage M3 ? non

### A3-app-T1-04 — Un geste « ⏳ … » efface les messages d'erreur encore affichés
- gravité : mineure
- geste : n'importe quel profil reçoit une erreur, par exemple « Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert » (durée err), puis lance une Ausgabe/Rückgabe Material dans les secondes qui suivent. Le toast « ⏳ Ausgabe wird gebucht … » s'affiche.
- attendu : l'erreur reste à l'écran pendant sa durée.
- obtenu : `toast()` vide TOUTE la pile dès qu'un message commence par « ⏳ » (`setToasts([])`). L'erreur d'un autre geste, sans lien avec celui-ci, disparaît avant d'avoir été lue. Le correctif AUD-D09-304 visait les messages « du geste d'avant » du MÊME module.
- fichier:ligne : App.jsx:1197-1199 ; appelants : modules/material/components/MaterialBaustellen.jsx:141, 159.
- preuve : `if(typeof msg==="string"&&msg.startsWith("⏳"))setToasts([]);`
- plage M3 ? non

### A3-app-T1-05 — « ➕ Woche anlegen » proposé à des profils qui ne peuvent pas créer de semaine
- gravité : mineure (texte trompeur, monde sans aucune semaine)
- geste : tenant sans aucune semaine. Un profil en lecture seule du plan (ex. Statistiker, Lohn) ouvre Bilanz / WhatsApp / une autre vue qui rend `KeineWoche`.
- attendu : pas de bouton de création pour qui n'a pas le droit `plan`.
- obtenu : le bouton « ➕ Woche anlegen » et la phrase « Die Disposition beginnt direkt in der App » s'affichent toujours (`go&&…`). Le clic mène au plan, où ce profil ne peut rien créer.
- fichier:ligne : App.jsx:925-929 ; appelants 5733, 5739, 5745, 5777, 5868 (hors plage, lus pour l'appel).
- preuve : `{go&&<button … onClick={()=>go("plan")}>➕ {tt("Woche anlegen")}</button>}`, sans aucun test de droit.
- plage M3 ? non

## Risque latent noté (pas une faute prouvée)
- `persistAll` écrit `plan:index` = les tags de `data.weeks` (l.2286). `addWeek` (l.2614) ou `copyWeek`, appelés PENDANT le chargement progressif des archives, écrivent donc un index sans les archives. En backend tables, l'union avec `plan_wochen` (planung.js:1152) les rattrape. En backend kv, elles sortent de l'index. Le backend actif en prod n'a pas été mesuré ; je ne le classe pas en faute.

## lu
- App.jsx 1–3341 en entier : imports 1–828 (blocs d'import parcourus), helpers 829–1027 (Ic/I, Ring, Spark, Sec, StammTextFeld, Kpi, Empty, KeineWoche, applyUi, Avatar, LogoChip, WelcomeSplash, HAUS_STUFEN/hausStufeSeau, stableJson), coque App 1032–3309, début de Login 3337–3341.
- Suivi hors plage, pour comprendre un appel : lib/roles.js (droleListe), lib/profil-laden.js (maStartZiel, maWeltEinstieg, weltZugang, sitzungsWelt), lib/ladeplan.js (BOOT_ZUSTAND, laufendeWocheFehlt), lib/archivAbruf.js, data/repositories/planung.js (listWeeks/writeIndex, indexVorDemSchreiben), modules/zeitbefund/einbindung.js et repository.js (maSchreiber), AuthGate.jsx (signOut, montage), TutorialHost.jsx, StammdatenSchirm.jsx (gardes demo/clearWeeks), App.jsx 5381 (MaViewSwitch, istAdmin).

## non lu
- rien dans la plage.

## déjà connu (non redéclaré)
- T-08 : la session MA ne garde que le nom (l.1073, 1075, 1240, 1246, 1263, 1288), homonymes.
- `setQualis` sans trace (l.1984-1986).
- import / restauration qui contournent `darfEingeplantWerden` (l.2778-2796).
- notes `state:hinweise` qui glissent de semaine après `addWeek`/`copyWeek` (X5 / A#5).
- toast planFolger à chaque connexion (O1, l.1382).
- « Demo laden » sans garde DEMO (l.3393, hors plage).
- Acteur du Verlauf Dispo = prénom seul (l.1351) : décision écrite et épinglée (banc wortlaut-260, « le prénom du Verlauf, inchangé »).

## vus sans faute
- Routage initial : Disposition (profilEinstieg, page de choix, double casquette), Mitarbeiter, monde « Mitarbeiter » d'un compte Disposition (sa fiche seule, sinon refus), aucun repli « master ».
- Rétrogradation Disposition → Mitarbeiter : bloquée par AuthGate (`weltZugang`, kein_dispo) avant App.
- « Mitarbeiter-Ansicht » (viewAsMa) : réservée à `istAdmin` (l.5381), remise à null au retrait de droit, au choix de profil, à zurProfilwahl.
- Profil wechseln : efface le choix mémorisé, ferme la vue empruntée.
- Abmelden : purge demo/tutorial/drole (AuthGate), file du plan vidée au démontage.
- Écrans de repli : « Noch keine Daten », « Kein Mitarbeiter-Datensatz » / Lesefehler, « Lädt … », verrou du Kundenmodus.
- Miroirs : spiegelSchreiben (collision / refus / projection), setAntraege (reprise à l'écran), setIst/setAnwesen/mutiereAnwesen (porte Zeitbefund, repli nommé), setDispoProfiles (pas d'écriture à vide), setUi (affichage local, standard réservé au master).
- persistAll (refus ramassés et nommés), updateWeek (semaine disparue dite), file de semaine (fusion, conflits remontés, dernier souffle).
- addWeek / copyWeek : garde d'année 2000-2099 ; copie : porte par nom au jour cible, sid neufs, rechnr/shareId vidés.
- Import Excel Baukasten et Dispo : photo avant écriture, Verlauf APRÈS écriture, e-mail réservé à la Verwaltung.
- Échéances au boot (session Dispo qui écrit seulement), planFolger (la porte juge le droit).
- Helpers : Ring/Spark bornés, Avatar aria-hidden, WelcomeSplash par prénom, hausStufeSeau couvre les 5 verdicts.


---

<!-- fiche A3-app-T2 -->

# Fiche A3-app-T2 — App.jsx 3342–6222 (Login … Dispo)

Base : ee18deeb2c, branche m1/a3-app-1113. Lecture seule. Aucun banc créé : aucune faute MAJEUR prouvée.
Plage M3 (T36-PLAN) : aucune ligne de 3342–6222 n'est dans un wagon (W14 Cockpit commence à 6223) → « plage M3 : non » partout.

### A3-app-T2-01 — Le bouton « Abmelden » de la barre du haut ne pose pas la question de la file
- gravité : moyenne
- geste : n'importe quel profil Dispo, hors ligne ou avec une écriture retenue (la file n'est pas vide). Il clique l'icône de sortie en haut à droite (barre `mainbar`, visible aussi au téléphone, pas de classe `m-dup`).
- attendu : la même question que le pied du menu : « Abmelden, obwohl noch etwas wartet? … sie bleiben auf diesem Gerät … erst gesendet, wenn du dich wieder anmeldest » (S86 : « Abmelden ne part plus en silence »).
- obtenu : déconnexion tout de suite, sans un mot. La personne croit tout envoyé. Ses saisies restent sur CE téléphone, liées à son compte, et ne partent que si elle se reconnecte sur ce même appareil (AuthGate.jsx signOut garde la file). Sur un téléphone partagé, cela peut ne jamais arriver.
- fichier:ligne : src/legacy/App.jsx:5587 (`<button className="mbt" title={tt("Abmelden")} onClick={onHome}>`) ; la question n'existe que dans WarteschlangeFuss `abmelden`, App.jsx:3911-3918 (montée à 5494).
- preuve : `onHome` de Dispo = `onSignOut()` (App.jsx:3292). Le bouton du haut appelle `onHome` directement, sans passer par `abmelden`. CSS : `.mbt` n'est jamais caché (styles.js:1748, 1827, 3671, 4660, 5480, 8259). La sortie automatique de SitzungsWache (3929) contourne la question exprès, c'est écrit ; le bouton du haut, non.
- plage M3 : non

### A3-app-T2-02 — Wörterbuch : la GF voit « Annehmen / Ablehnen », mais le serveur ne laisse écrire que l'Administrator
- gravité : moyenne
- geste : profil Geschäftsführung (chefin) → Josan-Assistent → bloc Wörterbuch → « Annehmen » ou « Ablehnen » sur un mot proposé.
- attendu : boutons absents ou en lecture seule pour la GF (la règle de la maison : « seul l'Administrator accepte ou refuse », migration 20261007050000, texte du dépôt WB_RECHT_TEXT « Nur die Administration schreibt im Wörterbuch. »).
- obtenu : boutons actifs (`nurLesen={false}`). La garde client passe (`istAdmin` = `sonder.vollzugriff`, que la prod donne à administrator ET geschaeftsfuehrung). L'écriture `sSet("state:woerterbuch")` est refusée au serveur (`app_state_schreibbar` → `authorize('woerterbuch.write')`, accordé au seul `administrator` dans rollenrechte-produktion.json). Le geste ne fait pas ce qu'il dit. `onAnnehmen`/`onAblehnen` (App.jsx:6009-6010) et `useWoerterbuch().geste` (modules/smart/hooks.js:21-24) n'ont pas de `catch` : si `sSet` lève, aucun toast de ce bouton ; sinon la saisie reste retenue « verweigert » dans la file.
- fichier:ligne : src/legacy/App.jsx:6007-6010 ; src/modules/smart/woerterbuchRepository.js:55-58 (`rolleFehler` = `istAdmin`) ; src/lib/roles.js:832-833.
- preuve : rollenrechte-produktion.json (stand 2026-11-03) : `sonder.vollzugriff` = [administrator, geschaeftsfuehrung] ; `woerterbuch.write` = [administrator]. Proche du connu SYNTHESE l.353 (« rôle gardé par un paramètre client »), mais ici le paramètre est juste et c'est la règle client qui est plus large que le serveur.
- plage M3 : non

### A3-app-T2-03 — Login, onglet Mitarbeiter : « Name oder PIN falsch. » alors qu'aucun PIN ne peut marcher
- gravité : mineure
- geste : écran d'accueil sans compte (mode local). Onglet « Mitarbeiter », il choisit un nom, tape un PIN, « Anmelden ».
- attendu : « PIN-Anmeldung ist abgeschaltet … » (le même mot que l'onglet Disposition).
- obtenu : « Name oder PIN falsch. ». L'homme croit qu'il s'est trompé de PIN et réessaie. `onMA` rend toujours `false` (App.jsx:3271-3274). L'onglet Disposition, lui, reçoit le vrai motif.
- fichier:ligne : src/legacy/App.jsx:3370 et 3375-3376.
- plage M3 : non

### A3-app-T2-04 — Notation : la décision « Schuld » et la Stellungnahme sont signées du nom du RÔLE
- gravité : mineure
- geste : Einsatzleiter (ou un autre profil avec le droit `notation`) → Notation & Stellungnahme → décider la faute / répondre à une Stellungnahme / ajouter une note.
- attendu : le nom de la personne qui décide (règle n°159 : « un rôle n'est jamais un auteur »), comme pour GfCockpit (`person`) ou NkRegister.
- obtenu : `akteur={drole}` est passé. L'objet métier garde `entschiedenVon: "einsatzleiter"`, `erstelltVon: "einsatzleiter"`, `wer: "einsatzleiter"`, et l'écran affiche « (einsatzleiter, date) » (StellungnahmeBereich.jsx:345, :1027-1028). Le Verlauf, lui, retrouve la personne (verlauf.js `eintragBauen` via `akteurPerson`), d'où « mineure ».
- fichier:ligne : src/legacy/App.jsx:6130 ; src/modules/notation/components/StellungnahmeBereich.jsx:699, 710, 729, 765.
- plage M3 : non

## Lu
- App.jsx 3342–6222 en entier (Login, WeekPicker, NAVG, PW_FAMILIEN/ProfilWahl, DemoRolePicker, PasswordModal, MaViewSwitch, toastText, TOAST_MS, ablaufAmBootMelden, tauschAntwortFehler, dispoSitzung, EIGENE_VERLAUF_DOMAENEN, WarteschlangeFuss, Dispo 3983–6217).
- Suivi hors plage : App.jsx 1071-1075, 1205-1250, 2360-2411, 3255-3300 ; AuthGate.jsx signOut ; storage.js (ausstehendeFremdeKonten, ausstandVerwerfen, ausstandWiederherstellen, rejeu) ; roles.js (istAdmin, darfSchreiben, schreibRollen, SCHREIB_BEREICHE) ; antraege/logic.js (kannBearbeiten) ; woerterbuchRepository.js ; rollenrechte-produktion.json.

## Non lu
- rien dans la plage.

## Déjà connu (non redéclaré)
- PasswordModal accepte 6 caractères (App.jsx:3602, plancher 10 ailleurs) : T-02, SYNTHESE l.123.
- Wächter (Material/Fuhrpark/Abwesenheit…) montés pour tout profil, qui émettent des avis : AUS-04 (`notify.ohne_recht_nur_eigene`).
- `topics` repli sur tous les sujets pour un rôle inconnu (App.jsx ~4344) : dit dans le code, renvoyé « offen » par son auteur ; effet borné au badge (aucun écran Mitteilungen pour KEIN_PROFIL).
- Tausch « genehmigt » sans garde serveur : komm.md:85 / SYNTHESE l.354.

## Vu sans faute
- Choix du profil : `chooseDrole` refuse un rôle absent de `droleList` (App.jsx:1215) ; ProfilWahl ne montre que `droleList` sans KEIN_PROFIL ; la tuile « eigene Akte » n'existe que dans le monde Mitarbeiter (`eigeneFiche`).
- `dispoSitzung` : profil retiré → menu et écran du profil restant ou KEIN_PROFIL, jamais le Master ; `go()` relit `droleList` et refuse avec motif + Verlauf ; menu, favoris/récents, raccourcis clavier, adresse/Retour, loupe passent tous par `go`.
- Deep-links QR (?mat, ?fz) : refus dit si la vue manque.
- MaViewSwitch : seulement `istAdmin` (GF/Admin), vue empruntée sans écriture.
- DemoRolePicker / PIN : démo seulement ; PIN éteint (onDispo dit le motif).
- File hors ligne (pied du menu) : Verwerfen exige un motif et va au Papierkorb ; Wiederherstellen refuse l'entrée d'un autre compte ; les entrées d'un autre compte ne sont ni montrées en détail ni touchées ; « Abmelden » du pied pose la question ; la déconnexion garde la file (AuthGate).
- tauschAnwenden : mois clos vérifié avant la 1re écriture ; garde §3.4 / droit `bestaetigung` (surcharge lue) avant le plan ; procuration signée (`stellvertretend`, `erfasstVon`). Vérifié en prod : `schreiben.bestaetigung` contient teamleiter, comme `sonder.antrag_tausch` → pas de bouton mort.
- Droits d'écriture câblés vers les écrans : plan (bannière « Woche anlegen », Quartal `anlegen`), Unbestätigt, Durchführung, Zeiterfassung, DispoChatFaeden/Posteingang, Statistik, Fahrgemeinschaft, NkRegister, AuditMappe, Dokumentation reçoivent tous `schreibrechte`. Diagnose : complète pour master seul, lecture seule pour `ansicht.diagnose`.
- Lage `handeln` : unbest/antr filtrés par `darfSchreiben`.


---

<!-- fiche A3-app-T3 -->

# A3-app-T3 — Cockpit, wbStatus, WochenboardGrid, début de PlanEdit (App.jsx 6223–9000, ee18deeb2c)

Lecture seule. Bancs : `src/__tests__/audit3-1113/a3-app/A3-app-T3-0{1,2,3,4}-*.rouge.test.js` : 4 fichiers, 6 tests, tous rouges sur ee18 pour la bonne raison (l'assertion de la faute), « tentatives sortantes : 0 ».

Plage M3 (T36-PLAN) : Cockpit 6223–6466 = W14 ; WochenboardGrid 6484–6891 = W16 ; PlanEdit (6934–12331) = hors train 37, donc « non ».

---

### A3-app-T3-01 — « Team vom Vortag » écrit dans un mois clos
- gravité : **MAJEUR** (des heures apparaissent dans un mois déjà payé)
- geste : un planificateur (Einsatzleiter/GF/Admin) ouvre le Wochenplan sur une semaine d'un mois clôturé, ouvre un Kasten, clique « 👥 Team vom Vortag » sur un jour.
- attendu : le refus « <Monat> — Monat abgeschlossen: keine Änderung mehr möglich. », comme pour les champs du jour (`pruefen=monatUrteil`), « 1-Klick einplanen » (`einplanen`, `monatSperrt` l.7976) et `setP` (l.9669).
- obtenu : `teamVomVortag` (l.7917–7964) écrit les noms par `mut` directement : aucune question sur le mois. Les Schichten (avec l'heure du jour) naissent dans le mois payé, et les personnes reçoivent « Neue Schicht zugewiesen ». Le bouton (l.10249) n'est gardé que par `!nurLesen`. `mut` (l.8052) et `updateWeek` (l.2409) ne regardent pas le mois. La garde serveur T14 (`20261112431130_m2_t14_plan_monat_zu_server.sql`) est AUS par défaut (son en-tête : « le blocage du mois clos n'existe que dans l'écran »).
- même geste : pas de ligne `schicht_zugewiesen` au Verlauf pour les noms repris. `setP` en écrit une par nom, et le commentaire de `kastenAngelegt` (l.8128) dit que « les hommes arrivent après, chacun avec sa propre ligne ».
- fichier:ligne : src/legacy/App.jsx:7917-7964 (+ bouton :10249)
- preuve : banc `A3-app-T3-01-team-vom-vortag-monat-zu.rouge.test.js` (le corps de teamVomVortag ne contient ni monatSperrt, ni tagGesperrt, ni monatUrteil).
- plage M3 : non (PlanEdit)

### A3-app-T3-02 — « Duplizieren » d'un Kasten écrit dans un mois clos
- gravité : **MAJEUR**
- geste : un planificateur, sur une semaine (ou une demi-semaine) d'un mois clôturé, clique sur le bouton copie du Kasten (`kasten.duplizieren`, l.9982), puis « Duplizieren ».
- attendu : le refus du mois, comme `addB` (`wocheSperrt`), `addForDay`/`delSchicht`/`toggleDay` (`monatSperrt`), `setTitle`/`setAddr` (`kastenSperrt`) et `delB` (`planMonatsStopp`). Le commentaire r35 W1 (l.7621) dit que « la Baustelle entière et la semaine passent par la MÊME porte ».
- obtenu : `dupB` (l.8487–8620) ne demande rien. La copie retombe sur les MÊMES jours, garde `uhrzeit` et les noms que la porte des personnes laisse passer (seuls status/kritisch/ln/lo/re sont vidés, l.8518) : de nouvelles Schichten comptées dans un mois payé. Si la copie est posée « daneben », la réindexation des magasins (LN, ist, Durchführung…) touche aussi ce mois.
- fichier:ligne : src/legacy/App.jsx:8487-8620
- preuve : banc `A3-app-T3-02-kasten-duplizieren-monat-zu.rouge.test.js`.
- plage M3 : non

### A3-app-T3-03 — Pendant le Zwilling d'un Kasten, la personne confirmée qu'on retire n'est jamais prévenue
- gravité : **MAJEUR** (elle se présente au chantier ; c'est la règle écrite au-dessus de `meldeEntfernt`)
- geste : l'Einsatzleiter lance « ⟳ Zwilling » sur une ligne, retire (ou remplace) une personne qui avait confirmé, puis clique « ✓ Zwilling fertig ».
- attendu : la personne retirée reçoit l'avis kritisch « Aus Schicht entfernt — du bist für diesen Einsatz NICHT mehr eingeplant ». Le code le promet : « Die Entfernten bekommen ihren Rueckzug ueber setP -> meldeEntfernt » (l.8906), et `zwillingNeuBestaetigen` le répète (« sein Rueckzug laeuft ueber meldeEntfernt »).
- obtenu : `meldeEntfernt` appelle `melde` (l.9533). Dans la bulle, `melde` (l.8874–8881) retient TOUT avis d'une case du périmètre, sans regarder son type : il compte, puis rend `false`. `meldeEntfernt` a déjà soldé la cloche « bitte bestätigen » (`schichtGlockenErledigen`) et marqué la clé dans `entferntNotifiziert`. À la fin, `zwillingFertig` (l.8899) n'écrit qu'aux personnes qui tiennent la case MAINTENANT. Le retiré ne reçoit rien, et le toast annonce « N Person(en) benachrichtigt — nur was sich geändert hat ».
- fichier:ligne : src/legacy/App.jsx:8874-8881, :8899-8914 (+ :9533)
- preuve : banc `A3-app-T3-03-zwilling-entfernt-ohne-nachricht.rouge.test.js` (melde ne laisse pas passer `schicht_entfernt`, et zwillingFertig ne prévient pas les retirés).
- plage M3 : non

### A3-app-T3-04 — En mode « Zwilling » (simulation), Team vom Vortag / Tag duplizieren / Übertragen écrivent pour de vrai et préviennent
- gravité : **MAJEUR** (le planificateur croit simuler : le plan réel change, des personnes sont prévenues, « Verwerfen » ne défait rien)
- geste : Wochenplan › « Zwilling starten ». Le bandeau dit « Simulation — niemand wurde benachrichtigt, nichts wurde reserviert » (`modules/einsatzsteuerung/logic.js:3683`) et « Im Zwilling: keine Benachrichtigung … » (App.jsx:11864). Le planificateur clique ensuite « Team vom Vortag », « ⧉ Tag duplizieren » ou « Übertragen ».
- attendu : le geste entre dans la simulation, ou il est fermé pendant qu'elle dure.
- obtenu : seul `setP` retient (`if(sim&&!simAus.current)`, l.9676). `teamVomVortag` (l.7917), `dupAusfuehren` (l.8236) et `uebAusfuehren` (l.8190) écrivent par `mut` et envoient `zuweisungStill(...)` (« bitte bestätigen ») et `meldeEntfernt` (« Aus Schicht entfernt ») sans lire `sim`. Leurs boutons ne sont gardés que par `nurLesen`. En mode « überschreiben », les gens retirés du plan réel le sont pour de bon.
- fichier:ligne : src/legacy/App.jsx:7917, :8190, :8236 (contre :9676 et :11864)
- preuve : banc `A3-app-T3-04-zwilling-modus-schreibt-echt.rouge.test.js` (3 tests : aucun des trois corps ne lit `sim`).
- plage M3 : non

### A3-app-T3-05 — « Tag deaktivieren » dit retirer l'équipe, mais la garde cachée ; la réactivation la remet sans passer la porte
- gravité : moyenne
- geste : dans le Kasten, un planificateur clique sur le jeton d'un jour actif (`kasten.tag`, l.10024) et voit « Tag deaktivieren? — N eingeplante Person(en) werden von diesem Tag entfernt ». Il confirme, et les confirmés reçoivent « Aus Schicht entfernt ». Plus tard il réactive le jour (même jeton, ou « ＋ » de la grille, `onTagAktivieren`).
- attendu : les personnes sont vraiment retirées du jour, comme dans `delSchichtAusfuehren`, dont la fonction `leeren` vide `pers[].perDay[d]` avec `leereZelle()` (l.8419, `leereZelle` sur `z.pers`).
- obtenu : la branche de désactivation de `toggleDay` (l.8833–8836) vide l'heure, le Kunde, le titre et le matériel, mais PAS `pers[].perDay[d]`. Les noms restent cachés (`weekEinsaetze` saute le jour). À la réactivation, toute l'ancienne équipe réapparaît planifiée sans `darfEingeplantWerden` : congé accordé, document expiré ou ArbZG ne sont pas jugés. Des gens à qui l'app a dit « NICHT mehr eingeplant » reçoivent seulement « Schicht geändert — neu bestätigen ».
- fichier:ligne : src/legacy/App.jsx:8783-8847
- preuve : code (comparer :8833-8836 et :8419). Le banc n145 ⑤ affirme que « des affectations disparaissent réellement », ce qui n'est pas le cas.
- plage M3 : non

### A3-app-T3-06 — Cockpit « Ist-Zeiten ablehnen » : le motif obligatoire n'est gardé nulle part
- gravité : moyenne
- geste : Einsatzleiter/GF › Cockpit › « Ist-Zeiten bestätigen (n) » › « ablehnen ». La boîte exige « Grund (Pflicht) ».
- attendu : le motif est enregistré avec le refus (la table `ist` a une colonne `motiv`, migration 20261104080000:188-200) et se relit.
- obtenu : le Cockpit appelle `setIst(p=>({...,[id]:{...r,st:"abgelehnt",motiv}}))` SANS `opt.grund` (l.6451). `setIst` (l.2050) passe par `istAuftrag` → `zeitbefundRepository.istSetzen` : la case écrite ne contient que von/bis/st/maId/ts/plan/pause/geprueft/meldung (`modules/zeitbefund/repository.js:476-481`), donc ni `motiv` ni `grund` (Verlauf `details.grund: null`). Après relecture, le motif a disparu, et aucun écran ne lit un `motiv` d'Ist.
- fichier:ligne : src/legacy/App.jsx:6446-6451 (+ einbindung.js:176-192, repository.js:476)
- plage M3 : oui (W14)

### A3-app-T3-07 — Cockpit : « Der Mitarbeiter wird benachrichtigt » est faux
- gravité : moyenne
- geste : même boîte « Ist-Zeiten ablehnen? ». Le détail promet « Die gemeldeten Zeiten zählen dann nicht für den Lohn. Der Mitarbeiter wird benachrichtigt. »
- obtenu : aucune cloche ni message n'est envoyé (`istSetzen` ne sonne que `st==="offen"` vers l'Einsatzleitung, et `ist_nach_abrechnung` vers le Lohn). Le MA ne voit qu'un état passif « Ist abgelehnt », sans le motif (maDesign2/plan/Plan.jsx:427).
- fichier:ligne : src/legacy/App.jsx:6448
- plage M3 : oui (W14)

### A3-app-T3-08 — Cockpit : alertes d'absence / « kann nicht » sur des Schichten annulées
- gravité : mineure
- geste : la GF ou l'Einsatzleiter ouvre le Cockpit. Une personne malade avait été laissée sur une Schicht passée en « Storniert » (ou « Ausfall unbezahlt »).
- obtenu : « X ist am Di krankgemeldet — aber eingeplant (…) » et « Verfügbarkeits-Konflikt … ist aber eingeplant » s'affichent en rouge et comptent dans « Warnungen ». Le Cockpit lit `E=weekEinsaetze(week)` sans filtre (l.6275, l.6321) alors que `heute` filtre `geplanteSchicht` (l.6233). Le cas est déjà traité, mais l'écran dit le contraire.
- fichier:ligne : src/legacy/App.jsx:6275-6276, :6321-6323
- plage M3 : oui (W14)

### A3-app-T3-09 — Cockpit : un anniversaire compte comme « Warnung »
- gravité : mineure
- obtenu : « 🎂 Heute hat … Geburtstag » est ajouté à `warns` (l.6328). La tuile « Warnungen » passe à 1 et devient rouge (`c={uw.length?C.red:C.green}`, l.6360), et « Keine Konflikte — sauber geplant » ne s'affiche plus, sur un plan sans conflit.
- fichier:ligne : src/legacy/App.jsx:6327-6328, :6360
- plage M3 : oui (W14)

---

## lu
- App.jsx 6218–9002 en entier (Cockpit, wbStatus, WochenboardGrid, la zone 6892–6933 avec le renvoi Stammdaten et ISTZEIT, PlanEdit depuis sa tête jusqu'à `meldeStorno`).
- Lu hors plage pour juger : setP 9665–9821, meldeEntfernt 9517–9545, setIst/istDurchZeitbefund 2000–2060, updateWeek 2409, l'appel du Cockpit 5719, l'appel de WochenboardGrid 11950–11955, le bandeau Zwilling 11835–11870, lib/woche.js 780–980, lib/tagMarken.js, lib/vortag.js, bestaetigung/logic.js 312–440, zeitbefund/einbindung.js + repository.js istSetzen, einsatzsteuerung/logic.js simulationMarkieren, personen.js zwillingNeuBestaetigen, migration T14 (monat_zu_server).

## non lu
- Rien dans la plage. PlanEdit 9001–12333 : seulement aux points cités (autre sous-tâche).

## déjà connu (non recompté)
- App.jsx:6310 « läuft in 1 Tagen » (fuhrpark H1) : corrigé sur ee18 (« Tag »/« Tagen »).
- FAUTE-A2-plan-06 (dupAusfuehren « überschreiben » sans meldeEntfernt), FAUTE-A2-plan-14, FAUTE-A2-modules-01/-03 (dupRueckgaengig ne défait pas les avis, pas de monatSperrt). Même famille : l'annulation d'une duplication ou d'un Übertragen ne retire pas non plus les « bitte bestätigen » déjà envoyés.
- RETEST-QUEUE l.227 : le « × » de la dernière Schicht appelle delB (Baustelle entière), décision attendue.
- VT15 / aup-pj-01 : setAddr / renommage (App.jsx:8772-8773).
- AV-11 : bloeckeVerschieben sans clé (App.jsx:8568).
- P021-F4 : Ist sans Schicht confirmée quand l'interrupteur est AUS.
- X18 : compteurs du Cockpit filtrés par rôle (corrigé).

## vu sans faute
- Cockpit : colonne du jour en jours de Berlin ; « Einsätze heute » (geplanteSchicht, sans nom vide) ; anneau et tuile « Unbestätigt » = wochenBilanz (personnes, conf2) ; Offene Anträge = antraegeSicht ; Gewinn derrière `sonder.gewinn_sehen` ; Wochen-Abschluss derrière `sonder.wochenabschluss_sehen`, « abgerechnet » derrière `sonder.woche_abrechnen`, avec question et motif obligatoire pour revenir en arrière ; Ist bestätigen/ablehnen derrière `sonder.ist_bestaetigen`, mois clos vérifié au geste ; échéances des Nachweise en jours de Berlin.
- wbStatus : couleur seulement ; le libellé vient de `statusLabel`.
- WochenboardGrid : affichage seulement, chaque geste vient du parent et est fermé si `nurLesen` (11950–11955) ; « × » annonce la cascade (`istLetzteSchicht`) ; « bestätigt n/m » lu sur conf2 ; filtres sans écriture.
- PlanEdit (début) : `nurLesen`=darfSchreiben("plan"), `kannAuto`, `kannMaterial` ; mois clos chargé par mois (+ lundi suivant) ; matSperrt sur mat.tag ; addB/addForDay avec verrous de double tap ; einplanen et vorschlagAnwenden passent par setP ; uebAusfuehren saute les jours clos ; dupAusfuehren avec monatSperrt (lundi suivant compris) ; delSchicht/delSchichtAusfuehren (mois redemandé, avis, Verlauf, matériel compté = retiré) ; delB (planMonatsStopp, mot LÖSCHEN, verrou, avis par maId) ; setTitle/setAddr (kastenSperrt) ; Sollbesetzung ; Spuren ; abwesenheitAbgleichen ignoré si `nurLesen` ; présence seulement pour qui planifie.


---

<!-- fiche A3-app-T4 -->

# A3-app-T4 — PlanEdit, suite et fin (App.jsx 9001–12333, ee18deeb2c)

Lecture seule. Début de PlanEdit (6934–9000) survolé pour l'état et les gardes (`nurLesen`, `kannAuto`,
`kannMaterial`, `monatZu` / `monatSperrt` / `monatUrteil`, `mut`, `mutAuto`, `mutMat`, `melde`, bulle Zwilling,
`sim`). Plage M3 : aucune ligne citée n'est dans une plage du plan T36 (W16 s'arrête à 6891, W2 commence à 12527).

Bilan : 3 MAJEUR (3 bancs rouges), 3 moyenne, 2 mineure.

---

### A3-app-T4-01 — Bulle « Zwilling » d'un Kasten : le confirmé qu'on retire n'est jamais prévenu
- gravité : **MAJEUR** (geste qui retire quelqu'un sans le dire ; il se présente au chantier)
- geste : Einsatzleitung, Wochenplan › Kasten ouvert › « ⟳ Zwilling » (en-tête ou jour). Dans la bulle, on vide la case
  d'un homme qui avait bestätigt (× de la case, 🗑 de la ligne, autre nom, jour désactivé). Puis « ✓ Zwilling fertig ».
- attendu : le retiré reçoit « Aus Schicht entfernt » (au plus tard à « Zwilling fertig ») ; le commentaire de
  `zwillingFertig` le promet : « Die Entfernten bekommen ihren Rueckzug ueber setP -> meldeEntfernt ».
- obtenu : `meldeEntfernt` passe par `melde`, qui RETIENT tout avis dont le ziel tombe dans la bulle (y compris
  `schicht_entfernt`, ziel `{weekTag,block,tag}`) ; la clé `entferntNotifiziert` est déjà posée, l'avis ne repart
  jamais. `zwillingFertig` n'écrit qu'à `zwillingNeuBestaetigen` = l'occupant ACTUEL de la case (« der Entfernte
  nicht »). Si ce retrait est le seul changement, le toast dit « Zwilling fertig — nichts geändert, niemand
  benachrichtigt ». Même trou pour une Schicht passée en Storniert dans la bulle : « Baustelle storniert » est retenu
  (l'écran dit seulement « Die Nachricht konnte nicht gesendet werden »), et la photo de « fertig » ne compare pas le
  statut : personne n'apprend l'annulation.
- fichier:ligne : `src/legacy/App.jsx:8874-8881` (`melde`, bulle), `:8899-8913` (`zwillingFertig`), `:9517-9534`
  (`meldeEntfernt`), boutons `:9956-9962`, `:10071` ; `src/modules/einsatzsteuerung/personen.js:287` (`zwillingNeuBestaetigen`).
- preuve : banc `src/__tests__/audit3-1113/a3-app/A3-app-T4-01-zwilling-entfernt-ohne-nachricht.rouge.test.js`
  (témoin : `zwillingNeuBestaetigen` ne vise pas le retiré ; rouge : ni la bulle ne laisse passer `schicht_entfernt`, ni
  `zwillingFertig` ne prévient le retiré).
- plage M3 : non.

### A3-app-T4-02 — Uhrzeit changée puis quittée par Tab / clic : ni cloche, ni Verlauf
- gravité : **MAJEUR** (les confirmés partent à l'ancienne heure, la trace « vorher/nachher » manque, sans un mot)
- geste : Einsatzleitung, Kasten › jour › champ « Uhrzeit » : « 06:00-14:00 » → « 13:00-23:00 », puis Tab ou clic ailleurs
  (pas Entrée).
- attendu : cloche « Uhrzeit geändert » aux confirmés / informés, ligne `schicht_geaendert` au Verlauf (vorher → nachher).
- obtenu : le champ est un `GeduldigesFeld` : au blur il appelle `onCommit` (setDay → mut → setData, rendu plus tard)
  PUIS `onBlur` dans le même évènement. `onBlur` = `zeitSitzt`, qui relit `D[f]` dans `week` du rendu courant, donc
  l'ANCIENNE heure ; `zeitWaechter.blur(ancienne, ancienne)` → `null` → `meldeAenderung` n'est pas appelé. L'heure est
  bien enregistrée, mais personne n'est prévenu et rien n'est tracé. (Avec Entrée puis blur, le rendu a eu lieu entre
  les deux : là ça marche, d'où l'illusion.) Le commentaire de `zeitSitzt` décrit encore un `StabilesFeld` qui écrit à
  chaque frappe. Même câblage sur « Treffpunkt ».
- fichier:ligne : `src/legacy/App.jsx:9144-9153` (`zeitSitzt`), `:10236-10241` (champ kasten-uhrzeit), `:10718-10720`
  (kasten-treffpunkt) ; `src/components/GeduldigesFeld.jsx` (handlers.onBlur : `schritt("verlassen")` puis `onBlur`).
- preuve : banc `A3-app-T4-02-uhrzeit-blur-ohne-nachricht.rouge.test.js` (témoins : ordre commit→onBlur du champ ;
  `zeitWaechter` + `wocheAendern` rendent `null` quand on relit la semaine d'avant ; rouge : motif dans App.jsx).
- plage M3 : non.

### A3-app-T4-03 — Simulation (« Zwilling » de la semaine) : × et 🗑 écrivent pour de vrai et notifient
- gravité : **MAJEUR** (geste qui détruit pour de vrai sous un bandeau qui dit l'inverse ; « Verwerfen » ne rend rien)
- geste : Einsatzleitung, Wochenplan › « Zwilling starten » (ou « Optimierbar › Übernehmen », qui charge la simulation).
  Bandeau : « Simulation — niemand wurde benachrichtigt, nichts wurde reserviert » et « Im Zwilling: keine
  Benachrichtigung, keine Bestätigung zurückgesetzt … ». On clique × sur une case, ou 🗑 sur une ligne.
- attendu : le retrait entre dans la simulation (comme un nom vidé par `setP`), ou le geste est fermé pendant la simulation.
- obtenu : seul `setP` détourne (`if(sim&&!simAus.current)`, noms et fonction). `delP` et `delPersonenZeile` ne
  regardent pas `sim` : la vraie case est vidée, « Aus Schicht entfernt » (kritisch) part au confirmé, la Bestätigung
  est perdue ; « Verwerfen » ne rend pas la case. Hors banc, même chose pour le statut (Storniert → cloches + cascade
  Anträge), l'heure, « Tag duplizieren », « Übertragen », désactiver un jour, supprimer une Schicht : tous réels
  pendant la simulation, sans un mot sur le bandeau.
- fichier:ligne : `src/legacy/App.jsx:9822-9850` (`delP`), `:10945` (bouton ×), `:9448-9491` (`delPersonenZeile`),
  `:10832` (bouton 🗑), `:9676` (seule interception), bandeau `:11859-11864` ; texte `logic.js:3673` (`simulationMarkieren`).
- preuve : banc `A3-app-T4-03-simulation-loeschen-echt.rouge.test.js` (témoin : setP intercepte ; rouge : delP et
  delPersonenZeile ignorent `sim`).
- plage M3 : non.

### A3-app-T4-04 — Toast « Monat abgeschlossen » appelé PENDANT LE RENDU : pluie sans fin / boucle
- gravité : moyenne (écran Wochenplan inutilisable ; aucune donnée perdue)
- geste : n'importe quel profil ouvre « Schicht-Details » d'une Schicht d'un mois clôturé (simple lecture) ; ou ouvre
  « Tag duplizieren » d'un jour dont un jour suivant de la semaine est dans un mois clôturé.
- attendu : le panneau s'ouvre en lecture seule, le motif s'affiche une fois.
- obtenu : `nurLesen={nurLesen||monatSperrt(zDetail.d)}` et `disabled={monatSperrt(d)}` appellent `monatSperrt`, qui
  TOASTE, à chaque rendu. `toast` pose un état dans `App` (pas de dédoublonnage) ; `Dispo` et `PlanEdit` ne sont pas
  mémoïsés → nouveau rendu → nouveau toast ; le retrait du toast (setTimeout → setToasts) en relance un autre. Les
  autres lectures du même fait passent bien par `monatUrteil` (sans toast), ex. la case « lundi suivant » `:12113`.
- fichier:ligne : `src/legacy/App.jsx:12265`, `:12128` ; `monatSperrt` `:7610-7613` ; `toast` `:1197-1199`.
- preuve : code (appel à effet dans le JSX) ; pas de jsdom dans le dépôt pour le rendre.
- plage M3 : non.

### A3-app-T4-05 — Reprise de simulation : « inzwischen geändert » sur une ligne remplacée qui n'a pas bougé
- gravité : moyenne (texte faux + geste refusé : l'action n'est jamais appliquée)
- geste : simulation armée ; sur une ligne « gemeldet X · abgerechnet Y », on change le nom ou la fonction ; puis « Übernehmen ».
  Idem pour une proposition « Optimierbar » faite sur une telle ligne.
- attendu : l'action est appliquée (rien n'a changé dans la case).
- obtenu : `setP` enregistre `vorher: zelle.gemeldet` (X), la reprise relit `effektiveZelle(z).name` (Y, « Wortlaut
  436 ») : X ≠ Y → « inzwischen geändert », action écartée. C'est le faux « quelqu'un est passé » que le commentaire
  de `setP` dit avoir réparé. L'optimiseur (`vorher: clean(pd.gemeldet)`, écrit `gemeldet` alors que la personne payée
  est en `abgerechnet`) a le même trou.
- fichier:ligne : `src/legacy/App.jsx:9693`, `:11856`, `:11503-11504` ; `logic.js:3509-3515`.
- plage M3 : non.

### A3-app-T4-06 — Reprise de simulation : une pose refusée rend muette la pose suivante du même homme
- gravité : moyenne (un homme posé n'est pas prévenu)
- geste : « Übernehmen » d'une simulation dont une affectation est refusée au moment de la reprise (mois clos, ArbZG,
  doublon…) ; plus tard dans la session, le planificateur pose ce même homme sur cette même case (bi, jour) à la main.
- attendu : « Neue Schicht zugewiesen — bitte bestätigen ».
- obtenu : avant de rejouer, la reprise ajoute à `zuweisNotifiziert` la clé de TOUTES les affectations applicables
  (`:11902-11905`) ; une affectation refusée garde sa clé, et `setP` (`:9756`) se tait ensuite pour cette case ;
  le message groupé ne part que pour les réussies. Aucun avis, à aucun moment.
- fichier:ligne : `src/legacy/App.jsx:11902-11911`, `:9750-9758`.
- plage M3 : non.

### A3-app-T4-07 — Lecture seule : Kritisch / LN / RE / LO et le choix de Funktion restent actifs
- gravité : mineure (le clic revient en arrière sans un mot ; rien n'est écrit)
- geste : profil sans droit plan (ex. Materialwirtschaft), Kasten ouvert, coche « Kritisch », « LN », « RE », « LO », ou
  change la Funktion d'une ligne.
- obtenu : ces contrôles n'ont pas `disabled={nurLesen}` ; `setDay`/`setP` → `mut` ne fait rien ; la case revient. Même
  famille que parcours 082 (les GeduldigesFeld du Kasten, déjà corrigés), contrôles non couverts.
- fichier:ligne : `src/legacy/App.jsx:11071-11075`, `:10788` (select k2-funktion).
- plage M3 : non.

### A3-app-T4-08 — « Adressen erfassen » : l'adresse d'un Kasten d'un mois clos est jetée sans le dire
- gravité : mineure
- geste : Entfernungs-Matrix › saisie groupée › adresse pour un chantier dont un jour planifié est dans un mois clôturé › Speichern.
- obtenu : `biOffen` écarte ces Kästen en silence ; le toast ne compte que les autres (« N Baustellen-Adressen
  unterwegs »), le dialogue se ferme : l'adresse saisie est perdue sans motif.
- fichier:ligne : `src/legacy/App.jsx:11312-11314`.
- plage M3 : non.

---

## lu
- `src/legacy/App.jsx` 9001–12333 en entier (fin de `meldeStorno`, `zieheStornoMeldungZurueck`, `meldeMaterial`,
  `meldeAenderung`, `zeitFokus`/`zeitSitzt`, `setZusatz`, `zusatzKopieren`, `setNachweis`, `setKastenEigentum`,
  `setPersonLnw`, `setDay`, `zeileVerschiebenTun`, `delPersonenZeile`, `addP`, `meldeEntfernt`, `simAn`,
  `zuweisNotifFreigeben`, `zellePruefen`, `setP`, `delP`, `addMat`/`setMat`/`delMat`, `renderKasten` complet, blocs
  `planBloecke` (werkzeug, hinweis, dispo : Kosten, Frage, Planungsqualität, Matrix, AdressenErfassen, SAAT,
  PlanungsPanel, Barème, Fahrten, Optimierbar, Unterkunft-Fälle, Plan/Ist, Zwilling/simulation, Plan senden ; suche ;
  plan : grille, Soll, Spuren, Übertragen, Tag duplizieren, Löschfrage, PlanKonflikte, Postfach), ErsatzKette, Schicht-Details).
- survol 6934–9000 (état, gardes, `melde`, bulle, `zwillingFertig`) ; suivis hors plage : `GeduldigesFeld.jsx`,
  `lib/geduldigesFeld.js`, `modules/verlauf/schichtZeit.js`, `personen.js` (`zwillingNeuBestaetigen`,
  `bestaetigteDerSchicht`), `logic.js` (`zellenEntscheidung`, `aktion`, `aktionNochGueltig`, `uebernahmePlan`,
  `simulationMarkieren`), `lib/woche.js` (`effektiveZelle`), `updateWeek`, `toast`, `copyWeek` (tête).
## non lu
- rien dans la plage. Non jugés au fond : `SchichtDetail`, `AssistentPanel`, `PlanungsPanel`, `ErsatzKetteHost`,
  `BaustellenPostfach`, `PlanKonflikte` (composants hors App.jsx), `uebAusfuehren`/`dupAusfuehren`/`delSchicht`/`toggleDay`
  (avant 9001, autre sous-tâche).

## déjà connu (non recompté)
- « Tag duplizieren » überschreiben ne prévient pas les retirés : FAUTE-A2-plan-06 (t2/plan.md).
- ArbZG (porte JA4 dans `setP` / `zellePruefen`, exception GF inatteignable) : FAUTE-A2-plan-01…05.
- Champs GeduldigesFeld du Kasten éditables en lecture seule : parcours 082 (corrigé sur ee18 ; T4-07 = contrôles restants).
- €/h des candidats et coût d'équipe visibles : lohn-02 (interrupteur `plan:kandidat_lohn_nur_recht`).

## vus sans faute
- Mois clos : `setZusatz`, `setNachweis` et `setKastenEigentum` (jour ouvert + tous les jours planifiés), `setPersonLnw`,
  `setDay` (avant l'écriture), `delPersonenZeile` (jours portant un nom), `setP`/`zellePruefen` (même `monatUrteil`),
  `delP`, `setMat`/`addMat`/`delMat` (`matSperrt` sur le `tag` de la ligne), champs Kasten (`pruefen=monatUrteil`),
  `onKastenAnlegen`, Übertragen (jours clos exclus), « lundi suivant » du duplicata.
- Droits : `mut` (nurLesen), `mutAuto` (colonne Auto pour kannAuto, case active seulement pour eux), `mutMat`
  (kannMaterial, Übertragen grise le matériel), Treffpunkt (`treffpunktDarf`), boutons d'écriture masqués en lecture
  seule (Baustelle, Woche kopieren, Excel, + Woche, Zwilling, Plan senden, Barème, Antworten, Ablehnen).
- Gestes : `setDay` écrit avant la boîte du motif (Grund Pflicht pour Storno/Problem), Verlauf de chaque statut,
  cascade Anträge + FG + retrait des cloches périmées, rétablissement retire « findet nicht statt » ; `setP`
  prévient le partant avant l'arrivant, rend les clés de dédoublonnage, trace pose/retrait ; `delP` trace même non
  confirmé, ne fait jamais de splice au milieu ; `delPersonenZeile` demande un motif, retire les cloches de la ligne,
  renumérote ist/anwesen/psaq/Bestätigungen/Durchführung et DIT l'échec ; `delMat` nomme la position et vérifie que
  la ligne n'a pas changé ; `zusatzKopieren` saute les jours clos ; Verlauf du Zusatz/Nachweis sans texte libre.
- Textes : Abschluss-Ampel exige l'Ist de chaque personne après la bascule ; bandeau « Kosten » estimation, non paie ;
  Plan/Ist « 0 / N gemessen » ; Unterkunft-Fälle avec « nicht beurteilbar » ; Optimierbar charge la simulation sans écrire.


---

<!-- fiche A3-app-T5 -->

# Fiche A3-app-T5 — App.jsx 12334–14838 (ee18deeb2c)

Bilanz, ByDay, Missing, FuelSec, MonatView, QuartalView, heat, WhatsAppExport, Antraege, MsgsView,
LohnView, LohnSaetze, LohnZustaendig, LohnSaetzeView, lnName, LNView, LnDossierMontage.

Bilan : 3 MAJEUR · 2 moyenne · 2 mineure.

### A3-app-T5-01 — Krankmeldung accordée par « → genehmigen » : les Ist du jour restent payés
- gravité : MAJEUR (paie fausse : un jour payé deux fois)
- geste : décideur Krank (Einsatzleitung, GF…) › Kommunikation › Anträge › groupe « ABGELEHNT » › Krankmeldung › « → genehmigen » › « Ja, genehmigen ».
- attendu : même règle que le bouton principal « Bestätigen » (AUD-D06-G2-009/-010) : la boîte nomme les jours où un Ist ou une présence existe, puis ces Ist repassent à « offen » (`krankIstZuruecksetzen`).
- obtenu : `setStatus(a.id,"genehmigt")` direct. Pas de `krankIstKonflikte`, pas de remise des Ist. Le jour compte comme maladie (Entgeltfortzahlung) ET comme travail payé sur l'Ist. La boîte dit seulement « Antrag genehmigen? ». Le verrou « 📎 zuerst öffnen » (AU) ne joue pas non plus sur ce lien.
- fichier:ligne : App.jsx:13607-13614 (lien « → genehmigen »). Règle juste, seulement au bouton principal : App.jsx:13595 (`krankIstKonflikte` … `krankIstZuruecksetzen`). Seuls appelants : App.jsx et `modules/abwesenheit/krankIst.js` (grep). `abwesenheitWirkung` ne touche pas l'Ist.
- preuve : krankIst.js:5-18 (« deux bases de paie pour un seul jour »). Banc `src/__tests__/audit3-1113/a3-app/A3-app-T5-01-krank-genehmigen-ohne-ist.rouge.test.js`.
- plage M3 ? oui (W15 Antraege 13162–13642).

### A3-app-T5-02 — Le Funktionszusatz « Ausgangswert » réécrit les mois clos
- gravité : MAJEUR (paie de mois clos et payés changée sans trace de date)
- geste : Lohnbuchhaltung / GF › Lohn › Stundenlöhne › tableau « FUNKTIONSZUSATZ (€/H) — AUSGANGSWERT » › code « 150 SA » 1 → 2.
- attendu : comme le Grundlohn et le Zusatz par Mitarbeiter (17-H1, `stundenlohnAlteTabelle`) : si un mois clos est touché, l'écriture passe en kondition datée (`zusatz_global`, décision 46 : « un supplément non daté rétroagirait sur des mois déjà payés »), ou elle est refusée.
- obtenu : `setZusatz` écrit `sd.funktionsZusaetze` directement par `setStammdaten`. `sdAm`/`funktionsZusaetzeAm` (lohn/konditionen.js:415-447) rendent cette base pour tout jour avant la première version datée. Un mois clos se recalcule donc avec +2 €/h (Lohn-Monat, CSV, DATEV). Aucune garde dans lib/lohnsaetze.js ni côté serveur (grep des migrations : pas de verrou de mois sur lohn_funktionszusaetze).
- fichier:ligne : App.jsx:14012-14014 (`setZusatz`), à comparer avec App.jsx:14004-14010 (`setLohnSatz` / `setMaZusatz` sous `stundenlohnAlteTabelle`).
- preuve : stundenlohnTabelle.js:1-28 (le défaut 17-H1, réparé pour `loehne` seulement). konditionen.js:73-82 (décision 46). Banc `A3-app-T5-02-funktionszusatz-rueckwirkend.rouge.test.js`.
- plage M3 ? oui (W8 LohnSaetze 13943–14218).

### A3-app-T5-03 — « Eigene Nachrichten » : on édite ou on efface le message d'un autre
- gravité : MAJEUR (droit trop large qui permet d'écrire : texte réécrit sous le nom d'un autre)
- geste : Einsatzleiter › Kommunikation › Mitteilungen › fil d'un Mitarbeiter. Un message envoyé il y a moins de 30 min par la Geschäftsführung (sujet « Allgemein » ou « Problem », que les deux voient) › « ✎ bearbeiten » ou « 🗑 löschen ».
- attendu : la note de l'écran dit « Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen ». Seul l'auteur (`von` ou la personne de session) le peut.
- obtenu : `mine=m.from==="dispo"` et `frisch=mine&&<30 min` : tout message de bureau est « à moi ». L'Einsatzleiter change le texte, et le champ `von` (nom de la GF) reste. Ou bien il efface le message, et le Mitarbeiter ne le voit plus. Aucune garde d'auteur sur state:msgs côté serveur (grep).
- fichier:ligne : App.jsx:13812-13813 (`mine`, `frisch`), 13825-13826 (boutons), 13840 (la note « Eigene Nachrichten »).
- preuve : la même chose pour une diffusion « 📢 An ALLE » (une ligne par Mitarbeiter, toutes `from:"dispo"`). Banc `A3-app-T5-03-fremde-nachricht-bearbeiten.rouge.test.js`.
- plage M3 ? oui (W3 MsgsView 13650–13845).

### A3-app-T5-04 — Le Teamleiter ne peut pas décider un Gespräch ni un « Sonstiger Antrag »
- gravité : moyenne (droit trop étroit, texte trompeur)
- geste : Teamleiter (standard) › Anträge › un « Mitarbeitergespräch » ou un « Sonstiger Antrag » ouvert.
- attendu : le droit du type est `sonder.antrag_sonstige` (standard chefin · teamleiter · master ; serveur E21 : même droit, migration 20261031160600 l.106-110). `state:antraege` est écrivable par le domaine `antraege`, où le Teamleiter est gardé exprès comme décideur (roles.js:1540-1541). Le commentaire lui-même borne la condition `abwesenheit` à « Urlaub/Krank » (App.jsx:13167 ; logic.js:950).
- obtenu : `darfEntscheiden` exige `darfSchreiben("abwesenheit")` pour TOUT type sauf Tausch/Vorschuss, donc aussi Gespräch, Sonstige et abwesend. Le Teamleiter a perdu `abwesenheit` le 24.10 : pas de bouton, seulement « ⏳ Entscheidung: Geschäftsführung · Administrator ». En plus, la bande pour l'Einsatzleitung dit « Gespräche Geschäftsführung oder Teamleiter » (App.jsx:13502), ce qui est faux.
- fichier:ligne : App.jsx:13167-13171 ; logic.js:950 (`antragEntscheidetWirklich`, même formule).
- preuve : lecture du code (voir ci-dessus). Pas de banc (pas MAJEUR).
- plage M3 ? oui (W15).

### A3-app-T5-05 — Effacer une Lohnabrechnung détruit le fichier même si la liste n'a pas été écrite
- gravité : moyenne
- geste : Lohnbuchhaltung › Lohn › Lohnabrechnungen › « × » › confirmer, pendant un refus d'écriture (collision, coupure, session).
- attendu : le fichier ne part que si la ligne de la liste est bien retirée (comme `up`, qui teste `setLohn(...)===false`).
- obtenu : `setLohn(...)` n'est ni attendu ni testé, puis `await dateiEntfernen(l.fileId)`. La ligne reste chez le Mitarbeiter (« Datei nicht gefunden »), et le bulletin ne revient « nur über ein Backup ».
- fichier:ligne : App.jsx:13879.
- preuve : comparer avec App.jsx:13860 (`up` : `===false` → return).
- plage M3 ? non (LohnView 13849–13931 n'est pas dans le plan T36).

### A3-app-T5-06 — LN Klassisch : « Sakra anschreiben » dit « LN fehlt » pour un LN déjà déposé
- gravité : mineure
- geste : LN › Klassisch (vue de lecture) › ligne au statut « hochgeladen » ou « digital erfasst » › « 📨 Sakra anschreiben ».
- attendu : pas de lettre « fehlt » pour une pièce déjà déposée. Et la vue de lecture n'envoie pas de lettres (le commentaire de `anmahnen`, App.jsx:14582-14584, le dit ; « Fehlende anmahnen » est grisé).
- obtenu : le bouton s'affiche pour `!rec || hochgeladen|digital|abgelehnt`, n'est pas grisé sous `nurLesen`, et n'est pas gardé par `lnDarf`. Il envoie « 📄 LN fehlt … bitte den Leistungsnachweis in der App hochladen » au Sakra qui l'a déjà déposé.
- fichier:ligne : App.jsx:14395-14401 (`sakraAn`), 14687-14688 ; même bouton non grisé dans « OHNE LN » 14708.
- plage M3 ? oui (W10 LNView 14304–14744).

### A3-app-T5-07 — Texte faux sous les Stundenlöhne : « Monat & Statistik »
- gravité : mineure
- geste : Lohn › Stundenlöhne, bande du bas.
- obtenu : « Änderungen wirken sofort auf alle Verdienst-Schätzungen (Monat & Statistik) ». Depuis le n°5 (27.10), Monat & Statistik ne calcule plus aucun montant (MonatView : « im Lohn → »).
- fichier:ligne : App.jsx:14251.
- plage M3 ? non (LohnSaetzeView 14246–14252 n'est pas dans W8).

## Lu
- 12334–14838 en entier (par morceaux de 100 à 190 lignes).
- Hors plage, pour vérifier : roles.js (ROLE_TOPICS, SCHREIB_BEREICHE antraege/abwesenheit), modules/antraege/logic.js (ENTSCHEID_RECHT, antragZiel), abwesenheit/repository.js (abwesenheitTor), abwesenheit/krankIst.js, lohn/stundenlohnTabelle.js, lohn/konditionen.js (décision 46, sdAm), migrations 20261024180000/182000, 20261031160600, ainsi que les montages App.jsx:5723-5928.

## Non lu
- rien dans la plage.

## Déjà connu (pas redéclaré)
- Rien de cette plage dans t1/t2 (grep : Antraege, MsgsView, LohnView, LohnSaetze, LNView, funktionsZusaetze, krankIst, darfEntscheiden : sans résultat utile). Vorschuss S2 (komm) : un autre écran (module).

## Vu sans faute
- Bilanz : sections par `bilanzAbschnitte` (rien pour un profil inconnu) ; 04 Kraftstoff (argent) gardé par `bilanz04OhneBerechtigung` ; Schicht refusée/absente hors du compte et listée à part ; « ohne LN » : tuile = section 07 (même `lnTagGedeckt`).
- FuelSec : paramètres seulement sous `stammGruppeDarf("kraftstoff")` (dans Bilanz, sans setStammdaten : lecture) ; Anfrage genehmigt = son montant.
- MonatView : aucun montant (Lohnsumme renvoie au Lohn sous `ansichtenVon(...).includes("lohnauto")`) ; MonatsAbschluss `nurZustand` (pas de clôture ici) ; compteurs sur `wirk.zaehlt`, barre des mois sur ce qui est planifié.
- QuartalView : « anlegen » seulement avec `darfSchreiben("plan")` (montage 5731) ; archive en lecture.
- WhatsApp : « Plan an alle senden » / relance / Rückmeldung sous `sonder.wa_bestaetigen` ; reprise semaine et jour sous `darfSchreiben("bestaetigung")` + mois clos + motif obligatoire ; `state:wa` seulement avec un droit d'écriture ; pastilles = tri-état du board ; les refus ne reçoivent pas le plan (statusMap).
- Antraege : refus avec motif obligatoire envoyé au demandeur ; chevauchement → Rückfrage (écran + porte relue) ; mois clos → Korrektur avec motif ; « → offen » et « → stornieren » avec motif ; liste = compteur (`siehtAltAntrag`) ; saisie téléphonique gardée par `abwesenheit` + date + chevauchement ; « Urlaubskonto geht ins Minus » demandé.
- MsgsView : sujets par rôle (`[]` = rien, n°51) ; « gelesen » seulement pour les sujets visibles et sur le fil affiché ; diffusion avec mot « SENDEN » ; Brett sous `anschlaege`.
- LohnView : formulaire et « × » sous `useSchreibWache("lohn")` ; type de fichier contrôlé ; cloche seulement après une écriture qui a tenu.
- LohnSaetze : lecture seule sans `lohn.saetze_pflegen` ; Grundlohn et Zusatz individuel datés (17-H1) ; orphelins effacés avec le mot et la trace.
- LNView : montée `nurLesen` (5928), les sept écritures sont bloquées ; sortir de « geprüft » passe par la porte avec motif.
- LnDossierMontage : `null` ≠ `[]` (registre ou sidecar pas encore lu) ; factures annulées exclues ; droit `ln` à la session.


---

<!-- fiche A3-app-T6 -->

# A3-app-T6 — App.jsx 14839–17007 (ee18deeb2c)

### A3-app-T6-01 — Le bulletin PDF (et le Verlauf de la même page) paie des Schichten que la paie ne paie pas
- gravité : MAJEUR
- geste : rôle Lohn (ou GF/Admin), Lohn & Gehalt › Lohn-Monat › onglet « Mitarbeiter-Verlauf », choisir un Mitarbeiter, clic « 📄 Lohnabrechnung als PDF ». Le mois affiché est le mois courant, et la personne a des Schichten plus tard dans le mois.
- attendu : le Brutto du bulletin = la ligne de cette personne dans la table « LOHN-GRUNDLAGE » de la même vue (et le module « Lohn (automatisch) »).
- obtenu : le bulletin prend les Einsätze par `wirk.zaehlt` seul. La table passe par `useLohnMonatQuellen` → `zaehltMit` avec une Konfig bornée au jour (`bisTag`/`bisJetzt`, AUD-D16-G5-010). Résultat : une Schicht du 28 imprimée le 15 entre au Brutto du bulletin (avec son Aufstockung 8 h), pas à la table. Il manque aussi au bulletin le VMA (1005), l'AZK-Geld et la carte des catégories du module (le bulletin lit la prop `antraege` de l'App, pas `state:antraege`). C'est la même cause que celle réparée pour la table le 04.11 (lohnMonatQuelle.js, en-tête). Les tableaux « Wochen-Verlauf » et « <Monat> im Detail » de cet onglet (`maAll` ← `all`, l.16597) ont la même faute : la page qui sert à VÉRIFIER le bulletin donne les mêmes chiffres faux que lui.
- fichier:ligne : App.jsx:16143 (filtre du bulletin), :16866 (appel), :16597-16598 (maAll/maWochen), :16883-16897 (détail du mois) ; comparer :16436-16440 (lmq/zaehltMit) et modules/lohn/lohnMonatQuelle.js:187-191, logic.js:185-203.
- preuve : `const all=allEinsaetze(data)…filter(e=>e.date&&e.wirk.zaehlt&&gleicherName(e.name,name)&&monthKey(e.date)===mk)`. Aucun `zaehltMit`, `bisTag` ni `lohnZaehltMarkiert` dans printLohnabrechnung. `zaehltMit` : `if(K.bisTag&&…date>K.bisTag)return false`.
- banc : src/__tests__/audit3-1113/a3-app/A3-app-T6-01-bulletin.rouge.test.js — ROUGE (assertion « porte zaehltMit » absente), sortantes 0. C'est un banc sur le source : la fonction n'est pas exportée.
- plage M3 ? en partie : l'appel (16866) et le Verlauf (16597) sont dans W13 (16213–16934). printLohnabrechnung (16138) est HORS plage W13.

### A3-app-T6-02 — « Position entfernen » (cascade Storno) sans droit material
- gravité : MAJEUR (le droit est trop large et permet d'écrire)
- geste : rôle Teamleiter (il a la vue material mais n'est pas dans MATERIAL_SCHREIBT, ordre du 24.10 « lecture uniquement »). Material › « Bestand & Radar » › bloc « MATERIAL-AUSGANG ANNULLIERT » › « Position entfernen » sur une position jamais sortie, puis OK.
- attendu : comme le « × » de l'onglet Woche (gardé par `kannMaterial`), pas de bouton, ou un refus.
- obtenu : le bouton est rendu pour tout le monde. `updateWeek(v.wi, …splice)` retire la ligne du plan de la semaine. Seule garde : la clôture du mois. Le serveur accepte `plan:week:*` pour `schreiben.durchfuehrung`, que le Teamleiter a (s1 20261103180000 l.146 ; w4 20261027110000 : durchfuehrung ∋ teamleiter). Toutes les autres écritures de la vue (×, + Material, übernehmen, Artikel ✎/🗑, Verbrauch) lisent `kannMaterial`.
- fichier:ligne : App.jsx:15942-15946 (bouton), :15430 (kannMaterial).
- preuve : `{v.neueLage==="verfuegbar"?<button … onClick={async()=>{const motiv=await zentralerMonatsStopp(…);…updateWeek(v.wi,w=>{…w.blocks[v.bi].mat.splice(v.mi,1);});}}>` : pas de `kannMaterial`.
- banc : src/__tests__/audit3-1113/a3-app/A3-app-T6-02-material-position-entfernen.rouge.test.js — ROUGE (assertion), sortantes 0. C'est un banc sur le source.
- plage M3 ? oui (W12, 15411–15955).

### A3-app-T6-03 — « Alle empfangenen Uploads löschen » : en cas d'échec, les fichiers sont effacés et l'écran dit qu'ils sont toujours là, sans message
- gravité : moyenne
- geste : Verwaltung/Admin, Speicher › « 🗑 Alle empfangenen Uploads löschen » › mot LÖSCHEN, et une suppression échoue en cours de boucle (réseau, refus 42501 sur `file:`).
- attendu : comme `freigebenWoche`/`freigebenAU`/`freigebenLohn` : un toast « Nicht gespeichert », et les entrées déjà vidées marquées « freigegeben ».
- obtenu : `freigebenAlle` n'a ni try/catch ni marquage partiel. Les binaires déjà effacés partent, puis l'exception sort du onClick sans rien dire. `setLnState`/`setAntraege`/`setLohn` ne sont pas appelés : les LN gardent leur `fileId` vers un fichier qui n'existe plus (« hochgeladen ✓ » sur du vide), et l'écran ne dit rien. De plus `setAntraege(antraege.map…)`/`setLohn(lohn.map…)` partent d'une copie prise au clic (pas de mise à jour fonctionnelle, contrairement aux trois frères) : une demande ou une ligne de paie arrivée pendant la boucle est écrasée.
- fichier:ligne : App.jsx:14907-14915.
- preuve : comparer avec :14882-14884 (`try{…}catch(e){fehler=e;}` + toast) et :14891-14892.
- plage M3 ? oui (W1, 14839–14976).

## lu
14839–17007 en entier : SpeicherView, KraftstoffFuelView, wochenMonatsAnteile/Titel, KraftstoffView, AdressePruefChip, MatTeamMsg, MatVerfolgungStandalone, MaterialView, ZuschlagConfig, printEinsatzplan, printLohnabrechnung, LohnMonatView, LineChart, StackBars, BstManuell.
## non lu
Rien dans la plage. Hors plage : seulement ce qui était appelé (files.js dateiEntfernen, logic.js zaehltMit/mindestJeTag, lohnMonatQuelle.js, woche.js porte de confirmation, roles.js, migrations w4/s1/aus06).

## déjà connu (non re-déclaré)
- toggleAb « abgerechnet » : on peut décocher sans droit et changer un mois clos → t1 L26 / S018-7.
- « LO setzen ✓ » sans droit d'écriture → t1 L01 S019-4.
- CSV/DATEV legacy sans droit → t1 n°55 (corrigé, `darfExport`).

## vus sans faute
- Speicher : messen (index + 4 catégories), freigebenWoche (binaire partagé gardé, mot LÖSCHEN, toast d'erreur), freigebenAU (fileId gardé exprès), freigebenLohn, vollzugriff = istAdmin, clearCache (garde les réglages de l'appareil).
- Kraftstoff : calc gardé par darfSchreiben(kraftstoff, schreibrechte) ; répartition des mois (proTag/altRegel) cohérente entre KPI, rapport mensuel et rapport de semaine ; budget gardé par stammGruppeDarf ; adresses verrouillées sans baustellen.adresse_bearbeiten. Zuordnen/Aufheben du Tankbeleg : motif obligatoire, garde dans le repository (`je.tankbelegZuordnen`).
- Material onglet Woche : champs readOnly sans droit ou mois clos ; « × » avec confirmation et contrôle que la ligne n'a pas changé ; « + Material » protégé du double clic ; übernehmen gardé ; Artikel anlegen (clé idempotente) et löschen (motif, portée annoncée) gardés ; Verbrauch (droit + rôle passés à la porte, erreur relancée) ; MatTeamMsg (interrupteur P074).
- ZuschlagConfig : en lecture seule (fieldset disabled) sans lohn.zuschlaege_bearbeiten ; journal de chaque changement ; numéros Lohnart figés avant de supprimer.
- LohnMonatView : montants par personne masqués sauf siehtLohnJePerson ; bouton PDF refusé sans geldSicht ; « abgerechnet » coché seulement si la Verwaltung a ouvert le dossier (fonction au jour travaillé) ; table/total pris dans lohnMonatEinheitlich ; Sonderfall gardé par darfSchreiben(lohn) avec motif ; clôture renvoyée à lohnauto ; le taux €/h des lignes de détail se montre à QM, et c'est voulu (ansicht.loehne).
- printLohnabrechnung : bonne personne (gleicherName + maByName), ne s'ouvre pas sans geldSicht.
- BstManuell : facture annulée refusée, doublon refusé, journal une seule fois.


---

<!-- fiche A3-app-T7 -->

# A3-app-T7 — App.jsx 17008–19529 (FinanzenView, ZertPflege, demoAdmin, meldeZugangEntzug, KontoView, ShowroomView, rechteGesten, MaGrosseWarnung)

Base : ee18deeb2c. Lecture seule. Aucun banc créé (aucune faute MAJEUR prouvée).

Bilan : 0 MAJEUR · 5 moyenne · 3 mineure.

---

### A3-app-T7-01 — Kosten & Erlöse : la Teamleitung et la Statistik voient des champs d'écriture que le serveur refuse ; l'écran dit « angelegt / erfasst » quand même
- gravité : moyenne
- geste : profil Teamleiter ou Statistiker → Kosten & Erlöse → onglet « Stammdaten » → « + Pauschale » (ou le champ « Marge-Ziel % », le « × » d'une Pauschale), ou onglet Baustellen → « 2 · Manuell » → Betrag → « speichern ✓ », ou « → bezahlt / → offen », « × » d'une recette manuelle.
- attendu : le profil qui ne peut pas écrire `state:finanzen` voit l'écran en lecture seule (comme « Ausgaben (real) » ou la section Konten en lecture QM).
- obtenu : aucune garde d'écriture dans l'écran. `setFin` écrit à l'écran tout de suite, le serveur refuse (matrice mesurée en prod : `state:finanzen` = **L-** pour TL et Sta, t1/AUDIT-1111-serveur.md:614), puis deux messages contraires : « Pauschale angelegt » (ou « 500,00 € für … erfasst ») ET le toast rouge « nicht gespeichert ». Pour une recette manuelle sans numéro, `auditManuell` écrit quand même au Verlauf `rechnung_manuell_erfasst` avec le montant (`logEreignis`, RPC `verlauf_anhaengen` ouverte à `authenticated`) : le journal garde une recette qui n'existe pas. Dans le champ Marge-Ziel, chaque touche produit un refus.
- fichier:ligne : App.jsx:17217-17218 (`addK`, toast sans condition), 16979-16994 (`BstManuell.add` : `setFin` puis `auditManuell` puis toast « erfasst »), 17102-17113 (`auditManuell` sans numéro → `logEreignis`, l.17108), 17483, 17485-17491, 17601, 17627 ; accès à l'écran : roles.js:269 (teamleiter) et :298 (statistiker) contiennent « finanzen » ; App.jsx:1970 (`setFin` ne demande aucun droit).
- preuve : `const addK=()=>{…setFin({...F,kostenmodell:[…]});setNk(…);toast(tt("Pauschale angelegt"));}` — le résultat de `spiegelSchreiben` n'est pas lu. Même famille que le n°82 (« ne jamais annoncer ce qui n'a pas eu lieu »), sur un autre écran.
- plage M3 ? oui (W11 FinanzenView 17008–17634 ; BstManuell 16976–17007 est juste avant W11, à vérifier par M3).

### A3-app-T7-02 — Rechnungs-Nr. am Kasten : sur une semaine « abgerechnet », le numéro est écrit mais le drapeau RE ne suit pas
- gravité : moyenne
- geste : Administrator/GF (ou tout profil qui reçoit `updateWeek`) → Kosten & Erlöse → Baustellen → une carte d'une semaine marquée « abgerechnet » au Cockpit → tape une Rechnungs-Nr. dans « 1 · Automatisch » (blur) ou clique « Vorschlag: Nr. … übernehmen » ; ou vide le champ.
- attendu : un seul verrou pour un seul geste — soit le numéro ET le RE changent, soit rien ne change (et l'écran le dit).
- obtenu : `setKasten` écrit `blocks[bi].rechnr` sans regarder `abschluss[...].abgerechnet`, puis appelle `reSync`, qui, lui, sort sans rien faire sur cette semaine (X04). Résultat : la carte dit « ✓ im Register … eingegangen », la recette passe dans la Statistik, mais la box LN de la semaine reste « OHNE RE » (le n°93 revient, sur les semaines closes). Dans l'autre sens (numéro retiré), le RE « X » reste posé sans aucune facture : la semaine affiche « RE komplett » sans facture. `propagateNr` (même écran) écarte, lui, les semaines abgerechnet : trois écritures du même acte, deux règles.
- fichier:ligne : App.jsx:17347-17355 (`setKasten`, sans garde abgerechnet) contre 17325 (`reSync` : `if(w0&&(abschluss&&abschluss[w0.tag]&&abschluss[w0.tag].abgerechnet))return;`) et 17145 (`propagateNr` filtre `abgerechnet`) ; geste Vorschlag 17472-17476.
- preuve : le commentaire X04 sur 17325 dit lui-même « LE MEME ACTE ECRIVAIT DEUX CHOSES SOUS DEUX VERROUS » — la correction a été posée sur `reSync` et pas sur `setKasten`, qui écrit la première des deux choses.
- plage M3 ? oui (W11).

### A3-app-T7-03 — Recette manuelle : « × » l'efface d'un seul toucher, et le Verlauf ne garde pas son montant
- gravité : moyenne
- geste : Administrator/GF → Kosten & Erlöse → Baustellen → « Manuell erfasst: Nr. … · 500,00 € · bezahlt » → petit « × ».
- attendu : une question avant d'effacer un montant saisi à la main (qu'aucun registre ne porte), et une trace qui garde le montant (leçon n°278 écrite au-dessus de `auditZuordnung` : « sans cet argument explicite, le journal note l'attribution et perd les euros »).
- obtenu : aucune `frage()`, aucun toast ; la recette disparaît de `state:finanzen`. La trace (`auditManuellWeg`) n'a que `{baustelle, nr}` (ou passe par `rechnungRepository.aufheben`, qui ne note pas non plus de montant) : après un toucher de trop, personne ne peut savoir quel montant était saisi.
- fichier:ligne : App.jsx:17484-17491 (le « × »), 17117-17125 (`auditManuellWeg(r,nr)` : `details:{baustelle:z.title,nr:clean(nr||"")}`), ln/rechnungRepository.js:354-375 (`aufheben` : pas de betrag).
- preuve : comparer avec `auditManuell` (17102-17113), qui note `betrag`. L'effacement est visible (la puce disparaît), d'où « moyenne » et pas MAJEUR.
- plage M3 ? oui (W11).

### A3-app-T7-04 — « → bezahlt / → offen » d'une recette manuelle déplace tout le montant sans aucune trace
- gravité : moyenne
- geste : Administrator/GF → Kosten & Erlöse → Baustellen → puce d'une recette manuelle → « → offen » (ou « → bezahlt »).
- attendu : l'acte se journalise, comme la saisie et le retrait de la même recette (n°278 : « c'est l'ACTE qui se raconte »).
- obtenu : `setFin` seul ; ni `logEreignis`, ni toast. Or seule une recette `bezahlt` compte comme Erlös (`lib/geld.js:429` : `eingNetto:r.bezahlt?(+r.betrag||0):0`) : un toucher retire ou ajoute tout le montant au chantier, à la Statistik et au Bericht, sans aucune ligne au Verlauf.
- fichier:ligne : App.jsx:17483 (`onClick={()=>setFin({...F,rechnungen:F.rechnungen.map(x=>x.id===m.id?{...x,bezahlt:!x.bezahlt}:x)})}`).
- preuve : extrait ci-dessus ; à côté, la saisie (16986-16993) et le « × » (17491) journalisent.
- plage M3 ? oui (W11).

### A3-app-T7-05 — « Zugang deaktiviert — im Verlauf dokumentiert » même quand le serveur répond que la trace n'a pas été écrite
- gravité : moyenne
- geste : Administrator/GF → Mein Konto → TEAM & ROLLEN → « Deaktivieren » sur un compte.
- attendu : « im Verlauf dokumentiert » seulement si la trace existe. Le serveur le dit : `setActive` répond `{ ok: true, spur: gespurt }`, `spur:false` quand `verlauf_anhaengen` a échoué.
- obtenu : `toggleActive` ignore la réponse de `callAdmin` et affiche toujours « im Verlauf dokumentiert ». Un retrait d'accès peut donc rester sans trace pendant que l'écran promet le contraire. (Aucun lecteur de `.spur` dans tout `src` hors Assistent.)
- fichier:ligne : App.jsx:17856-17866 (`await callAdmin({action:"setActive",…});` résultat jeté, puis le toast de 17863) ; serveur supabase/functions/admin-accounts/index.ts:1041-1043 (`return json({ ok: true, spur: gespurt })`), 532-545 (`spuren` rend false sur erreur).
- preuve : extraits ci-dessus ; la trace est côté serveur depuis AUD-D01-G1-009, le client n'a jamais été branché sur son verdict.
- plage M3 ? oui (W9 KontoView 17758–18129).

### A3-app-T7-06 — Zeit & Trend en mode « Woche » : la comparaison Vorjahresmonat met un chiffre de la SEMAINE contre un MOIS de l'an passé
- gravité : mineure
- geste : n'importe quel profil de Kosten & Erlöse → bouton « Woche » → onglet « Zeit & Trend ».
- attendu : pas de comparaison au mois de l'an passé en mode semaine (le Bericht a déjà cette garde, `mode!=="woche"`, A#33).
- obtenu : la ligne « Vorjahresmonat (November 2025): X eingegangen · n Rechnungen → ▼ Y » s'affiche, avec `sum.ein` = recettes de la semaine choisie et `vorjahr` calculé sur `selM` (le dernier mois choisi). L'écart Y est faux (ordre de grandeur ×4).
- fichier:ligne : App.jsx:17539 (aucune garde de mode), 17196-17201 (`vorjahr` sur `selM`), 17184 (`sum` sur `byTag`, donc sur `pe` = la période, ici la semaine).
- preuve : comparer avec 17248 (`if(vorjahr&&mode!=="woche")`) dans `bericht`.
- plage M3 ? oui (W11).

### A3-app-T7-07 — Textes du même écran qui ne disent pas la vérité
- gravité : mineure
- (a) le message d'en-tête dit « Tab „Daten“ → Register hochladen » et la Selbstkosten-Karte « Marge-Ziel im Tab Daten », mais l'onglet s'appelle « Stammdaten » (App.jsx:17258 `["daten","Stammdaten"]` contre 17279 et 17548). L'utilisateur cherche un onglet qui n'existe pas sous ce nom.
- (b) onglet Bericht en mode Woche : le titre de la carte dit « MONATSBERICHT <mois> » (17565) alors que le texte dessous dit « WOCHENBERICHT KW … » (17245).
- (c) « Vorjahresvergleich aus dem Register (Blatt 2025) » (17530) : l'année est écrite en dur, alors que la comparaison prend `+selM.slice(0,4)-1` (17198) ; faux dès qu'on regarde 2027.
- plage M3 ? oui (W11).

### A3-app-T7-08 — Pauschale du Kostenmodell : « × » l'efface d'un toucher, sans question ni trace
- gravité : mineure
- geste : Administrator/GF → Kosten & Erlöse → Stammdaten → Kostenmodell → « × » sur une ligne.
- obtenu : `setFin({...F,kostenmodell:F.kostenmodell.filter(...)})` sans `frage()`, sans toast, sans Verlauf. La Pauschale (coût réparti sur tous les Einsätze) disparaît des Selbstkosten et du Radar.
- fichier:ligne : App.jsx:17601.
- plage M3 ? oui (W11).

---

## lu
- App.jsx 17008–19529 en entier : FinanzenView 17008–17634, ZertPflege 17637–17667, demoAdmin 17668–17713, meldeZugangEntzug 17714–17752, KontoView 17758–18129, ShowroomView 18135–18483 (survolé : code mort), rechteGesten 18484–18494, 18495–19499 vides (Stammdaten déplacé, hors périmètre), MaGrosseWarnung 19500–19528.
- Lu hors plage pour comprendre : BstManuell App.jsx:16976–17007 ; setFin/setRechnreg/spiegelSchreiben App.jsx:1914–1987 ; branchement App.jsx:5894 ; admin-accounts/index.ts (setActive, delete, gardes master/PASSWORT_NUR_ADMIN_ROLLEN) ; StammdatenSchirm.jsx:215–292 (rechteSpur, rechteSetzen) ; lib/rechte.js schreibListeSetzen ; lib/roles.js schreibRollen ; ln/rechnungRepository.js aufheben ; ln/hooks.js setRechnung ; statistik/lohnPforte.js ; lib/geld.js:429.

## non lu
- Rien dans la plage. Les 1000 lignes vides 18495–19499 ont été vérifiées vides (awk sur les longueurs).

## déjà connu (pas re-déclaré)
- « Deaktivieren » part sans confirmation : t1/RAPPORT-m1-ba-08-admin-1111.md:94.
- ZertPflege « × » sur un Nachweis sans confirmation : t1/AUDIT-1111-transverse.md:972-976.
- ShowroomView n'est plus monté (code mort, aucun `<ShowroomView`) : T36-PLAN-1113.md:8, t2/partiels.md:86.
- Finanzen, deux sources d'heures (plan / Ist) : X17, t1/AUDIT-1111-transverse.md:217.
- `state:finanzen` lu par tous les profils Dispo : e20, t1/AUDIT-1111-serveur.md:69 (côté lecture ; T7-01 est le côté écriture).

## vu sans faute
- Finanzen : computeFuel (garde `darfSchreiben("kraftstoff")`), refus d'une facture stornierte (`setKasten` rend false, le champ revient), `propagateNr` (cibles choisies avant l'écriture, semaines abgerechnet écartées), trace de pose/retrait au Kasten (`auditZuordnung`), saisie manuelle avec montant au Verlauf, doublon refusé (`rechnungSchonErfasst`), Register : remplacement avec question (`registerErsatzFrage`), retrait avec mot « LÖSCHEN », factures non rattachées affichées (n°83), Gewinn/Marge lus dans la Statistik (n°6), « Ausgaben (real) » en lecture seule, liens vers les Abteilungen limités aux vues du profil, CSV sans Gewinn par personne.
- `updateWeek` remis à FinanzenView seulement si la carte `lo_setzen_nur_schreiber` est éteinte ou si le profil écrit plan/ln (App.jsx:5894).
- KontoView : invitation (rôle master offert seulement au master ; serveur : `rechte.write` pour poser/retirer master), « ✎ Rollen » (garde de soi : garder master/chefin ; état d'avant envoyé, 409 si périmé ; cloche par droit retiré), Reset du mot de passe (question, mot de passe montré une fois, jamais au Verlauf ; serveur : GF ne pose pas le mot de passe d'un compte chefin/lohn), Löschen (question + mot, jamais son propre compte, aussi gardé au serveur), Deaktivieren/Löschen préviennent la personne (`meldeZugangEntzug`, adresse `konto:<id>` seule), QM en lecture seule sans bouton, phrase « Noch keine Rollen-Zugänge » remplacée par l'erreur quand la liste n'a pas pu être lue, profil : nom/téléphone/anniversaire validés, photo effacée avec question, « Anzeige — Standard für alle » réservé à `anzeige.write`.
- demoAdmin : simulation seulement (mode démo), refus « konto_besteht » et limite d'envoi comme la vraie porte.
- rechteGesten : `rechtUmschalten` passe par `rechteSetzen` (garde `schreibRechteFehler`, master toujours ajouté) ; `rechteStandard` lit l'état courant (`schreibRollen(bereich,null)` rend la table live) et journalise avant → après, sans trace si rien ne change.
- MaGrosseWarnung : LN manquant hors jours d'absence approuvés ; Tankbeleg dû filtré sur la personne (maId, sinon nom) ; aucune somme montrée.


---

<!-- fiche A3-app-T8 -->

# A3-app-T8 — App du salarié (MA), App.jsx 19530–22520 (ee18deeb2c)

Audit seulement. Aucun fichier de l'app touché. Aucun banc créé (aucune faute MAJEUR prouvée).

Total : **0 MAJEUR**, **2 moyenne**, **2 mineure**.

Ce qui tourne vraiment en prod (vérifié dans le code) :
- `MQ2 = { stunden: true, plan: true }` (src/modules/maDesign2/mq.js:6) : l'onglet Plan rend `maDesign2/plan/Plan.jsx` ;
  App.jsx ne lui fournit que la LOGIQUE de MaPlan (20492–20783 : saveIst, antworte, wocheOk, upLn, total…).
  La branche JSX 20784–21218 de MaPlan et `MaStunden` (21221) sont du code mort.
- `MQ_PROFIL = true` (App.jsx:654) : `MaProfil` (21562), `MaUnterkunftPanel` (20087), `MaFahrgemeinschaftPanel` (20184)
  et la section visible de `MaFahrzeugPanel` ne sont jamais montés. Seule la feuille QR (`?fz=`) de MaFahrzeugPanel vit.
- `MaChat` (21385) : seulement si `localStorage["ma.team"] === "alt"` (repli manuel).
- `AntragModal` (21911) : vivant pour **Urlaub** seulement (krank, gespraech, sonstige, vorschuss passent par MaC2Antrag).
- MaPlan est porté par une autre fenêtre (M2.s-maplan37) : les fautes T8-01 et T8-02 sont DANS sa logique — à lui signaler.

## moyenne

### A3-app-T8-01 — Ist-Zeit refusée, re-saisie à l'identique : « Einsatzleitung prüft », mais rien n'est envoyé
- gravité : moyenne (texte trompeur sur ses heures ; rien n'est perdu, la valeur refusée reste refusée)
- geste exact : MA › Plan › Schicht passée dont l'Ist est « abgelehnt » › « Zeiten erfassen » (le champ s'ouvre
  PRÉ-REMPLI avec les heures refusées, Plan.jsx:538-539) › il ne change rien, parce qu'il pense avoir raison › « speichern ».
- attendu : soit l'Ist repart en contrôle (« offen », cloche à l'Einsatzleitung), soit l'écran dit qu'il faut changer
  les heures ou écrire à l'Einsatzleitung.
- obtenu : aucune écriture, aucun Verlauf, aucune cloche ; toast « Ist-Zeit gespeichert — Einsatzleitung prüft ».
  La pastille reste « abgelehnt ». Le MA croit sa contestation partie ; personne ne la reçoit.
- fichier:ligne : src/legacy/App.jsx:20584 (`st=(entschieden&&!neuerWert)?vorherIst.st:"offen"` → reste « abgelehnt ») ;
  :20606 (`meldung.neu` faux → pas de `setIst`, `r=null`) ; :20626 (toast « gespeichert — Einsatzleitung prüft » pour tout `st!=="ok"`).
  Bouton : src/modules/maDesign2/plan/Plan.jsx:709.
- preuve : `istMeldung` (durchfuehrung/differenz.js:127) rend `neu: !(altVon===von && altBis===bis)` → faux à valeurs égales.
  Rien n'est donc écrit ; le toast ne lit pas `meldung.neu`. (Même cas pour st « offen » : sans effet, pas de faute.)
- plage M3 ? non (logique de MaPlan, hors plan T36 ; porteur M2.s-maplan37).

### A3-app-T8-02 — Cloche « Plan senden » : « Bestätigen » confirme aussi les Schichten d'un jour d'absence accordée
- gravité : moyenne (état impossible ; effet paie non prouvé, voir preuve)
- geste exact : MA › cloche › avis « N Schichten, bitte bestätigen » (planStille.js:74-78 : l'avis porte TOUTES ses
  Schichten de la semaine) › « Bestätigen ». Cas réel : plan envoyé lundi, Krank/Urlaub accordé ensuite pour jeudi-vendredi,
  la Dispo n'a pas encore retiré les cases. L'avis reste ouvert (schichtenGlockenErledigen le garde tant qu'une Schicht est offen,
  et le Plan ne laisse pas répondre aux jours d'absence) — le MA est donc poussé vers la cloche.
- attendu : comme le Plan — un jour d'absence accordée ne se confirme pas (Plan.jsx:380/551 `antwortBar = !abw && …` ;
  App.jsx:20662 `useBestaetigung(week,name,{ausser:abwesendAm})`, AUD-D06-G2-007).
- obtenu : la cloche écrit `bestaetigt` pour jeudi et vendredi aussi. L'Einsatzplanung lit « bestätigt » un jour où il est absent.
- fichier:ligne : src/legacy/App.jsx:19849-19887 (`onEntscheidung`) — seule garde `selbstAntwortErlaubt` (:19861),
  aucune lecture de `abs`/`isAbsent` (pourtant calculé :19603). La porte `bestaetigungRepository.antwort`
  (bestaetigung/repository.js:164-235) ne juge pas l'absence non plus.
- preuve : lecture du code des deux chemins (Plan vs cloche). Effet paie : une Schicht confirmée « zählt » (woche.js:899,
  `NICHT_BESTAETIGT` sinon) et lib/lohn.js ne lit pas les absences ; mais le retenu D2 (konstatOffen, Schicht sans Ist)
  peut la retenir — l'effet sur le net n'est PAS prouvé ici, d'où « moyenne ».
- plage M3 ? oui (W17, MA 19530–20078).

## mineure

### A3-app-T8-03 — En-tête du Plan : les heures des jours d'absence comptent dans « N Einsätze · X h »
- gravité : mineure (affichage ; la paie ne lit pas ce compteur)
- geste : MA › Plan, semaine avec 2 jours d'Urlaub accordé dont les cases sont encore au plan.
- attendu : 3 Einsätze · 24:00 h (les cartes de ces jours disent « abwesend »).
- obtenu : 5 Einsätze · 40:00 h.
- fichier:ligne : src/legacy/App.jsx:20765 (`total` : `geplanteSchicht && (zaehlt || !istGeleistet)`, aucun `abwesendAm`) ;
  affiché Plan.jsx:175 (`geplantN` sans `abwesend` non plus, :158).
- preuve : lecture ; `upcoming` (:20766) écarte bien les absences, `total` non — deux règles côte à côte.
- plage M3 ? non (MaPlan, M2.s-maplan37).

### A3-app-T8-04 — Austritt : deux toasts « … geplante Schicht(en) betroffen » aux chiffres différents
- gravité : mineure (texte trompeur, cas rare : cases futures dans un mois déjà clos)
- geste : Stammdaten › Mitarbeiter entfernen (Austritt) quand des cases après aujourd'hui tombent dans un mois clos.
- attendu : un mot qui dit « N gardées (mois clos) » et « M libérées ».
- obtenu : « 2 geplante Schicht(en) betroffen — Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich. »
  puis « 5 geplante Schicht(en) betroffen ». La boîte de confirmation n'annonçait que les 5 ; les 2 gardées n'y figuraient pas.
- fichier:ligne : src/legacy/App.jsx:22279-22289 (`austrittGesperrteMelden`) ; appel StammdatenSchirm.jsx:409-475.
- preuve : lecture ; le commentaire 22219-22224 reconnaît qu'une phrase « … behalten » serait plus claire (routée, jamais faite).
- plage M3 ? non.

## Code mort (non compté, à savoir si un repli est rallumé)
- MaProfil `savePassword` (21651) : `const{error}=await supabase.auth.updateUser(...)` puis « Passwort geändert » sans lire `error`.
  Mort tant que `MQ_PROFIL=true` ; à corriger avant tout retour au repli (ou au déplacement W5).
- MaChat `sendDispo` (21405) : « gesendet » sans verdict d'écriture. Mort sauf `ma.team=alt`.
- MaFahrgemeinschaftPanel : « Kann nicht mitfahren » reste proposé après sa propre Absage (mort).

## lu
- 19530–20800 en entier (MA, MaUnterkunftPanel, MaFahrgemeinschaftPanel, MaFahrzeugPanel, logique de MaPlan).
- 21467–21561 (MaAntraege), 21869–22131 (FirstLogin, AntragModal), 22132–22520 (Monatssperre, austritt*, doppelteZeileInSchicht,
  planMonatsStopp, planHinweis*, maUnbestaetigteKarten, maSichtbareKarten, MaBestZaehler) en entier.
## non lu en détail (code mort en prod, survolé)
- 20801–21218 (JSX legacy de MaPlan, MQ2.plan=true), 21221–21384 (MaStunden), 21385–21466 (MaChat, repli), 21562–21868 (MaProfil).

## déjà connu (non redéclaré)
- A2-ma-09 LN limité à la semaine affichée (App.jsx:20521) ; A2-ma-19 saisie Ist fermée même refusée (:20582-20606) ;
  A2-ma-03 deux Vorschüsse le même jour (submit :19658) ; A2-ma-06 QR `?mat=` (:20044) ;
  SICHT-03 homonyme dans « meine Anträge » (:21477, interrupteur `ma:antraege_per_id`) ; BA01-APP-3 (Krank hors ligne, corrigé :19764) ;
  AB2-0 le MA ne relit ni sa panne ni sa demande de véhicule (MaFahrzeugPanel) ; VT #11 signalement UK sans trace (:20087).

## vu sans faute
- submit (dépôt d'Antrag) : nurLesen avant tout, forme de date, chevauchement avant le fichier, identité de brouillon stable,
  porte relue, refus = modal ouvert, « gesendet » seulement hors file.
- Cloche : Ablehnen à motif obligatoire, verrou rétroactif, quittance seulement par lui (maAnsichtLesequittung).
- Vue empruntée (viewAs) : nurLesen descend partout, adresse/historique non écrits, FirstLogin non ouvert, vœu d'anniversaire non écrit.
- saveIst sur mois clos : chemin Klärung (motif obligatoire) ; délai 800 ms → la porte zeitbefund (abschlussKontext) refuse derrière.
- antworte / wocheOk : verrou synchrone, porte « Plan senden » dans le geste.
- MaFahrzeugPanel (QR) : clé idempotente panne/demande, refus dit, rien sous nurLesen.
- AntragModal Urlaub : date illisible, bis < von, Urlaub passé confirmé, double envoi par ref, destinataires = antragZiel.
- MaAntraege : portes de dépôt inertes en Nur-Ansicht, liste de SES Anträge, réclamations LN à lui.
- Sakra-Zeiterfassung : antraege réduits à les siens (antraegeMaTeil), pas de taux horaires (saetzeCent non passé).
- useZentraleMonatssperre / zentralerMonatsStopp / planMonatsStopp / austrittMonatsKarte : une seule autorité (ersterGesperrterMonat).
- doppelteZeileInSchicht : id d'abord, nom par gleicherName ; vider ne se refuse pas.
- maSichtbareKarten : le filtre ne laisse jamais un plan vide.


---

<!-- fiche A3-app-T9 -->

# A3-app-T9 — src/lib/roles.js (en entier) + src/styles.js (vu par l'utilisateur)

Base : m1/a3-app-1113 = ee18deeb2c. Lecture seule. Aucun fichier de l'app modifié.
Outils jetables (scratchpad, pas dans le dépôt) : `scratchpad/t9-names.mjs` (appels réels de roles.js sous node),
`scratchpad/t9/{dump,parse,colors,contrast2,eff,colonly,who}.mjs` (la feuille `css` exportée par styles.js est évaluée
sous node — 2,68 Mo, 18 313 règles, postcss — puis contraste WCAG avec résolution des `var()` du :root et des
`color-mix()` srgb/oklab ; fond composé sur blanc ; dégradé = pire arrêt).

Compte : MAJEUR 0 · moyenne 1 · mineure 3. Aucun banc rouge (pas de MAJEUR).

---

### A3-app-T9-01 — Le coût du jour au Wochenplan : ce qu'il IGNORE est écrit en gris 2,2:1, en 10 px, et coupé
- gravité : moyenne
- geste exact : un profil qui voit les coûts dans l'Einsatztabelle (Planung, carte d'un bloc / d'un jour) lit la puce
  « 🧮 ca. 165,00 € » et, à côté, le complément « ohne Fahrzeuganteil, Unterkunft, Kraftstoff ».
- attendu : le complément reste LISIBLE — le commentaire de la feuille le dit lui-même (styles.js:356-358 : « Il DOIT
  rester lisible (c'est lui qui dit ce que le nombre ignore) »). Seuil 4,5:1 (texte normal).
- obtenu : `.wfakt .r{color:${C.slate2}…;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}` — #9AA0A8 sur le
  fond de la puce `C.lineSoft` #EEEAE1 = **2,20:1** (sur `.wfakt.warn` #F8EFD8 : 2,30 ; `.wfakt.gut` #E6F1EA : 2,28), taille
  `--fs-xxs` 10 px, et le texte est tronqué (nowrap + ellipsis) dans une colonne de jour étroite. La liste complète n'est que
  dans `title` (survol souris) : rien sur tablette. Le montant, lui, est bien lisible : on lit un coût qui a l'air complet.
  Même gris pour l'étiquette `.wfakt .k` (styles.js:352, « 💶 Team »).
- fichier:ligne : src/styles.js:352, 359-360 ; rendu App.jsx:10516-10518 (puce « Team €/h ») et App.jsx:10549-10553
  (`{k.fehlend.length>0&&<span className="r">{`${tt("ohne")} …`}</span>}`).
- preuve : aucune autre règle de la feuille ne repeint `.wfakt .r` (relevé de toutes les règles contenant « wfakt » :
  L270-283 de la feuille évaluée seulement) ; ratio calculé par `colors.mjs` (WCAG 2.x).
- plage M3 ? non (PlanEdit 6934-12331 est « hors train 37 » dans T36-PLAN).

### A3-app-T9-02 — La fiche de profil promet à la Geschäftsführung « voller Zugriff (wie Master) »
- gravité : mineure
- geste exact : écran « Profil wählen » (ProfilWahl), tuile « Geschäftsführung ».
- attendu : la phrase dit vrai, ou elle dit la limite.
- obtenu : `DROLE_DESC.chefin = "voller Zugriff (wie Master)"`. Depuis la décision du 27.10 (« La modification des droits
  … EXCLUSIVEMENT réservée à l'admin »), `darfRechteAendern` = `rechte.write`, standard `["master"]` (roles.js:1754) : la
  GF ne voit ni « SCHREIBRECHTE », ni « Alle Rechte », ni « Module je Profil » (StammdatenSchirm.jsx:1064, 1086, conditions
  `darfRechteRegeln`), et le serveur `rechte_setzen` la refuse. `diagnose` n'est pas dans `DISPO_ALLOW.chefin` (roles.js:223 ;
  App.jsx:5945 monte DiagnoseView pour master, ou qm en lecture). Le bloc n°304 (roles.js:788-827) avait rendu la phrase vraie
  pour Material-QR ; la décision du 27.10 l'a refaite fausse.
- fichier:ligne : src/lib/roles.js:62 (texte) ; affiché App.jsx:3556 (`{DROLE_DESC[d]&&<span className="pw-desc">…}`).
- preuve : lecture ; `node scratchpad/t9-names.mjs` : `istAdmin("chefin") === true` mais `darfRechteAendern` n'a que master.
- plage M3 ? non.

### A3-app-T9-03 — Un compte de fonction en deux mots signe un contrôle de document sous un « nom » qui est une fonction
- gravité : mineure
- geste exact : sur un compte partagé dont l'adresse est en deux mots (ex. inventés `dispo.nord@…`, `einsatzleitung.sued@…`,
  `buero.team@…`, sans nom de profil Dispo), la Verwaltung contrôle un document (VerwaltungBereich), ou Phase C fait signer.
- attendu : « jamais un rôle, jamais une adresse de fonction » (roles.js:114 et commentaires App.jsx:5246-5248, 6066-6069) ;
  partout ailleurs la maison dit « Gemeinsames Konto » pour ces comptes (`personName`). Sans nom, le contrôle reste non signé
  et l'écran le dit (VerwaltungBereich.jsx:3005-3010).
- obtenu : `unterzeichnerName` teste `istFunktionsWort(a)` sur le nom ENTIER, alors que `personName` teste aussi le premier
  mot (`istFunktionsAdresse`). Mesuré : `personName("dispo.nord@x.de") = "Gemeinsames Konto"`, mais
  `unterzeichnerName(...) = "Dispo Nord"` ; idem « Einsatzleitung Sued », « Buero Team », « Team Leiter », « Chef Einsatz ».
  La pièce porte une « signature » qui ne nomme personne et ressemble à un nom.
- fichier:ligne : src/lib/roles.js:115 (comparer roles.js:104 et 108) ; appelants App.jsx:5249 (PhaseCTor), 6017 (Projekte,
  `akteur`), 6070 (VerwaltungBereich `unterzeichner`).
- preuve : `node scratchpad/t9-names.mjs` (sortie : colonne 2 vs colonne 3).
- plage M3 ? non (Dispo 3983-6217 « hors train 37 »).

### A3-app-T9-04 — Textes d'information en gris #9AA0A8 (2,3 à 2,6:1) sans reprise plus loin dans la feuille
- gravité : mineure
- geste exact / obtenu (chacun vérifié : classe rendue sur un texte métier, aucune règle plus tardive ne la repeint) :
  - Lohn › Klärung : l'en-tête de chaque message, « an die Einsatzleitung · <heure> » et le NOM de qui a répondu + l'heure
    (`.klr-zeit`, styles.js:4483, 11 px) sur `.klr-dialog.frage` #F8EFD8 = 2,30:1, `.antwort` #F7F1E3 = 2,34:1
    (KlaerungTab.jsx:372, 378).
  - LN › Wochenbilanz bearbeiten : le MOTIF d'un champ verrouillé (« signé par le salarié »…) `.lnwb-grund` (styles.js:11653,
    11 px) = 2,64:1 sur blanc ; `.lnwb-leer` (11638) idem (LnwBearbeiten.jsx:229-254).
  - Cloche (NotificationCenter) : l'heure relative `.nc-zeit` (styles.js:2482) = 2,64:1 (NotificationCenter.jsx:262).
  - Kraftstoff Leitstand : date du Beleg / nombre de mesures / heure du message `.kf-item-d`, `.kf-bew-d`, `.kf-txmsg-d`
    (styles.js:2804, 2787, 3064, 10 px) = 2,64:1 sur blanc, 2,30 sur `.kf-txmsg.ma` #F8EFD8 (LeitstandBelege.jsx:300, 555, 624 ;
    TransaktionsChat.jsx:118).
- attendu : ≥ 4,5:1 (texte normal). Ailleurs la maison a déjà passé ces mêmes gris à `--tx-muted` (#5F6672, ≥ 4,8:1) :
  `.vlf-zeit` (feuille L6130), `.frei` (L1993), `.wm-more` (L2217), `.antrag-tl-schritt` (L6766), `.lnp-nr` (L26360) — ceux-ci sont
  donc VUS, JUSTES ; les quatre lignes ci-dessus sont restées en arrière.
- fichier:ligne : src/styles.js:4483, 11638, 11653, 2482, 2787, 2804, 3064.
- preuve : relevé `who.mjs <classe>` (toutes les règles de la feuille évaluée qui portent la classe) + ratio `colors.mjs`.
- plage M3 ? non (styles.js ; les écrans sont dans src/modules).

---

## Remarque de seuil (non comptée comme faute)
- `.topic-chip` (styles.js, feuille L1110) : blanc sur la teinte du sujet `TOPIC_C` (roles.js:1008), 9 px. Sujet « Lohn »
  #8F7434 = **4,45:1** (seuil 4,5) ; les cinq autres ≥ 4,75. Écart de 0,05 sur un mot répété à côté du fil : je ne le compte
  pas comme faute, je le signale. Rendu App.jsx:13824 (MsgsView, plage M3 W3 13650-13845 : oui) et App.jsx:21443.

## Hors fichier styles.js mais dans la feuille qu'il exporte (signalé, non audité à fond, pour la tranche qui tient src/styles/*)
- src/styles/ma-app.js : pastille non-lu `.maapp .mx-team .mx-ub` blanc sur #1FD66A = 1,93:1 ; `.mx-tseg button[aria-pressed=true]`
  et `.mx-einr` blanc sur #19BA88→#099274 = 2,49:1 (pire arrêt).
- src/styles/team.js : boutons primaires `.teamapp .btn.pri`, `.fab`, `.sendc`, `.sh-go`… blanc sur mix or/ambre = 3,57:1.
- src/styles/modulPremium.js / lnModul.js : compteurs `.mod-bereich-zahl`, `.ln-bereich-zahl` blanc 9 px sur #C9A44C = 2,36:1.
(Ces règles vivent hors de src/styles.js ; je ne les ai pas suivies jusqu'au JSX.)

## Déjà connu (non redéclaré)
- `ROLE_TOPICS[drole]?themenVon(drole):Object.keys(TOPICS)` (App.jsx:4333) — un drole inconnu reçoit les 6 sujets : t1
  AUDIT-1111-transverse.md:119.
- `hatRecht` sans profil toujours faux, miroir `state:verwaltung`, `sonder.verdienst_eigen` mort, standard du code ≠ prod (QM),
  mémoire des refus, « Kein » sur domaine partagé : t2/droits.md fiches 01-06.
- `stammGruppeDarf` : le domaine « plan » ouvre « stamm »/« mitarbeiter » à l'Einsatzleitung — porté par l'interrupteur
  `stammdaten.schreiben_ohne_plan` (U-ROLES 11.11, roles.js:964, docs/schalter/stammdaten-schreiben-ohne-plan.md).
- DROLE_DESC.statistiker « Gewinn-Cockpit » : corrigé (t1 transverse:359).

## Lu
- src/lib/roles.js : l.1-1901 en entier (y compris la table relue : DISPO_ALLOW, DROLE_START, BILANZ_SECS, ROLE_TOPICS,
  SCHREIB_BEREICHE, schreibRollen/unentziehbar/schreibRechteFehler).
- src/styles.js : pas lu ligne à ligne (consigne) ; la feuille `css` évaluée en entier par script (18 313 règles), puis à la
  main : les 43 couples couleur/fond opaques < 4,5 (clair), les 7 < 4,5 en sombre (tous sur fond translucide, non concluants),
  les 104 règles « couleur seule » < 3:1 sur blanc (hors barre latérale/en-têtes sombres), font-size:0 (5), visibility:hidden (3),
  opacity:0 (19), color:transparent (3), opacité < 0,55 (17), ellipsis/nowrap sur classes de montants/motifs, styles :disabled
  des 25 classes de bouton les plus employées.
- Suivi des appelants (grep src) : DROLE_DESC, istAdmin, unterzeichnerName, personName, darfRechteAendern, ROLE_TOPICS,
  themenVon, bilanzAbschnitte, TOPIC_C, startAnsicht, metierAnsicht (0 appelant).
## Non lu
- src/styles/*.js (autres feuilles) au-delà des quelques couples cités plus haut. Mode sombre : seulement les règles qui
  portent couleur ET fond opaque dans la même règle.

## Vu sans faute
- roles.js : `istProfil`/`ansichtenVon` (jamais un héritage d'Object, menu vivant + « Mein Konto » toujours là), `profileMitAnsicht`
  (matrice vivante), `startAnsicht` (Lage d'abord, jamais un écran hors menu, KEIN_PROFIL → konto), `droleListe` (repli
  KEIN_PROFIL, jamais master), `maAnsichtAustritt` / `maAnsichtLesequittung` / `maAnsichtSchreibrecht` (vue empruntée = lecture),
  `dispoEintragFaellig` (pas de ping-pong entre sessions), `personName` / `dispoVorname` (jamais l'e-mail ni un rôle),
  `bilanzAbschnitte` (bloc 04 € seulement master/chefin/statistiker/kraftstoff/fuhrpark ; mesuré pour les 15 profils),
  `themenVon` (sujet `lohn` : master/chefin/teamleiter/lohn = migration 20261028030000 l.377), `siehtLohnJePerson`,
  `fichenServerLesbar` (union des rôles), `einladeRollen`, `darfDokumentRegel`, `darfBetriebsregeln`, `schreibRechteFehler`
  (les trois cas où la saisie serait ignorée sont refusés), DROLE_IC (15 icônes distinctes), G40 (plus de `lohnauto` pour
  l'Einsatzleitung, code = migration 20261109110000), `diagnose` pour qm monté en lecture seule (App.jsx:5945).
- styles.js : `.datum-feld` / `.monat-feld` (texte transparent = sur-couche voulue, la date est affichée par `.datum-anzeige`),
  `.nwahl-liste` (cachée jusqu'à la mesure), infobulles ⓘ `.ckl-info`/`.kvb-info`/`.bk-info` (texte en taille 0 mais rendu par
  `data-info` au survol/focus, éléments `tabIndex=0` : décision Wortlaut 311), `.edp-del` désactivé sans style mais bandeau
  « Nur lesen » au-dessus (App.jsx:14071), `.btn-prim` (encre sur or : 5,3:1 au milieu du dégradé), `.geld-hero` (fond final
  navy), `.mc-sakra.self` dans la carte MA (repeint L27647), `.mini.danger` (fond sombre .mini), puces d'état `.wchip.*`,
  `.hint`, `.kf-chip.grau` (≥ 4,8:1), `.tchip-n` (blanc sur #8E2A2A).


---

<!-- fiche A3-app-T10 -->

# A3-app-T10 — les 4 manques du 1er tour (lohn lnOptimierung, kraftstoff belegPruefen serveur, fuhrpark mois clos, dispoteam 11 chemins)

Base : ee18deeb2c, lecture seule. Textes d'origine des manques :
- (a) AUDIT-1111-lohn.md:112 « lnOptimierung.js … montants dès le 01.12 ; 2 bancs … Risque ÉLEVÉ » et :119 « lohnMonatAltRechner / einsaetzeAlteRegel : 0 banc » ; :120 « AzkModusJeMa, VmaAussendienstFeld, AussendienstKnopf : 0 banc ».
- (b) AUDIT-1111-flotte.md:79 « Kraftstoff serveur : aucun banc pglite pour belegPruefen … ».
- (c) AUDIT-1111-flotte.md:72 « Fuhrpark, mois clos et répartition des coûts : kostenAnteil recalculé en direct … Aucun monatsWache sur les périodes » (+ :22 « aucun verrou de mois clos serveur »).
- (d) AUDIT-1111-komm.md §4, les 8 lignes « dispoteam … » = 11 chemins (weiterSenden / korrigieren, terminZusagen / anheften, markAlleGelesen / markGelesen comptés à part).

Bilan : 1 MAJEUR, 3 moyennes, 4 mineures.

---

## (a) lohn — lnOptimierung

### A3-app-T10-01 — Le bouton « Außendienst » du Nachweis change le VMA d'un jour dans un mois clos
- gravité : MAJEUR (une donnée de paie d'un mois déjà payé change sans rien dire ; latent jusqu'à la clôture de décembre 2026, car le bouton n'existe qu'à partir du 01.12.2026)
- geste : Lohnbuchhaltung, Lohn (automatisch) › Nachweis, un Mitarbeiter, un mois clos (par ex. 12/2026 après la clôture), clic sur « Außendienst » d'une ligne 999 ou Büro.
- attendu : refus « Monat … ist geschlossen » (comme les autres portes AZK du même écran, cf. L23 corrigée sur ba-03).
- obtenu : `sd.aussendienst[maId]` bascule, toast « als Außendienst markiert ». Le VMA du jour passe à 8 € Außendienst au lieu du VMA chantier (ou l'inverse), dans le Nachweis, le Lohn-Monat (lohn/logic.js:391), le Büro-Lohn et DATEV (bueroAussendienst.js:27-35). La photo de clôture ne garde que les totaux : le Nachweis réimprimé ne dit plus ce qui a été payé.
- fichier:ligne : src/modules/lohn/components/nachweis/AussendienstKnopf.jsx:24-28 (umschalten → setStammdaten, aucune lecture du Monatsabschluss) ; monté par NachweisTab.jsx:403, setStammdaten passé par LohnBereich.jsx:2792.
- preuve : le fichier n'importe ni abschluss ni `monatVerriegelt` ; NachweisTab.jsx n'a aucune garde de mois (grep geschlossen/monatZu/abschluss : 0). Droit : seuls master/chefin/lohn voient l'onglet (NUR_SUIVI_ROLLEN qm/einsatzleiter n'ont pas « Nachweis »), donc pas de droit trop large.
- banc : src/__tests__/audit3-1113/a3-app/A3-app-T10-01-aussendienst-monat-zu.rouge.test.jsx (rendu SSR du bouton + garde cherchée dans le code)
- plage M3 ? non (module lohn)

### A3-app-T10-02 — Le taux « VMA Außendienst » et le mode « AZK-Aufbau je Mitarbeiter » se changent sans date d'effet : ils réécrivent les mois clos
- gravité : moyenne (latent jusqu'à janvier 2027 ; paie des mois clos recalculée, total de la photo intact)
- geste : Lohnbuchhaltung, Lohn › Konditionen › « Satz je Außendienst-Tag (€) » de 8 à 10 en mars 2027 ; ou Lohn › AZK-Einstellungen › « AZK-Aufbau je Mitarbeiter » : Vortragen → Auszahlen.
- attendu : le changement vaut à partir d'une date (comme les Stundensätze « gültig ab », W3f, et les AZK-Einstellungen datées), ou il est refusé pour un mois clos.
- obtenu : `sd.vmaAussendienstEur` / `sd.azkModus[maId]` sont lus sans date (`vmaAussendienstEur(sd)`, `azkModusVon(sd, ma)`) pour TOUS les mois ≥ 12/2026. Décembre et les mois suivants déjà clos sont recalculés avec le nouveau taux / le nouveau mode (le Vorschlag d'auszahlen change, donc `neu` et la chaîne du mois ouvert). Le texte « Gilt ab 01.12.2026 … » laisse croire à une date d'effet.
- fichier:ligne : src/lib/lnOptimierung.js:206-219 (taux), :75-92 (mode) ; écrans VmaAussendienstFeld.jsx:23-27, AzkModusJeMa.jsx:21-28 (setStammdaten direct, aucune garde de mois).
- preuve : LohnBereich.jsx:1954-1958 dit lui-même pour les taux : « SANS date d'effet : un taux changé le 3 changeait aussi le mois d'avant pour qui le rejouait. Le Schreibpfad est retiré ». Même motif ici, encore ouvert. Famille de A3-app-T5-02 (Zusatz global), autre champ.
- plage M3 ? non

Vu sans faute dans (a) :
- `lnOptGilt` / `lnTag` / `lnOptAb` (date illisible = ancienne règle ; « aus » = 9999-12-31) ;
- `minijobDeckeln` : chaque heure déplacée revient au compte (`neu` et `bezahlbar` montent d'autant), l'ordre ausgezahlt → abbauBezahlt → aufbau est respecté, et `nichtEinbehalten` reste cohérent ; le seul appel est nachweis.js:671, après azkFolgemonat ;
- `zuschlagStundenOpt` (NZ_MAX_6H est à false ; FZ ganze Schicht selon la décision ⑤, T47 rend `alt`) ;
- `werkstudentOhneZulagen`, `vmaAussendienstEurSetzen` (0–100, vide = standard), `aussendienstUmschalten` (« immer » → null, rien), `vmaAussendienstZeilen` / `vmaAussendienstBueroZeilen` (une fois par jour ; remplace le VMA chantier, comme l'a décidé le propriétaire) ;
- `lohnMonatQuelle.js` en entier : `einsaetzeAlteRegel` (ne touche que le Netto égal au plan), `lohnMonatAltRechner` (mêmes sources que l'écran, sous `mitPausenregelAb(sdAlt)`), `lohnAusgleichBauer`.
- Piste non prouvée, donc non notée : un Büro-MA qui aurait le même jour une saisie Büro validée ET un Einsatz chantier 999, jour marqué, pourrait toucher deux VMA Außendienst (bueroAussendienstDazu et logic.js:391 ne se voient pas l'un l'autre). Le Nachweis, lui, garde « nie doppelt ». Je n'ai pas pu établir qu'un même homme passe dans les deux calculs.

## (b) kraftstoff — belegPruefen côté serveur

Lu : repository.js:1776-1855 (`belegPruefen`), :2900-2912 (double écriture), :263-355 (`entscheidungsRechtFehler`, `monatsTor`) ; migrations 20260717200002 (RPC `tankbeleg_pruefen`, l.497-600), 20261016090000 (matrice d'écriture fuelreq), 20261027050000 (`app_state_teilrecht` : kraftstoff « frei », lohn_abzuege/dateien/plan bornés), 20261107152700 (trg_17), 20261107152900 (d6), 20261111429400 (W-04, AUS), 20261031190000 (schreib_zeile fuelreq). Aucune edge function (supabase/functions : admin-accounts, assistent-ki, backfill, kartenlink, konfig, notify, push-dispatch) ne touche aux Belege.

Constat serveur : la Prüfung est une écriture KV de `state:fuelreq` par le domaine kraftstoff, qui est « frei » au serveur (050000) et exempté de trg_17. Le serveur ne vérifie ni le mois clos, ni le montant négatif, ni `delta = neu − verbucht`. Toutes ces gardes sont côté client (repository.js:1795-1816). Les autres domaines sont bien bornés. La règle MA (W-04) est déjà connue (interrupteur AUS).

### A3-app-T10-03 — Le verrou du mois clos de Kraftstoff (et de Fuhrpark) laisse passer quand le Monatsabschluss n'a pas pu être lu
- gravité : moyenne
- geste : Kraftstoff-Manager, Leitstand › Belege › Prüfung (et toutes les portes `monatsTor`, 28 appels : annehmen, freigabeKorrigieren, lohnabzug…) ; Fuhrpark : Kfz-Kosten, Ereignis, Versicherung, Panne (`monatsWache`). La lecture de `state:monatsabschluss` tombe (hors ligne sans miroir, panne).
- attendu : décision (b) du coordinateur (abschluss/monatUnlesbar.js:1-16) : « un mois qu'on n'a pas pu lire n'est pas un mois ouvert » ; on demande le motif ou on refuse avec « nicht lesbar … wie geschlossen behandelt ».
- obtenu : `abschlussRepository.istGeschlossen` lit par `sGet(ABSCHLUSS_KEY, {})`, qui ne rejette jamais et rend `{}` → `false`. La Prüfung d'un Beleg d'un mois clos passe et rebooke une « korrektur » sur le Kraftstoff-Konto. Le serveur n'a aucun verrou de mois pour cette part (seules les lohnabzuege l'ont, d6), donc rien ne rattrape.
- fichier:ligne : src/modules/kraftstoff/repository.js:348-355 ; src/modules/fuhrpark/repository.js:144-151 (le commentaire :140-143 le revendique : « un magasin muet ne deviennent JAMAIS un refus ») ; abschluss/repository.js:184-187, :395-398.
- preuve : la décision (b) n'a été appliquée qu'à durchfuehrung, zeitbefund et ln dossier (monatUnlesbar.js:5-6) ; `monatSicherGelesen()` n'est appelé ni par kraftstoff ni par fuhrpark (grep).
- plage M3 ? non

Vu, latent (aucun utilisateur ne l'atteint) : la RPC `tankbeleg_pruefen` (20260717200002:502-600) ne suit plus le client. Base = `betrag_gesendet` au lieu de `belegBasis` (ausgezahlt) ; pas de « Vorschuss tranché → rien rebooké » (K02/K03) ; pas de verrou de mois ; pas de refus d'un montant négatif ; une 2e cloche au MA. Elle ne part qu'en double écriture (`dualSchreiben()` = `localStorage v2:write_to === "tables"`, storage.js:1810-1815), et l'app ne lit pas les tables `tankbelege` / `ma_konto_bewegungen` (seul l'uuid y est cherché, repository.js:2649). À reprendre avant toute bascule vers les tables.

## (c) fuhrpark — écrire dans un mois clos depuis les écrans flotte

Lu en entier : fuhrpark/repository.js:140-1060, :1267-1530 (toutes les portes), kostenAnteil.js, FuhrparkBereich.jsx:699-870 (ZuordnungKarte) ; consommateurs statistik/firmenkosten.js:170-190, dokumentation/repository.js:794.

Ce qui se passe, porte par porte :
- refusé (client seul, « Monat … ist geschlossen ») : Ereignis speichern / ändern / löschen, Kfz-Kosten erfassen / ändern / löschen, Versicherung speichern / ändern / löschen, Panne melden / Status, Protokoll-Widerruf (:604-1051, :1396-1399, :1468, :1526) ; mais la lecture tombée = ouvert (T10-03) ;
- non gardé : Zuordnung (sofort, Periode, Periode bearbeiten, Periode löschen), Fahrzeug löschen, Einstellungen Verbrauch, Führerschein ;
- serveur : aucun verrou de mois sur `state:fuhrpark` (déjà dit, flotte:22).

### A3-app-T10-04 — Modifier ou supprimer une période de conducteur, ou supprimer un véhicule, redistribue les coûts d'un mois clos entre chantiers
- gravité : moyenne (Statistik / Rentabilität par Baustelle d'un mois payé faussée ; total du mois inchangé)
- geste : Fuhrpark-Manager, Fuhrpark › Zuordnung, ✎ sur une période de janvier (mois clos), on change von/bis, ou 🗑 avec motif ; ou Fuhrpark › Fahrzeug löschen d'un véhicule vendu.
- attendu : les Kfz-Kosten de janvier « ne bougent plus » une fois le mois clos (c'est la raison de `monatsWache`, :138-143). Changer qui tenait la voiture en janvier devrait être refusé, ou au moins dit.
- obtenu : `fahrzeugTageImMonat` (kostenAnteil.js:88-131) recalcule en direct les jours du véhicule à partir des `zuordnungen` (jours « geplant ») et du conducteur de chaque jour (`fahrzeugFuerMitarbeiterAm`, à défaut le conducteur ACTUEL `spiegel`). Le Leasing / la réparation de janvier passe d'un chantier à l'autre, ou vers l'Umlage. Supprimer le véhicule retire toutes ses périodes (`zuordnungen.filter(z => z.fahrzeugId !== id)`, repository.js:952) alors que ses coûts restent (F1-2) : toute la part chantier de ses mois clos retombe dans l'Umlage. Aucun avertissement à l'écran.
- fichier:ligne : src/modules/fuhrpark/repository.js:470-523 (`zuordnungPeriodeBearbeiten`), :525-555 (`…Loeschen`), :389-468 (`…Speichern`, période passée), :922-1012 (`loeschen`) ; src/modules/fuhrpark/kostenAnteil.js:96-118 ; lu par statistik/firmenkosten.js:180 et dokumentation/repository.js:794.
- preuve : aucune de ces quatre portes n'appelle `monatsWache` (grep : 10 appels, tous sur Ereignis/Kosten/Versicherung/Panne) ; ZuordnungKarte (FuhrparkBereich.jsx:800-865) ne vérifie que le TÜV (`fahrzeugNutzungssperre`). La photo de clôture ne fige que `rentabilitaet.summe` (abschluss/logic.js:331-336, « PAR BAUSTELLE : PAS AJOUTÉ »).
- plage M3 ? non

## (d) dispoteam — les 11 chemins « non couverts » (AUDIT-1111-komm.md §4)

Lu : gruppeSpeicher.js, kontenLeser.js, gruppe.js:230-240, kommServer.js:150-247, komm/postfachAktionen.js, komm/weiterleiten.js, komm/WeiterleitenDialog.jsx, komm/MaFaden.jsx, komm/KommRubriken.jsx:45-60, komm/KommTeam.jsx:540-560, 680-720, 790-1110, 1210-1235, logic.js:50-70, 270-304, 476-502, 640-660, kommAnsicht.js:338 (erinnerungAb), App.jsx:1914-1922, 1965, 6136 ; migrations 20261108240000 (anheften), 20261108240400 (Termine), 20261108270100 / 270700 (Check-in), 20261111423420 (dispo_nachricht_senden), 20261108210000 (sonder.aufgabe_geben).

1. **gruppeLaden en vol puis gruppeLeeren** : CONFIRMÉ, voir T10-05.
2. **kontenLeser.dispoKontenLesen en erreur** : CONFIRMÉ, voir T10-06.
3. **weiterSenden : nouvel id à chaque essai** : CONFIRMÉ, voir T10-07 (pire que noté : même sans réponse perdue).
4. **postfachAktionen.korrigieren : nouvel id à chaque essai** : CONFIRMÉ, mineur, fusionné dans T10-07. Le serveur rend l'idempotence sur `p_id` (270100:337-341). Un nouvel essai porte un nouvel id (postfachAktionen.js:54), et « Keine Änderung » (:356) ne compare qu'à la valeur EFFECTIVE, pas au Vorschlag ouvert. Résultat : deux Vorschläge identiques « zu prüfen » et deux cloches à chaque Prüfer.
5. **MaFaden.senden** : la partie « la cloche part même si l'écriture échoue » est CORRIGÉE (PR-dispo-c-07 : `ok === false` → pas de cloche, MaFaden.jsx:35-44 ; App.jsx:1965 rend le verdict). Il reste un défaut voisin, voir T10-08.
6. **kommServer.terminZusagen sans garde nurLesen** : vu sans faute serveur. `dispo_chat_termin_zusagen` exige d'être membre du fil (240400:320-325). La garde nurLesen client est morte (chemin 8), mais Nur-Ansicht ne change pas l'identité au serveur : il n'y a rien de plus à refuser au serveur.
7. **kommServer.anheften** : vu sans faute serveur (`_dispo_anheften` : membre + `hat_recht_fuer('schreiben.chat_anheften')`, 240000:151-155 ; max 3 sous verrou consultatif). Le client montre le geste seulement avec le même droit (KommTeam.jsx:936).
8. **App.jsx:6136 ne passe pas nurLesen à TeamChat** : TOUJOURS PRÉSENT sur ee18 (aucun `nurLesen` dans App.jsx:6136-6140). Déjà connu (porteur A.chef-uniques), non redéclaré.
9. **erinnerungAb("Heute") sans heure** : comportement confirmé (kommAnsicht.js:338 : heure par défaut 08:00 ; seul « Freitag » passe à la semaine suivante). Une Erinnerung « Heute » posée à 15:00 sonne tout de suite. C'est toujours « à trancher » (que veut dire « heute » sans heure ?) : pas une faute prouvée.
10. **KommTeam DM : « Aufgabe » proposée à tout profil / AUFGABE_GEBER** : CONFIRMÉ, voir T10-09.
11. **markAlleGelesen (KommRubriken.jsx:56) et markGelesen (KommTeam.jsx:1107)** sans garde nurLesen : TOUJOURS PRÉSENT. `MitteilungenPanel` ne reçoit même pas `nurLesen`. Latent tant que le chemin 8 n'est pas corrigé ; à faire avec lui. Connu, non redéclaré.

### A3-app-T10-05 — Après une déconnexion, le groupe « Dispo » du compte précédent revient dans l'onglet
- gravité : mineure
- geste : profil Dispo A ouvre Team (lecture du groupe en cours, réseau lent) et se déconnecte. Profil B se connecte dans le même onglet, puis sa propre lecture échoue.
- attendu : B ne voit jamais le groupe lu par A.
- obtenu : `gruppeLeeren` remet `LEER`, mais la promesse en vol de A appelle ensuite `gruppeSetzen(r)` → le groupe de A, `bereit: true`. Si la lecture de B échoue, la garde D3 (« ein LESEFEHLER leert nicht, was der Tab schon hat », :35) GARDE le groupe de A à l'écran pour B. Dans la même promesse, le `vermerken` « zugestellt » de A peut partir après le changement de session.
- fichier:ligne : src/modules/dispoteam/gruppeSpeicher.js:22, :28-44 (pas de jeton de session ni de génération vérifiés après `await`)
- preuve : `kontext` est remis à null mais n'est pas relu après `await dispoGruppeRepository.lesen(...)` ; `setzen` ne compare rien à l'identité.
- plage M3 ? non

### A3-app-T10-06 — Lecture des comptes tombée : les collègues désactivés redeviennent « im Team » et joignables, sans rien dire
- gravité : mineure
- geste : Dispo, Team ; la RPC `dispo_team_konten` échoue.
- attendu : kontenLeser.js:5-7 : « das Fenster zeigt das Register wie bisher und sagt es klein dazu ».
- obtenu : KommTeam.jsx:542 ne garde que `r.konten` (null) et jette `grund`. `teamGruppen` prend alors `aktiv = null` → `weg()` toujours faux (logic.js:271-273) : un compte désactivé apparaît dans « Team » ou « Online », on peut lui écrire et lui donner une Aufgabe. `dispo_nachricht_senden` ne vérifie que « Kein Empfänger » (423420:139). Aucun texte ne signale la lecture manquée (seul l'ancien DispoTeamPanel.jsx:645 gardait le motif).
- fichier:ligne : src/modules/dispoteam/komm/KommTeam.jsx:541-542, :559 ; src/modules/dispoteam/logic.js:271-276
- plage M3 ? non

### A3-app-T10-07 — « Weiterleiten » à plusieurs chats : l'échec partiel ne dit pas lesquels, le renvoi double les autres (même chose pour « Check-in korrigieren »)
- gravité : mineure
- geste : Dispo, une bulle › Weiterleiten, 3 chats cochés › Senden ; un envoi échoue (ou sa réponse se perd).
- attendu : on sait quels chats ont reçu le message ; un renvoi ne double rien.
- obtenu : le toast dit « Nicht an alle Chats weitergeleitet (2/3) », sans les nommer, et la fenêtre se ferme (WeiterleitenDialog.jsx:16). Pour renvoyer, il faut rouvrir et recocher : les 2 chats déjà servis reçoivent le message une 2e fois. Chaque essai porte un nouvel id (`neueId()`, `neueAlleId()`, `neueGruppenNachrichtId()`), donc le serveur ne peut pas dédoublonner. Chemin 4 (korrigieren) : même effet, deux Vorschläge et deux cloches.
- fichier:ligne : src/modules/dispoteam/komm/KommTeam.jsx:914-932 ; komm/postfachAktionen.js:54, :63
- plage M3 ? non

### A3-app-T10-08 — Message au Mitarbeiter refusé : la bulle reste affichée, puis part sans cloche à l'écriture suivante
- gravité : mineure
- geste : Dispo, Team › fil d'un Mitarbeiter, Senden ; l'écriture de `state:msgs` échoue (erreur réseau, pas une collision).
- attendu : la bulle disparaît ou se marque « nicht gesendet » ; le texte reste pour renvoyer (ce que dit PR-dispo-c-07).
- obtenu : App.jsx:1965 pose l'état optimiste (`frischerWert` + `setMsgsS(n)`) AVANT l'écriture, et ne le défait jamais en cas d'échec (seul `zeigen` change l'état, et seulement en cas de succès). La bulle reste dans le fil ET le texte reste dans le champ. Si l'on renvoie, le message apparaît deux fois. Sinon, la prochaine écriture de `state:msgs` (un fil ouvert marqué lu, MaFaden.jsx:29, part de `frisch.current.msgs`) enregistre le message fantôme sans cloche au Mitarbeiter.
- fichier:ligne : src/legacy/App.jsx:1965 ; src/modules/dispoteam/komm/MaFaden.jsx:35-44
- preuve : `frischerWert` (lib/bugs947/frischerWert.js:40-46) écrit `halter[feld]` ; sur échec, `spiegelSchreiben` (App.jsx:1916) ne relit (`frischLesen`) que pour un refus de droit (`istVerweigert`), pas pour une erreur réseau.
- plage M3 ? à vérifier (App.jsx:1965 : ligne d'état de l'App, hors des plages W du plan T36 lues)

### A3-app-T10-09 — « Aufgabe geben » : le client suit une liste fixe, le serveur le droit réglable
- gravité : mineure
- geste : (1) un profil Dispo sans le droit (Einsatzleiter, Statistiker…) ouvre un DM : « Aufgabe » est proposée, il l'écrit, Senden → refus serveur 42501 en toast. (2) L'admin donne `sonder.aufgabe_geben` à un autre profil dans la matrice (Rechte, groupe Kommunikation) : ce profil envoie une Aufgabe, le serveur l'accepte, mais le destinataire voit une simple Nachricht et aucun todo n'est créé. L'expéditeur croit avoir donné une tâche.
- attendu : le bouton suit le droit (`darfAufgabeGebenRecht`, roles.js:1754, qui existe déjà) ; une Aufgabe acceptée par le serveur est une Aufgabe chez le destinataire.
- obtenu : en DM, `arten` = toutes les sortes (KommTeam.jsx:689, sans `composerArten`) ; à la lecture, `anzeigeArt` et `nachrichtAlsAufgabe` jugent par `AUFGABE_GEBER` = chefin/teamleiter/master figé (logic.js:55, :482, :498-501, :649).
- preuve : roles.js:1754, en commentaire : « le client Dispo … n'est pas encore branché ; le serveur juge » ; serveur 423420:128-133.
- plage M3 ? non

---

## Déjà connu (non redéclaré)
- W-04 (règle MA sur les Geldfelder, 429400 AUS) ; W-01 (d6, mauvais mois) ; L23 (AZK Vormonat sans garde de mois clos, correction sur ba-03, pas dans ee18) ; L21 (réglages Lohn « ok » sans écriture, 429600) ;
- flotte §1 : aucun verrou de mois clos serveur sur `state:fuhrpark` ;
- komm §4 chemins 8 et 11 (nurLesen non passé à TeamChat ; markAlleGelesen / markGelesen sans garde), porteur A.chef-uniques ;
- D1, D2, D3 (komm).

## Lu
- src/lib/lnOptimierung.js (en entier), lnAbgleich.js:50-161 ; src/modules/lohn/lohnMonatQuelle.js (en entier), azkFolgemonat.js (en entier), bueroAussendienst.js (en entier), buero.js:934-954, nachweis.js:671, logic.js:391 ; composants AussendienstKnopf, VmaAussendienstFeld, AzkModusJeMa (en entier), NachweisTab.jsx:1-200, :403, LohnBereich.jsx:1918-1976, 2300-2332, 2610-2642, 2740-2804 ; lohn/rechte.js:91 ; roles.js (vues lohnauto).
- kraftstoff/repository.js:263-355, 1776-1900, 2880-2912 ; storage.js:1810-1815 ; abschluss/repository.js:184-187, 395-407 ; abschluss/monatUnlesbar.js ; migrations listées en (b).
- fuhrpark/repository.js:140-1060, 1388-1530 ; kostenAnteil.js (en entier) ; FuhrparkBereich.jsx:699-870, 2225-2233 ; abschluss/logic.js:221-340 ; statistik/firmenkosten.js:170-190.
- dispoteam : fichiers et migrations listés en (d).

## Non lu
- kraftstoff/repository.js en dehors des plages citées (l'annehmen complet, belegErgaenzen) : déjà lus au 1er tour ;
- fuhrpark/logic.js (1765 lignes) : seul `fahrzeugFuerMitarbeiterAm` a été suivi, par son appel ;
- lohn/lohnAusgleich.js (`ausgleichKette`) : suivi seulement par son appel.

## Vu sans faute (écrans / gestes / droits)
- droits des boutons Lohn Außendienst / VMA / AZK-Modus (master, chefin, lohn ; AzkModusJeMa `darfSchreiben("lohn")`) ;
- serveur `state:fuelreq` : parts bornées pour lohn_abzuege, dateien, plan ; trg_17 ; 429400 (sous EIN) ;
- Fuhrpark : les 10 portes `monatsWache` refusent avec un texte juste ;
- dispoteam : anheften, terminZusagen (serveur), MaFaden sans cloche si refus, dispo_nachricht_senden (droit Aufgabe au serveur).
