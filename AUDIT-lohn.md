# AUDIT-lohn — LAUF 4, cible prod a1f95e4a4 (train 22)

État : LECTURE TERMINÉE (7 volets) sur a1f95e4a4. Bilan : 12 Bloquants (5 paie : L-B1..B5 ; 7 droits : L-D1..D5, D8, D9) · 16 Majeurs · 13 Mineurs (restes compris). Prochaine étape : rejeu des RENDU de B puis du train 23. Bancs calcul : `TZ=Europe/Berlin`.
Bancs : `bancs/` → à copier sous `src/modules/lohn/__tests__/audit/` puis `npx vitest run <fichier>`.

| id | gravité | fichier:ligne | scénario | banc |
|----|---------|---------------|----------|------|
| L-D8 | **Bloquant (droit)** | migration 20261031138200_qcm_c3_el_ohne_lohn_je_person.sql:62 | L'Einsatzleiter lit dans `state:bueroabschluss` le Büro-Ausgleich en € par personne (`jeMitarbeiter[].ausgleich`) : la projection ne retire que `betrag`/`brutto`. Même trou que L-D1, clé Büro. | bancs/audit-lohn-reste-lesen-buero-doku-pglite.test.js ① — ROUGE |
| L-D9 | **Bloquant (droit)** | migration 20261027040400_app_state_lohn_betraege.sql:294 (`app_state_datei_urteil`) | Mitarbeiter-Chronik / Unternehmensbuch archivé avec `betraege: true` (Brutto de la personne) lisible par 12 profils sans droit Lohn via `state:dokumentationen` → `file:doku-…` ; seul `abteilungId='lohn'` est protégé. Lohnbuch fermé (conforme). | même banc ② ②b — ROUGE |
| L-M10 | Majeur | NachweisTab.jsx:72 (Nachweis Büro Excel) | Urlaub Teilzeit imprimé à 8 h/jour, payé au Soll/Tag : 16 h imprimées pour 8 h payées. DATEV Büro = écran (conforme). | bancs/audit-lohn-reste-buero-dateien-gleich-schirm.test.js — ROUGE |
| L-M11 | Majeur | monatsende.js:64 (`sammelNachweise`) | MA sorti dans le mois et retiré des Stammdaten absent du Sammel-PDF, alors que sa paie est calculée et libérée sous son id. | bancs/audit-lohn-reste-sammelpdf-ausgeschieden.test.js — ROUGE |
| L-M12 | Majeur (Kosten) | lib/geld.js:488 | Statistik/GF-Cockpit ignorent le décompte du Lohn-Manager : chantier 150 € en Statistik contre 120 € payés. | bancs/audit-lohn-reste-statistik-ohne-abrechnung.test.js — ROUGE |
| T-6 | conforme | `fuelreq.lohnabzuege` ; écrans lohn/components | 47/47 tentatives refusées (EL, TL, MA…) ; aucun écran ne montre de € par personne sans droit, le MA ne voit pas d'argent à l'écran. | bancs/temoin-audit-lohn-reste-lohnabzuege-pglite.test.js |
| L-M13 | Majeur (Kosten) | src/modules/statistik/firmenkosten.js:85-113 | Urlaub Teilzeit Büro compté 8 h/jour en Statistik/GF : 480 € au lieu de 320 € payés. | bancs/audit-lohn-reste2-statistik-buero-abwesenheit.test.js — ROUGE |
| L-M14 | Majeur (Kosten) | même endroit | Büro Fixgehalt 2500 € + 3 j Urlaub : Statistik 2980 € au lieu de 2500 € (Urlaub compté en plus du fixe). | même banc — ROUGE |
| L-M15 | Majeur (Kosten) | même endroit | Krank Teilzeit Büro : Statistik suit la grille (0 €) alors que la paie le verse (160 €, décision A sur L-B2) → Statistik doit suivre la paie. | même banc — ROUGE |
| L-M16 | Majeur (affichage paie) | nachweis.js:671 → nachweisVorlage.js:178, NachweisTab.jsx:500 | « AZK Ab 0 h · (1.728,00) » : € calculé avant plafonnement au solde ; Gesamt et paie justes. Tout Vollzeit sous son Soll sans Vormonat. | bancs/audit-lohn-reste2-nachweis-pdf-gleich-lohn.test.js — ROUGE |
| T-7 | conforme | `lohn_kv_eintraege` ; PDF Nachweis | Miroir fermé aux 12 profils sans droit (master/chefin/lohn seuls) ; PDF : toutes les cases du gabarit, Grundlohn/Zusatz/ÜZ-NZ-SZ-FZ/VMA/Brutto/Gesamt = logic.js. | bancs/temoin-audit-lohn-reste2-kv-spiegel-bueroabschluss-pglite.test.js ; reste2 (5 verts) |
| L-B4 | **Bloquant (paie)** | src/lib/vertrag.js:44 (Vertragsart sans date) ; nachweis.js:943 / `azkVormonatAuto` | Werkstudent, oct. 120 h → 40 h retenues (600 €). Contrat passé à Vollzeit en novembre : octobre rejoué contre 168 h, novembre sort 1280 € au lieu de 1880 € ; 600 € perdus sans message, le Monatsabschluss ne fige rien. | bancs/audit-lohn-azk-vertragswechsel-rueckwirkend.test.js — ROUGE |
| L-B5 | **Bloquant (paie)** | azkAuszahlungMonat.js:113, nachweis.js:255 (`mitarbeiterEntfernen`) | Sortie : fiche retirée, `sd.austritte` non lu → 600 € retenus en septembre jamais versés en octobre (0 au lieu de 600) ; aucun versement du solde AZK à la sortie. | bancs/audit-lohn-azk-austritt-einbehalt-verloren.test.js — ROUGE |
| L-M9 | Majeur (paie) | même cause que L-B4 | Vollzeit → Teilzeit 80 le 15.11 : la nuit du 05.11 (sous Vollzeit) perd son Nachtzuschlag (24,38 € → 0). | bancs/audit-lohn-azk-vertragswechsel-rueckwirkend.test.js — ROUGE |
| L-m10 | Mineur — tranché | AZK Bewertung | Heures AZK valorisées au Grundlohn du dernier jour du mois ; retenue et versement peuvent avoir deux taux. Décision auditeur : Wortlaut n°154 ③ « c'est là qu'elles comptent » → valoriser au taux du mois de versement ; rien à corriger si c'est déjà le cas au versement. | volet-azk-statuts.md |
| L-m11 | Mineur | Stundenzettel (nachweis) | Taux changé le 15 : imprime « 15,5 h × 22 € = 326 € » (paie juste, affichage faux). | volet-azk-statuts.md |
| T-5 | témoin vert | statuts | normal, Storniert, Ausfall payé/non payé/offen, non bestätigt : même montant paie = Nachweis = DATEV = Lohn-Monat ; Konditionen datées au taux du jour. | bancs/temoin-audit-lohn-status-vier-flaechen.test.js (6/6) |
| L-D1 | **Bloquant (droit)** | src/modules/abschluss/logic.js:324,355 ; migration 20261027040400:363 (projection) | Après une re-clôture, tout compte (MA, EL, Kraftstoff, TL) lit dans `state:monatsabschluss` le brut de chaque collègue : `schnappschuss.bereitsAusgezahlt.jeMitarbeiter[].brutto` (et dès la 1re clôture `jeMitarbeiter[].azkEinbehalten`, `ausgleich` en €) non retirés par la projection. | bancs/audit-lohn-droits-monatsabschluss-brutto-pglite.test.js ① — ROUGE ×4 |
| L-D2 | **Bloquant (droit, latent en prod : aucun mois clos)** | policy `abschluss.select` sur `monatsabschluesse` | Dès la 1re clôture, `monatsabschluesse.daten` donne le brut par personne à EL, TL, LN, QM, Statistiker. | même banc ② — ROUGE |
| L-D3 | **Bloquant (droit/paie)** | migration 20261027035900:1033 | Le MA ajoute une `bewegung` « korrektur » +60 € sans Beleg : acceptée, sa dette Kraftstoff tombe à 0, aucune retenue n'atteint le Lohn. | bancs/audit-lohn-droits-kraftstoff-konto-pglite.test.js — ROUGE |
| L-D4 | **Bloquant (droit/paie)** | migration 20261027040785:60-62 + `eigen_regel` MA | Le MA passe son propre Vorschuss genehmigt → `entfallen` : accepté, l'avance n'est jamais retenue. | bancs/audit-lohn-droits-vorschuss-pglite.test.js ① — ROUGE |
| L-D5 | **Bloquant (droit/paie)** | même policy (`schreiben.antraege`) | L'Einsatzleiter (sans droit Lohn), et aussi TL/Verwaltung, marquent un Vorschuss accordé `abgezogen` sans retenue réelle. | même banc ② — ROUGE |
| L-D6 | Majeur | `app_state` (pas de Sperre serveur) | Une retenue Kraftstoff s'écrit par REST sur un mois de paie clos. | bancs/audit-lohn-droits-sperre-server-pglite.test.js — ROUGE |
| L-D7 | Mineur (déjà B3/B4) | clés Lohn de suivi | L'EL lit les clés de suivi Lohn, sans € par personne. | volet-droits.md |
| T-4 | conforme | RLS | RLS sur 43 tables, aucun GRANT anon, aucun SECURITY DEFINER sans contrôle de rôle, taux réservés master/chefin/lohn, le MA n'écrit pas son Stundensatz. | volet-droits.md |
| L-B1 | **Bloquant (paie)** | src/modules/lohn/nachweis.js:437-441 | Werkstudent, 80 h + 2 j Krank non payé, 15 €/h : les heures Krank entrent dans l'AZK-Ist → octobre 1040 € au lieu de 1280 €, novembre 1520 € au lieu de 1280 € (Krank non payé finalement payé à M+1, mois M amputé). Lohn-Monat et DATEV reprennent ce calcul. | bancs/audit-lohn-azk-krank-unbezahlt-im-ist.test.js — ROUGE 3/3 |
| L-B2 | **Bloquant (paie) — TRANCHÉ par A (06.11)** | src/modules/lohn/buero.js:1240 | Décision A : le Krank Büro reste payé pour tout contrat (EFZG §3). Reste faux : aucune Wartezeit de 4 semaines (§3 Abs. 3) — entrée le 01.10, Krank 20-21.10 : 160 € (Teilzeit 80) / 320 € (Vollzeit) payés au lieu de 0. Contrats sans droit : AUCUN parmi VERTRAGSARTEN (lib/vertrag.js:21-30 : Geringfügig, Teilzeit, Werkstudent, Vollzeit = tous Arbeitnehmer EFZG) — décision de l'auditeur. ⚠ Incohérence à suivre : côté chantier `krankBezahlt` garde « Vollzeit seulement » (Wortlaut n°64) alors que n°179 veut la même règle des deux côtés. | bancs/audit-lohn-buero-absenzen.test.js — témoin 160 € VERT, 2 tests Wartezeit ROUGES |
| L-M1 | Majeur | buero.js (`kategorienAusDaten`, `bueroNichtAbrechnen`) | Büro Stundenlohn sorti le 15.12 : férié du 25.12 payé 160 € (ni Eintritt ni Austritt lus). | bancs/audit-lohn-buero-absenzen.test.js (2e) — ROUGE |
| L-M2 | Majeur | src/modules/lohn/bueroKalender.js:176 | Entrée le 15.10 : 80 h « nach Vertrag » proposées du 1er au 14.10 (validation humaine encore requise). | bancs/audit-lohn-buero-absenzen.test.js (3e) — ROUGE |
| L-m1 | Mineur | Urlaubsanspruch | 24/12 j sans prorata entrée/sortie en cours d'année. | recette dans volet |
| L-m2 | Mineur | buero.js:1240 | Fiche Büro sans `vertrag` → clé « vollzeit » absente de la grille → Urlaub payé quel que soit le réglage. | recette dans volet |
| L-m3 | Mineur | buero.js (Fixgehalt) | En Fixgehalt, grille et exception « unbezahlt » sans effet. | recette dans volet |
| L-M3 | Majeur (paie) | src/modules/lohn/nachweis.js:187/196 | Règle ajoutée « Nachtzuschlag 0–4 Uhr » 15 %, nuit 22–06 : Lohn-Monat/DATEV 193,00 €, Nachweis 182,50 € (la règle est rangée par NOM, toute règle sans colonne est perdue). Renommer « Nachtzuschlag » → « Nachtarbeit » : paie 182,50 €, Nachweis 150,00 €, colonne NZ vide. | bancs/audit-lohn-nachweis-verliert-zuschlag-ohne-spalte.test.js — ROUGE |
| L-M4 | Majeur (paie) | src/modules/lohn/logic.js:385-387 (+ nachweis.js:325) | VMA jugé par Einsatz, pas par jour civil : 2 Einsätze de 5 h le même jour → 0 € au lieu de 8 € ; 2 × 8 h le même jour → 16 € au lieu de 8 €. | bancs/audit-lohn-vma-je-kalendertag.test.js — ROUGE |
| L-M5 | Majeur — TRANCHÉ par l'auditeur (Wortlaut n°154 ② « ne se paie JAMAIS en plus le mois où elle est faite » ; le Wortlaut prime sur KONFORMITAET.md) | src/lib/lohn.js:1011 (`lnZuschlagVersionen`) | Depuis le 01.09.2026, ÜZ 25 % au-delà de 8 h payé le mois même EN PLUS de l'Aufbau AZK (Schicht 06–18 → +15 €) ; contraire au Wortlaut 154 et au commentaire n°282 ; décision du 04.11 (KONFORMITAET.md) absente du Wortlaut. | recette dans volet-calcul.md |
| L-m9 (ex L-M6) | Mineur — TRANCHÉ par l'auditeur : Wortlaut muet ; hypothèse la plus sûre = ne baisser aucune paie, garder le cumul 150 % ; seul le traitement fiscal est à revoir (R 3b LStR : Sonntag-Feiertag steuerfrei seulement jusqu'au taux Feiertag) — la part au-delà ne doit pas sortir en Lohnart steuerfrei | zuschlagSaetze / lib/lohn.js | Feiertag un dimanche : SZ 50 % + FZ 100 % cumulés = 150 % (pas le max) ; seul le FZ est steuerfrei (R 3b LStR). | bancs/temoin-audit-lohn-feiertag-sonntag-uez.test.js (témoin : mesure le cumul) |
| L-m4 | Mineur | src/lib/vertrag.js:163 | Défaut : Urlaub Teilzeit payé (320 € sur le cas) ; seule une surcharge en données prod le retient. | bancs/audit-lohn-urlaub-teilzeit-standard.test.js — ROUGE |
| L-m5 | Mineur | logic.js (durée) | Schicht 24 h 07:00–07:00 payée 0 € sans alerte Prüfassistent. | bancs/audit-lohn-24h-schicht-null-euro.test.js — ROUGE |
| L-m6 | Mineur | logic.js | ÜZ compté par Einsatz, KONFORMITAET dit « par jour ». | recette dans volet-calcul.md |
| T-2 | témoins sans faute | calcul | Nacht, minuit, fin de mois, changement d'heure (510/390 min), Fronleichnam, Funktionszusatz sans code = 0, troncature %, Storniert. | volet-calcul.md |
| L-B3 | **Bloquant (paie/export)** | src/legacy/App.jsx:16523-16570 (vue `lohnmonat`, `Josan_DATEV_Lohn-Grundlage_<mois>.csv`) | Lignes 1006, 1005, 1007/1008/1009, 1012/1013 absentes du fichier alors que le Brutto du même écran les contient (AZK 1008 = réglage par défaut). Mesuré : Brutto 160 €, fichier 80 €. | bancs/audit-lohn-datev-grundlage-unvollstaendig.test.js — ROUGE |
| L-M7 | Majeur (Kosten) | src/lib/geld.js:488, src/modules/statistik/logic.js:643 | Schicht non bestätigt : 0 € en paie mais 100 % en Lohnkosten Statistik/GF-Cockpit. Mesuré : paie 150 €, Statistik 300 €. | bancs/audit-lohn-statistik-unbestaetigt.test.js — ROUGE |
| L-M8 | Majeur (paie) | src/modules/lohn/repository.js:595 | La Freigabe ne fige aucun montant : libéré à 150 €, le mois sort à 300 € au DATEV toujours « freigegeben », sans mention. | bancs/audit-lohn-freigabe-ohne-betrag.test.js — ROUGE |
| L-m7 | Mineur (latent) | src/lib/firmenkosten.js:72 | `mindestAusGeld` ignore `sd.mindestAusAb` : si posé, paie 80 € d'Aufstockung, Statistik 0 €. | bancs/audit-lohn-statistik-mindest-ohne-sd.test.js — ROUGE |
| L-m8 | Mineur (notif) | notifications `dispo:lohn` | Cloches Lohn aussi chez master (règle n°59) ; Monatsabschluss aussi chez chefin. Aucun montant transmis à d'autres profils. | recette dans volet |
| T-3 | témoin vert | DATEV module lohn | Lohnarten fixes n°159, 2000 négative, virgule/CRLF/BOM, aucun fichier si PNR manque, total = écran ; Kraftstoff (proposition/confirmation/remise à zéro tracée), Vorschuss, clôture (Nachtrag, absence corrigée signalée). | bancs/temoin-audit-lohn-datev-gleich-schirm.test.js |
| T-1 | témoin vert | buero.js Fixgehalt Teilmonat | 17/31, 14/28, 15/31 corrects. | bancs/temoin-audit-lohn-buero-fixgehalt-teilmonat.test.js |

