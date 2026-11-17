# R9 · VAGUE 2 — résultat au STAGING (sbiwnyrmfroabvnbjslj), 17.11.2026

Exécuté par M6 (agent), code déployé 4ed30914fe (worktree détaché, rien commité dans le code). Production NON touchée.
Script suivi : `SCRIPT-VAGUE2-DIAG.md`. Preuves = relectures SQL (comptes, ids, aucun nom). Pas de capture d'écran gardée.

## Cadre

- **Login de test** : `r9-m6-1117@example.invalid` (créé par l'API admin auth du staging, mot de passe aléatoire en
  mémoire, jamais écrit dans un dépôt). Profil `public.profiles` façonné comme le profil master existant :
  `role=disposition`, `drole=master`, `rolle=administrator` (posé par le déclencheur), `droles` = les 14 rôles, `aktiv=true`,
  nom inventé « VT-R9 Test ». uid `ef83ca26-1e9e-409d-adc9-57bc230a1b7e`. Connexion Playwright : onglet « Disposition » →
  profil « Administrator » → OK.
- **Carte read_from** : avant `staging-avant-V2.json` (858 clés, md5 4e81e655b713, 15:25Z) ;
  après `staging-apres-V2.json` (888 clés, md5 1b99aae86d56, 16:06Z).
  Écart = mes 5 clés + **25 clés posées par quelqu'un d'autre pendant la fenêtre** (event_log `app_config.update`
  15:29:25Z et 15:32:15Z, plus d'autres après 15:34Z, p. ex. `ui:responsive_gesamt` an→aus). Ces 25 ne sont PAS de M6/R9.
- **Les 5 clés restent allumées au staging** (rien n'a été éteint, aucun DELETE).
- **Verlauf : NON VÉRIFIABLE au staging pour les 5 clés.** `read_from["verlauf:ganz"] = "aus"` au staging (HOTFIX 15.11,
  `src/lib/verlaufGanzAus.js`) : l'app n'écrit plus aucun Verlauf. Relu : dernière entrée `quelle_key='verlauf'` dans
  `event_log` = 06.11 18:46Z ; 0 entrée de l'uid de test. Aucune des entrées attendues (`akten_register_gesetzt`,
  `ausgangsdokument_version(_archiviert)`, …) ne peut donc naître, quelle que soit la clé.
- **Erreurs app** (`err24.mjs staging 0.3`, filtrées Hook ran / Invalid login / Email link / Refresh Token Not Found) :
  **0** avant, et **0** après chacun des 5 gestes (seules lignes : « Hook ran successfully »). Console navigateur : 0 erreur
  (hors `ERR_INTERNET_DISCONNECTED` voulu pendant l'essai hors ligne de HF20).
- Dépendances relues avant les gestes : `ln:pflicht_liste`=an, `ln:vorbereitet_nur_auf_wunsch`=an, `ln:auf_kommando`=an,
  `dokumente:archiv`=an, `dokumente:archiv_ohne_warten`=an, `dokumente:blob`=nachzug, `verlauf:ganz`=aus.

## Tableau

| Clé | Allumée (UTC) | Verdict |
|---|---|---|
| HF14 `dokument:akte_mit_checkliste` | 15:26:41Z | **NON PROUVÉ** — inerte sous `ln:auf_kommando`=an (voulu par le code) |
| HF16 `ln:pflicht_liste_typ` | 15:30:23Z | **NON PROUVÉ** — aucune donnée : 0 pièce « zu ergänzen » avec le manque LNW-Typ |
| HF18 `ln:bestellung_gebiert` | 15:34:36Z | **OK** — 1 LN préparé né pour la grappe commandée, 1 seul, reste après décoche |
| HF20 `datei:groesse_4mb` | 15:47:28Z | **OK** (bureau, Wi-Fi émulé) — 3,9 Mo accepté et relu à l'octet ; 4,2 Mo refusé « max. ~4 MB » ; file hors ligne rejouée |
| HF13 `dokumente:archiv_nachholen` | 15:53:38Z | **NON PROUVÉ / effet attendu absent** — 3 versions dépassées, 0 archivée, la porte d'archivage jamais appelée |

## HF14 · dokument:akte_mit_checkliste — NON PROUVÉ

- **Avant** (15:25Z) : registre des Akten vide (`public.akten` 0 ligne ; aucune clé `state:akten*`).
  Checklisten `baustellen-checkliste` dans `state:dokumente` : 87 chaînes / 87 versions, 39 Kästen distincts,
  **87/87 sans Akte** et 87/87 portent le manque « AKTE ». Donc toutes les grappes porteuses d'une Checkliste sont sans Akte
  (jusqu'à 39–87 Akten possibles — une par grappe, pas une au total).
- **Geste** : allumage 15:26:41Z, puis ouverture de l'app (Disposition, `/plan` → `/lage`) et 60 s de présence ; le passage
  du plan a tourné (marque d'appareil `josan:planfolger:geraet:…|laden|…` posée, sans refus).
- **Après** : `akten` 0, `state:akten` 0, Checklisten avec Akte 0, aucune nouvelle version de Checkliste depuis l'allumage.
- **Raison** : `planFolger.js` (`akteDerGrappe`) — « sous `ln:auf_kommando` : une Akte existante est reprise, aucune n'est
  ouverte » (`if (nurAufKommando) return null`). `ln:auf_kommando`=an au staging (et an en prod d'après
  `read_from-prod-1017.json`, non relu aujourd'hui). **Conséquence : allumée telle quelle en prod, la clé ne fera rien.**
  La preuve de l'ouverture des Akten exige `ln:auf_kommando` éteinte — hors de mon mandat (non touchée).

## HF16 · ln:pflicht_liste_typ — NON PROUVÉ

- **Avant / après** (relecture SQL, `state:dokumente`) : pièces en « zu ergänzen » portant une Pflicht « LNW-Typ » = **0**
  (les 13 pièces qui la portent sont toutes `archiviert`, Kunde vide). Fiche Kunden du staging : 24 entrées, inchangée.
- **Geste** : allumage 15:30:23Z ; LN › Mehr › liste des Pflichtangaben ouverte. Filtres affichés :
  Alle (89), Auftraggeber (2), A-Nummer (10), AKTE (87), Eigentum der Maßnahme (80), Funktionscode (1), Sonstige (8) —
  **pas de filtre « LNW-Typ des Kunden »**, donc aucun Kunde à confirmer. Aucun écrit.
- Le LN né au geste HF18 (ci-dessous) ne porte pas non plus ce manque (0 champ lnwTyp, 3 Pflichten d'autre nature).
- **Raison** : pas de donnée de test. Pour prouver : une pièce LN « zu ergänzen » d'un Kunde sans LNW-Typ (p. ex. le Kunde
  de test « … ohne Typ » de la fiche) — à fabriquer avant le prochain R9.

## HF18 · ln:bestellung_gebiert — OK

- Dépendances : `ln:vorbereitet_nur_auf_wunsch`=an, `ln:auf_kommando`=an (relues, non touchées).
- **Avant** (15:34Z) : 0 Kasten commandé (`"vorbereitet": true` dans aucune `plan:week:*`) ; 54 pièces LNW-* dans `state:dokumente`.
- **Geste** : 15:40:54Z, Disposition › Wochenplan › 1re carte (Kasten `16.11-22.11.26|1`) › Schicht-Details ›
  Auftrag und Nachweis › case « LN vorbereitet (App) » cochée (aucun message d'erreur).
- **Après** :
  - `plan:week:16.11-22.11.26` bloc 1 : `n = {"vorbereitet": true}` (seul Kasten commandé du staging) ;
  - **UN** LN né : `dok-1r7c8je1p3b`, `LNW-INFRAGO`, « zu ergänzen », v1, `erstelltAm` 15:40:52.245Z (l'instant du geste),
    grappe `09.11-15.11.26|1`, Zeitraum 12.11–19.11.2026 (la grappe enjambe les deux semaines et couvre le Kasten coché) ;
  - pièces LNW-* : 54 → 55 (+1) ; pièces LNW-* de cette grappe : 1 ; aucune autre grappe n'a reçu de LN (Kasten non coché → rien) ;
  - `erstelltVon` = le tampon du planificateur posé par le même geste dans le plan (« au nom de qui a planifié ») ;
- **Décoche** 15:45:12Z : 0 Kasten commandé ; le LN reste (55 LNW-*, `dok-1r7c8je1p3b` toujours « zu ergänzen », v1). Rien effacé.
- Non fait : « deux onglets → une seule pièce » (non joué) ; présence dans LN-Postfach / Baustellen-Postfach relue seulement
  par la clé `state:dokumente` (source des deux postfächer), pas à l'écran.
- Verlauf : non vérifiable (`verlauf:ganz`=aus).

## HF20 · datei:groesse_4mb — OK (bureau)

- Fichiers générés (données inventées, scratchpad, hors dépôt) : PDF 3 899 862 octets (sha256 efa0d680c17a2ed0…),
  PDF 4 199 862 octets (2ac4322e51f199bf…), 2e PDF 3 899 862 octets pour le hors ligne (114c621adb475ad9…).
- **Avant l'allumage** (contrôle) : le 3,9 Mo est refusé — « Upload fehlgeschlagen: Datei zu groß (max. ~2,5 MB) ».
  `app_state` `file:*` : 253 lignes, plus grande 2 620 304 caractères.
- **Geste** (allumage 15:47:28Z) : Disposition › Baustellen-Postfach › ✅ Leistungsnachweis › 📎 LN hochladen (KW 47, 🎯 6 Baustellen).
  - 3,9 Mo : accepté, sans message d'erreur, ~22 s jusqu'à la fin de « lädt… ». Ligne `file:wcj06yr`, 5 199 984 caractères,
    écrite 15:48:10Z ; référencée par `state:fileindex` et 6 entrées `state:ln` (les 6 Baustellen ciblées).
  - **Relecture** par le login de test (REST `app_state`, jeton utilisateur) : HTTP 200 en 1,2 s, `application/pdf`,
    3 899 862 octets, **sha256 identique au fichier local**, en-tête `%PDF-1.4`.
  - 4,2 Mo : **refusé** — « Upload fehlgeschlagen: Datei zu groß (max. ~4 MB) » ; aucune ligne `file:*` nouvelle (254 → 254).
  - Hors ligne → en ligne : dépôt du 2e 3,9 Mo navigateur hors ligne, retour en ligne 15:50:43Z → `file:deyj6qa`
    écrite 15:50:45Z (2 s), relue à l'octet (sha256 identique).
- **Non prouvé** : le téléphone et le réseau mobile réel (seul un navigateur bureau a été piloté) ; la passerelle HTTP a tenu
  ~5,2 M caractères de corps, pas les ~5,6 M du plafond théorique.
- Verlauf : non vérifiable (`verlauf:ganz`=aus).

## HF13 · dokumente:archiv_nachholen — NON PROUVÉ (effet attendu absent)

- Dépend de `dokumente:archiv`=an (relu) ; `dokumente:archiv_ohne_warten`=an ; `dokumente:blob`=nachzug.
- **Avant** (15:53Z) : `dokumente_versionen` 1 150 lignes (dernier départ 13:12:52Z) ; chaîne du LN HF18 = v1 seule.
- **Geste** : le passage du plan écrit des versions neuves du LN HF18 (Kasten recommandé puis Uhrzeit du Kasten changée) :
  - 15:54:41Z → v2 `dok-10wpvs5ofvp` (recommande) ; 15:55:05Z → v3 `dok-1euyi2wr5ff` (Uhrzeit 15:30 → 15:45) ;
  - 16:00:04Z → v4 `dok-x62cejui7a` (Uhrzeit remise à 15:30) ; Kasten décoché ensuite (16:05:41Z), plan revenu à l'état initial.
  - Page gardée ouverte 240 s puis 260 s après chaque écriture (≥ trois relances de 75 s).
- **Après** (16:06Z) : v1, v2, v3 (dépassées, sans signature / sortie / Umlauf / réponse, état « zu ergänzen ») sont
  **toujours dans `state:dokumente`** ; `dokumente_versionen` **1 150** (inchangé), 0 ligne de cette chaîne.
  Capture réseau du 2e geste : **aucun appel** à `rpc/dokument_version_archivieren` (ni refus doux, ni refus dur), aucun
  avertissement console.
- **Lecture** : la première demande d'archivage ne part jamais sur ce chemin (`ablage.js` `vorgaengerAuslagern` sort
  avant la porte). Cause la plus probable, non confirmée en direct : `gelesenVersion("state:dokumente")` vide sous
  `kvs:dokumente`=tables → retour `ohne_version`, qui n'est pas un motif de relance (`ARCHIV_NACHHOLEN_GRUENDE` =
  nachzug_ausstehend / beschaeftigt / kollision). HF13 n'a donc jamais été sollicitée ; son effet (archivage après relance)
  n'est pas observable au staging par ce chemin. À investiguer côté code avant d'allumer en prod.
- Verlauf : non vérifiable (`verlauf:ganz`=aus).

## Traces laissées au staging (toutes inventées / de test)

- Login `r9-m6-1117@example.invalid` + son profil master (actif).
- `file:wcj06yr`, `file:deyj6qa` (PDF de bruit, ~3,9 Mo chacun) et leurs 6 + 6 entrées LN « liegt vor » (KW 47).
- LN `dok-1r7c8je1p3b` et ses versions v2–v4 (grappe `09.11-15.11.26|1`).
- 5 clés allumées : `dokument:akte_mit_checkliste`, `ln:pflicht_liste_typ`, `ln:bestellung_gebiert`, `datei:groesse_4mb`,
  `dokumente:archiv_nachholen` = "an". Aucune autre clé touchée par M6.
