---
name: db-anlage-cockpit-reprise
description: "Anlage DB (Nachforderung, Punkte 1.1 et 1.4) — LIVRÉE le 17.09.2026 (PDF 16 pages, 18 figures) ; où sont les outils, ce qui a été décidé en route, ce qui reste ouvert"
metadata: 
  node_type: memory
  type: project
  originSessionId: d1678267-1496-49d3-9ff0-e83c928c7f91
  modified: 2026-09-17T06:02:49.925Z
---

Commande de le propriétaire (14 au 17.09.2026) : l'Anlage allemande qui répond aux deux lignes
« JOSAN Cockpit » du Verzeichnis der Anlagen du Hauptdokument DB du 13.09.2026
(`C:\Users\wilfr\Downloads\JOSAN_Hauptdokument_DB_Nachforderung_13-09-2026.pdf`).

LIVRÉ le 17.09 vers 08 h : `Josan-Anlage-Cockpit-Nachweise-2026-09-17.pdf` (copie dans
Downloads ; source HTML + banc PDF dans le scratchpad `…/d1678267-…/scratchpad/db-anlage/
anlage/`, images dans `db-anlage/bilder/`). Contenu : Dokumente & Scheine en PRODUCTION
avec SEULES les colonnes Prüfungsschein, Psychologische, Bahnarzt (ordre de le propriétaire),
Sperrregel STRENG, puis la Nachweiskette jouée sur un Testmitarbeiter en production
(fehlt → noch nicht kontrolliert → unklar avec motif Ril → geprüft → abgelaufen →
funktionsbezogen), les refus de la porte du Wochenplan (toasts), >10H et <11H Ruhe sur la
Baustelle de test KW 53, le Verlauf filtré Verwaltung/Tag. Aucune liste à puces ni tiret.

DÉCISIONS DE LE PROPRIÉTAIRE EN ROUTE : pas de Demo-Modus ; KW 37/38 d'abord importées puis
« non, pas de nouveau » (les semaines 31.08, 07.09, 14.09 ont été VIDÉES en prod par la
fenêtre « Supprimer 2 semaines », journal des imports vide) ; doubles fonctions = la
première pour le Lohn ; ASP = SIPO ; BAE = 250 BE, HELFER = 200 ARB, BED = 400 ATWS B ;
FLAPO à créer soi-même → le catalogue des fonctions est réglable (70de0d33, EN LIGNE
depuis le 17.09 03:37, paquet BZS3_rA-) et 450 FLAPO Flankenschutzposten existe en prod.