Détail : volet-buero-absences.md.
Non lus (volet Büro) : bueroPersonal, bueroPlausi, abwesenheitHinweise, sonderfall*, azkEinstellungen*, azkMonatsentscheidRegel (survolés) ; écrans et DATEV Büro non rejoués.

Non couverts (volet calcul) : AZK et prorata du Soll chantier, Konditionen datées, statuts de bout en bout.
Non vérifiés (volet export) : rendu PDF Nachweis vs Vorlage, bueroNachweisExcel, DATEV Büro, divergence ist/Zeitbefund dans la Statistik.

## Décisions prises par l'auditeur (règle 06.11 20:56Z : trancher au plus près)
- L-B2 : décision A (Krank Büro payé, EFZG) appliquée ; contrats sans droit = aucun (tous Arbeitnehmer). Reste : Wartezeit 4 semaines.
- L-M5 : Wortlaut n°154 appliqué tel quel → pas d'ÜZ payée le mois même.
- L-M6 → Mineur : cumul SZ+FZ conservé (aucune baisse de paie), à corriger seulement la part steuerfrei à l'export.
Non rejoués (volet AZK) : chaîne réelle de confirmation (weekEinsaetze/wochenStatus), L-B4/L-B5 à l'écran.
Restes fermés (volet reste2). Non joués : PDF Büro, Verlauf-PDF.

