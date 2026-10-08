// ============================================================
//  VT2609 · LE DREHBUCH — jour par jour, profil par profil
//    node src/__tests__/vt2609/welt/drehbuch.mjs
//
//  Ce que les agents jouent sur le staging, chaque jour de la campagne : le
//  MOUVEMENT du sol (datensatz.json — Schichten, absences, Büro, Material,
//  Kraftstoff, Vorschüsse, Kfz-Kosten, Rechnungen), attribué au profil qui
//  pousse la porte dans la maison, plus la couche VIVANTE du cahier (BB bis :
//  LN, Anträge, Tausch, FG, Aufgaben, Ziele, Klärungen, Rechte, CAS, Offline,
//  Monatsabschluss, Diagnose). Le Drehbuch est écrit en Markdown lisible,
//  docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.md, et en JSON pour les agents,
//  docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json.
//
//  Ce fichier ne CALCULE rien : il range. L'oracle reste orakel.json.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { kettenBauen } from "./drehbuch-ketten.mjs";
import { zusatzGesten } from "./drehbuch-zusatz.mjs";
import { abdeckungsGesten } from "./drehbuch-abdeckung.mjs";
import { motiveSchreiben } from "./drehbuch-motive.mjs";
import { ankerWelt, ankerPruefen } from "./drehbuch-anker.mjs";

