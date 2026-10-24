# Gate sweep SIM5 — rendu de mesure — 24.10.2026

Mesure seule, canal de secours (send_message vers `session_0191VVw41w8MN1WPX7jXawsh` refusé deux fois : `elevated_session_untrusted_device`). Rien d'autre que ce fichier sur cette branche, créée depuis `train-8-fonte` (HEAD `31b1c260d`, arbre propre).

## Instrument

Deux couches sous ce nom :
- le **CODE** (balayage textuel `node scripts/v10/gardes/gate-sweep.mjs`, 684 portes × 11 contrôles) — recalcul frais confirmé : **0 rot**.
- les colonnes **BANC/ÉCRAN** (Wortlaut 541, `scripts/v10/lauf4/register-spalten.mjs`), qui relisent les preuves de jeu réel (`docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-*.jsonl`) et marquent chaque cellule PASS/FAIL/BLOCKED/« nicht gespielt ».

Les « 89 ROUGES » du Prüfstand du 23.10 18:20 sont `summeSpalten.banc.fail` dans le registre — **confirmé exact : 89**.

## Méthode

`git checkout -- src/diagnose/gate-sweep.json` avant chaque lecture (registre remis). Le registre committé datait déjà de `2026-10-23T16:20:58Z` UTC = 18:20 Berlin — c'est la même course que le Prüfstand a vue ; pas besoin de rejouer le banc (coûteux : 21 fichiers BEWEIS, 6771 gestes) pour recompter. Les 89 FAIL ont été extraits directement de `tore[].kontrollen[*].banc.stand` du JSON remis, et vérifiés deux fois (par kontrolle et par extraction directe).

## Compte

89 cellules (porte × contrôle) à `banc.stand=FAIL`, sur **60 portes distinctes** (14 portes portent 2-3 contrôles rouges = 29 cellules ; 60 portes n'en portent qu'1 = 60 cellules).

Par kontrolle : DOUBLE CLICK 19, RÜCKWEG 22, IDEMPOTENCE 20, NOTIFICATION 14, AUDIT 7, GOOD ACTOR 1, WRONG ACTOR 1, LIVE RIGHT REMOVED 2, CLOSED MONTH 3 = **89**.

## Groupes par cause racine (plus gros → plus petit)

Les recoupements entre groupes (une porte à 2-3 contrôles rouges comptée dans plusieurs lots) sont signalés, pas maquillés.

### ① Garde de rejeu absente (double clic / rejeu) — 25 rouges, 12 portes

Symptôme : « deux appels en vol n'égalent pas un appel » (DOUBLE CLICK) ET/OU « le geste rejoué change le monde » (IDEMPOTENCE) sur la MÊME porte — un seul bug produit les deux rouges.

Portes (DOUBLE CLICK+IDEMPOTENCE) : bestaetigungRepository.bloeckeVerschieben (bestaetigung/repository.js:471), auditMappeRepository.umfangSetzen (data/repositories/auditMappe.js:197), fahrgemeinschaftenRepository.mitfahrtAbsagen (fahrgemeinschaft/repository.js:1292), lohnKlaerungRepository.fragen (lohn/klaerung.js:519), statistikRepository.rechnungZeitraumZuruecksetzen (statistik/repository.js:927), unterkunftRepository.belegen (unterkunft/repository.js:281), unterkunftRepository.zahlungErfassen (:587), unterkunftVertragRepository.anlegen (:1351), unterkunftVertragRepository.beenden (:1438), unterkunftZuordnungRepository.anlegen (:1189), verwaltungRepository.urlaubSpeichern (verwaltung/repository.js:3483) ; + materialRepository.qrEinzelKategorieSetzen (material/repository.js:2740) qui ajoute aussi RÜCKWEG (3 rouges à elle seule, comptée aussi dans ③).

Vérifié sur pièces : `unterkunftRepository.belegen` porte déjà, juste après la ligne :281, un commentaire daté « BUGS-947 · UN SECOND CLIC NE POSAIT PAS UN LIT, IL EN POSAIT DEUX » — classe de bug déjà identifiée dans l'historique du fichier.

