# RELAIS — lot C2 « circuit-chromium » (équipe C, Offenbach) — écrit par M10-C2 à l'arrêt, 04.12.2026 ~13:15Z

Branche : `m10/c-circuit-chromium-1204` — tête poussée **9370f3d5386f46c876b43888b4c65b1f7078112f** (« WIP passation circuit-chromium — pas fini, ne pas relire »).
Base : `origin/m3/hotfix-pjband-1204` @ecb654f141 (prod). Worktree : `/home/user/wt/c-circuit-chromium` (node_modules = lien vers /home/user/josan-app/node_modules).
État en une phrase : **le harnais du banc est écrit (monde + edge simulée), l'app est construite, AUCUN écran n'a encore été vu, AUCUN banc n'a tourné jusqu'au bout, aucun défaut n'est prouvé, DEFAUTS.md et le rapport ne sont pas commencés.** La cause du retard : le verrou `/tmp/m10-banc.lock` (15 à 25 commandes en file en permanence, pas d'ordre d'arrivée garanti) ; j'ai eu le verrou UNE fois en 35 minutes, pour un essai qui est tombé au bout de 20 s (voir (g) n°1).

---

## (a) Sources lues (texte intégral, avec les lignes) et ce qui n'a PAS été lu

Lu EN ENTIER :
- `/home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (57 lignes).
- `/home/user/bus/travail/M10/PROMPT-GRAND-CHANTIER-1204.md` (77 lignes, dont le §1 règles absolues et le § Équipe C).
- `/home/user/bus/travail/M10/ETAT.md` (728 lignes, 1–353 puis 354–728).
- `/home/user/bus/travail/M3/OFFENBACH-LN-MAIL-1203.md` (138 lignes : besoin, lots OF-1/2/3, compléments propriétaire 1 à 12, précisions M3).
- `/home/user/bus/travail/M3/NACHTRAG-MODELL-1203.md` (542 lignes, dont §7 décisions M3 D1–D17).
- `/home/user/bus/travail/M11/PRUEFUNG-nachtrag-modell-1203.md` (11 lignes, 5 contrôles).
- `/home/user/bus/travail/M3/DESIGN-PROJEKTE-LN-1204.md` (59 lignes).
- `docs/NACHTRAG-TRACKER-SPEC.md` (869 lignes, 1–507 puis 508–869) — lu dans le worktree (le fichier n'existe pas dans /home/user/josan-app, dont la branche est ancienne).
- Fiches `docs/schalter/` : `ln-projekt-buero-1203.md`, `ln-mail-ms-1203.md`, `ln-mail-einrichtung-1204.md`, `einladung-ms-1203.md`, `staging-pruefung-of2-of3.md`, `projekte-nachtrag-modell-1203.md`, `projekte-nachtrag-motiv-server-1203.md`, `projekte-nachtrag-tracker.md` (163 lignes).
- `docs/ANFORDERUNGEN-WORTLAUT.md` (9 651 lignes) : SEULEMENT les sections InfraGO/LN trouvées par grep « offenbach|infrago », lues en entier : lignes 1536–1552 (clause 107), 5449–5460 (233), 5518–5560 (238, 239, 240), 5799–5810 (257), 5876–5900 (263, le LN digital), 6816–6862 (313, 314), 7222–7292 (suite 337, 338, 339).
- `/home/user/bus/travail/M6/NUIT-1121/CMP-PAIE-1122.md` : les 45 dernières lignes (trains 13 à 14, KW50, « 4 projets Offenbach créés », hotfix pjband) + un grep des clés (lignes 1164–1264).

PAS lu (le dire dans le rapport final, ou le lire) :
- `ANFORDERUNGEN-WORTLAUT.md` : lignes 5214–5238 (codes FWD, clause 26 « InfraGO 12 lignes »), 5393–5430, 7804, 7901, 8494, 9089–9249 (comptes rendus d'exécution 513/516) ; aucun grep fait sur « Leistungsnachweis » seul ni sur « Nachtrag » (trop de sections) ; le mot « Offenbach » n'apparaît qu'une fois (l. 7804, hors sujet : une heure Excel).
- `CMP-PAIE-1122.md` : tout ce qui précède la ligne ~1280, sauf les lignes du grep.
- Les autres fiches `docs/schalter/ln-*.md` (ln-struktur-1203, ln-vorbereitet-nur-auf-wunsch, ln-ordre-*, ln-signatur-konto…) et `projekte-nachtrag-g24/glocken/autor-glocke`.
- Code : je n'ai lu que des extraits (voir (b)) ; jamais en entier `DokumentAnsicht.jsx` (1 824 l.), `LnPostfach.jsx` (1 307 l.), `LnwTab.jsx`, `ProjekteBereich.jsx`, `NachtragModellPanel.jsx`, `supabase/functions/ln-mail/index.ts` (lu : 14–30, 56–160, 300–414), `kern.js` (lu : exports + 100–140), les migrations ln_mail (lu : liste des fonctions et des grants).

Contradiction de source à signaler : `docs/schalter/ETAT-CIBLE.json` se dit lui-même « NON TENU » (champs prod périmés) → il ne donne PAS l'état des clés en prod. Je n'ai lu aucune base (interdit) ; l'état des clés vient du journal des poses seulement.

---

## (b) Ce que j'ai compris du lot, mes décisions et leur raison

**Le lot.** Prouver À L'ÉCRAN (Chromium/Playwright, déjà installé), en 390 et en 1280, données inventées, réseau bloqué hors 127.0.0.1, le circuit entier d'un projet « Infrago Büro » : plan → LN préparé (gabarit InfraGO variante Büro) → correction → signature bureau sur le pad → Freigabe → numéro `<Lettre>-AAAA-NNNN` → e-mail simulé avec le message standard → Verlauf → Nachtrag-Tracker et LV & Lose. Regarder soi-même chaque capture (`/home/user/rapports/C/captures/`). Étape manquante ou cassée = banc rouge + entrée en FIN de `/home/user/rapports/C/DEFAUTS.md`. Je ne corrige AUCUN code applicatif (c'est C5). Fichiers neufs seulement, nommés `…/offenbach-circuit-1204-browser*`.

**État prod (journal des poses).** 4 projets créés le 04.12 11:35Z par `scripts/daten/offenbach-projekte-anlegen.mjs` (branche `m3/offenbach-daten-1204`, lu) : titel sans « UPVA », kunde « Infrago », pnr G0115130xx, `ln_modus: "infrago_buero"`, `vertrag`, UN Los (`id: los_<pnr>`, `projektNr`, `kurz`, 17 positions, `abrufe: []`). LAISSÉS VIDES en prod : lettre `ln_buchstabe`, case `nachtragModell`, budget par Los, Bestell-Nr 010–012, A-Nummern, Ansprechpartner. Clés dites AN en prod : `ln:projekt_buero_1203`, `projekte:nachtrag_modell_1203`, `plan:sakra_gsmr_auto_1203`, `projekte:nachtrag_motiv_server_1203` (04.12 ~05:32–05:38Z), `ln:mail_ms_1203` et `auth:einladung_ms_1203` (06:15Z), `ln:struktur_1203` (03.12 20:33Z) ; `projekte:nachtrag_tracker` : supposée AN (liste « clés du train 37 » de `src/__tests__/hotfix-ln-papier-3-1113/sicht/rendu-lnp3.mjs`), NON vérifiée dans le journal. Inconnues pour moi : `ln:vorbereitet_nur_auf_wunsch`, `ln:auf_kommando`, `dokument:nachfuehren_auf_kommando`, `dateien` (kv/dual/storage).

**Le circuit dans le code (ce que j'ai lu).**
- Ciblage : `src/modules/ln/projektBuero.js` (`lnProjektBueroAn`, `istBueroProjekt`, `gehoertZuBueroProjekt`, `bueroFreigabeErlaubt`, `bueroFreigabeRefus`, texte « Freigabe erst nach der Unterschrift des LN-Managements », « Mehrere Büro-Projekte: bitte zuordnen »). Appartenance = `gehoertZuProjekt` (`src/modules/projekte/logic.js:78`) : par `pnr` d'abord, sinon A-Nummer (`anrs`), sinon nom (`baustellen`).
- Préparation au plan : `src/lib/dokument/planFolger.js` (`planFolgenAufGeraet`, lancé par `src/legacy/App.jsx:1367-1391` sur l'appareil, à chaque chargement / écriture du plan ; `darfPlanFolgen` l. 423 = `plan.write` ET `schreiben.dateien`). Pour une grappe Büro : LN « commandé » d'office (`bestellt: true`, l. 306), numéro tiré par `lnNummerFuerGeburt` (`src/modules/ln/lnNummerBruecke.js`) → RPC `ln_nummer_ziehen` ; **sans lettre valide sur le projet : `null`, aucun numéro** (à éprouver : voir (e) scénario B). La console écrit `[planFolger] {grappen, ln, checkliste, uebersprungen}`.
- Numéro : `src/modules/ln/lnNummer.js` / `lnNummerKern.js` (`buchstabeVorschlag` : mots Mühlberg/Frankfurt → F, Kaiserlei → K, Ledermuseum → L, Marktplatz → M ; `lnMailBetreff` → `[LN F-2026-0001]`). Champ du document : `dok.lnNummer`.
- Réglage du projet : `src/modules/projekte/components/ProjektLnModus.jsx` (section « LEISTUNGSNACHWEIS — LN-MODUS », sélecteur « LN-Modus », case « Unterschrift vor Freigabe erforderlich », champ `input[aria-label="LN-Buchstabe"]`, bouton « Buchstabe speichern », texte « Vorschlag: F — noch nicht gespeichert. », Leitung seule).
- Document : `src/modules/dateien/components/DokumentAnsicht.jsx` — ancres : `dokument.bearbeiten` (« Bearbeiten »), `dokument.freigeben` (« Zur Unterschrift freigeben » ou « Zur Unterschrift senden »), `dokument.unterschrift-zone` + `data-zone` (zone bureau = `ln_management`, `BUERO_ZONE_ID` dans `src/lib/lnwInfragoBuero.js:31`), `dokument.unterschrift-oeffnen` (« In der App unterschreiben »), `dokument.unterschrift-pad` (canvas), `dokument.unterschrift-speichern`, `dokument.pdf-ansehen`, badge `ln.versand-badge` (`LnVersandBadge`).
- Correction : `src/modules/ln/components/LnwBearbeiten.jsx` — `lnw-bearbeiten`, `lnw-bearbeiten.feld`, `lnw-bearbeiten.tabelle-oeffnen` (summary), `lnw-bearbeiten.zelle`, `lnw-bearbeiten.speichern` (« Änderungen speichern (n) »), `lnw-bearbeiten.gesperrt` (verrouillé dès la 1re signature).
- Freigabe aussi dans `src/modules/ln/components/LnPostfach.jsx:669-676` : `ln-postfach.freigeben` (« Bereit zur Unterschrift »), appelle `dokumentAblage.freigeben(id, { von, bueroProjekt })` ; la garde Büro est dans `src/lib/dokument/ablage.js:1028`.
- Module LN sous `ln:struktur_1203` : 5 zones (`src/modules/ln/lnStruktur.js`) Zu prüfen · Fehlend · Abrechnung · Woche (segs praesenz, lnw, ar) · Archiv (postfach, dateien, verlauf, …). **Je ne sais pas encore dans quelle zone le LN préparé apparaît** (hypothèses : Woche › Vorbereitung = `LnwTab`, ou Archiv › Postfach = `LnPostfach`).
- E-mail : écran `src/modules/projekte/lnVersand/LnVersandSchirm.jsx` (`[data-anker="ln-versand"]`, sélecteur « Geltungsbereich » Standard / projet, Absender + « Testmail senden », Empfänger An/CC/BCC, Standardnachricht Betreff/Text + variables, « Vorschau mit echtem LN », Zeitplan, « Versand für dieses Projekt aktiv », « Jetzt versenden (nur freigegebene) », « Erneut senden » + motif, liste « Versendet » `ln-versand.verlauf`, « Änderungen der Einstellungen »). Appels : `lnMailAufruf(aktion, {...})` → edge `ln-mail`. Lecture des tables par `lnVersandDaten.js` (ln_mail_absender, _einstellungen, _versand, _versand_ln, _eingang, _einstellungen_verlauf, _termin_lauf).
- Edge `supabase/functions/ln-mail/index.ts` : JWT + `hat_recht_fuer(uid, 'sonder.ln_mail_senden')` ; `testmail`, `vorschau`, `senden`, `erneut` ; période par défaut = `K.letzterTermin(plan, maintenant)` puis `K.periodeFuer(tag, 'vorwoche')` → **la semaine PRÉCÉDENTE** (au 04.12 : 23.11–29.11, clé `2026-W48`) ; PDF lu dans `app_state` `file:<datei_id>` d'abord, sinon bucket `kv-dateien` ; RPC service : `ln_mail_lns`, `ln_mail_versand_beginnen`, `ln_mail_freigabe_pruefen`, `ln_mail_versand_ergebnis`, `ln_mail_glocke(_zurueck)`, `ln_mail_termin_markieren`, `ln_mail_testmail_ergebnis` (grants `service_role` seuls, migration 20261203001200).
- Message standard (kern.js) : Betreff « Leistungsnachweise {Projekt} · {Zeitraum} » ; Text « Sehr geehrte Damen und Herren, … anbei erhalten Sie die Leistungsnachweise für {Projekt} ({Baustelle}, {A-Nummer}) für den Zeitraum {Zeitraum} (KW {KW}). Bitte unterschreiben Sie … Mit freundlichen Grüßen {Firma} ».
- Nachtrag-Modell : case `[data-testid="nm-schalter-box"]` (« Nachtrag-Modell für dieses Projekt », Leitung seule, dans `LvLosePanel` = panneau « LV & Lose » du détail du projet) ; vues seg2 Cockpit · Alarm-Zentrale · Nachträge · NT-Antrag · Los … · LV · Parameter (`NachtragModellPanel.jsx`, testids `nm-uebersicht`, `nm-register`, `nm-register-leer`…). **Les LN du tracker = `los.abrufe`, saisis À LA MAIN par `LnErfassen`** (`NachtragModellPanel.jsx:278`, `LvLosePanel.jsx:169`) ou importés (xlsx) : je n'ai trouvé AUCUN lien automatique entre le LN Büro freigegeben (document, F-2026-0001) et les `abrufe` du Los. Conforme au classeur (étape 1 de l'Anleitung : saisie à la main), donc pas un défaut prouvé : à écrire comme QUESTION à la propriétaire, et à montrer à l'écran (saisie du LN dans le Los, puis Cockpit).

**Mes décisions.**
1. Harnais = le gabarit de la maison (80 bancs s'en servent) : l'app CONSTRUITE (`vite build` avec une fausse adresse staging `https://bank.supabase.co`), servie sur `http://bank.staging.localhost:<port>/` (résolu vers 127.0.0.1), le monde PGlite `scripts/r33/boot-bank/welt.mjs` (TOUTES les migrations + seed + un compte par rôle, mot de passe « bank ») et le double PostgREST `scripts/r33/boot-bank/pgrest.mjs`. Raison : c'est la vraie app et le vrai SQL (gardes trg_18d/18e, `ln_nummer_ziehen`, RLS des tables ln_mail), et tout ce qui n'est ni l'app ni le double est abandonné et compté (`fremd`).
2. Vrais rôles : chefin (Leitung : lettre, case Nachtrag-Modell, réglages d'envoi), einsatzleiter (plan → planFolger), lnb (LN-Manager : correction, pad, Freigabe, envoi). Pas tout en master.
3. Données inventées : 4 projets « BS TEST Frankfurt-Probe / Kaiserlei-Probe / Ledermuseum-Probe / Marktplatz-Probe », pnr G990000010…013, de la FORME exacte des projets prod (sans lettre, sans case, sans budget), prix et quantités du LV inventés (les 17 libellés sont ceux de la spec). Les mots Frankfurt/Kaiserlei/Ledermuseum/Marktplatz font proposer F/K/L/M. Personnes = celles de `demoData` (inventées).
4. Les Kästen du banc vont dans la semaine que le lundi enverrait AUJOURD'HUI (calculée par les mêmes fonctions `K.letzterTermin` / `K.periodeFuer` que le produit), pas dans la semaine courante : sinon « Jetzt versenden » ne trouve aucun LN dans la période (voir (g) n°3).
5. L'edge `ln-mail` est SIMULÉE par un port Node fidèle des actions utilisateur, avec le VRAI `kern.js`, le VRAI SQL sous `set local role service_role`, et un Microsoft de papier qui range les messages (objet, texte, destinataires, pièces) pour que le banc les lise. Jamais un envoi réel, valeurs MS de papier.
6. La sélection imbriquée du badge d'envoi (non gérée par le double) est jouée en SQL sous le rôle du compte, dans le harnais (complément de harnais, pas de code applicatif).
7. Captures finales dans `/home/user/rapports/C/captures/`, nommées `c2-<étape>-<390|1280>.png`.

---

## (c) Fait

- Commit **9370f3d5386f46c876b43888b4c65b1f7078112f** (auteur M10-C2 <m10@bus>, aucune ligne d'attribution), poussé sur `origin/m10/c-circuit-chromium-1204`. Deux fichiers NEUFS, aucun fichier existant touché :
  - `src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser-welt.mjs` — `SCHLUESSEL_PROD` (8 clés AN), `PROJEKTE`, `projektEintrag`, `projektId` (`banc-g9900000xx`), `LV_NETTO`, `wochenTagVon`, `kasten(p, { tage, mitPnr, nr })` (Kasten forme packWeek : Mo–Fr 06:00-14:30, Kunde « Infrago », pnr en index 10, 1 ligne « 150 SA » + 2 lignes « 100 SI »), `bauen(dist, wurzel)`, `weltStarten({ dist, schluessel, projekte, plan, planTag, edge, log })` → `{ db, APP, browser, anmelden(drole, { breite, hoehe, dunkel }), schliessen, rufe, fremdAlle, kvLesen, kv, tag }`. `anmelden` rend `{ ctx, page, fremd, konsole, konto, rest, drole, breite }` ; `konsole` garde les erreurs et les lignes `[planFolger]` ; `rufe` = tous les appels RPC et edge avec `wer`, `name`, `body`, `fehler`.
  - `src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser-edge.mjs` — `postausgang({ verweigert })` → `{ gesendet, fetchFn }` ; `lnMailEdge({ post, jetzt })` → fonction `edge(name, { sub, konto, body, db })` à donner à `weltStarten` ; réexporte `K` (kern.js).
- Les deux fichiers passent `node --check` ; l'import de l'edge a été exécuté une fois hors verrou (léger) : période calculée `{von: 2026-11-23, bis: 2026-11-29, schluessel: 2026-W48}`.
- App construite UNE fois sous verrou (13 s, 140 assets) dans `/tmp/claude-0/s/978880248723/scratchpad/c2-dist` (variables : voir (f)).
- Aucune migration, aucune clé neuve, aucune fiche, aucun code applicatif. Aucun fichier dans DEFAUTS.md. `/home/user/rapports/C/captures/` créé, vide.
- Copie durable des scripts d'exploration : `/home/user/rapports/C/relais-c2/explo-lib.mjs` et `explo2.mjs`.

---

## (d) En cours à l'instant de l'arrêt

- **Un essai d'exploration est EN FILE sous le verrou** (lancé ~12:56Z, pas encore servi à 13:10Z) : `flock /tmp/m10-banc.lock timeout 900 node ./.explo2.mjs` depuis le worktree (`.explo2.mjs` = copie non suivie de `explo2.mjs`, à ne pas committer). Il dure ~3–6 min une fois servi. Où lire son résultat :
  - journal détaillé : `/tmp/claude-0/s/978880248723/scratchpad/explo/log.txt` (remis à zéro au démarrage ; lignes `OK/KO <étape>` et blocs `--- DUMP <nom>` : url, débordement, ancres visibles, boutons, champs, dialogues, toasts, texte) ;
  - captures : `/tmp/claude-0/s/978880248723/scratchpad/explo/*.png` (s1-projekte-liste, s1-projekt-F-detail, s1-projekt-F-nach-buchstabe, s1-projekt-F-lv-lose, s1-projekt-F-parameter, s2-plan, s3-ln-start, s3-ln-zone-*, s3-ln-woche-vorbereitung, s3-ln-archiv-postfach, s3-dokument-F, s3-ln-versand-lnb) ;
  - sortie et code de fin : `/tmp/claude-0/s/978880248723/scratchpad/explo2.out` (dernière ligne `exit <code>`).
  Si ce dossier temporaire a disparu, relancer depuis `/home/user/rapports/C/relais-c2/` (adapter les chemins `SP` et le chemin du dist, reconstruire le dist).
- Ce que cet essai doit apprendre (rien de cela n'est su) : ① la liste des entrées du menu par rôle et si `[data-anker="menue-eintrag-projekte|plan|ln"]` existent ; ② comment s'ouvre un projet et si « Buchstabe speichern » écrit (contrôle : ligne `projekte DB:` du journal) ; ③ où sont « LV & Lose », la case Nachtrag-Modell, « Parameter » ; ④ si le planFolger prépare les LN d'une semaine PASSÉE (ligne `planFolger abwarten` + `doks nach EL:` : id, vorlage, version, status, lnNummer, variante, lnProjekt) ; ⑤ dans quelle zone du module LN le LN préparé apparaît et comment on l'ouvre ; ⑥ ce que le LN-Manager voit de « LN-Versand » ; ⑦ les RPC en erreur (`rufe fehler:`) et les requêtes sortantes (`fremdAlle:`).
- Le fichier de banc lui-même (`offenbach-circuit-1204-browser.test.js`) **n'est pas commencé** : j'attendais de voir les écrans pour ne pas écrire des sélecteurs devinés.

---

## (e) La suite, pas à pas

1. Lire `explo/log.txt` et REGARDER chaque capture de l'exploration. Corriger le harnais si une étape est KO pour une raison de harnais (voir (g)).
2. Deuxième exploration (un seul passage sous verrou, étapes tolérantes comme `explo2.mjs`), en lnb : ouvrir le LN F, `dokument.bearbeiten` → changer un champ (`lnw-bearbeiten.feld`) et une cellule → « Änderungen speichern » ; essayer `dokument.freigeben` AVANT signature (attendu : refus « Freigabe erst nach der Unterschrift des LN-Managements ») ; zone `[data-anker="dokument.unterschrift-zone"][data-zone="ln_management"]` → `dokument.unterschrift-oeffnen` → tracer sur le canvas du pad (`page.mouse.move/down/move/up` dans la boîte du canvas) → `dokument.unterschrift-speichern` ; puis Freigabe ; relire en base `state:dokumente` (version, unterschriften, variante figée, entscheidungen, `dateiId`) ; « PDF ansehen » et capture du formulaire (numéro F-AAAA-NNNN, QR, zone « Für die Richtigkeit: LN-Management », zone Auftraggeber vide). Puis chefin : LN-Versand → ajouter un Absender (`input[aria-label="Neue Absender-Adresse"]`, adresse en `@example.com`) → « Testmail senden » → Empfänger (An) → Standardnachricht → choisir le projet dans « Geltungsbereich » → « Versand für dieses Projekt aktiv » + zuständig ; lnb : « Vorschau mit echtem LN » puis « Jetzt versenden (nur freigegebene) » ; lire `post.gesendet` ; liste « Versendet » ; badge du document « versendet · wartet auf Unterschrift Bauüberwacher » ; écran Verlauf (`menue-eintrag-verlauf`) et Verlauf du document. Puis chefin : projet → LV & Lose → cocher `nm-schalter-box` → Cockpit / Alarm-Zentrale / Los / LV / Parameter ; saisir le LN dans le Los (`LnErfassen`).
3. Écrire `src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser.test.js` (vitest ; `beforeAll` : `bauen(DIST, WURZEL)` avec `DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-offenbach-circuit-1204-dist")`, puis un monde NEUF par largeur ; timeouts longs). Un `it` par étape pour qu'une étape cassée donne SON rouge : ① Leitung enregistre F/K/L/M (proposées) ; ② plan à l'écran + LN préparés (4 documents, variante `infrago_buero`, numéros F-/K-/L-/M-AAAA-0001, `[planFolger]` sans refus) ; ③ correction (version + 1, numéro gardé) ; ④ Freigabe refusée avant signature ; ⑤ signature bureau sur le pad ; ⑥ Freigabe ; ⑦ numéro au format `^[FKLM]-\d{4}-\d{4}$` à l'écran et sur le PDF ; ⑧ e-mail simulé : 1 message, objet contenant `[LN F-AAAA-0001]`, texte = message standard rempli sans `{`, 1 pièce PDF (`%PDF-`), destinataires = ceux saisis, 0 requête hors 127.0.0.1 ; ⑨ Verlauf (liste « Versendet », badge, écran Verlauf) ; ⑩ Nachtrag-Tracker et LV & Lose (case, vues seg2, 17 positions, LN saisi dans le Los) ; ⑪ géométrie 390/1280 : 0 débordement horizontal, cibles ≥ 44 px (fonction `messen` de `src/modules/tagesbericht/__tests__/zwilling-jumeau-1204-e2e-browser.test.js`) ; ⑫ `fremdAlle` vide. Captures par `BILDER = process.env.OFFENBACH_BILDER` (défaut : aucune) → les produire avec `OFFENBACH_BILDER=/home/user/rapports/C/captures`.
4. Scénario B (défaut probable, à PROUVER avant de l'écrire) : le plan est fait AVANT que la Leitung enregistre la lettre (c'est l'état de la prod : 4 projets sans lettre, premier chantier le 14.12). Le LN naît-il sans numéro ? En reçoit-il un après (`lnNummerNoetig`) ? Si non : banc rouge + DEFAUTS.md.
5. Autres points à éprouver et à classer « passe / manque / casse » : Freigabe sans signature quand « Unterschrift vor Freigabe erforderlich » est décochée ; « Jetzt versenden » sans Absender testé (« Kein Absender bereit ») et sans Empfänger (« Keine Empfänger eingetragen. ») ; un LN-Manager peut-il LIRE mais pas écrire les réglages ; statut après envoi ; pas de lien LN Büro → `abrufe` du Los (question) ; le libellé de la Freigabe (« Bereit zur Unterschrift » / « Zur Unterschrift freigeben ») pour un LN déjà signé par le bureau (lisibilité, question) ; le cahier DESIGN (LN-Versand coupé à gauche en 390, etc.) : seulement constater, ne rien retoucher (périmètres M11/M12/M13).
6. Lancer le banc sous verrou en `TZ=UTC` puis `TZ=Europe/Berlin` (commandes en (f)), noter les totaux ; regarder chaque capture et tenir un tableau « capture → ce que j'y vois ».
7. Écrire en FIN de `/home/user/rapports/C/DEFAUTS.md` une entrée par défaut prouvé (étape, écran, largeur, scénario, attendu/constaté, capture, nom du `it` rouge, fichier:ligne probable, poste concerné M9/M11/M12/M13 s'il y a lieu).
8. Commit (`git add` fichier par fichier ; `git -c user.name=M10-C2 -c user.email=m10@bus commit` ; aucune attribution), `git push -u origin m10/c-circuit-chromium-1204` (4 essais), puis le rapport `/home/user/rapports/C/circuit-chromium.md` (branche @SHA, clés : aucune neuve, migrations : aucune, edges : aucune, fonctions redéfinies : aucune, bancs UTC + Berlin, dépendances, écarts, questions) = la réponse finale.

---

## (f) Bancs : commandes exactes et résultats

- Construction (FAITE, sous verrou, 13,5 s, « built in 12.91s », 140 assets) :
  `cd /home/user/wt/c-circuit-chromium && flock /tmp/m10-banc.lock env VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=bidon NODE_ENV=production node node_modules/vite/bin/vite.js build --outDir /tmp/claude-0/s/978880248723/scratchpad/c2-dist --emptyOutDir`
- Exploration (EN FILE, résultat inconnu) : `cd /home/user/wt/c-circuit-chromium && cp <explo2.mjs> ./.explo2.mjs && TZ=Europe/Berlin flock /tmp/m10-banc.lock timeout 900 node ./.explo2.mjs` (le script doit être DANS le worktree pour résoudre `playwright` et `@electric-sql/pglite` par node_modules ; le lancer avec `cwd` = le worktree, car `welt.mjs` lit `supabase/migrations` par `process.cwd()`).
- Banc final (PAS ÉCRIT, donc aucun résultat UTC ni Berlin) : 
  `cd /home/user/wt/c-circuit-chromium && TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser.test.js --maxWorkers=1` puis la même avec `TZ=Europe/Berlin`.
- Seul essai servi par le verrou (premier script, ~12:50Z) : monde construit (« Migrationen + Seed: 12317 ms », « Wochen: 25 KV, 25 Tabellen », « Welt in 14967 ms »), puis ARRÊT sur `plan_woche_schreiben: {"ok":false,"code":"erst_lesen",…}` — faute de MON harnais, corrigée dans le commit (voir (g) n°1), **correction pas encore rejouée**.
- Rouges connus : aucun banc n'existe encore. Rouges préexistants hors lot cités par ETAT.md : `netz-echt-schutz-1202-pglite` (date du banc), sans rapport.

---

## (g) Pièges trouvés et fausses pistes

1. `plan_woche_schreiben(tag, woche, p_gelesen)` : pour une semaine qui EXISTE, `p_gelesen = null` répond `erst_lesen` et n'écrit rien. Il faut `plan_woche_lesen(tag)` (sous `set role authenticated` + `request.jwt.claims` du master), ajouter les Kästen, puis écrire avec la semaine relue en 3e argument, et recopier la relecture dans le KV `plan:week:<tag>`. C'est ce que fait maintenant `weltStarten` ; NON rejoué : je ne sais pas si `plan_woche_lesen` rend la semaine nue ou `{ woche: … }` (le code accepte les deux) ni si la Plansperre serveur (`plan.sperre_serveur`, monde par défaut) refuse une semaine passée (`nicht_planbar`, vu en staging par M3). Si refus : essayer la semaine courante + un `tag` explicite à l'envoi, ou régler le Zeitplan à l'écran.
2. Le verrou : 15 à 25 commandes en file, tâches de 10 à 25 min, ordre non garanti. Ne JAMAIS lancer un essai « pour voir » : chaque passage doit tout relever (étapes tolérantes, journal dans un fichier, captures). Écrire le journal dans un fichier, pas dans un tube `| tail` (rien ne sort avant la fin).
3. La période d'envoi par défaut est la SEMAINE PRÉCÉDENTE (lundi 08:00 Berlin) : un LN de la semaine courante n'est pas dans « Jetzt versenden ». Le lundi avant 08:00, « dernier terme » = le lundi d'avant → période encore plus ancienne : calculer la semaine cible avec `K.letzterTermin` / `K.periodeFuer`, jamais en dur.
4. Le double PostgREST refuse les sélections imbriquées (« Einbettung nicht unterstützt ») : seul `LnVersandBadge` en fait une ; traitée dans la route du harnais. Il ne connaît ni `/functions/v1/` (→ simulée) ni `/storage/v1/` (non traité : sous `dateien = kv`, le défaut du monde, l'app n'y va pas ; si une requête storage apparaît dans `rest.fremd`, la traiter).
5. Les RPC de l'edge sont réservées à `service_role` par GRANT : les jouer en superutilisateur ne prouverait pas les droits → `set local role service_role` dans une transaction. PGlite n'a qu'une connexion : toute requête hors du double doit passer par la file `db.__kette` (même mécanique que `PgRest.seriell`), sinon elle s'intercale entre `set local role` et la requête d'un autre.
6. `git worktree add` imprime 150 lignes de progression : rediriger sa sortie.
7. `docs/schalter/ETAT-CIBLE.json` n'est pas l'état prod (il le dit lui-même).
8. Le harnais de dev `?dev=dispo` / `?demo=dispo` (données en mémoire, sans serveur) : écarté — pas de SQL, donc ni numéro serveur ni tables ln_mail.
9. Les scènes isolées (page HTML + composant + client simulé, comme les bancs zwilling) : écartées — ce ne serait pas « le circuit à l'écran dans l'app ».
10. Ne pas attendre un `sleep` au premier plan (bloqué par l'outil) : une boucle `until … ; do sleep 5; done` bornée.

---

## (h) Questions ouvertes

Pour M3 / M10 :
1. État réel en prod de `projekte:nachtrag_tracker`, `ln:vorbereitet_nur_auf_wunsch`, `ln:auf_kommando`, `dokument:nachfuehren_auf_kommando`, `read_from.dateien` ? Le banc pose seulement les 8 clés de `SCHLUESSEL_PROD` sur le monde par défaut ; un écart change ce que l'écran montre.
2. Le verrou unique rend un banc Chromium de bout en bout presque impossible à mettre au point (1 passage servi en 35 min). Un créneau réservé à C2, ou un deuxième verrou pour les bancs courts ?
3. Le répertoire `src/__tests__/offenbach-circuit-1204/` est aussi celui de C1 (fichiers `…-pglite*`, vu dans la file : `_sonde.test.js`) : pas de conflit tant que les noms diffèrent ; à dire à C5 pour l'intégration.
4. C3 simule-t-il l'edge de son côté ? Mon port (`…-browser-edge.mjs`) et le sien devraient être le même fichier à l'intégration.

Pour la propriétaire (à poser seulement une fois PROUVÉES à l'écran) :
5. Le LN Büro freigegeben et envoyé n'entre pas tout seul dans le Nachtrag-Tracker : le LN-Nr., les quantités, la facture et le paiement se saisissent à la main dans le Los (comme dans le classeur). Voulu, ou le LN doit-il s'y reporter ?
6. Si l'Einsatzleitung planifie avant que la lettre F/K/L/M soit enregistrée, le LN naît sans numéro (lecture du code, non prouvé). Que doit-il se passer ?
7. Les 4 projets prod n'ont ni lettre, ni case Nachtrag-Modell, ni Absender/Empfänger, ni A-Nummer : rien du circuit ne peut tourner le 14.12 sans ces gestes (c'est la fiche de C5).

---

## (i) Fichiers temporaires à supprimer (à la fin du lot)

- `/home/user/wt/c-circuit-chromium/.explo2.mjs` (non suivi ; l'essai en file le supprime lui-même à sa fin).
- `/tmp/claude-0/s/978880248723/scratchpad/` : `c2-dist/` (app construite), `build.log`, `peek.mjs`, `explo1.mjs`, `explo2.mjs`, `explo-lib.mjs`, `explo2.out`, `explo/` (journal + captures d'exploration).
- `/home/user/rapports/C/relais-c2/` (copie des scripts d'exploration) : à supprimer quand le banc final existe.
- `/root/.claude/projects/-home-user-josan-app/…/tool-results/*.txt` : sorties d'outil, rien à garder.
- Le worktree `/home/user/wt/c-circuit-chromium` reste jusqu'à la livraison.