const DATENSATZ = JSON.parse(readFileSync(new URL("./datensatz.json", import.meta.url), "utf8"));
const ZIEL = join(process.cwd(), "docs", "AUTOPILOT", "VT2609");
const ABDECKUNG = JSON.parse(readFileSync(join(process.cwd(), "src", "diagnose", "seiten-abdeckung.json"), "utf8"));
const STRUKTUR = JSON.parse(readFileSync(join(ZIEL, "APP-STRUKTUR-LAUF-3.json"), "utf8"));
const TAGE = [];
for (let d = new Date(`${DATENSATZ.periode.von}T00:00:00`); ; d.setDate(d.getDate() + 1)) {
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  TAGE.push(iso);
  if (iso >= DATENSATZ.periode.bis) break;
}
const WOCHENTAG = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const jour = (iso) => WOCHENTAG[new Date(`${iso}T00:00:00`).getDay()];
const dd = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const plusTage = (iso, n) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const imFenster = (iso) => (iso > DATENSATZ.periode.bis ? DATENSATZ.periode.bis : iso);
const ma = (id) => DATENSATZ.mitarbeiter.find((m) => m.id === id);
const bs = (key) => DATENSATZ.baustellen.find((b) => b.key === key);
// 08.10.2026 — LE SEIZIÈME PROFIL N'EST PAS DANS LE SOL, ET ON NE L'Y MET PAS.
// `DATENSATZ.profile` est écrit par generieren.mjs et photographié dans
// datensatz.json : y ajouter le Qualitätsmanager voudrait regénérer le sol et
// redériver l'oracle pour un NOM d'acteur, alors que le monde lui-même ne
// change pas d'un centime (le QM ne pose ni Schicht ni dépense). Son nom vit
// donc ici, chez l'écrivain qui en a besoin, et le compte de test reste
// `p-rolle-qm` (concept §2 et §11 : sa création est un geste de Wilfrid).
// `mitarbeiter` n'est pas un compte mais QUINZE : le sol ne nomme que la Sakra
// (M01), et le titre « mitarbeiter » tout nu se lisait mal dans le Markdown.
const AKTEURE_ZUSATZ = { qm: "VT2609 Qualitätsmanagement", mitarbeiter: "VT2609 Mitarbeiter (les quinze comptes)" };
const akt = (id) => (DATENSATZ.profile.find((p) => p.id === id) || {}).name || AKTEURE_ZUSATZ[id] || id;
/** La Pausenregel de la maison (lib/lohn.js) : 5 h → 30 min, 9 h → 45, 10 h → 60 — pour écrire l'heure de fin RÉELLE d'une Schicht justierbar. */
const pause = (brut) => (brut >= 600 ? 60 : brut >= 540 ? 45 : brut >= 300 ? 30 : 0);
const minuten = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const hhmm = (min) => `${String(Math.floor((min % 1440) / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const netto = (von, bis) => { let d = minuten(bis) - minuten(von); if (d < 0) d += 1440; return d - pause(d); };
const bisJustiert = (von, bis, delta) => {
  const ziel = netto(von, bis) + (+delta || 0);
  for (let brut = ziel; brut <= ziel + 180; brut++) if (brut - pause(brut) === ziel) return hhmm(minuten(von) + brut);
  return bis;
};

// ------------------------------------------------------------
//  08.10.2026 — LA PROSE DU CAHIER SUIT LA FENÊTRE, ELLE NE LA DEVINE PAS.
//
//  Le monde est passé du 24.09-07.10 au 26.11-09.12 (concept §3) ; les dates
//  du sol ont été déplacées par la fenêtre du monde, mais la PROSE de cette
//  couche nommait encore septembre, octobre, la KW 39 et un Feiertag. Elle est
//  réécrite ici sur la nouvelle fenêtre : les mois sont novembre et décembre,
//  les semaines KW 48, 49 et 50, le Monatsabschluss November tombe au 03.12
//  (jour 8, concept §6 T8), la clôture d'octobre est un geste de PRÉPARATION
//  au J0 (mercredi 25.11) et non un geste du lauf, et il n'y a AUCUN Feiertag
//  dans la fenêtre : la majoration FZ de 125 % est prouvée au banc
//  (src/lib/__tests__/wortlaut-479-fz-125-die-nacht-auf-dem-feiertag.test.js),
//  jamais rejouée à l'écran. Le samedi 05.12 remplace le Feiertag du 03.10
//  comme jour de pointe de l'acte 2.
// ------------------------------------------------------------

/** La couche VIVANTE du cahier (BB bis), par jour — ce que le sol ne pose pas et que les agents jouent. */
const LEBENDIG = {
  "2026-11-26": [
    ["master", "Diagnose D0 (baseline) relue après le J0 ; contrôle des 30 comptes de test (15 Mitarbeiter, 15 profils de bureau dont p-rolle-qm) ; Rechte-Matrix relue"],
    ["gf", "Morgen-Digest ; 20 Ziele posés (Alle LN des Abschnitts 1 vollständig, keine kritische Schicht unbestätigt, keine Lohnfreigabe durch Dokumente blockiert, Tankbelege > 3 Tage, Material-Rückgaben klären, B04 Defizitmaßnahme…)"],
    ["teamleiter", "Les Ziele deviennent des Aufgaben : 15/15 comptes de bureau reçoivent une Aufgabe assignée, une System-Aufgabe et une Selbst-Aufgabe ; Organisation vorgeschlagen → akzeptiert"],
    ["einsatzleiter", "Le plan des trois Leistungsabschnitte est relu à l'écran (Kasten, heures, pauses, Material/Auto dans le plan) ; Bestätigungen de la semaine KW 48 demandées ; Reminder"],
    ["lnb", "Les 7 slots LN de l'Abschnitt 1 ouverts (26.11. au 30.11.)"],
    ["mitarbeiter", "Check-in unterwegs / vor Ort / Feierabend ; ganze Woche bestätigen ; PSA vollständig ; première Krankmeldung SANS AU (M02) ; premiers Anträge : Urlaub, Fortbildung, Gespräch"],
    ["verwaltung", "Dossiers des quinze relus ; radar J-60 / J-30 / J-7 ; Schulung planifiée ; Urlaubskonto"],
  ],
  "2026-11-27": [
    ["mitarbeiter", "Deuxième Krankmeldung sans AU (M06) ; Anträge Vorschuss (M04, M07), Sonstiges, Tausch demandés (premier anneau ouvert)"],
    ["fahrgemeinschaft", "Premières Fahrten : Startpunkt = Unterkunft quand un lit est actif ; après confirmation, les adresses privées disparaissent, seul le Treffpunkt reste"],
    ["kraftstoff", "Multi-files, clientRequestId, brouillon persistant (M14, nr 32), refus « adresse invalide » (nr 28)"],
    ["gf", "Schwarzes Brett publié (cible, pièce jointe) ; gelesen & verstanden demandé"],
    ["projektmanager", "Soll des 7 Projekte relu (les sept Projekte VT2609-B01 à B07 sont au stock du staging) ; Leistungszeitraum et prix complétés à l'écran ; premières Abweichungen surveillées"],
  ],
  "2026-11-28": [
    ["mitarbeiter", "Troisième Krankmeldung sans AU (M11) ; Chat groupe et privé, pièce jointe, édition < 30 min, suppression < 30 min"],
    ["kraftstoff", "Beleg inférieur → dette au Kraftstoff-Konto (nr 1, nr 6) ; la retenue se propose au Lohn (décision n°7 : jamais de Rückzahlung pour un écart de Beleg)"],
    ["material", "Rückgaben, Teilrückgabe, refus/photo, Vorschlag rueckgabe_faellig"],
  ],
  "2026-11-29": [
    ["einsatzleiter", "Dimanche (SZ 50 %) : Reminder de Bestätigung, stellvertretend pour une Schicht"],
    ["teamleiter", "Wochenbericht KW 48 ; Ziele ajustés ; Aufgabe blockiert → Eskalation"],
    ["lnb", "Tagesbericht / Wochenbericht LN"],
  ],
  "2026-11-30": [
    ["lnb", "Fin de l'Abschnitt 1 : 7 LN — états korrekt, digital, fehlt, falsch zugeordnet ; Klärung LN posée à l'Einsatzleitung"],
    ["mitarbeiter", "Premier anneau de Tausch accepté (Plan, Bestätigung, FG, Fuel, Durchführung, LN et Lohn bougent)"],
    ["material", "Nachbestellung ; Vorschlag nachbestellen ; Aushang"],
    ["master", "Diagnose : fin de l'acte 1 (intégrité)"],
    ["kraftstoff", "Tankbelege > 3 Tage : rappel"],
  ],
  "2026-12-01": [
    // 08.10.2026 — LES DEUX CAS DE CONFLIT SONT NOMMÉS SUR LE SOL DU 01.12.
    // Le sol de ce jour porte quatre Krankmeldungen (M05, M07, M11, M14, M15) et
    // trois UP (M02, M03, M12) ; aucun de ces hommes n'a de Schicht. Le conflit
    // se joue donc dans ce sens-là : l'absent qui pointe quand même, et la
    // Schicht qu'on tente d'assigner à un absent — deux refus qui doivent NOMMER.
    ["mitarbeiter", "Krank + Arbeit : M05 est krank le 01.12. et pointe quand même → Klärung AH ; UP + Schicht : on tente d'assigner une Schicht à M03, en Sicherheitsunterweisung ce jour, et le plan refuse en NOMMANT ; Tausch (M09), Unterkunft Problem, Baustellenproblem, Notfall 112 testé, Standort senden, GPS indisponible"],
    ["fuhrpark", "Panne B06 (Sprinter Nürnberg) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung"],
    // 13.09.2026 — LE DREHBUCH NOMMAIT UN HOMME DONT LE FAIT N'EXISTE PAS ENCORE.
    // Ce geste exige le palier « ERINNERT · 3 TAGE » sur la ligne de l'homme
    // nommé, et la Krankmeldung qu'il citait était datée du LENDEMAIN : zéro jour
    // sans AU, donc aucun palier, et le pas ne pouvait pas devenir vert. On nomme
    // l'homme que le sol porte vraiment.
    //
    // 08.10.2026 (LAUF 3) — LA REGENERATION A LIEU MAINTENANT, EXPRES, AVANT LE
    // LAUF. L'avertissement « ne pas relancer drehbuch.mjs tant que la campagne
    // mesure » gardait les verdicts de septembre, indexes par `tag|profil|index`,
    // donc par la POSITION du geste dans la liste du profil : regenerer pendant
    // une campagne desindexait 86 verdicts. Ce risque n'existe pas ici : les
    // registres de septembre sont archives dans PROBE/LAUF-2-2026-09-11/ et la
    // campagne du LAUF 3 n'a pas encore ecrit un seul verdict. La regeneration est
    // au contraire le point 3 de la phase 0 du concept. L'avertissement reprend
    // sa valeur des le premier jour joue.
    //
    // 08.10.2026 — M10 TÉLÉVERSE SON AU AU J+3, et le geste BLOCKED de septembre
    // (« sans AU » sans fin) devient jouable : sa Krankmeldung est du 27.11, le
    // palier « ERINNERT · 3 TAGE » tombe donc le 30.11, dans la fenêtre.
    ["verwaltung", "Dokument M06 à J-7 → nicht planbar → Dokument anfordern ; l'AU de M10 (Krankmeldung du 27.11.) est arrivée au J+3 le 30.11. : le dossier se ferme et le palier s'éteint"],
    ["gf", "Droit kraftstoff retiré en session vivante : Annehmen refusé sans reload ; droit restauré, la même action passe (AQ)"],
    ["teamleiter", "Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung aufheben"],
  ],
  "2026-12-02": [
    ["lohn", "Fin de mois : Büro de novembre contrôlé par le Büro-Kalender (saisie par exception), Ist verrouillés ; Klärungen préparées"],
    ["material", "Verlust Werkzeugkoffer (B06), Funkgeräte (B04) ; Schaden ATWS-Set (B03) ; double scan < 10 s ; code inconnu ; caméra indisponible"],
    ["unterkunft", "Konflikt de Belegung, Auszug, Auszug zurücknehmen ; Problem Mitarbeiter"],
    ["mitarbeiter", "Startpunkt change ; Krank offline (M12), logout ; M13 login : la queue de M12 ne part jamais comme M13 ; F5 ; double clic"],
    ["master", "CAS : deux navigateurs, session A écrit, session B stale → aucun silent overwrite (Plan, Material, Fuel, Kosten, Unterkunft)"],
    ["verwaltung", "Dokument M06 EXPIRÉ (02.12.) : nicht planbar, Lohnfreigabe bloquée ; PSA-Kosten saisis (§5 P)"],
  ],
  "2026-12-03": [
    ["lohn", "Monatswechsel : Lohn NOVEMBRE, 15 paies ; les 15 Klärungen ouvertes (AH) ; 30 Nachweise ; AZK Vormonat → Aufbau → Abbau → NEU ; Vorschuss-Abzug de décembre annoncé ; Freigabe bloquée par Pflichtdokument (M06) et par Klärung"],
    // 08.10.2026 — LE MONATSABSCHLUSS NOVEMBER N'EST ÉCRIT QU'UNE FOIS. Trois
    // lignes de prose l'annonçaient ici (Lohn, Statistik, Unterkunft) alors que
    // la chaîne T8 ③ à ⑥ le joue déjà, maillon par maillon, chez les mêmes
    // quatre profils. Deux écrivains pour un même fait donnent deux verdicts
    // sur un seul acte : la prose cède, la chaîne garde.
    ["einsatzleiter", "Planungsassistent dans le monde perturbé de l'acte 2 (les Krankmeldungen du 01.12. et du 02.12., les Sicherheitsunterweisungen, M06 bloqué par son document expiré, le Kombi SB-VT 2604 immobilisé par son TÜV, un Tausch en cours, M10 chargé de deux cellules le 01.12.) ; les nuits de l'acte ; Ersatzplanung"],
    ["fuhrpark", "TÜV du Kombi Saarbrücken (SB-VT 2604) expiré le 03.12. : Kraftstoff refuse (nr 29) ; Fahrzeug-Anfrage"],
    ["lohn", "Date d'effet d'un Lohnsatz au 01.12 (Konditionen : M03 monte de 45,60 à 48,00 €, M08 baisse de 45,60 à 44,40 €) : Konditionen → Lohnberechnung → Nachweis → DATEV → Statistik"],
    ["master", "Diagnose : après Offline/CAS (synchro)"],
    ["statistiker", "Umlage du Statistiker saisie en « aufteilen » à quatre décimales ; les sept modes KOSTEN_WIRKUNG passés en revue"],
  ],
  "2026-12-04": [
    ["mitarbeiter", "05:30, M05 (Fahrer, FG driver, Schicht confirmée, véhicule, Unterkunft, Fuel payé, Material en main) envoie sa Krankmeldung : l'événement T5 du bloc BD, vingt maillons"],
    ["lohn", "Klärungen corrigées dans les modules source, Lohn recalculé ; double Freigabe refusée ; Freigabe zurücknehmen avec motif ; re-Freigabe ; DATEV novembre"],
    ["kraftstoff", "OCR faux (nr 7), Beleg illisible puis nachgereicht (nr 19), Beleg multiple (nr 4, 23), Tankbeleg direct Postfach, detach Zuordnung, Papierkorb, recover ; wording « unwiderruflich » comparé"],
    ["mitarbeiter", "Sakra change (Stammdaten) ; renouvellement du document de M06 : l'alerte de l'ancien se tait"],
    ["lnb", "LN-Klärung répondue ; Sakra angefordert"],
  ],
  "2026-12-05": [
    // 08.10.2026 — AUCUN FEIERTAG DANS LA FENÊTRE. Le jour de pointe de l'acte 2
    // était le Feiertag du 03.10 (FZ 125 %) ; la fenêtre du 26.11 n'en porte
    // aucun, et le samedi 05.12 en prend la place (sans majoration). La preuve
    // FZ 125 % vit au banc wortlaut-479-fz-125-die-nacht-auf-dem-feiertag.
    // L'Ausfall de M13 est jouable : le sol lui donne bien une Schicht ce
    // jour-là (250 BAE, B04, 06:00-18:00) — le BLOCKED de septembre tombe.
    ["einsatzleiter", "Samedi 05.12. (sans majoration, aucun Feiertag dans la fenêtre) : douze hommes au travail, Durchführung, nicht durchgeführt, Ausfall de M13 sur sa Schicht du jour (B04, 06:00-18:00) avec sa Klärung AH"],
    ["lnb", "Fin de l'Abschnitt 2 : 7 LN — abgelehnt, deuxième refus, reopen, Sakra angefordert"],
    ["kraftstoff", "Confirmed shift obligatoire : refus (nr 30) ; Tankbelege > 3 Tage traités"],
    ["verwaltung", "AU J+3 de M02 (Krankmeldung du 02.12.) relancée puis reçue"],
  ],
  "2026-12-06": [
    ["lohn", "Correction du Monatsabschluss NOVEMBRE après coup : corrections tentées sur Ist, Büro, Lohnabzug, Statistik Kosten, Rechnung Zeitraum, Unterkunft, Fuhrpark → 0 changement, 0 faux Verlauf, 0 notification ; Freigabe retirée avec motif ; corriger ; recalcul ; Nachweise ; DATEV ; Statistik ; redonner la Freigabe ; refermer"],
    ["master", "Le mois de novembre est ROUVERT avec motif par le Master, puis refermé — le seul chemin qui rouvre un mois clos ; Diagnose avant Lohnabschluss (lohn_cent)"],
    ["projektmanager", "Nachträge eingereicht (Stunden über Soll, zusätzliches Fahrzeug, Material über geplant…) → GF"],
    ["kraftstoff", "Offline sans km : refus (nr 31)"],
    ["teamleiter", "Wochenbericht KW 49"],
  ],
  "2026-12-07": [
    ["statistiker", "Defizit-Analyse B04 ; Simulation −1 000 € Fremdleistung et +2 500 € Mehrerlös sans toucher aux données réelles ; Entscheidung vorschlagen ; Wirtschafts-Regel 2 % vom Erlös (3 786 €) puis Haus-Standard restauré ; Kostenmodell ändern / Standard herstellen ; Sortierung, PeriodSwitch, PDF/Excel/CSV, DATEV Buchungen"],
    // 08.10.2026 — LA RECHNUNG STORNÉE DE B07 EXISTE AVANT D'ÊTRE REFUSÉE.
    // En septembre le geste était BLOCKED : la Rechnung RE-VT2609-9007-S n'avait
    // jamais été POSÉE, et on essayait de rattacher une pièce absente. Elle se
    // pose donc ici d'abord (au nom du LN-Management), puis se fait storner, et
    // c'est la pièce STORNÉE que le rattachement refuse le lendemain.
    ["lnb", "B07 : la Rechnung RE-VT2609-9007-S est POSÉE, puis STORNÉE avec son motif ; son rattachement à B07 est ensuite essayé et REFUSÉ (une pièce stornée ne porte pas un Erlös) ; B05 : la Rechnung absente est rattachée (B05 cesse d'être unvollständig)"],
    ["verwaltung", "Austritt M15 (07.12.) : les cascades (Fuhrpark, Unterkunft, Material, FG) ; Personalakte, medizinisch / DSGVO, Archiv, Restore, Purge"],
    ["master", "Diagnose : après Austritt / Baustelle (dead refs)"],
    ["fuhrpark", "TÜV-Nachuntersuchung du Kombi Kaiserslautern (KL-VT 2607, TÜV au 07.12.) ; Effizienz Fahrzeug ; Übergabe / Rücknahme avec Signatur, Kilometer, Tank, Zustand"],
  ],
  "2026-12-08": [
    ["gf", "La direction tranche B04 : la mesure est exécutée par le profil opérationnel et suivie ; Nachträge genehmigt"],
    ["lnb", "B07 : la bonne Rechnung est rattachée, B07 devient rentable ; le Nachtrag de B03 est facturé (RE-VT2609-9003-N1) → Statistik"],
    ["teamleiter", "Frist dépassée sur une Aufgabe ; Prüfung : Geprüft / Unzureichend → correction → Erledigt → nouvelle Prüfung ; Berichte archivés / restaurés / supprimés"],
    ["verwaltung", "Bestellung PSA livrée : stock ET Kostenposition ; « Lieferung zurücknehmen » défait exactement les deux"],
    ["unterkunft", "Zahlung, Teilzahlung, Restbetrag, Zahlung löschen/korrigieren ; Leerstand ; Monatsabschluss lock"],
  ],
  "2026-12-09": [
    ["lnb", "Fin de l'Abschnitt 3 : 7 LN — Klärung, akzeptiert, Rechnung zugeordnet ; les 21 cycles sont clos"],
    ["lohn", "Lohn DÉCEMBRE (partiel), 30 Nachweise, DATEV ; Nachweis-Füllgrad ≥ 85 % par homme ; Kraftstoff-Abzüge de décembre (65 €, les 225 € de novembre étant déjà retenus, 290 € au total) et Vorschüsse (1 300 €) retenus"],
    ["statistiker", "Erlös 189 300 € reconstruit par la chaîne (Plan → LN → Rechnung → Leistungszeitraum → Zuordnung → Nachtrag) ; Finance Gate ; Kosten 130 830 € par sept sources"],
    // 08.10.2026 — LE PALIER J+14 TOMBE HORS DE LA FENÊTRE, ET CELA SE LIT.
    // La Krankmeldung la plus ancienne est celle de M10 au 27.11 (J+14 au 11.12),
    // et son AU est arrivée au J+3 : aucun palier J+14 n'existe dans ce lauf. Le
    // geste mesure donc le palier J+7 de M06 (30.11 → 07.12), et relit que le
    // radar annonce le J+14 à VENIR sans le compter comme un manque.
    ["verwaltung", "Palier J+7 de M06 (Krankmeldung du 30.11.) mesuré par le temps piloté ; le radar annonce son J+14 au 14.12., hors fenêtre, et le dit comme une échéance à venir et non comme un manque"],
    // 08.10.2026 — LE CLEANUP N'EST PAS UN GESTE DU LAUF (concept §11 point 5 :
    // « les données du lauf restent sur le staging », [[donnees-de-test-ne-pas-effacer]]).
    // Le Werksreset non plus (décision 217). Les deux sortent de ce geste.
    ["master", "Gate Sweep des 633 portes × 11 contrôles lu à l'écran (rz-master-gate-sweep) ; registre de couverture des écrans régénéré ; Diagnose de fin ; feuille de validation (Annexe B). Ni Werksreset (décision 217) ni cleanup VT2609-* (concept §11 point 5) : les données du lauf restent"],
  ],
};

const tage = {};
for (const iso of TAGE) tage[iso] = { datum: iso, wochentag: jour(iso), gesten: [] };
/**
 * Pose un geste. `extra` porte ce que le LAUF 3 ajoute et que septembre
 * n'avait pas : `kette` et `maillon` (la chaîne transversale du concept §6),
 * `anker` (l'ancre attendue à l'écran), `deckt` (les identifiants d'éléments
 * de l'app que ce geste joue, forme `art:id`), `glocke` (le profil chez qui la
 * cloche doit arriver). Un champ absent ne s'écrit pas : un geste du sol n'a
 * pas à porter un `deckt` vide que personne n'a rempli.
 */
const geste = (iso, profil, text, ref = null, extra = {}) => {
  if (!tage[iso]) return;
  const g = { profil, text, ref };
  for (const k of ["kette", "maillon", "anker", "deckt", "glocke"]) if (extra[k] != null) g[k] = extra[k];
  tage[iso].gesten.push(g);
};

// — le MOUVEMENT du sol, attribué au profil qui pousse la porte
for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
  const m = ma(maId);
  for (const s of kal.sonder) {
    const b = bs(s.baustelle);
    const bis = s.justierbar && +s.delta ? bisJustiert(s.von, s.bis, s.delta) : s.bis;
    geste(s.datum, "einsatzleiter", `Schicht ${m.testRolle} · ${b.name} · ${s.funktion} · ${s.von}-${bis}${s.fall ? " · " + s.fall : ""}${s.justierbar && +s.delta ? " · (Schicht justierbar : " + (s.delta > 0 ? "+" : "") + s.delta + " min nettes, l'heure de fin ci-dessus en tient compte)" : ""}`, { maId, baustelle: s.baustelle, von: s.von, bis });
    geste(s.datum, "mitarbeiter", `${m.testRolle} confirme sa Schicht (${b.key} ${s.von}-${bis}), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)`, { maId });
  }
  for (const g of kal.ausgleich) {
    const b = bs(g.baustelle);
    const bisA = bisJustiert(g.von, g.von, g.minuten);
    geste(g.datum, "einsatzleiter", `Schicht ${m.testRolle} · ${b.name} · ${g.funktion} · ${g.von}-${bisA} · Ausgleich dérivé, ${g.minuten} minutes nettes (cellule ${g.zelle})`, { maId, baustelle: g.baustelle, von: g.von, bis: bisA });
  }
  for (const a of kal.abwesenheit) {
    const typ = { krank: "Krankmeldung (AU)", urlaub: "Urlaubsantrag", up: "Sicherheitsunterweisung (UP)" }[a.typ];
    geste(a.von, "mitarbeiter", `${m.testRolle} : ${typ} du ${dd(a.von)}`, { maId });
    geste(a.von, a.typ === "up" ? "verwaltung" : "gf", a.typ === "up" ? `Schulung de ${m.testRolle} enregistrée (8 h)` : `${typ} de ${m.testRolle} : décision genehmigt`, { maId });
  }
  for (const b of kal.buero) geste(b.datum, "lohn", `Bürotag ${m.testRolle} ${b.von}-${b.bis}, saisi puis CONTRÔLÉ (bloc 15)`, { maId });
  for (const abz of m.abzuege || []) {
    if (abz.art === "vorschuss") {
      geste(abz.beantragtAm, "mitarbeiter", `${m.testRolle} demande un Vorschuss de ${abz.betrag} €`, { maId });
      geste(abz.beantragtAm, "gf", `Vorschuss de ${m.testRolle} (${abz.betrag} €) genehmigt`, { maId });
      geste(abz.abgezogenAm, "lohn", `Vorschuss de ${m.testRolle} (${abz.betrag} €) retenu sur ${abz.monat} (n°115)`, { maId });
    }
  }
}
for (const a of DATENSATZ.material.ausgaben) {
  const m = ma(a.maId); const b = bs(a.baustelle); const art = DATENSATZ.material.artikel.find((x) => x.id === a.artikelId);
  geste(a.datum, "material", `Ausgabe par QR : ${a.menge} × ${art.name} → ${b.name}, destinataire ${m.testRolle}`, { maId: a.maId });
  if (a.rueckgabe) geste(a.rueckgabe, "mitarbeiter", `${m.testRolle} rend ${a.menge} × ${art.name} (${b.key}), intact, photo ; le Material accepte`, { maId: a.maId });
  if (a.schaden) geste(a.schaden, "mitarbeiter", `${m.testRolle} rend ${a.menge} × ${art.name} (${b.key}) DEFEKT (Schaden), photo ; le Material accepte — la valeur est détruite`, { maId: a.maId });
  if (a.verlust) geste(a.verlust, "material", `Verlust : ${a.menge} × ${art.name} sur ${b.name}, porteur ${m.testRolle}, motif`, { maId: a.maId });
}
for (const k of DATENSATZ.kosten.filter((x) => x.quelle === "kraftstoff")) {
  const m = ma(k.maId); const b = bs(k.baustelle);
  if (k.entwurf) { geste(k.datum, "mitarbeiter", `${m.testRolle} : Kraftstoff-Anfrage nr ${k.nr} en BROUILLON, fermer/rouvrir l'app, jamais envoyée`, { maId: k.maId }); continue; }
  geste(k.datum, "einsatzleiter", `Kraftstoff-Anfrage nr ${k.nr} pour ${m.testRolle}, ${b.name}${k.refus ? "" : ", " + k.betrag + " €"} · ${k.fall}`, { maId: k.maId });
  if (k.refus) { geste(k.datum, "kraftstoff", `Anfrage nr ${k.nr} REFUSÉE : ${k.fall}`, { maId: k.maId }); continue; }
  geste(k.datum, "kraftstoff", `Anfrage nr ${k.nr} libérée : ${k.betrag} €`, { maId: k.maId });
  geste(imFenster(plusTage(k.datum, 1)), "mitarbeiter", `${m.testRolle} dépose le Tankbeleg de l'Anfrage nr ${k.nr} : ${k.beleg} €`, { maId: k.maId });
  geste(imFenster(plusTage(k.datum, 2)), "kraftstoff", `Beleg nr ${k.nr} contrôlé : ${k.beleg} €${k.beleg < k.betrag ? " (différence " + (k.betrag - k.beleg) + " €)" : ""}`, { maId: k.maId });
  if (k.lohnabzug) geste(imFenster(plusTage(k.datum, 3)), "kraftstoff", `Lohnabzug proposé pour ${m.testRolle} : ${k.lohnabzug} € ; le Lohn confirme`, { maId: k.maId });
  if (k.rueckzahlung) geste(imFenster(plusTage(k.datum, 3)), "kraftstoff", `Rückzahlung demandée à ${m.testRolle} : ${k.rueckzahlung} € ; erledigt (zurückgezahlt)`, { maId: k.maId });
}
for (const e of DATENSATZ.fuhrparkEreignisse) {
  const f = DATENSATZ.fahrzeuge.find((x) => x.id === e.fahrzeugId);
  geste(e.datum, "fuhrpark", `Ereignis ${e.typ} · ${f.kennzeichen} ${f.name} · ${e.beschreibung}${e.kosten ? " · " + e.kosten + " €" : ""}`);
}
for (const k of DATENSATZ.kfzKosten) {
  const f = DATENSATZ.fahrzeuge.find((x) => x.id === k.fahrzeugId); const b = bs(k.baustelle);
  geste(k.datum, "fuhrpark", `Kfz-Kosten ${k.art} · ${f.kennzeichen} · ${k.bezeichnung} · ${k.betrag} €`);
  geste(k.datum, "statistiker", `Affecte la position « ${k.bezeichnung} » (${k.betrag} €) à ${b.name}, manuell`);
}
for (const r of DATENSATZ.rechnungen.filter((x) => x.phase !== "A1")) {
  const b = bs(r.baustelle);
  geste(r.gestelltAm, "lnb", `Rechnung ${r.nr} (${r.betrag} €) rattachée à ${b.name}${r.nachtrag ? " — Nachtrag : " + r.nachtrag : ""}${r.hinweis ? " — " + r.hinweis : ""}`);
}
for (const [iso, liste] of Object.entries(LEBENDIG)) for (const [profil, text] of liste) geste(iso, profil, text);