Correction (par lot, 2-3 lignes/porte) : poser une clé stable à l'écriture (`clientRequestId` ou adresse calculée type `…Key(`) et un `if (dejaVu) return dejaVu;` avant le `sSet`/push — comme `zeitbefundRepository.abrechnungNachtragen` le fait déjà (idiome de la maison, :992-999 du même fichier zeitbefund).

### ② Notification manquante — 14 rouges, 14 portes

Symptôme : « aucun avis n'est parti » (13) + 1 cas inverse « un refus a fait partir un avis » (kraftstoffRepository.einreichen:2518, cumule aussi AUDIT, compté aussi dans ④).

Portes : chatRepository.senden (chat/repository.js:929), dokumentregisterZeigerRepository.zeigerWiederOeffnen (:425), durchfuehrungRepository.alleDurchgefuehrt (:515), fahrgemeinschaftenRepository.empfangBestaetigen (:1208), nichtkonformitaetenRepository.{erklaerungZurueckziehen,massnahmeHinzufuegen,sofortmassnahme,ursacheFesthalten} (lib/audit/nichtkonformitaeten.js, 4 portes), lnDossierRepository.phaseZuruecknehmen (:190), projekteRepository.anlegen (:321), unterkunftRepository.{belegungWiederOeffnen,freigeben} (:724,:661), unterkunftZuordnungRepository.beenden (:1245).