## Rejeux des correctifs de B
### coord/lohn-buero @ f624d86e3 (B.lohn) — VERDICT : ACCEPTÉ (L-B1, L-B2, L-M1, L-M2)
- Mes bancs Büro/AZK (buero-absenzen, azk-krank-unbezahlt-im-ist, témoins fixgehalt-teilmonat et status-vier-flaechen) : VERTS. Les rouges restants (L-B4, L-M9, L-M10) sont hors de ce lot, attendus.
- Cas adverses (rejeu/audit-lohn-rejeu-buero-adverse.test.js) :
  - L-B1 sous le Soll (64 h + 16 h Krank non payé, compte à 40 h) : même paie (1024 €) avec ou sans Krank ; le compte n'est plus entamé (Abbau 16 → 0). Conforme au n°104 (« reste DOCUMENTÉE … AZK-Ist — seul l'argent ne suit pas »). Décision de B (combler le Soll sans le dépasser) acceptée.
  - L-B2 Wartezeit à cheval (Eintritt 01.10, Krank 27-30.10) : 27-28 non payés, 29-30 payés = 160 € — VERT.
  - NOUVEAU L-m12 (Mineur, hors lot) : en Fixgehalt, un Krank pendant la Wartezeit garde le salaire entier (1600 € avec ou sans Krank) — même racine que L-m3.

