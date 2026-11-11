# AUDIT 1111 — domaine Material (lecture seule)

Fenêtre : M2.audit-material · branche `m2/audit-material-1111` · base prod 32h @9a67ffc849, puis fusion de 32i @c15b37dde7 (aucun changement dans `src/modules/material` entre les deux).
Méthode : inventaire, puis lecture ligne par ligne en 5 tranches (repository 1-1230, repository 1228-2720, repository 2720-fin + satellites + serveur, calculs purs, écrans). Chaque faute neuve est prouvée par un banc `.rouge` qui ÉCHOUE sur la prod. Dans chaque banc, la précondition est verte et seule l'assertion finale (le Soll) est rouge.

Connues exclues : `m1/c-material-fix-1111` @0d9396ef1e (demi-pièces n419 / §17.22, unités, virgule, horloge, transfert corrigé d'une seule jambe, motif de Planabweichung, Kaution) et `m2/zero-p004-02-1111` @eb86ea2a41 (428700, réponse à une Übergabe déjà répondue). Chaque faute ci-dessous a été vérifiée **encore présente** sur `origin/m1/c-material-fix-1111`.

## Compte

- Fichiers source lus : **54 / 54** (`src/modules/material`, ~18 900 lignes), plus `src/lib/storage.js` (`seriellesRepository`), `src/components/ZahlFeld.jsx`, les lignes de montage d'App.jsx, et les migrations `state:material` / `material_rueckgabe_einreichen` (20261027035900, 20261108100100, 20261031151000-151300).
- Fautes neuves prouvées : **25** — 1 BLOQUANTE, 21 MAJEURES, 3 MINEURES.
- Plausibles sans banc : 13 (lues dans le code, non prouvées ; A9 est depuis prouvée par l'ancien constat VT2609 material-1).
- Connues rencontrées : 4.
- Anciens audits (ajout de consigne, 21:35Z) : **189 / 189** constats Material lus. 118 corrigés et prouvés, 8 corrigés sans banc, **11 encore présents et prouvés** (11 MINEURES) plus 2 connus, 33 rejetés ou voulus, 17 non vérifiables ici. Détail dans la section « Anciens audits ».

## Bancs rouges

| Fichier | Cas |
|---|---|
| `src/modules/material/__tests__/audit-1111-material-a-bestand-wandert.rouge.test.js` | B1-B5 |
| `src/modules/material/__tests__/audit-1111-material-b-verbrauch-und-loeschen.rouge.test.js` | A1-A6, C3, E3 |
| `src/modules/material/__tests__/audit-1111-material-c-rechnungen.rouge.test.js` | D1-D4, D6, C4, C5 |
| `src/modules/material/__tests__/audit-1111-material-d-schirme.rouge.test.js` | E1, E2 (par la source : pas de DOM de test dans le dépôt) |
| `src/__tests__/audit-1111/material-ma-entlastet-sich-selbst-pglite.rouge.test.js` | C1, A7, C2 (pglite, sous RLS) |
| `src/modules/material/__tests__/audit-1111-material-e-alte-befunde.rouge.test.js` | 11 anciens constats encore présents (section « Anciens audits ») |

## Fautes neuves

| N° | Gravité | Fichier:ligne | Cause | Preuve (sortie sur 32i) | Porteur |
|---|---|---|---|---|---|
| C1 | **BLOQUANTE** | `supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql:1079` (+ `20261108100100:191`) | La règle MA de `state:material.bewegungen` n'a ni `nur_neu`, ni contrôle de `typ` ou de `menge`. Le salarié écrit une `rueckgabe` neuve à son nom, ou met sa propre sortie à 0 : il se décharge seul, sans Prüfung ni photo. Le client, lui, l'envoie par la porte étroite. | rueckgabe acceptée (version 8) ; sortie 5 → 0 acceptée (version 9) | M2.chef-serveur-2 |
| A7 | MAJEURE | même règle (pas de partie `nichtErhalten`) | Le geste « Material nicht erhalten » est offert au MA (SakraMappe, App.jsx:19976), mais le serveur refuse son écriture : le MA ne peut jamais signaler. | 42501 « nichtErhalten: dieser Teil wird hier nicht verändert » | M2.chef-serveur-2 |
| C2 | MAJEURE | `supabase/migrations/20261031151300_k1_material_rueckgabe_mengengrenze.sql` (`material_rueckgabe_einreichen`) | Aucune règle de pièce entière : 0,5 sur un article en Stück passe (ancien client, rejeu de la file `ausstand`). Le client corrigé et le serveur ne disent pas la même règle. | Rückgabe 0,5 écrite, error null | M2.chef-serveur-2 |
| B1 | MAJEURE | `src/modules/material/repository.js:1435` et `:1294` ; cause `logic.js:1462` (`transferQuelle`) | La contre-sortie `transfer_strittig` (marchandise jamais arrivée) est traitée comme une sortie du comptoir. Un Fehlschlag (même automatique, 14 jours) ou un refus la rembourse au Lager. | imLager 24 au lieu de 18 | M1 |
| B2 | MAJEURE | `repository.js:1702-1730` ; `logic.js` `stornoTeil` | Le Storno d'une Ausgabe déjà `fehlgeschlagen` n'est pas refusé. Il solde la sortie SUIVANTE du même homme sur la même Baustelle. | imLager 24 au lieu de 21 (3 pièces encore portées disparaissent) | M1 |
| B3 | MAJEURE | `repository.js:2304` (`annahmeKorrigieren`) | `zurueck = gesamt − erhalten` sans plafond « draußen » (celui du n°312). Corriger en « abgelehnt » une remise déjà rendue rembourse une 2e fois ; le reste négatif avale la sortie suivante. | imLager 24 au lieu de 21 | M1 |
| B4 | MAJEURE | `repository.js:2181-2193` (`bewegungMengeKorrigieren`) | Les plafonds ne visent que `ausgabe`/`rueckgabe`. Corriger un Verlust 2 → 5 ne recalcule pas `bestand` : 3 pièces fantômes au Lager. | imLager 8 au lieu de 5 | M1 |
| B5 | MAJEURE | `repository.js:1543` (`fehlschlagAufheben`) | Ne voit pas que la ligne strittig a été soldée par une Rückgabe au comptoir. Lever le Fehlschlag remet 6 pièces dehors alors qu'elles sont sur l'étagère. | imLager 18 au lieu de 24 | M1 |
| A1 | MAJEURE | `repository.js:953` ; `logic.js` `rueckgabeStand` (appelle `artikelStand` sans `verbrauch`) | Le plafond du retour ignore le Verbrauch déjà soldé. 8 sortis, 6 consommés : un retour de 8 est accepté, 6 pièces consommées « ressuscitent ». | retour accepté | M1 |
| A2 | MAJEURE | `repository.js:405-412` (`verbrauchBuchen`) | `jeBaustelle[k] ?? null` : 0 dehors donne `null` = « non mesuré », et la clé est lue sans `normName`. Verbrauch sans plafond. | 50 consommés sans sortie : accepté ; 9 sur 2 sortis (autre casse) : accepté | M1 |
| A3 | MAJEURE | `repository.js:1170-1180` (`bewegungLoeschen`) | Aucune garde `transferId` (le correctif connu ne couvre que la correction de quantité). Effacer une seule jambe crée du stock dehors fantôme. | draussen 10 au lieu de 5 | M1 |
| A4 | MAJEURE | même porte | Aucune garde `stornoVon`. Effacer le retour d'un Storno remet dehors une sortie marquée annulée. | draussen 5 au lieu de 0 | M1 |
| A5 | MAJEURE | `repository.js:1200-1215` (`bewegungenLeeren`) | Vide `bewegungen` et `rueckgaben` mais pas `verbrauch` : les consommables consommés remontent au stock. | bestand 20 au lieu de 14 | M1 |
| A6 | MAJEURE | `src/modules/material/nichterhalten.js:247` (`uebergabenFuer`) | Ne regarde ni `storniert`, ni `geplantFuer`, ni `fehlgeschlagen` : un signalement se ferme sur une sortie annulée ou seulement planifiée. | `erledigt` au lieu de `offen` (2 cas) | M1 |
| C3 | MAJEURE | `repository.js:3005-3006` (`defektErledigenRoh`) | Porte oubliée par le correctif §17.22 : `m > 0` seulement. Jeter 0,5 pièce passe. | bestand 3,5 | M1 |
| D1 | MAJEURE | `logic.js:1009` (`artikelStand`), `:2085` (`offeneRueckgaben`) | Les mouvements sont rangés par le texte EXACT de la Baustelle, les portes comparent par `normName`. « T12-C » et « t12-c » sont deux chantiers : retour compté « sans sortie », radar qui réclame des pièces que personne ne porte. | draussen 5 / imLager 5 au lieu de 0 / 10 | M1 |
| D2 | MAJEURE | `logic.js:1113` | Toute `rueckgabe` `defekt` est comptée defekt au Lager, y compris la jambe de départ d'un transfert : la pièce est comptée dehors ET defekt. | imLager 2 / defekt 4 au lieu de 6 / 0 | M1 |
| D3 | MAJEURE | `logic.js:1902` (`baustelleEnden`), `:1932` (`baustelleEnde`) | Lit le PREMIER titre du bloc, pas celui du jour (la règle déjà corrigée dans `materialVerlauf`, l.329). Beta n'a jamais de fin ; Alpha finit 3 jours trop tard. | fin de Beta = null | M1 |
| D4 | MAJEURE | `src/modules/material/wochenRueckblick.js:95-97` | Le Verlust n'est pas retiré de `offen` de la paire, puis il est rajouté : compté deux fois dans `fehlend`. | fehlend 4 au lieu de 2 | M1 |
| E1 | MAJEURE | `components/MaterialAktionSheet.jsx:193-195` ; `components/MaterialMaBereich.jsx:549` (puis App.jsx:15409/15761 et MaterialMaBereich:478 `m.menge = menge`) | `vorgabe.menge` est le RESTE (plan − dehors), mais la quantité sortie devient le TOTAL du plan ; la Baustelle choisie n'est pas comparée à `vorgabe.baustelle`. Plan 10, 8 dehors, 3 de plus (ou sur un autre chantier) → la ligne du plan passe à 3. | reste = 2 (vert) ; condition sans `vorgabe.baustelle`, total écrasé (rouge) | M1 (copie A.chef-uniques pour le rappel d'App.jsx) |
| E2 | MAJEURE | `components/MaterialVerfolgung.jsx:160-188` | L'effet de la veille des 14 jours appelle `fehlschlagVerbuchen` sans garde `darfIchSchreiben`, et la porte ne vérifie aucun droit. Un Teamleiter (lecture seule) écrit le Fehlschlag « System (automatisch) » ; refus serveur répété à chaque rafraîchissement, écriture réelle en mode local. | effet sans garde (rouge) | M1 |
| E3 | MAJEURE | `components/MaterialVerfolgung.jsx:1084-1088` ; `repository.js:1637` (`transferBuchen`) | Le transfert propose et accepte les pièces déjà rendues par le MA (en Prüfung). Ensuite la Freigabe de cette Rückgabe est refusée (« bereits zurückgebucht »). | transfert de 5 accepté | M1 |
| C4 | MINEURE | `src/modules/material/matBereiche.js:41-42` (`artikelUnterMindest`) | Le badge compare le Bestand brut, le tableau compare le disponible (`imLager`). | badge 0, tableau 1 | M1 |
| C5 | MINEURE | `src/modules/material/ausgabeRueckgabe.js:101` | La liste « Ausgabe » montre `wer` (le Lager) avant `empfaenger` : le receveur n'apparaît nulle part. | « 3 Stück Lager Test » | M1 |
| D6 | MINEURE | `src/modules/material/baustellenSicht.js:165-170` (`imZeitraum`) | `String(ts).slice(0,10)` = jour UTC, alors que `navFilter` donne des jours de Berlin. Un retour à 00:30 le lundi tombe dans la semaine d'avant. | absent de la KW46 | M1 |

## Plausibles (lues, sans banc)

| N° | Gravité estimée | Où | Ce qui est lu |
|---|---|---|---|
| A8 | MINEURE | `repository.js:1110-1130` (`vorschlagEntscheiden`) | Deux `sSet` successifs, pas de `clientRequestId` vers `bewegungBuchen` : sous collision, la sortie peut être rejouée (après 10 s) ou rester sans décision. |
| A9 | MINEURE | `repository.js` `inventarFeld`, `inventarLoeschen` | Pas de contrôle de droit dans la porte (seulement `torWache`, muet sans `drole`), contrairement à `inventarSpeichern`. `inventarLoeschen` efface un article encore dehors, et laisse orphelins ses `verbrauch` et `nichtErhalten`. |
| A10 | MINEURE | `components/MaterialMaBereich.jsx:546` (Mitnahme) | `bewegungBuchen` sans `clientRequestId` : un renvoi après une réponse perdue pose une 2e sortie. |
| B7 | MINEURE | `repository.js:1380`, `:1885` | Mois clos incohérent : `fehlschlagVerbuchen` n'a pas de contrôle ; `rueckgabeEntscheiden` juge le mois du DÉPÔT (une Rückgabe du 31.10 ne peut plus être ni acceptée ni refusée une fois octobre clos). |
| B8 | MINEURE | `repository.js:1656` (`transferBuchen`) | Seul le premier porteur devient `absender` ; `einheitNr: null` sur les deux jambes (l'unité QR garde son registre sur A). |
| C6 | MINEURE | `repository.js:243-244` (`monatSperrePruefen`) | `catch { return; }` : une panne de lecture ouvre le mois clos. |
| C7 | MINEURE | App.jsx:1472 et :3008 | `seedeDemoMaterial` sans `await` (démo seulement). Porteur : A.chef-uniques. |
| C8 | MINEURE | `repository.js:3256` (`mieteRueckgabeBestaetigen`) | Un double envoi lève une erreur au lieu de rendre l'existant. |
| D5 | MINEURE | `src/modules/material/materialWoche.js:219` | `nochDraussen` compense un article par un autre (calcul par Baustelle, tous articles confondus, borné à 0). |
| D7 | MAJEURE | App.jsx:15766 → `bestandsLage` | MaterialLage reçoit une ligne de `materialVerlauf` par JOUR planifié : le stock dehors est multiplié par le nombre de jours. Porteur : A.chef-uniques. |
| D8 | MINEURE | `src/modules/material/sucheQuellen.js` (`wochenPositionen`) | Premier titre du bloc, même famille que D3. |
| E4 | MINEURE | `src/components/ZahlFeld.jsx` dans `BaustellenQr.jsx:146`, `MaterialMaBereich.jsx:259` | Au-dessus de `max`, le parent garde le dernier préfixe valide (« 15 » → « 1 ») ; au blur l'écran revient à 1 avec le message d'erreur. Le correctif c-material-fix étend ce montage à quatre champs. |
| E5 | MINEURE | `components/MaterialVorschlaege.jsx` (`entscheiden`) | `setBusy(true)` après `await frage()` : deux clics, deux dialogues, deux décisions possibles. |

## NON COUVERT (aucun banc avant cet audit)

- Règle serveur MA de `state:material.bewegungen` : aucune tentative d'écriture `rueckgabe`/`ausgabe` par le MA lui-même (C1).
- Écriture MA de `nichtErhalten` en pglite (A7) ; demi-pièce et mois clos dans `material-rueckgabe-grenzen-pglite` (C2).
- Fehlschlag ou refus sur `transfer_strittig` avec contrôle du stock (B1) ; Storno après Fehlschlag (B2) ; `annahmeKorrigieren` après une Rückgabe (B3) ; correction de `verlust`/`schaden` (B4) ; `fehlschlagAufheben` après retour (B5).
- `stornoAufheben` : un seul banc (bauB) ; rien sur un storno de ligne fehlgeschlagen ni sur le mois clos de la levée.
- `bewegungLoeschen` sur une jambe de transfert ou une ligne `stornoVon` (A3, A4) ; `bewegungenLeeren` avec des `verbrauch` (A5).
- Retour direct après Verbrauch (A1) ; plafond de Verbrauch à 0 dehors ou en autre casse (A2).
- `meldungStand` face à une sortie storniert / geplant / fehlgeschlagen (A6).
- `defektErledigen` avec une quantité décimale (C3).
- Casse de la Baustelle dans `artikelStand` / `offeneRueckgaben` (D1) ; `zustand` de la jambe de départ d'un transfert (D2) ; `baustelleEnde(n)` avec des titres par jour (D3) ; `materialWochenRueckblick` avec un Verlust (D4) ; `baustellenFiltern` autour de minuit à Berlin (D6).
- `onPlanMengeAendern` des deux feuilles (E1) ; garde de rôle de la veille des 14 jours (E2) ; transfert face aux Rückgaben en Prüfung (E3).
- `artikelUnterMindest`, `rueckgabenInPruefung` (C4).
- `mitarbeiterEntfernt` : rejeu, et ligne `transfer_strittig` du partant.
- `vorschlagEntscheiden` sous collision (A8) ; `inventarLoeschen` d'un article encore dehors (A9).
- `ohneUnberuehrtenKatalog` / dérivés R33 ; chemin `miete-zeilen` (`mieteZeilenSchreiben`, repli sur le blob) ; `geparkteNachholen` avec l'interrupteur « an ».
- `stornoTeil` : aucun banc ne le cite (couvert seulement à travers audit-mat-01).
- Sammel-Rückgabe en échec à mi-boucle (second clic qui rejoue un transfert déjà écrit) ; `LagerAbgleich.vereinheitlichen` (toast avant toute écriture, `updateWeek` non attendu).
- `sammelRueckgabePlan` : unités QR déjà en Prüfung reprises.

## Connues rencontrées

- Storno d'une seule jambe de transfert (`ausgabeStornieren`) : CONNUE, écrite comme dette par m1 (`origin/m1/c-material-fix-1111:src/modules/material/__tests__/dette-un-transfert-est-deux-lignes.test.js:28`), non corrigée. Pas de banc refait ici, puisqu'elle est connue.
- Demi-pièce à `rueckgabeEinreichen`, `transferBuchen`, `verlustBuchen`, `bewegungBuchen`, Mitnehmen : CONNUE (m1/c-material-fix §17.22, n419). Hors correctif : C2 (serveur) et C3 (`defektErledigen`).
- Transfert corrigé d'une seule jambe (`bewegungMengeKorrigieren`) : CONNUE (m1 950a148194). Hors correctif : A3 (`bewegungLoeschen`).
- Écriture du blob entier par le salarié dans `uebergabeBestaetigen`, double réponse à une Übergabe : CONNUE (P004-02, 428700). Ne ferme pas C1.

## Ce qui est juste (vérifié, bancs verts)

Passage à l'heure d'hiver et règle des 7 jours (`berlinPlusTage`), point des milliers dans `mengeZahl`, storno et fehlschlag écartés des deux côtés (`einheitSaldo`), Verlust/Schaden qui soldent, plancher de `lagerInventar`, idempotence `clientRequestId` (K12, D-IDEM), deux vrais Verbrauch identiques (audit-mat-09), mois clos de `bewegungLoeschen`/`bewegungenLeeren` (audit-mat-11), Verlust effacé qui rend le Bestand (audit-mat-04). RPC `material_rueckgabe_einreichen` : quantité finie dans ]0 ; 100000], plafond `material_rueckgabe_rest` sous `for update`, appartenance, rejeu idempotent.