Vérifié sur pièces : `chatRepository.senden` a une logique de cloche en 3 branches (fil d'Abteilung / fil de chantier / fil privé), chacune avec son propre `laeuteAlle(...)` — pas un idiome unique partagé comme ①. À confirmer porte par porte.

Correction : pas un lot unique — tracer, pour chaque porte, le chemin exact joué par le banc et voir où le `melde(/sende/laeuteAlle)` attendu ne s'exécute pas.

### ③ RÜCKWEG (le retour/annulation ne retrouve pas ou ne restaure pas) — 22 rouges, 18 portes, 4 sous-causes

- **6 rouges** — « objet à défaire introuvable » / oracle attend ok obtient refus : sonstigeAntraegeRepository.tauschKollegeAntwort (antraege/repository.js:1737), bestaetigungRepository.{wocheBestaetigen,zuruecknehmen} (:374,:415), fahrgemeinschaftRepository.mitarbeiterEntfernt (:393), fuhrparkRepository.mitarbeiterEntfernt (:1600 — grund cite littéralement un Mitarbeiter « undefined »), materialRepository.rueckgabeNeuEntscheiden (:2752). **Suspect harnais plutôt que produit** (identifiant « undefined ») — à confirmer avant tout lot de correction produit.
- **6 rouges** — « ne remet pas l'état/ce que l'écran relit » (bug produit probable) : fuhrparkRepository.zuordnungPeriodeSpeichern (:1612), koordinationRepository.{entscheidungSchliessen,entscheidungZuruecknehmen} (:1949,:1950), nichtkonformitaetenRepository.bewerten (lib/audit/nichtkonformitaeten.js:554), aktenRepository.setzen (projekte/repository.js:155), unterkunftVertragRepository.aendern (:1372).
- **6 rouges** — garde « déjà fait/version changée » qui bloque un retour légitime : dokumentregisterZeigerRepository.{zeigerSchliessen,zeigerSetzen,zeigerSetzenViele} (datencenter/registerRepository.js:392,348,484 — même garde `zeiger_geschlossen`), lnPostfachRepository.prioritaetSetzen (ln/postfachRepository.js:451), dossierRepository.{loesungBestaetigen,wiederOeffnen} (smart/dossierRepository.js:194,211 — même garde `version`).
- **3 rouges** — relecture de preuve (cloche/journal) qui ne retrouve pas la ligne attendue : materialRepository.verbrauchsartSetzen (:2723), notationRepository.stellungnahmeStatus (notation/repository.js:1109), notificationsRepository.erinnern (notifications/repository.js:1494).
- 1 rouge déjà compté dans ① (materialRepository.qrEinzelKategorieSetzen).

Correction : 3 lots distincts selon la sous-cause — le second (6) est le seul où un correctif produit immédiat est recommandé (restaurer l'état antérieur dans la fonction d'annulation) ; le premier (6) demande d'abord de vérifier le monde de preuve.

### ④ AUDIT (entrée manquante au journal) — 7 rouges, 7 portes

planungRepository.writeWeekZusammengefuehrt (data/repositories/planung.js:908), distanzRepository.adresseGeaendert (einsatzsteuerung/repository.js:377), fuhrparkRepository.fahrzeugDokumentAnlegen (:1637), kraftstoffRepository.einreichen (:2518, partagé avec ②), kanalRepository.senden (ln/kanalRepository.js:49), qmFreigabeRepository.freigabeErteilen (projekte/qmFreigabe.js:143), verwaltungRepository.dokumentTypenDublettenZusammenfuehren (:3468).

Non vérifié sur pièces faute de budget — à faire avant de lotir (voir que chaque porte appelle bien `logEreignis` avec le bon `akteur`/nom avant son retour).

## Vérification sur pièces des suspects CLOSED MONTH et GOOD ACTOR/WRONG ACTOR/LIVE RIGHT REMOVED (7 lignes)

Lecture ligne à ligne des preuves brutes `BEWEIS-BANC-*.jsonl` citées par chaque cellule (pas que le `grund` résumé du registre).

### CLOSED MONTH — 3 rouges, les 3 confirmées faux positifs d'instrument

- **bueroRepository.monatOeffnen** (lohn/buero.js:834, preuve `BEWEIS-BANC-2026-12-03.jsonl:396`) : le geste rouvre le mois **2026-11**. Le monde seedé renvoyé par l'appel montre que 2026-11 était bien clos (`verlauf: [{"aktion":"geschlossen", ts:"2026-11-26T12:06"}, {"aktion":"geoeffnet", ...}]`), donc la réouverture est légitime. L'oracle de la preuve attendait pourtant un refus (`motifErwartet: "Büro-Monat {monat} ist nicht geschlossen."`) — hypothèse de précondition fausse par rapport au monde réellement seedé. En plus, le verdict CLOSED MONTH cite le mois « 2026-12 » (`mesure.monat`) alors que le geste porte sur « 2026-11 » : bug de libellé dans le juge lui-même, à corriger dans l'instrument.
- **zeitbefundRepository.abrechnungNachtragen** (zeitbefund/repository.js:975, preuve `BEWEIS-BANC-2026-12-04.jsonl:454`) : `ergebnis.motifErwartet` dit littéralement *« refus introuvable dans la source (voir le compte rendu K4) »* — l'oracle admet n'avoir aucune base documentée pour le refus qu'il attend. Le code (commentaire :949-974) est conçu exprès, par décision 40, pour accepter un Nachtrag après clôture, avec 4 verrous propres (profil, double motif, mois réellement clos, pas de réouverture). Même bug de libellé de mois que ci-dessus.
- **lohnRepository.nachweisErzeugt** (lohn/repository.js:948, preuve `BEWEIS-BANC-2026-12-16.jsonl:35`) : sans rapport avec un mois clos. Le geste envoie `mitarbeiter: "Stefan Huber (M14)"` en texte libre au lieu de la forme structurée attendue par la porte, qui refuse sur « Mitarbeiter ist Pflicht ». La preuve elle-même qualifie ses contrôles voisins NICHT_SPIELBAR en disant : « l'entrée du geste est en cause, pas le rôle ». Au niveau code, CLOSED MONTH est `ohne` (M2, non applicable) sur cette porte.

**Conclusion : les 3 sont à corriger côté générateur de preuve (et le libellé de mois du juge CLOSED MONTH), pas côté application. Ne pas lotir comme bugs produit.**

### GOOD ACTOR — 1 rouge, confirmé faux positif

- **backup.backupWiederherstellen** (lib/backup.js:1653, preuve `BEWEIS-BANC-2026-11-27.jsonl:250`) : l'acteur joué est « master » (profil et drole = master). L'appel passe `optionen: { wer: "Wilfrid Nya", schnappschuss: true }` — **sans `rolle`**. La garde `nurMaster(rolle)` (lib/backup.js:1041-1043) exige `rolle === "master"` exactement ; `rolle` valant `undefined → null` par défaut, elle refuse légitimement avec « Nur der Administrator (Master) darf das. ».

**Conclusion : faux positif confirmé — l'appel de preuve pour cette porte oublie de passer `rolle`. Corriger le générateur de preuve, pas le code.**

### WRONG ACTOR + LIVE RIGHT REMOVED — dokumentAblage.korrekturAnfordern — 2 rouges, question produit ouverte (non résolue)

- **WRONG ACTOR** (lib/dokument/ablage.js:949, preuve `BEWEIS-BANC-2026-11-29.jsonl:376`, art=`feld`, acteur statistiker) et **LIVE RIGHT REMOVED** (même porte, preuve `BEWEIS-BANC-2026-12-04.jsonl:187`, art=`feld`, acteur lnb avec droit « dateien » retiré) : même mécanisme. Le code (commentaire :909-932) ne soumet AU DOMAINE « dateien » que l'art `MANAGER` ; les trois autres arts (`FELD`, `KUNDE`, `PAPIER`) n'ont, par conception documentée, aucun contrôle de droit de domaine (« le fait tient lieu de droit » : personne nommée + motif + document existant). L'oracle de la preuve attend pourtant un refus de rôle pour l'art `FELD` dans les deux cas.

**Conclusion : pas un faux positif propre à classer seul. Soit l'oracle se trompe sur une conception documentée et voulue (2 faux positifs), soit la conception laisse un vrai trou d'autorisation (n'importe quel rôle, y compris un droit retiré, peut déposer une demande `FELD` au nom d'un tiers). Décision produit à prendre avant de lotir dans un sens ou l'autre — non tranché ici.**

### LIVE RIGHT REMOVED — aktenRepository.konsolidieren — 1 rouge, non concluant

- (projekte/repository.js:253, preuve `BEWEIS-BANC-2026-11-28.jsonl:476`, acteur lnb, droit « akte » retiré) : `aktenRolle(drole)` (projekte/repository.js:124-128) préfère l'acteur de SESSION (`verlaufAkteur()`) à l'argument `drole` reçu quand la session porte déjà un profil de la matrice ; la porte retombe en plus sur le global `schreibRechteAktuell()` puisque `schreibRechte` n'est pas passé par le geste (`{drole, akteur, grund}` seulement). Sans trace d'exécution (quel acteur de session était actif, quel était le contenu réel de `schreibRechteAktuell()` au moment de l'appel), impossible de dire sur lecture de source seule si c'est le harnais qui n'a pas bien posé l'acteur/le droit révoqué avant l'appel, ou un vrai trou dans `darfSchreiben("akte", ...)` pour le rôle `lnb`.

**Conclusion : non résolu. Nécessite une trace d'exécution instrumentée, pas une relecture de source.**

## Récapitulatif des 7 suspects

| Ligne | Contrôle | Porte | Verdict de vérification |
|---|---|---|---|
| 1 | CLOSED MONTH | bueroRepository.monatOeffnen | Faux positif confirmé (précondition de monde + bug de libellé de mois) |
| 2 | CLOSED MONTH | zeitbefundRepository.abrechnungNachtragen | Faux positif confirmé (oracle sans base + bug de libellé de mois) |
| 3 | CLOSED MONTH | lohnRepository.nachweisErzeugt | Faux positif confirmé (geste malformé, sans rapport au mois) |
| 4 | GOOD ACTOR | backup.backupWiederherstellen | Faux positif confirmé (rolle manquant dans l'appel de preuve) |
| 5 | WRONG ACTOR | dokumentAblage.korrekturAnfordern | Question produit ouverte, non tranchée |
| 6 | LIVE RIGHT REMOVED | dokumentAblage.korrekturAnfordern | Question produit ouverte, non tranchée (même cause que 5) |
| 7 | LIVE RIGHT REMOVED | aktenRepository.konsolidieren | Non concluant, nécessite une trace d'exécution |

## État du dépôt

`train-8-fonte` (HEAD `31b1c260d`) inchangé. Ce rendu vit uniquement sur la branche `rendu-gate-sweep`, qui ne porte que ce fichier.