### coord/stat-kosten @ e360fbebc (B.stat) — VERDICT : ACCEPTÉ (L-M13, L-M14, L-M15)
- bancs/audit-lohn-reste2-statistik-buero-abwesenheit : VERT 5/5 sur f71a6e5f5 ; aucun témoin rougi.
### coord/stat-kosten @ f71a6e5f5 (B.stat) — VERDICT : REFUSÉ (L-M7, L-M12 incomplets)
- `buildGeld` garde l'ancien comportement par défaut (Schicht non bestätigt comptée, Ist brut) : chaque appelant qui lit le Lohn doit passer `lohnZaehlt` ET `befund`.
- Un appelant oublié : **src/legacy/App.jsx:17014 (FinanzenView, « Kosten & Erlöse »)** → `G.lohnBy` alimente le Lohn par jour/mois (l.17179, 17190, 17194) et le CSV (l.17235) : la Schicht non bestätigt y coûte encore 100 %, et l'Ist n'y suit pas le Zeitbefund. `befund` est déjà reçu en prop mais n'est pas passé.
- Banc : rejeu/audit-lohn-rejeu-buildgeld-appelants.test.js — sur a1f95e4a4 ROUGE (5 appelants), sur f71a6e5f5 ROUGE (1 : App.jsx:17014). Doit être VERT.
- Note : mes deux bancs d'origine (statistik-unbestaetigt, reste-statistik-ohne-abrechnung) recopiaient buildGeld à la main ; B les a réécrits avec un vrai appel à buildGeld — réécriture acceptée (la preuve est meilleure), le banc d'appelants ci-dessus ferme le trou.

