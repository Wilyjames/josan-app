# AUTO-VERW · Inventaire « Verwaltung & Konformität » (Z1, 14.12.2026)

Ordre de la propriétaire : tout le système tourne seul, von allein, sauf la paie.
Clé du domaine : `autopilot:verwaltung_1214` (et la clé maîtresse `zwilling:autopilot_1214`). Fiche : `docs/schalter/autopilot-verwaltung-1214.md`.

Remarque de lecture : dans ce domaine, tout ce qui tourne côté serveur aujourd'hui se limite à **sonner une cloche**, sous une clé `read_from` et l'horloge `waechter_uhr.aktiv`. Plusieurs modules écrivent qu'ils le font exprès (« il propose, il n'ordonne pas », QM, Wortlaut 287 ; « Rien ne démarre sans oui », chaîne Erneuerung). Les automatiser revient donc à revenir sur un choix assumé de la propriétaire : c'est son ordre du 14.12 qui le décide. Aucune ligne `eig=true` du catalogue n'appartient à ce domaine.

| # | Endroit | Ce qui attend un humain | Décision | Statut |
|---|---|---|---|---|
| 1 | Concept §12 · `zwillingRegler/conceptReste` (STOERUNGEN), GF-Cockpit | Aucun canal d'alarme direct « Sicherheitsrisiko » vers la GF (seul l'Arbeitsunfall en a un) | **Automatique** : fait rouge, cloche « kritisch » à `dispo:chefin`, trace automatisch | **Lot 1 · 20261214180000** |
| 2 | `lib/audit/nichtkonformitaeten.js:311` (`nkOffeneSchritte`), `audit/components/NkRegister.jsx` | Mesures NK en retard et Wirksamkeitsprüfungen en attente : rien ne relance si personne n'ouvre l'écran QM | **Automatique** : tick quotidien, cloche au QM, retrait quand c'est fait | **Lot 1 · 20261214180100** → calcul seul (DOK 14.12 : passer par le Netz, interface d'AUTO) |
| 3 | `verwaltung/components/VerwaltungBereich.jsx:207`, `datencenter/DokumentPruefDialog.jsx:172` | « Dokument anfordern » pour un document qui expire : geste manuel | **Automatique** (réversible : la demande se retire) : tick `verw_dokument_anfordern_ticken` (règle `dok_ablauf_ma_soll`) ouvre la demande `dokument_anfordern`, la relance existante (`team-anforderung-auto-erinnern`) suit, retrait au renouvellement | **Calcul seul (20261214180200)** ; l'acte = étape `nachweis_ablauf#1` par la main du Netz (DOK 14.12), après l'interface d'AUTO |
| 4 | `verwaltung/BefaehigungFelder.jsx:40` (`nachweisUebernahme.js`) | Un Nachweis téléversé par le MA attend « Übernehmen » | **Automatique** (réversible, idempotent `dok-q-<id>`), sauf document médical (droit santé) | Lot 2 |
| 5 | `audit/components/QmUebersicht.jsx:201` (`audit/nachfassen.js`) | QM « Nachfassen » sur Tankanfragen et Anträge restés sans réponse | **Automatique** (cloche interne, ne touche jamais l'état de la demande) : bloc serveur sur les paliers `antwortStufe` | Lot 2 (à coordonner : données Kraftstoff = AUTO-GELD, Anträge = AUTO-TERRAIN, lecture seule) |
| 6 | `audit/components/AuditParcours.jsx:603` | Écarts d'audit « Als erledigt melden » : aucun rappel | **Automatique** : rappel à échéance au profil verwaltung/qm | Lot 2 |
| 7 | `audit/components/NkRegister.jsx:475/706` | « Erklärung anfordern » au MA : manuel | **Reste humain** (la question vient d'une analyse ; le texte est celui du QM) — la relance d'une demande déjà posée, elle, est automatique (existant) | — |
| 8 | `arbeitsunfall/nkAuto.js:41` | La NK « Ursache klären » ne s'ouvre qu'au traitement manuel de l'accident, côté navigateur | **Automatique** côté serveur (même source que `n3_bg_frist_ticken`) | Lot 2 (écriture KV du registre : à valider avec Z1) |
| 9 | `arbeitsunfall/bgFrist1213.js`, `n3_bg_frist_ticken` | BG-Unfallanzeige sous 3 jours (§ 193 SGB VII) | **Reste humain** : irréversible, part chez la BG. Escalade déjà automatique (verwaltung, puis chefin à J+3) | — |
| 10 | `lib/ketten/erneuerung.js:20`, `ketten/ErneuerungVorschlaege.jsx` | Chaîne « Erneuerung Nachweis » : proposition, un oui par étape | **Automatique** via `netz_motor` (palier 3) — moteur et réglage = fenêtre AUTO (clé maîtresse) | Signalé à AUTO |
| 11 | Chaîne « Audit-Probe » étapes 1–3 (catalogue `a3e4ab3a9d`, `d985633fab`, `19918583d8`) | Un oui par étape | **Automatique** via `netz_motor` ; étape 4 (hors app) **reste humaine** | Signalé à AUTO |
| 12 | Chaîne « Aufnahme » étapes 2–3 (`f5a581edbb`, `ee1cfe3c7d`) | Collecte des documents requis, Unterweisungen | **Automatique** via `netz_motor` (demandes au MA réversibles) | Signalé à AUTO |
| 13 | `pflichten/components/PflichtenDeckung.jsx:282` | Obligation non couverte : « + Nachweis hinzufügen » | **Automatique** : ouvre la demande de document (comme #3) | Ne pas coder (DOK 14.12) : départ de `nachweis_ablauf` par l'existant, après l'interface d'AUTO ; `ma_nicht_planbar` (eig=true) jamais changé |
| 14 | `dokumentation/archiv.js:91`, « Monat archivieren » (`872eb3a926`) | Archivage de fin de mois manuel | **Automatique** (versionné, réversible) au 1er du mois | Lot 3 |
| 15 | `verwaltung/pruefungGlocke.js:31` | La cloche « Dokument ungültig » reste après un verdict inversé | **Automatique** : la clé existante `verwaltung:pruefung_glocke_erledigt_1121` | Proposé à Z1 (clé existante, je n'allume rien) |
| 16 | `verwaltung/ablaufBestand.js:137` | Cloches d'échéance envoyées depuis le navigateur | Déjà doublées par les crons `dokumente-ablauf` et `ma-fristen-glocken` | Rien à faire |
| 17 | `todo/ErinnerungenSenden.jsx:59`, `anforderungen/DispoAnforderungen.jsx:132` | « Erinnerungen senden », « Alle Überfälligen erinnern » | Déjà automatiques (`notify-auto-taeglich`, `team-anforderung-auto-erinnern`) : le bouton est redondant | Rien à faire (domaine KOMM) |
| 18 | `tagesbericht/MeinTagesbericht.jsx:62` (`DatenschutzTor`) | Les six mentions Art. 13 manquantes bloquent ; personne n'est prévenu | **Automatique** : rappel à la GF tant que la porte est fermée | Lot 3 — **attention** : `tagesbericht:datenschutz` est une clé interdite ; le rappel ne la lit ni ne l'allume |

## Reste humain, pour tout le domaine
- **Paie** (jamais touchée) : Lohn-Prüfassistent, Zeitbefund « An den Nachweis » et « Abweichende Abrechnung gesehen », « Vorschuss vom Lohn abziehen », Urlaub « Jahreswechsel » / « Übertrag-Verfall buchen », Monatsabschluss Stunden/Lohn, « Schulung als bezahlt markieren ».
- **Ce que la loi réserve à une personne** : BG-Unfallanzeige ; signatures ; verdict sur un document médical.
- **R13 (NK)** : décider la mesure, la déclarer faite, vérifier l'efficacité, clore.
