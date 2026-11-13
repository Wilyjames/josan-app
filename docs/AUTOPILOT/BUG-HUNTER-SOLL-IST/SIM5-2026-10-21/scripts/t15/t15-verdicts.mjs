// T15 · Écrit les verdicts au gabarit du contrat (crosscuts + numeric_oracles).
// Aucune mesure ici : ce script ne fait que METTRE EN FORME ce que les relevés
// sous evidence/t15-* ont établi. Toute valeur vient de ces relevés.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const RUN = join(import.meta.dirname, "..", "..");
const OUT = join(RUN, "REMESURE-25-10", "TRANSVERSAUX-ORACLES");
mkdirSync(OUT, { recursive: true });

const COMMUN = {
  application_sha: "index-C6paDQ0l.js",
  environment: "https://josan-app-staging.josan-cockpit.workers.dev",
  executed_by: "lot t15 (mesure transversaux + oracles), 25.10.2026",
  proof_level: "BROWSER_STAGING",
};

// ---------- ① LES 15 TRANSVERSAUX ----------
const T = [
  { id: "X01-GOOD-ACTOR", status: "PASS", actual: true,
    scope: "p-rolle-master sur /verlauf et son export CSV ; actes RÉELS déjà posés dans le monde : Material ausgegeben (22.10 23:50 et 23:51, p-rolle-material, Baustelle « Musterstadt B - imprévus », empfänger Cem Muster/Daria Muster) et Fuhrpark Zuordnungszeitraum bearbeitet (21.10 23:59, p-rolle-fuhrpark, Cem Muster). Relecture dans une page NEUVE (contexte neuf + navigation), donc après rechargement complet.",
    befund: "Le piège n°159 n'est PAS reproduit : acteur et rôle occupent deux champs SÉPARÉS. Person « P Rolle Material » + p-rolle-material@josan-test.invalid, Rolle « Materialwirtschaft » à côté ; dans le CSV la colonne Person porte l'ADRESSE du compte, jamais un mot de la matrice des rôles. Chaque acte a été posé par le rôle de son propre domaine (material→Material, fuhrpark→Fuhrpark). Une personne réelle est nommée correctement : « Wilfried R » + ma-4@example.invalid, Rolle « Verwaltung ».",
    reserve: "Aucun geste NEUF n'a été joué par ce lot (mesure seulement) : la preuve porte sur des actes déjà présents, relus, non sur un acte provoqué ici.",
    evidence: ["evidence/t15-verlauf-export/", "evidence/t15-verlauf-export/Verlauf_2026-10-25_teilweise-5-von-613.csv"] },

  { id: "X02-WRONG-ACTOR", status: "NOT_RUN", actual: false,
    scope: "Sous-cas (c) MESURÉ ICI : p-rolle-kraftstoff (Fuhrpark en lecture seule, jamais lohn.select ni lohnsatz.select) ouvre /lohnmonat, /loehne et /lohn.",
    befund: "Sous-cas (c), AUCUNE FUITE : les trois écrans sont rabattus sur /lage, chacun nommant son motif ET le profil — « Lohn-Monat — Diese Ansicht ist für dein Profil nicht freigegeben (Kraftstoff) », idem pour Stundenlöhne et Lohnabrechnungen. Au réseau, 5 lectures des clés de paie (state:lohnsaetze, state:lohn, state:lohnabschluss, state:lohnkonditionen, state:lohnkonfig) rendent toutes 0 LIGNE. Zéro euro lu à l'écran, zéro ligne de tableau. Ceci RÉPOND au reproche de COUVERTURE-25-10 (le sous-cas (c) ne reposait plus que sur une preuve du 21.10 non redémontrée) : il est redémontré le 25.10 sur le build servi.",
    nuance: "La serrure répond 200 AVEC UN CORPS VIDE, pas 403 : elle FILTRE LES LIGNES, elle ne refuse pas la requête. Aucune fuite mesurée, mais le refus n'est pas un refus de transport — à savoir pour qui juge la couche 4.",
    reserve: "La cellule RESTE OUVERTE : le sous-cas (a) « refus AVANT écriture réelle » exige de TENTER une écriture. Ce lot mesure seulement (consigne de mission) et n'a donc pas joué (a). Sous-cas (b) déjà PASS par S3.",
    evidence: ["evidence/t15-x02/"] },

  { id: "X04-CLOSED-MONTH", status: "NOT_RUN", actual: false,
    scope: "p-rolle-master sur /monat (LECTURE SEULE : ni « Monat schließen », ni « Monat wieder öffnen », ni « Reset » n'a été cliqué).",
    befund: "Mesuré, et c'est un APPORT sur la moitié « motif et version » qui restait ouverte : octobre 2026 est « ✓ GESCHLOSSEN · LOHNBUCHHALTUNG » (le rôle qui a fermé est NOMMÉ), septembre 2026 est fermé aussi, novembre 2026 est OFFEN. La réouverture est une voie TRACÉE et MOTIVÉE : « 5 Einträge im Verlauf · zuletzt geöffnet: „BE2609 · bloc BE · lot lohn-4 · 2026-10-07 — Nachweis der Funktion an der Oberfläche (VT2609) — Monat 2026-10 wieder geöffnet“ ». La fermeture déclare ce qui restait ouvert (« ⚠ Beim Schließen waren noch 254 Punkte offen ») et le reset annonce sa sauvegarde préalable.",
    reserve: "La cellule RESTE OUVERTE pour deux raisons nommées : (1) la moitié « acte interdit sur mois fermé REFUSÉ » exige de TENTER l'acte interdit — une écriture, hors mandat de ce lot ; (2) le sous-cas Material signalé par S4B (aucune garde monatsWache trouvée dans material/logic.js) n'est pas tranchable sans cette tentative. Côté Lohn, le monde ne fournit de toute façon aucune Schicht dans un mois fermé (0 Einsatz) sur quoi tenter l'acte.",
    evidence: ["evidence/t15-transv-b/"] },

  { id: "X05-MISSING-REASON", status: "NOT_RUN", actual: false,
    scope: "Non joué.", befund: null,
    reserve: "Le geste du contrat est une MUTATION soumise sans motif, dont la réussite éventuelle EST l'écriture qu'on cherche à interdire. Hors mandat « mesure seulement » de ce lot. À router vers S1 (comptes master/chefin/teamleiter/einsatzleiter/verwaltung), portes oeffnen/schliessen de abschluss/repository.js — recette RECETTES-TRANSVERSAUX.md §X05.",
    evidence: [] },

  { id: "X06-CAS", status: "NOT_RUN", actual: false,
    scope: "Non joué.", befund: null,
    reserve: "Le geste exige DEUX auteurs écrivant la même version (compare-and-swap au grain du planning) : deux écritures concurrentes. Hors mandat de ce lot, et incompatible avec « un compte = une session navigateur à la fois » sans coordination de deux sessions. À router vers S1 — recette §X06.",
    evidence: [] },

  { id: "X07-DOUBLE-CLICK", status: "NOT_RUN", actual: false,
    scope: "Non joué.", befund: null,
    reserve: "Le geste est un double clic sur une porte qui PAIE/COÛTE/STOCKE : s'il est défectueux, il crée deux paiements réels dans un monde partagé par douze lignes. Hors mandat de ce lot. À router vers S1, porte kraftstoff/repository.js:548-560 — recette §X07. Note : S1C a déjà relevé en annexe (S063-M04) « aucune déduplication au double clic », piste à vérifier ici.",
    evidence: [] },

  { id: "X08-IDEMPOTENCE", status: "NOT_RUN", actual: false,
    scope: "Non joué.", befund: null,
    reserve: "Le geste rejoue la même commande/clé : deuxième écriture par construction. Hors mandat de ce lot. À router vers S1 — recette §X08.",
    evidence: [] },

  { id: "X09-AUDIT", status: "PASS", actual: true,
    scope: "p-rolle-master sur /verlauf (601+ entrées vives, 18096 en archive, « Nur Lesen: ein Verlauf wird nie korrigiert ») et sur son export CSV réel ; vérifié sur un acte SIM5 RÉEL (22.10.2026 23:51, Material ausgegeben, Baustelle « Musterstadt B - imprévus »).",
    befund: "Les CINQ éléments que le contrat exige sont présents, en colonnes DISTINCTES, à l'écran comme dans l'export : \"Zeitpunkt\";\"Bereich\";\"Aktion\";\"Person\";\"Rolle\";\"Vorher\";\"Nachher\";\"Grund\";\"Bezug\";\"Richtigstellung\". Sur l'acte SIM5 mesuré — auteur : Person + Rolle séparés ; date : 22.10.2026 23:51 ; objet : Bezug complet (artikel MAT-DUR-01, artikelId, menge 1, baustelle, empfaenger Daria Muster, empfaengerId) ; ancien/nouvel état : Vorher « — » → Nachher « MAT-DUR-01 · 1 Stück » ; motif : Grund « SIM5 ch.14 créneau #6 ».",
    evidence: ["evidence/t15-verlauf-export/", "evidence/t15-verlauf-export/Verlauf_2026-10-25_teilweise-5-von-613.csv"] },

  { id: "X10-NOTIFICATION", status: "NOT_RUN", actual: false,
    scope: "p-rolle-master sur /verlauf (entrées « notifications ») et /msgs/kw45-2026.",
    befund: "Moitié POSITIVE mesurée, sur un acte SIM5 réel et par recoupement de deux entrées : la notification du 22.10 23:50 porte en Bezug « material-uebernommen:2326aa26-…:musterstadt-b---imprévus:ma:8k3zlj4 » — et l'entrée Material de la même minute nomme « empfaenger: Cem Muster · empfaengerId: 8k3zlj4 ». Le destinataire de la cloche est donc exactement le preneur du matériel, et l'objet est le bon (« → Material übernommen »). /msgs/kw45-2026 est cohérent avec le monde : « Diese Woche ist niemand eingeplant — es gibt noch keinen Faden ».",
    reserve: "La cellule RESTE OUVERTE : la moitié NÉGATIVE du contrat — « aucun envoi à un autre MA, ni notification de succès SUR ÉCHEC » — exige de PROVOQUER un échec d'écriture, hors mandat de ce lot. À router vers S1 — recette §X10.",
    evidence: ["evidence/t15-verlauf-export/", "evidence/t15-transv-b/"] },

  { id: "X11-RETURN", status: "NOT_RUN", actual: false,
    scope: "Non joué.", befund: null,
    reserve: "Le geste est une reprise/annulation (révoquer un congé, annuler une mission) : écriture, puis écriture compensatoire. Hors mandat de ce lot. À router vers S1 — recette §X11, cinq conditions explicites.",
    evidence: [] },

  { id: "X13-OFFLINE", status: "NOT_RUN", actual: false,
    scope: "Non joué.", befund: null,
    reserve: "Le geste exige une ÉCRITURE INTERROMPUE puis reprise (file d'attente locale) : l'objet de la mesure est une écriture. Hors mandat de ce lot. À router vers S1 — recette §X13.",
    evidence: [] },

  { id: "X14-ACCOUNT", status: "PASS", actual: true,
    scope: "p-sim5-m01 (Alice Muster) PUIS p-sim5-m02 (Benoit Muster), une session à la fois — le contexte du premier est FERMÉ avant l'ouverture du second. Cinq écrans lus par compte : /ma/heute (accueil), /ma/plan, /ma/dokumente, /ma/lohn, /ma/material.",
    befund: "Aucune fuite d'un propriétaire vers l'autre. Dans la session de p-sim5-m01, les cinq écrans nomment Alice Muster et AUCUNE des quatre autres identités SIM5 ; dans celle de p-sim5-m02, ils nomment Benoit Muster et aucune autre. Les comptes MA de la campagne existent donc bien (S002 posée) et chacun arrive sur son propre /ma/heute.",
    evidence: ["evidence/t15-x14/"] },

  { id: "X17-EXPORT", status: "PASS", actual: true,
    scope: "p-rolle-master ; TROIS exports réellement téléchargés puis ouverts et analysés : Verlauf_2026-10-25_teilweise-5-von-613.csv (1777 o, 7 lignes), Josan_Lohn-Grundlage_2026-10.csv (1635 o, 17 lignes), Josan_DATEV_Lohn-Grundlage_2026-10.csv (4029 o, 42 lignes).",
    befund: "Les six dimensions du contrat sont contrôlées sur fichier ouvert. IDENTITÉ : colonne Person portant l'adresse du compte (Verlauf) ; Name + Personalnummer « P-VT2609-M06 » (DATEV). PÉRIODE : Zeitpunkt par ligne et date au nom du fichier (Verlauf) ; colonne Monat « 2026-10 » (DATEV). LIGNES : comptées et concordantes. MONTANTS : Grundlohn, Zuschlaege, AbwesenheitBezahlt, Brutto (Lohn) ; Lohnart codée (1000 Grundlohn, 1002 Krank, 1003 Urlaub) avec Stunden et Betrag (DATEV). VERSION : MonatStatus « geschlossen » + MonatAbschlussBrutto 9897.60 + MonatAbweichung 0.00 + MonatAbschlussAuszahlung 8430.60 — l'export porte l'instantané de clôture ET l'écart courant à cet instantané. PÉRIMÈTRE : point fort — l'export du Verlauf DÉCLARE son propre périmètre dans son nom ET dans sa première ligne (« teilweise — 5 von 613 Einträgen ») : un export filtré ne se fait pas passer pour un export complet.",
    reserve: "Portée : les exports d'argent lisibles sont ceux d'OCTOBRE 2026 (identités VT2609). Aucune des cinq identités SIM5 n'y paraît, parce que le mois financier de la fixture (2026-11) ne porte aucun Einsatz — l'export du mois SIM5 serait vide. Le mécanisme d'export est donc prouvé ; il ne l'est pas SUR les nombres de la fixture.",
    evidence: ["evidence/t15-transv-b/", "evidence/t15-verlauf-export/"] },

  { id: "X19-ORIGIN", status: "PASS", actual: true,
    scope: "p-rolle-master sur /defizit (Wirtschaft), Baustelle VT2609-B06 Nürnberg, et sur /rentab (25 Baustellen, octobre 2026).",
    befund: "Les quatre distinctions du contrat sont tenues à l'écran. (1) MÊME SOURCE COMPTÉE UNE SEULE FOIS : l'app SIGNALE elle-même le doublon au lieu de l'additionner en silence — « DOPPELT? frei/kraftstoff · 250,00 € zweimal im selben Monat auf VT2609-B06 ( + kraftstoff_anfrage) — doppelt? », et 15 alarmes du même genre sur /rentab. (2) FORFAIT distingué : colonne « PAUSCHAL-UMLAGE » séparée de « SONSTIGE » sur /rentab. (3) PROPOSITION vs COÛT RÉEL : les Erlöse sont en TROIS étages explicites — « fakturiert » / « eingegangen » / « Erbracht, noch nicht fakturiert : nicht gemessen ». (4) ALLOCATION : le poste nomme sa source (kraftstoff_anfrage, material_ausgabe) et un montant inconnu est EXCLU du total — « Betrag unbekannt — zählt nicht in die Deckung » ; « 11599,21 € der Lücke sind durch nichts erklärt ». L'app refuse en outre de comparer sans base : « Nenner unbekannt (je Einsatztag) — ohne belastbare Basis wird hier nichts verglichen ».",
    reserve: "Portée : mesuré sur les Baustellen VT2609, seules à porter des positions de coût. Les trois Baustellen Musterstadt A/B/C existent au plan mais ne portent AUCUNE position de coût (personne n'y est affecté), donc le mécanisme n'a pas pu être exercé sur le ledger SIM5 lui-même.",
    evidence: ["evidence/t15-transv-b/", "evidence/t15-ecrans/"] },

  { id: "X20-MANUAL", status: "PASS", actual: true,
    scope: "p-rolle-master sur /defizit (Wirtschaft), Baustelle VT2609-B06 Nürnberg.",
    befund: "L'app refuse explicitement, en mots, de faire passer une pièce interne pour un fait externe — relevé verbatim. (a) Pièce ≠ fait bancaire : « „Fakturiert“ ist, was die Rechnung sagt. „Eingegangen“ ist, was auf dem Konto steht. Beides ist selten dasselbe. » (b) Non mesuré ≠ zéro : « Erbracht, noch nicht fakturiert : nicht gemessen ». (c) Un calcul n'est pas un fait établi : « Defizit vermutet — Rechnerisch -11599,21 € — aber das Bild ist nicht vollständig. Erst wenn die oben genannten Lücken geschlossen sind, ist es ein bestätigtes Defizit. » (d) Sans pièce nommée, rien n'est prouvé : « HYPOTHESE — Kein benannter Beleg — ohne Quelle bleibt es eine Vermutung ». (e) Une simulation n'écrit rien : « Szenario — es wird nichts gebucht: kein Lohn, keine Rechnung, keine Kostenposition. » (f) L'écran déclare sa propre complétude : « 58 % Datenbild unzureichend ».",
    evidence: ["evidence/t15-transv-b/"] },
];