// ------------------------------------------------------------
//  LES ÉQUIPES DE COVOITURAGE (ajout du 11.09.2026).
//
//  POURQUOI. Le profil `fahrgemeinschaft` n'avait qu'UNE ligne dans tout le
//  Drehbuch (le 25.09, en prose) : le covoiturage n'était donc jamais joué,
//  et son écran restait une promesse. Ces gestes-ci sont DÉRIVÉS DU SOL,
//  exactement comme les Schichten : rien n'est inventé, et un jour où le sol
//  ne réunit personne n'en reçoit aucun.
//
//  CE QUE L'APPLICATION APPELLE UNE ÉQUIPE (lu dans
//  src/modules/fahrgemeinschaft/logic.js#fgAnalyse avant d'écrire ici) :
//   ① une Baustelle et un jour ;
//   ② une grappe d'heures de 60 minutes d'AMPLITUDE depuis le premier départ
//      (`zeitGrappen`, tolérance FG_REGELN_STANDARD.zeitToleranzMin) ;
//   ③ un pot de départ commun. Dans ce monde la ville du domicile suffit à le
//      nommer : chacune des quatre Unterkünfte est dans la ville même des
//      hommes qu'elle héberge, si bien que « même ville » et « même porte »
//      désignent le même groupe. C'est l'app qui décide ensuite du point de
//      départ réel (§5C : l'Unterkunft active prime sur le domicile) ;
//   ④ quelqu'un du groupe au volant : une voiture de service attribuée
//      (`fahrzeugZuordnung`) dont le TÜV tient encore LE JOUR DU TRAJET —
//      la règle du Fuhrpark, au jour où la voiture roule ;
//   ⑤ personne dans deux équipages le même jour (règles 9/10 du module).
//  À capacité égale l'app préfère la plus grande voiture : le bus (8 places)
//  avant la voiture (4). Le conducteur nommé ici est donc celui que l'analyse
//  proposera, sauf si le Fuhrpark a immobilisé sa voiture entre-temps — la
//  recette lit alors ce que l'écran propose et le dit.
//
//  UN ÉQUIPAGE PAR JOUR SIGNALE UN PROBLÈME. §13 : « le refus n'annule jamais
//  la Schicht, seulement la Fahrgemeinschaft ». Le dernier passager du dernier
//  équipage d'une journée qui en compte au moins trois le joue, pour que ce
//  chemin-là existe aussi dans la campagne sans dissoudre tous les autres.
//
//  ILS SONT ÉCRITS EN DERNIER, donc en fin de liste du profil : les index des
//  gestes déjà présents ne bougent pas d'un cran.
// ------------------------------------------------------------
const SITZE_FG = { bus: 8, auto: 4 };
const FZ_VON_MA = Object.fromEntries((DATENSATZ.fahrzeugZuordnung || [])
  .map((z) => [z.maId, DATENSATZ.fahrzeuge.find((f) => f.id === z.fahrzeugId)]).filter(([, f]) => f));
