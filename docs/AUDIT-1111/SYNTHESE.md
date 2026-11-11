# SYNTHÈSE des audits 1111 (M2.synthese-audits)

Base : la prod `origin/coord/train-ecrans-5`. Les 9 rapports `docs/AUDIT-1111/<dom>.md` sont fusionnés sur cette branche (`m2/synthese-audits-1111`) : lohn, plan (+ `plan-anciens/`), material, flotte, unterkunft-projekte, verwaltung, komm, serveur, transverse. Les audits ont été faits sur 32i @c15b37dde7.
Bus lu jusqu'à 23:16Z (`origin/coord/bus-1111`). Rapports M1 lus pour les doublons : `RAPPORT-m1-ba-{01,02,04,05,06,08,09,10}-*.md`. ba-03 et ba-07 n'ont pas de RAPPORT.
Lecture seule : ce fichier ne change aucun code.

**Clé des messages.** « …abcd » = les 4 derniers caractères de l'id d'un message du bus. On le retrouve avec `git log origin/coord/bus-1111 --format=%s | grep abcd`, ou avec `ls inbox/*/*abcd.md`.
**« pris ».** « oui » = un « PRIS », un RENDU ou une branche de correction cite la faute. « accusé seulement » = le destinataire a écrit un ack ou « routé à … », sans preneur. « non » = ni l'un ni l'autre.

## Comptes

| domaine | lignes | neuves | anciennes (banc) | BLOQ | MAJ | MIN | BLOQUANT TERRAIN | pris | double prise | accusé seulement | non pris |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Lohn | 29 | 23 | 6 | 3 | 14 | 12 | 0 | 3 | 0 | 22 | 4 |
| Plan | 14 | 12 | 2 | 0 | 6 | 8 | 1 | 5 | 0 | 1 | 8 |
| Material | 36 | 25 | 11 | 1 | 21 | 14 | 1 | 4 | 1 | 22 | 9 |
| Flotte | 31 | 26 | 5 | 0 | 13 | 18 | 2 | 14 | 2 | 2 | 13 |
| UK/Projekte | 17 | 15 | 2 | 0 | 11 | 6 | 0 | 1 | 0 | 0 | 16 |
| Verwaltung | 22 | 16 | 6 | 0 | 10 | 12 | 2 | 16 | 0 | 1 | 5 |
| Komm | 14 | 13 | 1 | 0 | 3 | 11 | 0 | 10 | 0 | 4 | 0 |
| Serveur | 8 | 5 | 3 | 0 | 2 | 6 | 0 | 8 | 0 | 0 | 0 |
| Transverse | 15 | 6 | 9 | 0 | 8 | 7 | 0 | 3 | 1 | 2 | 9 |
| **total** | **186** | **141** | **45** | **4** | **88** | **94** | **6** | **64** | **4** | **54** | **64** |

- Les 4 BLOQUANTES : L14, L15 (montants de paie, **personne ne les a prises**), L21 (prise par chef-serveur-2, 429600) et C1 (prise par chef-serveur-2, 429300).
- Les 6 BLOQUANT TERRAIN :
  - F-PLAN-09 : corrigée (a/f-plan-09-1111 @c0f20ca59f), reste à la faire partir en prod ;
  - A7, W-03, R-01 : **pris deux fois** ;
  - AV-06 : **sans porteur** ;
  - AV-16 : prise (A.u-app1).
- Toutes les fautes de la table ont un message au bus. Les relances de la synthèse (23:19Z) sont listées en (c).
- Les anciens constats non devenus fautes ne sont pas dans cette table : voir (e) et chaque rapport.

## (a) Table unique des fautes (186 lignes, classées : BLOQUANTE, puis BLOQUANT TERRAIN, puis MAJEURE, puis MINEURE)

