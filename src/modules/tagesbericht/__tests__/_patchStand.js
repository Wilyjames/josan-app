// ============================================================
//  TAGESBERICHT · A10e — L'ÉTAT DES TROIS FICHIERS DU JETON (App.jsx, enteteModell.js, AuthGate.jsx).
//  Pas un banc : l'aide commune de app-kopplung.test.js (①–④ter), de erfassungs-stand.test.jsx (⑤) et de
//  todo/__tests__/tb-ersatz-bericht-tag.test.jsx (⑪).
//
//  Trois couches, posées dans cet ordre par le jeton (M8.ctrl) : A10, PUIS A12 (38c00245e8), PUIS AERSATZ
//  (docs/tagesbericht/AERSATZ-APP-PATCH.md : App.jsx l.6126 seule, ligne que ni A10 ni A12 ne touchent).
//  Deux états seulement sont admis :
//   · « offen »   : rien n'est posé — à chaque ligne nommée, l'« avant » de la PREMIÈRE couche qui la touche ;
//                   la base d'hier = le fichier vivant ;
//   · « gesetzt » : A10, A12 PUIS AERSATZ posés — la base d'hier se RECONSTRUIT en défaisant AERSATZ, A12 puis A10
//                   (chaque « après » doit être à sa ligne MOT POUR MOT, puis remplacé par son « avant »),
//                   et le fichier vivant doit être EXACTEMENT base + A10 + A12 + AERSATZ (mêmes octets).
//  Dans les deux états : le nombre de lignes (awk 'END{print NR}') et l'empreinte sha256 de la base d'hier sont
//  épinglés (bases de 34f37f969b, la veille du jeton) — une ligne changée HORS des patchs rougit ici.
//  Tout autre état (posé à moitié, A10 sans A12, A10 + A12 SANS AERSATZ, AERSATZ sans A10/A12, un fichier posé et
//  pas l'autre, une ligne changée ailleurs) : `fehler` le dit en clair, et les bancs le rendent rouge.
//  A-ersatz (25.11.2026, AX) : l'état intermédiaire « A10 + A12 sans AERSATZ » n'est PAS admis — le jeton pose les
//  trois couches et le code qui lit la ligne 6126 (TodoEcke `tagesberichtHaupt` / `onGoto`) vit dans le même arbre
//  que le doc ; aucun commit de la branche ne porte l'aide à trois couches avec App.jsx à mi-chemin.
//  C (26.11.2026, jeton M8, docs/tagesbericht/C-APP-PATCH.md) : quatrième couche, App.jsx l.6127 seule, posée sur
//  l'« après » d'A12 ; « gesetzt » = base + A10 + A12 + AERSATZ + C (clé `tagesbericht:vorrat` AUS : props non lues).
//  C2 et SIGNALE (26.11.2026, jeton M8, m3/tb-app2) : cinquième et sixième couches, App.jsx seul.
//   · C2 (docs/tagesbericht/C2-APP-PATCH.md) : l.200, 4524, 4577, aucune ligne d'une autre couche ;
//   · SIGNALE (docs/tagesbericht/SIGNALE-APP-PATCH.md) : l.6127, posée sur l'« après » de C. Le doc ne donne pas la ligne
//     entière mais UN remplacement dans la ligne (deux extraits ```js « Avant » / « Après ») : le bloc se BÂTIT ici en
//     remplaçant, dans l'« après » de C, l'extrait « avant » (présent UNE fois, sinon fehler) par l'extrait « après ».
//  « gesetzt » = base + A10 + A12 + AERSATZ + C + C2 + SIGNALE (clés entscheidungen:* et tagesbericht:signale AUS : rien) ; M9 (29.11) : HERKUNFT (HERKUNFT-APP-PATCH.md, extrait, l.6127 sur SIGNALE) ; M9 (29.11) : HINTORANGE (HINTORANGE-APP-PATCH.md, extrait, l.12201 et l.15039, une section « ## Ligne N » chacune ; aucune couche ne les touche avant : la ligne d'avant se lit sur le fichier vivant, et la base d'hier épinglée la garde) ; M9 (30.11) : B6BIS (docs/einsatzsteuerung/B6BIS-APP-PATCH.md, extrait, l.74 et l.13024, même modèle que HINTORANGE ; son doc vit sous docs/einsatzsteuerung : champ `dir`) ; L1 (30.11, nuit) : L1PLAN (L1PLAN-APP-PATCH.md, extrait, l.413, 8882 et 8908, même forme que HINTORANGE ; constat M9 B6bis b) — ordre HINTORANGE → B6BIS → L1PLAN (M9, fusion b6bis-l1-garde, 30.11 : lignes disjointes, les deux couches coexistent) ;
//  AUDIT A1 (30.11) : AUDITA1 (AUDITA1-APP-PATCH.md, extrait, l.332 et l.20067 — les Schichten de l'AntragModal par le maId, `naechsteSchichtenVon` ;
//  aucune couche ne les touche avant, même lecture que HINTORANGE).
// M9 (30.11) : KRANKOFFEN (KRANKOFFEN-APP-PATCH.md, extrait, l.404 et l.10845 : l'import en fin de l'import existant de luSchalter.js, la marque « Krankmeldung offen » dans la cellule du plan, C21) — après F2FLOTTE (lignes disjointes ; 22520 lignes gardées).
// vague 4 G2 (30.11) : G2MSGS (G2MSGS-APP-PATCH.md, extrait, l.1965 : setMsgs retient la valeur d'avant et la remet au refus final de state:msgs) — après KRANKOFFEN (ligne disjointe ; 22520 lignes gardées).
// M9 C24-2 (30.11) : GESPRAECH2 (GESPRAECH2-APP-PATCH.md, extrait, l.403 et l.13540 : l'import dans l'import existant du module abwesenheit, la ligne du Gesprächstermin du décideur sous un Gespräch accordé) — après G2MSGS (lignes disjointes ; 22520 lignes gardées).
// MOBIL-B (30.11) : MOBILB (MOBILB-APP-PATCH.md, extrait, l.110, 3154, 15314, 15690, 17001, 17588, 17626, 22062 : les hôtes du lecteur de fichiers et des icônes du plan, ZahlFeld aux montants, aria-label du 🗑 Material) — après GESPRAECH2 (lignes disjointes ; 22520 lignes gardées).
// ============================================================
import crypto from "node:crypto";
import { vorParcours } from "../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ohneReiterEmoji, reiterKomplementListe } from "../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const ROOT = process.cwd();
const lies = (...t) => vorParcours(t.join("/"), fs.readFileSync(path.join(ROOT, ...t), "utf8"));

