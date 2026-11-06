# AUDIT-lohn — LAUF 4, cible prod a1f95e4a4 (train 22)

État : EN COURS (5 volets : Büro/absences, calcul, exports/clôture/retenues, droits rendus ; AZK-Soll/Konditionen datées/statuts en cours). Bancs PGlite : jouent toutes les migrations (≈ 1-2 min).. Bancs calcul : lancer avec `TZ=Europe/Berlin`.
Bancs : `bancs/` → à copier sous `src/modules/lohn/__tests__/audit/` puis `npx vitest run <fichier>`.

| id | gravité | fichier:ligne | scénario | banc |
|----|---------|---------------|----------|------|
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