## Anciens audits (état sur la prod 32i @c15b37dde7)

Lus : BUGS-947 (RAPPORT-L06, L06-material, le patch S177-4, les entrées Material de TOUS-LES-BUGS, RAPPORT-CLOTURE, TRAIN-3-DETTES, ROUTAGE-DEPUIS-L11), TEST-ULTIME (REGISTRE-DEFAUTS, RETEST-QUEUE, FRAGEN-WILFRID, INVARIANTS), TEST-FINAL (RESULTATS, 02-AUDIT-CODE, 03-AUTH-DROITS), AUDIT-FINDINGS, AUDIT-STATE, ARCHITEKTUR-AUDIT, BLOC27B-AUDIT, AUDIT-TRACEABILITY, SICHERHEITSAUDIT-2026-09-12, W4-SCHREIBMATRIX-LUECKEN, SIM5-2026-10-21, VT2609 BE-BEFUNDE, AUDIT-BUSINESS-2026-10-30, BUSINESS-AUDIT-20261104-E3…E9, REVUE-1111, revue-1111, PREUVES-1111, inventaire-zero/32d.

Vérification BUGS-947 : les 10 commits L06 (2401f593e, ea1c2e100, ab15aea8e, e94bbda32, 84522f8ec, 94cfdf291, 587c671bf, 4461997c6, 5c31f2c96, dd41b2fb3) et le commit i18n 329694862 sont VRAIMENT dans 32i. Le patch L06-S177-4 est appliqué. `src/__tests__/bugs947/l06/` : 11 fichiers, 165/165 verts.

