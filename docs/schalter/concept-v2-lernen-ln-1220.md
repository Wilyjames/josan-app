# `concept:v2_lernen_ln_1220` — apprentissage : chaque pièce reliée à sa semaine de prestation, date de réception gardée, délai mesuré (C3, 20.12.2026)

**Clé** : `read_from["concept:v2_lernen_ln_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/v2/gedaechtnis/lernenLn1220.js#lernenLnAn`, « an » strict). Aucune lecture serveur nouvelle, aucune migration.

**Profil** : kein Bildschirm — Lese- und Rechenbaustein des Gedächtnisses (V2). Er rechnet nur auf dem, was die bestehende
Lesefunktion des LN-Rücklaufs schon gelesen hat (gleiche Rechte: Geschäftsführung, LN-Management, Teamleitung, Qualitätsmanagement
und Statistik alle Nachweise; ein Sakra nur seine eigenen). Ein Mitarbeiter sieht nichts Neues.

**Retour** : concept V2, partie B, §15.1 « Correction de conception » point 5, l. 1148 (RESTE-CONCEPT-1220, ref 15-12) : « Relier
les pièces à la semaine de prestation lorsque cette identité existe. Garder la date de réception pour mesurer les délais. » Avec le
point 1 : « Conserver pour chaque observation le lundi de la semaine ISO avec son année ». Ordres n°70 point 2 et n°72 de COORD2.

**Pourquoi** : `gedaechtnis/` n'avait aucun lecteur de LN ni de justificatifs pour l'apprentissage. Le retour des LN
(`v2/ln/ruecklauf.js`, clé concept:v2_ln_ruecklauf_1219) agrège les délais, mais ne garde pas, par semaine de prestation, les dates
de réception de chaque pièce.

**Ce que fait la clé AN** (`lernenLn`, pur) :
- entrée : la réponse DÉJÀ LUE de `v2_ln_ruecklauf_lesen` (par pièce : jour de la Schicht, version, date de remise ; aucun
  identifiant, aucune personne, aucun montant) et, si un lecteur les fournit, des justificatifs de même forme ;
- par semaine de prestation (lundi ISO, année ISO, « KW 49/2026 (ab 30.11.2026) ») et par sorte de pièce : pièces, reçues, sans
  réception ; chaque date de réception GARDÉE (jour de Berlin, TT.MM.JJJJ) avec son délai en jours ; médiane sur la première remise
  (une pièce corrigée garde la date de sa dernière remise : gardée, marquée, hors médiane — même règle que le retour des LN) ;
- réception absente → « Eingangsdatum nicht gelesen » ; jour de prestation illisible → « Leistungswoche nicht gelesen » ; lecture
  en erreur → « nicht gelesen » ; aucune première remise → « nicht gemessen ». Jamais une date ni un 0 inventés.
- justificatifs : aucun lecteur de justificatifs avec un jour de prestation n'existe aujourd'hui → « Belege: nicht gelesen (kein
  Leser mit Leistungstag) ».

**Empfehlung: an** — lecture seule sur des données déjà lues ; rien n'est écrit, envoyé ni affecté.

**À allumer avec** : `concept:v2_ln_ruecklauf_1219` (la lecture des LN ; AN en prod). Sans elle, l'entrée LN est « nicht gelesen ».

**Rückweg** : clé absente, illisible ou ≠ "an" → `lernenLn` rend `{ gelesen: false, text: "nicht gelesen" }` AVANT de lire son
entrée. Aucun fichier de l'app n'importe le module (banc ①) : app identique à l'octet. En base : rien n'est écrit, rien à défaire.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie ni de projet lue ou écrite ; « LN » = pièces de prestation.

**Fichiers** : `src/modules/v2/gedaechtnis/lernenLn1220.js` (neuf ; importe seulement la carte des clés et le kern) ;
`src/modules/v2/pilot/plan.js` (1 ligne, phase vorbereitung). `lernen1219.js` et `ln/ruecklauf.js` (fichiers proposés) ne sont PAS
touchés : leurs bancs exigent qu'aucun fichier de l'app ne les importe ni ne nomme leur moteur, et `ruecklauf.js` garde sa liste
d'imports exacte — le lecteur vit donc à côté, dans `gedaechtnis/`.

**Bancs** : `src/modules/v2/gedaechtnis/__tests__/lernen-ln-1220.test.js` — ① clé AUS = référence calculée dans le même processus
(clé absente), à l'octet, entrée piégée jamais lue, aucun importeur dans l'app ; ② clé AN : semaines (passage d'année : KW 53/2026),
dates de réception de Berlin gardées, délais, médiane, mêmes semaines et jours que `ruecklauf.js` ; ③ « nicht gelesen » /
« nicht gemessen » ; ④ lecture seule. UTC et Europe/Berlin, sous la wache stricte.

**Standardwerte** : aucun seuil ; semaine ISO (lundi) ; jour de réception à l'heure de Berlin ; période = celle de la lecture du
retour des LN (84 jours, migration 20261219693000).