/** Les trois fichiers : chemin, titre de leurs blocs dans les docs, lignes (awk NR) et sha256 de la base d'hier. */
export const DATEIEN = Object.freeze({
  app: { pfad: "src/legacy/App.jsx", titel: "Ligne", nr: 22520, basisSha256: "b0721caafead94d2cfe0777bc8f85bce244256435640dbeb1f2defc6ef8d9546" },   // SMART-1 (26.12, train 69) : ces deux lignes de S2 ont leur paire (WILY_MONAT_APP, _komplemente.js), l'empreinte est de nouveau celle du train 64. S5 (26.12, train 67b) : relu — deux lignes de S2 : l import de wilyMonat et le mois que « Monat » ouvre quand Wily en a nommé un ; aucune ligne du patch touchée. S5 (26.12, train 64) : relu — le dictionnaire de Wily seulement pour l'Administrator (woerterbuchDarf), le bas de la Lage après ses chiffres (NachDerLage), Wily du Team du bureau reçoit sa liste du jour (wilyBueroWelt) ; aucune ligne du patch touchée. LOTS-RESTES (26.12) : relu — une seule ligne change, setVerlaufAkteur de la session MA dit le compte réel (kontoRolle, kontoOhneAkte) ; aucune ligne du patch touchée. LOTS-RESTES (25.12, Zug 48) : relu — Wily dans son tiroir et derrière la ville, une fiche sans nom ne dit plus « undefined », Ist-Zeiten avec leur nombre, « Woche » de Kosten & Erlöse à la semaine en cours, la semaine du haut passée à Kraftstoff ; aucune ligne du patch touchée. A4 (25.12, 08:00) : relu — les lignes venues avec le train 46 (chiffre unique, Anträge, Smart, Planungsassistent) et cinq lignes de Material : la suite avant « Artikel löschen » et « Bestand ändern », clé éteinte rien ; aucune ligne d une couche touchée ; avant : K7 (25.12, 01:50) : fichier inchangé depuis c9106c1d20a ; seule la liste c2-parcours-1222/_komplemente.js a nommé 19 lignes de plus (trains 40 à 43), avec l ancienne liste l ancienne empreinte est juste ; avant : A4 (25.12, 01:20) : App.jsx inchangé ; le train 43 nomme les lots des trains 40 et 41b dans c2-parcours-1222/_komplemente.js, la base change avec eux ; avant : A4 (25.12, demande de COORD) : relu de 0e8d545357a au train 43, puis réépinglé : une centaine de lignes hors patch, remplacées sur place (22520 gardées), de lots nommés (Wily en plateforme et qui apprend, nombres qui s ouvrent, Ausfall vor Ort et motifs, deux lieux à la même heure, cartes de conflit, Scheine qui finissent) ; avant : JUMEAU-2 (24.12, oui de COORD 16:22) : réépinglé — l.4690 (go) : « Öffnen » de « Rechnung fehlt » ouvre la semaine de la carte, ligne remplacée sur place (22520 l. gardées) ; avant : RACCORD (19.12, ordre COORD) : réépinglé — R7-FIX (reprise/wochenplan-gleichzeitig-1218, aa71efdabb/c1a4d12f35/7c9d345f77, fix:wochenplan_gleichzeitig_1218 AUS = comportement d'hier) a complété 3 lignes hors patch (l.96 import, l.9892 StabilesFeld gleichzeitig, l.22457 planHinweiseMelden), 0 ajoutée (22520) ; avant : 85c0e6b5c6ec0c33c033a693c9f0c35b8fe0ab861623b4dec5745dab3e360e1d   // rot-m (11.12) : réépinglé après deux correctifs du 10.12 en prod, hors lignes du patch, lignes remplacées sur place (22520 l.) — 0bea69d248 (l.7636, gleicherName audit B2) et 4833a4d441 (l.10024, S38 boutons qui disent pourquoi) ; seules ces deux lignes diffèrent de la base d'avant (l.17071 de 544626d596 suit son doc RECHNUNGNR) ; avant f152c430…   // rot-c (10.12) : réépinglé après les deux correctifs du 10.12 en prod, hors lignes du patch — 463fb86661 (l.4 et l.1195 : toasts sans doublon, Stand relu) et 99ee1a73f5 (TDZ monatZuUngelesen, lecture déplacée) ; 22520 lignes ; avant 27a426d8…   // M3 train-1208d : réépinglé après fusion MA, LN digital (App l.14612-14664), lohn, nachtrag ; avant 936e2be0…   // M3 planung-audit-fix-1208 (08.12) : réépinglé après la fusion de m3/train-1208c — lignes de PlanEdit/Cockpit (P1, P2, B2, constats 5600-11300), 22520 l. ; avant : M3 dispo-verw-fix-1208 (08.12) : réépinglé — 6e76998ac0 POSE-1207 (l.17806) puis CE lot, lignes remplacées sur place (22520 l. gardées) : l.2155, 2159 (anwesen, 28), 5207, 5212 (tausch, 4-5), 12226, 12230, 12232 (Ersatzkette, 6-7), 17804-17805 (Konten, 17) — À RECALCULER par M3 à la fusion (MA, LN digital touchent aussi App.jsx)   // M10-P mission 21 (06.12, oui de principe M3 06:00Z) : pt 3 l.2286 ; pt 1 l.9, 1703 ; pt 2 l.9, 8194, 8200   // int15 #2 (M11, accord M3) : lignes hors patch (App l.637, 4635, 4983, 5524)   // josan-vorwarnen (05.12, GO M3) : l.115, 5218, 5683   // M12 lot 3 D9 (05.12, GO M3) : l.4735
  entete: { pfad: "src/modules/gemeinsam/enteteModell.js", titel: "enteteModell.js · ligne", nr: 58, basisSha256: "e5ffabfcb34829941664d80a08a80ba73dd91c911c238333d445352e6c957c5c" },   // int15 #2 (M11, accord M3) : lignes hors patch ; enteteModell ramené à 58 l.
  gate: { pfad: "src/AuthGate.jsx", titel: "AuthGate.jsx · ligne", nr: 1247, basisSha256: "6e55521f70041d9c590fd920d2ded1cbc6e8c3f30a20a1b91729b8b57d653715" },   // Z4 (26.12) : relu — echtzeit:tabellen_1226 (AUS : aucun canal), deux lignes complétées hors patch (l'import et `useTabellenKlingel(profile, …)` après signOut), aucune ligne ajoutée. // COORD (25.12, 22:40) : relu — e5eb61b3129, réseau faible (clé netz:letzter_stand_1225) : cinq lignes hors patch ; sans réponse du réseau, la session gardée par l appareil ouvre la dernière image, le serveur décide toujours de chaque lecture, une session refusée ou fermée n est pas reprise, l inactivité reste contrôlée ; aucun droit changé ; avant : CSS-BUERO (25.12, 08:00) : relu — pendant le démarrage, seulement le logo et « wird geladen » ; carte du jour, bandeau « Kein Netz » et textes d attente retirés ; écran réseau : un seul bouton (relire, ou « Erneut anmelden » = le même signOut local) ; ni droit ni connexion ; avant : Z3 (25.12, 05:10) : relu — f548b62a3be ajoute sur une ligne la carte du jour du Mitarbeiter pendant l image de démarrage (startKarte1225, lecture seule, clé perf:ma_start_karte_1225) ; ni droit ni connexion ; avant : K7 (25.12, 01:50) : fichier inchangé depuis c9106c1d20a ; seule la liste c2-parcours-1222/_komplemente.js a nommé 19 lignes de plus (trains 40 à 43), avec l ancienne liste l ancienne empreinte est juste ; avant : A4 (25.12, 01:20) : relu — Anmeldung sans texte d erreur (ordre du Chef), champs marqués et « Erneut anmelden », six lignes hors patch, 1247 gardées ; ni droit ni connexion   // A4 (25.12) : relu — l écran de démarrage (StartBild) reste jusqu à l app, cinq lignes hors patch, 1247 lignes gardées ; ni droit ni connexion   // A4 (24.12) : relu — 5301c5d9e73, quatre lignes hors patch : l’onglet choisi à l’Anmeldung charge déjà son écran (weltGewaehlt, appVorladen) ; ni droit ni connexion   // zug30 (24.12.) : cinq lignes relues, hors du patch : le démarrage plus léger (4062e77fdcf, codeUnterwegs) et la phrase « wartet » avant l'Anmeldung (355ec52ffa6, F2)   // h97b (23.12) : ses lignes sont nommées dans c2-parcours-1222/_komplemente.js, la base redevient celle d avant.   // P6 (23.12) : réépinglé — import et phrase de « Passwort vergessen? » (2 lignes hors patch), réunis avec K5 et K11, même nombre de lignes   // C4-ABNAHME-3 (23.12) : réépinglé — deux lignes hors patch (import karteNachholen ; `versuch` redemande app_config), même nombre de lignes   // K11 (23.12) : réépinglé — start_wiederholt_1223, deux lignes hors patch (import useStartWiederholt, son appel devant useStartWache), même nombre de lignes   // hotfix-einladung (18.12) : réépinglé — trois lignes hors patch (import ankunftTokenHash, échange verifyOtp au clic, écran recovery sans session), même nombre de lignes   // SRV2 (23.12) : josan:oeffnung_buendel_1223, deux lignes hors patch (import oeffnungVorab, son appel après faulVorladen), même nombre de lignes
});
/** Les couches, dans l'ordre de pose : nom (messages), doc de patch. */
export const SCHICHTEN = Object.freeze([
  { wer: "A10", doc: "A10-APP-PATCH.md", de: "d'A10", feld: "a10" },
  { wer: "A12", doc: "A12-APP-PATCH.md", de: "d'A12", feld: "a12" },
  { wer: "AERSATZ", doc: "AERSATZ-APP-PATCH.md", de: "d'AERSATZ", feld: "aersatz" },
  { wer: "C", doc: "C-APP-PATCH.md", de: "de C", feld: "c" },
  { wer: "C2", doc: "C2-APP-PATCH.md", de: "de C2", feld: "c2" },
  { wer: "SIGNALE", doc: "SIGNALE-APP-PATCH.md", de: "de SIGNALE", feld: "signale", extrait: true }, { wer: "HERKUNFT", doc: "HERKUNFT-APP-PATCH.md", de: "de HERKUNFT", feld: "herkunft", extrait: true }, { wer: "HINTORANGE", doc: "HINTORANGE-APP-PATCH.md", de: "de HINTORANGE", feld: "hintorange", extrait: true }, { wer: "B6BIS", doc: "B6BIS-APP-PATCH.md", dir: "einsatzsteuerung", de: "de B6BIS", feld: "b6bis", extrait: true },
  { wer: "L1PLAN", doc: "L1PLAN-APP-PATCH.md", de: "de L1PLAN", feld: "l1plan", extrait: true },   // L1 (30.11, nuit) : l.413, 8882, 8908 — l'envoi jugé aussi à la maId (constat M9 B6bis b)
  { wer: "AUDITA1", doc: "AUDITA1-APP-PATCH.md", de: "d'AUDITA1", feld: "audita1", extrait: true },   // AUDIT A1 (30.11) : l.332, 20067 — après L1PLAN (lignes disjointes)
  { wer: "F2FLOTTE", doc: "F2FLOTTE-APP-PATCH.md", de: "de F2FLOTTE", feld: "f2flotte", extrait: true },   // vague 3 F2 (30.11) : l.7746, 7754 — le plan passe la fiche du permis et la flotte à planungsKontext (C37 §5.8, C36)
  { wer: "KRANKOFFEN", doc: "KRANKOFFEN-APP-PATCH.md", de: "de KRANKOFFEN", feld: "krankoffen", extrait: true },   // M9 (30.11) : l.404 (import), 10845 (cellule du plan) — « Krankmeldung offen » sous plan:krank_offen_hinweis_1130 (C21, L5-v2)
  { wer: "G2MSGS", doc: "G2MSGS-APP-PATCH.md", de: "de G2MSGS", feld: "g2msgs", extrait: true },   // vague 4 G2 (30.11) : l.1965 — setMsgs remet la valeur d'avant quand state:msgs est refusé (« Problem melden »)
  { wer: "GESPRAECH2", doc: "GESPRAECH2-APP-PATCH.md", de: "de GESPRAECH2", feld: "gespraech2", extrait: true },   // M9 C24-2 (30.11) : l.403 (import), 13540 (ligne du décideur) — Verschieben/Absagen du Gesprächstermin sous antraege:gespraech_termin_2_1201
  { wer: "MOBILB", doc: "MOBILB-APP-PATCH.md", de: "de MOBILB", feld: "mobilb", extrait: true },   // MOBIL-B (30.11) : iPhone/Android — hôtes (fichiers, icônes du plan), ZahlFeld, aria-label ; aucune ligne de la carte du plan
  { wer: "MEINZWILLING", doc: "MEINZWILLING-APP-PATCH.md", de: "de MEINZWILLING", feld: "meinzwilling", extrait: true },
  { wer: "RECHNUNGNR", doc: "RECHNUNGNR-APP-PATCH.md", de: "de RECHNUNGNR", feld: "rechnungnr", extrait: true },
  { wer: "Z1MODULBAND", doc: "Z1MODULBAND-APP-PATCH.md", de: "de Z1MODULBAND", feld: "z1modulband", extrait: true },
  { wer: "Z1LUECKEN", doc: "Z1LUECKEN-APP-PATCH.md", de: "de Z1LUECKEN", feld: "z1luecken", extrait: true },
  { wer: "Z1R7", doc: "Z1R7-APP-PATCH.md", de: "de Z1R7", feld: "z1r7", extrait: true }, { wer: "VORSPEICHERN", doc: "VORSPEICHERN-APP-PATCH.md", de: "de VORSPEICHERN", feld: "vorspeichern", extrait: true },
  { wer: "Z1AUDIT", doc: "Z1AUDIT-APP-PATCH.md", de: "de Z1AUDIT", feld: "z1audit", extrait: true },   // Z1 audit-fix (13.12) : l.10785, 10819 (menu de fonction du Wochenplan → JosanWahl) — après Z1R7 (lignes disjointes)   // Z1 raccordement 7 (13.12) : l.266 (imports), 10947 (Einsatztabelle), 13596 (Urlaub), 19961 (Heute MA) — clé zwilling:raccord_7_1213, après Z1LUECKEN   // Z1 étapes 6 et 7 (13.12) : l.225 (imports), 5697 (Vorausblick), 6130 (vue Regler) — après Z1MODULBAND   // Z1 étape 5 (13.12) : l.80 (import), 5683 (bande Zwilling sous ZentraleBand) — clé zwilling:modul_band_1213   // M10-L (06.12, mission 21 pt 4, oui de principe M3 06:00Z) : l.17071, 17347, 17353 — après MEINZWILLING (lignes disjointes)   // Mein digitaler Zwilling (05.12, arbitrage M3 13:20Z) : l.719, 6129 — après MOBILB (lignes disjointes)
  { wer: "Z1MACHAT", doc: "Z1MACHAT-APP-PATCH.md", de: "de Z1MACHAT", feld: "z1machat", extrait: true },   // J2 (13.12) : l.21407, 21419 — l'ancien MaChat attend le verdict de state:msgs avant son toast (file hors ligne → « Gespeichert ») — après Z1AUDIT (ligne disjointe)
  { wer: "Z1KLARTEXT", doc: "Z1KLARTEXT-APP-PATCH.md", de: "de Z1KLARTEXT", feld: "z1klartext", extrait: true },   // J2 (13.12, Z1 d) : l.19765 — l'erreur du submit des Anträge (toast et fehler de la feuille) passe par fehlerKlartext — après Z1MACHAT (ligne disjointe)
  { wer: "Z1ANTRAGMODAL", doc: "Z1ANTRAGMODAL-APP-PATCH.md", de: "de Z1ANTRAGMODAL", feld: "z1antragmodal", extrait: true },   // J2 (13.12, décision Z1) : l.593 (import), 21987, 22041 — la modale Antrag nomme pour la Krankmeldung les profils que la cloche atteint — après Z1KLARTEXT (lignes disjointes)
  { wer: "N2ECRANS", doc: "N2ECRANS-APP-PATCH.md", de: "de N2ECRANS", feld: "n2ecrans", extrait: true },   // Z1 lot N2 écrans (13.12) : l.738 (import MonatFeld), 13912 (mois de LohnView) — après Z1R7 (lignes disjointes), aucune clé
  { wer: "F5B", doc: "F5B-APP-PATCH.md", de: "de F5B", feld: "f5b", extrait: true },   // Z1 F5b (13.12) : l.79 (import ZwVh) et les écrans hôtes — clé zwilling:modul_verhalten_1213, après N2ECRANS
  { wer: "Q10A11Y", doc: "Q10A11Y-APP-PATCH.md", de: "de Q10A11Y", feld: "q10a11y", extrait: true },   // Z1 lot Q10 (13.12) : 8 lignes, aria-label sur 9 boutons à icône seule — l.15349, 15385, 15898, 21441, 21444, 21445, 21459, 21768 ; après N2ECRANS (lignes disjointes ; 22520 lignes gardées)
  { wer: "Z1L202", doc: "Z1L202-APP-PATCH.md", de: "de Z1L202", feld: "z1l202", extrait: true },   // Z1 ligne 202 (13.12) : l.5839 (urlaub_wirkung devant Abwesenheiten ; l.6101 rendue, gfcockpit reste à la GfKette de HF3) — après Q10A11Y (lignes disjointes)
  { wer: "Z1WIRKUNG", doc: "Z1WIRKUNG-APP-PATCH.md", de: "de Z1WIRKUNG", feld: "z1wirkung", extrait: true },   // Z1 ligne 202 ⑤ (13.12) : l.525 (import planWirkungMerken), 2410 (updateWeek annonce le geste) — clé zwilling:plan_wirkung_1213, après Z1L202 (lignes disjointes)
  { wer: "V394", doc: "V394-APP-PATCH.md", de: "de V394", feld: "v394", extrait: true }, { wer: "ENTLASTEN", doc: "ENTLASTEN-APP-PATCH.md", de: "d'ENTLASTEN", feld: "entlasten", extrait: true }, { wer: "WOCHENPLAN1215", doc: "WOCHENPLAN1215-APP-PATCH.md", de: "de WOCHENPLAN1215", feld: "wochenplan1215", extrait: true },   // Z1 V394 ligne 394 (13.12) : l.418 (import prognoseVerlauf), 15263, 15277, 15286 (Kraftstoff), 15718 (Material) — clé zwilling:verlauf_ehrlich_1213, après Z1WIRKUNG (lignes disjointes) ; couche déclarée à la fusion
]);
/** Les lignes que chaque patch nomme, par fichier (la forme des docs, épinglée). */
export const GENANNT = Object.freeze({
  A10: { app: [717, 4037, 4041, 6127], entete: [25], gate: [54, 921] },
  A12: { app: [717, 4037, 6127], entete: [25], gate: [] },
  AERSATZ: { app: [6126], entete: [], gate: [] },
  C: { app: [6127], entete: [], gate: [] },
  C2: { app: [200, 4524, 4577], entete: [], gate: [] },
  SIGNALE: { app: [6127], entete: [], gate: [] }, HERKUNFT: { app: [6127], entete: [], gate: [] }, HINTORANGE: { app: [12201, 15039], entete: [], gate: [] }, B6BIS: { app: [74, 13024], entete: [], gate: [] },
  L1PLAN: { app: [413, 8882, 8908, 21582], entete: [], gate: [] },   // L1 v2 (30.11) : + l.21582 (cycVerf, C25)
  AUDITA1: { app: [332, 20067], entete: [], gate: [] },   // AUDIT A1 (30.11)
  F2FLOTTE: { app: [7746, 7754], entete: [], gate: [] },   // vague 3 F2 (30.11)
  KRANKOFFEN: { app: [404, 10845], entete: [], gate: [] },   // M9 (30.11) : C21, après L1PLAN
  G2MSGS: { app: [1965], entete: [], gate: [] },   // vague 4 G2 (30.11) : après KRANKOFFEN (ligne disjointe)
  GESPRAECH2: { app: [403, 13540], entete: [], gate: [] },   // M9 C24-2 (30.11) : après G2MSGS (lignes disjointes)
  MOBILB: { app: [110, 3154, 15314, 15690, 17001, 17588, 17626, 22062], entete: [], gate: [] },   // MOBIL-B (30.11) : après GESPRAECH2 (lignes disjointes)
  MEINZWILLING: { app: [719, 6129], entete: [], gate: [] },
  RECHNUNGNR: { app: [17071, 17347, 17353], entete: [], gate: [] },
  Z1MODULBAND: { app: [80, 5683], entete: [], gate: [] },
  Z1R7: { app: [266, 10947, 13596, 19961], entete: [], gate: [] }, VORSPEICHERN: { app: [265, 10948], entete: [], gate: [] },
  Z1AUDIT: { app: [10785, 10819], entete: [], gate: [] },   // Z1 audit-fix (13.12) : après Z1R7 (lignes disjointes)   // Z1 raccordement 7 (13.12) : après Z1LUECKEN (lignes disjointes)
  Z1MACHAT: { app: [21407, 21419], entete: [], gate: [] },   // J2 (13.12) : après Z1AUDIT (ligne disjointe)
  Z1KLARTEXT: { app: [19765], entete: [], gate: [] },   // J2 (13.12, Z1 d) : après Z1MACHAT (ligne disjointe)
  Z1ANTRAGMODAL: { app: [593, 21987, 22041], entete: [], gate: [] },   // J2 (13.12) : après Z1KLARTEXT (lignes disjointes)
  N2ECRANS: { app: [738, 13912], entete: [], gate: [] },   // Z1 lot N2 écrans (13.12) : après Z1R7 (lignes disjointes)
  F5B: { app: [79, 5719, 5723, 5724, 5731, 5732, 5733, 5825, 13065, 17268], entete: [], gate: [] },   // Z1 F5b (13.12) : après N2ECRANS (lignes disjointes) ; M11 groupe « app » : + l.5719 (cockpit), 5724 (plan), 5733 (bilanz), 5825 (antr), 17268 (finanzen)
  Q10A11Y: { app: [15349, 15385, 15898, 21441, 21444, 21445, 21459, 21768], entete: [], gate: [] },   // Z1 lot Q10 (13.12) : après N2ECRANS (lignes disjointes)
  Z1L202: { app: [5839], entete: [], gate: [] },   // Z1 ligne 202 (13.12) : après Q10A11Y (lignes disjointes)
  Z1WIRKUNG: { app: [525, 2410], entete: [], gate: [] },   // Z1 ligne 202 ⑤ (13.12) : après Z1L202 (lignes disjointes)
  V394: { app: [418, 15263, 15277, 15286, 15718], entete: [], gate: [] }, ENTLASTEN: { app: [523, 4686], entete: [], gate: [] }, WOCHENPLAN1215: { app: [10, 6739, 6799], entete: [], gate: [] },   // Z1 V394 (13.12) : après Z1WIRKUNG (lignes disjointes)
  Z1LUECKEN: { app: [225, 5697, 6130], entete: [], gate: [] },   // Z1 étapes 6 et 7 (13.12) : après Z1MODULBAND   // Z1 étape 5 (13.12) : après RECHNUNGNR   // M10-L (06.12) : après MEINZWILLING (lignes disjointes)   // Mein digitaler Zwilling (05.12) : après MOBILB (lignes disjointes)
});

