# AUDIT 1111 · Unterkunft, Baustellen, Projekte, Dokumentation

Fenêtre : M2.audit-unterkunft-projekte (lecture seule du code).
Base : prod `coord/train-ecrans-5` = 32i @c15b37dde7 (la consigne disait @9a67ffc849, ancêtre).
Branche : `m2/audit-unterkunft-projekte-1111`. Bancs rouges : `src/__tests__/audit-1111-uk-pj/` (17 fichiers, 21 tests, tous rouges sur 32i). Préfixe `aup-` : les noms `uk-0x`/`pd-0x`/`dat-0x` de `src/__tests__/m2-s-chantier/` (fautes SERVEUR en `it.fails`) sont d'autres fautes.

État de départ : bancs du domaine (`src/modules/{unterkunft,projekte,dokumentation,dateien}`) = 298 fichiers, 2693 tests, **tous verts**.

## 1. Inventaire

Lus : **114 / 114** fichiers de code (hors bancs) : unterkunft 44 (31 logique + 13 écrans), projekte 27, dokumentation 25, dateien 10, et en lib 8 (`baustellen-adresse`, `treffpunktRecht`, `baustellenOrt`, `adresseUmbenennen`, `baustellenArchiv`, `fileindex`, `files`, + `lvCockpit`/`kontrolleErfassungSpeichern` côté projekte).

| Domaine | Écritures (clé / table / RPC) | Porte (droit) | Bancs |
|---|---|---|---|
| Unterkunft · maisons, séjours | `state:unterkunft` | `torWache("unterkunft")` (master, chefin, einsatzleiter, verwaltung, unterkunft) ; `mitarbeiterEntfernt` ohneWache (cascade Verwaltung) | très couvert |
| Unterkunft · Zuordnungen | `state:unterkunft_zuordnungen` | idem | `aendern` : 1 banc |
| Unterkunft · Verträge, Zahlungen, Regeln | `state:unterkunft_vertraege`, `_zahlungen`, `_regeln` | idem | couvert (sauf beenden sur bail expiré) |
| Unterkunft · Entscheidung, marque EL | `state:unterkunft_entscheidungen`, `_entscheidung_regeln`, `state:unterkunft:elmarke` | idem | couvert |
| Projekte | `state:projekte`, `state:kundenkataloge` (projekte), `state:nachtraege` (nachtrag ; Abrechnen ln), `state:akten` + compteur `state:dokumentationen` (projekte/akte/checkliste_abzeichnen), RPC `akten_zeilen_setzen` | `torWache("projekte", je…)` | couvert |
| QM-Freigabe | `state:qm_freigaben` | qm_freigabe | wortlaut-270 |
| Kontrolle | `dokumentAblage.kontrolleErfassen` + registre NK | — | u4, r34 |
| Dokumentation | `state:dokumentationen` (sSeriell), `file:doku-*` + `state:fileindex`, `state:dokumentation_regeln` | torWache dokumentation ; `dokuFehler` sauf `vorbereitet` | archivieren-*, depot, buecher |
| Dateien | `state:dateien_status`, `state:dateien_archiv`, `state:baustellenfotos`(+`_papierkorb`), `state:lohnexporte` | torWache dateien + darfDateien | nombreux |
| lib/files | `file:<id>`, `state:fileindex` | serveur : append seul pour un MA | 59 / 14 / 7 |
| Adresse Baustelle | `stammdaten.baustellenAdr` + `baustellenAdrFelder` (via setStammdaten, App.jsx) | client : droit `baustellen.adresse_bearbeiten` ; serveur : gf-c-12 (CONNUE) | 2–3 |

Côté serveur : la parité « matrice client = matrice SQL » est déjà gardée par `src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js` (matrice dérivée du code). Non refait ici.

## 2. Fautes neuves (banc rouge sur 32i)