/** La ville d'une adresse « Rue 5, 64293 Darmstadt » — le nom du pot de départ. */
const ortVonAdresse = (adr) => { const m = String(adr || "").match(/\b\d{5}\s+(.+)$/); return m ? m[1].trim() : ""; };
/** Le TÜV tient-il le jour du trajet ? (fuhrpark/logic.js#fahrzeugNutzungssperre) */
const tuevHaelt = (fz, iso) => !fz || !fz.tuevBis || iso <= fz.tuevBis;

/** Toutes les lignes de plan du sol, par jour : { maId, baustelle, von }. */
const planJeTag = {};
for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
  for (const s of kal.sonder) (planJeTag[s.datum] ||= []).push({ maId, baustelle: s.baustelle, von: s.von });
  for (const g of kal.ausgleich) (planJeTag[g.datum] ||= []).push({ maId, baustelle: g.baustelle, von: g.von });
}

for (const iso of TAGE) {
  const linien = planJeTag[iso] || [];
  if (!linien.length) continue;
  const schonUnterwegs = new Set();       // règles 9/10 : un homme, un équipage
  const equipes = [];
  const keys = [...new Set(linien.map((l) => l.baustelle))].sort();
  for (const key of keys) {
    // une ligne par personne : le début le plus TÔT fait foi (il décide du départ)
    const jePerson = new Map();
    for (const l of linien.filter((x) => x.baustelle === key)) {
      const alt = jePerson.get(l.maId);
      if (!alt || minuten(l.von) < minuten(alt.von)) jePerson.set(l.maId, l);
    }
    const sortiert = [...jePerson.values()].sort((a, b) => minuten(a.von) - minuten(b.von));
    const grappen = [];
    for (const p of sortiert) {
      const g = grappen[grappen.length - 1];
      if (!g || minuten(p.von) - g.start > 60) grappen.push({ start: minuten(p.von), leute: [p] });
      else g.leute.push(p);
    }
    for (const gr of grappen) {
      const toepfe = new Map();
      for (const p of gr.leute) {
        const o = ortVonAdresse(ma(p.maId).startpunkt);
        if (!toepfe.has(o)) toepfe.set(o, []);
        toepfe.get(o).push(p);
      }
      for (const [ort, topf] of toepfe) {
        const frei = topf.filter((p) => !schonUnterwegs.has(p.maId));
        if (frei.length < 2) continue;
        const kandidaten = frei.map((p) => ({ p, fz: FZ_VON_MA[p.maId] }))
          .filter((k) => k.fz && tuevHaelt(k.fz, iso))
          .sort((a, b) => (SITZE_FG[b.fz.typ] || 4) - (SITZE_FG[a.fz.typ] || 4));
        if (!kandidaten.length) continue;
        const fahrer = kandidaten[0];
        const mitfahrer = frei.filter((p) => p !== fahrer.p).slice(0, SITZE_FG[fahrer.fz.typ] || 4);
        if (!mitfahrer.length) continue;
        for (const p of [fahrer.p, ...mitfahrer]) schonUnterwegs.add(p.maId);
        equipes.push({ baustelle: key, uhrzeit: fahrer.p.von, ort,
          fahrer: ma(fahrer.p.maId).testRolle, kennzeichen: fahrer.fz.kennzeichen,
          mitfahrer: mitfahrer.map((p) => ma(p.maId).testRolle) });
      }
    }
  }
  equipes.forEach((e, i) => {
    const melder = (equipes.length >= 3 && i === equipes.length - 1)
      ? ` · Problem : ${e.mitfahrer[e.mitfahrer.length - 1]} meldet` : "";
    geste(iso, "fahrgemeinschaft",
      `Fahrgemeinschaft ${bs(e.baustelle).name} · ${e.uhrzeit} · Fahrer ${e.fahrer} (${e.kennzeichen})`
      + ` · Mitfahrer ${e.mitfahrer.join(", ")} · Treffpunkt Sammelplatz VT2609 ${e.ort}${melder}`,
      { baustelle: e.baustelle, uhrzeit: e.uhrzeit });
  });
}

