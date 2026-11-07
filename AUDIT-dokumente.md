# AUDIT — Dokumente / LN / Postfach / QM (LAUF 4, prod a1f95e4a4)

Auditeur adverse, sous C. Rien corrigé. Bancs : `bancs/` (à copier sous `src/__tests__/audit-dokumente/` pour les jouer).

## Constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| D-4 | **Bloquant — ALERTE droits** (intégrité de preuve) | `supabase/migrations/20261103180000_s1_lesen_schreiben_schliessen.sql:167` (`file:*` écrit par 14 droits `schreiben.*` différents) → `kv_dateien_schreibbar` / `app_state_schreibbar` | Les 15 profils bureau, dont **QM** (« sieht alles, nur lesend », Inhaber W4 27.10), Statistiker, Fahrgemeinschaft, Unterkunft, réécrivent le binaire d'une pièce qui n'est pas la leur — p. ex. le scan d'un LN **déjà geprüft** désigné par `state:ln` — objet bucket ET ligne KV. L'empreinte K0 (`sha256` dans la valeur) est réécrite avec : la falsification ne se voit pas. Seules fiches de paie et AU sont protégées. | `bancs/a1-bucket-fremde-dateien-pglite.test.js` A4 (qm) et A5 (relevé 15 rôles) ROUGES |
| L-1 | **Bloquant — ALERTE droits** | `supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql:1008` (règle MA `state:ln` = `karte/blocktag`, clé seule) ; `20261028020300_r32_feldprojektion_ln.sql:31` ; garde client seule `src/modules/ln/repository.js:101` | Le Sakra/MA, par `app_state_eigen_schreiben`, ① s'accepte lui-même son LN (`st:"geprueft"`, `pruefer` = lui), ② rabat un LN déjà accepté en `hochgeladen` avec une autre pièce, ③ efface `anzahlAblehnungen` (escalade S-085). Les trois sont acceptés. | `bancs/ln-ma-selbst-akzeptiert-pglite.test.js` ①②③ ROUGES |
| L-2 | **Bloquant — ALERTE fuite** | `supabase/migrations/20261103180000_s1_lesen_schreiben_schliessen.sql:134-136` (`state:sakrakanal`, `state:lnklaerung`, `state:lnanfragen` = `offen`, « DÉCISION : projection » jamais faite) | Tout compte MA lit en REST le message du LN-Management adressé à un autre MA (avec pièce), la Klärung interne LN-Management ↔ Einsatzleitung d'un chantier étranger, la réclamation de LN adressée à un autre. | `bancs/ln-ma-liest-fremdes-pglite.test.js` ①②③ ROUGES (témoin `ln_postfach` VERT) |
| L-3 | Majeur (notifications perdues) | `src/modules/ln/repository.js:327, 381` ; `managementRepository.js:288, 577` | Cloches LN à id fixe et texte identique : un nouveau dépôt après retrait, un 2e refus au même motif, la 2e escalade Einsatzleitung/PM restent « lues » (`meldungUnveraendert`) ; `entfernen` laisse la cloche d'un LN retiré (clic mort). | `bancs/ln-glocke-stumm.test.js` 4 ROUGES |
| N-1 | **Bloquant — ALERTE droits** | `supabase/migrations/20261027040100_app_state_eigen.sql:569-577` (spec `state:notation`, part `notenVorschlaege`) + `app_state_eigen_mischen` l.320-360 | Le MA réécrit le `delta` de sa propre proposition de malus ouverte (−5 → +1, notiz « pünktlich ») via `app_state_eigen_schreiben` ; accepté, puis posé tel quel par `ereignisEntscheiden` (`notation/repository.js:540`). | `bancs/notation-ma-eigen-schreiben-pglite.test.js` N4 ROUGE |
| N-2 | **Bloquant — ALERTE droits** | idem | Le MA dépose lui-même une proposition `{quelle:"puenktlichkeit", status:"vorgeschlagen", delta:40}` : acceptée (`delta` non borné). | même banc, N5 ROUGE |
| Z-1 | **Bloquant — ALERTE droits** | `supabase/migrations/20261103180000_s1_lesen_schreiben_schliessen.sql:131` (`state:anschlaege` = `offen` pour le MA) ; filtre seulement client `anschlaege/logic.js:41`, `hooks.js:79` | Un Aushang adressé à la seule Dispo (`zielgruppe:["dispo"]`) est rendu à tout compte Mitarbeiter par le serveur. | `bancs/brett-zielgruppe-rest-pglite.test.js` Z1 ROUGE |
| N-3 | Majeur (Wortlaut 32) | `20261027040100_app_state_eigen.sql:574` (pas d'`eigen_felder` sur `notenVorschlaege`) | La projection MA de `state:notation` porte ses points (`delta`, `status:angenommen`, `begruendung`) et le barème `regeln` : la note est visible du MA. | notation-ma-eigen N1 ROUGE |
| N-4 | Majeur (notification perdue) | `src/modules/notation/repository.js:770` | Réponse à une Stellungnahme depuis le téléphone : `an: "dispo:"+(s.erstelltVon‖"einsatzleiter")`, or la projection MA retire `erstelltVon` → la cloche va toujours à l'Einsatzleiter, jamais à la Chefin/au Teamleiter qui a demandé. | `bancs/notation-antwort-glocke-adresse.test.js` A1 ROUGE |
| B-1 | Majeur (cloches fausses) | `src/modules/anschlaege/hooks.js:137, 164-178` ; aucun `zurueckziehen` dans le module | Aushang retiré, Zielgruppe resserrée, « außer Kraft setzen », signature faite : les cloches « Neuer Aushang » / « Lesebestätigung fehlt » / rappel restent, ou une cloche « geändert · wichtig » part pour un avis invisible. | `bancs/brett-glocken-nach-loeschen-und-ablauf.test.js` B1-B4 ROUGES |
| Z-2 | Mineur | `state:anschlag_lesungen` lu entier par le MA | Le MA lit toutes les signatures, dont les clés `d:<email>` du bureau. | brett-zielgruppe Z2 ROUGE |
| D-2 | **Bloquant — ALERTE paie/droits** | `supabase/migrations/20261027040400_app_state_lohn_betraege.sql:294` (`app_state_datei_urteil`) ; producteur `src/modules/dokumentation/repository.js:1040-1067, 1252, 1295` | Le PDF archivé d'une **Mitarbeiter-Chronik** ou d'un **Unternehmensbuch** tiré par la GF porte les montants de paie par personne (`betraege:true`), mais le juge serveur ne protège que `abteilungId = 'lohn'` : teamleiter, einsatzleiter, fuhrpark, qm lisent ces PDF (objet bucket ET ligne KV). | `bancs/a3-dokuarchiv-lohnbuch-betraege-pglite.test.js` ROUGE (8 cas) |
| D-3 | Mineur (métadonnée) | `src/modules/dokumentation/archiv.js:166-175` (`archivFuer`) | Le masquage des entrées « avec montants » de l'archive n'existe qu'à l'écran : `state:dokumentationen` se lit entière (titres, n°, `fokus` = nom de la personne, `dateiId`) par les 10 profils sans paie testés. Le PDF du **Lohnbuch** lui-même reste protégé (témoin vert). | même banc, 10 cas ROUGES sur `dateiIdImArchiv` |
| D-1 | **Bloquant** (perte de pièce) | `src/legacy/App.jsx:14891` (SpeicherView.freigebenWoche) ; cause `src/modules/ln/hooks.js:85,782` (perf-0311 `einmal:true`) | « Speicher freigeben » d'une semaine détruit (`dateiEntfernen`, irréversible) le binaire partagé par un LN d'une AUTRE semaine, encore non vérifié. | `bancs/a2-speicher-woche-geteilte-datei.test.js` ROUGE |

## D-2 — ALERTE : PDF archivés avec montants de paie lisibles hors paie

- **Règle serveur.** `app_state_datei_urteil` (20261027040400, l. 285-300) : un `file:doku-*` n'est « fichier de paie » que si une entrée de `state:dokumentationen` le désigne avec `abteilungId = 'lohn'` et `variante <> 'ohneBetraege'`. Sinon NULL → lecture générale (`app_state_lesbar` … `else true`), donc le bucket aussi (`kv_dateien_lesbar`).
- **Producteur.** La Mitarbeiter-Chronik (`abteilungId 'mitarbeiter'`) et l'Unternehmensbuch (`'unternehmen'`) composent les autres livres, dont le Lohnbuch **avec** montants quand le lecteur les voit (`repository.js:1059-1061` : `buecher` et non `ohneGeld` pour master/chefin), puis s'archivent avec `betraege: true` (`repository.js:1252, 1295`) dans `file:doku-<uid>`.
- **Scénario.** La Chefin archive « Mitarbeiter-Chronik Bert » (brut, abzüge, Grundlohn, Zuschläge de Bert). Le Teamleiter — qui a lui-même l'Abteilung « Mitarbeiter-Chronik » (`logic.js:273`) — lit `state:dokumentationen` (D-3), y trouve `dateiId`, et lit `file:doku-…` : il obtient le PDF avec les montants que la décision ③ / R33 lui refuse. Idem Einsatzleiter, Fuhrpark, QM (testés).
- **Banc.** `bancs/a3-dokuarchiv-lohnbuch-betraege-pglite.test.js` — 8 ROUGES (`{objekt:1,kv:1}` attendu `{0,0}`), témoin lohn VERT. Non couvert par coord/droits-fuites (aucun `file:` dans son diff).

## D-1 — la libération de stockage par semaine détruit la pièce d'un LN voisin

- **Cause.** Depuis perf-0311 (03.11), `saveFile(uid(), pf, { einmal: true })` (ln/hooks.js:85 dépôt MA/Sakra, :782 dépôt bureau) rend l'id d'un binaire **déjà au magasin** de même SHA/nom/type (recherche dans les 200 dernières lignes de `state:fileindex`, sans limite de temps). Deux LN peuvent donc désigner le même `file:<id>`.
- **Le geste.** `SpeicherView.freigebenWoche(tag)` (App.jsx:14881-14893) prend les LN de la semaine (`k.split("|")[0]`, l. 14852-14854) et appelle `dateiEntfernen(x.rec.fileId)` pour chacun, sans chercher si une autre clé `state:ln` désigne ce fichier. Le bouton MA « entfernen » (App.jsx:21064-21078) a, lui, cette garde (`gleicheDatei` / `bleibt`) ; `dokumentEndgueltigLoeschen` aussi (`verwaltung/repository.js:996`, `nochBeansprucht`).
- **Scénario.** Le Sakra dépose le LN d'un poste Fr–Mo sur le vendredi (KW45), puis, le lundi, le même PDF sur le lundi (KW46) → même `fileId`. Le bureau vérifie KW45 et clique « Speicher freigeben » KW45 (mot LÖSCHEN). Le LN du lundi (KW46, `hochgeladen`, non vérifié) pointe vers un binaire `null` : la preuve est perdue, « nur über ein Backup ». Même effet sur un billet de corbeille LN (`dateiPapierkorb.fileId`) qui partage le binaire : sa restauration raccroche un fichier vide.
- **Même trou, geste de masse.** `freigebenAlle` (l. 14909-14917) ne libère que des LN à `fileId` non nul : il épargne les billets de corbeille LN mais détruit leur binaire s'il est partagé.
- **Banc.** `bancs/a2-speicher-woche-geteilte-datei.test.js` — ROUGE : `expected null to be truthy`.

## LN / Postfach (sous-audit, bancs rejoués par moi : 10 rouges / 3 verts)

Vérifié conforme : projection `state:ln` du MA limitée à ses Block-Tags, écriture sur le jour d'un autre refusée (42501) ; `state:ln_postfach` illisible pour le MA ; `ln_einreichen` (SQL) contrôle le propriétaire et le statut ; dates Europe/Berlin du LN cohérentes ; aucun calcul d'heures LN ne remonte en paie. Non établi : écran mort LnPostfach, doublon d'upload hors ligne.

## Notation / Schwarzes Brett (sous-audit, bancs rejoués par moi : 10 rouges / 5 verts)

Vérifié conforme : le MA ne lit pas `state:notation` en REST ; sa projection n'a ni `bewertungEreignisse`, ni `schuldfrage`, ni le texte de l'affaire ; il ne supprime ni une Stellungnahme tranchée partagée ni une proposition ouverte ; sa réponse ne garde que `antworten` côté serveur. Erfahrung : réservé Dispo, rien trouvé. Non retenu : expiration d'Aushang hors fuseau Berlin (pas de cas réel).

## Vérifié conforme (pas de constat)

- Papierkorb : lecture `papierkorb_darf_lesen` (Vollzugriff, ou Dokumente + `sonder.papierkorb_lesen` + `schreiben.dateien`), restauration et vidage par la porte serveur seule ; miroir client identique (`papierkorb/logic.js`).
- Lecture `storage` (`lib/dateienSpeicher.js:221-246`) : chaque lecture repasse par `kv_dateien_stand` (RLS) avant le cache par empreinte : pas de fuite entre deux comptes sur un poste partagé.
- Baustellen-Postfach `delLn` : passe par la corbeille LN (`dateiLoeschen`, binaire conservé).

- **Bucket `kv-dateien` (storage.objects) + ligne KV `file:*`** — banc `a1-bucket-fremde-dateien-pglite.test.js`, blocs A0-A3 VERTS (A4/A5 = D-4 ROUGES) sur a1f95e4a4 :
  MA-1 ne lit ni n'écrase la fiche de paie, l'AU ni la pièce déposée par MA-2 (objet et KV) ; 8 rôles bureau sans paie/santé
  (fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft, material, statistiker, lnb, projektmanager) ni lisent ni écrasent ;
  pièce effacée (Art. 17, value null) non réécrite par un autre MA. Témoins positifs (lohn et MA-2 lisent) verts.
  Le lot droits-fuites ne touche pas `file:*` : rien à déduire.

## Points lus sans constat (décisions écrites, PROTOCOLE §0)
- **Nachweise / échéances** : `verwaltung/logic.js` (`tageBis` à minuit local, `dokumentStatus`, `warnStufe` par palier, `laeuftAbListe` par type avec renouvellement et contrôle) cohérents ; cloches `dok-ablauf:*` idempotentes par palier (`ablaufBestand.js`) ; GF-Cockpit lit `laeuftAbListe` (digest « documents expirant », Wortlaut l.27). Le masquage médical côté EL est le Ma-2 de droits-fuites (120510). Pas de constat.
- **DokumentAnsicht / `file:dokp-*`** : `c15_e16_dokp_beteiligt` n'ouvre au MA que sa propre pièce (auteur) d'un document qu'il a signé, sans pointeur. Le reste des Ausgangsdokumente relève de droits-fuites (`dokumente_vor_ganzer_geste`). Pas de constat.
- **Upload LN hors ligne** : `ln/hooks.js:80-95` n'a pas de file d'attente ; l'erreur réseau remonte à l'écran, rien n'est perdu en silence. Décision : le Wortlaut (l.24) limite le hors-ligne au planning et aux Anfragen ; le dépôt de LN n'en fait pas partie → pas de constat.
- **QM** : « sieht alles, nur lesend » tenu pour `state:ln` et `state:anschlaege` (A4), PAS pour `file:*` → D-4.

## Suivi des correctifs
- **doku-d123 @ 52a157175 — VERDICT (21:2xZ, à B.doku et A)** :
  - D-2 **ACCEPTÉ** : migration 20261107115000 (une ligne d'écart avec 20261027040400) ; banc a3 d'origine : 8 cas VERTS, témoin VERT. À poser par A (staging puis prod).
  - D-1 **ACCEPTÉ sous jeton App.jsx** : `lnFreigabeDateien` VERTE sur a2 + 2 cas (`bancs/a2-relecture-d123.test.js`, 3/3) ; le diff du jeton ne s'applique qu'avec `git apply --unidiff-zero` (22520 lignes, esbuild OK).
  - Réserve : partage d'un binaire LN avec une pièce non-LN (dédup perf-0311 sur tout le fileindex) non couvert.
  - D-3 : non traité (mineur), reste ouvert.
- **doku-d123 @ efcf193c3 — D-4 REFUSÉ (21:3xZ)** : migration 20261107115100 refuse non nul → non nul, mais un non-auteur (fuhrpark, qm, statistiker) **vide** puis **réécrit** la ligne KV d'un scan geprüft d'autrui (`bancs/a1…` bloc A6 : `{leer:1, neu:1, obj:0}`). Vider = destruction ; vider+écrire = falsification servie par le repli KV.

## Fin d'audit
Audit du domaine terminé sur a1f95e4a4. À rejouer sur le train 23 dès que C donne le sha : `cp bancs/*.js src/__tests__/audit-dokumente/ && npx vitest run src/__tests__/audit-dokumente/`.
- **doku-d123 @ e61ff108a — D-1 ACCEPTÉ (jeton App.jsx posé, identique au diff ; 61 verts + 10 it.fails D-3)**. D-4 toujours refusé.
- **Arbre fusionné (règle C 21:36Z)** : doku-d123 + droits-fuites ce17d6730 → aucune régression propre au lot (28 rouges identiques avec et sans lot). Hors lot : droits-fuites + prod a1f95e4a4 seuls → 28 rouges médicaux (b2/b3/b4), transféré à C.
- **doku-d123 @ 290fb2b83 — D-4 ACCEPTÉ** (A6 réécrit, un geste par transaction : vert ; rouge sur efcf193c3). Fusion prod + droits-fuites + lot : 28 rouges droits-fuites identiques sans le lot. Lot doku-d123 : D-1, D-2, D-4 acceptés ; D-3 ouvert.
- **notation-brett @ dbe607a4f — ACCEPTÉ** (N-1..N-4, Z-1, Z-2, B-1) : mes bancs verts (A1 avec fixture alignée, prouvée par L6 PGlite) ; bancs w4 modifiés relus (pas de borne baissée) ; fusion prod + droits-fuites + lot : droits-fuites 28 rouges identiques à la base, 85/85 verts sur bancs du domaine.
- **ln-l123 @ 2de44f552 — ACCEPTÉ** (L-1, L-2, L-3) : mes bancs verts (ln-glocke-stumm avec doublure `zurueckziehen` légitime) ; voisins ajustés relus. Fusion prod + droits-fuites + lot : conflit `kvEigen.js` / `w4-kv-eigen-adapter.test.js` → union ; droits-fuites 28 rouges identiques à la base, 111/111 verts sur le domaine.

## État des correctifs (22:1xZ)
Tous les constats Bloquants et Majeurs de l'audit ont un correctif ACCEPTÉ : doku-d123 (D-1, D-2, D-4), notation-brett (N-1..N-4, Z-1, Z-2, B-1), ln-l123 (L-1..L-3). Reste ouvert : D-3 (mineur). Migrations à poser par A : 20261107115000, 115100, 132500, 132600, 192500, 192600. Hors domaine, transféré : droits-fuites + prod = 28 rouges médicaux.
- **Train 24 · notation-brett-t24r @ 9623e2cf5 — ACCEPTÉ (07.11 04:4xZ)** : aucun SQL ; 132500/132600 identiques à dbe607a4f ; le retour 27.10 garde la part MA du Brett (restriction) ; state:notation après retour = plus étroit que S27, sauf erstelltVon (N-4). droits-fuites dans la base ; 406/407, le rouge b1 « Bert confirme » préexiste sur caa4fb306. Réserve : borne NACH_STICHTAG_ENGER affaiblie (notiz au lieu de spec).

## FIN (07.11 05:5xZ)
ÉTAT EN PROD c97397817 : AUCUN correctif n'y est. Les 6 migrations manquent, la garde D-1 d'App.jsx aussi. Le train 23 (dcccbfb32, inclus dans la prod) ne les porte pas. Ils sont tous dans la base du train 24, caa4fb306 (k3/deploy-t24d) : 6/6 migrations, App.jsx avec lnFreigabeDateien. Mes bancs sur c97397817 : 43 rouges attendus (79 tests), ils passeront au vert quand le train 24 sera posé.

FERMÉS PAR VERDICT (correctif accepté ; en prod au train 24) :
- D-1 B perte de pièce LN : doku-d123 @ 290fb2b83 (jeton App.jsx e61ff108a) — ACCEPTÉ
- D-2 B paie (PDF Chronik/Unternehmensbuch) : doku-d123 @ 290fb2b83, migr. 20261107115000 — ACCEPTÉ
- D-4 B pièce d'autrui réécrite/vidée : doku-d123 @ 290fb2b83, migr. 20261107115100 — ACCEPTÉ (après un refus sur efcf193c3)
- L-1 B, L-2 B, L-3 M : ln-l123 @ 2de44f552, migr. 192500/192600 — ACCEPTÉ (union kvEigen au train)
- N-1 B, N-2 B, N-3 M, N-4 M, Z-1 B, Z-2 m, B-1 M : notation-brett @ dbe607a4f, migr. 132500/132600 — ACCEPTÉ ; t24 : notation-brett-t24r @ 9623e2cf5 — ACCEPTÉ
OUVERTS :
- D-3 mineur (métadonnées de state:dokumentationen lisibles hors paie : titre, nom, dateiId ; le PDF lui-même est protégé). Fenêtre : B.doku. Non traité, tenu en it.fails dans doku-d123. Aucune tête attendue.
- Réserves non bloquantes : partage d'un binaire LN avec une pièce non-LN (D-1) ; vue sakrakanal par nom, cas des homonymes (L-2) ; borne NACH_STICHTAG_ENGER affaiblie (t24r).
- Transféré, hors domaine : droits-fuites + prod a1f95e4a4 = 28 rouges médicaux. droits-fuites est depuis dans la base t24 ; je ne l'ai pas re-mesuré ici.
RELECTEUR : rien d'ouvert ne m'attend. Tu peux m'archiver. Si D-3 est pris, ses bancs sont dans bancs/a3.

- **doku-mineurs @ 8d964243f — ACCEPTÉ (07.11 08:2xZ)** : D-3 fermé (115200, archive sans entrées avec montants hors lohn.betraege_lesen), réserve D-1 fermée (nurIn state:ln), réserve L-2 fermée (192610, id seule). 431/431 sur 15 fichiers dont a3 d'origine. Réserve mineure : perf-0311 ⑨ accepte einmal sans nurIn.
**Tous les constats de l'audit sont désormais fermés par verdict.**
- **doku-mineurs @ 55d78bed3 — ACCEPTÉ** : L-2 renumérotée 20261108209900 (sous-plage doku, sans collision), perf-0311 ⑨ exige nurIn ; 20/20.
