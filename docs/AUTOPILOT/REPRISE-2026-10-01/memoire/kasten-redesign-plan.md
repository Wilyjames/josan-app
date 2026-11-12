---
name: kasten-redesign-plan
description: "Refonte architecture Josan — app = source unique (plus Excel), Wochenboard Kalender + modules Lohn/Urlaub/Rechnungsausgang/PDF"
metadata: 
  node_type: memory
  type: project
  originSessionId: 99d68c86-e3d9-4bb1-aaed-73c15a638f63
  modified: 2026-08-17T03:53:51.383Z
---

Grand virage décidé 2026-07-14 : **l'app devient la SOURCE UNIQUE du planning**, Excel n'est plus la source (→ export/impression seulement). Voir [[project-state]]. Branche git `kasten-redesign` (PAS mergée).

**Concept validé — Wochenboard « Kalender » (direction D)** : la vue plan = quadrillage calendrier léger, 7 jours Mo–So d'un coup ; par jour un stack de Baustelle-Kästen (un par Schicht) ; multi-jours = UN Kasten barré sur plusieurs colonnes ; clic sur un Kasten → éditeur détaillé « dessiné » (en-tête navy+or, équipe, material, gemeldet/abgerechnet, statut). Le user a rejeté les versions « lourdes » (KPIs+avatars+cadres) → **radicalement léger** (blanc, filets fins, couleur seulement en point de statut). Existant à transformer : `PlanEdit` (App.jsx ~1522, cartes empilées `bcard`) ; modèle `blocks[]{addr,rechnr,titles[7],days[7]{uhrzeit,kunde,anr,ln,lo,re,status,kritisch,tp,ap},pers[]{perDay[7]{funktion,gemeldet,abgerechnet,auto}},mat[]}` ; `packWeek/unpackWeek` → Supabase `app_state`. Import/export Excel = `parseWorkbook`/`exportWorkbook` (marqueurs T/D/F/P/A/R/MK/M/G/S).