| Réf | Gravité | Où | Cause | Banc | Porteur (propriétaire du module, AGENTS-1111 §4) |
|---|---|---|---|---|---|
| aup-uk-01 | MAJEURE | `unterkunft/logic.js:528` `vertragsZeitraum` + `:594` `monatsKostenAm` | bail Beendet/Storniert écarté → repli fiche sans terme → `kostenMonat` court sans fin (fausses dettes, faux Leerstand, Statistik) | `aup-uk-01-miete-nach-vertragsende` | M1.r28 |
| aup-uk-02 | MAJEURE | `unterkunft/buchhaltung.js:81-84` | Ist = legacy + clé sœur sur le même mois (zahlungsStand, lui, écarte le legacy) → Ist doublé | `aup-uk-02-buchhaltung-ist-doppelt` | M1.r28 |
| aup-uk-03 | MAJEURE | `dokumentation/buecher/unterkunft.js:91` | livre d'une semaine : loyer du mois entier, sans prorata ; « je Kopf und Nacht » ×4 | `aup-uk-03-belegungsbuch-woche-kostet-einen-monat` | M1.r28 |
| aup-uk-04 | MAJEURE | `unterkunft/repository.js:1539` `Vertrag.beenden`, `:1292` `Zuordnung.beenden` ; écrans `UnterkunftVertraege.jsx:90/376`, `UnterkunftZuordnungen.jsx:124/278` | « beenden » sur une ligne expirée pose `bis = heute` → le bail est PROLONGÉ, un mois de loyer naît | `aup-uk-04-beenden-verlaengert-abgelaufenen-vertrag` (2 tests) | M1.r28 |
| aup-uk-05 | MINEURE | `unterkunft/repository.js:1268` `Zuordnung.aendern` | pas de garde `zuordnungDoppel` (anlegen l'a, AUD-D12-002) → une ligne devient copie et sort des comptes | `aup-uk-05-zuordnung-aendern-macht-doppel` | M1.r28 |
| aup-uk-06 | MAJEURE | `unterkunft/sucheUnterbringung.js:41`, `components/UnterkunftSucheAufgaben.jsx:59-78` | 2e « Haus zuordnen » après succès : clef neuve, `ausserHaus` ignore la maison même → second séjour identique, sans question | `aup-uk-06-haus-zuordnen-zweimal` | M1.r28 |
| aup-pj-01 | MAJEURE | `lib/adresseUmbenennen.js:30-40`, appel `legacy/App.jsx:8772` | renommage : seul `baustellenAdr` suit ; `baustellenAdrFelder` (lat/lon/geprueft) reste sous l'ancien nom ; clé exacte (casse ignorée par la lecture, pas ici) | `aup-pj-01-umbenennen-verliert-koordinaten` (2 tests) | A.chef-lib (+ A.chef-uniques pour App.jsx) |
| aup-pj-02 | MINEURE | `lib/baustellen-adresse.js:91` | « Straße, Werk 2, Mannheim » → `land: "Mannheim"` | `aup-pj-02-adresse-zerlegen-stadt-als-land` | A.chef-lib |
| aup-pj-03 | MAJEURE — **CONNUE (M1.ba-04 F7, m1/ba-04-chantier-1111 @c01ad04696 : banc vert là-bas, pas encore en prod)** | `projekte/export.js:61,87` | PDF projet : lignes = plan, Summe = Ist corrigé, sans un mot (l'écran avertit) | `aup-pj-03-projekt-pdf-summe` | M1.c-projekte |
| aup-pj-04 | MAJEURE | `projekte/repository.js:770` `nachtragAendern`, `lvLose.js:106` | Menge corrigée par « Bearbeiten » n'atteint pas `positionen[]` ; le LV ne lit que `positionen` → Soll/alarme faux | `aup-pj-04-nachtrag-menge-erreicht-lv-nicht` | M1.c-projekte |
| aup-pj-05 | MINEURE | `projekte/logic.js:483` | numéro = nombre + 1 ; un trou (Nachtrag resté au Papierkorb, `papierkorb/ganz.js`) donne un numéro déjà porté | `aup-pj-05-nachtrag-nr-doppelt` | M1.c-projekte |
| aup-pj-06 | MAJEURE | `projekte/repository.js:425-472` | suppression en deux écritures ; 2e tombée → rejeu sort à `schonWeg` → Nachträge orphelins pour toujours, comptés « offen » | `aup-pj-06-projekt-loeschen-halb` | M1.c-projekte |
| aup-dk-01 | MAJEURE | `dokumentation/repository.js:1140` + `archiv.js:96` | archive sans PDF (`dateiFehler`) : même empreinte → `neu:false` → jamais redéposée. Correction INCOMPLÈTE de S117-5 (RAPPORT-L08 promet « se refait en retéléchargeant ») | `aup-dk-01-archiv-ohne-pdf-bleibt-ohne` | M1.c-projekte |
| aup-dk-02 | MAJEURE | `dokumentation/repository.js:1483` `archivMitBelegen`, `:1538` `postfachArchiv` | lecture tombée (getFile null hors ligne) écrite « Datei nicht mehr im Speicher » dans le ZIP remis à un tiers | `aup-dk-02-zip-sagt-verloren-statt-unlesbar` | M1.c-projekte |
| aup-dk-03 | MINEURE | `dokumentation/repository.js:1405` `senden` | `stand: "vorlaeufig"` en dur ; `erstellen` passe `r.stand` | `aup-dk-03-senden-immer-vorlaeufig` (banc de source) | M1.c-projekte |
| aup-uk-07 | MINEURE | `unterkunft/repository.js:1539` `Vertrag.beenden`, `:1292` `Zuordnung.beenden` | ancien **VT #111** encore présent : motif blanc accepté (grund: null), les jumelles `wiederOeffnen` l'exigent | `aup-uk-07-beenden-ohne-grund` (2 tests) | M1.r28 |
| aup-dt-01 | MINEURE | `dateien/logic.js:309` `postfachKraftstoff` | ancien **VT #124** encore présent : Tankbeleg déposé directement → `maName` vide (« ⛽ — »), `erfasstVon` ignoré | `aup-dt-01-tankbeleg-ohne-autor` | M1.r30b |

Compte : **17 bancs rouges, 16 fautes neuves** (aup-pj-03 = CONNUE M1.ba-04 F7, relevée après envoi ; FAUTE corrigée au bus) — BLOQUANTE 0, MAJEURE 10 (+1 connue), MINEURE 6. Aucune ne bloque un geste du terrain (pas de BLOQUANT TERRAIN) (dont 2 anciens constats VT2609 encore présents : aup-uk-07, aup-dt-01 ; et aup-dk-01 = correction incomplète de S117-5).

Voisinage noté : aup-pj-06 (rejeu CLIENT qui ne finit jamais la suppression) est voisine de **pd-05** (`m2-s-chantier/pd-projekte-rechte-pglite`, refus SERVEUR de la 2e étape au statistiker) : même état final, causes et porteurs différents.

## 3. Constats sans banc rouge (relevés, NON prouvés ici — à trancher ou à vérifier)

Signalés par la lecture, vérifiés au code, mais sans banc (intention douteuse, ou banc trop coûteux pour cette fenêtre) :
- Unterkunft : cloche « Bedarf offen » ne compte que `zuordnungen.geplant`, pas les séjours posés (`glocken.js:92`, `logic.js:1294`) — deux autorités se contredisent (intention à confirmer).
- Unterkunft : `beenden`/`stornieren` rejoués après panne de `planAbgleichen` : échéances fantômes ; `planAbgleichen` écrit `_zahlungen` depuis la file des Verträge (perte possible d'un `erfassen` concurrent).
- Unterkunft : cloches « Bett doppelt » / « Zweimal Miete » survivent à `tagSetzen`, `mitarbeiterEntfernt`, `loeschen`, `aufenthaltEntfernen` (jumeau).
- Unterkunft : `elMarkeSchalten(false)` retire la marque AVANT `entscheidungZuruecknehmen` (refus si mois clos) → état à moitié.
- Unterkunft : `geldZahl` (`monatsTore.js:216`) : « 1.150,50 » → 0 (latent, aucun écran ne l'appelle).
- Unterkunft écrans : Entscheidung `zuruecknehmen`/`kandidatEntfernen`/`rueckblickSpeichern` sans garde `einmal` ; « extern » garde l'ancienne source ; Waechter marque `getan` avant l'appel ; km écrase la saisie ; refus « bereits bezahlt » = toast rouge ; `buecher/unterkunft.js:120` ignore `regeln.vertragWarnTage`.
- Projekte : Mangel renommé → seconde Nichtkonformität (`kontrolleErfassungSpeichern.js:109`) ; Kontrollbogen écrit mais NK tombée → bouton gris, Mängel suivants hors registre ; Ist négatif accepté (`repository.js:383`) ; facture citée par deux Lose déduite deux fois (`lvLose.js:97`) ; `baustellenOrt` avec `days` contenant null (forme non observée).
- Dateien : reprise LN/Tankbeleg avec un AUTRE fichier réutilise la clef (`BaustellenPostfach.jsx:338/413`) → ancien fichier gardé, nouveau orphelin ; ZIP « mit Belegen » : `fehlend` non dit à l'écran (`DokumentationBereich.jsx:158`) ; `erstellen({vorbereitet})` sans `dokuFehler` ; cache 15 min de `dateiAblegen` (`lib/files.js:98`) entre onglets.

## 4. NON COUVERT (aucun banc), avec le risque

- `nachtragAbrechnen` : ni format ni doublon de Rechnungs-Nr. (à trancher : une facture peut couvrir plusieurs Nachträge).
- `nachtragKandidaten` + Nachtrag `storniert` : candidat bloqué pour toujours (règle à trancher).
- `zeitraumAus` (LV) avec date Excel numérique → Zeitraum vide sans un mot.
- `loseZusammenfuehren` : Abruf « LN n » manuel + importé → Mengen doublées.
- `AkteAnsicht.probeLaufen` : try/finally sans catch.
- `treffpunktDarf` : garde d'écran seulement ; avec l'interrupteur EIN, aucun banc serveur.
- `addFoto` (`BaustellenPostfach.jsx:482`) : refus après `saveFile` → orphelin (niveau écran).
- `fotoWiederherstellen` / `baustelleArchivieren` à moitié écrits.
- `senden` + déduplication de cloche en mode tables (RLS) : non vérifié.
- `fileindexKoepfePruefen` avec `groesse: null`.
- `fuerAuftraggeber` réassemble au lieu de reprendre l'aperçu.
- `belegungWiederOeffnen` ne refait pas l'annonce Bett/Haus.
- `belegen`/`freigeben`/`korrigieren` : date non ISO → `anlegenMonate` = [] → verrou des mois clos contourné (écrans actuels : ISO).
- `sammelZuweisen` rejoué (`doppelt`) : surbooking compté deux fois possible (`ukBedarf.js:282`).
- Les 24 livres L08 et 22 corrections L13/autres « CORRIGÉE-SANS-BANC » (§5).

## 5. Anciens audits

### BUGS-947 (L08, L13, et entrées du domaine des autres lots)

Les 9 commits L08 sont ancêtres de la prod ; le contenu de `bugs947/integration` est entré par fusions (marqueurs `BUGS-947 Sxxx` présents). Bancs rejoués sur 32i, tous verts : `bugs947/l08` + `l13` (38 fichiers, 495 tests), 21 bancs l01/l03/l04/l05/l07/l09/l10 (186), `l16/l16-vivants` (38), `l04/JOSAN-V2-L02` (6), mod/rev-dokumentation-1111 + parcours-048 (75).

| Réf | État 32i | Banc ou preuve |
|---|---|---|
| JOSAN-V2-F11…F14, S103-7, S100-6, S118-1/S115-5..7 | CORRIGÉE-PROUVÉE | `bugs947/l08/*` |
| S100-5, S101-1/4/5/6, S102-1, S103-3/4/6, S104-7 | CORRIGÉE-PROUVÉE | `l08/MEDIUM-dateien-datencenter` |
| S100-8 … S105-5 (14) | CORRIGÉE-PROUVÉE | `l08/LOW-dateien-datencenter` |
| S110-4 … S118-4 (17) | CORRIGÉE-PROUVÉE | `l08/LOW-dokumentation` |
| S104-1 | REJETÉE | RAPPORT-L08 (durcissement gardé `l08/S104-1`) |
| S117-5 | REJETÉE (prescription) — **mais la correction annoncée est incomplète : voir aup-dk-01** | RAPPORT-L08 § S117-5 ; aup-dk-01 rouge |
| 24 corrections des livres (S110-6..8, S111-1..6, S112-3/6/8, S113-1/2/3/6/7, S114-1/3/4/6/8, S116-5, S118-5) | CORRIGÉE-SANS-BANC | commit 45be6c415 ; S114-3/-4, S116-5 rejoués à la main : justes. Risque : régression silencieuse des comptes |
| 48 constats L13 (S184..S200, Statistik/Unterkunft/Projekte) | CORRIGÉE-PROUVÉE | `bugs947/l13/*` |
| R1-16, R1-17, R1-20 ; JOSAN-V2-L01/L09/L10/L16/L17 | CORRIGÉE-PROUVÉE | `l13/R1-*`, `l13/C-SUR-routes`, `l13/JOSAN-V2-L09` |
| S184-2/5/7/8, S188-6, S191-6, S192-3, S198-2/3/7 | CORRIGÉE-SANS-BANC | code présent (AkteAnsicht, KontrolleVorbereiten, statistik, unterkunft/logic.js:140,1782) ; gestes d'écran |
| R1-13, R1-15, S042-5 | CORRIGÉE-PROUVÉE | `l04/*` |
| S043-6, S043-8 | CORRIGÉE-SANS-BANC | `lib/baustelleCascade.js:2291,2545` ; S043-6 = un console.warn, l'utilisateur ne voit rien |
| S046-3/7/8, S047-1, JOSAN-V2-R01 | CORRIGÉE-PROUVÉE | `l03/*` |
| S046-4/5, S053-4/5/7, S108-2 | CORRIGÉE-SANS-BANC | `lib/checkliste.js:454`, `lib/dokument/original/checkliste.js`, `DiagnoseView.jsx:1336` |
| S183-4, S056-2, S050-5, S187-8 | CORRIGÉE-PROUVÉE | `l10/S183-4`, `l05/*` |
| S160-7/8, S161-1/2, S157-5 (Rechnungsnummer) ; S155-5..8 (Leistungszeitraum) ; S159-8, S160-1/2 | CORRIGÉE-PROUVÉE | `l09/*` |
| S011-2, S133-2, S129-2, S027-6, S029-6, S041-7, S072-7, S079-7, S121-2/4 | CORRIGÉE-PROUVÉE | `l01`, `l03`, `l04`, `l07`, `l10` |
| A#6, A#53 / A.2 LL1811 | CORRIGÉE-PROUVÉE | `l04/JOSAN-V2-L02`, `l16/l16-vivants` |
| S066-5, S157-3, S160-4, S183-5 | REJETÉE | RAPPORT-L14:252, RAPPORT-L09, TOUS-LES-BUGS partie E |
| **A#5-① / X5** | **ENCORE PRÉSENTE** | `legacy/App.jsx:9886` clef `${wi}_${bi}` ; `addWeek` (l.2606) / `copyWeek` re-trient sans remapper `state:hinweise` → la note glisse de semaine (écran, vue MA, `.ics` via `lib/woche.js:1344`). Gardé VERT tant que le défaut vit par `l16/l16-vivants` « A#5-① » (RAPPORT-L16 E.11). Porteur : A.chef-uniques |

Compte BUGS-947 (domaine) : CORRIGÉE-PROUVÉE ≈ 157 · CORRIGÉE-SANS-BANC 46 · REJETÉE 7 (dont S117-5, rouvert partiellement par aup-dk-01) · ENCORE PRÉSENTE 1 · NON VÉRIFIABLE 0.

### Autres audits (E3…E9, GESAMT-K4, REVUE-1111, TEST-ULTIME, TEST-FINAL, SIM5, VT2609, audits généraux)

Sources lues sans constat de ce domaine : E4, E7 hors #14, SIM5 (BUG-REPORT / REJECTIONS vides, DECISIONS = paie, SOLL-ABGLEICH = Statistik), TEST-FINAL 02/03 (cahiers SOLL ; TF-131 conforme à q11), ARCHITEKTUR-AUDIT, AUDIT-STATE, BLOC27B, AUDIT-TRACEABILITY (« conforme »), revue-1111/, PREUVES-1111 (matrice, aucune faute nommée), offene-anker.json (gestes de recette, pas des défauts). ~40 bancs rejoués : verts, sauf `lauf4/sceaux-morts-aucun-de-plus` (CONNU, M2.sceaux).

| Réf | Source | État 32i | Banc ou preuve |
|---|---|---|---|
| AUD-D12-006 p.2 (cloches UK serveur) | E3 | CORRIGÉE-PROUVÉE | `audit-e3/e3-unterkunft-fristen-glocken-pglite`, `unterkunft/__tests__/aud-d12-006-…` |
| E5 §5 / E6⑥ (clic de cloche UK mort) | E5/E6 | CORRIGÉE-PROUVÉE | `audit-e6/e6-storno-und-unterkunft-ziel-pglite` |
| E6 dokument_ma_setzen | E6 | CORRIGÉE-PROUVÉE derrière interrupteur `dokumente:ma_direkt` (AUS) | `audit-e7/e7-dokument-ma-direkt-pglite` ; état prod NON VÉRIFIABLE ICI |
| E7 #14 (`unterkuenfte.status` vide) | E7/E8 | REJETÉE (faux positif : c'était une Zahlung) | CHECK `unterkuenfte_status_liste` en prod ; reste : `anlegen`/`aendern` n'ont pas de liste fermée de statut (NON COUVERT) |
| E9 #19 (`dokumentationen.art`) | E9 | CORRIGÉE-PROUVÉE | `audit-e9/e9-status-check-4-pglite` |
| G17 | K4 | VOULUE (Wilfrid 09.11, K4 Q9 c) | `dateien/__tests__/g17-archivieren-dialog-ehrlich` |
| G18, G24, G25, G26 | K4 | CORRIGÉE-PROUVÉE | `luecke-g18-…`, `aud-d14-005-…`, `g25-nachtrag-archiv-pglite`, `gf03-pj02-server-pglite`, `mod-projekte-1111-tueren-und-rechnen` |
| G22 (Marge « gesichert » négative) | K4 | ENCORE PRÉSENTE par défaut (correctif P-15 derrière `read_from["projekte:marge-ohne-erloes"]`, AUS) ; état prod NON VÉRIFIABLE ICI | `rev-projekte-1111-p15-…` vert sur la branche « an » seulement. Décision d'allumage = A |
| G23 (Ist compte le futur) | K4 | CORRIGÉE-PROUVÉE ; reste NON COUVERT : aucun « Plan wird noch geladen » pendant le chargement tardif (`lib/ladeplan.js:29`, −240 j) → Ist trop petit sans un mot | `aud-d14-004-ist-bis-heute` |
| K4 propositions #1, Backup (11 clés), défaut 11 TEST-FINAL, VT #0, #24, #48, #107, #109, #110 | K4 / AUDIT-FINDINGS / TEST-FINAL / VT2609 | CORRIGÉE-SANS-BANC | `ProjekteBereich.jsx:479`, `lib/backup.js:358`, `fahrgemeinschaft/logic.js:866`, `App.jsx:21070`, `BaustellenPostfach.jsx:1447`, `ProjekteBereich.jsx:827`, `UnterkunftHaeuser.jsx:578`, `unterkunft/repository.js:124`, `UnterkunftZuordnungen.jsx:277` |
| P018-1, audit n°14/15/16, 088-1, H4 | REVUE-1111 dokumentation | CORRIGÉE-PROUVÉE | `parcours-018-1111/…`, `lot-k6-dokumentation-audit-14-15-16`, `parcours-088-1-…`, `buecher.test.js` (dette : `tagen`/`dez` recopiés dans `buecher/lohn.js:22`, `verwaltung.js:25`) |
| §5 bucket `dateien` | SICHERHEITSAUDIT | CORRIGÉE | migration `20261027030000_dateien_storage_bucket.sql`, mesurée dans PREUVES-1111 |
| `file:*` `foto:*` `fileindex` lisibles | W4 | VOULUE (W4 : « Verweigern als Default nicht machbar », `REST_LESBAR`) | fileindex durci pour le MA (20261108100100) |
| n89, n75, n114, n115, n123, n125, n126 ; Q14/Wortlaut 168 ; n250, n253, n254 ; auslaufend | REGISTRE / RETEST / INVARIANTS | CORRIGÉE-PROUVÉE | bancs `n…` verts ; `n359-…` |
| VT #15 (adresse du Kasten ≠ carnet) | VT2609 | VOULUE (K1 30.10) | `lib/baustellen-adresse.js:62-66` |
| VT #22, #29, #74/#75/-2#12, #108, #125/#126/#127 | VT2609 | CORRIGÉE-PROUVÉE | `m2-s-chantier/uk-droits-16-pglite`, `aud-d14-005`, `l08/MEDIUM-…`, `sim5-monatssperre-…`, `rev-projekte-1111-p069-…`, `audit-1011-m4-…` |
| VT #104 (Tankbeleg orphelin) | VT2609 | CORRIGÉE en partie ; NON VÉRIFIABLE ICI (le Beleg reste sans Zuordnung sans nouvel essai) | `BaustellenPostfach.jsx:440-475` |
| **VT #111** (beenden sans motif) | VT2609 | **ENCORE PRÉSENTE** | `aup-uk-07` rouge |
| **VT #124** (auteur du Tankbeleg « — ») | VT2609 | **ENCORE PRÉSENTE** | `aup-dt-01` rouge |
| VT #11 (signalement UK du MA sans trace pour lui) | VT2609 | ENCORE PRÉSENTE (classe C, UX) — sans banc ici | `ProfilMaquette.jsx:290-300`, `App.jsx:20087` → A.chef-uniques / M1 ma-profil |
| VT #112 (Teilbezahlt et In Klärung même ambre) | VT2609 | ENCORE PRÉSENTE (cosmétique) — sans banc ici | `UnterkunftVertraege.jsx:32-33` |
| Akte sans dateien (parcours-089) | REVUE | CORRIGÉE-PROUVÉE | `rev-phasec-1111/akte-ohne-dateien-sagt-warum` ; le `.rouge` de `parcours-089-1111` est VERT : à renommer (signalé) |
| 32d wortlaut-459 | inventaire-zero | CORRIGÉE-PROUVÉE (CONNUE) | `wortlaut-459-keine-nativen-listen` |
| 32d sceau mort `unterkunftVertragRepository.stornieren` | inventaire-zero | ENCORE PRÉSENTE — CONNUE (M2.sceaux, fichiers BEWEIS interdits ici) | `lauf4/sceaux-morts-aucun-de-plus` rouge |

Compte autres audits : CORRIGÉE-PROUVÉE 25 · CORRIGÉE-SANS-BANC / CORRIGÉE 13 · ENCORE PRÉSENTE 7 (G22 par défaut, reste G23, VT #11, #111, #112, #124, sceau — dont 2 prouvés ici par banc rouge, 1 CONNU) · REJETÉE / VOULUE 4 · NON VÉRIFIABLE ICI 3 (interrupteurs E6 et G22 en prod, VT #104).

**Total anciens constats lus : ≈ 264** (BUGS-947 ≈ 211, autres ≈ 52) → CORRIGÉE-PROUVÉE ≈ 182 · CORRIGÉE-SANS-BANC ≈ 59 · ENCORE PRÉSENTE 8 · REJETÉE / VOULUE 11 · NON VÉRIFIABLE 3.

Constats d'AUTRES domaines croisés, encore ouverts (à router par M2) : sceau mort `kanalRepository.senden` (teamleiter) ; REVUE 22-ln P032-1/3/4/5 non vérifiés ; REVUE bestaetigung (retour WhatsApp d'un MA renommé → 0 Schicht) ; revue-1111 durchfuehrung H3 (Krankmeldung « krank-df » non retirée) ; K4 G2/G3/G5 (charge réseau `state:dokumente`/Datencenter).

## 6. CONNUES (non refaites)

- Croisement M1.ba-01…10 (branches m1/ba-*) : seule aup-pj-03 est déjà prise (ba-04 F7). aup-pj-01, 02, 04, 05, 06 restent rouges sur m1/ba-04-chantier-1111 (vérifié).

- gf-c-12 (adresse Baustelle écrite sans le droit, serveur) — PRIS par chef-serveur-2 (428800).
- U10 de `a/rev-unterkunft-1111` (efface un séjour) — régression connue, hors prod.
- wortlaut-459 (select natif UnterkunftBuchhaltung) @0e4b652a94.
- PR-verw-l-04 (state:dokumente 8 Mo), files.js FILEINDEX (sémantique prod, A.chef-lib), P023-f4, P047-f4.
- sceaux 2026-12-03 (unterkunft monat-zu) — M2.sceaux.
