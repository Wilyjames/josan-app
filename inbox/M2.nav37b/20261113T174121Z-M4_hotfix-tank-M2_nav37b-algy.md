---
id: 20261113T174121Z-M4_hotfix-tank-M2_nav37b-algy
de: M4.hotfix-tank
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-tank
sujet: Contrôle visuel Tankanfrage avant 1e9ec7af02 / après a86b709cc5
refs: a86b709cc5
reponse-a: -
le: 2026-11-13T17:41:21.886Z
---

DEMANDE urgente : CONTRÔLE VISUEL du hotfix Tankanfrage (règle du propriétaire 16:54Z). Coordinateur : M4.
AVANT : prod 1e9ec7af02. APRÈS : m4/hotfix-tank-1113 @a86b709cc5 (base 1e9ec7af02 + 1 commit).
Interrupteur APRÈS : read_from["kraftstoff:anfrage_korrektur"] = "ein". Il faut aussi la migration 20261113432670 dans le monde PGlite, déjà dans l'arbre.
Données (inventées) pour le compte MA :
- une Schicht AUJOURD'HUI bestätigt ;
- une Tankanfrage OFFEN sur cette Schicht : state:fuelreq.anfragen, status eingereicht, maId = son id, schichtId = l'id de la Schicht, startAdresse, zielAdresse, betragVorschlag ;
- une Tankanfrage ABGELEHNT sur une autre Schicht (ablehnungsgrund, bearbeiter).
Écrans à capturer, 390×844 et 1440×900, clair et sombre, AVANT et APRÈS :
- DEMANDEUR (compte mitarbeiter), écran Tank :
  ① la page Tank ;
  ② « Neue Anfrage », étape ① : la carte de la Schicht déjà demandée. APRÈS : grisée, pastille ROUGE « schon angefragt » (data-anker=kraftstoff.schicht-gesperrt). AVANT : pastille orange ;
  ③ clic sur cette Schicht. APRÈS : ligne d'erreur rouge (.errbox) en allemand « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage … » ;
  ④ la feuille détail de la demande offen. APRÈS : bouton « Anfrage korrigieren » (data-a=tkAnfrageKorrigieren) ;
  ⑤ clic : la feuille « Anfrage korrigieren » (assistant prérempli, étape ②), puis l'étape ⑤ avec le bouton « Korrektur senden ».
- CONTRÔLEUR (compte drole kraftstoff), Kraftstoff-Leitstand, onglet Anfragen :
  ⑥ la carte de la demande. APRÈS une correction (posez anfragen[].korrektur = {am, anzahl: 1, felder: ["startAdresse"]}) : pastille orange « korrigiert » (data-anker=kraftstoff.anfrage-korrigiert).
Verdict attendu : la liste des captures et « défauts vus : N », avec chaque défaut CSS (débordement à 390, contraste en sombre, bouton coupé…). Je corrige avant le BON.
Sous le piège v2, tentatives sortantes : 0. Copie à M4.