**Modules demandés (batch 2026-07-14) :**
1. **Urlaub** : droit **par Mitarbeiter**, **éditable par la Dispo**, le MA voit son vrai nombre. **Resturlaub verfällt le 30.03. de l'année suivante** (report/Übertrag ; tranché par le propriétaire 17.08.2026, Wortlaut n°144 — anciennement noté 31.03). Existant : `sd.urlaubTage` global=25 ; Resturlaub par année civile dans le Konto MA (App.jsx ~4042 : total−genommen=rest).
2. **Lohnabrechnung auto** : l'app calcule seule le Lohn d'un MA ; choisir un MA → historique de ses Schichten (avec Uhrzeit) + détail du calcul ; **schrittweise/laufend** (au fil du travail). Moteur DÉJÀ là : `rateFor(sd,maId,fn)` (taux/MA/Funktion via `sd.loehne`), `lohnVoll(sd,e,date,istRec)` (base+Zuschläge), `ZUSCHLAG_DEF` (Nacht 25% 22–06, So 50%, Feiertag 125%, Sa 20% off), `computeWeek`, `ist` (Ist vs Plan). Manque : générer la fiche de paie par MA. `LohnView` (~2158) ne fait qu'uploader des PDF.
3. **PDF prestige** : la fiche de paie ET **tous les exports/Berichte** doivent être très beaux et bien formatés (template Josan unifié navy+or, logo). Export Excel Baukasten via **ExcelJS** (remplace SheetJS qui n'a aucune mise en forme).
4. **Import Rechnungsausgang** : lire `Rechnungsausgangsübersicht_storno_Tracker.xlsx` → **Vorschlag d'attribution Rechnung→Baustelle**. Format fichier : feuilles mensuelles (en-tête ligne 7 : Nummer, Datum, **Objekt=A-Nr**, Leistungszeitraum, Netto, Kürzung, Skonto, Brutto, Eingegangenes Brutto, Offen, **Kunde**, **Baustelle**, Bestellnummer, Fälligkeit, Status, Alarm) + Übersicht (KPIs année) + Stornobearbeitung (annulées+Ersatzrechnung) + Fälligkeit (échéances). Moteur d'appariement par **A-Nummer** existe déjà (Register/Geld-Motor, App.jsx ~497-598 : `rnProp[baustelle+"|"+anr]`).

**Insight clé** : la **A-Nummer** est la clé de jointure universelle Plan (`anr`) ↔ Rechnung (`Objekt`) ↔ Lohn → permet marge auto par Baustelle/Kunde, et détecter « travaillé mais pas encore facturé ».

**Élévations proposées (à trancher)** : boucler la boucle Plan→Lohn(coût)+Rechnung(revenu)→**Marge par Baustelle/Kunde** ; détecteur « gearbeitet, aber nicht berechnet » ; cockpit Fälligkeit/Mahnung ; système documentaire unifié ; A-Nummer clé partout ; fiche de paie « laufend » + Monatsabschluss.

**Batch 2 (2026-07-14) — l'existant est plus riche que prévu :**
- **Ausgaben DÉJÀ là** : `AUSGABE_TYPEN`=[Schulung/Fortbildung, Kraftstoff, Verpflegung, Ausrüstung/PSA, Unterkunft, Lohn/Gehalt, Versicherung, Sonstiges] ; `FIN_DEF={rechnungen,ausgaben,margeZiel:20,matpreise,kostenmodell}` ; Rentabilität/Baustelle déjà conçue. Manque : Ausgaben **par Baustelle/A-Nummer** pour la marge réelle + Belege.
- **Wochenbilanz** : composant `Bilanz` (App.jsx ~1656) = 9 sections (Wochenübersicht, Stunden/Funktion, MA der Woche, Kraftstoff, Einsätze/Tag, Material, ohne LN, ohne RE, Doppelschichten), visibilité par rôle `BILANZ_SECS`. Ask : parité totale avec les feuilles Wochenbilanz de l'Excel (49 col × 1529 lignes, PAS encore dumpées → à faire).
- **Kraftstoff** : `verbrauch` 8 l/100, `preis` 2 €/l, distance Startpunkt→Baustelle via OpenStreetMap (~App.jsx 287), FuelSec, `fuelwk`. Idée forte : **Fahrgemeinschaft** — l'app connaît le 🚗 Auto → 1 trajet/voiture pour N passagers, pas N trajets.
- **WhatsApp** : `WhatsAppExport` (~1916) + `waLink(tel,msg)`→wa.me, message plan par MA. Ask : plus beau + automatisé + envoi groupé + suivi statut.
- **Bestätigung two-way DÉJÀ** : `conf[week.tag+"_"+name]`, Ring X/Y bestätigt, MA confirme dans Konto (MaPlan) OU Dispo marque manuellement (WhatsApp). À fluidifier + montrer par Kasten sur le Wochenboard.
- **Rôles/Abteilungen** : master=Administrator, chefin=Geschäftsführung, einsatzleiter=Einsatzleitung, statistiker=Controlling, lohn=Lohnbuchhaltung, kraftstoff=Fuhrpark, material=Materialwirtschaft, lnb=LN-Mgmt (menus `DISPO_ALLOW`). Ask : chaque Abteilung + le Bericht du MA repensés autour du Wochenboard, poussés à fond.
- **Leistungszeitraum** : une Rechnung couvre une période qui ne colle pas toujours au plan → le Vorschlag doit être **éditable manuellement** + pouvoir **splitter** une facture sur plusieurs Kästen/périodes.
- ~~Verpflegungspauschale/Spesen auto~~ = **RETIRÉE du scope par le propriétaire (2026-07-15)** — ne pas re-proposer.

**Décisions MA (2026-07-14, batch 3) :**
- **Qualifikationen** : upload par le MA **OU** dates saisies par la Dispo. **Prüfung/cert expiré → le MA n'est PLUS programmable** sur une Funktion qui l'exige (blocage DUR à la planification, pas juste un warning). Existant : `qualis`=[{maId,name,ablauf,fileId}], `ZertPflege` (~3362), warn Cockpit (~1438) — à durcir en blocage.
- **Ist-Zeiten : NE PAS implémenter** (décision explicite). Le MA confirme + upload LN/Belege, mais ne saisit pas ses heures réelles.
- **MA scope figé — piliers 1-5** : 1) Mein Einsatz (prochain chantier, Navigation, Fahrgemeinschaft, PSA, bestätigen, „ich kann nicht") · 2) Mein Lohn en direct (schrittweise, détail Zuschläge) · 3) Nachweise: upload LN/Tankbeleg/AU (SANS Ist-Zeiten) → coche LN côté Dispo · 4) Konto/Urlaub · 5) Qualifikationen. Le Bericht MA PDF = via le module « documents prestige » global.

**Benchmark internet (2026-07-14) — concurrents & idées :**
- **Marché niche identifié** : **eassy** (eassy.de, ERP Bahnsicherung : Dispo, QR-Material, Fuhrpark, X-Rechnung, prüffähige Stundenzettel = concurrent quasi direct) · **ElBa** (Elektronischer Befähigungsausweis, DB InfraGO — **obligatoire depuis 07/2025**, check-in/out + contrôle Ruhezeit 11h systématique) · **disponic** (Gleisbausicherung Dienstplanung/Zeiterfassung) · **SiPla Workflow** (dépôt officiel Sicherungspläne DB) · apps Alleinarbeiterschutz (AidComm, Senionex, MultiBel — DGUV 112-139 / DIN VDE V 0825-1).
- **Signal #1 (toutes catégories)** = **Ist-Zeiterfassung check-in/out GPS/Geofence** — le plus gros manque, + **obligation légale** (Arbeitszeiterfassung BAG 2022 ; ElBa l'impose déjà). User a dit « pas maintenant » → à reconsidérer (flag posé).
- **Idées retenues à proposer/planifier** : Sicherheits-Checklisten + Vorfall/Beinaheunfall-Meldung ; Sicherungsanweisung/Einweisung par Kasten + acquittement horodaté SiPo (preuve EBA) ; **ArbZG-Check** (Ruhezeit 11h, max 10h, Pausen) = même moteur que le blocage Qualifikation ; **Alleinarbeiterschutz** (Notruf+Totmann+GPS) ; Leistungsnachweis **signé sur place** par DB-Bauleiter (prüffähiger Regieschein) ; **Cashflow-Prognose** (avantage unique Josan) ; **DATEV-Export** Lohn (LODAS) + Buchungsstapel SKR03/04 ; **Verpflegungspauschale/Reisekosten** auto (réutilise OSM) ; Zahlungsabgleich bancaire CAMT.053 (auto-match A-Nummer) ; SEPA pain.001 ; QR-Material ATWS/SAS + Prüffristen (device expiré→non déployable) ; Schichttausch + offene Schichten ; Sicherungstagebuch ; GoBD/Audit-Trail.

**AVANCEMENT CONSTRUCTION (2026-07-15) — branche `kasten-redesign` :**
- **Phase 1 FAITE & committée** (`3f27f71`) : `WochenboardGrid` (mosaïque nav 7j×3 mini-Baukästen navy+or, pleines ET vides premium ; plein écran par défaut ↔ split redimensionnable `wm-resize`/`mosaicH` quand un chantier ouvert) + `renderKasten` (Baukasten « atelier » grandeur nature, un seul via `openBi`) + **recherche avancée** `fsearch` (plein-texte + facettes Status/Kunde/Mitarbeiter/Funktion/Auto, `matchCard`) + date KW + `delSchicht` + noms éditables (datalist) + colonne LO. **Notifications non bloquantes** cert expiré (`expiredCerts`) + ArbZG (`arbzgMap` >10h / <11h Ruhe) — chips + ⚠ `wm-warn`.
- **Urlaub FAIT & committé** (`09030b6`) : per-MA `m.urlaubTage` (colonne éditable Stammdaten ~3858) + Verfall 31.03 (Übertrag N-1) dans le Konto (~4166).
- **⚠️ La boucle argent (Phase 2) EXISTE DÉJÀ — NE PAS reconstruire** : `buildGeld` (~539) → `erloes` (revenu par A-Nummer + Leistungszeitraum `inZ`), **`anrOffen` = « gearbeitet aber nicht berechnet »**, `forderungen`, `unmatched`, coûts `lohnBy/fuelBy`. Override manuel `F.reglinks[nr]`. `FinanzenView` (~3095) = upload Rechnungsausgang (`rechnreg` ~3427) + onglets Baustellen/Rentabilität/Daten. `lohnVoll` (~130) = moteur Lohn complet avec Zuschläge.
- **RESTE réel** : fiche de paie AUTO par MA (assembler `lohnVoll` en doc ; `LohnView` ~2158 n'upload que des PDF) · Export DATEV · exports/PDF prestige (ExcelJS) · WhatsApp embelli · rôles poussés · app MA piliers.