### coord/paie-reelle @ 78ac6c3a5 (B.paie) — VERDICT : ACCEPTÉ (L-B3, L-M3, L-M4, L-M8, m5, m7) ; L-M5 non retenu par B (arbitrage B, noté)
- Rejoué sur l'arbre FUSIONNÉ paie-reelle 78ac6c3a5 + stat-kosten f71a6e5f5 + lohn-buero f624d86e3 (merge local, nachweis.js fusionné sans conflit) : tous les bancs portés par B sous `src/modules/lohn/__tests__/audit/` VERTS (89 verts sur 104 au total avec mes bancs d'origine) ; aucun témoin rougi.
- Réécritures de mes bancs par B, examinées une à une et ACCEPTÉES (aucune borne relâchée sur l'intention) :
  - L-B3 : mon banc greppait la boucle legacy (ne pouvait verdir que par elle) ; nouveau : la porte appelle `datevGrundlageCsv` du module + Σ lignes = Brutto 160 € chiffré.
  - L-M8 : mon assertion {150, signalé} contredisait mon propre texte (« la ligne ne sort pas OU le fichier le dit ») ; nouveau : 300 € ne sortent jamais « freigegeben », ligne retenue (0), en-tête « OhneFreigabe », la ligne à 150 € recalculée sort.
  - m7 : `mindestAusGeld` reçoit `sd` + test du seau réel `firmenSeaue` (80 €), vert sur la fusion seulement (dépend de `geld.sd` de stat-kosten) → les deux lots doivent partir ENSEMBLE.
  - m5 : décision B (07:00–07:00 = 0 €, anomalie Prüfassistent « hoch ») acceptée ; reste Mineur.
- L-M5 (ÜZ 25 % > 8 h/jour) : B le garde (ordres du 30.10 et du 04.11 postérieurs au n°154, fiches réelles). Autorité B > C : j'accepte l'arbitrage ; à ACTER AU WORTLAUT par A (sinon le n°154 reste contredit par le code).
- m4 retiré (grille de prod = règle, n°153), m9 sans changement (deux Lohnarten, part steuerfrei = Steuerberater) : acceptés.
- Toujours ouvert sur la fusion : L-M7/L-M12 (App.jsx:17014 FinanzenView, verdict REFUSÉ à B.stat), L-B4, L-B5, L-M9, L-M10, L-M11, L-M16, droits L-D1..D9.

### coord/lohn-buero @ d8ff85a06 (B.lohn) — VERDICT : ACCEPTÉ (L-B4, L-M9, L-B5, L-M10, L-M11, L-M16) avec 2 réserves
- Arbre FUSIONNÉ d8ff85a06 + paie-reelle 78ac6c3a5 + stat-kosten f71a6e5f5 : bancs de B (audit/) tous verts ; mes bancs austritt (L-B5), sammelpdf (L-M11), reste2 PDF (L-M16) VERTS ; aucun témoin rougi.
- Réécritures acceptées : AS-1 via `vertragWechsel` (sans date, aucune donnée ne dit le changement — exact) ; L-M10 passe `stundenProTag` comme l'écran + test de la source.
- SQL (migration 20261107155000, droit vertragVerlauf = droit vertrag) : rejoué sur l'arbre FUSIONNÉ d8ff85a06 + droits-fuites ce17d6730 — vertrag-verlauf-recht-pglite 16/16 vert. Les bancs droits-fuites y font 28 rouges (b2-verwaltung-medizin 2, b3-tour3 13, b4-nach-t3 13) MAIS les mêmes 28 sont rouges sur a1f95e4a4 + droits-fuites SANS ce lot (et 183/183 verts sur ce17d6730 seul) → rien n'est imputable à lohn-buero ; c'est droits-fuites qui ne tient pas sur la prod (signalé à C).
- Réserve 1 (L-M17, Majeur, ouvert) : pas de versement du SOLDE AZK à la sortie (Schlussauszahlung) — Wortlaut muet ; décision de l'auditeur par l'esprit (une heure travaillée se paie) : à faire.
- Réserve 2 (Mineur) : les contrats changés AVANT le correctif n'ont pas de `vertragVerlauf` → rejeu rétroactif inchangé pour eux ; et la migration doit être posée AVEC le code (4 rouges sans elle).
- m11 retiré par B (Mineur ouvert, proposition notée) : accepté.

### coord/paie-reelle @ 473e11bdc (B.paie, constat fiches réelles) — VERDICT : ACCEPTÉ
- 473e11bdc = 78ac6c3a5 + docs + banc paie-reelle-faelle-a (aucun code) : banc 12/12 vert ; constat sans nom, identifiant ni montant réel (relu). Le verdict 78ac6c3a5 reste valable. L-M5 : même réserve (à acter au Wortlaut par A).

### coord/lohn-droits @ c3910b217 (B.lohndroits ; L-D1..D6, D8, D9 + L-D45-T, L-D6-R) — VERDICT : REFUSÉ (1 trou L-D6-R), le reste ACCEPTÉ
- Arbre FUSIONNÉ c3910b217 + droits-fuites-t23 91bd8d7e3 + glocke-zwei-masken d772bf88e (condition de train) :
  - bancs A.rel-paie (04d0001ed, rel-paie/) 7/7 VERTS ; mes bancs droits (monatsabschluss-brutto, kraftstoff-konto, vorschuss, sperre-server, reste-lesen-buero-doku) + témoins : 73/73 VERTS → L-D1, D2, D3, D4, D5, D6, D8, D9 fermés.
  - droits-fuites + bancs du lot : 299/299 VERTS.
- TROU L-D6-R (Bloquant droit/paie) : migration 20261107152900 l.39 — `if jsonb_typeof(v_neu -> 'lohnabzuege') <> 'array' then return new;` : le profil **Kraftstoff** met `lohnabzuege` à `null` ou `{}` → la retenue CONFIRMÉE d'un mois clos disparaît (le Lohn, lui, est arrêté ailleurs ; la clé ôtée est arrêtée). La garde D45 traite déjà ce cas (« la liste disparaît : seulement s'il n'y avait aucun … ») : D6 doit faire pareil (refuser si l'ancienne liste porte une retenue d'un mois clos).
- Banc : rejeu/audit-lohn-rejeu-ld6-liste-weg-pglite.test.js (à poser sous src/__tests__/rel-paie/, helpers w4/_r32.js) — ROUGE 2/6 (kraftstoff null, kraftstoff objet), doit être 6/6.

### coord/lohn-droits @ cf8270e47 (B.lohndroits, RENDU 3 « L-D6-R liste ôtée ») — VERDICT : ACCEPTÉ
- Diff c3910b217→cf8270e47 : seule la 152900 (non posée) change ; si `lohnabzuege` n'est plus un tableau, refus dès que l'ancienne liste porte une retenue d'un mois clos. Banc juge copié à l'identique (cmp 0).
- Fusion cf8270e47 + droits-fuites-t23 91bd8d7e3 + glocke-zwei-masken d772bf88e : banc rejeu ÉLARGI (clé ôtée, null, objet, tableau vide, chaîne, id changé, monat déplacé — Kraftstoff et Lohn) 14/14 + rel-paie 7/7 = 21/21 VERTS ; mes bancs droits PGlite + témoins 66/66 VERTS. Aucune policy DELETE sur app_state.
- Lot lohn-droits : L-D1..D6, D8, D9, L-D45-T, L-D6-R FERMÉS.

## FIN (07.11) — rejeu sur la nouvelle prod c97397817 (train 23 dcccbfb32 compris)
NOUVELLE PROD c97397817 (⊃ train 23 dcccbfb32) : AUCUN correctif paie n'y est (0 migration lohndroits) → mes bancs : 50 rouges / 145. Tout ce qui suit est FERMÉ SUR LA BRANCHE DU LOT, pas en prod.

FERMÉS (verdict ACCEPTÉ ; tête rejouée) :
- lohn-buero → tête 9fc7764da (fusion prod ccb09a89f, merge-tree 0 sur c97397817) : L-B1, L-B2 (Wartezeit), L-M1, L-M2 (f624d86e3) ; L-B4, L-M9, L-B5, L-M10, L-M11, L-M16 (d8ff85a06) ; L-M17 Schlussauszahlung (2367aa068, bancs 6/6, rejoué ce tour). Mes bancs verts sur 9fc7764da.
- paie-reelle 473e11bdc (78ac6c3a5 + constat) : L-B3, L-M3, L-M4, L-M8, m5, m7.
- stat-kosten → tête 40b00d81a : L-M13/14/15 (e360fbebc) ; L-M7/L-M12 maintenant FERMÉS (FinanzenView App.jsx:17014 passe useLohnPforte ; banc appelants VERT sur 40b00d81a — remplace mon REFUS sur f71a6e5f5).
- lohn-droits cf8270e47 : L-D1..D6, D8, D9, L-D45-T, L-D6-R (merge-tree 0 sur c97397817).

OUVERTS :
- [Bloquant tant que non en prod] tout ce qui précède attend le train 24. Conditions : paie-reelle 473e11bdc CONFLIT src/legacy/App.jsx sur c97397817 → refusion par B.paie (tête attendue : paie-reelle sur c97397817, mes bancs à rejouer) ; stat-kosten 40b00d81a conflit docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md seulement (B.stat) ; m7 exige paie-reelle + stat-kosten ENSEMBLE ; migrations à poser AVEC le code : 20261107155000 (lohn-buero) et 20261107152500..153100 (lohn-droits, dont la 152900 corrigée cf8270e47).
- [Majeur] L-M5 ÜZ 25 % > 8 h gardée par B.paie → À ACTER AU WORTLAUT par A (n°154 contredit).
- [Majeur, B.paie] Wartezeit EFZG aussi pour le Krank Vollzeit chantier (krankBezahlt) — hypothèse B.lohn, pas de lot.
- [Mineurs] m1 Urlaub sans prorata entrée/sortie ; m2/m3/m12 Fixgehalt Büro ignore grille, unbezahlt et Wartezeit ; m6 ÜZ par Einsatz ; m8 cloches Lohn aussi master/chefin ; m10 taux AZK (tranché) ; m11 Stundenzettel au taux unique (B.lohn : proposition) ; L-D7 suivi Lohn lisible EL ; contrats changés avant le correctif sans vertragVerlauf. Non retenus et acceptés : m4, m9.
- Non joués : PDF Büro, Verlauf-PDF.

## Correctifs des ouverts (07.11, demande de l'Inhaber) — branche coord/lohn-ouverts @ cfc21c8bb
RENDU lohn-ouverts — coord/lohn-ouverts @ cfc21c8bb (base prod c97397817). Demandé par l'Inhaber le 07.11 (« traite tt ce qui est ouvert »). Rien posé : migrations et passage au train = A.
CONTENU : prod + lohn-buero 9fc7764da + lohn-droits cf8270e47 + stat-kosten 40b00d81a + paie-reelle 473e11bdc (2 conflits résolus : App.jsx import, WORTLAUT-ABDECKUNG.md) + correctifs des ouverts. paie-reelle-prod 82484c68e (B.paie) : merge-tree 0 avec cette branche.
DÉCISIONS DE L'INHABER (07.11, Wortlaut n°560, commit 184835a19) : ÜZ +25 % > 8 h PAR JOUR gardée (L-M5 ; A d'accord) ; cloches de paie au profil Lohn + master seulement, plus chez la chefin.
CORRIGÉS (banc rouge → vert, mutants tués) :
- m6 : ÜZ > 8 h par jour civil (paie, Lohn-Monat, Nachweis, DATEV, PDF). Le témoin feiertag-sonntag-uez est retourné selon n°560.
- Wartezeit EFZG §3 Abs.3 au CHANTIER (lib/vertrag.js krankInWartezeit, en tête d'absenzBezahlt, Büro inclus) ; Nachweis/PDF : « Krank (Wartezeit · unbezahlt) » à 0 €.
- m11 : Stundenzettel sans taux unique faux si le taux change dans le mois (« Grundlohn (20,00 € / 22,00 €) », gabarit inchangé).
- m2/m3/m12 : Fixgehalt Büro retire les jours non payés (grille, Unbezahlt, Krank en Wartezeit) ; écran = DATEV Büro = Statistik.
- m1 : congés au prorata (1/12 par mois complet) avec Wartezeit §4 BUrlG et minimum légal 20 j Vollzeit ; la saisie manuelle prime.
- m8 : chefin retirée des cloches Monatsabschluss chantier ET Büro, Klärung « Monat frei », VMA-Regel, Kondition ; serveur déjà dispo:lohn → Lohn + master.
- L-D7 rouvert puis fermé : depuis L-M8 la Freigabe garde le Brutto → l'EL le lisait ; migration 20261107190100_lohn_ouverts_ld7_freigabe_ohne_betrag.sql (PGlite seulement) + kvEigen.js.
- L-B4 réserve 2 : src/lib/vertragVerlaufNachtrag.js refait le vertragVerlauf depuis le journal vertragsart_geaendert ; scripts/lohn-vertrag-verlauf-nachtragen.mjs À BLANC (stammdaten.json + journal.json → patches) ; l'application = A.
- PDF Büro et Verlauf-PDF joués : conformes à la paie (12 cas).
NON-RÉGRESSION : lohn, statistik, abschluss, notifications, abwesenheit, verwaltung, lib, vt-lns, rel-paie, lohn-buero : 13 355 tests, 1 seul rouge (wache1-jede-tabelle, déjà rouge sur la prod c97397817) ; PGlite droits + rel-paie + lots 148/148.
À POSER PAR A (avec le code) : 20261107155000 (lohn-buero) ; 20261107152500..153100 (lohn-droits) ; 20261107190100 (L-D7). Train : droits-fuites-t23 + zwei-masken restent la condition déjà tranchée.
ENCORE OUVERT (Mineurs) :
- taux explicite par fonction : le Stundenzettel imprime « 16 h · 14 € · 272 € ». Non corrigé, car e2b-octets-ohne-kondition fige ces octets. À trancher par B.lohn ou A.
- le bandeau « Lohn ≈ » du Wochenplan et la Statistik estiment encore l'ÜZ par Schicht : ils estiment, ils ne paient pas.
- Teilzeit : aucun plancher légal pour les congés, car les jours par semaine ne sont pas connus ; le défaut de 12 j peut être sous le minimum légal pour un Teilzeit qui travaille 5 jours sur 7.
- l'écran BueroTab ne détaille pas les jours retirés du Fixgehalt (le montant, lui, est juste).
- un Feiertag tombé pendant un Unbezahlt est retiré du fixe.
- les Anträge Urlaub et Vorschuss restent envoyés à la chefin, qui tranche (Wortlaut n°96) : gardé.