/** awk 'END{print NR}' : une dernière ligne sans saut compte aussi. */
export const awkNR = (t) => (t === "" ? 0 : t.split("\n").length - (t.endsWith("\n") ? 1 : 0));
const sha256 = (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex");
const TITEL = { Ligne: "app", "enteteModell.js · ligne": "entete", "AuthGate.jsx · ligne": "gate" };

/** Les blocs d'un doc de patch : { datei, n, vorher, nachher } dans l'ordre du doc. */
export function bloeckeAus(doc) {
  const re = /^## (Ligne|enteteModell\.js · ligne|AuthGate\.jsx · ligne) (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/gm;
  return [...doc.matchAll(re)].map((m) => ({ datei: TITEL[m[1]], n: Number(m[2]), vorher: m[3], nachher: m[4] }));
}
/** SIGNALE : « ## Ligne N » puis deux extraits ```js (avant, après), posés DANS la ligne laissée par la couche précédente.
 *  Rend { bloecke, fehler } ; l'extrait « avant » doit être UNE fois dans la ligne de base de la couche. */
export function extraitBloecke(doc, frueher, name = "SIGNALE-APP-PATCH.md", live = null) {   // M9 (29.11, HINTORANGE) : une section « ## Ligne N » par ligne (hier : la première seule) ; `live` = les lignes vivantes d'App.jsx
  const teile = doc.split(/^(?=## Ligne \d+\n)/m).map((t) => /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/.exec(t)).filter(Boolean);
  if (!teile.length) return { bloecke: [], fehler: [name + " : ni « ## Ligne N » ni les deux extraits ```js"] };
  const bloecke = [], fehler = [];
  for (const [, nr, vor, nach] of teile) { const n = Number(nr), z = live ? live[n - 1] : undefined;   // ligne qu'aucune couche précédente ne touche : son « avant » est la ligne vivante (non posée), ou la ligne vivante où l'on défait l'extrait (posée)
    const unter = frueher(n) ?? (z == null ? null : z.split(vor).length === 2 ? z : z.split(nach).length === 2 ? z.replace(nach, vor) : null);
    if (unter == null) { fehler.push(z == null ? `${name} : la ligne ${n} n'est l'« après » d'aucune couche précédente` : `${name} : la ligne ${n} ne porte ni l'extrait « avant » ni l'extrait « après » (une fois)`); continue; }
    const fois = unter.split(vor).length - 1; if (fois !== 1) { fehler.push(`${name} : l'extrait « avant » est ${fois} fois dans la ligne ${n} (une seule attendue)`); continue; }
    bloecke.push({ datei: "app", n, vorher: unter, nachher: unter.replace(vor, nach), extrait: { vor, nach } }); }
  return { bloecke, fehler }; }
/** Remplacer des lignes (une pour une), en exigeant l'état d'arrivée de chacune : rend { zeilen, fehler }. */
function ersetzen(zeilen, bloecke, von, nach, wer, pfad) {
  const w = zeilen.slice();
  const fehler = [];
  for (const b of bloecke) {
    if (w[b.n - 1] !== b[von]) fehler.push(`${pfad}:${b.n} n'est pas l'« ${von === "vorher" ? "avant" : "après"} » ${wer} mot pour mot`);
    else w[b.n - 1] = b[nach];
  }
  return { zeilen: w, fehler };
}

/** L'état des trois fichiers, la base d'hier reconstruite, et la liste des fehler (vide = un des deux états admis). */
/** Calculé UNE fois par fichier de banc (23.12) : la même lecture prenait 5 s et se refaisait à chaque appel. Chaque appel reçoit sa copie. */
let gerechnet = null;
export function patchStand() { gerechnet = gerechnet || patchStandRechnen(); return structuredClone(gerechnet); }
function patchStandRechnen() {
  const fehler = [];
  let appLive = null; const appZeilen = () => (appLive = appLive || ohneReiterEmoji(lies(...DATEIEN.app.pfad.split("/")), DATEIEN.app.pfad).split("\n"));   // 23.12 : App.jsx se relit une fois, pas une fois par couche (25 s → 5 s)
  const B = {};
  for (const s of SCHICHTEN) {
    if (!s.extrait) { B[s.wer] = bloeckeAus(lies("docs", "tagesbericht", s.doc)); continue; }
    const k = SCHICHTEN.indexOf(s);
    const frueher = (n) => { for (const t of SCHICHTEN.slice(0, k).reverse()) { const b = (B[t.wer] || []).find((x) => x.datei === "app" && x.n === n); if (b) return b.nachher; } return null; };
    const r = extraitBloecke(lies("docs", s.dir || "tagesbericht", s.doc), frueher, s.doc, appZeilen());   // M9 B6bis-2 (30.11) : le doc de la couche sous docs/<dir> (hier : docs/tagesbericht seul)
    B[s.wer] = r.bloecke; fehler.push(...r.fehler);
  }
  for (const s of SCHICHTEN) {
    if (s.extrait) { const n = B[s.wer].map((b) => b.n); if (JSON.stringify(n) !== JSON.stringify(GENANNT[s.wer].app)) fehler.push(`${s.doc} : lignes de ${DATEIEN.app.pfad} ${JSON.stringify(n)} au lieu de ${JSON.stringify(GENANNT[s.wer].app)}`); continue; }   // M9 (HINTORANGE) : les extraits aussi nomment leurs lignes
    const avant = (lies("docs", "tagesbericht", s.doc).match(/^#### avant$/gm) || []).length;
    if (avant !== B[s.wer].length) fehler.push(`${s.doc} : ${avant} « avant » pour ${B[s.wer].length} blocs lus — un bloc mal formé`);
    for (const id of Object.keys(DATEIEN)) {
      const n = B[s.wer].filter((b) => b.datei === id).map((b) => b.n);
      if (JSON.stringify(n) !== JSON.stringify(GENANNT[s.wer][id])) fehler.push(`${s.doc} : lignes de ${DATEIEN[id].pfad} ${JSON.stringify(n)} au lieu de ${JSON.stringify(GENANNT[s.wer][id])}`);
    }
  }
  // chaque couche se pose sur la précédente : à une ligne déjà touchée, son « avant » est l'« après » de la dernière couche, mot pour mot
  SCHICHTEN.forEach((s, k) => {
    for (const b of B[s.wer]) {
      const frueher = SCHICHTEN.slice(0, k).map((t) => B[t.wer].find((x) => x.datei === b.datei && x.n === b.n)).filter(Boolean);
      const letzte = frueher[frueher.length - 1];
      if (s.wer === "A12" && !letzte) fehler.push(`A12 ${DATEIEN[b.datei].pfad}:${b.n} : l'« avant » n'est pas l'« après » d'A10 mot pour mot`);
      else if (letzte && letzte.nachher !== b.vorher) fehler.push(`${s.wer} ${DATEIEN[b.datei].pfad}:${b.n} : l'« avant » n'est pas l'« après » de la couche précédente mot pour mot`);
    }
  });
  const dateien = {};
  for (const [id, d] of Object.entries(DATEIEN)) {
    // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12) : la couche la plus récente, défaite d'abord — ses compléments
    // nommés (liste fermée c2-reiter-emoji-1222/_komplemente.js, sinon l'aide lève) ; tout le reste se lit comme avant.
    const live = ohneReiterEmoji(lies(...d.pfad.split("/")), d.pfad);
    const liveZeilen = live.split("\n");
    const plan = SCHICHTEN.map((s) => ({ ...s, bloecke: B[s.wer].filter((b) => b.datei === id) }));
    const nr = awkNR(live);
    if (nr !== d.nr) fehler.push(`${d.pfad} : ${nr} lignes (awk NR) au lieu de ${d.nr} — une insertion ou un retrait, pas un remplacement`);
    const genannt = [...new Set(plan.flatMap((p) => p.bloecke.map((b) => b.n)))].sort((x, y) => x - y);
    /** les couches qui touchent la ligne n, dans l'ordre de pose */
    const an = (n) => plan.map((p) => ({ p, b: p.bloecke.find((b) => b.n === n) })).filter((x) => x.b);
    const wie = (z, n) => {   // ce qu'est une ligne nommée, pour le message
      const c = an(n);
      if (c.length && z === c[0].b.vorher) return `avant ${c[0].p.de}`;
      for (let k = c.length - 1; k >= 0; k--)
        if (z === c[k].b.nachher) return k === c.length - 1 ? `après ${c[k].p.de}` : `après ${c[k].p.de} (${c[k + 1].p.wer} non posé)`;
      return "AUCUN des textes du patch";
    };
    let zustand, basisZeilen = null;
    if (genannt.every((n) => liveZeilen[n - 1] === an(n)[0].b.vorher)) { zustand = "offen"; basisZeilen = liveZeilen.slice(); }
    else {
      let w = liveZeilen, f = [];
      for (const p of [...plan].reverse()) { const r = ersetzen(w, [...p.bloecke].reverse(), "nachher", "vorher", p.de, d.pfad); w = r.zeilen; f.push(...r.fehler); }
      if (!f.length) { zustand = "gesetzt"; basisZeilen = w; }
      else {
        zustand = "anders";
        fehler.push(`${d.pfad} : ${((o) => (o.length ? o.join(", ") + " non posée — " : ""))(plan.filter((p) => p.bloecke.length && p.bloecke.every((b) => liveZeilen[b.n - 1] === b.vorher && an(b.n).at(-1).p === p)).map((p) => p.wer))}ni « offen » ni « gesetzt » (A10, A12, AERSATZ, C, C2, SIGNALE, HERKUNFT, HINTORANGE, B6BIS, L1PLAN, AUDITA1, F2FLOTTE, KRANKOFFEN, G2MSGS, GESPRAECH2 puis MOBILB) — ${genannt.map((k) => `l.${k} = ${wie(liveZeilen[k - 1], k)}`).join(" ; ")}`);
      }
    }
    const basis = basisZeilen ? basisZeilen.join("\n") : null;
    if (basis !== null && sha256(basis) !== d.basisSha256)
      fehler.push(`${d.pfad} : la base d'hier reconstruite a l'empreinte ${sha256(basis)} au lieu de ${d.basisSha256} — une ligne a changé HORS des lignes du patch ; la relire, puis réépingler DATEIEN dans _patchStand.js en disant pourquoi`);
    if (zustand === "gesetzt") {
      // aller : base + A10 + A12 + AERSATZ + C + C2 + SIGNALE + HERKUNFT + HINTORANGE + B6BIS + L1PLAN + AUDITA1 + F2FLOTTE + KRANKOFFEN + G2MSGS + GESPRAECH2 + MOBILB = le fichier vivant, aux octets près ; seules les lignes nommées diffèrent
      let w = basisZeilen;
      for (const p of plan) { const r = ersetzen(w, p.bloecke, "vorher", "nachher", p.de, d.pfad); w = r.zeilen; fehler.push(...r.fehler); }
      if (w.join("\n") !== live) fehler.push(`${d.pfad} : base + A10 + A12 + AERSATZ + C + C2 + SIGNALE + HERKUNFT + HINTORANGE + B6BIS + L1PLAN + AUDITA1 + F2FLOTTE + KRANKOFFEN + G2MSGS + GESPRAECH2 + MOBILB n'est pas le fichier vivant aux octets près`);
      const diff = basisZeilen.map((z, i) => (z === liveZeilen[i] ? null : i + 1)).filter(Boolean);
      if (basisZeilen.length !== liveZeilen.length || JSON.stringify(diff) !== JSON.stringify(genannt))
        fehler.push(`${d.pfad} : base et fichier vivant diffèrent aux lignes ${JSON.stringify(diff)} au lieu de ${JSON.stringify(genannt)}`);
    }
    dateien[id] = { pfad: d.pfad, live, liveZeilen, basis: basis ?? live, basisZeilen: basisZeilen ?? liveZeilen, zustand,
      ...Object.fromEntries(plan.map((p) => [p.feld, p.bloecke])) };
  }
  const zustaende = [...new Set(Object.values(dateien).map((x) => x.zustand))];
  if (zustaende.length !== 1) fehler.push(`état PARTIEL : ${Object.values(dateien).map((x) => `${x.pfad} = ${x.zustand}`).join(", ")} — les trois fichiers se posent ensemble (A10, A12, AERSATZ, C, C2, SIGNALE, HERKUNFT, HINTORANGE, B6BIS, L1PLAN, AUDITA1, F2FLOTTE, KRANKOFFEN, G2MSGS, GESPRAECH2 puis MOBILB) ou pas du tout`);
  const zustand = zustaende.length === 1 && zustaende[0] !== "anders" ? zustaende[0] : "anders";
  return { zustand, fehler, A10: B.A10, A12: B.A12, AERSATZ: B.AERSATZ, C: B.C, C2: B.C2, SIGNALE: B.SIGNALE, HERKUNFT: B.HERKUNFT, HINTORANGE: B.HINTORANGE, B6BIS: B.B6BIS, L1PLAN: B.L1PLAN, AUDITA1: B.AUDITA1, F2FLOTTE: B.F2FLOTTE, KRANKOFFEN: B.KRANKOFFEN, G2MSGS: B.G2MSGS, GESPRAECH2: B.GESPRAECH2, MOBILB: B.MOBILB, MEINZWILLING: B.MEINZWILLING, RECHNUNGNR: B.RECHNUNGNR, dateien };   // vague 3 F2 : + F2FLOTTE après AUDITA1   // M9 B6bis-2 (30.11) : + B6BIS ; L1 (30.11) : + L1PLAN
}