// ------------------------------------------------------------
//  LE CHAT D'ÉQUIPE (11.09.2026, mission chat de campagne) — un geste de
//  chat par JOUR OUVRÉ (lundi à samedi ; jamais le dimanche) où le monde
//  porte au moins un Kasten à plusieurs hommes ce jour-là.
//
//  POURQUOI. Le Drehbuch ne nommait qu'UNE ligne de chat, compacte et sans
//  `ref` (le troisième jour, mitarbeiter : « Troisième Krankmeldung sans AU
//  (M11) ; Chat groupe et privé, pièce jointe, édition < 30 min, suppression »),
//  qui mêle un tout autre fait (une Krankmeldung) et ne désigne ni équipe ni
//  Baustelle exploitables par un texte régulier : elle reste « frei », jouée
//  à la main, INTACTE — ces gestes-ci s'y ajoutent, ils ne la remplacent pas.
//
//  L'ÉQUIPE CHOISIE, PAR JOUR : le plus grand Kasten à plusieurs hommes de la
//  journée (même Baustelle, mêmes heures — dérivé du sol exactement comme
//  rz-el-schicht le fait à l'écran, jamais deviné) ; « l'homme » et « le
//  collègue » du texte sont les deux premiers de cette équipe. Un jour qui ne
//  porte AUCUN Kasten à plusieurs hommes ne reçoit aucun geste — un chat
//  d'équipe sans équipe ne se fabrique pas (REZEPTE.md §7, décision n°10 :
//  « le sol du monde fait foi »).
//
//  ILS SONT ÉCRITS EN DERNIER, en fin de liste du profil mitarbeiter : les
//  index des gestes déjà présents ne bougent pas d'un cran (même règle que
//  les équipes de covoiturage ci-dessus).
// ------------------------------------------------------------
//  08.10.2026 (LAUF 3) — CES HUIT LIGNES ÉTAIENT ÉCRITES EN DUR, ET ELLES
//  MENTAIENT DÈS QUE LE PLAN BOUGEAIT. Elles nommaient la Baustelle, les heures
//  et les deux hommes du plus grand Kasten de chaque jour de SEPTEMBRE. La
//  fenêtre a changé et trois jetons de plan ont été déplacés par la dérivation
//  du monde (M04 le 26.11, M05 le 02.12, M11 le 30.11, et deux journées de
//  bureau échangées pour M01 et M03) : le texte aurait envoyé la recette vers
//  le mauvais chantier pour cinq hommes. La règle que le commentaire ci-dessus
//  DÉCRIVAIT déjà est donc exécutée pour de vrai : le Kasten se CHERCHE dans le
//  sol, jour par jour, et un jour sans équipe n'en reçoit aucun.
//  Une valeur, un écrivain ([[une-file-par-cle-tous-les-ecrivains]]).
const CHAT_TEAM_GESTEN = (() => {
  const out = [];
  for (const iso of TAGE) {
    if (jour(iso) === "dimanche") continue;
    // Les Kästen du jour : même Baustelle, mêmes heures (ce que rz-el-schicht
    // relit à l'écran), uniquement les Schichten ordinaires du sol.
    const kaesten = new Map();
    for (const [maId, kal] of Object.entries(DATENSATZ.kalender.mitarbeiter)) {
      for (const s of kal.sonder) {
        if (s.datum !== iso) continue;
        const cle = `${s.baustelle}|${s.von}|${s.bis}`;
        if (!kaesten.has(cle)) kaesten.set(cle, { baustelle: s.baustelle, von: s.von, bis: s.bis, leute: [] });
        kaesten.get(cle).leute.push(maId);
      }
    }
    // Le plus grand Kasten à plusieurs hommes ; à égalité, le plus matinal,
    // puis la Baustelle la plus petite — un ordre total, pour que deux
    // générations du Drehbuch rendent la même équipe.
    const candidats = [...kaesten.values()].filter((k) => k.leute.length >= 2)
      .sort((a, b) => b.leute.length - a.leute.length
        || minuten(a.von) - minuten(b.von)
        || a.baustelle.localeCompare(b.baustelle));
    if (!candidats.length) continue;
    const k = candidats[0];
    const leute = [...k.leute].sort();
    out.push({ datum: iso, baustelle: k.baustelle, von: k.von, bis: k.bis, homme: leute[0], kollege: leute[1] });
  }
  return out;
})();
for (const c of CHAT_TEAM_GESTEN) {
  const h = ma(c.homme), k = ma(c.kollege);
  geste(c.datum, "mitarbeiter",
    `${h.testRolle} écrit au chat d'équipe (${c.baustelle} ${c.von}-${c.bis}) avec ${k.testRolle} : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà`,
    { maId: c.homme, baustelle: c.baustelle, von: c.von, bis: c.bis, kollegeId: c.kollege });
}

