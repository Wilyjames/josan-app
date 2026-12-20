-- ============================================================
--  VERNETZUNG V3 (17.12.2026, B5) — CHAQUE SCHUTZ DEVIENT UN REGLER. FICHIER GÉNÉRÉ par scripts/vernetzung/schutz-regler-bauen.mjs
--  (ne pas éditer à la main : --check le compare).
--  Clé : read_from['vernetzung:schutz_regler_1217'] = 'an' ET la maîtresse read_from['concept:vernetzung_1217'] = 'an'.
--  ① table public.zwilling_schutz_regler : 388 lignes de l'inventaire (VERNETZUNG-ZUORDNUNG.json « schutz » : 247 plafonds,
--     141 limites « grenze » seulement affichées) + 6 plafonds LUS par les lecteurs (quelle 'vernetzung', colonne leser).
--     standard = wert = la valeur d'aujourd'hui. Aucun DELETE ; RLS, fermée à anon et authenticated (lecture par la RPC).
--  ② public.vernetzung_schutz_an() ; public.vernetzung_schutz_wert(p_id, p_standard) : clé AN → wert de la ligne « stufe »,
--     sinon (clé AUS, ligne absente, valeur illisible) → p_standard. Clé AUS : chaque lecteur rend sa constante d'aujourd'hui.
--  ③ public.zwilling_schutz_regler_lesen() (Büro) et public.zwilling_schutz_regler_setzen(p_id, p_wert, p_grund)
--     (Geschäftsführung seule 42501 ; clé AUS 55000 ; Grund 3–300 caractères 22023 ; « grenze » : 0A000, seulement affichée ;
--     plafond 0–5, paie comprise) ; chaque réglage écrit zwilling_regler_verlauf (art 'autonomie', ziel 'schutz:<id>').
--  ④ zwilling_autonomie_grenze (corps de 20261214120200) et vernetzung_stufe (corps de 20261217120000) redéfinis : seules
--     leurs constantes de plafond passent par vernetzung_schutz_wert.
--  Inverse : supabase/rollback/20261217120200_vernetzung_schutz_regler_inverse.sql (les corps d'avant ; la table reste).
-- ============================================================

create table if not exists public.zwilling_schutz_regler (
  id          text primary key,
  art         text not null check (art in ('stufe', 'grenze')),
  standard    text not null,
  wert        text not null,
  quelle      text not null,
  beleg       text,
  paie        boolean not null default false,
  leser       text,
  was         text,
  gesetzt_von uuid,
  gesetzt_am  timestamptz,
  grund       text
);
comment on table public.zwilling_schutz_regler is 'VERNETZUNG V3 (17.12.2026) : chaque Schutz est un Regler (standard = aujourd''hui). Nie löschen.';
alter table public.zwilling_schutz_regler enable row level security;
revoke all on table public.zwilling_schutz_regler from public, anon, authenticated;

insert into public.zwilling_schutz_regler (id, art, standard, wert, quelle, beleg, paie, leser, was) values
  ('D2.anschlaege1.1', 'grenze', 'heute', 'heute', 'D2', 'src/modules/anschlaege/repository.js:27', false, null, 'rétention KV des Aushänge bornée à 200, éviction nommée dans la spure'),
  ('D2.anschlaege1.2', 'grenze', 'heute', 'heute', 'D2', 'src/modules/anschlaege/repository.js:362', false, null, 'rétention des rufe bornée à MAX'),
  ('D2.anschlaege1.3', 'grenze', 'heute', 'heute', 'D2', 'src/modules/anschlaege/repository.js:176', false, null, 'détail de l''éviction (grenze, verdraengt, quittungen) journalisé'),
  ('D2.anschlaege1.4', 'grenze', 'heute', 'heute', 'D2', 'src/modules/anschlaege/components/MsgsView.jsx:151', false, null, 'écriture du Brett réservée au droit anschlaege (darfVerwalten)'),
  ('D2.anschlaege1.5', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20260912230000_j1_journale_und_audits.sql:1185', false, null, 'anschlaege.write vérifié côté serveur'),
  ('D2.anschlaege1.6', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261113432760_t48_bautagebuch_eintrag.sql:142', false, null, 'bautagebuch_wer : seul le Sakra de la Schicht ou baustellen.write écrit'),
  ('D2.anschlaege1.7', 'grenze', 'heute', 'heute', 'D2', 'src/modules/bautagebuch/repository.js:120', false, null, 'rejeu hors ligne seulement à l''événement online'),
  ('D2.anschlaege1.8', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261029130000_r33_doku_schwellen_recht.sql:20', false, null, 'seuils réservés au droit sonder.doku_schwellen'),
  ('D2.anschlaege1.9', 'grenze', 'heute', 'heute', 'D2', 'src/modules/dokumentation/repository.js:972', false, null, 'seuils écrits en série (sSeriell) pour ne pas écraser une écriture concurrente'),
  ('D2.anschlaege1.10', 'grenze', 'heute', 'heute', 'D2', 'src/modules/dokumentation/logic.js:915', false, null, 'PDF et Senden fermés tant que la documentation n''a pas été vue (Wortlaut 191)'),
  ('D2.anschlaege1.11', 'stufe', '1', '1', 'D2', 'src/modules/dokumentation/buecher/unterkunft.js:33', false, null, 'garde-fou de balayage des jours (4000) nommé dans la pièce'),
  ('D2.anschlaege1.12', 'grenze', 'heute', 'heute', 'D2', 'src/modules/dokumentation/buecher/verwaltung.js:48', false, null, 'masque médical pour profils sans personal.gesundheit_lesen'),
  ('D2.ln1.13', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/dossierRepository.js:256', false, null, 'torWache(''ln'') sur les phases du dossier'),
  ('D2.ln1.14', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/anfrageRepository.js:183', false, null, 'torWache(''ln'', je ln_anforderung) sur anfordern/erledigen'),
  ('D2.ln1.15', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/erloesSchichtRepository.js:67', false, null, 'torWache(''erloes_zuordnung'') sur l''Erlös je Schicht'),
  ('D2.ln1.16', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/dossierRepository.js:166', false, null, 'Mois clos (et mois illisible traité comme clos) refuse pose et retrait de phase'),
  ('D2.ln1.17', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/dossierRepository.js:165', false, null, 'Begründung obligatoire : archiviert/in_korrektur, retrait de phase, retrait d''Erlös'),
  ('D2.ln1.18', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/anfrageRepository.js:66', false, null, 'Anti-double : 60 s entre relances, clé clientRequestId'),
  ('D2.ln1.19', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/erloesSchicht.js:95', false, null, 'Nr. d''Erlös seulement depuis le Rechnungsausgang, ni Storno ni Gutschrift'),
  ('D2.ln1.20', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/dossier.js:179', false, null, 'Transition de phase seulement selon la table SCHRITT_STATUS'),
  ('D2.ln2.21', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/kastenNummern.js:43-100', false, null, 'Suppression de Kasten abandonnée si un LN ou une Checkliste serait renuméroté ; duplication en fin de semaine'),
  ('D2.ln2.22', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/lnBuero1204.js:16', false, null, 'Signature du bureau exigée avant Freigabe d''un LN Büro né du plan (clé ln:freigabe_buero_lnprojekt_1204)'),
  ('D2.ln2.23', 'stufe', '1', '1', 'D2', 'src/modules/ln/managementRepository.js:1294-1297', false, null, 'Gardes d''écriture du LN-Management : torWache(''ln''), je dateien (lnHochladen, boxManuellZuordnen, dateiLoeschen, tankbelegAufheben/DateiLoeschen/MehrfachZuordnen), tankbeleg_zuordnung (tankbelegZuordnen)'),
  ('D2.ln2.24', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/managementRepository.js:193-197', false, null, 'Reprises (akzeptanzZuruecknehmen, entkoppeln, boxZuordnungAufheben) : rôle lnEntscheider exigé + motif obligatoire'),
  ('D2.ln2.25', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/managementRepository.js:98', false, null, 'Décision prise entre-temps dans un autre onglet ou pièce remplacée : le geste s''arrête sans écrire'),
  ('D2.ln2.26', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/managementRepository.js:886', false, null, 'Un LN geprüft ne se remplace qu''après confirmation explicite'),
  ('D2.ln2.27', 'stufe', '0', '0', 'D2', 'src/modules/ln/lnMonatSperre.js:33-47', true, null, 'Lohnmonat clos : toujours noté « keine Lohnwirkung », jamais refusé (le LN ne touche pas la paie)'),
  ('D2.ln2.28', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/managementRepository.js:45', false, null, 'Escalade Teamleiter à partir de 2 refus (LN_ESKALATION_SCHWELLE)'),
  ('D2.ln2.29', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/managementRepository.js:1122', false, null, 'Mois clos d''un Tankbeleg : tankbelegMonatsTor avant Freigabe/Zuordnung/Aufheben'),
  ('D2.ln2.30', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/lnDrehen.js:43-47', false, null, 'Tourner un LN : clé ln:drehen + profil Disposition obligatoire (un Mitarbeiter ne tourne rien)'),
  ('D2.ln2.31', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/kanalRepository.js:135-142', false, null, 'Retrait d''un message du canal : auteur seul, 30 min, motif, clé komm:zuruecknehmen'),
  ('D2.ln2.32', 'stufe', '1', '1', 'D2', 'src/modules/ln/klaerung.js:177-179', false, null, 'Klärung : garde torWache(''ln''), réponse sous « durchfuehrung »'),
  ('D2.ln2.33', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/lnNummerBruecke.js:30-41', false, null, 'Numéro de LN Büro : jamais inventé, jamais un second tirage'),
  ('D2.ln3.34', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/postfachRepository.js:185-201', false, null, 'Clôture d''une KW refusée sans couverture mesurée (offen non entier), avec attente ouverte ou exception sans motif ; double clic refusé'),
  ('D2.ln3.35', 'stufe', '1', '1', 'D2', 'src/modules/ln/postfachRepository.js:487-489', false, null, 'Écritures du magasin state:ln_postfach gardées par torWache(''dateien'') via seriellesRepository'),
  ('D2.ln3.36', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/rechnungLnPflicht.js:69-76 ; supabase/migrations/20261112431100_m2_t38_r9_re_nur_mit_ln.sql:13', false, null, 'R9 « Keine Rechnung ohne akzeptierten Leistungsnachweis » (client, interrupteur db:pflichten) et trigger serveur trg_05_db_pflichten_re_ln'),
  ('D2.ln3.37', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/repository.js:101, 122, 194, 311-314', false, null, 'Un LN déjà accepté ne se remplace ni ne se retire ; un dépôt sans fichier ou non-PDF est refusé'),
  ('D2.ln3.38', 'grenze', 'heute', 'heute', 'D2', 'src/modules/ln/rechnungRepository.js:306, 372, 405', false, null, 'Refus, retrait et retour arrière d''une Rechnungs-Zuordnung exigent un motif'),
  ('D2.ln3.39', 'stufe', '0', '0', 'D2', 'src/modules/ln/rechnungRepository.js:110-121', true, null, 'Mois de paie clos : la Zuordnung passe mais se note au Verlauf (« erlauben, aber verfolgen »)'),
  ('D2.ln3.40', 'stufe', '0', '0', 'D2', 'src/modules/zwillingRegler/verhalten/bandHandeln.js:10-19 ; src/modules/zwillingRegler/verhalten/bandHandlungLn.js:54-56', true, null, 'Action de bande du jumeau : jamais paie/absence/santé/accident, jamais sans inverse sûr, une fois par fait, garde anti double-envoi'),
  ('D2.notation1.41', 'grenze', 'heute', 'heute', 'D2', 'src/modules/notation/repository.js:1121-1125', false, null, 'Le compte Mitarbeiter n''écrit ni note, ni Schuldfrage, ni barème (maSperre)'),
  ('D2.notation1.42', 'grenze', 'heute', 'heute', 'D2', 'src/modules/notation/antwortIdentitaet.js:23-36', false, null, 'Le Mitarbeiter ne répond que pour lui-même'),
  ('D2.notation1.43', 'grenze', 'heute', 'heute', 'D2', 'src/modules/notation/repository.js:72-84', false, null, 'Verrou de mois clos sur toute pose/reprise de point'),
  ('D2.notation1.44', 'grenze', 'heute', 'heute', 'D2', 'src/modules/notation/logic.js:76-81, 385-390', false, null, 'Motif obligatoire pour accepter une proposition et pour « verschuldet » ; l''acquittement reste libre'),
  ('D2.notation1.45', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261107132500_notation_ma_vorschlag_server_barem.sql:109, 195', false, null, 'Proposition du Mitarbeiter recalculée au barème serveur, refus sans check-in à lui (42501)'),
  ('D2.notation1.46', 'grenze', 'heute', 'heute', 'D2', 'src/modules/notation/repository.js:434-461 ; src/modules/notation/logic.js:61-64', false, null, 'Décision n°20 : la ponctualité se propose, ne se pose jamais seule'),
  ('D2.notation1.47', 'grenze', 'heute', 'heute', 'D2', 'src/modules/notation/repository.js:118-119, 842-847', false, null, 'Wortlaut 32 : aucun chiffre de note ne part au Mitarbeiter (cloches sans delta, lecture étroite)'),
  ('D2.notation1.48', 'grenze', 'heute', 'heute', 'D2', 'src/modules/notation/components/StellungnahmeBereich.jsx:292-299, 529-540', false, null, 'Suppression d''une affaire et retour au standard : mot à saisir + motif'),
  ('D2.projekte1.49', 'grenze', 'heute', 'heute', 'D2', 'src/lib/roles.js:1139-1140 ; src/modules/projekte/repository.js:755', false, null, 'Nachtrag : droit nachtrag (erfassen) / nachtrag_entscheiden (genehmigt/abgelehnt) séparés'),
  ('D2.projekte1.50', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/repository.js:479', false, null, 'Projekt löschen : motif obligatoire, corbeille'),
  ('D2.projekte1.51', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/feldWert.js:26', false, null, 'Écriture au blur seulement si le champ a changé depuis le focus (concurrence)'),
  ('D2.projekte1.52', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/components/TrackerParameter.jsx:25', false, null, 'Parameter du Tracker : seuls les champs changés partent'),
  ('D2.projekte1.53', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/components/TrackerLos.jsx:145', false, null, 'Correction / retrait d''une ligne LN refusé si la ligne a changé entre-temps (geschuetzt)'),
  ('D2.projekte1.54', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/components/TrackerAntrag.jsx:56', false, null, 'clientRequestId contre le doublon de NT-Antrag'),
  ('D2.projekte1.55', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/logic.js:412-437', false, null, 'Candidats : la ref d''un Nachtrag existant bloque le doublon ; « la machine détecte, l''homme décide »'),
  ('D2.projekte1.56', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261203001200_ln_mail.sql:254-256 ; src/modules/projekte/lnVersand/lnMailRegeln1204.js:5-12', false, null, 'LN-Versand : seuls les LN freigegeben partent ; numéro et signature bureau obligatoires sous clés 1204 ; écriture des réglages = sonder.vollzugriff (RLS)'),
  ('D2.projekte1.57', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261203001200_ln_mail.sql:572-576', false, null, 'Rücklauf : ln_mail_eingang_erledigen exige sonder.ln_mail_senden et un dok_id pour bestaetigt'),
  ('D2.projekte1.58', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/lvImport.js:102 ; src/modules/projekte/lvDb.js:192', false, null, 'Import LV / LV DB : rien de saisi n''est perdu à la fusion ; contrôle au centime'),
  ('D2.projekte1.59', 'stufe', '1', '1', 'D2', 'supabase/migrations/20261214100000_projekt_dokumentation.sql:129-139', false, null, 'Projekt-Doku : garde serveur de la signature'),
  ('D2.projekte2.60', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/nachtrag.js:161-167', false, null, 'Nachtrag : genehmigt / abgelehnt / storno d''un genehmigt réservés à la GF ; 0 € refusé sans motif'),
  ('D2.projekte2.61', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/repository.js:701-702', false, null, 'Une cause = un Nachtrag vivant (rouvrir un abgelehnt dont la cause est re-réclamée est refusé)'),
  ('D2.projekte2.62', 'stufe', '0', '0', 'D2', 'src/modules/projekte/repository.js:705 ; src/modules/projekte/trackerStatus.js:146-158', false, null, 'abgerechnet exige la Rechnungs-Nr. ; Menge genehmigt ≥ 0 par position'),
  ('D2.projekte2.63', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/lvNachtragTuer.js:14-25', false, null, 'Double Nachtrag d''un Los en alarme bloqué tant qu''un Nachtrag lv:<losId> est en cours'),
  ('D2.projekte2.64', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/repository.js:794', false, null, 'Nachtrag modifiable seulement en erfasst/pruefung'),
  ('D2.projekte2.65', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/nachtragTerrain.js:29-31, 144-155 ; supabase/migrations/20261208011700_nachtrag_terrain_nachweis.sql:94', false, null, 'Terrain : aucun champ d''argent, Nachweise ajoutés jamais retirés, confirmation posée une fois (miroir serveur)'),
  ('D2.projekte2.66', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/repository.js:431, 451, 469-471', false, null, 'Projekt löschen : motif obligatoire, Papierkorb, Nachträge décidés archivés jamais supprimés'),
  ('D2.projekte2.67', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/qmFreigabe.js:146, 175', false, null, 'QM-Freigabe : seule la version suivie se libère ; retrait avec motif'),
  ('D2.projekte2.68', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/repository.js:215-232', false, null, 'Checkliste : heure et personne posées par la porte (jamais par l''écran), reprise sans effacer l''aller'),
  ('D2.projekte2.69', 'stufe', '5', '5', 'D2', 'src/modules/projekte/lvVerbrauchLauf1213.js:13-15 ; supabase/migrations/20261213200000_n3_lv_verbrauch_server.sql:18', false, null, 'Cloche lv-verbrauch : le navigateur se tait quand le job serveur mène (pas de double émission) ; plafond 500 cloches par passage serveur'),
  ('D2.projekte2.70', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projekte/repository.js:547, 570', false, null, 'Variante acceptée : seulement nachtrag_entscheiden (GF) ; plan réel inchangé par l''acceptation'),
  ('D2.projektierung1.71', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/ablage.js:128', false, null, 'le dépôt n''accepte qu''un dossier geprueft ou exportiert'),
  ('D2.projektierung1.72', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/besetzungVorschlag.js:105', false, null, 'positionenAnlegen refuse une date passée'),
  ('D2.projektierung1.73', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/components/PlanungAusSipla.jsx:61', false, null, 'Schicht/Positionen seulement avec droit plan (darfSchreiben)'),
  ('D2.projektierung1.74', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/components/PlanungAusSipla.jsx:122', false, null, 'un exemple (beispiel) n''écrit jamais au Wochenplan ni au registre'),
  ('D2.projektierung1.75', 'stufe', '1', '1', 'D2', 'src/modules/projektierung/components/LfAbschnitt1.jsx:113', false, null, 'Abschnitt 1 / Lf / Lageplan : rien n''est gardé hors dossier (outils libres), dossier archivé verrouillé'),
  ('D2.projektierung2.76', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/repository.js:108', false, null, 'Vier-Augen : le planificateur ne peut pas prüfen son propre dossier (planer_darf_nicht_pruefen)'),
  ('D2.projektierung2.77', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/repository.js:371', false, null, 'Grund obligatoire pour löschen, regelwerkSpeichern, regelwerkZuruecksetzen'),
  ('D2.projektierung2.78', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/repository.js:108', false, null, 'Bornes des Hausregeln (wert_ausserhalb_regel)'),
  ('D2.projektierung2.79', 'stufe', '1', '1', 'D2', 'src/modules/projektierung/repository.js:488', false, null, 'Garde de domaine plan (torWache)'),
  ('D2.projektierung2.80', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/components/ProjektierungBereich.jsx:504', false, null, 'Un exemple (istBeispiel) ne va jamais au registre ni au Wochenplan'),
  ('D2.projektierung2.81', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/components/SchichtProjektierung.jsx:243', false, null, 'Cloches dédoublonnées par signature (tor.lauf sollSignatur)'),
  ('D2.projektierung3.82', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/repository.js:231', false, null, 'Vier-Augen : Planer prüft nicht selbst (planer_darf_nicht_pruefen)'),
  ('D2.projektierung3.83', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/repository.js:488', false, null, 'Schreibrecht Plan an der Porte (torWache plan)'),
  ('D2.projektierung3.84', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/wochenplan.js:328', false, null, 'Ein belegtes Zusatz-Feld wird nie überschrieben (konflikt bleibt sichtbar)'),
  ('D2.projektierung3.85', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/wochenplan.js:377', false, null, 'Mutator prüft die Schicht beim Schreiben neu (sid verschoben, inzwischen belegt)'),
  ('D2.projektierung3.86', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/wochenplan.js:410', false, null, 'schichtAusPlan verweigert ohne Recht, Akteur, Datum, außerhalb Geltung, Vergangenheit, Beispiel'),
  ('D2.projektierung3.87', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/wochenplan.js:283', false, null, 'Kurzfassung der Projektierung erst nach Prüfung in die Schicht'),
  ('D2.projektierung3.88', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/systeme.js:546', false, null, 'Profilwert ohne Quelle wird abgelehnt'),
  ('D2.projektierung3.89', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/weitereProjektierungen.js:157', false, null, 'Parameter außerhalb der Regel wird nicht angewandt (verstoss)'),
  ('D2.projektierung3.90', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/verbindung.js:157', false, null, 'Index nicht gelesen ≠ kein Dossier (eintraege null)'),
  ('D2.projektierung3.91', 'grenze', 'heute', 'heute', 'D2', 'src/modules/projektierung/systeme.js:912', false, null, 'Abschalten einer nötigen ATWS-Kette wird gemeldet'),
  ('D2.tagesbericht1.92', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/ablauf.js:254', false, null, 'Une tâche née d''une chaîne ne démarre jamais une autre chaîne (refus rekursion)'),
  ('D2.tagesbericht1.93', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/ablaufRepository.js:172', false, null, 'Le porteur suivant est lu AVANT toute écriture ; non couvert / ambigu → rien n''est écrit'),
  ('D2.tagesbericht1.94', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/ablaufRepository.js:15', false, null, 'SAMMEL_JA_ERLAUBT = false : le bouton Starten ne couvre que l''étape 1'),
  ('D2.tagesbericht1.95', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/ablauf.js:42', true, null, 'P5 : la tâche de chaîne est une liste FERMÉE de champs, jamais un lien vers la paie'),
  ('D2.tagesbericht1.96', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261125270000_tagesbericht_ablauf.sql:445', false, null, 'Le relais au dossier n''est inscrit que par le porteur du jour (42501 sinon)'),
  ('D2.tagesbericht1.97', 'stufe', '1', '1', 'D2', 'supabase/migrations/20261214120100_autopilot_netz.sql:253-270', true, null, 'Niveau du moteur : paie ≤ 1, « neu » ≤ 1, argent ≤ 1 (netz:geld_stufe1_1204), irréversible/client ≤ 2 sous l''autopilote'),
  ('D2.tagesbericht1.98', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261125260000_tagesbericht_auftrag.sql:343', false, null, 'Aufträge refusés tant que la porte e18_01 n''est pas scharf'),
  ('D2.tagesbericht1.99', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/anhang.js:9', false, null, 'Pièces jointes : ≤ 10 Mo, ≤ 10 par jour, types fermés, upsert interdit'),
  ('D2.tagesbericht1.100', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/components/EskalationKetteTeil.jsx:136', false, null, 'Réglage d''Eskalation / Verantwortung / Höchstlast : seulement après simulation du même réglage, Grund 3–300, versionné, Zurücksetzen'),
  ('D2.tagesbericht2.101', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/components/NetzRegelTest.jsx:240', false, null, 'Übernehmen seulement avec une simulation à jour du même brouillon et un Grund (GRUND_MIN..GRUND_MAX)'),
  ('D2.tagesbericht2.102', 'stufe', '3', '3', 'D2', 'src/modules/tagesbericht/components/NetzSchutzEinstufung.jsx:131', false, null, 'Stufe 3 automatique seulement pour un élément classé explicitement « frei », avec confirmation écrite ; non classé = Stufe 1'),
  ('D2.tagesbericht2.103', 'stufe', '1', '1', 'D2', 'src/modules/tagesbericht/components/NetzSteuerung.jsx:261', true, null, 'Steuerung : jamais 2/3 offert à un élément protégé (« max. Stufe 1 (Schutz) », « Lohn: Stufe 0 »)'),
  ('D2.tagesbericht2.104', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/netzVorschlaege.js:451', false, null, 'Übernehmen de la Steuerung seulement avec l''id d''une simulation annoncée du même brouillon (55000 sinon)'),
  ('D2.tagesbericht2.105', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/components/NetzVerbindungen.jsx:7', true, null, 'Verbindung : au plus « Vorschlagen », plafond 0 sans Ja (Lohn bleibt aus)'),
  ('D2.tagesbericht2.106', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261125220000_tagesbericht_dialog.sql:220', false, null, 'L''Administration (vollzugriff sans être GF) lit mais n''écrit ni Rückmeldung ni ne clôt un point'),
  ('D2.tagesbericht2.107', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261125220000_tagesbericht_dialog.sql:976', false, null, 'Weitergabe : seulement une tâche de SES fonctions ce jour, à un compte Büro actif, aujourd''hui à +14 jours ; une tâche reprise ne se repasse pas'),
  ('D2.tagesbericht2.108', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/components/StammEditor.jsx:8', false, null, 'Stamm : ops jugées localement puis envoyées en bloc (tout ou rien) ; rien ne s''efface (clore à la veille, ouvrir à ab) ; la GF n''est jamais proposée comme porteur'),
  ('D2.tagesbericht2.109', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/components/Signale.jsx:14', true, null, 'Signale : aucun code de paie proposé ni envoyé (istLohnRegel, garde serveur)'),
  ('D2.tagesbericht2.110', 'stufe', '3', '3', 'D2', 'supabase/migrations/20261204200320_netz_stufe3_vorschlag.sql:6', true, null, 'Stufe 3 proposée pour tout SAUF Lohn, Geld/Kunde et « neu » ; la liste est recalculée au serveur à l''Übernehmen'),
  ('D2.tagesbericht2.111', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/components/TagEditor.jsx:520', false, null, 'Saisie : envoi entier avec version lue ; 40001 → plus aucun envoi avant relecture, la saisie différente est proposée jamais appliquée seule'),
  ('D2.tagesbericht2.112', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/components/TagEditor.jsx:675', false, null, 'Brouillons locaux : celui d''un autre profil jamais lu et effacé, 14 jours au plus, purge à la déconnexion'),
  ('D2.tagesbericht2.113', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/components/TagEditor.jsx:1158', true, null, 'Les heures du Tagesbericht ne vont dans aucune paie (phrase fixe à l''écran)'),
  ('D2.tagesbericht3.114', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/josan.js:90', true, null, 'Filtre de paie de Josan : aucune ligne portant une racine de paie/absence n''est proposée au Tagesbericht'),
  ('D2.tagesbericht3.115', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261214190000_komm_autopilot_1214.sql:101-131', false, null, 'Komm : niveau requis par règle (vertretung_glocke 2, weitergabe_erinnern 3, weitergabe_uebernehmen 4 à 72 Std.) lu par autopilot_darf(''komm'', noetig)'),
  ('D2.tagesbericht3.116', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261214190000_komm_autopilot_1214.sql:28-34', false, null, 'Komm : au plus 3 cloches de rappel par destinataire et par jour ; destinataire absent → Weitergabe refusée (réversible)'),
  ('D2.tagesbericht3.117', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/netzSteuerung.js:64', true, null, 'Échelle du Netz : élément de paie plafonné à 0, élément protégé (person, signatur, kunde, geld, irreversibel, extra, plan, neu) à 1, sinon 3'),
  ('D2.tagesbericht3.118', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/netzSteuerung.js:298', true, null, 'Zurücksetzen : une ligne de niveau née après la version visée redescend à 1 (paie 0)'),
  ('D2.tagesbericht3.119', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/netzSteuerung.js:228', false, null, 'Standardstufe globale ≤ 1 ; 2/3 seulement par élément (et 3 par défaut seulement pour les éléments classés « frei » sous la décision du 02.12)'),
  ('D2.tagesbericht4.120', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/schrittSteuerung.js:154', true, null, 'Einstufung d''un pas : jamais sous le Schutz actuel (paie rang 3, geld/kunde rang 2) ; « frei » exige confirmation'),
  ('D2.tagesbericht4.121', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/schrittSteuerung.js:181', true, null, 'Automatik d''un pas : plafond 0 pour la paie, 1 pour un élément protégé, sinon 3'),
  ('D2.tagesbericht4.122', 'stufe', '3', '3', 'D2', 'src/modules/tagesbericht/signalKanal.js:136', false, null, 'Escalade vers Leitung/GF (erinnern palier ≥ 3) sonne toujours, quel que soit le canal'),
  ('D2.tagesbericht4.123', 'stufe', '1', '1', 'D2', 'src/modules/tagesbericht/signalKanal.js:245', false, null, 'Plafonds des cloches inchangés par le canal (3 par personne et jour, 10 par passage)'),
  ('D2.tagesbericht4.124', 'stufe', '2', '2', 'D2', 'src/modules/tagesbericht/signalSchwelle.js:150', true, null, 'Une Schwelle ne monte jamais un niveau ; ne joue que pour un départ automatique (niveau ≥ 2), paie/geld ≤ 1'),
  ('D2.tagesbericht4.125', 'stufe', '3', '3', 'D2', 'src/modules/tagesbericht/stufe3Vorschlag.js:75', true, null, 'Stufe 3 pour tout sauf Lohn et Geld : Lohn, Geld, Kunde, neu (non classé) restent à 1, « aus » reste 0'),
  ('D2.tagesbericht4.126', 'stufe', '1', '1', 'D2', 'src/modules/tagesbericht/stufe3Vorschlag.js:72', true, null, 'Tant que netz:paie_schritt_1204 est AUS, un Ablauf qui contient une étape Lohn reste entièrement à Stufe 1'),
  ('D2.tagesbericht4.127', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/stufe3Vorschlag.js:106', false, null, 'Pas de reprise sans simulation annoncée (refus local et 55000 serveur)'),
  ('D2.tagesbericht4.128', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/traegerAm.js:196', false, null, 'Week-end et fériés RP : aucun remplaçant appelé, rien d''« ungedeckt » signalé'),
  ('D2.tagesbericht4.129', 'grenze', 'heute', 'heute', 'D2', 'supabase/migrations/20261214190000_komm_autopilot_1214.sql:446', false, null, '« Übergabe offen » seulement les jours ouvrés entre 7 et 19 h, une cloche vivante par personne, relancée au plus une fois par jour'),
  ('D2.tagesbericht4.130', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/uebergabeQuittung.js:88', false, null, 'Aucun motif d''absence dans la note ni dans la Rückgabe (champs filtrés)'),
  ('D2.tagesbericht4.131', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/vorrat.js:99', true, null, 'Aucun code de règle de paie n''entre dans la réserve KW ni dans les signaux (liste fermée + fragments)'),
  ('D2.tagesbericht4.132', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/vorratRuhe.js:45', false, null, 'C4 : la cloche TÜV à la Leitung ne se tait qu''au palier 30 jours, jamais à 60, 7 ni expiré ; beleg_fehlt jamais tu'),
  ('D2.tagesbericht4.133', 'stufe', '1', '1', 'D2', 'supabase/migrations/20261204201910_netz_eskalation_ablauf.sql:75', false, null, 'Escalade vers vertretung / gf retirée pour toute étape d''un Ablauf non « frei » (juge netz_reglage_schutz)'),
  ('D2.tagesbericht4.134', 'grenze', 'heute', 'heute', 'D2', 'src/modules/tagesbericht/zwillingEntwurf.js:3-7', false, null, 'Le brouillon du jumeau n''est jamais appliqué seul : seule « Übernehmen » de la Leitung écrit'),
  ('D2.tagesbericht4.135', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/zwillingLernenKomplett.js:189', true, null, 'Un Ablauf classé paie n''est jamais touché par une proposition du jumeau (ni délai, ni escalade, ni déplacement)'),
  ('D2.tagesbericht4.136', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/zwillingLernenKomplett.js:223-225', true, null, 'Aucune étape déplacée depuis ou vers une fonction Lohn/Geld ; déplacement seulement si l''Einstufung dit « frei » pour l''Ablauf ET l''étape'),
  ('D2.tagesbericht4.137', 'stufe', '0', '0', 'D2', 'src/modules/tagesbericht/zwillingLernen.js:145', true, null, 'Étape Lohn/Geld : escalade limitée au 1er palier (Erinnerung)'),
  ('D4.verwaltungA.1', 'stufe', '4', '4', 'D4', 'src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js:27', false, null, 'seule automatisation lue par niveau dans le lot — verw ≥ 4 pour agir seul'),
  ('D4.verwaltungA.2', 'stufe', '1', '1', 'D4', 'supabase/migrations/20261214180000_autopilot_verwaltung_sicherheitsrisiko.sql:31', false, null, 'alarme Sicherheitsrisiko : clés seulement — hors niveaux (≥ 1)'),
  ('D4.verwaltungA.3', 'stufe', '0', '0', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:107 (zwilling_autonomie_grenze)', true, null, 'plafond du catalogue jumeau (Kosten = geld) — lohn 1, geld 3 hors clé, sinon 4'),
  ('D4.verwaltungA.4', 'stufe', '1', '1', 'D4', 'src/modules/verwaltung/components/VerwaltungBereich.jsx:3104', false, null, 'médical Art. 9 réservé à liestGesundheit — humain seul'),
  ('D4.verwaltungB.5', 'stufe', '0', '0', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:107', true, null, 'zwilling_autonomie_grenze — lohn 1 / geld 3 hors clé / sinon 4'),
  ('D4.verwaltungB.6', 'stufe', '4', '4', 'D4', 'src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js:27', false, null, 'seule exécution autonome du lot (dokumentAnfordern) — verw ≥ 4 + clés autopilot:verw_1214 et zwilling:autopilot_1214'),
  ('D4.verwaltungB.7', 'grenze', 'heute', 'heute', 'D4', 'src/modules/verwaltung/repository.js:2880', false, null, 'monatsWache sur Kosten, PSA, Schulungen, Urlaub — mois clos = refus'),
  ('D4.verwaltungB.8', 'grenze', 'heute', 'heute', 'D4', 'src/modules/verwaltung/repository.js:281', false, null, 'rueckwegRolleWache pour tout retour de corbeille — master/chefin/verwaltung'),
  ('D4.verwaltungB.9', 'grenze', 'heute', 'heute', 'D4', 'src/modules/verwaltung/repository.js:3607', false, null, 'torWache(verwaltung) — droit d''écriture par verbe'),
  ('D4.statistikA.10', 'grenze', 'heute', 'heute', 'D4', 'src/modules/statistik/befunde.js:77', false, null, 'monatsTor des Befunde — mois clos'),
  ('D4.statistikA.11', 'stufe', '0', '0', 'D4', 'src/modules/statistik/repository.js:200', true, null, 'monatsWache du Kostenmodell — mois de paie clos'),
  ('D4.statistikA.12', 'grenze', 'heute', 'heute', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:107', false, null, 'plafond d''une ligne geld du catalogue — geld 3 hors clé maîtresse'),
  ('D4.statistikA.13', 'grenze', 'heute', 'heute', 'D4', 'src/lib/befehle.metier.js:339', false, null, 'entscheidungUmsetzen — Wirkung mesurée, jamais posée'),
  ('D4.statistikB.14', 'stufe', '0', '0', 'D4', 'src/modules/statistik/repository.js:125', true, null, 'monatsWache → abschlussRepository.istGeschlossen (règle lohnMonatSperrtKosten, paie non lue) — mois de paie clos : 0 écriture sur un coût de paie'),
  ('D4.statistikB.15', 'grenze', 'heute', 'heute', 'D4', 'src/modules/statistik/repository.js:72', false, null, 'rollenWache darfSchreiben(''kosten'') — profil hors ''kosten'' : refus'),
  ('D4.statistikB.16', 'grenze', 'heute', 'heute', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:121', false, null, 'plafond serveur du domaine geld (zwilling_autonomie_grenze) — geld 3'),
  ('D4.notifications.17', 'stufe', '1', '1', 'D4', 'src/modules/notifications/repository.js:2224', false, null, 'mitWache torWache — garde client meldungen (ALLE_PROFILE)'),
  ('D4.notifications.18', 'grenze', 'heute', 'heute', 'D4', 'src/modules/notifications/aufraeumen.js:193', false, null, 'aufraeumenFehler — profil Dispo obligatoire'),
  ('D4.notifications.19', 'grenze', 'heute', 'heute', 'D4', 'supabase/migrations/20261107170100_glocke_droits_zurueckziehen_lesers_kopie.sql:54', false, null, 'glocke_zurueckziehen — MA : propres avis seulement'),
  ('D4.notifications.20', 'grenze', 'heute', 'heute', 'D4', 'supabase/migrations/20261208026100_glocke_umleitung_konto_inaktiv.sql:94', false, null, 'glocke_senden — ma:* vers la disposition seulement'),
  ('D4.chat.21', 'grenze', 'heute', 'heute', 'D4', 'src/modules/chat/logic.js:1010', false, null, 'correction et retrait d''un message seulement par l''auteur, 30 min — fenêtre de 30 min'),
  ('D4.chat.22', 'grenze', 'heute', 'heute', 'D4', 'src/modules/chat/repository.js:930', false, null, 'fassadeSenden refuse l''envoi (sauf chat:nach_abschluss) — fil archivé / nurLesen : 0 écriture'),
  ('D4.chat.23', 'grenze', 'heute', 'heute', 'D4', 'src/modules/chat/alleEntfernen.js:61', false, null, 'retrait d''un message d''autrui dans Alle — direction seule, clé AUS'),
  ('D4.chat.24', 'grenze', 'heute', 'heute', 'D4', 'src/modules/chat/gruppen.js:85', false, null, 'Lesebestätigung exigible seulement par le Verwalter d''une Unterweisung — Verlliter d''Unterweisung seul'),
  ('D4.chat.25', 'stufe', '0', '0', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:106', true, null, 'plafond zwilling_autonomie_grenze ; le fil a_lohn reste un message, pas un geste de paie — lohn 1'),
  ('D4.zeitbefund.26', 'stufe', '0', '0', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:111', true, null, 'zwilling_autonomie_grenze : modul lohn — paie 1'),
  ('D4.zeitbefund.27', 'stufe', '0', '0', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:113', true, null, 'lohn_ist_abweichung, lohn_abrechnung_ungesehen (sources src/modules/zeitbefund/abrechnung.js:691, :728) — ancres de paie 2'),
  ('D4.zeitbefund.28', 'stufe', '1', '1', 'D4', 'src/modules/zeitbefund/repository.js:153', false, null, 'abschlussKontext sur toutes les portes — garde-fou mois clos'),
  ('D4.zeitbefund.29', 'stufe', '1', '1', 'D4', 'src/modules/zeitbefund/maRecht.js:77', false, null, 'le Mitarbeiter n''écrit que sa case / sa Schicht Sakra — garde-fou MA'),
  ('D4.datencenter.30', 'grenze', 'heute', 'heute', 'D4', 'src/modules/datencenter/repository.js:367', false, null, 'torWache sur state:datencenter — droit dateien'),
  ('D4.datencenter.31', 'grenze', 'heute', 'heute', 'D4', 'src/modules/datencenter/registerRepository.js:551', false, null, 'torWache sur state:dokumentregister — droit dateien'),
  ('D4.datencenter.32', 'grenze', 'heute', 'heute', 'D4', 'src/modules/datencenter/registerRepository.js:556', false, null, 'torWache sur state:dokumentregister_zeiger — droit dateien'),
  ('D4.datencenter.33', 'grenze', 'heute', 'heute', 'D4', 'src/modules/datencenter/katalogRepository.js:96', false, null, 'torWache sur state:dokumentkatalog — droit dateien'),
  ('D4.datencenter.34', 'stufe', '1', '1', 'D4', 'src/modules/datencenter/planAusfuehrung.js:45', false, null, 'aucune étape de plan sans confirmation — garde-fou 3 (un Ja par étape)'),
  ('D4.datencenter.35', 'stufe', '0', '0', 'D4', 'src/modules/datencenter/logic.js:135', true, null, 'VERTRAULICH (au, ma_dokument, lohn) voilées hors domaine — paie 0 / santé'),
  ('D4.datencenter.36', 'stufe', '0', '0', 'D4', 'src/modules/datencenter/logic.js:116', true, null, 'ohneLohn : la paie par personne seulement pour siehtLohnJePerson — paie'),
  ('D4.datencenter.37', 'stufe', '0', '0', 'D4', 'src/modules/datencenter/domaenen.js:75', true, null, 'le domaine lohn n''est pas nachgeführt — paie 0'),
  ('D4.dateien.38', 'stufe', '1', '1', 'D4', 'src/modules/dateien/repository.js:479', false, null, 'Grund exigé pour retirer une photo — garde-fou'),
  ('D4.dateien.39', 'stufe', '1', '1', 'D4', 'src/modules/dateien/components/BaustellenPostfach.jsx:460', false, null, 'montant Tankbeleg illisible refusé — garde-fou'),
  ('D4.dateien.40', 'stufe', '1', '1', 'D4', 'src/modules/papierkorb/logic.js:52', false, null, 'suppression définitive réservée à l''administrateur — garde-fou'),
  ('D4.dateien.41', 'stufe', '0', '0', 'D4', 'src/modules/rueckgaengig/monatGarde.js:46', true, null, 'annulation refusée — paie : mois clos'),
  ('D4.antraege.42', 'grenze', 'heute', 'heute', 'D4', 'src/modules/autopilotPlanung/tauschAuto.js:21', false, null, 'TAUSCH_AUTO_FREIGEGEBEN = false — Tausch auto 0'),
  ('D4.smartAudit.43', 'stufe', '1', '1', 'D4', 'src/lib/audit/nichtkonformitaeten.js:1153', false, null, 'clore/rouvrir une NK : master, chefin, teamleiter ; le QM ne clôt pas — garde-fou 2'),
  ('D4.smartAudit.44', 'stufe', '1', '1', 'D4', 'src/lib/roles.js:1608', false, null, 'Nachfassen : rappel sans décision (master, chefin, qm) — garde-fou 1'),
  ('D4.smartAudit.45', 'stufe', '1', '1', 'D4', 'src/lib/roles.js:1695', false, null, 'Audit-Mappe : master, chefin, qm — garde-fou 1'),
  ('D4.assistent.46', 'grenze', 'heute', 'heute', 'D4', 'src/modules/assistent/handeln.js:150', false, null, 'un contrôle verweigert retire le Ja — blockiert'),
  ('D4.assistent.47', 'grenze', 'heute', 'heute', 'D4', 'src/lib/assistent/wissen/vollHandeln.js:147', false, null, 'ausfuehren exige stufe 3 de la ligne — STUFE_NOETIG'),
  ('D4.assistent.48', 'stufe', '0', '0', 'D4', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:107', true, null, 'zwilling_autonomie_grenze borne la ligne lue par Josan — lohn 1, ancres paie 2, geld 3, sinon 4'),
  ('D4.assistent.49', 'stufe', '0', '0', 'D4', 'src/lib/roles.js:1028', true, null, 'paie hors dissection — fil lohn au seul profil lohn'),
  ('D4.assistent.50', 'grenze', 'heute', 'heute', 'D4', 'src/modules/rechte/RechteMatrix.jsx:82', false, null, 'Administrator seul — rechte.write verrouillé'),
  ('D4.todoVerlauf.51', 'grenze', 'heute', 'heute', 'D4', 'src/modules/todo/aufgabe.js:287', false, null, 'l''exécutant ne signe pas sa propre Endabnahme — juge et partie 0'),
  ('D4.todoVerlauf.52', 'grenze', 'heute', 'heute', 'D4', 'src/modules/koordination/logic.js:1998', false, null, 'Wiederöffnen d''un état final — GF/Admin'),
  ('D4.todoVerlauf.53', 'grenze', 'heute', 'heute', 'D4', 'src/modules/verlauf/repository.js:171', false, null, 'pas de boucle de repentirs — correction de correction 0'),
  ('D4.todoVerlauf.54', 'grenze', 'heute', 'heute', 'D4', 'src/modules/verlauf/sicht.js:128', false, null, 'stammdaten/mitarbeiter_entfernt tu dans le journal de domaine — vue bornée muette'),
  ('D4.stammGemeinsam.55', 'grenze', 'heute', 'heute', 'D4', 'src/modules/stammdaten/ArbzgRegelungSchalter.jsx:62', false, null, 'schalterGesperrt(''planung:arbzg_streng'') — An verrouillé'),
  ('D4.stammGemeinsam.56', 'grenze', 'heute', 'heute', 'D4', 'src/modules/stammdaten/StammdatenSchirm.jsx:455', false, null, 'Austritt irréversible — mot LÖSCHEN'),
  ('D4.stammGemeinsam.57', 'stufe', '0', '0', 'D4', 'src/modules/stammdaten/austrittLohnGlocke.js:69', true, null, 'aucun calcul ni montant ; clé lohn:austritt_glocke_1130 — paie : cloche seule'),
  ('D4.stammGemeinsam.58', 'grenze', 'heute', 'heute', 'D4', 'src/lib/roles.js:1754', false, null, 'rechte.write — droits : master seul'),
  ('D4.schale.59', 'stufe', '0', '0', 'D4', 'src/modules/abschluss/repository.js:73', true, null, 'clôture/réouverture du mois de paie : rôle obligatoire, droit abschluss — paie 0'),
  ('D4.schale.60', 'grenze', 'heute', 'heute', 'D4', 'src/modules/demo/global.js:57', false, null, 'demo globale et werksReset — master seul'),
  ('D5.S1.lohn_0_abwesenheit', 'stufe', '0', '0', 'D5', 'src/lib/ketten/abwesenheit.js:270', true, null, 'Abwesenheit aendert nie Lohnrechte; Kette beruehrt keinen Lohnbereich (ketteBeruehrtLohn).'),
  ('D5.S2.garde_1_katalog', 'stufe', '1', '1', 'D5', 'src/lib/zwilling/katalog.js:359', false, null, 'Jeder Schritt mit Schutz paie/person/signatur/kunde/geld/unumkehrbar ist im Katalog auf Stufe 1 gedeckelt.'),
  ('D5.S3.lohn_0_draht', 'stufe', '0', '0', 'D5', 'src/lib/zwilling/drahtVorschlaege.js:36', true, null, 'Draehte mit schutz paie (S06, F19) nur Name, Stufe 0.'),
  ('D5.S4.blackbox_lohn', 'stufe', '0', '0', 'D5', 'src/lib/zwilling/katalogFusion.js:71', true, null, 'Lohn-Zeilen (monatsabschluss_lohn, urlaub_antrag) ohne ausfuehrende Seite.'),
  ('D5.S5.freigabe_pflicht', 'stufe', '3', '3', 'D5', 'src/lib/ketten/kette.js:448', false, null, 'Kein Ketten-Schritt ohne ausdrueckliches Ja einer Person; zurueckgezogener Schritt verlangt neues Ja (repository.js:1071).'),
  ('D5.S6.person', 'stufe', '1', '1', 'D5', 'src/lib/zwilling/drahtVorschlaege.js:42', false, null, 'Draehte mit schutz person (Aufnahme, Austritt, Gespraech, Arbeitsunfall) nur vorschlagen.'),
  ('D5.S7.lehre_nie_person', 'stufe', '1', '1', 'D5', 'src/lib/erfahrung/lehren.js:191', false, null, 'Lehre gilt nie fuer eine Person, Aktionen schreiben nie (schreibt:false).'),
  ('D5.S8.sammel_ja_kern', 'stufe', '3', '3', 'D5', 'src/lib/ketten/kette.js:327', false, null, 'Zugewiesener Schritt nie vom gemeinsamen Ja gedeckt.'),
  ('D5.S9.bestaetigung_nicht_uebernommen', 'stufe', '0', '0', 'D5', 'src/lib/ketten/abwesenheit.js:220', false, null, 'Bestaetigung des Abwesenden geht nie auf den Ersatz ueber.'),
  ('D5.S10.unterschriften_nicht_uebernommen', 'stufe', '0', '0', 'D5', 'src/lib/ketten/abwesenheit.js:256', false, null, 'Signaturen werden bei geaendertem Dokument nicht uebernommen (neue Version).'),
  ('D5.S11.erneuerung_nur_vorschlag', 'stufe', '2', '2', 'D5', 'src/lib/ketten/erneuerung.js:173', false, null, 'Frist-Vorschlaege oeffnen nie selbst ein Dossier (gestartet:false).'),
  ('D5.S12.veraltet_nur_lesen', 'stufe', '1', '1', 'D5', 'src/lib/ketten/veraltet.js:81', false, null, 'Veraltete Ketten werden nur gelistet, kein Sammel-Nachzug.'),
  ('D5.S13.geld_1', 'stufe', '1', '1', 'D5', 'src/lib/zwilling/drahtResPsa1214.js:28', false, null, 'PSA-Bestellung kostet Geld: schutz geld.'),
  ('D5.S.verdrahtung.paie_0', 'stufe', '0', '0', 'D5', 'src/lib/zwilling/verdrahtungKern.js:43', true, null, 'Ein Draht mit Schutz paie hat Stufe 0: kein Vorschlag'),
  ('D5.S.verdrahtung.person_2', 'stufe', '2', '2', 'D5', 'src/lib/zwilling/verdrahtungKern.js:44', false, null, 'Entscheidung ueber eine Person hoechstens mit Einspruch (wirkt heute nicht, weil global 1 gilt)'),
  ('D5.S.verdrahtung.geld_kunde_unumkehrbar_1', 'stufe', '1', '1', 'D5', 'src/lib/zwilling/verdrahtungKern.js:45', false, null, 'Geld ausgehend, Kunde, Unumkehrbares hoechstens Vorschlag'),
  ('D5.S.verdrahtung.freigegeben_1', 'stufe', '1', '1', 'D5', 'src/lib/zwilling/verdrahtungKern.js:37', false, null, 'STUFE_FREIGEGEBEN = 1: kein Draht startet je selbst (Konstante, kein Bildschirmregler)'),
  ('D5.S.netzlauf.server_1', 'stufe', '1', '1', 'D5', 'src/lib/zwilling/netzLauf.js:292', false, null, 'Jede Zeile des Netzlaufs hat stufe <= 1, DB-Pruefung verlangt 0/1 (netzLauf.js:72)'),
  ('D5.S.netzlauf.antrag_gruppe', 'stufe', '0', '0', 'D5', 'src/lib/zwilling/netzLauf.js:34', true, null, 'Keine D2-Gruppe ''antrag'' (wuerde Urlaub/Abwesenheit = Lohn beruehren)'),
  ('D5.S.register.paie_nie_geroutet', 'stufe', '0', '0', 'D5', 'src/lib/zwilling/signalRegister.js:73', true, null, 'Lohnsignal bleibt Name, nie einer Funktion zugeordnet'),
  ('D5.S.netzmotor.paie_schutz', 'stufe', '0', '0', 'D5', 'src/lib/zwilling/reglerSimulation.js:307', true, null, 'Motor-Spiegel: Lohn 0 (unter allesFrei 1), andere Schutzkategorien (plan, person, signatur, kunde, geld, irreversibel, neu, extra) <= 1'),
  ('D5.S.netzmotor.geld_1', 'stufe', '1', '1', 'D5', 'src/lib/zwilling/reglerSimulation.js:308', false, null, 'Unter netz:geld_stufe1_1204 Geld/Kunde <= 1'),
  ('D5.S.tausch.freigabe_false', 'stufe', '3', '3', 'D5', 'src/modules/autopilotPlanung/tauschAuto.js:21', false, null, 'Tausch nie automatisch, nur Knopf (Entscheidung der Eigentuemerin 11.08)'),
  ('D5.S.tausch.nur_zukunft', 'stufe', '3', '3', 'D5', 'src/modules/autopilotPlanung/tauschAuto.js:33', false, null, 'Nur datierte, nicht vergangene Schicht (vergangene koennten geleistete Stunden beruehren)'),
  ('D5.S.diagnose.nur_mit_ja', 'stufe', '3', '3', 'D5', 'src/modules/diagnose/components/DiagnoseView.jsx:217', false, null, 'Reparaturen nur aus der Liste REPARATUREN und nur nach Rueckfrage; fachliche Befunde nie'),
  ('D5.S5.planspiel.fristLohn', 'stufe', '0', '0', 'D5', 'src/modules/planspiel1215/gesten/fristen.js:31', true, null, 'Frist mit Element lohn/paie wird im Planspiel abgelehnt.'),
  ('D5.S5.planspiel.selbstLohn', 'stufe', '1', '1', 'D5', 'src/modules/planspiel1215/gesten/selbst.js:23', false, null, 'Bereich lohn/paie bleibt immer Stufe 1.'),
  ('D5.S5.planspiel.vertretungLohn', 'stufe', '0', '0', 'D5', 'src/modules/planspiel1215/gesten/vertretung.js:28', true, null, 'Lohn wird weder vertreten noch als Vertretung gewaehlt (auch Zeile 32).'),
  ('D5.S5.planspiel.sollGlied6', 'stufe', '0', '0', 'D5', 'src/modules/planspiel1215/gesten/soll.js:20', true, null, 'Bahnhof 6 (Freigabe, nahe Lohn) und Bahnhof 1 (Vertrag) werden nicht eingestellt; Probe ueberspringt 6 (Zeile 61).'),
  ('D5.S5.planspiel.grau', 'stufe', '2', '2', 'D5', 'src/modules/planspiel1215/gesten/index.js:50', false, null, 'Lohn, Machbarkeit (Mensch entscheidet) und Lexoffice (nie automatisch) sind grau, ohne Adapter (Zeilen 50-59, 72-73).'),
  ('D5.S5.planspiel.lohnRe', 'stufe', '0', '0', 'D5', 'src/modules/planspiel1215/host/einstellen/steuerung.js:58', true, null, 'LOHN_RE (lohn|paie|vorschuss|soll.glied.6) macht jede Einstellung grau, auch in gestenBruecke.js:40 und Optionen (steuerung.js:50).'),
  ('D5.S5.planspiel.lohnSchritte', 'stufe', '0', '0', 'D5', 'src/modules/planspiel1215/lesen/ablaeufe.js:110', true, null, 'Lohn-Schritte der Ablaeufe sind geschuetzt, nur sichtbar (''Bleibt bei dir'', Zeilen 262, 273-282).'),
  ('D5.S5.signale.geschuetzt', 'stufe', '1', '1', 'D5', 'src/modules/planspiel1215/lesen/fiche.js:315', false, null, 'Vier geschuetzte Signale (lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen) gehen nur an Profile, die den Zielschirm oeffnen (auch geschichten.js:80, 391).'),
  ('D5.S5.eskalation.geschuetzt', 'stufe', '3', '3', 'D5', 'src/modules/planspiel1215/lesen/regelkreis.js:293', false, null, 'Auf geschuetzten Schritten (Lohn, Geld, Kunde, nicht frei) sind die Eskalationsstufen Vertretung und GF zu.'),
  ('D5.S5.ketten.eigenesJa', 'stufe', '3', '3', 'D5', 'src/modules/ketten/components/ErsatzVorbereiten.jsx:285', false, null, 'Jeder Kettenschritt behaelt sein eigenes Ja, solange die GF ueber Sammel-Freigabe nicht entschieden hat (wortlaut.js:183, Start nur mit sichtbaren Schritten Zeile 304).'),
  ('D5.S5.geschichten.lohnStart', 'stufe', '3', '3', 'D5', 'src/modules/planspiel1215/lesen/geschichten.js:485', false, null, 'Ein Ablauf mit Lohn-Erstschritt startet nie von selbst, nur mit Ja; geschuetzte Draehte: Mensch startet (Zeile 273-274).'),
  ('D5.S5.arbeitsunfall.direkt', 'stufe', '1', '1', 'D5', 'src/modules/planspiel1215/lesen/geschichten.js:466', false, null, 'Arbeitsunfall geht ohne Stufen direkt an die GF und startet keinen Ablauf (Zeile 477).'),
  ('D5.D5.schutz.lohnBereichStufe1', 'stufe', '1', '1', 'D5', 'src/modules/planspiel1215/lesen/wasWaere.js:170', true, null, 'Selbstständigkeit im Bereich Lohn: ''Lohn bleibt immer bei dir: immer Stufe 1'' — Vorschau verweigert jede andere Stufe.'),
  ('D5.D5.schutz.lohnNaturNieSammelJa', 'stufe', '3', '3', 'D5', 'src/modules/zwillingRegler/ablaeufeNeu/schalter.js:121', true, null, 'Eine Natur mit Motor-Stufe ''lohn'' wird nie gesammelt bestätigt (fehler ''lohn''), Knopf fehlt (AblaeufeNeu.jsx:56).'),
  ('D5.D5.schutz.glockeLohnWegFest', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/anker.js:306', true, null, 'GLOCKE_GESCHUETZT: Lohn-, Abwesenheits- und Gesundheitsglocken behalten den alten Empfängerweg, die Katalog-Verteilung greift nicht (glockeZeile null, anker.js:342).'),
  ('D5.D5.schutz.regelGeschuetztZielschirm', 'stufe', '1', '1', 'D5', 'src/modules/planspiel1215/lesen/signale.js:175', true, null, 'Die 4 Regeln lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen gehen nur an wer den Zielschirm öffnet (Kopie von ZWILLING_GESCHUETZT).'),
  ('D5.D5.schutz.lohnSchrittNieSelbst', 'stufe', '3', '3', 'D5', 'src/modules/planspiel1215/lesen/signale.js:257', true, null, 'Ereignisstart in einen Lohn-Schritt (nicht_anwendbar grund lohn) wird als ''grau, startet nie von selbst, nur mit Ja'' ausgewiesen (signale.js:276).'),
  ('D5.D5.schutz.verbindungenHoechstensVorschlagen', 'stufe', '2', '2', 'D5', 'src/modules/zwillingRegler/cockpitFuenf/VerbindungZeile.jsx:12', false, null, 'Verbindungen (Verkettung von Abläufen): ''Höchstens Vorschlagen: nichts startet von allein'' — Text der Karte, Durchsetzung in NetzVerbindungen (anderer Lot).'),
  ('D5.D5.schutz.gesundheitNieUeberEreignisTor', 'stufe', '1', '1', 'D5', 'src/modules/planspiel1215/lesen/signale.js:69', false, null, 'krankmeldung/arbeitsunfall/ausfall behalten immer die alte Empfängerliste; zwilling_ereignis_melden lehnt sie ab (Migration 20261213730700:32).'),
  ('D5.D5.schutz.stoerungNieAufLohnschirm', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/conceptReste/StoerungMelden.jsx:14', true, null, 'Auf einem Lohn-Schirm (schutz ''lohn'') gibt es weder Störung-Melden noch Faden (faden.js:32, FadenPremium.jsx:36).'),
  ('D5.lohn_band', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/etape5/modulKarte.js:39', true, null, 'Lohnschirme zeigen in der Band nur den Fortschritt; keine Person, kein Betrag, kein Faden'),
  ('D5.lohn_was_waere', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/etape5/wasWaereJeAnsicht.js:135', true, null, 'Auf lohn, lohnauto, lohnmonat, loehne gibt es keine Was-wäre-Simulation, auch nicht unter grenzen_l7'),
  ('D5.lohn_warum_autor', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/etape5/gesten.js:51', true, null, 'Warum-Kette blendet Autor und Zeit des ersten Ereignisses auf Lohnschirmen aus'),
  ('D5.lohn_freigabe_impakt', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/etape5/impakt.js:217', true, null, 'Impakt-Vorschau ''Einsatz freigeben'' gebaut, aber wegen Lohn-Invarianzwache nicht eingehängt'),
  ('D5.lohn_ereignis_start', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/leitstand/simulator.js:394', false, null, 'Server meldet Ereignis-Ketten mit Lohn als ''nie automatisch'''),
  ('D5.autonomie_grenze', 'stufe', '4', '4', 'D5', 'src/modules/zwillingRegler/etape7/ReglerSeite.jsx:457', false, null, 'Stufe > Grenze der Zeile gesperrt, Stufe >2 nur mit Verlauf, Stufe 5 nur mit stufe5Frei; Hinweis ''Lohn bleibt bei 1'' (Server 23514)'),
  ('D5.uebungswelt_regler', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/leitstand/uebungswelt.js:35', false, null, 'Im Tutorial werden annehmen, uebernehmen, Frist, Soll, Autonomie ohne Serveraufruf abgelehnt (0A000)'),
  ('D5.SCH.band.lohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/premium/BandPremium.jsx:42', true, null, 'Auf Lohn-Bildschirmen (s.schutz===''lohn'') zeigt das Band weder Stunden noch Objekte noch Verbunden-Knopf.'),
  ('D5.SCH.prognose.lohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q2/bandPrognose.js:44', true, null, 'Keine Prognose auf Lohn-Bildschirmen.'),
  ('D5.SCH.kachel.glied6', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/premium/kachelHf1214.jsx:97', true, null, 'Glied 6 (Freigabe) wird nie zum Lohnmodul verlinkt.'),
  ('D5.SCH.q1.glied6Frist', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q1Konzept/q1Konzept.js:145', true, null, 'faelligAm gibt fuer Glied 6 keine Frist: keine Soll-Faelligkeit aus der Lohn-Freigabe.'),
  ('D5.SCH.glocke.geschuetzt', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/q1Konzept/glockeAnker.js:58', false, null, 'Geschuetzte Glocken (Lohn, Abwesenheit, Gesundheit, Kraftstoff) bekommen keine Katalog-Zeile und werden nicht geroutet.'),
  ('D5.garde_medizinisch_anzahl', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/q2/anforderungErfuellt.js:44', false, null, 'Bei medizinischen Dokumenten schreibt der Verlauf nur die Anzahl geschlossener Anforderungen, nie Typ oder Namen.'),
  ('D5.SCH.ziele.gesundheit', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/leitstand/ziele.js:59', false, null, 'Ziel lohn:au_3t ohne Quelle: Gesundheitsdaten werden vom Zwilling nicht gelesen.'),
  ('D5.garde_notation_nur_vorschlag', 'stufe', '3', '3', 'D5', 'src/modules/zwillingRegler/q2/NotationFakten.jsx:56', false, null, 'Aus Fakten wird nur ein Notenpunkt-Vorschlag, nie ein gebuchter Punkt.'),
  ('D5.garde_freitext_gesundheit', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/q2/chatProblem.js:47', false, null, 'Der Freitext einer Problem-Meldung verlaesst die Quelle nie (kann Gesundheitsdaten tragen).'),
  ('D5.lohn_band_ausfall', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/premium/BandPremium.jsx:80', true, null, 'AbwesenheitErsatz im Band nur wenn nicht Lohn-Schutz.'),
  ('D5.lohn_band_prognose', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q2/bandPrognose.js:44', true, null, 'Vorausblick-Prognose im Band auf Lohn-Bildschirmen aus.'),
  ('D5.S7.ereignisStartStufe0', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q2rest/ereignisStart.js:53', true, null, 'Stufe 0: Lohn und Abwesenheit starten nie von selbst (Anzeige des Serverzustands).'),
  ('D5.S7.engpassNieLohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q2rest/engpassFuehrt.js:21', false, null, 'Glied 1 und 6 (Lohn) führen nie; Abläufe zu Abwesenheit, Lohn, Krankheit, Unfall werden nie vorgezogen (HEIKEL, Zeile 22).'),
  ('D5.S7.autonomieObergrenze', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/reglerPremium/AutonomiePremium.jsx:33', false, null, 'Stufenknöpfe über z.grenze (Serverobergrenze, Lohn bei 1) und Stufe 3+ ohne Verlauf sind gesperrt.'),
  ('D5.S7.simulatorOhneLohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q6/simAbsicht.js:14', true, null, 'Kein Was-wäre-wenn-Verweis auf Lohnschirmen (m.schutz === lohn).'),
  ('D5.S7.stimmeLohnMarke', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/raccord7/stimme.js:79', true, null, 'Beste Aktion einer Regel in ZWILLING_GESCHUETZT wird als schutz lohn gekennzeichnet.'),
  ('D5.S7.beobachterOhneLohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q6/beobachter.js:25', true, null, 'Beobachter schätzt nur Glieder 4 und 5; Freigegeben (Lohn) wird nie geschätzt.'),
  ('D5.S7.verlaufNieVerknuepft', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/q5t7/gesteObjekt.js:23', false, null, 'Gesten aus Lohn, Personalakte, Zeitbefund, Anträge, Abwesenheit, Unfall, Gesundheit, Chat werden nie mit Objekten verknüpft.'),
  ('D5.S.band.nieLohnAbwesenheit', 'stufe', '2', '2', 'D5', 'src/modules/zwillingRegler/verhalten/bandHandeln.js:81', false, null, 'Bandaktion läuft nie allein bei Lohn-, Abwesenheits-, Urlaubs-, Krank-, Gesundheits-, Unfall-Views/Regeln oder schutz ''lohn'' (bleibt Klick).'),
  ('D5.S.datencenter.auLohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/verhalten/alarmZwilling.js:131', true, null, 'Dokumente der Kategorien au und lohn erscheinen nie im Datencenter-Panel.'),
  ('D5.S.datencenter.medizinisch', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/verhalten/alarmZwilling.js:171', false, null, 'Medizinische Dokumenttypen werden keiner Anfrage zugeordnet.'),
  ('D5.S.glocke.kritisch', 'grenze', 'heute', 'heute', 'D5', 'src/modules/zwillingRegler/ueberall.js:87', false, null, 'Kritische Glocke verliert beim Umleiten nie einen Empfänger (nur ergänzen).'),
  ('D5.S.geld.ohneLohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingRegler/verhalten/geldZwilling.js:19', true, null, 'Kostenpositionen der Kategorie lohn/gehalt/paie werden aus allen Geld-Befunden entfernt.'),
  ('D5.S.vorschuss.keinBetrag', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/verhalten/appZwilling.js:232', true, null, 'Vorschuss: nur das entscheidende Profil, nie Betrag oder Rechnung.'),
  ('D5.S.selbst.lohnStufe1', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/selbst/SelbstWahl.jsx:136', true, null, 'Selbstständigkeit: Lohn immer Stufe 1 (im Client nur als Text, kein Bereich lohn wählbar).'),
  ('D5.S.stufe5.grenzen', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/stufe5/stand.js:83', false, null, 'Stufe-5-Grenzen ganzzahlig, Minimum ≥1, Maximum ≤90 Tage bzw. 720 Stunden; Hinweis ''nie Lohn oder Geld'' nur Text (Stufe5Zeile.jsx:108).'),
  ('D5.S.ln.nurErsteAnforderung', 'stufe', '2', '2', 'D5', 'src/modules/zwillingRegler/verhalten/bandHandlungLn.js:108', false, null, 'LN-Mahnung (zweite Anforderung) läuft nie allein, weil der Mahnungszähler nicht zurückgeht.'),
  ('D5.S.kraftstoff.nachfassen', 'stufe', '2', '2', 'D5', 'src/modules/zwillingRegler/verhalten/bandHandeln.js:75', true, null, 'Kraftstoff nachfassen / Beleg erinnern bleibt Klick, weil es zu Lohnverrechnung führt.'),
  ('D5.S.lohn.selbstNie', 'stufe', '3', '3', 'D5', 'src/modules/zwillingRegler/verhalten/PlanIstAbgleich.jsx:126', true, null, 'Freigabe von Ist-Zeiten nur nach Rückfrage durch Menschen mit Freigaberecht.'),
  ('D5.S.unfall.keineVerletzungsdaten', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/verhalten/alarmZwilling.js:390', false, null, 'Aus dem Unfall-Eintrag wird nur die Baustelle gelesen, keine Person, keine Verletzung.'),
  ('D5.geschuetzte_regeln_lohn', 'stufe', '0', '0', 'D5', 'src/modules/zwillingZustand/zustand.js:19', true, null, 'Regeln lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen, lohn_pruefung, krankmeldung gehen nur an ihre Inhaber und tragen keine katalog_id (laden.js:46).'),
  ('D5.band_verbotene_bereiche', 'stufe', '2', '2', 'D5', 'src/modules/zwillingRegler/verhalten/useBandHandeln.js:41', false, null, 'Band-Aktion läuft nie bei Lohn, Abwesenheit, Gesundheit, Unfall, Übung (Prüfung ''geschuetzt'' vor jedem Netzaufruf).'),
  ('D5.band_uebung', 'stufe', '1', '1', 'D5', 'src/modules/zwillingRegler/verhalten/useBandHandeln.js:23', false, null, 'In Demo, Übung, Demo-Welt oder Harnisch läuft nichts selbst; im Zweifel blockiert.'),
  ('D5.abwesenheit_ohne_motiv', 'stufe', '1', '1', 'D5', 'src/modules/zwillingZustand/ausfall.js:30', false, null, 'Ausfall-Fakt trägt nur gehashte Schicht, Tag und handelndes Profil, nie Motiv, Typ oder Namen.'),
  ('D5.lohn_pruefung_nicht_angeschlossen', 'stufe', '0', '0', 'D5', 'src/modules/zwillingZustand/assistenten.js:389', true, null, 'lohnPruefKonstate ist gebaut, aber nicht angeschlossen; nur Code und Rolle würden gesendet.'),
  ('D5.lexoffice_trocken', 'stufe', '1', '1', 'D5', 'supabase/functions/lexoffice-tankbeleg/kern.js:47', false, null, 'Ohne Lexoffice-Schlüssel oder LEXOFFICE_MODUS=trocken kein Netzaufruf, nur Protokoll (Ergebnis trocken).'),
  ('D5.lexoffice_streng_schon_da', 'stufe', '3', '3', 'D5', 'supabase/functions/lexoffice-tankbeleg/kern.js:668', false, null, 'Streng (beide Schalter an): vor jedem Senden Suche nach gleichem Betrag ±1 Tag, Doch senden ignoriert, Lexware nicht erreichbar -> 502 und Client verweigert.'),
  ('D5.ln_goldregel_freigabe', 'stufe', '4', '4', 'D5', 'supabase/functions/ln-mail/kern.js:125', false, null, 'Nur freigegebene LN werden gesendet; ln_mail_freigabe_pruefen unmittelbar vor sendMail, sonst Abbruch.'),
  ('D5.ln_verpasst_nur_glocke', 'stufe', '2', '2', 'D5', 'supabase/functions/ln-mail/kern.js:257', false, null, 'Termin länger als eine Periode verpasst: nichts geht selbst raus, nur Glocke « Versand nachholen? ».'),
  ('D5.notify_rundmitteilung_nur_dispo', 'stufe', '1', '1', 'D5', 'supabase/functions/notify/index.ts:386', false, null, 'ma:* nur Disposition; Mitarbeiter nur an dispo/sich/Gesprächspartner; Dispo ohne Recht bei Schalter ein keine Rundmitteilung/kritisch an andere.'),
  ('D5.notify_drossel', 'stufe', '1', '1', 'D5', 'supabase/functions/notify/index.ts:303', false, null, 'Höchstens 300 Zeilen je Absender in 10 Minuten, Nicht-Dispo zusätzlich 200 Aufrufe/600 s.'),
  ('D5.push_nicht_stoeren', 'stufe', '1', '1', 'D5', 'supabase/functions/push-dispatch/index.ts:216', false, null, 'Außerhalb der Schicht kein Push (Glocke bleibt), Ausnahmen Notfall, kritisch, eigene Schicht heute/morgen.'),
  ('D5.uk_keine_raeumung_bei_unlesbarer_quelle', 'stufe', '1', '1', 'D5', 'supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql:303', false, null, 'Unlesbare Unterkunftsquelle: weder senden noch zurückziehen.'),
  ('D5.papierkorb_sicherung_vor_loeschen', 'stufe', '4', '4', 'D5', 'supabase/migrations/20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql:129', false, null, 'Löschen und Sichern in einer Anweisung (papierkorb_verfallen), nie ohne Sicherung.'),
  ('D5.austritt_keine_auto_reaktivierung', 'stufe', '0', '0', 'D5', 'supabase/migrations/20261103180310_s2_profil_folgt_austritt.sql:80', false, null, 'Deaktivierung automatisch, Reaktivierung eines Kontos nie automatisch; Testkonten ausgenommen.'),
  ('D5.anhang_loeschen_pfadpruefung', 'stufe', '4', '4', 'D5', 'supabase/functions/tagesbericht-anhang-loeschen/kern.js:49', false, null, 'Nur Bucket tagesbericht-anhang und exakte Pfadform werden gelöscht; Fehlschläge nach 10 Versuchen beiseite, nie gelöscht.'),
  ('D5.D5.schutz.netzPaie', 'stufe', '0', '0', 'D5', 'supabase/migrations/20261202000400_netz_perf_lauf.sql:181', true, null, 'Ein Schritt mit netz_motor_schutz=''paie'' wird nicht einmal verfolgt (kein Vorgang, keine Geste)'),
  ('D5.D5.schutz.netzTestmodus', 'stufe', '0', '0', 'D5', 'supabase/migrations/20261202000400_netz_perf_lauf.sql:223', false, null, 'Im Testmodus führt netz_motor_ausfuehren nichts aus, Aktionen werden nur simuliert'),
  ('D5.D5.schutz.nachtsperre', 'stufe', '1', '1', 'D5', 'supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql:140', false, null, 'Bestätigungs-Erinnerungen nur 07–21 Uhr Berlin (ebenso EP, Planungsfall, L1 07–20, L2/L3 07–19)'),
  ('D5.D5.schutz.planenNurDispo', 'stufe', '1', '1', 'D5', 'supabase/migrations/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:61', false, null, 'Nur aktive Dispo-Konten ohne Testkonto dürfen eine Glocke zeitlich planen'),
  ('D5.D5.schutz.austrittNurMitarbeiter', 'stufe', '4', '4', 'D5', 'supabase/migrations/20261107135100_a6_austritt_nur_mitarbeiter.sql:45', false, null, 'Austritt deaktiviert nur Konten role=''mitarbeiter'', nie Dispo/GF'),
  ('D5.D5.schutz.maAbsenderBleibt', 'stufe', '1', '1', 'D5', 'supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:64', false, null, 'Eine Glocke mit MA-Absender wird vom Server weder überschrieben noch zurückgezogen (E1)'),
  ('D5.D5.schutz.keineAuferstehung1064', 'stufe', '1', '1', 'D5', 'supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:90', false, null, 'Zurückgezogene Glocke mit gleichem Inhalt lebt nicht wieder auf (glocke:keine_auferstehung_1064 + meneurs_1130), außer neues Senden'),
  ('D5.D5.schutz.kautionNurMieteGeld', 'stufe', '1', '1', 'D5', 'supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:327', false, null, 'Kaution-Glocke nur an Konten mit Recht material.miete_geld'),
  ('D5.D5.schutz.auslagernNurMitSchaltern', 'stufe', '0', '0', 'D5', 'supabase/migrations/20261112402120_t20_verlauf_archiv_tabelle.sql:132', false, null, 'Auslagern der KV-Journal-Werte verweigert ohne verlauf:archiv_tabelle=''an'' und stilles KV-Journal'),
  ('D5.D5.schutz.archivKeinDelete', 'stufe', '0', '0', 'D5', 'supabase/migrations/20261112402120_t20_verlauf_archiv_tabelle.sql:54', false, null, 'DELETE auf archiv.eventlog_kv_tage per Trigger verboten'),
  ('D5.D5.schutz.aufbewahrungEntscheidungHand', 'stufe', '0', '0', 'D5', 'supabase/migrations/20261106150300_hygiene_h6_aufbewahrung_register.sql:61', false, null, 'entscheidung im Aufbewahrungsregister wird nie vom Inventar gesetzt'),
  ('D5.D5.schutz.psaSigniertKeinStorno', 'stufe', '0', '0', 'D5', 'supabase/migrations/20261130235200_psa_ausgabe_storno.sql:94', false, null, 'Unterschriebene PSA-Ausgabe kann nicht storniert werden; stornierte nicht mehr unterschrieben'),
  ('D5.D5.schutz.dauerauftragNurVorbereiten', 'stufe', '2', '2', 'D5', 'supabase/migrations/20261112420400_smart_dauerauftrag_server.sql:261', false, null, 'Dauerauftrag wird serverseitig nur vorbereitet (wartet_auf_ja), nie ausgeführt'),
  ('D5.D5.schutz.tagesberichtNurDaten', 'stufe', '1', '1', 'D5', 'supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:155', false, null, 'Tagesbericht-Erinnerung nur an schreibende Dispo-Konten (nie GF), Text nur Daten, nie Status/Gesundheit'),
  ('D5.schutz.geld.lexofficeNieAutomatisch', 'stufe', '2', '2', 'D5', 'supabase/migrations/20261214160200_geld_lexoffice_nie_automatisch.sql:50', false, null, 'Lexoffice-Freigabe nie automatisch, auf jeder Stufe nur Vorschlag'),
  ('D5.schutz.ln.goldeneRegel', 'grenze', 'heute', 'heute', 'D5', 'supabase/migrations/20261203001200_ln_mail.sql:387', false, null, 'Nur freigegebene LN-Version mit Freigabe-PDF darf versendet werden, Pruefung zweimal'),
  ('D5.schutz.ln.zuordnungMenschlich', 'stufe', '2', '2', 'D5', 'supabase/migrations/20261203001200_ln_mail.sql:572', false, null, 'Ruecklauf-Zuordnung nur Vorschlag, Bestaetigung durch Recht ln_mail_senden'),
  ('D5.schutz.terrain.einspruch24h', 'grenze', 'heute', 'heute', 'D5', 'supabase/migrations/20261214140000_autopilot_terrain.sql:88', false, null, 'Schliessen einer Anforderung erst nach 24 Std. Einspruchsfrist'),
  ('D5.schutz.komm.weitergabe72h', 'grenze', 'heute', 'heute', 'D5', 'supabase/migrations/20261214190000_komm_autopilot_1214.sql:109', false, null, 'Automatische Uebernahme erst nach 72 Std. (begrenzt 1..168)'),
  ('D5.schutz.netz.glockenDeckel', 'grenze', 'heute', 'heute', 'D5', 'supabase/migrations/20261214140000_autopilot_terrain.sql:143', false, null, 'Glocken je Lauf 10, je Empfaenger/Tag 3, Aktionen je Lauf 25 (netz_motor_einstellungen)'),
  ('D5.schutz.glocke.deckel500', 'grenze', 'heute', 'heute', 'D5', 'supabase/migrations/20261204200100_fuhrpark_tuev_60_server.sql:130', false, null, 'Hoechstens 500 Glocken je Lauf in allen Fristen-Ticks'),
  ('D5.schutz.glocke.nachtruhe', 'grenze', 'heute', 'heute', 'D5', 'supabase/migrations/20261205100500_material_bestand_nachtruhe.sql:85', false, null, 'Nachtruhe: Bestand sichtbar_ab 06:00, Planungsfall 7-21 Uhr, Uebergabe werktags 7-19 Uhr'),
  ('D5.schutz.lohn.wiederherstellungBestaetigung', 'stufe', '3', '3', 'D5', 'supabase/migrations/20261213500100_n5_sicherung_schlank.sql:231', true, null, 'Wiederherstellung, die Lohnfreigaben zuruecknimmt, braucht Bestaetigung'),
  ('D5.schutz.bg.keineGesundheitsdaten', 'grenze', 'heute', 'heute', 'D5', 'supabase/migrations/20261213200200_n3_bg_frist.sql:58', false, null, 'BG-Glocke ohne Name, Hergang oder Arbeitsunfaehigkeit'),
  ('DL.katalog.paie.monatsabschluss', 'stufe', '1', '1', 'DL', 'src/lib/zwilling/katalog.js:153', true, null, 'SCHUTZ_ABLAUF paie für monatsabschluss_lohn und jede personal_lohn-Funktion; Niveau gedeckelt auf NIVEAU_SCHUTZ_MAX = 1 (katalog.js:360).'),
  ('DL.lohn.konstatPflicht', 'stufe', '0', '0', 'DL', 'src/lib/lohn.js:851', true, null, 'Vergangene bestätigte Schicht ab 01.10.2026 ohne Durchführungs-Konstat und ohne Ist wird nicht bezahlt (KONSTAT_OFFEN, pending).'),
  ('DL.garde.bestaetigungsTor', 'stufe', '0', '0', 'DL', 'src/lib/woche.js:928', true, null, 'Nicht bestätigte zusagepflichtige Schicht ab 04.08.2026 erhält NICHT_BESTAETIGT (kein Lohn, kein LN).'),
  ('DL.recht.lohnNurLesen', 'stufe', '0', '0', 'DL', 'src/lib/lohnsaetze.js:851', true, null, 'Profil, das Löhne sieht aber nicht schreibt, wird beim Ändern des Lohnteils abgewiesen (kein_recht).'),
  ('DL.garde.monatGeschlossen', 'stufe', '0', '0', 'DL', 'src/modules/lohn/azk.js:90', true, null, 'AZK-Korrektur, AZK-Einstellung (azkEinstellungen.js:79) und Monatsentscheid (azkEinstellungen.js:146) werden in einem geschlossenen Monat verweigert.'),
  ('DL.garde.abzuegeGeladen', 'stufe', '0', '0', 'DL', 'src/modules/lohn/abzugSperre.js:21', true, null, 'Export und Abschluss gesperrt, solange Vorschuss-/Kraftstoff-/Fuhrpark-Abzüge laden oder fehlerhaft sind; ebenso DATEV ohne AZK-Kette (azkAuszahlungRegel.js:224).'),
  ('DL.garde.lohnFreigegeben', 'stufe', '0', '0', 'DL', 'src/modules/antraege/lohnAuditFix1208.js:30', true, null, 'Vorschussabzug wird nicht in einen bereits freigegebenen Lohnmonat gebucht; bereits abgezogener Vorschuss nicht löschbar (lohnAuditFix1208.js:50).'),
  ('DL.garde.zweitesJa', 'stufe', '1', '1', 'DL', 'src/modules/lohn/abzugFolgeMonat.js:41', true, null, 'Abzug auf geschlossenem Monat wird erst nach einem zweiten menschlichen Ja auf den Folgemonat gebucht.'),
  ('DL.lohn.keineAutoKuerzung', 'stufe', '1', '1', 'DL', 'src/modules/lohn/abwesenheitHinweise.js:26', true, null, 'Krank ab 7. Woche und Urlaubskürzung bei unbezahlter Abwesenheit werden nur angezeigt, nie gerechnet oder geschrieben (Inhaber: l''app ne réduit rien).'),
  ('DL.lohn.katalog.paie', 'stufe', '1', '1', 'DL', 'src/lib/zwilling/katalog.js:153', true, null, 'Der Katalog deckelt monatsabschluss_lohn (und die Funktion personal_lohn, katalog.js:154) auf Stufe 1 (NIVEAU_SCHUTZ_MAX, katalog.js:75). Die Gesten dieses Loses (Buero-Monat schliessen, Klaerung freigeben, Fuhrpark-Abzug) lesen diesen Dec…'),
  ('DL.lohn.buero.freigabeSperre', 'stufe', '0', '0', 'DL', 'src/modules/lohn/buero.js:231', true, null, 'Ist die Lohn-Freigabe des MA im Monat erteilt, verweigern eintragen, bearbeiten (buero.js:419) und pruefen (buero.js:494) jede Schreibung; unter lohn:buero_freigabe_tueren auch loeschen/wiederherstellen/aufheben (buero.js:1460).'),
  ('DL.lohn.buero.monatGeschlossen', 'stufe', '0', '0', 'DL', 'src/modules/lohn/buero.js:173', true, null, 'wennOffen verweigert jede Buero-Schreibung in einem geschlossenen Buero-Monat (auch konditionSetzen, buero.js:651).'),
  ('DL.lohn.buero.vierAugen', 'stufe', '3', '3', 'DL', 'src/modules/lohn/buero.js:1428', true, null, 'Wer eine Buero-Zeile erfasst oder zuletzt korrigiert hat, kann sie nicht selbst validieren (buero.js:496, monatPruefen buero.js:535).'),
  ('DL.lohn.buero.pflichtgrund', 'stufe', '3', '3', 'DL', 'src/modules/lohn/buero.js:338', true, null, 'Pflichtgrund fuer Papierkorb, Korrektur (buero.js:395), Pruefung aufheben (buero.js:590), Kondition entfernen (buero.js:688), Monat oeffnen (buero.js:844), Fiche loeschen (bueroPersonal.js:383).'),
  ('DL.lohn.buero.exportOhneSatz', 'stufe', '0', '0', 'DL', 'src/modules/lohn/bueroPlausi.js:140', true, null, 'Der DATEV-Buero-Export wird verweigert, wenn validierte Stunden ohne Stundenlohn oder MA ohne DATEV-PNr. vorliegen (BueroTab.jsx:527).'),
  ('DL.lohn.azk.bruttoDeckel', 'stufe', '0', '0', 'DL', 'src/modules/lohn/azkFolgemonat.js:64', true, null, 'Der AZK-Einbehalt ist am Brutto des Monats gedeckelt (Brutto nie < 0).'),
  ('DL.lohn.azk.monatGeschlossen', 'stufe', '0', '0', 'DL', 'src/modules/lohn/components/AzkMonatsentscheid.jsx:62', true, null, 'Im geschlossenen Monat ist der AZK-Entscheid nur lesbar; die Porte verweigert (azkEinstellungen.js:146).'),
  ('DL.lohn.azk.vormonatGrund', 'stufe', '3', '3', 'DL', 'src/modules/lohn/azkVormonatGrund.js:58', true, null, 'Ein Hand-Vormonat, der Geldquelle ist, braucht einen Pflichtgrund (Dialog, azkVormonatGrund.js:81).'),
  ('DL.S.lohn.modul_1', 'stufe', '1', '1', 'DL', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:111', true, null, 'zwilling_autonomie_grenze: Modul lohn → höchstens Stufe 1 (auch Zeile 118 der zweiten Fassung).'),
  ('DL.S.lohn.katalog_paie', 'stufe', '1', '1', 'DL', 'src/lib/zwilling/katalog.js:153', true, null, 'SCHUTZ_ABLAUF monatsabschluss_lohn/urlaub_antrag = paie, SCHUTZ_FUNKTION personal_lohn = paie; NIVEAU_SCHUTZ_MAX = 1 (src/lib/zwilling/katalog.js:75).'),
  ('DL.S.lohn.autopilot_ohne_lohn', 'stufe', '0', '0', 'DL', 'src/lib/autopilot/autopilot.js:12', true, null, 'AUTOPILOT_DOMAENEN enthält lohn nicht → autopilotAn(lohn) immer falsch: Autopilot handelt nie in der Paie.'),
  ('DL.S.lohn.band_nie', 'stufe', '1', '1', 'DL', 'src/modules/zwillingRegler/verhalten/bandHandeln.js:52', true, null, 'BAND_HANDELN_NIE_REGEL: monat_nicht_abschliessbar, lohn_ist_abweichung, lohn_abrechnung_ungesehen, abwesenheit_offen — nie handeln, nur melden.'),
  ('DL.S.lohn.geschuetzt_sinn', 'stufe', '1', '1', 'DL', 'src/modules/zwillingZustand/zustand.js:19', true, null, 'GESCHUETZT enthält lohn_pruefung: der Sinn geht nur an Titulare, ohne Beträge.'),
  ('DL.S.lohn.freigabe_garden', 'stufe', '3', '3', 'DL', 'src/modules/lohn/components/LohnBereich.jsx:1403', true, null, 'Freigabe-Knopf gesperrt bei Dokumentsperre oder Vorab-Sperre (Monat zu, Klärung, ohne Satz; freigabeVorab.js:23). Die Tür lohnRepository.freigeben bleibt Richter.'),
  ('DL.S.lohn.export_garden', 'stufe', '3', '3', 'DL', 'src/modules/lohn/components/LohnBereich.jsx:512', true, null, 'abzugSperre (Abzüge nicht gelesen) und azkSperre (src/modules/lohn/components/LohnBereich.jsx:886) verhindern Export/Abschluss mit falschem Plafond.'),
  ('DL.S.lohn.einst_nicht_angebunden', 'stufe', '3', '3', 'DL', 'src/modules/lohn/einstellungen/regel.js:84', true, null, 'Nicht angebundene Einstellung wird verweigert (kein Speichern ohne Wirkung).'),
  ('DL.S.lohn.fuhrpark_monat', 'stufe', '3', '3', 'DL', 'src/modules/lohn/fuhrparkAbzug.js:49', true, null, 'Fuhrpark-Abzug nur in offenem Zielmonat; unter lohn:audit_fix_1208 failclosed bei unlesbarer Sperre.'),
  ('DL.lohn_paie_deckel_1', 'stufe', '1', '1', 'DL', 'src/lib/zwilling/katalog.js:153', true, null, 'SCHUTZ_ABLAUF monatsabschluss_lohn=[''paie''] und SCHUTZ_FUNKTION personal_lohn=[''paie''] (src/lib/zwilling/katalog.js:154) setzen über NIVEAU_SCHUTZ_MAX=1 (src/lib/zwilling/katalog.js:75) jede Lohn-Stufe auf ''vorbereiten''.'),
  ('DL.lohn_nie_verknuepft', 'stufe', '0', '0', 'DL', 'src/modules/zwillingRegler/q5t7/gesteObjekt.js:23', true, null, 'NIE_VERKNUEPFT enthält lohn und lohnklaerung: Lohn-Gesten werden nie mit Objekten verknüpft (Datenschutz).'),
  ('DL.lohn_klaerung_glocke_geschuetzt', 'stufe', '1', '1', 'DL', 'src/modules/zwillingRegler/anker.js:309', true, null, 'GLOCKE_GESCHUETZT enthält lohn_klaerung: Klärungsglocken bleiben auf dem festen Weg (dispo:einsatzleiter / dispo:lohn).'),
  ('DL.lohn_abschluss_recht', 'stufe', '1', '1', 'DL', 'src/modules/lohn/klaerung.js:445', true, null, 'Verwerfen und Rücknahmen verlangen das Recht des Monatsabschlusses (darfSchreiben(''abschluss'')) und einen Grund; Refus wird als zugriff_verweigert protokolliert.'),
  ('DL.lohn_monat_zu', 'stufe', '0', '0', 'DL', 'src/modules/lohn/klaerung.js:455', true, null, 'monatVerriegelt verweigert Anlegen (unter lohn:klaerung_monat_real auch ohne Monat, src/modules/lohn/klaerung.js:481), Verwerfen und Rücknahmen in geschlossenem Monat.'),
  ('DL.lohn_mindest_grund', 'stufe', '0', '0', 'DL', 'src/modules/lohn/mindestGrund.js:21', true, null, 'MINDEST_GRUND_PFLICHT=true: ein Decompte unter 8 h ab 09.11.2026 gilt nur mit Grund (Refus in mindestGrundPruefen).'),
  ('DL.lohn_konditionen_monat_zu', 'stufe', '0', '0', 'DL', 'src/modules/lohn/konditionen.js:532', true, null, 'konditionGeschlossenerMonat: eine datierte Version oder ihre Rücknahme, die einen geschlossenen Monat ändern würde, wird gemeldet/abgelehnt.'),
  ('DL.S-katalog-paie-ablauf', 'stufe', '1', '1', 'DL', 'src/lib/zwilling/katalog.js:153', true, null, 'SCHUTZ_ABLAUF monatsabschluss_lohn (und urlaub_antrag) tragen ‚paie‘: jede Stufe höchstens Niveau 1, Aktion ‚vorbereiten‘ (katalog.js:232).'),
  ('DL.S-katalog-paie-funktion', 'stufe', '1', '1', 'DL', 'src/lib/zwilling/katalog.js:154', true, null, 'SCHUTZ_FUNKTION personal_lohn ‚paie‘: jede Katalog-Stufe der Funktion Personal/Lohn in allen 53 Modellen auf Niveau 1 gedeckelt.'),
  ('DL.S-zwilling-geschuetzt-lohn_pruefung', 'stufe', '1', '1', 'DL', 'supabase/migrations/20261213050000_zwilling_ein_zustand.sql:80', true, null, 'Server-Funktion zwilling_geschuetzt nimmt lohn_pruefung (und lohn_ist_abweichung, monat_nicht_abschliessbar …) aus: Fakt nur an seine Titulare, ohne katalog_id; Client sendet nur Code+Rolle+Hash (lohnPruefung.js:31).'),
  ('DL.S-monat-zu', 'stufe', '0', '0', 'DL', 'src/modules/lohn/repository.js:477', true, null, 'monatZu (abschlussRepository.istGeschlossen) sperrt Freigabe (src/modules/lohn/repository.js:588), Rücknahme (src/modules/lohn/repository.js:662), VMA (src/modules/lohn/repository.js:759), Kondition (src/modules/lohn/repository.js:881), So…'),
  ('DL.S-freigabe-sperren', 'stufe', '0', '0', 'DL', 'src/modules/lohn/repository.js:596', true, null, 'Dokument- (src/modules/lohn/repository.js:596), Klärungs- (src/modules/lohn/repository.js:602) und ohne-Satz-Sperre (src/modules/lohn/repository.js:608) verbieten die Freigabe eines Mitarbeiters; Sammelfreigabe gleich (src/modules/lohn/sam…'),
  ('DL.S-urlaubkuerzung-mensch', 'stufe', '2', '2', 'DL', 'src/modules/lohn/urlaubKuerzung.js:51', true, null, 'kuerzungTage = 0 ohne Entscheidung ‚anwenden‘: die App kürzt nie selbst, B5 ist nur Vorschlag; Schalter lohn:urlaub_kuerzung_entscheidung AUS sperrt die Tür (urlaubKuerzungRepository.js:20).'),
  ('DL.S-db-buero-monat-freigabe', 'stufe', '0', '0', 'DL', 'supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:806', true, null, 'Trigger buero_monat_offen (:779) und buero_freigabe_frei (:806) verweigern Büro-Stunden in geschlossenem Monat bzw. nach Lohn-Freigabe – nur auf den noch ungenutzten Tabellen (read_from lohn/buero = kv).'),
  ('DL.S-klaerung-nur-antwort', 'stufe', '0', '0', 'DL', 'supabase/migrations/20260924070000_lohnklaerung_antwort_der_einsatzleitung.sql:231', true, null, 'Ohne lohn.write darf die Einsatzleitung auf state:lohnklaerung nur genau eine offene Frage beantworten; jede andere Änderung wird serverseitig abgewiesen.'),
  ('DL.S-lohnkosten-geste', 'stufe', '4', '4', 'DL', 'src/modules/statistik/lohnkosten.js:182', true, null, 'Der automatische Dépôt state:lohnkosten wartet auf erste Geste/Ladefenster (nachLadefenster) und schreibt mit ohneGeste:true, im Team-Modus erst nach gelesenen Rechten; ein abgelehnter Dépôt wird bis Stand-/Rechtewechsel gesperrt (src/modu…'),
  ('DL.lohn_obergrenze_1', 'stufe', '1', '1', 'DL', 'supabase/migrations/20261214120200_autopilot_autonomie.sql:110', true, null, 'Ausserhalb dieses Lots, als Bezug: zwilling_autonomie_grenze setzt fuer modul lohn die Obergrenze 1; jede Lohnstufe 2-5 bleibt wirkungslos.'),
  ('DL.katalog_paie', 'stufe', '1', '1', 'DL', 'src/lib/zwilling/katalog.js:153', true, null, 'Ausserhalb dieses Lots: SCHUTZ_ABLAUF paie fuer monatsabschluss_lohn.'),
  ('DL.lohnsatz_recht', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261021225500_cpu_2110_kein_40001_mehr.sql:107', true, null, 'lohnsatz_schreiben verlangt lohn.write und lohnsatz.select der Sitzung; ohne Sitzung ''Nicht angemeldet'' (104-106): ein Server-Zwilling koennte nicht schreiben.'),
  ('DL.lohnsaetze_massenloeschung', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261031560100_r3637_u3l_kvs_lohnsaetze_geaendert_von.sql:93', true, null, 'Mehr als 20 entfernte Saetze in einer KV-Schreibung -> nichts geloescht, PKV02.'),
  ('DL.zuschlaege_recht', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261031099700_lohn_zuschlaege_bearbeiten_recht.sql:83', true, null, 'Aenderung zuschlaege/vma ohne lohn.zuschlaege_bearbeiten -> insufficient_privilege; service_role/ohne JWT ungeprueft (72).'),
  ('DL.vorschuss_entscheiden_recht', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261107152800_lohndroits_d45_vorschuss_genehmigt.sql:44', true, null, 'Vorschuss entscheiden/aendern nur mit antraege.vorschuss_entscheiden; service_role/ohne JWT frei (42).'),
  ('DL.vorschuss_vier_augen', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261111429100_s2_vorschuss_nicht_selbst.sql:110', true, null, 'Schalter antraege.vorschuss_nicht_selbst: Entscheider wird fuer eigene Vorschuesse wie ohne Recht beurteilt.'),
  ('DL.vorschuss_abzug_monat', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261111429940_vorschuss_abzug_monat_garde.sql:131', true, null, 'Schalter lohn.abzug_vorschuss_monat: Abzugssumme in geschlossenem Monat unveraenderlich.'),
  ('DL.lohnabzug_monat', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261107152900_lohndroits_d6_lohnabzug_monat_sperre.sql:86', true, null, 'Neuer/geaenderter Kraftstoff-Abzug in geschlossenem Monat -> 42501; service_role/ohne JWT frei (57).'),
  ('DL.lohnabzug_nie_automatisch', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261111429430_m2_lohnabzug_folgemonat_buchen.sql:88', true, null, 'Nur die Statusfolge vorgeschlagen -> bestaetigt wird zugelassen; die Regel ''nie automatisch'' steht nur im Kommentar (43-46), kein Code verhindert einen Server-Schreiber.'),
  ('DL.kraftstoff_konto_gutschrift', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261107152700_lohndroits_d3_kraftstoff_konto.sql:41', true, null, 'Positive Kontobewegung ohne schreiben.kraftstoff/schreiben.lohn_abzuege nur als exakte Nachreichungs-Umbuchung.'),
  ('DL.lohnfreigabe_monat', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261111420900_s_lohn_freigabe_monat_garde_schalter.sql:62', true, null, 'Schalter lohn:freigabe_monat_garde: Freigabe in geschlossenem Monat abgelehnt.'),
  ('DL.nachweis_monat', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261111429810_m2_lohn_monat_nachweis_garde_schalter.sql:77', true, null, 'Schalter lohn.monat_geschlossen_serveur: state:nachweis in geschlossenem Monat unveraenderlich.'),
  ('DL.monatslisten', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261111429820_m2_lohn_monat_azk_buero_sonderfall_garde_schalter.sql:126', true, null, 'Gleicher Schalter: azkkorrektur, azkeinstellungen, buero, lohnsonderfall in geschlossenem Monat unveraenderlich.'),
  ('DL.monatsabschluss_oeffnen', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261111429942_monatsabschluss_oeffnen_garde.sql:98', true, null, 'Schalter lohn.monatsabschluss_garde: Wiedereroeffnung nur mit Grund und Verlauf, Spur in event_log.'),
  ('DL.abrechnung_nur_lohn', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql:98', true, null, 'Schalter lohn:abrechnung_nur_lohn: Abrechnungseintrag nur mit sonder.zeit_abrechnen.'),
  ('DL.baustelle_lohnmonat', 'stufe', '3', '3', 'DL', 'supabase/migrations/20261029165400_r34_kaskade_vorschau_name_glocke.sql:93', true, null, 'Baustelle mit geschlossenem Lohnmonat wird nicht geloescht (23514).'),
  ('DL.S.lohnmonat.zu', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261118140000_lohn_monat_zu_conf2_durchfuehrung.sql:147', true, null, 'Bestaetigung/Durchfuehrung/Zuweisung/Abwesenheit eines geschlossenen Lohnmonats: 42501 (Schalter lohn:monat_zu_conf2_durchfuehrung_1118, lohn:monat_zu_antraege_1118, Standard AUS). Weitere Zeilen: supabase/migrations/20261118140500_lohn_mo…'),
  ('DL.S.lohneinstellungen.garde', 'stufe', '1', '1', 'DL', 'supabase/migrations/20261113433315_p49_lohneinstellungen.sql:122', true, null, 'Nur Recht lohn.einstellungen_pflegen (lohn, administrator; master per Ausnahme) darf Versionen anfuegen; nie aendern (supabase/migrations/20261113433315_p49_lohneinstellungen.sql:151), nie in geschlossenem Monat (supabase/migrations/202611…'),
  ('DL.S.zeitbefund.fremd', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261118150400_lohn_zb_fremd_schreiben.sql:105', true, null, 'MA darf am Zeitbefund eines Kollegen nur die Meldung (ts, quellen.praesenz, quellen.ist) aendern; sonst 42501 (Schalter lohn:zb_fremd_schreiben_1118, AUS).'),
  ('DL.S.zeitbefund.sakraSicht', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261118150200_lohn_sakra_zb_korrektur.sql:42', true, null, 'MA sieht nur eigene Zeitbefunde ganz, Team nur reduziert und nur als Sakra (150/175) (supabase/migrations/20261119130000_zb_team_nur_sakra_schalter.sql:30); Identitaet per maId unter lohn:zb_ma_id_1118 (supabase/migrations/20261118150300_l…'),
  ('DL.S.tagesbericht.lohnNieImVorrat', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261125210000_tagesbericht_vorrat.sql:209', true, null, 'Paie-Signale (4 Codes z.108 + Wortteile z.120) werden nie einem Buero-Traeger im Wochenvorrat zugeteilt, auch nicht von der Leitung (22023) und beim Lesen herausgefiltert (supabase/migrations/20261125210000_tagesbericht_vorrat.sql:559). Wi…'),
  ('DL.S.netz.paieDeckel', 'stufe', '1', '1', 'DL', 'supabase/migrations/20261202000520_netz_echt_alles.sql:626', true, null, 'Im Netz-Motor ist Paie unter der Entscheidung 02.12 auf Stufe 1 (Vorschlag), sonst 0; Trigger (supabase/migrations/20261202000520_netz_echt_alles.sql:651), Setzen (supabase/migrations/20261202000520_netz_echt_alles.sql:684) und Vorgang-Oef…'),
  ('DL.S.netz.zurueckPaie0', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261202000520_netz_echt_alles.sql:787', true, null, 'netz_steuerung_zurueck plant Paie-Zeilen auf 0 (auch supabase/migrations/20261202000520_netz_echt_alles.sql:797), unabhaengig von der Entscheidung.'),
  ('DL.S.netz.lohnBleibtLohn', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261207070500_netz_profil_teile.sql:135', true, null, 'Lohn-Schritte nur an Profil lohn oder an die geschlossene Ausnahmeliste (supabase/migrations/20261207070500_netz_profil_teile.sql:95, erweitert supabase/migrations/20261208000500_netz_teile_lohn_darf_audit.sql:52); Verteilung sperrt Lohn-E…'),
  ('DL.S.netz.zwillingPaieBlind', 'stufe', '0', '0', 'DL', 'supabase/migrations/20261202000520_netz_echt_alles.sql:916', true, null, 'Die Rohdaten fuer den Zwilling (netz_zwilling_verlauf_roh) liefern Paie nur als Zaehler, nie als Zeilen: der Zwilling kann Paie-Schritte nicht simulieren oder lernen.'),
  ('V3.netz.paie', 'stufe', '0', '0', 'vernetzung', 'src/modules/tagesbericht/netzSteuerung.js:64 · src/lib/vernetzung/stufe.js (netzDeckel) · 20261217120000 (vernetzung_stufe)', true, 'stufenGrenze, netzDeckel, vernetzung_stufe', 'Netz-Steuerung : plafond d''un élément de paie (0–5 ; 0 = Netz 0)'),
  ('V3.netz.schutz', 'stufe', '2', '2', 'vernetzung', 'src/modules/tagesbericht/netzSteuerung.js:64 · src/lib/vernetzung/stufe.js (netzDeckel) · 20261217120000 (vernetzung_stufe)', false, 'stufenGrenze, netzDeckel, vernetzung_stufe', 'Netz-Steuerung : plafond d''un élément protégé (0–5 ; 2 = Netz 1)'),
  ('V3.katalog.schutz', 'stufe', '2', '2', 'vernetzung', 'src/lib/zwilling/katalog.js:359 (niveauMax, NIVEAU_SCHUTZ_MAX)', false, 'niveauMax', 'catalogue des modèles : plafond d''un pas avec garde-fou (0–5 ; 2 = niveau 1)'),
  ('V3.zeile.lohn', 'stufe', '1', '1', 'vernetzung', '20261214120200_autopilot_autonomie.sql:111 (zwilling_autonomie_grenze, modul lohn)', true, 'zwilling_autonomie_grenze', 'Katalogzeile du module lohn'),
  ('V3.zeile.lohn_anker', 'stufe', '2', '2', 'vernetzung', '20261214120200_autopilot_autonomie.sql:113 (ancres lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen)', true, 'zwilling_autonomie_grenze', 'Katalogzeile ancrée à une règle de paie'),
  ('V3.zeile.geld', 'stufe', '3', '3', 'vernetzung', '20261214120200_autopilot_autonomie.sql:122 (domaine geld, hors autopilote)', false, 'zwilling_autonomie_grenze', 'Katalogzeile du domaine geld, clé de l''autopilote AUS')
on conflict (id) do nothing;

create or replace function public.vernetzung_schutz_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'concept:vernetzung_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select (c.value ->> 'vernetzung:schutz_regler_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;

create or replace function public.vernetzung_schutz_wert(p_id text, p_standard int)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.vernetzung_schutz_an()
    then coalesce((select case when r.wert ~ '^[0-5]$' then r.wert::int end from public.zwilling_schutz_regler r
                    where r.id = p_id and r.art = 'stufe'), p_standard)
    else p_standard end;
$$;
revoke all on function public.vernetzung_schutz_an() from public, anon, authenticated;
revoke all on function public.vernetzung_schutz_wert(text, int) from public, anon, authenticated;
grant execute on function public.vernetzung_schutz_an() to service_role;
grant execute on function public.vernetzung_schutz_wert(text, int) to service_role;

create or replace function public.zwilling_schutz_regler_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.vernetzung_schutz_an() then raise exception 'Schutz-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'art', r.art, 'standard', r.standard, 'wert', r.wert, 'quelle', r.quelle,
                  'beleg', r.beleg, 'paie', r.paie, 'leser', r.leser, 'gesetzt_am', r.gesetzt_am) order by r.quelle, r.id)
                  from public.zwilling_schutz_regler r), '[]'::jsonb),
    'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
revoke all on function public.zwilling_schutz_regler_lesen() from public, anon;
grant execute on function public.zwilling_schutz_regler_lesen() to authenticated, service_role;

create or replace function public.zwilling_schutz_regler_setzen(p_id text, p_wert int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  r record;
  g text := btrim(coalesce(p_grund, ''));
begin
  if not public.vernetzung_schutz_an() then raise exception 'Schutz-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt einen Schutz ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select * into r from public.zwilling_schutz_regler where id = p_id for update;
  if not found then raise exception 'Unbekannter Schutz' using errcode = '22023'; end if;
  if r.art <> 'stufe' then raise exception 'Diese Grenze wird nur angezeigt' using errcode = '0A000'; end if;
  if p_wert is null or p_wert < 0 or p_wert > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  update public.zwilling_schutz_regler set wert = p_wert::text, gesetzt_von = ich, gesetzt_am = now(), grund = g where id = p_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'schutz:' || p_id, jsonb_build_object('wert', r.wert), jsonb_build_object('wert', p_wert::text), g, ich, 'chefin');
  return jsonb_build_object('id', p_id, 'wert', p_wert, 'vorher', r.wert, 'standard', r.standard, 'paie', r.paie);
end;
$$;
revoke all on function public.zwilling_schutz_regler_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_schutz_regler_setzen(text, int, text) to authenticated, service_role;

-- ④ les lecteurs : corps recopiés, constantes de plafond remplacées --------------------------------------------------------
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_tx() then   -- AUTO-1214 : sous la clé, plus de plafond Geld ; paie inchangée
    case
      when k.modul = 'lohn' then public.vernetzung_schutz_wert('V3.zeile.lohn', 1)
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2)
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  else
    case
      when k.modul = 'lohn' then public.vernetzung_schutz_wert('V3.zeile.lohn', 1)
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2)
      when k.domaene = 'geld' then public.vernetzung_schutz_wert('V3.zeile.geld', 3)
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  end
    from public.zwilling_katalog k where k.id = p_id;
$$;

create or replace function public.vernetzung_stufe(p_ablauf text, p_schritt text default null, p_katalog_id text default null,
                                                   p_domaene text default null, p_ausgeloest_von text default null, p_tiefe int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_stufe int; v_quelle text; v_ohne boolean := false; v_deckel int; v_dq text;
  v_netz int; v_schutz text; v_erb jsonb;
begin
  -- 1 · le pas
  if p_schritt is not null then
    select s.stufe, s.schutz into v_netz, v_schutz from public.netz_motor_stufen s
     where s.art = 'schritt' and s.element = p_schritt and s.aktion = 'alle';
    if v_netz is not null then
      v_stufe := public.vernetzung_netz_zu_stufe(v_netz); v_ohne := v_netz = 3; v_quelle := 'schritt';
      v_deckel := case when v_schutz = 'paie' then public.vernetzung_schutz_wert('V3.netz.paie', 0) when v_schutz is not null then public.vernetzung_schutz_wert('V3.netz.schutz', 2) else 4 end; v_dq := 'schritt';
    end if;
  end if;
  -- 2 · la Katalogzeile
  if v_stufe is null and p_katalog_id is not null then
    select a.stufe into v_stufe from public.zwilling_autonomie a where a.katalog_id = p_katalog_id;
    if v_stufe is not null then v_quelle := 'katalogzeile'; end if;
  end if;
  -- 3 · l'Ablauf (Netz-Steuerung de l'Ablauf ; sa ligne propre viendra avec V4)
  if v_stufe is null and p_ablauf is not null then
    v_netz := null; v_schutz := null;
    select s.stufe, s.schutz into v_netz, v_schutz from public.netz_motor_stufen s
     where s.art = 'ablauf' and s.element = p_ablauf and s.aktion = 'alle';
    if v_netz is not null then
      v_stufe := public.vernetzung_netz_zu_stufe(v_netz); v_ohne := v_netz = 3; v_quelle := 'ablauf';
      if v_deckel is null then v_deckel := case when v_schutz = 'paie' then public.vernetzung_schutz_wert('V3.netz.paie', 0) when v_schutz is not null then public.vernetzung_schutz_wert('V3.netz.schutz', 2) else 4 end; v_dq := 'ablauf'; end if;
    end if;
  end if;
  -- 4 · la chaîne
  if v_stufe is null and p_ausgeloest_von is not null and p_tiefe < 10 and p_ausgeloest_von is distinct from p_ablauf then
    v_erb := public.vernetzung_stufe(p_ausgeloest_von, null, null, null, null, p_tiefe + 1);
    if (v_erb ->> 'quelle') not in ('domaene', 'standard') then
      v_stufe := (v_erb ->> 'stufe')::int; v_ohne := coalesce((v_erb ->> 'ohne_einspruch')::boolean, false); v_quelle := 'kette';
    end if;
  end if;
  -- 5 · le domaine (la paie n'en a pas)
  if v_stufe is null and p_domaene is not null and p_domaene <> 'lohn' then
    v_stufe := public.autopilot_stufe(p_domaene);
    if v_stufe is not null then v_quelle := 'domaene'; end if;
  end if;
  -- 6 · le défaut
  if v_stufe is null then
    v_stufe := coalesce((select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_katalog_id), 1);
    v_quelle := 'standard';
  end if;
  -- plafond
  if v_deckel is null and p_katalog_id is not null then
    v_deckel := public.zwilling_autonomie_grenze(p_katalog_id); if v_deckel is not null then v_dq := 'katalogzeile'; end if;
  end if;
  if v_deckel is null and p_domaene = 'lohn' then v_deckel := 0; v_dq := 'lohn'; end if;
  if v_deckel is null then v_deckel := 5; v_dq := 'keiner'; end if;
  return jsonb_build_object('stufe', v_stufe, 'quelle', v_quelle, 'deckel', v_deckel, 'deckel_quelle', v_dq,
    'wirksam', least(v_stufe, v_deckel), 'ohne_einspruch', v_ohne and least(v_stufe, v_deckel) >= 4);
end;
$$;