### Compte par état

| État | Nombre |
|---|---|
| CORRIGÉE-PROUVÉE | 118 |
| CORRIGÉE-SANS-BANC (= NON COUVERT) | 8 |
| ENCORE PRÉSENTE, prouvée par banc rouge | 11 (+ 2 CONNUES) |
| REJETÉE / VOULUE | 33 |
| NON VÉRIFIABLE ICI | 17 |
| **Total lu** | **189 / 189** |

### Encore présentes (banc `audit-1111-material-e-alte-befunde.rouge.test.js`)

| Réf ancien audit | Gravité | Fichier:ligne (32i) | Ce qui reste | Porteur |
|---|---|---|---|---|
| BUGS-947 RAPPORT-L06 §10 (reste) | MINEURE | `repository.js:283` (`mitStammdaten`) | Un article du catalogue reçoit `createdAt = maintenant` à chaque lecture (03-01 → 11-11 pour le même article). | M1 |
| VT2609 material-1 (+ A9) | MINEURE | `repository.js:829` (`inventarFeld`) | Porte sans contrôle de droit, et aucun écran ne l'appelle : `bestand` passe à 500 sans rôle. | M1 |
| VT2609 mitarbeiter-1 | MINEURE | `MaterialMaBereich.jsx:320-345` | La Teilannahme part au magasin sans motif et revient en toast d'erreur. C'est une DETTE écrite le 17.09 (« décider au pupitre ») : décision jamais prise. | M1 (décision : A) |
| VT2609 mitarbeiter-2 | MINEURE | `MaterialMaBereich.jsx:310-311` | « Alles annehmen » est fermé tant que la photo n'est pas vérifiée, mais le `title` ne le dit pas. | M1 |
| VT2609 material-4 | MINEURE | `App.jsx:15508` | Le bandeau « MATERIAL-AUSGANG ANNULLIERT » de l'onglet Woche compte les annulations de toutes les semaines. | A.chef-uniques |
| VT2609 material-6 | MINEURE | `App.jsx:15776` | `verbrauch30: a.verbrauch30` est lu sur une fiche qui ne le porte jamais : le volet Überbestand n'apparaît jamais. | A.chef-uniques |
| VT2609 material-7 | MINEURE | `MaterialLage.jsx:78` | `wiederverwendung` ne reçoit ni `team`, ni `storniert`, ni `benutzt` : 4 rangs sur 5 sont inatteignables. La logique pure est juste (verte). | M1 |
| VT2609 material-9 | MINEURE | `MaterialScan.jsx:34` | La mémoire anti-double-scan (`useRef`) se perd au démontage : la même fiche se rouvre. | M1 |
| VT2609 material-13 | MINEURE | `MaterialVerfolgung.jsx:711-723` | Le mois clos n'est dit qu'APRÈS les deux boîtes remplies (`mengeKorrigieren`, `annahmeKorrigieren`). | M1 |
| TEST-ULTIME RETEST-QUEUE l.218 | MINEURE | `logic.js:1491` (`echtzeitUebersicht`) | Le filtre « storniert » est proposé (`MAT_STATUS`), mais aucune ligne de ce statut n'est jamais produite. | M1 |
| TEST-FINAL S-066 n°19 | MINEURE | `repository.js:1867` (`rueckgabeEntscheiden`) | L'écran exige le motif d'un refus, la porte l'accepte vide. | M1 |