// ------------------------------------------------------------
//  LE DREHBUCH VERSION 3 (08.10.2026) — TROIS COUCHES DE PLUS
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md §5, §5 bis
//  et §6 ; docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.md §2 et §4.
//
//  ① LES QUATORZE CHAÎNES TRANSVERSALES (drehbuch-ketten.mjs), maillon par
//     maillon, chacun sous son profil et au jour où son objet existe.
//  ② LES TROIS AJOUTS DU §4 ET LES CLOCHES (drehbuch-zusatz.mjs) : l'import
//     Excel de la semaine du 30.11, la passe d'expérience par profil à l'acte
//     3, la session de 25 minutes au temps réel, les cloches relues chez le
//     bon profil.
//  ③ LA COUVERTURE (drehbuch-abdeckung.mjs), dérivée des deux registres que
//     l'app écrit elle-même : les 688 fonctions de seiten-abdeckung.json, les
//     vues du menu, les onglets du Mitarbeiter et les écrans du registre P5.
//
//  L'ORDRE EST VOULU, et il ne doit pas changer sans raison écrite : les
//  verdicts du registre sont indexés par `tag|profil|index`, où l'index est la
//  POSITION du geste dans la liste du profil. Les trois couches s'ajoutent
//  donc APRÈS le mouvement du sol, la couche vivante, le covoiturage et le
//  chat — comme les deux dernières l'ont fait le 11.09, et pour la même
//  raison. Les chaînes avant la couverture : une chaîne porte le FAIT, la
//  couverture ne porte que la lecture, et c'est le fait qui commande.
// ------------------------------------------------------------
const REPERE = {};
TAGE.forEach((iso, i) => { REPERE[`J${i + 1}`] = iso; });