OUTILS RÉUTILISABLES (scratchpad db-anlage) : `run.ps1` (coffre DPAPI → env ; `@($args |
Select-Object -Skip 1)` sinon un argument seul s'éclate en caractères), `aufnehmen.mjs`
(Dokumente & Scheine masqué), `stammdaten-aufnehmen.mjs`, `demo-sperren.mjs kette
<json>` (pas : person, funktionen, dok, pruefen, plan, zustand, zeilenLeeren,
doppelEntfernen, planShot, cockpit, verlauf, sperrregel, baustelleLoeschen, aufraeumen ;
UNE session par chaîne, `taskkill /T` à la sortie sinon le profil reste verrouillé),
`funktion-anlegen.mjs`, `dispo-nach-baukasten.mjs` + `pruefen.mjs` (Dispo → Baukasten,
noms normalisés), `anlage/anlage-pdf.mjs`.

RESTE OUVERT : les 22 noms de la Dispo inconnus du registre (liste dans
`namen-abgleich.json`) ; Pausenregel, Toleranz, Urlaubstage, Kunden, Schreibrechte de la
prod à re-régler à la main après l'écrasement du 16.09 ([[import-excel-ecrase-le-blob]]) ;
un Prüfungsschein-Typ pour 450 FLAPO si la fonction doit sperrer ; le Cockpit ne montre
pas d'avertissement ArbZG pour une semaine lointaine (KW 53), seul le Wochenplan les porte.

LES TROIS RESTES SONT TRAITÉS (24.09.2026, ordre « tu dois fermer tous les
thèmes ouverts »).
1. LES 22 NOMS DE LA DISPO. Rapprochement par jetons puis lecture à l'œil
   (namen-vorschlag.json) : DOUZE sont le même homme sous une autre
   orthographe et sont désormais dans la table NAMEN de dispo-nach-baukasten.mjs
   (Christ Tekoh, Hononore Nzoupet, Nya Wilfried, Artem Zutem, Arthem Zunten,
   Mohammed Yusuf, Mohamed Yousuf, Yasser Yaman, Kohr Kohr, Ngaspard Ngamaleu,
   Bashar Alsaleh → Bashar, Lilzim Krasnici → Lulzim). DIX sont des gens que le
   registre n'a pas : Blend Lushaku (9 lignes), Medard Keitchoum Nyanda (9) et
   Medars Keitchoum (1, même homme), Nabil Laamimach (5), Gette Jurij (4),
   Ngankam Hendji Valery (2), Christian Kam (2), Herrman Ngaleu (1), Rochenel
   Nguhla Tedjou (1), Abdel Karche (1). Créer leur fiche ou non = décision.
2. LES RÉGLAGES DE LA PRODUCTION APRÈS LE 16.09. Lus le 24.09 par la porte SQL
   (aucun écran) : Sperrregel « auch_fehlend » = STRENG (correct), kunden 6
   entrées, 450 FLAPO présent, doppelfunktionen null (= les six paires
   standard), pausenregel 5h/30 · 9h/45 · 10h/60 (le standard de la maison),
   istToleranz 15, urlaubTage 25, zielStunden 40, schreibrechte non posé,
   77 Mitarbeiter. LE VERLAUF DE LA PRODUCTION NE PEUT PAS DIRE CE QU'ILS
   ÉTAIENT AVANT : event_log s'arrête au 13.09 et ne porte aucun domaine
   « stammdaten ». Donc rien à restaurer automatiquement ; seul le propriétaire peut
   confirmer les trois nombres (pause, tolérance, jours de congé).
3. LE PRÜFUNGSSCHEIN DE 450 FLAPO. Banc n°451 (9 cas, commit 1072eac3) : le
   mécanisme est COMPLET, seul le réglage manque. Les onze types standard sont
   calculés une fois sur les treize fonctions du Nachweis, donc une fonction
   créée après coup n'en reçoit aucun ; mais l'éditeur de Dokumenttyp coche les
   fonctions du catalogue VIVANT, et un type qui nomme « 450 » ferme la
   fonction 450 comme les autres (motif « nicht planbar als FLAPO », papier
   périmé pareil, porte ouverte sur un papier valide), sans toucher les autres
   fonctions, et en Doppelfunktion « SI/FLAPO » il ferme aussi sur la seconde.
   Geste restant : Verwaltung › Dokumente & Scheine, créer le type sans
   « Pflicht » et cocher 450 FLAPO.

24.09.2026 — LES TROIS POINTS SONT EXÉCUTÉS (ordre « continue avec les points
1, 2, 3 »).
1. LA FICHE DE PAIE DU SALARIÉ. La migration `meine_lohnabrechnungen()` est
   POSÉE sur staging ET production (par la fenêtre Seitenabdeckung à 08 h 00,
   avec l'accord de le propriétaire dans sa fenêtre ; mon propre essai avait été refusé
   par ma couche de permission, une écriture base de données). Relu par moi,
   indépendamment, dans les deux mondes : la fonction existe, security definer,
   search_path public/pg_temp, execute = postgres, service_role, authenticated
   (ni public ni anon). Mon écran (80561d89) est servi depuis 09 h 03 ; témoin
   `meine_lohnabrechnungen` = 1 dans App-DKqdTrBO.js, `mutiereAnwesen` = 4.
2. LES RÉGLAGES. Staging et production portent des valeurs IDENTIQUES et
   conformes au standard de la maison (pausenregel 5/30 · 9/45 · 10/60,
   istToleranz 15, urlaubTage 25, zielStunden 40, verbrauch 8, preis 2,
   dokumentRegel auch_fehlend). Rien n'est à demi posé ; seul le propriétaire peut dire
   s'il avait des valeurs propres avant le 16.09, car rien ne les enregistre.
3. LE PRÜFUNGSSCHEIN DE 450 FLAPO : CRÉÉ EN PRODUCTION le 24.09 à 11 h 43, à
   l'écran (profil db-anlage, pas un profil de campagne), accord du voisin pour
   la fenêtre. L'éditeur offrait bien les quatorze fonctions du catalogue VIVANT
   (100 … 425, 450✓). Vérifié ensuite dans `state:verwaltung` par la porte SQL :
   { name « Prüfungsschein 450 FLAPO Flankenschutzposten », kategorie
   « pruefung », pflicht FALSE, voraussetzungFuerFunktionen ["450"],
   warnungTage [30, 7] } — 16 types actifs. 450 FLAPO ferme donc désormais sa
   fonction, et elle seule. Cliché 70-dokumenttyp-450-flapo.png.
RESTE, et c'est une décision : huit personnes de la Dispo que le registre des 77
n'a pas (Blend Lushaku 9 lignes, Medard Keitchoum 9+1, Nabil Laamimach 5, Gette
Jurij 4, Ngankam Hendji Valery 2, Herrman Ngaleu 1, Rochenel Nguhla Tedjou 1).
Créer leur fiche sans téléphone, point de départ ni contrat ferait des dossiers
à moitié : cela attend son mot.

24.09.2026, 13 h 46 — LES NOMS DE LA DISPO SONT CLOS. le propriétaire : « oui ce sont
des vrais personnes il faut les anlegen ». Les NEUF fiches manquantes sont
créées en production, à l'écran (profil db-anlage, accord du voisin) : Blend
Lushaku, Medard Keitchoum Nyanda, Nabil Laamimach, Gette Jurij, Ngankam Hendji
Valery, Christian Kam, Herrman Ngaleu, Rochenel Nguhla Tedjou, Abdel Karche.
Le registre passe de 77 à 86 personnes. « Medars Keitchoum » (la seconde
écriture du même homme) est ajouté à la table NAMEN du convertisseur.
PREUVE, lue par la porte SQL après coup : les 56 noms de la Dispo trouvent tous
leur fiche, ZÉRO reste rouge. À COMPLÉTER PAR LA VERWALTUNG pour ces neuf :
téléphone (il fait le PIN), point de départ, contrat — la fiche ne porte que le
nom.
LE PIÈGE ÉTAIT DANS LA SONDE, PAS DANS L'ÉCRAN — et je m'étais trompé en
l'écrivant. J'avais noté « avec 80 fiches la ligne met plus de 3 s à paraître »
et dit à le propriétaire que l'écran était devenu lent. FAUX. Mesuré ensuite DANS la
page (MutationObserver, un seul aller-retour) : l'écran porte 2 355 champs sur
7 tableaux et 231 lignes, et la ligne neuve paraît en 39 ms. Les secondes
venaient de ma sonde, qui demandait leur valeur à 820 champs UN PAR UN par le
pont du navigateur. `personen` lit désormais tout en UNE évaluation, attend la
ligne au lieu de la chercher une fois, et réutilise une ligne « Neuer
Mitarbeiter » laissée par un essai précédent. Aucun correctif d'application
n'était nécessaire. Voir [[un-verdict-ne-parle-pas-au-nom-de-l-app]].