| id | domaine | gravité | BLOQUANT TERRAIN | fichier:ligne | faute | porteur | banc | msg bus | pris |
|---|---|---|---|---|---|---|---|---|---|
| L14 | Lohn | BLOQUANTE | non | src/modules/lohn/nachweis.js:274 (→ :586/:619) | contrat de fin de mois : passage à `_oz` le 16.10 efface les Zuschläge d'avant | M1 | l14 | …05c0 | non (accusé seulement : M1 → routé à M1.ba-03) |
| L15 | Lohn | BLOQUANTE | non | src/modules/lohn/nachweis.js:1225 (:1139-1149) | une Schicht non payée le 25.12 supprime le Feiertag payé | M1 | l15 | …05c0 | non (accusé seulement : M1 → M1.ba-03) |
| L21 | Lohn | BLOQUANTE | non | supabase 20261028020400:91-125 + 20261028020000:489 ; AzkModusJeMa.jsx:25-27 | réglages paie Lohnbuchhaltung dans app:stammdaten : « ok », rien écrit | M2.chef-serveur-2 (+ écran M1) | l21 (6 rouges) | …55i2 | oui : M2.chef-serveur-2, …42bz (migration 429600, branche m2/zero-l21-lohn-stammdaten-1111) ; part écran M1 : non |
| C1 | Material | BLOQUANTE | non (faille de droit, pas un geste bloqué) | supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql:1079 (+20261108100100:191) | règle MA de `bewegungen` sans nur_neu ni typ/menge : le MA se décharge seul | M2.chef-serveur-2 | pg | 2l1j | oui : M2.chef-serveur-2, ack « pris » + …pmzr → 429300, m2/zero-material-ma-1111 (AUS) |
| F-PLAN-09 | Plan | MAJEURE | oui (confirmer son planning, MA) | src/lib/planKopie.js:51 | `inhaltGleich` par JSON.stringify : clés réordonnées par jsonb → « veraltet », refus rouvert | A.chef-lib | plankopie-jsonb (PGlite) | …yb0n ; URGENT …0o39 | oui, corrigé : A.chef-lib, pris …szpl, RENDU …14yi, branche a/f-plan-09-1111 @c0f20ca59f (banc rouge → vert) |
| A7 | Material | MAJEURE | oui (« Material nicht erhalten » du MA, refus 42501) | même règle (20261027035900:1078-1083), geste App.jsx:19976 | aucune partie `nichtErhalten` pour le MA : il ne peut jamais signaler | M2.chef-serveur-2 | pg | 2l1j ; BLOQUANT 5rr8 (+ copies …tewp, …qrfe, …o7x3) | **PRIS DEUX FOIS** : M2.chef-serveur-2 (429310, …pmzr) ET M1.ba-05 (418400+, …p2qc 23:14Z) |
| W-03 | Flotte | MAJEURE | **oui** | 040100:557 / 040770:348 ↔ kraftstoff/repository.js:3478 (`doppelTor`) | vue MA sans `doppelFreigaben` : second Tankbeleg libéré jamais déposable | M2.chef-serveur-2 | idem | …m1i7 (+ M1 …-M1-nj8b) | **PRIS DEUX FOIS** : M2.chef-serveur-2 (429410, …pmzr) ET M1.ba-05 (…p2qc) |
| R-01 | Flotte | MAJEURE | **oui** | supabase 20261031500200 R-F2 ↔ fuhrpark/repository.js:950-968 | R-F2 ignore `fahrzeugeArchiv` : véhicule avec coûts non supprimable | M2.chef-serveur-2 | fuhrpark-R-01-loeschen-server (pglite) | …vxxb (+ M1 …-M1-klfy) | **PRIS DEUX FOIS** : M2.chef-serveur-2 (429420, …pmzr) ET M1.ba-05 (…p2qc) |
| AV-06 | Verwaltung | MAJEURE | **oui** | verwaltung/repository.js:3593 (carte `je`) ↔ src/lib/roles.js:1746 | Teamleiter genehmigt l'Urlaub mais urlaubVerbuchen/Stornieren refusés : solde trop haut | ? (A.chef-uniques refuse roles.js, correctif étroit dans repository.js, porteur à désigner par A) | av-06-teamleiter-urlaub-verbuchen | …575j ; …gmi8 ; …214509Z-…-A-enbu ; …214543Z-…-M1-pg65 | non (accusé seulement) : A.chef-uniques ack « - » + …fmtc (refus roles.js) ; M1 ack « routé … AV-06 → M1.ba-03 » (…k2ki) sans « pris » de M1.ba-03 ; A.chef-uniques …baef attend encore le porteur |
| AV-16 | Verwaltung | MINEURE | **oui** (si le TL doit pouvoir retirer) | verwaltung/repository.js:3593 ↔ src/legacy/App.jsx:19369 (et :18646) | bouton « × » ouvert au Teamleiter, cascade refusée : toast d'erreur | A.u-app1 | av-16-teamleiter-mitarbeiter-entfernen | …575j ; …0pgd ; …214512Z-…-A-gfh1 ; …214545Z-…-M1-f1tf | oui : A.u-app1 lotc, …fmtc (le bouton suit la porte) |
| L01 | Lohn | MAJEURE | non | src/lib/lnw.js:342-347 | `lnwStunden` perd les Stichtage : NZ/FZ du LN ≠ paie | A.chef-lib | l01 (2) | …n3o4 | non (aucun accusé) |
| L02 | Lohn | MAJEURE | non | src/lib/lohn.js:1076 | « 00:00–24:00 » paie 1380 min ; le commentaire dit 0 | A.chef-lib | l02 | …n3o4 | non |
| L03 | Lohn | MAJEURE | non | src/lib/lnw.js:303 ; src/lib/lnwMaterial.js:1049 | « 24:00 » refusé au LN alors que la paie l'accepte | A.chef-lib | l03 | …n3o4 | non |
| L04 | Lohn | MAJEURE | non | src/modules/lohn/buero.js:648-660, :947-951 | Konditionen Büro non datées : Fixgehalt futur change octobre ouvert | M1 | l04 | …05c0 | non (accusé seulement) |
| L11 | Lohn | MAJEURE | non | src/modules/lohn/abzugVerfuegbar.js:34 | « verfügbar » ignore le Vorschuss ancien format : double retenue possible | M1 | l11 | …05c0 | non (accusé seulement) |
| L12 | Lohn | MAJEURE (statistique) | non | src/modules/lohn/logic.js:1919 | `mindestAusGeld` perd funktion/status : plancher 8 h dans Firmenkosten | M1 | l12 (2) | …05c0 | non (accusé seulement) |
| L16 | Lohn | MAJEURE | non | src/modules/lohn/nachweisVorlage.js:188-189 ; nachweisPdf.js:302-316 | PDF signé sans ligne AZK Folgemonat : Gesamt ≠ somme des lignes | M1 | l16 | …05c0 | non (accusé seulement) |
| L17 | Lohn | MAJEURE (option 13wochen) | non | src/modules/lohn/urlaubsentgelt.js:58-65 | moyenne 13 semaines compte des Schichten non payées | M1 | l17 | …05c0 | non (accusé seulement) |
| L18 | Lohn | MAJEURE | non | src/modules/lohn/vertragsWochen.js:46 | Soll hebdo au contrat d'aujourd'hui, ignore `vertragVerlauf` | M1 | l18 | …05c0 | non (accusé seulement) |
| L19 | Lohn | MAJEURE (Berlin) | non | src/modules/lohn/nachweis.js:312 | nuit du 24./25.10 : Pause imprimée −0,5 h | M1 | l19 | …05c0 | non (accusé seulement) |
| L22 | Lohn | MAJEURE | non | G40 supabase 20261109110000 | l'EL répond aux Lohnklärungen sans lire `state:lohnklaerung` : réponse perdue | M2.chef-serveur-2 | l22 (2) | …55i2 | accusé seulement (« L22/23/28 suivent ») |
| L23 | Lohn | MAJEURE | non | src/modules/lohn/components/NachweisTab.jsx:137-177 (+ serveur state:nachweis) | « AZK Vormonat » écrit sans garde de mois clos, client ni serveur | M1 (écran) + M2.chef-serveur-2 (serveur) | l23 ② | …05c0 ; …55i2 | accusé seulement (M1 → ba-03 ; chef-serveur-2 « suivent ») |
| L25 (anc.) | Lohn | MAJEURE | non | src/lib/woche.js:827 + src/modules/zeitbefund/leser.js:154 | l'Ist suit la case : nouvelle personne payée 660 au lieu de 480 min | A.chef-lib + M1 (zeitbefund) | l25 (2) | …n3o4 ; copie …05c0 | non |
| L28 (anc.) | Lohn | MAJEURE | non | supabase 20260912170000_lohn_buero_prozesstabellen.sql:131-134 | `lohn_ma_uuid` par lower(name) sans `aktiv` : homonyme parti gagne | M2.chef-serveur-2 | l28 | …55i2 | accusé seulement (« suivent ») |
| F-PLAN-01 | Plan | MAJEURE (latente, AUS) | non | src/modules/verwaltung/components/PlansperreJeFunktion.jsx:53, :68 → verwaltung/repository.js:621 | la case envoie le type entier rendu : deux postes, la première case est perdue | M2 | plansperre-zelle-veraltet | …jdii | oui, corrigé : M2.fix-plan, m2/fix-plan-1111 @281cf1a56d (…4d9s) ; plansperre.je_funktion reste AUS |
| F-PLAN-02 | Plan | MAJEURE (latente, AUS) | non | src/modules/verwaltung/plansperreLage.js:11 (contre einsatzsteuerung/logic.js:538) | la Lage ignore l'homme sans fonction (lu Helfer par la porte) : compte et dialogue faux | M2 | plansperre-lage-ohne-funktion | …jdii | oui, corrigé : M2.fix-plan @281cf1a56d (…4d9s) |
| F-PLAN-03 | Plan | MAJEURE | non | src/lib/dokument/original/checkliste.js:199 | article coché parti en annexe `material_ohne_zeile` perd son visa dans le PDF | A.chef-lib | checkliste-annexe-visa | …uyez | non (aucun ack) |
| F-PLAN-06 | Plan | MAJEURE | non | src/lib/dokument/planFolger.js:251 (+461-464) | naissance refusée consomme `einmalJeTab` : LN et Checkliste ne naissent plus | A.chef-lib | planfolger-geraet | …uyez | non |
| F-PLAN-08 | Plan | MAJEURE | non | src/modules/ln/rechnungInsPlan.js:56 | retour arrière ré-bestätigt sans zeitraum, sous l'acteur courant : état d'avant perdu | M2 | rechnung-zuordnung-rueckweg | …jdii | oui : M2.fix-plan annonce « suite » (…4d9s) |
| C2 | Material | MAJEURE | non | supabase/migrations/20261031151300_k1_material_rueckgabe_mengengrenze.sql (`material_rueckgabe_einreichen`) | 0,5 pièce acceptée sur un article en Stück (client corrigé la refuse) | M2.chef-serveur-2 | pg | 2l1j | oui : M2.chef-serveur-2, pmzr → 429320 |
| B1 | Material | MAJEURE | non | src/modules/material/repository.js:1435, :1294 ; logic.js:1462 | Fehlschlag/refus de `transfer_strittig` rembourse le Lager | M1 | a | 2gzk | accusé M1 seulement (non) |
| B2 | Material | MAJEURE | non | repository.js:1702-1730 ; logic.js `stornoTeil` | Storno d'une Ausgabe fehlgeschlagen solde la sortie suivante | M1 | a | 2gzk | accusé M1 seulement (non) |
| B3 | Material | MAJEURE | non | repository.js:2304 (`annahmeKorrigieren`) | pas de plafond « draußen » : double remboursement | M1 | a | 2gzk | accusé M1 seulement (non) |
| B4 | Material | MAJEURE | non | repository.js:2181-2193 | corriger un Verlust ne recalcule pas `bestand` : pièces fantômes | M1 | a | 2gzk | accusé M1 seulement (non) |
| B5 | Material | MAJEURE | non | repository.js:1543 (`fehlschlagAufheben`) | ignore la Rückgabe qui a soldé la ligne strittig | M1 | a | 2gzk | accusé M1 seulement (non) |
| A1 | Material | MAJEURE | non | repository.js:953 ; logic.js `rueckgabeStand` | plafond du retour ignore le Verbrauch : consommés « ressuscitent » | M1 | b | 2gzk | accusé M1 seulement (non) |
| A2 | Material | MAJEURE | non | repository.js:405-412 (`verbrauchBuchen`) | 0 dehors = null (« non mesuré ») et clé sans normName : Verbrauch sans plafond | M1 | b | 2gzk | accusé M1 seulement (non) |
| A3 | Material | MAJEURE | non | repository.js:1170-1180 (`bewegungLoeschen`) | pas de garde `transferId` : effacer une jambe crée du stock fantôme | M1 | b | 2gzk | accusé M1 seulement (non) |
| A4 | Material | MAJEURE | non | repository.js:1170-1180 | pas de garde `stornoVon` : sortie annulée remise dehors | M1 | b | 2gzk | accusé M1 seulement (non) |
| A5 | Material | MAJEURE | non | repository.js:1200-1215 (`bewegungenLeeren`) | vide bewegungen/rueckgaben mais pas `verbrauch` | M1 | b | 2gzk | accusé M1 seulement (non) |
| A6 | Material | MAJEURE | non | src/modules/material/nichterhalten.js:247 | signalement fermé sur une sortie storniert / geplant / fehlgeschlagen | M1 | b | 2gzk | accusé M1 seulement (non) |
| C3 | Material | MAJEURE | non | repository.js:3005-3006 (`defektErledigenRoh`) | demi-pièce jetée acceptée (porte oubliée par §17.22) | M1 | b | 2gzk | accusé M1 seulement (non) |
| D1 | Material | MAJEURE | non | logic.js:1009, :2085 | Baustelle rangée à la casse exacte, portes en normName | M1 | c | 2gzk | accusé M1 seulement (non) |
| D2 | Material | MAJEURE | non | logic.js:1113 | jambe de départ d'un transfert « defekt » comptée dehors ET defekt | M1 | c | 2gzk | accusé M1 seulement (non) |
| D3 | Material | MAJEURE | non | logic.js:1902, :1932 | `baustelleEnde(n)` lit le premier titre du bloc, pas celui du jour | M1 | c | 2gzk | accusé M1 seulement (non) |
| D4 | Material | MAJEURE | non | src/modules/material/wochenRueckblick.js:95-97 | Verlust compté deux fois dans `fehlend` | M1 | c | 2gzk | accusé M1 seulement (non) |
| E1 | Material | MAJEURE | non | components/MaterialAktionSheet.jsx:193-195 ; MaterialMaBereich.jsx:549 ; App.jsx:15409/15761 | quantité sortie écrase le TOTAL du plan ; Baustelle non comparée | M1 (copie A.chef-uniques) | d | 2gzk ; 8jjz | partie App.jsx oui : A.chef-uniques …f620 → A.u-app3 wagon c ; partie module : accusé M1 seulement |
| E2 | Material | MAJEURE | non | components/MaterialVerfolgung.jsx:160-188 | veille 14 jours sans garde `darfIchSchreiben` : Teamleiter écrit le Fehlschlag | M1 | d | 2gzk | accusé M1 seulement (non) |
| E3 | Material | MAJEURE | non | MaterialVerfolgung.jsx:1084-1088 ; repository.js:1637 | transfert accepte les pièces en Prüfung ; Freigabe ensuite refusée | M1 | b | 2gzk | accusé M1 seulement (non) |
| F-01 | Flotte | MAJEURE | non | src/lib/geld.js:647 (`calcFuelWeek`) | fuelwk calculé sans Treffpunkt : euros Statistik/Cockpit ≠ écran FuelSec | A.chef-lib | calcfuelweek-treffpunkt-und-verbrauch | …uzg7 | non (pas d'ack ; M1.ba-05 « non pris ») |
| K-01 | Flotte | MAJEURE | non | kraftstoff/buchhaltung.js:23 ; wochenPrognose.js:217 | `new Date("07.10.26")` : Buchhaltung/CSV perdent les demandes liées à une Schicht | M1.c-kraft (rapport : « M2 ») | kraftstoff-rechnungen | …11rp | oui : corrigé M1.ba-05, m1/ba-05-material-1111 @c33b1dec9b (…i7qm) ; pas en prod |
| W-01 | Flotte | MAJEURE | non | supabase 20261107152900 l.86-91 ↔ kraftstoff/repository.js:1921-1955, lohn/abzugFolgeMonat.js | « Abzug auf Folgemonat » refusé : mauvais mois clos (P053-1 part serveur) | M2.chef-serveur-2 | kraftstoff-schreiben-server (pglite) | …bcwx | non (chef-serveur-2 : « W-01 et W-02 restent à prendre », pmzr/fboq) |
| W-02 | Flotte | MAJEURE | non | 050000 teilrecht `dateien` ↔ kraftstoff/repository.js:3517, :897 | trace Doppelbeleg rejetée 42501 et avalée : pas de cloche ni Leitstand | M2.chef-serveur-2 (teilrecht) + M2 (texte) | idem | …-M2_chef-serveur-2-bcwx | non |
| W-04 | Flotte | MAJEURE | non | 035900:1031 ↔ kraftstoff/repository.js:1817-1820 (`belegPruefen`) | le MA réécrit `verbuchtDifferenz` en REST : sa dette s'efface | M2.chef-serveur-2 | idem | …lmnz | oui : ack « pris » + PRIS pmzr (429400, m2/zero-flotte-1111, AUS) |
| G-01 | Flotte | MAJEURE | non | fahrgemeinschaft/repository.js:1811 ; FahrgemeinschaftBereich.jsx:173 | passager d'une FG confirmée monte dans une autre Fahrt le même jour | M1.c-flotte (bus) ; verdict A → M1.ba-05 | fg-G-01 | …zdar (+ A.chef-train …-ltyv) | accusé seulement (A.chef-train, note « - ») ; verdict A …xl3z → M1.ba-05 ; M1.ba-05 « non pris » (i7qm) |
| G-02 | Flotte | MAJEURE | non | FgVorschlaege.jsx:371 ; fahrgemeinschaft/repository.js:626 | départ « Vortag » annoncé sans la veille | idem | fg-G-02 | …-M1_c-flotte-zdar | accusé seulement (idem G-01) |
| R-02 | Flotte | MAJEURE | non | fuhrpark/repository.js:498 | prolonger une période au-delà du TÜV accepté | M1.c-flotte | fuhrpark-R-02-R-06 | …-M1_c-flotte-kcva | oui : corrigé M1.ba-05 @c33b1dec9b (i7qm) |
| H3 (anc., REVUE-1111) | Flotte | MAJEURE | non | src/lib/rechteKatalog.js:105 | défaut `fuehrerschein_pflegen` sans chefin : GF refusée côté client | A.chef-lib | anciens-A41bis-H3 | …-A_chef-lib-uzg7 | non |
| AB-60 (anc.) | Flotte | MAJEURE | non | kraftstoff/repository.js:1866 | `lohnabzugVorschlagen` sans garde de droit (argent sur salaire) | M1.c-kraft | anciens-vt2609-flotte-rouges | …-M1_c-kraft-s0r1 | non |
| AB2-3 (anc.) | Flotte | MAJEURE | non | fahrgemeinschaft/repository.js:778, 874, 1186… | registre §23b FG sans garde de droit au magasin | M1.c-flotte | anciens-vt2609-flotte-rouges-fg | …-M1_c-flotte-kcva | non |
| aup-uk-01 | UK/Projekte | MAJEURE | non | unterkunft/logic.js:528 (`vertragsZeitraum`), :594 (`monatsKostenAm`) | bail Beendet/Storniert écarté : loyer court sans fin (fausses dettes, faux Leerstand) | M1.r28 | aup-uk-01-miete-nach-vertragsende | …y8gf | non |
| aup-uk-02 | UK/Projekte | MAJEURE | non | unterkunft/buchhaltung.js:81-84 | Ist = legacy + clé sœur du même mois : Ist doublé | M1.r28 | aup-uk-02-buchhaltung-ist-doppelt | …x5kv | non |
| aup-uk-03 | UK/Projekte | MAJEURE | non | dokumentation/buecher/unterkunft.js:91 | livre d'une semaine : loyer du mois entier, « je Kopf und Nacht » ×4 | M1.r28 | aup-uk-03-belegungsbuch-woche-kostet-einen-monat | …0xx1 | non |
| aup-uk-04 | UK/Projekte | MAJEURE | non | unterkunft/repository.js:1539 (`Vertrag.beenden`), :1292 (`Zuordnung.beenden`) ; UnterkunftVertraege.jsx:90/376 ; UnterkunftZuordnungen.jsx:124/278 | « beenden » sur ligne expirée pose bis = heute : bail prolongé, loyer né | M1.r28 | aup-uk-04-beenden-verlaengert-abgelaufenen-vertrag (2) | …zrz5 | non |
| aup-uk-06 | UK/Projekte | MAJEURE | non | unterkunft/sucheUnterbringung.js:41 ; UnterkunftSucheAufgaben.jsx:59-78 | second « Haus zuordnen » : second séjour identique, sans question | M1.r28 | aup-uk-06-haus-zuordnen-zweimal | …oytt | non |
| aup-pj-01 | UK/Projekte | MAJEURE | non | src/lib/adresseUmbenennen.js:30-40 ; appel src/legacy/App.jsx:8772 | renommage : `baustellenAdrFelder` (lat/lon/geprueft) reste sous l'ancien nom | A.chef-lib (+ A.chef-uniques pour App.jsx) | aup-pj-01-umbenennen-verliert-koordinaten (2) | …fpyh | non (A.chef-uniques n'a reçu aucun msg pour la part App.jsx) |
| aup-pj-03 | UK/Projekte | MAJEURE — CONNUE (M1.ba-04 F7) | non | projekte/export.js:61, 87 | PDF projet : lignes = plan, Summe = Ist corrigé, sans un mot | M1.c-projekte → fait par M1.ba-04 | aup-pj-03-projekt-pdf-summe | …f8dg (+ correction « CONNUE » …6xrz) | oui : corrigé M1.ba-04 F7, m1/ba-04-chantier-1111 (wagon 1 @f594927c7b, …1bey) ; pas en prod |
| aup-pj-04 | UK/Projekte | MAJEURE | non | projekte/repository.js:770 (`nachtragAendern`) ; lvLose.js:106 | Menge corrigée par « Bearbeiten » n'atteint pas `positionen[]` : Soll/alarme LV faux | M1.c-projekte | aup-pj-04-nachtrag-menge-erreicht-lv-nicht | …v40w | non |
| aup-pj-06 | UK/Projekte | MAJEURE | non | projekte/repository.js:425-472 (`loeschen`, `schonWeg` :438) | suppression en deux écritures : rejeu sort tôt, Nachträge orphelins « offen » | M1.c-projekte | aup-pj-06-projekt-loeschen-halb | …wgdo | non (même faute routée par M1.ba-04 à A : ba04-1, …pv9r, sans prise ; repository.js gelé par Lot C) |
| aup-dk-01 | UK/Projekte | MAJEURE | non | dokumentation/repository.js:1140 ; archiv.js:96 | archive sans PDF : même empreinte, jamais redéposée (S117-5 incomplet) | M1.c-projekte | aup-dk-01-archiv-ohne-pdf-bleibt-ohne | …t3gu | non |
| aup-dk-02 | UK/Projekte | MAJEURE | non | dokumentation/repository.js:1483 (`archivMitBelegen`), :1538 (`postfachArchiv`) | lecture tombée écrite « Datei nicht mehr im Speicher » dans le ZIP remis | M1.c-projekte | aup-dk-02-zip-sagt-verloren-statt-unlesbar | …no2b | non |
| AV-01 | Verwaltung | MAJEURE | non | supabase/migrations/20260717000005_rls.sql:304 | policy `for all` : mitarbeiter.write ouvre le DELETE REST avec cascade | M2.chef-serveur-2 | av-01-mitarbeiter-delete-rest (pglite) | …1wpz | oui : M2.chef-serveur-2, ack « pris » + …pmzr (429200, m2/zero-av-01-mitarbeiter-1111, AUS mitarbeiter.delete_zu) |
| AV-02 | Verwaltung | MAJEURE | non | src/modules/verwaltung/logic.js:161 | Bestandsschutz createdAt < 04.08 : pièce renouvelée sans contrôle redevient « geprüft » | M2 | av-02-bestandsschutz-nach-erneuerung | …19e3 | oui : M2, décision propriétaire …oaev (correction prête derrière AUS verwaltung:av02_bestandsschutz_erneuerung, m2/zero-verwaltung-av-1111) |
| AV-03 | Verwaltung | MAJEURE | non | verwaltung/repository.js:837-854 | rejeu après Kollision : ancien « geprüft » reste sur le fichier neuf | M2 | av-03-05-kollision-zwei-schluessel | …19e3 | oui : M2, …umfm (m2/zero-verwaltung-av-1111) |
| AV-04 | Verwaltung | MAJEURE (RGPD art. 17) | non | verwaltung/repository.js:983-998 | rejeu après Kollision : binaire médical jamais supprimé du stockage | M2 | av-03-05-kollision-zwei-schluessel | …19e3 | oui : M2, …umfm |
| AV-07 | Verwaltung | MAJEURE | non | verwaltung/repository.js:~2610-2660 | dokumentAblaufMelden sur lecture tombée retire toutes les cloches d'échéance | M2 | av-07-ablauf-glocken-lesung-gefallen | …19e3 | oui : M2, …umfm |
| AV-08 | Verwaltung | MAJEURE (latente) | non | verwaltung/components/VerwaltungBereich.jsx:3110 → PlansperreJeFunktion.jsx:50-69 | nom médical masqué « Pflichtuntersuchung » réécrit dans le registre pour tous | M2 | av-08-medizin-maske-wird-gespeichert | …19e3 | non (…umfm : « latente », non prise) |
| AV-11 | Verwaltung | MAJEURE | non | src/modules/bestaetigung/repository.js:528 (appel App.jsx:8568) | bloeckeVerschieben sans clé sort tôt : retours ouverts restent sur l'ancien bloc | M2 | av-11-bloecke-verschieben-ohne-ruf | …19e3 | oui : M2, …umfm |
| AV-12 | Verwaltung | MAJEURE | non | bestaetigung/befehle.js:282 ; repository.js:789 | board ✓/✕ valide une Schicht d'un mois clos | M2 | av-12-board-monat-geschlossen | …19e3 | oui : M2, …umfm (AUS verwaltung:av12_board_monat_zu) |
| AV-21 (anc.) | Verwaltung | MAJEURE | non | src/modules/diagnose/components/DiagnoseView.jsx:~1293-1304 | « ✓ KV » pour dual/absent ; « sofortiger Rollback » promis sans lire kvAus (K4 G29) | M2 (rapport) ; module diagnose = M1.ba-08 | av-21-diagnose-kv-schalter | …guuy | oui par doublon : M1.ba-08 a corrigé G29 (…p7td, m1/ba-08-admin-1111 @cb97395f32) ; et T-13 dans « fix-plan » M2 (…gahi). À vérifier : le banc av-21 vert sur @cb97395f32 |
| S2 | Komm | MAJEURE (conditionnelle) | non | supabase/migrations/20261107152800_*.sql:44 (`app_state_vorschuss_garde`) ; antraege/repository.js antragBearbeiten | compte Lohn lié à sa fiche accorde son propre Vorschuss | M2.chef-serveur-2 (+ M2 client) | s2-vorschuss-selbst-genehmigen-pglite | …gfp1 (+ …214042Z-…-A-ctcy, …214044Z-…-M2-onbm) | oui : M2.chef-serveur-2, ack « pris » + …svff (429100, m2/zero-s2-vorschuss-1111, AUS antraege.vorschuss_nicht_selbst). Partie client : ? |
| N1 | Komm | MAJEURE | non | notifications/repository.js:1938-1940 | Master : bestaetigen/ablehnen/erinnern ignorent les copies sœurs ; cloche reste à 1 | M2 | audit-komm-1111-n1-master-bestaetigen-geschwister | …tr87 | oui : M2.fix-komm, m2/fix-komm-1111 (…wg50) |
| D1 | Komm | MAJEURE | non | dispoteam/komm/KommTeam.jsx:934 | DM : « Erledigt » d'une Aufgabe laisse le todo koordination « offen » | M2 | audit-komm-1111-f1-dm-aufgabe-erledigt-todo | …tr87 | oui : M2.fix-komm (…wg50) |
| AUS-01 | Serveur | MAJEURE | non | policy `app_state.app_state_aendern` (UPDATE, `app_state_schreibbar(key)`) ; fichier:ligne de la policy ? (rapport l.28) | Un profil Dispo renomme la clé app_state : DELETE déguisé, sans Papierkorb | M2.chef-serveur-2 | aus-01-schluessel-umbenennen.rouge | …h7x9 | oui : M2.chef-serveur-2, ack « pris » 21:50Z + PRIS …7loo / …214505Z-…-2t13. Migration 20261111429000, branche m2/zero-aus-01-key-1111, interrupteur AUS `app_state.key_unveraenderlich`. Pas encore de RENDU au bus. |
| AUS-02 | Serveur | MAJEURE, à trancher par le propriétaire | non | supabase/functions/admin-accounts/index.ts:375-403 et :860-866 | Une GF pose le mot de passe d'un autre compte Dispo et s'y connecte | M2.chef-serveur-2 | aucun banc (Deno) ; preuve = lecture | …0br4 | oui, corrigé : ack « pris » 21:50Z ; RENDU …dnte, m2/zero-aus-02-edge-1111 @89d592cedf (commit 05c911fad8). Derrière l'interrupteur AUS `admin.passwort_nur_rechte`. Le déploiement revient à A. |
| T-02 (anc.) | Transverse | MAJEURE | non | src/legacy/App.jsx:3602 et :21651 | Le mot de passe de 6 caractères est accepté hors AuthGate (le plancher est 10) | A.chef-uniques | passwort-plancher-dix-partout | …c4m9 | oui : ack A.chef-uniques 22:01Z (note « - ») + …9dal → A.u-app3 wagon d, derrière AUS (aussi …220110Z-A_chef-uniques-A-baef) |
| T-02b (anc.) | Transverse | MAJEURE | non | src/modules/ma-profil/ProfilMaquette.jsx:228 | Même plancher à 6 dans savePassword du profil MA | M1.ba-01 | passwort-plancher-dix-partout | …9c3u | non (aucun accusé ; le RAPPORT ba-01 n'en parle pas) |
| T-03 | Transverse | MAJEURE | non | src/data/backendFlag.js:69 | Une relecture app_config en erreur efface read_from : tout repasse en kv 5 min | A.chef-lib | backendflag-relecture-tombee | …vh43 | non |
| T-06 | Transverse | MAJEURE | non | src/lib/assistent/lesehilfe.js:138 (`datumAus`) | Une heure placée avant la date devient la date ; Plane propose le mauvais jour | A.chef-lib | lesehilfe-heure-avant-date | …fm26 | non |
| T-08 (anc.) | Transverse | MAJEURE | non | src/legacy/App.jsx:1073,1075,1240,1246,1263,1288 + :19580 ; src/lib/lohn.js:1099 | Session MA = nom seul : un homonyme ouvre la fiche et les documents de l'autre | A.chef-uniques | ma-sitzung-nur-name | …8xk1 | oui : ack A.chef-uniques 22:01Z + …-9dal → A.u-app3 wagon d, derrière AUS (…-baef) |
| T-09 | Transverse | MAJEURE | non | src/components/SitzungsWache.jsx:128-133 | Un onglet inactif déconnecte le compte pendant qu'on travaille ailleurs | M1.ba-10 | sitzungswache-zwei-tabs | …g9zp | non (le WAGON ba-10 …220023Z-…-fo1x n'en parle pas) |
| T-10 (anc.) | Transverse | MAJEURE | non | src/components/OfflineLeiste.jsx:405 | Promet « nichts geht verloren » quand la file n'est qu'en mémoire | M1.ba-10 | offlineleiste-nur-im-speicher | …37k9 | non |
| T-13 (anc.) | Transverse | MAJEURE | non | src/modules/diagnose/components/DiagnoseView.jsx:1296,1304 | « ✓ KV » coché à tort ; « sofortiger Rollback » faux si `<d>:kv=aus` | M2 (diagnose) | diagnose-readfrom-coche-kv | …hpyq | oui, deux fois : M2 fix-plan (…-gahi) ET déjà corrigé par M1.ba-08, m1/ba-08-admin-1111 @cb97395f32 (G29 = 30 #1/#2/#11, banc ba08-lese-umschalter-sagt-was-gilt ; bus …p7td) → risque de double correction |
| L05 | Lohn | MINEURE | non | src/modules/lohn/buero.js:410 (et :220) | dates impossibles acceptées (« 2026-13-05 », « 2026-02-31 ») | M1 | l05 | …05c0 | non (accusé seulement) |
| L07 | Lohn | MINEURE | non | src/modules/lohn/klaerung.js:519-524, :573-578 | fragen/antworten acceptés sur un cas `verworfen` | M1 | l07 | …05c0 | non (accusé seulement) |
| L08 | Lohn | MINEURE | non | src/modules/lohn/klaerung.js:478 | `anlegen` ouvre un cas en mois clos, puis non écartable | M1 | l08 | …05c0 | non (accusé seulement) |
| L09 | Lohn | MINEURE | non | src/modules/lohn/bueroNachweisExcel.js:44 | journée Büro > 9 h : pause 30 au lieu de 45 | M1 | l09 | …05c0 | non (accusé seulement) |
| L10 | Lohn | MINEURE | non | src/modules/ln/speicherFreigabe.js:34 | « Speicher freigeben » laisse les PDF 2..n orphelins | M1 | l10 | …05c0 | non (accusé seulement) |
| L13 | Lohn | MINEURE | non | src/modules/lohn/stundenlohnTabelle.js:99 | vider un Stundenlohn daté dit « geschlossener Monat » à tort | M1 | l13 | …05c0 | non (accusé seulement) |
| L20 | Lohn | MINEURE | non | src/lib/vertrag.js:104/112 | `vertragWechsel` rétroactif écrit le contrat d'aujourd'hui (inatteignable par l'écran) | A.chef-lib | l20 | …n3o4 | non |
| L24 | Lohn | MINEURE | non | src/modules/lohn/components/NachweisTab.jsx:196 | try/finally sans catch : échec du Vormonat tu | M1 | l23 ③ | …05c0 | non (accusé seulement) |
| L26 (anc.) | Lohn | MINEURE | non | src/legacy/App.jsx:16451-16488, :16746 | `toggleAb` change « abgerechnet » dans un mois clos | A.chef-uniques | l26 (2) | …uwn0 | oui : A.chef-uniques → A.u-app3 wagon c (…c1in) |
| L27 (anc.) | Lohn | MINEURE | non | src/legacy/App.jsx:4333 | profil inconnu : repli sur tous les sujets, dont « lohn » | A.chef-uniques | l27 | …uwn0 | oui : A.chef-uniques → A.u-app3 wagon c, derrière AUS (…220106Z-…-c1in) |
| L29 (anc.) | Lohn | MINEURE | non | src/modules/lohn/components/BueroTab.jsx:898 | rouvre le mois Büro sans `frage()` | M1 | l29 | …05c0 | non (accusé seulement) |
| L30 (anc.) | Lohn | MINEURE | non | src/modules/lohn/components/LohnabzuegeTab.jsx:501/504 | « abgelehnt » et « überfällig » : même pastille rouge | M1 | l30 | …05c0 | non (accusé seulement) |
| F-PLAN-07 | Plan | MINEURE | non | src/lib/dokument/planFolger.js:444 | signature appareil sans `anlass` : un passage « laden » fait sauter « plan » | A.chef-lib | planfolger-geraet | …uyez | non |
| F-PLAN-04 | Plan | MINEURE | non | src/lib/checkliste.js:1267 | année de l'annexe Personal lue seulement sur `von` (30.12 → 02.01) | A.chef-lib | checkliste-jahreswechsel-lnstand | …uyez | non |
| F-PLAN-05 | Plan | MINEURE | non | src/lib/checkliste.js:1048 | `lnStand` dit « vollständig » quand tous les jours sont storniert | A.chef-lib | checkliste-jahreswechsel-lnstand | …uyez | non |
| F-PLAN-10 | Plan | MINEURE | non | src/lib/woche.js:1356, :1367 (buildICS) | SUMMARY/DESCRIPTION non échappés : Hinweis multi-ligne injecte un VEVENT ; DTSTAMP sans Z | A.chef-lib | woche-ics-avis-fingerprint | …uyez | non |
| F-PLAN-11 | Plan | MINEURE | non | src/modules/einsatzsteuerung/planStille.js:73 | `alle[0]` suit les blocs, pas les dates : l'avis pointe le mauvais jour | M1 (einsatzsteuerung) | woche-ics-avis-fingerprint | …hcql | accusé seulement : M1 ack « routé F-PLAN-11 → M1.ba-02 » ; rien chez M1.ba-02 (rapport ba-02 muet) |
| F-PLAN-12 | Plan | MINEURE | non | src/lib/woche.js:83 (+108) | empreinte jointe par « \ | » sans échappement : changement de fonction invisible | A.chef-lib | woche-ics-avis-fingerprint | …uyez |
| RETEST l.216 ① (anc.) | Plan | MINEURE | non | src/legacy/App.jsx:10169 | Bereitschaft du Wochenplan : `fahrerKandidaten` jamais passé | A.chef-uniques | alt-retest216-vt15 | …w4b7 | oui : A.chef-uniques …oj7a → A.u-app3 wagon d (« Plan 10169 ») |
| VT2609 app-befunde[15] (anc.) | Plan | MINEURE | non | src/lib/adresseUmbenennen.js:33 (+ App.jsx:8773 setAddr) | adresse du Kasten ne suit pas un renommage de Baustelle | A.chef-lib | alt-retest216-vt15 | …uyez | non |
| C4 | Material | MINEURE | non | src/modules/material/matBereiche.js:41-42 | badge Mindest sur Bestand brut, tableau sur `imLager` | M1 | c | 2gzk | accusé M1 seulement (non) |
| C5 | Material | MINEURE | non | src/modules/material/ausgabeRueckgabe.js:101 | liste Ausgabe montre le Lager, pas le receveur | M1 | c | 2gzk | accusé M1 seulement (non) |
| D6 | Material | MINEURE | non | src/modules/material/baustellenSicht.js:165-170 | jour UTC au lieu du jour de Berlin (minuit) | M1 | c | 2gzk | accusé M1 seulement (non) |
| L06 §10 (anc.) | Material | MINEURE | non | repository.js:283 (`mitStammdaten`) | `createdAt = maintenant` à chaque lecture | M1 | e | uyph | non (aucun ack) |
| VT2609 material-1 (+A9) (anc.) | Material | MINEURE | non | repository.js:829 (`inventarFeld`) | porte sans contrôle de droit, sans appelant | M1 | e | uyph | non |
| VT2609 mitarbeiter-1 (anc.) | Material | MINEURE | non | MaterialMaBereich.jsx:320-345 | Teilannahme sans motif → toast d'erreur (DETTE 17.09, décision manquante) | M1 (décision : A) | e | uyph | non |
| VT2609 mitarbeiter-2 (anc.) | Material | MINEURE | non | MaterialMaBereich.jsx:310-311 | « Alles annehmen » fermé par la photo, `title` muet | M1 | e | uyph | non |
| VT2609 material-4 (anc.) | Material | MINEURE | non | src/legacy/App.jsx:15508 | bandeau « MATERIAL-AUSGANG ANNULLIERT » compte toutes les semaines | A.chef-uniques | e | zljl | oui : A.chef-uniques …6qhl → A.u-app3 wagon c |
| VT2609 material-6 (anc.) | Material | MINEURE | non | src/legacy/App.jsx:15776 | `verbrauch30` jamais produit : volet Überbestand jamais affiché | A.chef-uniques | e | zljl | oui : idem 6qhl → A.u-app3 wagon c |
| VT2609 material-7 (anc.) | Material | MINEURE | non | MaterialLage.jsx:78 | `wiederverwendung` sans team/storniert/benutzt : 4 rangs sur 5 inatteignables | M1 | e | uyph | non |
| VT2609 material-9 (anc.) | Material | MINEURE | non | MaterialScan.jsx:34 | anti-double-scan perdu au démontage | M1 | e | uyph | non |
| VT2609 material-13 (anc.) | Material | MINEURE | non | MaterialVerfolgung.jsx:711-723 | mois clos dit après les deux boîtes remplies | M1 | e | uyph | non |
| RETEST l.218 (anc.) | Material | MINEURE | non | logic.js:1491 (`echtzeitUebersicht`) | filtre « storniert » proposé, statut jamais produit | M1 | e | uyph | non |
| TF S-066 n°19 (anc.) | Material | MINEURE | non | repository.js:1867 (`rueckgabeEntscheiden`) | refus accepté sans motif à la porte | M1 | e | uyph | non |
| F-02 | Flotte | MINEURE | non | src/lib/geld.js:653 | Verbrauch vidé : écran 8 l/100, fuelwk écrit 0 l et 0 € | A.chef-lib | idem | …-A_chef-lib-uzg7 (même msg) | non |
| K-02 | Flotte | MINEURE | non | kraftstoff/meineWoche.js:37 | `kwLabel` : KW 52 au lieu de 53 au changement d'année | M1.c-kraft | kraftstoff-rechnungen | …s0r1 | oui : corrigé M1.ba-05 (i7qm, @c33b1dec9b) |
| K-03 | Flotte | MINEURE | non | kraftstoff/logic.js:~1352 (`mitAutoRecap`) | « Beleg fehlt » rouge à tort (gardes 0 €/Belegverlust ignorées) | M1.c-kraft | idem | …-s0r1 | oui : corrigé M1.ba-05 (i7qm) |
| K-04 | Flotte | MINEURE | non | kraftstoff/plausibilitaet.js:316 | jour du Beleg coupé en UTC : contrôle ③ compte 2 jours | M1.c-kraft | idem | …-s0r1 | oui : corrigé M1.ba-05 (i7qm) |
| K-05 | Flotte | MINEURE | non | kraftstoff/doppelbeleg.js (`datumDe`) | date du refus Doppelbeleg en UTC (veille affichée) | M1.c-kraft | idem | …-s0r1 | oui : corrigé M1.ba-05 (i7qm) |
| K-06 | Flotte | MINEURE | non | kraftstoff/logic.js:850 (`belegFehltSeit`) | `jetzt` non transmis : rappels jugés sur l'horloge réelle | M1.c-kraft | idem | …-s0r1 | oui : corrigé M1.ba-05 (i7qm) |
| K-07 | Flotte | MINEURE | non | kraftstoff/logic.js:697 (`ocrBetragAusText`) | OCR prend BAR 100,00 au lieu de SUMME 69,45 | M1.c-kraft | idem | …-s0r1 | oui : corrigé M1.ba-05 (i7qm) |
| G-04 | Flotte | MINEURE | non | fahrgemeinschaft/logic.js:1048 ; FgStatistik.jsx:191 | `umwegMaxMin` 20 min plafonne l'Umweg-Grenze réglable à ~17 km | M1.c-flotte | fg-G-04 | …kcva | non |
| G-05 | Flotte | MINEURE | non | fahrgemeinschaft/logic.js:1114 | départ recommandé en minutes d'horloge : 60 min manquent au 29.03 | M1.c-flotte | fg-G-05 | …-kcva | non |
| G-06 | Flotte | MINEURE | non | fahrgemeinschaft/repository.js:1364 | Absage sur FG « Beendet » la remet à « Problem » et sonne | M1.c-flotte | fg-G-06 | …-kcva | non |
| G-07a | Flotte | MINEURE | non | fahrgemeinschaft/repository.js:1311 | heure de Zusage écrite en UTC dans le Verlauf | M1.c-flotte | fg-G-06-G-07a | …-kcva | non |
| G-07b | Flotte | MINEURE (à trancher) | non | fahrgemeinschaft/logic.js:1538 | tuile Statistik ≠ somme des cartes (11,70 € / 11,52 €) | M1.c-flotte | fg-G-07b | …-kcva | non |
| R-03 | Flotte | MINEURE | non | fuhrpark/effizienz.js:348, 107 | jours 1-6 du mois : tout véhicule « erst N Tage », score perdu | M1.c-flotte | idem | …-kcva | oui : corrigé M1.ba-05 (i7qm) |
| R-04 | Flotte | MINEURE | non | fuhrpark/logic.js:1381 (`meinFahrzeug`) | tri par `ts` : le MA garde une voiture rendue | M1.c-flotte | idem | …-kcva | oui : corrigé M1.ba-05 (i7qm) |
| R-05 | Flotte | MINEURE | non | fuhrpark/planBedarf.js:246-255 | jugé au dimanche : TÜV valable affiché « abgelaufen » | M1.c-flotte | idem | …-kcva | oui : corrigé M1.ba-05 (i7qm) |
| R-06 | Flotte | MINEURE | non | fuhrpark/repository.js:828 | prime ou coût de panne négatif accepté par la porte | M1.c-flotte | idem | …-kcva | oui : corrigé M1.ba-05 (i7qm) |
| A#41-bis (anc.) | Flotte | MINEURE | non | src/legacy/App.jsx:12471 | `verbrauchBus` ne peut ni se vider ni valoir 0 | A.chef-uniques | anciens-A41bis-H3 | …lr87 | oui : A.chef-uniques → A.u-app3 wagon d (…m9x2) ; ack lr87 note « - » ; pas encore corrigé |
| AB2-6 (anc.) | Flotte | MINEURE | non | FgProbleme.jsx:101 | cas FG clarifié hors des 8 derniers non réouvrable | M1.c-flotte | banc source (esquisse) ? | …-M1_c-flotte-kcva | non |
| aup-uk-05 | UK/Projekte | MINEURE | non | unterkunft/repository.js:1268 (`Zuordnung.aendern`) | pas de garde `zuordnungDoppel` : la ligne devient copie, sort des comptes | M1.r28 | aup-uk-05-zuordnung-aendern-macht-doppel | …bi6d | non |
| aup-uk-07 (anc. VT #111) | UK/Projekte | MINEURE | non | unterkunft/repository.js:1539, :1292 (`beenden`) | motif vide accepté (grund: null), alors que `wiederOeffnen` l'exige | M1.r28 | aup-uk-07-beenden-ohne-grund (2) | …gybl | non |
| aup-pj-02 | UK/Projekte | MINEURE | non | src/lib/baustellen-adresse.js:91 | « Straße, Werk 2, Mannheim » donne `land: "Mannheim"` | A.chef-lib | aup-pj-02-adresse-zerlegen-stadt-als-land | …jbk8 | non |
| aup-pj-05 | UK/Projekte | MINEURE | non | projekte/logic.js:483 | numéro Nachtrag = nombre + 1 : un trou donne un numéro déjà porté | M1.c-projekte | aup-pj-05-nachtrag-nr-doppelt | …sgcm | non |
| aup-dk-03 | UK/Projekte | MINEURE | non | dokumentation/repository.js:1405 (`senden`) | `stand: "vorlaeufig"` en dur à l'envoi | M1.c-projekte | aup-dk-03-senden-immer-vorlaeufig (source) | …l0gl | non |
| aup-dt-01 (anc. VT #124) | UK/Projekte | MINEURE | non | dateien/logic.js:309 (`postfachKraftstoff`) | Tankbeleg déposé direct : `maName` vide (« ⛽ — »), `erfasstVon` ignoré | M1.r30b | aup-dt-01-tankbeleg-ohne-autor | …v0h8 | non |
| AV-05 | Verwaltung | MINEURE | non | verwaltung/repository.js:1294-1298 | rejeu de dokumentPruefen : nouvelle décision perdue, note réécrite | M2 | av-03-05-kollision-zwei-schluessel | …19e3 | oui : M2, …umfm |
| AV-09 | Verwaltung | MINEURE | non | VerwaltungBereich.jsx:2401-2402 | boutons ✎/🗑 Kosten visibles au QM malgré le refus | M2 | av-09-10-qm-schreibknoepfe | …19e3 | oui : M2, …umfm |
| AV-10 | Verwaltung | MINEURE | non | VerwaltungBereich.jsx:1230, 1237 | « Funktionen bearbeiten / Speichern » visibles au QM | M2 | av-09-10-qm-schreibknoepfe | …19e3 | oui : M2, …umfm |
| AV-14 | Verwaltung | MINEURE | non | verwaltung/repository.js:~3299-3390 | supprimer puis restaurer une commande PSA crée un stock fantôme | M2 | av-14-psa-phantombestand | …19e3 | oui : M2, …umfm |
| AV-15 | Verwaltung | MINEURE | non | verwaltung/medizinUrteil.js:33 | maIdVonName sans garde d'homonyme : jugement médical du mauvais homme | M2 | av-15-medizin-urteil-namensvetter | …19e3 | oui : M2, …umfm |
| AV-17 | Verwaltung | MINEURE | non | verwaltung/repository.js:1796, 1868-1875 | Schulung traversant un mois clos au milieu acceptée | M2 | av-17-schulung-mittelmonat-geschlossen | …19e3 | oui : M2, …umfm (AUS verwaltung:av17_schulung_monat_zu) |
| AV-18 (anc.) | Verwaltung | MINEURE | non | src/legacy/App.jsx:3825-3827 | journal Verwaltung sans domaine « stammdaten » : départ d'un homme invisible (VT2609 #64) | A.chef-uniques | av-18-verwaltung-journal-ohne-stammdaten | …8dyg | oui : A.u-app3 wagon d (A.chef-uniques, 23:15Z) |
| AV-19 (anc.) | Verwaltung | MINEURE | non | verwaltung/repository.js:~921 | corbeille sans motif ni auteur (VT2609 #69) | M2 | av-19-archiv-dokument-ohne-grund | …guuy | non |
| AV-20 (anc.) | Verwaltung | MINEURE | non | verwaltung/repository.js:~3225 | seconde livraison PSA muette, l'écran toaste « gebucht » (VT2609 #72) | M2 | av-20-psa-liefern-zweimal-stumm | …guuy | non |
| AV-22 (anc.) | Verwaltung | MINEURE | non | verwaltung/repository.js:~1276-1318 | déblocage d'un homme : ni EL ni Lohn informés (TF-183 ③④) | M2 | av-22-freigabe-meldet-el-und-lohn | …guuy | non |
| AV-23 (anc.) | Verwaltung | MINEURE | non | verwaltung/repository.js:~2666, ~2691 | cloche J-7 de même priorité que J-30 (TF-185) | M2 | av-23-ablauf-j7-prioritaet | …guuy | non |
| D2 | Komm | MINEURE | non | dispoteam/komm/KommTeam.jsx:945 vs :620 | « Alle als gelesen » ignore les fils ma:/bs: que la puce compte | M2 | d2-alle-gelesen-ma-bs-zeilen | …tr87 | oui : M2.fix-komm (…wg50) |
| D3 | Komm | MINEURE | non | dispoteam/logic.js:272-274 | compte désactivé en ligne : fil disparu, non-lus encore comptés | M2 | audit-komm-1111-f3-deaktiviert-online-ehemalige | …tr87 | oui : M2.fix-komm (…wg50) |
| N2 | Komm | MINEURE | non | notifications/push.js:69 ; supabase/functions/push-dispatch/index.ts:91,186 | `/?notif=` non encodé : push n'ouvre pas l'avis (+ & #) | M2 (client) + M2.chef-serveur-2 (edge) | audit-komm-1111-n2-tieflink-sonderzeichen | …tr87 ; …m8lc | client : M2.fix-komm (…wg50) ; edge : corrigé M2.chef-serveur-2 @60693b6cce |
| N3 | Komm | MINEURE (mode KV) | non | notifications/repository.js:655-657 | quittungZuruecknehmen KV garde abgelehnt_am et motif | M2 | audit-komm-1111-n3-kv-quittung-zurueck-nach-ablehnen | …tr87 | oui : M2.fix-komm (…wg50) |
| C6 | Komm | MINEURE | non | chat/pultAntwort.js:72-79 | membre hors registre : cloche vers ma:<slug> que personne ne porte | M2 | c6-faden-glocke-slug | …tr87 | oui : M2.fix-komm (…wg50) |
| A4 | Komm | MINEURE | non | antraege/logic.js:1033 | checkinWort : « zu_frueh » dit « pünktlich » dans la cloche | M1 (module antraege) | a4-checkinwort-zu-frueh | …k4ku | non (accusé seulement : M1 ack 21:51Z, note de routage générique sans A4/A5) |
| A5 | Komm | MINEURE | non | antraege/timeline.js:153-180 | Antrag « entfallen » montré en attente (étapes toutes « offen ») | M1 | a5-timeline-entfallen | …k4ku | non (accusé seulement) |
| T7 | Komm | MINEURE | non | maTeamB1/chatsZeilen.js:159 | `\bLN\b` ASCII : « Köln » envoie le MA au LN | M2 (rapport) → M1.ba-01 | t7-hinweisziel-koeln | …tr87 | oui : M1.ba-01, …kwws (m1/ba-01-ma-1111) |
| C1 | Komm | MINEURE (latente, tables obsolète) | non | chat/repository.js:1254 | lesungZuruecknehmen passe toujours par le KV | M2 | c1-lesung-zuruecknehmen-tables | …tr87 | conditionnel : M2.fix-komm « si triviale » (…wg50) |
| C3 | Komm | MINEURE (latente, tables obsolète) | non | chat/components/MaChatSchichten.jsx:198 ; maTeamB1/TeamMaB1.jsx:129 | partnerProfilId reçoit l'id Stammdaten au lieu de profiles.id | M2 | c3-direkt-oeffnen-profil-id | …tr87 | conditionnel : M2.fix-komm « si triviale » (…wg50) |
| MT-c4 (anc.) | Komm | MINEURE | non | src/legacy/App.jsx:21419 | ancien MaChat hors ligne : toast « sieht es sofort » (rev-mateam (c)4) | A.chef-uniques | mt-c4-machat-offline-toast | …379o | oui : A.u-app3 wagon d, …lssw (ack A.chef-uniques 22:01Z) |
| AUS-03 | Serveur | MINEURE | non | admin-accounts l.570, 604, 607, 608, 646, 648, 757, 868, 877, 949, 954 ; backfill l.281, 893, 1198 | Le texte brut de Postgres/Auth part au client (tables et contraintes visibles) | M2.chef-serveur-2 | aucun (Deno) | …um9o | oui, corrigé : ack « pris » ; RENDU …-dnte (commit 4d94fe5958, sans interrupteur). |
| AUS-04 | Serveur | MINEURE | non | supabase/functions/notify l.341 | Un Dispo sans droit pousse un `kritisch` à tous les MA | M2.chef-serveur-2 | aucun (Deno) | …um9o | oui, corrigé : RENDU …-dnte (commit 17e84a02ec), derrière l'interrupteur AUS `notify.ohne_recht_nur_eigene`. Les Wächter sont à contrôler avant EIN. |
| AUS-05 | Serveur | MINEURE (durcissement) | non | admin-accounts l.196-198 (`redirectTo`) ; l.986/1016 (`mitarbeiter_id`) | `redirectTo` borné en longueur seule ; `mitarbeiter_id` non borné | M2.chef-serveur-2 | aucun (Deno) | …um9o | oui, corrigé : RENDU …-dnte (commit 89d592cedf). Risque à vérifier : invitations en 400 si l'URL de l'app n'est pas dans la liste CORS. |
| AUS-06 (anc.) | Serveur | MINEURE | non | `app_state_lesbar`, migration 20261103180000 l.450-452 (`coalesce(…, true)`) | Une clé sans ligne de lecture est lisible par tout profil Dispo | M2.chef-serveur-2 | aus-06-08-anciens-constats.rouge | …ne4y | oui (aucun accusé) : PRIS …pxig / …215700Z-…-M2-i4jh, branche m2/zero-aus-06-08-1111 (429500), sous interrupteur. |
| AUS-07 (anc.) | Serveur | MINEURE | non | `wochen_bestaetigungen` unique, 20260912140000 l.369 ; `lohn_ma_uuid`, 20260912170000 l.131-134 | Deux salariés de même nom partagent une confirmation de semaine | M2.chef-serveur-2 | aus-06-08-anciens-constats.rouge (23505) | …ne4y | oui, pris sous condition : PRIS …-pxig (429510). La migration ne se fera que si elle est sûre pour les données ; sinon proposition chiffrée à A. |
| AUS-08 (anc.) | Serveur | MINEURE, à trancher | non | `werksreset_tabellen`, 20260912370000 l.54 (`authorize('config.write')`) | Le Werksreset est jugé sur `config.write` : la GF le déclenche par appel direct | M2.chef-serveur-2 | aus-06-08-anciens-constats.rouge (trocken accepté) | …ne4y | oui : PRIS …-pxig (429520), `sonder.werksreset` sous interrupteur, à trancher. |
| T-01 (anc.) | Transverse | MINEURE | non | src/lib/navigation/adresse.js:47-51 | `isoJahr` privé en heure locale : hors Berlin, « kw1-2025 » au lieu de 2026 | A.chef-lib | kwsegment-jahr-ortszeit | …llkj | non |
| T-04 | Transverse | MINEURE | non | src/modules/assistent/kiFluss.js:107 | « heute » envoyé à l'IA = jour UTC ; « morgen » faux la nuit | M2 (assistent) | kifluss-heute-utc | …jnxl | oui : M2, lot fix-plan « CORRECTIONS M2 EN COURS » (…gahi) ; branche ? |
| T-05 | Transverse | MINEURE | non | src/lib/assistent/dauerauftraege.js:259-260 | `Math.round` : « verpasst 1 » dès la moitié de la période | A.chef-lib | dauerauftrag-verpasst-arrondi | …9xzs | non |
| T-07 | Transverse | MINEURE | non | src/lib/assistent/fachfragen.js:107-113 | « KW 53 2025 » acceptée : compare en fait la KW 1/2026 | A.chef-lib | fachfragen-kw53-inexistante | …jwpu | non |
| T-11 (anc.) | Transverse | MINEURE | non | src/components/FaulerBildschirm.jsx:150 | Message JS brut anglais à l'écran ; `fehlerKlartext` existe | M1.ba-10 | faulerbildschirm-message-brut | …wz6t | non |
| T-12 (anc.) | Transverse | MINEURE | non | src/lib/assistent/handbuchIndex.js:15-16 (généré) / handbuch.js:245 | L'assistant cite 17 manuels « Notice … » en français | A.chef-lib | handbuch-titres-francais | …kul0 | non |
| T-14 (anc.) | Transverse | MINEURE (annexe F : MAJEURE si l'on garde la promesse) | non | src/modules/audit/components/AuditMappe.jsx:520-523 | Promet de transmettre Umfang et Lücken au Nachweis-Paket ; rien n'est transmis | M2 (audit) | auditmappe-promesse-remise | …jv0g | accusé seulement : M2 dit que T-14 est « lue avant » par le lot m2/audit-parcours-1111 (…s1vm). Pas pris nommément. |

## (b) Doublons

### Entre audits M2
| faute | = autre(s) | nature | quoi faire |
|---|---|---|---|
| T-13 (transverse) | AV-21 (verwaltung), K4 G29 (komm.md:188), M1.ba-08 E3 (corrigé @cb97395f32, …p7td) | même DiagnoseView.jsx:~1293-1304 « ✓ KV » | une seule correction : celle de ba-08. M2.fix-plan la retire si le banc `diagnose-readfrom-coche-kv` est vert sur @cb97395f32 |
| L28 (lohn) | AUS-07 (serveur), K4 G43 (verwaltung.md:138) | même `lohn_ma_uuid` 20260912170000:131-134 | chef-serveur-2 (429510) : vérifier que l'ordre `aktiv` (L28) est couvert, pas seulement l'unicité (AUS-07) |
| L27 (lohn) | transverse « KOMM 4333 », material.md:182 | même App.jsx:4333 ROLE_TOPICS | pris une fois (A.u-app3 wagon c) |
| L25 (lohn) | plan-anciens/bugs947.md:125 A.2/LL480, material.md:182, transverse.md:116 | même woche.js:827 (id positionnel) | A.chef-lib (+ zeitbefund M1) |
| VT15 (plan) | aup-pj-01 (UK/Projekte) | même lib/adresseUmbenennen.js : VT15 = adresse du Kasten, pj-01 = lat/lon | à corriger ensemble chez A.chef-lib ; part App.jsx:8772 à côté de W3 (A.u-app1 @3da60b2d4c) |
| AB-124 (flotte, à router) | aup-dt-01 (UK/Projekte) | même dateien/logic.js:309, deux bancs | un seul porteur M1 (dateien) |
| AB-98 (flotte) | transverse annexe E C1, material.md:182 | même verlauf/aktionen.js:1202 (« aktionLabel Kraftstoff ») | un seul porteur M1 (verlauf) |
| AB-11 part FG (flotte) | VT #11 part UK (unterkunft-projekte.md:141) | même constat VT2609 coupé en deux | part FG prise (A.u-app3 wagon d) ; part UK sans porteur |
| A#5 / X5 | plan.md:110, unterkunft-projekte.md:112, transverse.md:112, material.md:182 | même App.jsx:9886 (Hinweise par position) | A.chef-uniques (relancé …hiyu) |
| H1 fuhrpark | flotte.md:114, transverse.md:1110 | même App.jsx:6310 « 1 Tagen » | A.chef-uniques (…hiyu) |
| AD-6 (verwaltung) | transverse 30#7, AUS-08 (serveur), M1.ba-08 E4 | Werksreset : verrou d'environnement (AD-6, 30#7), droit serveur (AUS-08), texte (ba-08, corrigé) | une décision du propriétaire pour les trois |
| F-PLAN-01 (plan) | AV-08 (verwaltung) | même PlansperreJeFunktion.jsx, effets différents | F-PLAN-01 corrigée (M2.fix-plan) ; AV-08 sans preneur |
| K4 G39b / porte e16 (serveur) | komm.md:181-191 | même porte e16/e19 AUS (state:notifv2) | geste A (g) |
| ME-H3 plafond Vorschuss (komm) | transverse H1-H4 (transverse.md:1113) | même question | décision (f) |
| RETEST l.216/223/227 (plan) | material.md:182, flotte (…6skt) | mêmes lignes App.jsx | l.216① pris ; l.223 relancée ; l.227 décision |
| AF-15 (transverse) | lohn.md:283 (P0-002) | même LohnabzuegeTab.jsx:242, aspect `isError` non relevé par lohn | M1 (…7waj) |

### Avec M1.ba-*
| faute M2 | = M1 | état |
|---|---|---|
| K-01…K-07, R-02…R-06 (flotte) | M1.ba-05 §3 | corrigées par M1.ba-05 @c33b1dec9b (…i7qm), pas encore en prod |
| A7, W-03, R-01 | M1.ba-05 « pris » 23:14Z (…p2qc) | **double prise** avec M2.chef-serveur-2 (…pmzr). Signalé à M1 (…7waj) et à chef-serveur-2 (…bffc) |
| aup-pj-03 | M1.ba-04 F7 | corrigée par M1.ba-04 (@f594927c7b) |
| aup-pj-06 | M1.ba-04 ba04-1 / rev-projekte F4 (…pv9r) | **doublon non vu par le rapport** : même projekte/repository.js:438 |
| §3 UK « Ist négatif » / « Mangel renommé » | M1.ba-04 ba04-2 / ba04-4 | mêmes lignes (constats sans banc) |
| T-13 / AV-21 | M1.ba-08 E3 | corrigée par ba-08 |
| T7 (komm) | M1.ba-01 (…kwws) | prise par ba-01 ; ≠ BA09-F1 (autre ligne) |
| AV-08 | M1.ba-06 BA06-1 | même fichier, autre effet (texte, corrigé) |
| inv-zero #4 (sim5-t6u ⑨) | M1.ba-06 BA06-2 | corrigée sur m1/ba-06-verwaltung-1111 |

**Homonymes, PAS des doublons** : les F-01 et R-01…R-04 de M1.ba-05 ne sont pas les F-01 et R-01…R-04 de l'audit Flotte. De même, les uk-0x/pd-0x/dat-0x de m2-s-chantier ne sont pas les aup-*.
Aucun autre doublon avec M1.ba-02, ba-09 ou ba-10. ba-10 juge OfflineLeiste « OK » sans voir T-10.

### Internes (même banc ou même mécanisme, comptés à part)
- L23/L24 ; F-PLAN-04/05, -06/07, -10/11/12 ; A3/A4, C1/A7 ; W-02/W-03, G-06/G-07a ; AV-03/04/05, AV-09/10, AV-06/AV-16 (même ligne 3593) ; C1/C3 komm.

### Contradictions entre rapports (à lever ; envoyées à M2 …ol53)
- **AB-60** (kraftstoff/repository.js:1866) : CORRIGÉE selon lohn.md:348, ENCORE PRÉSENTE avec banc rouge selon flotte.
- **G13** Globale Demo : ouverte (décision n°7) selon transverse.md:1152, CORRIGÉE-PROUVÉE (option b) selon plan-anciens/communs.md:67.
- **App.jsx:21762** « × » du Nachweis : code mort selon verwaltung.md:234, vivant selon transverse.md:970.
- **Q15** et **BUSINESS-E5** : ouvertes selon material.md:182, fermées selon transverse.md:868, flotte.md:123 et verwaltung.md:257.
- **TF-143** : NON VÉRIFIABLE et MAJEURE selon serveur.md:76, VOULUE selon communs.md:28.
- **RETEST l.223** : CORRIGÉE-SANS-BANC selon plan, ouverte selon material.md:182.
- material.md:182 dit aussi ouverts `isoDay`/`revDate` (REJETÉE/VOULUE selon transverse.md:118), le PIN master (CORRIGÉE-PROUVÉE selon transverse.md:114) et `abteilungPosteingang` (PROUVÉE selon komm.md:154).
- Le rapport serveur dit qu'il n'existe aucun banc edge. Le RENDU de chef-serveur-2 (…dnte) livre pourtant un harnais edge, 102/102 verts.
- Le résumé M2→A …gahi dit que L14 et L15 sont dans …n3o4 (A.chef-lib). C'est faux : elles sont dans …05c0 (M1).

## (c) Fautes sans porteur réel ou sans message bus

**Sans message bus : aucune.** Chacune des 186 lignes a au moins un message.
**Sans porteur réel** (envoyées, puis restées sans « pris ») : relancées le 11.11 à 23:19Z, avec la référence du rapport.

| groupe | fautes | où ça bloque | relance |
|---|---|---|---|
| Lohn, modules M1 | **L14, L15 (BLOQUANTES)**, L04, L11, L12, L16-L19, L23 écran, L05, L07-L10, L13, L24, L29, L30, L25 part zeitbefund, L21 part écran | M1 les a routées à M1.ba-03, qui n'a ni branche ni « pris » | M1 …7waj |
| Lohn, src/lib | L01, L02, L03, L20, L25 | …n3o4 sans accusé | A.chef-lib …9z4x |
| Lohn, serveur | L22, L23 serveur, L28 | chef-serveur-2 : « suivent » | chef-serveur-2 …bffc |
| Plan, src/lib | F-PLAN-03, 04, 05, 06, 07, 10, 12, VT15 | …uyez sans accusé | A.chef-lib …9z4x |
| Plan, M1 | F-PLAN-11 | routée à M1.ba-02, non prise | M1 …7waj |
| Material, module | 22 neuves (B1-B5, A1-A6, C3, D1-D4, E1 module, E2, E3, C4, C5, D6) + 9 anciennes (…uyph) | M1 → ba-05 → « c'est c-material » : personne | M1 …7waj |
| Flotte | F-01, F-02, H3 (src/lib) | …uzg7 sans accusé | A.chef-lib …9z4x |
| Flotte | W-01, W-02 | chef-serveur-2 : « à prendre » | chef-serveur-2 …bffc |
| Flotte | G-01, G-02 (MAJ), G-04…G-07b, AB2-3 (MAJ), AB2-6, AB-60 (MAJ) | M1.c-flotte et M1.c-kraft muets ; ba-05 : « non pris » | M1 …7waj |
| UK/Projekte | aup-uk-01…07, aup-pj-04/05/06, aup-dk-01/02/03, aup-dt-01 (16) | aucun accusé (M1.r28, M1.c-projekte, M1.r30b) | M1 …7waj |
| UK/Projekte | aup-pj-01/02 (src/lib) ; part App.jsx:8772 jamais envoyée à A.chef-uniques | aucun accusé | A.chef-lib …9z4x, A.chef-uniques …hiyu |
| Verwaltung | **AV-06 (BLOQUANT TERRAIN)** | trois routes contradictoires (A.chef-uniques, « A désigne », M1.ba-03) ; aucun « pris » | M1 …7waj |
| Verwaltung | AV-08, AV-19, AV-20, AV-22, AV-23 | envoyées à M2, hors m2/zero-verwaltung-av | M2 …ol53 |
| Komm | A4, A5 | accusé M1 générique | M1 …7waj |
| Komm | S2, part client | aucune prise visible | chef-serveur-2 …bffc |
| Transverse, src/lib | T-01, T-03 (MAJ), T-05, T-06 (MAJ), T-07, T-12 | aucun accusé | A.chef-lib …9z4x |
| Transverse, M1 | T-02b (MAJ, ba-01), T-09 (MAJ), T-10 (MAJ), T-11 (ba-10) | aucun accusé | M1 …7waj |
| Transverse, M2 | T-14 | seulement « lue » par audit-parcours | M2 …ol53 |
| Doubles | A7, W-03, R-01 (chef-serveur-2 + M1.ba-05) ; T-13/AV-21 (M1.ba-08 + M2.fix-plan) | travail fait deux fois | M1 …7waj, chef-serveur-2 …bffc, M2 …ol53 |

Les plausibles sans banc de Material (A8-E5, D7) et les constats sans banc d'UK (unterkunft-projekte.md §3) n'ont pas de porteur individuel. Ils ne sont pas relancés : il faut d'abord les prouver.

## (d) « À router » (constats hors domaine des rapports), avec porteur proposé

Règle : App.jsx, styles.js et roles.js vont à A.chef-uniques ; src/lib à A.chef-lib ; supabase/edge à M2.chef-serveur-2 ; un module à M1 (qui nomme le poste). Avant l'envoi, « pris » a été vérifié sur le bus. Les envois sont ceux du 23:19Z.

| réf | fichier:ligne | constat | grav. | source | porteur proposé | bus |
|---|---|---|---|---|---|---|
| **LohnabzuegeTab isError** (AF-15) | src/modules/lohn/components/LohnabzuegeTab.jsx:242-243 | `isError` non lu : une panne affiche « Keine Vorschuss-Anträge », la retenue est oubliée | MAJ | transverse.md:55, :765-774 | M1 (lohn) | …7waj |
| **E1 antraege Vorschuss** | src/modules/antraege/repository.js:1200 + timeline.js:222 | après la reprise d'une retenue, la retenue corrigée est refusée dans le même mois | MAJ | lohn.md:107 | M1 (antraege) | …7waj |
| **Lohnbuch homonyme** | src/modules/dokumentation/buecher/lohn.js:63-64 | prête les heures Büro d'un homonyme | MIN | lohn.md:108 | M1 (dokumentation) | …7waj |
| **aktionLabel Kraftstoff** (AB-98) | src/modules/verlauf/aktionen.js:1202 | « Materialbewegung storniert » affiché pour une annulation de carburant | MIN | flotte.md:132 ; transverse.md:56, :961 | M1 (verlauf) | …s0r1 (non pris) → …7waj |
| **App.jsx:15296** | src/legacy/App.jsx:15296 | renvoie à « Stammdaten → ZUGRIFF », section qui n'existe pas | MIN | transverse.md:57, :224 | A.chef-uniques | …hiyu |
| **App.jsx:21762** | src/legacy/App.jsx:21762 (+ :17664) | Nachweis supprimé d'un toucher, sans question ni trace (vivant ou mort : contradiction) | MIN | transverse.md:970 ; verwaltung.md:234 | A.chef-uniques | …hiyu |
| **App.jsx:4333** | src/legacy/App.jsx:4333 | ROLE_TOPICS : un profil inconnu reçoit « lohn » | MIN | transverse.md:58 ; lohn.md:62 | A.chef-uniques | **déjà pris** (L27, A.u-app3 wagon c) : non renvoyé |
| **App.jsx:6310** | src/legacy/App.jsx:6310 | « läuft in 1 Tagen ab » | MIN | flotte.md:114 ; transverse.md:1110 | A.chef-uniques | …6skt (à M2) → …hiyu |
| **RETEST-QUEUE l.88** | state:lohn (prod) | fermeture de la paie jamais vue sous un profil non autorisé | NON VÉRIF. | material.md:182 ; lohn.md:91, :313 | A (lecture prod, voir g) | rapport à M2 |
| **RETEST-QUEUE l.216** | App.jsx:10169 (①) ; :10093 (②) | ① Bereitschaft sans fahrerKandidaten ; ② décision | MIN | plan.md:112-113 ; material.md:182 | A.chef-uniques | ① **déjà pris** (A.u-app3 wagon d) ; ② …hiyu, après décision |
| **RETEST-QUEUE l.223** | App.jsx:9339-9357 | statut Storniert sans motif si on abandonne la boîte (contradiction plan/material) | ? | plan.md:91 ; material.md:182 | A.chef-uniques | …hiyu |
| **RETEST-QUEUE l.224-225** | Unterkunft (non détaillé) | encore ouvert selon l'ancien audit | ? | material.md:182 | M1 (M1.r28) | …7waj |
| **RETEST-QUEUE l.227** | App.jsx:8435, :8628-8651 | la corbeille du dernier jour efface la Baustelle entière | décision | plan.md:114 ; material.md:182 | décision, puis A.chef-uniques | …hiyu (après décision) |
| **INVARIANTS l.173** | kraftstoff (non détaillé) | compte carburant orphelin. ≠ RQ l.173 (transverse.md:849, REJETÉE) | ? | material.md:182 | M1 (M1.c-kraft) | …7waj |
| **INVARIANTS Q15** | lib/format.js:104 `gleicherName` | « ouvert » selon material ; tranchée (a) et corrigée (banc n345) selon transverse et flotte | — | material.md:182 ; transverse.md:868 | personne (contradiction à lever par M2) | …ol53 |
| **BUSINESS-E5** | serveur (cron d'échéance de document) | « sans cron » selon material ; CORRIGÉE par cron selon verwaltung.md:257 | ? | material.md:182 | M2.chef-serveur-2 (confirmer) | …bffc |
| **umbenennen.js:129** (E03) | src/lib/bugs947/umbenennen.js:129 ; App.jsx:18516-18535 | une fiche neuve au nom d'un collègue, sans avertissement | ? (encore présente) | plan.md:118 ; dispo-einsatz.md:61 | A.chef-lib (+ A.chef-uniques pour le toast) | …9z4x |
| **parcours-089 .rouge vert** | src/__tests__/parcours-089-1111/akte-ohne-dateien-sagt-warum.rouge.test.js | le banc marqué .rouge est VERT : à renommer | outil | unterkunft-projekte.md:143 | M1 (wagon phasec, M1.chef-modules) | …7waj |
| motif `\|\| {}` | App.jsx:4304, 7244-7277, 7502-7530, 15015, 15066, 19518 | une lecture en échec devient « liste vide » | MAJ (motif) | transverse.md:765-774 | A.chef-uniques | …hiyu |
| A#5 / X5 | App.jsx:9886 | Hinweise indexés par position de semaine | CONNUE | plan.md:110 ; unterkunft-projekte.md:112 | A.chef-uniques | …hiyu |
| nurLesen | App.jsx:6136, :5810 | gardes Nur-Ansicht mortes (TeamChat, MitteilungenZentrale) | latent | komm.md:101, :109 | A.chef-uniques | …hiyu |
| Demo laden | App.jsx:3393 | sans garde DEMO | décision | material.md:174 | A.chef-uniques | …hiyu |
| X17 Finanzen | App.jsx:17166-17195 | deux sources d'heures dans un même écran | décision | transverse.md:217 | A.chef-uniques après décision | …hiyu |
| SIM5 A13 | App.jsx:19530 | pas de recherche dans la coque MA | décision | transverse.md:986 | A.chef-uniques après décision | …hiyu |
| AD-1 | App.jsx:12920 | action Dispo via `antwort`, tracée au nom du MA | décision | verwaltung.md:88 | A.chef-uniques après décision | …hiyu |
| L16 X11 / VT #12 | App.jsx (renommage ; ~21763) | state:erinner et Fälle non déplacés ; ancien « × » | ? | verwaltung.md:189, :234 | A.chef-uniques | …hiyu |
| TL droits paie | src/lib/roles.js | le TL a des droits paie côté client, sans lohn.write côté serveur | latent | lohn.md:74 | A.chef-uniques | …hiyu |
| D444-8 | src/styles.js:2825 | .kf-spring hors échelle | cosm. | plan.md:119 | A.chef-uniques | …hiyu |
| Bancs manquants App.jsx | S018-5, S020-6 :1724, A#28 ; material-2/-3/-8 | corrigées sans banc | risque | plan.md:91 ; material.md:148-150 | A.chef-uniques | …hiyu |
| main.jsx:175 | src/main.jsx:175 | Nachführung au boot avec `weeksLesen: () => []` | ? | transverse.md:938 | A.chef-uniques | …hiyu |
| fuseau paie | src/lib/dates.js minutenSeitBasisRoh | hors Berlin : 7,5 h au lieu de 8,5 h | risque MAJ | lohn.md:116 | A.chef-lib | …9z4x |
| lnOptimierung | src/lib/lnOptimierung.js | montants dès le 01.12, 2 bancs | risque élevé | lohn.md:112 | A.chef-lib | …9z4x |
| lohn.js sans banc / :752 | src/lib/lohn.js | gelebteMinuten, pauseMinFor, état global ; `\|\|` au lieu de `??` | risque | lohn.md:115 ; material.md:182 | A.chef-lib | …9z4x |
| isoJahr copies | lnw.js, bedarfsprognose.js (ln/postfach.js → M1) | même faute que T-01 | ? | transverse.md:367 | A.chef-lib | …9z4x |
| staffelstab | src/lib/staffelstab.js:98-116, :192-198 | relais Lohn → GF trop tôt ; réponse au profil, pas au compte | ? | komm.md:162-163 | A.chef-lib | …9z4x |
| G23 reste | src/lib/ladeplan.js:29 | pas de « Plan wird noch geladen » | ? | unterkunft-projekte.md:130 | A.chef-lib | …9z4x |
| 455 §4.1 | src/lib/audit/db-anforderungen.js, zustaendigkeit.js | montés dans aucun écran | MIN | transverse.md:980 | A.chef-lib | …9z4x |
| S-INDEX-06/19/20 | backup.js, verlauf.js, supabase.js | N+1, archive relue en entier | CONNUES | transverse.md:1125 | A.chef-lib | …9z4x |
| G13 | data/repositories/planung.js:94-106 | la démo globale écrit dans les vraies tables | MAJ / décision | transverse.md:1152 | A.chef-lib (après vérif.) | …9z4x |
| mois clos serveur | supabase (azkkorrektur, azkeinstellungen, buero, sonderfall) | aucune garde | ? | lohn.md:73, :121 | M2.chef-serveur-2 | …bffc |
| Plansperre serveur | plan_woche_schreiben 20261030340000:261 ; mitarbeiter.planbar | jugée côté client seulement | risque | plan.md:52, :84 | M2.chef-serveur-2 | …bffc |
| smart/woerterbuch | state:smart-bilanz, state:woerterbuch | rôle gardé par un paramètre client | risque | transverse.md:68 | M2.chef-serveur-2 | …bffc |
| Tausch genehmigt, E8 | state:sonstige_antraege ; state:antraege | aucune garde serveur ; pas de CHECK | ? | komm.md:85, :184 | M2.chef-serveur-2 | …bffc |
| AD-5 (tranchée) | 20260912140000:748-795 | fermer la Bestätigung stellvertretend au TL, derrière AUS | décidé | verwaltung.md:92 | M2.chef-serveur-2 | …bffc |
| n473, G42, G6-006 | funktions_code ; kv_spiegel_fehler ; zuweisungen → schicht_zeilen | normalisation, alarme, bascule | MIN | serveur.md:77, :85, :86 | M2.chef-serveur-2 | …bffc |
| paie serveur | Abzüge, abschluss, meine_lohnabrechnungen, G10, G38, CHECK lohn_exporte.art | sans banc / non vérifiés | ? | lohn.md:121, :354-359 | M2.chef-serveur-2 | …bffc |
| HOTFIX ④ | base (sapNr/shareId) | anciennes valeurs, migration à arbitrer | — | verwaltung.md:232 | M2.chef-serveur-2 | …bffc |
| AB-122 | src/modules/ln/managementRepository.js:1063-1093 | un Tankbeleg retiré au LN n'a pas de chemin de retour | MAJ | flotte.md:134 | M1 (ln) | …s0r1 (non pris) → …7waj |
| VT2609 #26 | src/modules/koordination/GfCockpit.jsx:722 | ouvre les Stammdaten sans viser la personne | ? | verwaltung.md:235 | M1 (koordination) | …guuy (à M2) → …7waj |
| RETEST l.261 | src/modules/verwaltung/repository.js:2669 | texte de cloche figé dans une langue | ? | komm.md:187 | M1 (verwaltung) | …7waj |
| periodenKey | kraftstoff logic.js:1301 | mois dans le fuseau de la machine | ? | material.md:182 | M1 (c-kraft) | …7waj |
| abteilungPosteingang | src/modules/chat/repository.js:1308 | sans droit (contradiction : komm le dit prouvé) | ? | material.md:182 ; komm.md:154 | M1 (vérifier) | …7waj |
| ZahlFeld (E4) | src/components/ZahlFeld.jsx | au-dessus de max, « 15 » devient « 1 » | MIN (plausible) | material.md:72 | M1 | …7waj |
| revues UK | krank-df ; WhatsApp d'un MA renommé ; P032-1/3/4/5 | non vérifiés | ? | unterkunft-projekte.md:151 | M1 | …7waj |
| 477-7.2 | src/modules/ln/hooks.js:261 | branche morte | — | komm.md:165 | M1 | …7waj |
| VT #11 part UK | App.jsx:20087 ; ProfilMaquette.jsx:290 | le MA ne voit pas la trace de son signalement UK | MIN | unterkunft-projekte.md:141 | M1 (ma-profil) / A.chef-uniques | — (classe C, UX ; noté ici) |
| sceaux morts | kanalRepository.senden ; unterkunftVertragRepository.stornieren | sceaux morts | CONNUE | unterkunft-projekte.md:145, :151 ; komm.md:185 | M2.sceaux | RENDU M2.sceaux 23:08Z (@4213d87faf, « 2 morts ») |
| BUGS-947 L08/L13/divers, REGISTRE, GESAMT-K4, PREUVES (listes sans détail) | — | réfs listées par flotte (…6skt) et plan (communs.md:80-96) sans analyse | ? | flotte.md:114, :150 ; communs.md:80-96 | M2 (tri) | …6skt déjà chez M2 |

## (e) Anciens audits : somme par état et par domaine

États : CP = corrigée-prouvée, CSB = corrigée sans banc, EP = encore présente, RV = rejetée/voulue, NV = non vérifiable ici. Les chiffres viennent des rapports (« ≈ » si le rapport l'écrit).
Un même constat peut être compté dans deux domaines (exemples : K4 G43, A#5, RETEST l.216). La somme est donc un ordre de grandeur, pas un compte de constats distincts.

| domaine | lus | CP | CSB | EP | RV | NV | remarque |
|---|---|---|---|---|---|---|---|
| Lohn | 186 | 103 | 41 | 8 | 14 | 5 | + 36 rejets BUGS-947 partie E non réexaminés ; 1 « concorde » |
| Plan | 198 | 122 | 36 | 9 | 18 | 13 | BUGS-947 74 + dispo-einsatz 69 + communs 55 |
| Material | 189 | 118 | 8 | 11 | 33 | 17 | + 2 CONNUES ; 2 rejets rouverts (S177-6 = A2, S175-5 ≈ D1) |
| Flotte | 178 | 138 | 16 | 13 | 9 | 1 | + 1 CONNUE |
| UK/Projekte | ≈ 264 | ≈ 182 | ≈ 59 | 8 | 11 | 3 | S117-5 rouvert en partie (aup-dk-01) |
| Verwaltung | 185 | 108 | 28 | 11 | 34 | 4 | EP = 6 fautes AV-18..23 + 2 décisions + 2 autres domaines + 1 connue |
| Komm | 156 | 101 | 15 | 18 | 18 | 4 | EP : 1 faute, 5 portes AUS, 4 restes nommés, 4 sans effet, 1 décision, 1 sceau, 2 autres domaines |
| Serveur | ≈ 96 états | 53 | 8 | 9 (+ n473) | 8 | 15 (+ TF-143, + 1 non vérifié) | une ligne peut porter plusieurs constats |
| Transverse | ≈ 1 540 lignes | 252 | 99 | 25 | 47 | 30 | + ≈ 1 090 « DOMAINE » renvoyées aux autres audits (dont 528 recettes hors app) |
| **somme** | **≈ 1 900** (hors « DOMAINE ») | **≈ 1 177** | **≈ 310** | **≈ 112** | **≈ 192** | **≈ 92** | |

- BUGS-947 : toutes les corrections citées sont des ancêtres de 32i (`bugs947/l01-l16` : 1237/1237 verts ; L06 165/165 ; L07 217/217).
- Les ≈ 112 « encore présentes » donnent les 45 fautes « (anc.) » de la table (a). Le reste se répartit en CONNUES, portes AUS, décisions, autres domaines (renvoyés en (d)) et risques sans banc.
- Les ≈ 310 « corrigées sans banc » peuvent revenir sans alarme. Les bancs à écrire sont listés dans chaque rapport (section NON COUVERT).

## (f) Décisions ouvertes du propriétaire (sans doublon)

Déjà tranchées au bus, donc **non reprises** ici : Lohn décisions 1-14 (…dvxj, …a6t4 ; dont Q3 Büro nuit du changement d'heure = horloge), Verwaltung AV-02, AD-2, AD-3, AD-4, AD-5 (…oaev), gf-c-12 (…q32v), fil Disposition du TL (…55tk), VT2609 material-5 (allemand seul), FRAGEN Q7 et Q15 (tranchées et appliquées).

| n° | question | domaine | source |
|---|---|---|---|
| D1 | ÜZ « über 8 h netto » : par jour ou par Einsatz ? (6 h + 4 h le même jour = 0 h ÜZ aujourd'hui) | Lohn | lohn.md:97 (Q1) |
| D2 | Pause Büro sans date : table datée ou table maison ? (la décision 1 ne dit pas laquelle) | Lohn | lohn.md:98 (Q2) |
| D3 | Werksreset : qui peut le lancer (Administrator `sonder.werksreset` ou GF `config.write`) ? Et faut-il un verrou d'environnement prod (décision K4 n°8) ? | Verwaltung / Serveur / Transverse | verwaltung.md:94 (AD-6), serveur.md:34 (AUS-08), transverse.md:1067 (30#7) |
| D4 | AUS-02 : une GF peut-elle poser le mot de passe de tout compte Dispo, ou faut-il `rechte.write` ? (correction livrée AUS) | Serveur | serveur.md:29, …dnte |
| D5 | AUS-07 : corriger les données des homonymes (après comptage en prod) ? | Serveur | serveur.md:33, …pxig |
| D6 | AD-1 : une action Dispo passée par `antwort` est-elle tracée au nom du MA (contre R09/A13) ? | Verwaltung | verwaltung.md:88 |
| D7 | AD-7 : une pièce Pflicht sans date, contrôlée, libère-t-elle l'homme ? | Verwaltung | verwaltung.md:95 |
| D8 | Le MA lit encore `dokumente` en entier (FUITES clés MA) : fermer ? | Verwaltung | verwaltung.md:219 |
| D9 | SOLL-ABGLEICH : répartition du coût Schulung/PSA | Verwaltung | verwaltung.md:233 |
| D10 | Plafond de Vorschuss (2 000 000 accepté) | Komm / Anträge | komm.md:167 (ME-H3), transverse.md:1113 |
| D11 | Komm : erinnerungAb(« Heute ») sans heure ; deux échecs identiques hors ligne ; message retiré compté non lu ; migration des fils d'Abteilung bâtis sur slug(nom) (S099-5) | Komm | komm.md:99, :103, :110, :161 |
| D12 | RETEST l.216② : pastille Bereitschaft sur une Schicht sans personne ? | Plan | plan.md:113 |
| D13 | RETEST l.227 : la corbeille du dernier jour doit-elle effacer la Baustelle entière ? | Plan | plan.md:114 |
| D14 | RETEST l.264 : import et restauration face à `darfEingeplantWerden` (choix ⓐ/ⓑ/ⓒ) | Plan | plan.md:115 |
| D15 | Material : Teilannahme sans motif (DETTE du 17.09) | Material | material.md:129 |
| D16 | « Demo laden » (App.jsx:3393) sans garde DEMO : à garder ? | Material | material.md:174 |
| D17 | Kaution : existence visible sans euro (complément n34, M1.c-material) | Material | …nc1w |
| D18 | FG : tuile Statistik « arrondi une fois » ou « un seul chiffre » (G-07b) ; G-03 « signaler sans cascade » ; AB2-5 cloche « conflit carburant » automatique ou bouton | Flotte | flotte.md:50, :65, :141 |
| D19 | RETEST l.237 : TÜV expiré muet sur les écrans comptables (VOULUE avec réserve, n°331) | Flotte | flotte.md:143 |
| D20 | UK : cloche « Bedarf offen » ; une facture pour plusieurs Nachträge ; candidat bloqué par un Nachtrag storniert ; VT #112 couleur | UK/Projekte | unterkunft-projekte.md:58, :69, :70, :142 |
| D21 | G22 : allumer `read_from["projekte:marge-ohne-erloes"]` (aucun Erlös en prod) | UK/Projekte | unterkunft-projekte.md:129 |
| D22 | G13 Globale Demo : étanche ? Options a/b/c (décision n°7 ; communs.md:67 dit « b posée » : vérifier d'abord) | Transverse | transverse.md:1152 |
| D23 | X17 Finanzen : Ist ou plan, et l'écran doit-il le dire ? | Transverse | transverse.md:217 |
| D24 | SIM5 A13 : une recherche dans la coque MA ? | Transverse | transverse.md:986 |
| D25 | T-14 : transmettre Umfang et Lücken au Nachweis-Paket, ou seulement corriger la phrase ? | Transverse | transverse.md:1166 |
| D26 | Faut-il une règle générale « `isError` toujours lu » (motif `\|\| {}`, AF-15) ? | Transverse | transverse.md:774 |
| D27 | AV-18 : ajouter « stammdaten » au journal Verwaltung (prise par A.u-app3 « après accord ») | Verwaltung | …8dyg |
| D28 | Hors domaine, cités sans détail : RAPPORT-CLOTURE §5 (4 décisions), AUDIT-TRACEABILITY §3, LOT-L-OFFENE 1-6, P009-03, P082-1, P085-3, n°20, F-L2-2 | divers | material.md:182 ; communs.md:83, :96 |

## (g) Gestes en prod pour A (pas du code : poser, allumer, lire)

### Portes livrées encore AUS (allumer après preuve, ou dire pourquoi non)
- **Komm, la plus grosse exposition** : `schreiben_scharf` (20261103180000:158-162), e16 (20261031160100), e19 (20261031160500). Le MA lit et écrit state:msgs, notifv2, chat:konv et chatindex d'autrui (komm.md:180-191 ; serveur.md:82).
- e20 `state:finanzen` (lu par 8 profils sans droit), e21, c12, `verlauf:lohnsatz_maske`, `app_state:stempel` (20261111426000), e42_40 (S-DROITS-01), e42_42 (S-DROITS-02, wochenplan_versand), e42_43 (S-PAIE-02), `paie_spiegel_nur_server`, `glocke_fremde_fest`, C15 `betriebsdaten_zaehlen` (serveur.md:39-101 ; plan.md:117).
- `suche:antraege_nur_antr` (P082-3 : la loupe montre les Anträge d'autrui), `chat:tabellen_schutz`, `glocke:empfaenger_schutz` (komm.md:76-79, :158).
- Lohn : les 7 interrupteurs de m2/lohn-entscheide-1111 @f430fb0cae, dont C = horloge. **À allumer seulement après L21** : sinon les réglages B/D/F posés à l'écran ne s'écrivent pas. `lohn_revue_lib` (G5). Prüfassistent règle ⑨ : vérifier l'unité avant de l'allumer (lohn.md:7, :90, :126).
- `plansperre.je_funktion` : débloqué par F-PLAN-01/02 (M2.fix-plan @281cf1a56d). Allumer après preuve.
- Verwaltung : `verwaltung:av02_bestandsschutz_erneuerung` (après revérification du stock), `av12_board_monat_zu`, `av17_schulung_monat_zu`, `mitarbeiter.delete_zu`, `dokumente:ma_direkt` (E6), LOT-L 10, dokumente_ablauf_pruefen, dokument_status_wert ; miroir `kosten_positionen` jamais supprimé (verwaltung.md:114, :269).
- Neufs des corrections M2 : `app_state.key_unveraenderlich` (AUS-01), `admin.passwort_nur_rechte` (AUS-02, décision D4), `notify.ohne_recht_nur_eigene` (AUS-04 ; contrôler les Wächter avant), ceux d'AUS-06/08, `antraege.vorschuss_nicht_selbst` (S2), `chat:tl_ohne_dispo_faden`, T-02 et T-08 (A.u-app3).
- `read_from["projekte:marge-ohne-erloes"]` (G22, décision D21) ; gf-c-12 428800 (EIN quand W1-W4 sont gardés) ; `treffpunktDarf` (aucun banc serveur avant EIN) ; c15-e23-bilanz04-hinweis.

### Migrations non posées, ou à poser
- **20261105030100 (E4 NEU-SRV-01)**, `am` du Verlauf dans le futur : non posée (serveur.md:84). À confirmer : 20261111109000, 420400, 421500, 424100.
- Corrections à venir : 429000 (AUS-01), 429100 (S2), 429200 (AV-01), 429300/310/320 (C1, A7, C2), 429400/410/420 (W-04, W-03, R-01 ; **double avec M1.ba-05 418400+**), 429500/510/520 (AUS-06/07/08), 429600 (L21).
- 20261111308000 (chefin pour `fuehrerschein_pflegen`) : la pose n'est pas vérifiable. Elle doit précéder la correction H3.
- Fonctions edge admin-accounts, notify, backfill (m2/zero-aus-02-edge-1111 @89d592cedf) et push-dispatch (N2 @60693b6cce) : à déployer. Avant : l'URL de l'app doit être dans la liste CORS / Redirect URLs (AUS-05).
- **F-PLAN-09 (BLOQUANT TERRAIN)** : faire partir a/f-plan-09-1111 @c0f20ca59f.

### Réglages et lectures prod (en comptages)
- `read_from.planung` (TF-143 : si ≠ tables, KS/Mat/LN réécrivent plan:week:* par le REST) ; état réel des 37 interrupteurs ; `read_from` entier (G4, kvs:dokumente) ; mode verlauf (G12) ; `v2:outbox_idb` ; `read_from.dateien`.
- Relever de nouveau `rollenrechte-produktion.json` : il date du 03.11, avant G40. En même temps : l'EL a-t-il encore lohn.select (L22) ?
- `schreib_zeile.fuhrpark` (R-01) ; L15-001 garde `state:verwaltung` armée ? ; K4 G44, remplissage de `mitarbeiter.funktionen` (vide sur 117/136 fiches en staging, la Plansperre le lit) ; semaine « Montag 2056 » (K4 §4.7).
- Paie : RETEST l.86, 88, 89 (paie lisible, fermeture, lohnabschluss) ; mesures SIM5 au centime (staging) ; fuseau Europe/Berlin de tout calcul de paie hors navigateur.
- Supabase Auth : longueur mini du mot de passe (T-02, S §3.5), second facteur (S-13), réponse pour un compte désactivé (31 #10), mots de passe fuités (D01-ADVISOR), verify_jwt (E3 G6-029).
- Staging public avec copie prod et mots de passe triviaux (S-07) ; `npm audit`, 5 vulnérabilités (S-11).
- Exploitation : aucune alarme sur `kv_spiegel_fehler` (K4 G42).
- Preuves d'écran demandées : RETEST l.238 (TÜV expiré FG/Kraftstoff), VT #104 (Tankbeleg orphelin), incidents E38/E46 (nettoyés selon le journal).