const ORDNUNG = ["master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "qm", "mitarbeiter"];

// ① et ② ensemble, parce qu'un des ajouts du §4 (l'import Excel) EST un
// maillon de la chaîne T2 : son rang doit se compter avec les autres, sinon
// deux écrivains donnent deux rangs au même fait. Les ajouts sont donc écrits
// d'abord (sans rang), puis les chaînes les absorbent et numérotent tout dans
// l'ordre du temps.
const ZUSATZ_ROH = zusatzGesten({ repere: REPERE, ketten: [], profils: ORDNUNG });
const KETTEN = kettenBauen(DATENSATZ.periode, DATENSATZ.phasen, ZUSATZ_ROH.filter((z) => z.kette));
for (const m of KETTEN) {
  geste(m.tag, m.profil, m.text, null,
    { kette: m.kette, maillon: m.maillon, anker: Array.isArray(m.anker) ? m.anker : m.anker ? [m.anker] : undefined, deckt: m.deckt, glocke: m.glocke });
}
// Les cloches se calculent APRÈS les chaînes : elles lisent le champ `glocke`
// de chaque maillon, et nomment le rang que la numérotation a posé.
for (const z of zusatzGesten({ repere: REPERE, ketten: KETTEN, profils: ORDNUNG })) {
  if (z.kette) continue;   // déjà posé par les chaînes ci-dessus
  geste(z.tag, z.profil, z.text, null, { anker: z.anker, deckt: z.deckt });
}

// ③ la couverture. `dejaDeckt` évite qu'un élément reçoive DEUX écrivains :
// ce qu'une chaîne joue déjà n'est pas rejoué par une passe de couverture.
const DEJA_DECKT = new Set();
for (const iso of TAGE) for (const g of tage[iso].gesten) for (const d of g.deckt || []) DEJA_DECKT.add(d);
// 08.10.2026 (jour 1 et soir) — LA CHARGE DÉJÀ POSÉE, COMPTÉE ICI ET PASSÉE À
// LA PASSE DE COUVERTURE. Elle équilibrait ses paquets sur un jour dont elle ne
// voyait pas le reste (le sol, le cahier, le covoiturage, le chat, les
// maillons) : elle ajoutait donc le plus au jour qui en portait déjà le plus.
// Le compte se fait là où les gestes sont posés — une valeur, un écrivain.
const VORLAST = {};
Object.entries(REPERE).forEach(([rep, iso]) => { VORLAST[rep] = (tage[iso] ? tage[iso].gesten.length : 0); });
for (const a of abdeckungsGesten({ abdeckung: ABDECKUNG, struktur: STRUKTUR, repere: REPERE, dejaDeckt: DEJA_DECKT, profilsConnus: ORDNUNG, vorlast: VORLAST })) {
  geste(a.tag, a.profil, a.text, null, { anker: a.anker, deckt: a.deckt });
}

// — l'écriture
const akt1 = DATENSATZ.phasen;
const akteVon = (iso) => (akt1.find((p) => iso >= p.von && iso <= p.bis) || {}).name || "";
// — LES ANCRES SE VÉRIFIENT AVANT D'ÊTRE ÉCRITES (drehbuch-anker.mjs).
// Une ancre que l'app n'écrit nulle part n'est pas une ancre attendue, c'est
// une promesse : elle passe sous `ankerVorschlag` et jamais sous `anker`.
const ANKER = ankerWelt(process.cwd());
const PRUEFUNG = ankerPruefen(tage, ANKER.set, ANKER.gabarit);

const J0 = plusTage(DATENSATZ.periode.von, -1);
let md = `# VT2609 : le Drehbuch des 14 jours, jour par jour et profil par profil\n\n`;
md += `**Version 3**, générée le ${new Date().toISOString().slice(0, 10)} par \`src/__tests__/vt2609/welt/drehbuch.mjs\` depuis le sol (\`datensatz.json\`), le registre de couverture (\`src/diagnose/seiten-abdeckung.json\`), la structure de l'app (\`APP-STRUKTUR-LAUF-3.json\`) et le cahier (\`CAHIER-V10-14-TAGE.md\`, bloc BB bis). Chaque ligne est un geste à jouer sur l'application par le profil nommé ; l'oracle qui juge le résultat est \`orakel.json\`.\n\n`;
md += `La fenêtre est celle du concept du LAUF 3 : du ${dd(DATENSATZ.periode.von)} au ${dd(DATENSATZ.periode.bis)}2026, seize profils, quatorze chaînes transversales T1 à T14.\n\n`;
md += `Le J0 est le mercredi ${dd(J0)}2026, et ce n'est PAS un semis : le stock du monde est déjà sur le staging (concept §2, clause 480 : aucune nouvelle donnée n'entre). Le J0 est une LECTURE et une clôture — Diagnose D0 en lecture seule, relevé des semaines du 12.10 et du 19.10 sans y toucher, clôture d'octobre sous le profil Lohn (Lohn-Monat et Büro-Monat), contrôle des trente comptes de test dont le seizième, \`p-rolle-qm\`. Le Werksreset (décision 217) et le cleanup VT2609 (concept §11 point 5) ne sont pas des gestes de ce lauf.\n\n`;
md += `Les champs qu'un geste peut porter : \`kette\` et \`maillon\` (sa place dans une chaîne transversale), \`anker\` (l'ancre attendue à l'écran), \`deckt\` (les éléments de l'app qu'il joue, forme \`art:id\`), \`glocke\` (le profil chez qui sa cloche doit arriver), \`ref\` (la référence du fait dans le sol).\n\n`;
const json = { erzeugt: new Date().toISOString().slice(0, 10), version: 3, runId: DATENSATZ.runId, periode: DATENSATZ.periode, j0: J0, profile: ORDNUNG, tage: [] };
for (const iso of TAGE) {
  const t = tage[iso];
  md += `## ${dd(iso)} (${t.wochentag}) · acte ${akteVon(iso)}\n\n`;
  const jt = { datum: iso, wochentag: t.wochentag, akt: akteVon(iso), profile: {} };
  for (const profil of ORDNUNG) {
    const g = t.gesten.filter((x) => x.profil === profil);
    if (!g.length) continue;
    md += `### ${akt(profil)}\n\n`;
    g.forEach((x, i) => {
      const marques = [];
      if (x.kette) marques.push(`${x.kette}·${x.maillon}`);
      if (x.anker && x.anker.length) marques.push(`ancre ${x.anker.join(", ")}`);
      if (x.ankerVorschlag && x.ankerVorschlag.length) marques.push(`ancre PROPOSÉE, à confirmer : ${x.ankerVorschlag.join(", ")}`);
      if (x.glocke) marques.push(`cloche chez ${x.glocke}`);
      md += `${i + 1}. ${x.text}${marques.length ? ` _(${marques.join(" — ")})_` : ""}\n`;
    });
    md += "\n";
    jt.profile[profil] = g.map((x) => {
      const o = { text: x.text, ref: x.ref };
      for (const k of ["kette", "maillon", "anker", "ankerVorschlag", "deckt", "glocke"]) if (x[k] != null) o[k] = x[k];
      return o;
    });
  }
  json.tage.push(jt);
}
mkdirSync(ZIEL, { recursive: true });
writeFileSync(join(ZIEL, "DREHBUCH-14-TAGE.md"), md);
writeFileSync(join(ZIEL, "DREHBUCH-14-TAGE.json"), JSON.stringify(json, null, 1) + "\n");
const n = json.tage.reduce((s, t) => s + Object.values(t.profile).reduce((u, g) => u + g.length, 0), 0);
const nKette = KETTEN.length;
const gedeckt = new Set();
for (const t of json.tage) for (const gs of Object.values(t.profile)) for (const g of gs) for (const d of g.deckt || []) gedeckt.add(d);
console.log(`VT2609 · Drehbuch v3 écrit — ${TAGE.length} jours, ${ORDNUNG.length} profils, ${n} gestes, ${nKette} maillons de chaîne, ${gedeckt.size} éléments couverts par un geste (${ZIEL})`);
console.log(`VT2609 · ancres — ${ANKER.set.size} ancres connues de l'app (trois sources : registre de couverture, registre P5, code) et ${ANKER.quellen.gabarit} gabarit(s) de famille (${ANKER.gabarit.praefixe.length} préfixe(s), ${ANKER.gabarit.suffixe.length} suffixe(s)), ${PRUEFUNG.bestaetigt} ancres de geste CONFIRMÉES, ${PRUEFUNG.vorschlaege.size} seulement PROPOSÉES`);
if (PRUEFUNG.vorschlaege.size) {
  const liste = [...PRUEFUNG.vorschlaege.entries()].sort();
  writeFileSync(join(ZIEL, "DREHBUCH-ANKER-VORSCHLAEGE.json"), JSON.stringify(
    { _: "Les ancres que le Drehbuch v3 attend et qu'AUCUNE des trois sources de l'app ne connaît. Elles ne sont pas écrites comme des ancres (champ `ankerVorschlag`, jamais `anker`) : une recette ne doit pas chercher ce qui n'existe pas. À chacune, la fenêtre des recettes nomme l'ancre réelle, ou l'app la pose.",
      erzeugt: new Date().toISOString().slice(0, 10), anzahl: liste.length,
      vorschlaege: liste.map(([anker, gesten]) => ({ anker, gesten })) }, null, 1) + "\n");
  console.log(`VT2609 · ${liste.length} ancre(s) seulement proposée(s), écrites dans DREHBUCH-ANKER-VORSCHLAEGE.json`);
}

// Le fichier des motifs, écrit par le même geste que le Drehbuch : un élément
// de l'app a un geste OU un motif, et les deux listes doivent se tenir à jour
// ensemble, sinon le plan de couverture juge une photo périmée.
// UN `deckt` QUI NOMME UN ÉLÉMENT HORS DE L'INVENTAIRE SE DIT, il ne se tait
// pas : l'inventaire APP-STRUKTUR est une PHOTO (08.10, 02 h 08), et le
// registre des ordres a continué d'avancer depuis. Un geste qui couvre une
// clause plus récente que la photo est un bien, pas un défaut — mais il ne
// doit pas compter dans les 1 300, et le nombre doit se lire.
const horsInventaire = [...gedeckt].filter((x) => !STRUKTUR.elemente.some((e) => `${e.art}:${e.id}` === x)).sort();
if (horsInventaire.length) {
  console.log(`VT2609 · ${horsInventaire.length} élément(s) couvert(s) par un geste mais HORS de la photo de l'inventaire (plus récents qu'elle) : ${horsInventaire.join(", ")}`);
}

const motive = motiveSchreiben({ struktur: STRUKTUR, abdeckung: ABDECKUNG, gedeckt });
writeFileSync(join(ZIEL, "DECKUNG-MOTIVE-LAUF-3.json"), JSON.stringify(motive.liste, null, 1) + "\n");
console.log(`VT2609 · motifs écrits — ${motive.liste.length} éléments sans geste : ${JSON.stringify(motive.zaehlung)}`);
if (motive.ohne.length) {
  console.log(`⚠ ${motive.ohne.length} élément(s) sans geste NI motif — le lauf ne peut pas partir :`);
  for (const x of motive.ohne.slice(0, 40)) console.log(`   ${x.art}:${x.id}`);
  if (motive.ohne.length > 40) console.log(`   … et ${motive.ohne.length - 40} autres`);
}