CONNUES : VT2609 material-12 (correction d'une seule jambe de transfert = m1/c-material-fix 950a148194) ; inventaire-zero/32d `audit-knopf-ohne-grund` (`MaterialMiete.jsx:204`, Kaution sans title = m1/c-material-fix ce9fb8a374, « pris par M1.ba-05 »).

### Corrigées sans banc (NON COUVERT)

| Réf | Où la correction vit | Risque |
|---|---|---|
| BUGS-947 S177-5 | `repository.js` `seedeDemoMaterial` (`Promise.all(semis)`) | un retour en arrière (démo) ne rougit aucun banc |
| BUGS-947 L06 §11③ | `scripts/v10/lauf4/kontrollen.mjs:2584` (bloc `monat` d'`annahmeKorrigieren`) | contrôle généré, pas de cas vitest |
| VT2609 einsatzleiter | `BaustellenPostfach.jsx:1447` (`ic="🧰"`) | lisibilité seulement |
| VT2609 material-2 | `App.jsx:~15368` (`MatTeamMsg` → `mitteilungNotif` + `sendeAlle`) | la cloche peut disparaître sans rouge |
| VT2609 material-3 | `App.jsx:15430`, `readOnly={!kannMaterial\|\|!!matZu}` (15659-15698) | onglet Woche éditable sans droit si la garde tombe |
| VT2609 material-8 | `App.jsx:~15772` (`v.date\|\|v.monday`) | ancienneté fausse sans rouge |
| VT2609 material-11 | `MaterialVerfolgung.jsx:177-184` (`catch` → `delete` + toast) | aucun banc ne cite `fehlschlagGebucht` ; aggrave E2 (refus rejoué) |
| TEST-FINAL S-065 | `MaterialMaBereich.jsx` (« Noch ein Foto… ») | le message peut disparaître sans rouge |

### Rejetées / voulues (33) et ce que cet audit rouvre

- BUGS-947 TOUS-LES-BUGS §E : 31 suspicions rejetées, motif écrit sur chaque ligne. Rejets revérifiés sur 32i et toujours fondés : S170-2, S170-3, S171-7 (ZahlFeld), S173-5, S170-4, S171-2, S172-5, S176-4.
- **Deux rejets que cet audit ROUVRE** : S177-6 (« null = non mesuré, voulu ») = **A2** (0 dehors donne null, donc aucun plafond) ; S175-5 ≈ **D1** (casse de la Baustelle).
- À surveiller : S173-6 et S173-7 (rejeu de la Sammel-Rückgabe, listé NON COUVERT ci-dessus), S176-2 (storniert compté dehors, voisin de B2).
- VT2609 material-5 : i18n, décision du propriétaire du 26.10 « allemand seul » (`src/i18n.js:1-8`).
- VT2609 material-10 : la veille des 14 jours est voulue (fiche S99) ; son défaut de rôle est E2.
- RETEST-QUEUE l.21 : la relance côté homme reste « Einsatz fini » (Wortlaut 163 ①).

### Non vérifiables ici (17)

- RETEST-QUEUE l.91, 102, 108, 112, 114, 123 : gardes du bundle déployé.
- l.25, 183, 187 : un vrai compte MA.
- l.219 : 14 jours réels.
- l.268 : aucun article sérialisé en prod.
- l.270 : porteur supprimé (cf. NON COUVERT `mitarbeiterEntfernt`).
- l.7 : un tri, pas un défaut.
- AUDIT-BUSINESS G45 : temps de chargement sur appareil.
- MATRICE-RLS ligne `state:material` : seule la porte est mesurée (la part MA est C1).
- BUGS-947 §B.8 « Rückgabe refusée comptée deux fois » : aucun scénario.
- W4 Hinweise « Demo laden » (App.jsx:3393, sans garde `DEMO`) : Fachfrage jamais tranchée, et l'affichage de l'écran landing en prod ne se mesure pas en local.

### Liens avec les fautes neuves

A1 ↔ RQ l.269 / n394 ; A2 ↔ S177-6 (rejet rouvert) ; A6 ↔ S176-5 ; A8 ↔ S178-6 ; A9 ↔ S178-2 / VT2609 material-1 ; B1 ↔ S172-7 ; B2 ↔ S176-8 / S176-2 ; B3 ↔ n312 / S177-4 ; B5 ↔ S176-7 ; B7 ↔ S177-1 ; C1 / A7 ↔ W4 ; D1 ↔ S175-4 / S175-5 ; D6 ↔ S168-6 ; E1 ↔ S176-1 ; E2 ↔ S172-3 / VT2609 material-10-11 / RQ l.219.

### Autres domaines, encore ouverts selon les anciens audits (non vérifiés, à router par M2)

kraftstoff `periodenKey` (mois en fuseau machine) ; `lib/dates.js` `isoDay` et `revDate` (UTC) ; verlauf `aktionen.js` (« Materialbewegung storniert » pour Kraftstoff) ; L01 non faits (Hinweise indexés par position, id d'Einsatz positionnel, `lib/lohn.js:752` `||` au lieu de `??`, ROLE_TOPICS pour un drole inconnu, PIN master figé) ; TRAIN-3 §5 (`chatRepository.abteilungPosteingang` sans droit, `"J-"+n` hors `tt`) ; RETEST-QUEUE l.88 (`state:lohn`), l.216 (Bereitschaft), l.223 (motif d'un Tagesstatus Storniert), l.224-225 (Unterkunft), l.227 (Plan) ; INVARIANTS l.173 (compte carburant orphelin), Q15 ouvert ; BUSINESS-E5 (alerte de document sans cron) ; RAPPORT-CLOTURE §5 (4 décisions en attente).

État : FINI.