// ---------- ② LES 53 ORACLES ----------
const FAMILLES = [
  { cle: "A-SANS-EINSATZ", ids: ["SHIFT-GROSS-M01","SHIFT-GROSS-M02","SHIFT-GROSS-M03","SHIFT-GROSS-M04","SHIFT-GROSS-M05","UP-M03","BUERO-M05","PAID-MINUTES","GROSS-ALL","MONTH-GROSS-M01","MONTH-GROSS-M02","MONTH-GROSS-M03","MONTH-GROSS-M04","MONTH-GROSS-M05"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /plan/kw45-2026 (la semaine financière de la fixture, KW 45 · 02.11-08.11.26), /monat et /lohnmonat avancés sur NOVEMBER 2026 (dernier mois porteur de données : le bouton « › » y est désactivé).",
    motif: "AUCUN EINSATZ À LIRE. Les créneaux de la fixture EXISTENT au plan (Musterstadt A/B/C, 08:00-16:30 au 2026-11-02) mais PERSONNE n'y est affecté : « Noch niemand eingeplant », « SA offen », « SI offen », « ⛔ 38 Schichten unvollständig », « ✓ 0/0 bestätigt · 0:00 h », « 0:00 h geplant · Lohn ≈ 0,00 € ». /monat NOVEMBER 2026 : 0 EINSÄTZE, 0:00 NETTO-STUNDEN, 0,00 € LOHNSUMME, 0 AKTIVE MITARBEITER, MITARBEITER (0). /lohnmonat NOVEMBER 2026 : parmi les cinq, seuls Cem Muster (ABW. BEZ. 152,00 €) et Daria Muster (0,00 €) paraissent — Alice Muster, Benoit Muster et Elena Beispiel sont absents ; Summe = 0 Einsätze, 0:00, Grundlohn 0,00 €. Le brut affiché ne vient que d'ABSENCES PAYÉES, jamais d'une Schicht. Cause amont nommée : S028 (affectation du personnel) non posée.",
    piege: "Ne PAS prendre « Cem Muster ABW. BEZ. 152,00 € » pour SHIFT-GROSS-M02 (soll 15200 c = 152,00 €) : la coïncidence des chiffres est fortuite — c'est une absence payée de M03, pas le brut d'une Schicht de M02, et le soll de M03 est 16800." },

  { cle: "B-SANS-LIGNE-BAUSTELLE", ids: ["WAGES-A","COST-A","REVENUE-A","RESULT-A","WAGES-B","COST-B","REVENUE-B","RESULT-B","WAGES-C","COST-C","REVENUE-C","RESULT-C","OTHER-COSTS","PROJECT-COST","PROJECT-REVENUE","PROJECT-RESULT","COMPANY-COST","COMPANY-RESULT"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /rentab, granularité « Monat », avancé sur NOVEMBER 2026 ; puis /finanzen et /defizit.",
    motif: "AUCUNE LIGNE zeilen[\"A\"|\"B\"|\"C\"] À LIRE. /rentab en novembre 2026 liste 11 Baustellen, AUCUNE n'est Musterstadt A/B/C (en octobre : 25 Baustellen, aucune non plus). Une Baustelle sans Einsatz n'entre pas dans la liste de la période : les trois Musterstadt existent au plan mais ne portent ni heure, ni lohn, ni erlös, donc rentabilitaetJeBaustelle n'offre à l'écran aucune ligne A/B/C. Côté recettes, /finanzen affiche en refus « 🚫 BEZAHLT, ABER KEINER BAUSTELLE ZUGEORDNET (8) — diese Beträge zählen NIRGENDWO », chacune « keine passende Schicht gefunden » : les factures existent mais ne se rattachent à aucune Schicht, faute d'Einsatz. Même cause amont que la famille A : S028 non posée." },

  { cle: "C-EXTENSION", ids: ["C-EXTRA-REVENUE","C-EXTRA-COST","C-FINAL-COST","C-FINAL-REVENUE","C-FINAL-RESULT","COMPANY-FINAL-COST","COMPANY-FINAL-REVENUE","COMPANY-FINAL-RESULT","C-PROFIT-DELTA","FINAL-MONTH-GROSS-M05","FINAL-GROSS-ALL","FINAL-PAID-MINUTES"],
    status: "BLOCKED_ENV",
    scope: "Mêmes écrans que les familles A et B (le checkpoint C-EXTENSION se lit comme BASE + Nachtrag C).",
    motif: "BLOQUÉ EN AMONT, DEUX FOIS. Chaque oracle de ce checkpoint est une DIFFÉRENCE ou un TOTAL calculé sur BASE (C-EXTRA-* = valeur(BASE+Nachtrag C) − valeur(BASE)) : il exige que BASE soit lisible, or BASE ne l'est pas (familles A et B). De plus le Nachtrag C lui-même n'est pas posé : aucune ligne C n'existe sur /rentab, en octobre comme en novembre. Contrainte de calendrier SECONDAIRE, nommée pour mémoire : la fixture ouvre la clôture mensuelle au 2026-11-30 (monthly_close_available_from) et /monat donne novembre 2026 « OFFEN » ; mais le calendrier n'est PAS la contrainte liante — même au 30.11, rien ne se calculerait, puisque personne n'est affecté. D'où BLOCKED_ENV et non BLOCKED_CALENDAR." },

  { cle: "D-VARIANT-FUEL", ids: ["FUEL-PROPOSAL","FUEL-BALANCE"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /fuel/kw45-2026 (vue hebdomadaire « fuel », KW 45).",
    motif: "AUCUNE DEMANDE DE CARBURANT DE LA FIXTURE. L'écran vit (9 demandes ouvertes, 4 relevés, onglets Anfragen/Belege & Konten/Zuordnung/Rückzahlungen/Verbrauch) mais TOUT y est du monde VT2609 : Jonas Weber, VT2609-B04 Saarbrücken, VT2609-B05 Darmstadt, dates de septembre. Aucune demande pour M01-M05, aucune sur une Baustelle Musterstadt. La variante V-FUEL de la fixture (200 km, 8 l/100 km, 1,75 €/l → proposition 2800 c ; relevé 2700 c − versé 3000 c → solde −300 c) n'est pas posée. En créer une serait une écriture : interdit." },

  { cle: "E-VARIANT-ADVANCE", ids: ["ADVANCE-REMAINDER","ADVANCE-AFTER-STORNO"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /antr, section « 💶 VORSCHÜSSE (2 offen) ».",
    motif: "L'AVANCE DE LA FIXTURE N'EST PAS POSÉE. Le seul Vorschuss d'une des cinq identités est « Alice Muster — 150,00 € — BEANTRAGT » (étiqueté « SIM5 S049 (S1B remesure 25.10) »), encore en DEMANDE, jamais genehmigt, et aucune ligne de retenue n'existe. La fixture attend une avance ACCORDÉE de 40,00 € avec une première retenue de 15,00 € (reste 25,00 € ; après storno, 40,00 €) : ni le montant, ni le statut, ni la retenue ne concordent ou n'existent. L'approuver ou en créer une serait une écriture : interdit." },

  { cle: "F-VARIANT-AZK", ids: ["AZK-CLOSING"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /lohnmonat, onglet « 🕐 Zeiterfassung » réellement ouvert ; recoupé avec /loehne et /ln.",
    motif: "AUCUN COMPTE D'HEURES DE LA FIXTURE. Sur l'onglet Zeiterfassung ouvert, le mot « AZK » ne paraît PAS UNE SEULE FOIS et aucune ligne ne nomme une des cinq identités (l'écran porte « Vor dem Abschluss zu erfassen 306 » et des filtres Baustelle/Person/Erfasst von, sur le monde VT2609). Les mouvements de la variante V-AZK (ouverture 300 min, +120, −60 → clôture 360) ne sont pas posés. /loehne confirme la dépendance (« das AZK-Soll aller Nachweise folgt sofort ») mais n'affiche aucun volume contractuel pour les cinq." },

  { cle: "G-VARIANT-PSA", ids: ["PSA-COST","PSA-STOCK-DELIVERED"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /psakleidung (tableaux « PSA-BESTAND (4) » et « BESTELLUNGEN (4) »).",
    motif: "LA LIVRAISON N'EST PAS POSÉE. L'article de la fixture est là à son STOCK D'OUVERTURE — « PSA-EX-01 — 10 Stück » — mais les 4 commandes sont TOUTES du monde VT2609-BE, et « GELIEFERT (IN STATISTIK) » vaut 0,00 €. La livraison de 5 pièces à 20,00 € que la fixture attend n'existe pas : le stock lit 10 et non 15 (PSA-STOCK-DELIVERED), et aucune dépense de 20,00 € n'est posée (PSA-COST). Ce n'est donc PAS un FAILED — la précondition manque, elle n'a pas été jouée — et la poser serait une écriture : interdit.",
    observation_annexe: "NON un verdict de cellule, à faire trancher : « PSA-EX-01 » apparaît DEUX FOIS dans le tableau des stocks, avec le même stock (10 Stück) et le même minimum (2), là où la fixture ne définit qu'UN article. Doublon de fixture, ou écriture dupliquée ? Aucune contre-épreuve posée ici." },

  { cle: "H-VARIANT-RATE", ids: ["RATE-AFTER"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /loehne (Stundenlöhne — « Sätze und Regeln mit Gültig-ab »), 125 lignes, les cinq identités retrouvées nominativement.",
    motif: "AUCUN TAUX POSÉ POUR M01. Les cinq identités sont bien là, mais toutes en « — kein Vertrag — », et leurs TREIZE colonnes de fonction sont VIDES (seule Elena Beispiel porte « ±1 », un zusatz individuel). Le catalogue de taux lui-même n'affiche aucune valeur (« — » partout, hors deux marqueurs « eigen »). Ni le taux AVANT (base 20,00 € + zusatz 2,00 € → 17600 c) ni le taux APRÈS (base 22,00 € au 2026-11-04 → 19200 c) n'est lisible à l'écran. Poser le contrat ou le taux serait une écriture : interdit." },

  { cle: "I-VARIANT-NIGHT", ids: ["NIGHT-NET"],
    status: "BLOCKED_ENV",
    scope: "p-rolle-master : /plan/kw45-2026, relevé de TOUS les créneaux horaires présents dans la semaine.",
    motif: "AUCUNE SCHICHT DE NUIT. Les créneaux réellement présents en KW 45 sont 08:00-16:30, 07:00-15:30, 09:00-17:30, 06:30-15:00 et 10:00-18:30 — aucun 22:00-06:00. La variante V-NIGHT (22:00→06:00 moins 30 min de pause = 450 min nets) n'a aucun objet à l'écran. En créer un serait une écriture : interdit." },
];

const oracles = [];
for (const f of FAMILLES) for (const id of f.ids) oracles.push({
  id, status: f.status, famille: f.cle,
  ist: { actual: false, scope: f.scope, proof_level: COMMUN.proof_level, ...COMMUN },
  motif: f.motif, ...(f.piege ? { piege: f.piege } : {}), ...(f.observation_annexe ? { observation_annexe: f.observation_annexe } : {}),
  evidence: ["evidence/t15-oracles/", "evidence/t15-rentab-nov/", "evidence/t15-variants-detail/", "evidence/t15-assise/", "evidence/t15-variants/"],
});

const crosscuts = T.map((t) => ({
  id: t.id, status: t.status,
  ist: { actual: t.actual, scope: t.scope, proof_level: COMMUN.proof_level, ...COMMUN },
  ...(t.befund ? { befund: t.befund } : {}), ...(t.nuance ? { nuance: t.nuance } : {}),
  ...(t.reserve ? { reserve: t.reserve } : {}),
  evidence: t.evidence,
}));

const doc = {
  schema: "sim5-t15-transversaux-oracles-v1",
  genere_le: new Date().toISOString(),
  lot: "t15-mesure-transversaux-oracles",
  mandat: "Mesure seule. Staging uniquement. Aucune modification de code d'app, aucune création/modification de rôle, d'affectation ou de donnée pour faire passer une mesure.",
  ...COMMUN,
  reference: "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/COUVERTURE-25-10.md",
  comptes_utilises: ["p-rolle-master", "p-rolle-kraftstoff", "p-sim5-m01", "p-sim5-m02"],
  crosscuts, numeric_oracles: oracles,
  totaux: {
    transversaux: { mesures: T.length, PASS: T.filter((x) => x.status === "PASS").length, NOT_RUN: T.filter((x) => x.status === "NOT_RUN").length },
    oracles: { mesures: oracles.length, BLOCKED_ENV: oracles.filter((o) => o.status === "BLOCKED_ENV").length },
  },
};
writeFileSync(join(OUT, "VERDICTS.json"), JSON.stringify(doc, null, 1));
console.log("VERDICTS.json écrit.");
console.log("transversaux :", JSON.stringify(doc.totaux.transversaux));
console.log("oracles      :", JSON.stringify(doc.totaux.oracles));
console.log("PASS         :", T.filter((x) => x.status === "PASS").map((x) => x.id).join(", "));
console.log("ouverts      :", T.filter((x) => x.status !== "PASS").map((x) => x.id).join(", "));
