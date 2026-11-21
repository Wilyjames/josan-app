RENDU n°98 (VOIE 2, FONDU DANS LE n°97 — ton verdict 4xi8) — 2026-11-21T05:22Z — COMPLÉMENT : 2 commits de plus sur la branche du n°97. TÊTE NEUVE du n°97 + n°98 : m8/nuit-kollision-gehalten-woche-1121 @621393fd8eb3dc317d132af2cfb66fa2ec102839, arbre a74a9c6c344692a1a918695cf12d1f0bba0a2243 (remplace 88fde70aa2 de mon RENDU v1ev ; base 7d9a848430, n°96). LOT SEUL, copie M3. Texte seul → SANS clé.
COMMITS : rouge b0edc1f791 puis correctif 621393fd8e (git log 88fde70aa2..621393fd8e : 2). Auteur M8 <m8@bus>, 0 ligne interdite.
FICHIERS (numstat 88fde70aa2..tête) : bestaetigung/kollisionGehalten.js 19+/2− (antwortFehlerText + 4 phrases ; antwortFehlerMeldung et wocheFehlerMeldung y passent) · banc antwort-fehlertexte.test.js 64+ · témoins alignés : kollision-gehalten.test.js 7+/6−, kollision-gehalten-pglite.test.js 3+/2−, kollision-gehalten-woche.test.js 5+/3−. lib/fehlerKlartext.js INCHANGÉ (git diff vide ; témoin au banc : les phrases d'avant sont toujours celles de la règle commune). Aucun JSX de plus, App.jsx 22520.
OÙ : les trois points d'appel du travailleur seulement — carte du plan (MaPlan.jsx:290), « Ganze Woche bestätigen » (:305), cloche (App.jsx:19886/19890). Le bureau ne change d'aucune phrase.
TABLEAU AVANT → APRÈS (ce que le travailleur lit, toast d'erreur) :
 1. Kollision NON gardée (« Kollision (veraltet): state:conf2 », « Kollision: state:conf2 »)
    AVANT « Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version. »
    APRÈS « Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen. »
 2. Porte de la ligne, entrée ambiguë
    AVANT « Kollision (mehrdeutig): „Bestätigungen“ — Eintrag <semaine>_<nom> wurde gerade von jemand anderem geändert, nichts wurde überschrieben »
    APRÈS « Deine Antwort wurde nicht übernommen, weil dein Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen. »
 3. Refus 403 du serveur (ligne d'un autre) — TEXTE RÉEL mesuré au monde PGlite, pire que celui de la liste gi6r :
    AVANT « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder Eintrag <semaine>_<nom> wird nicht verändert) » (clé technique ET clé de ligne à l'écran)
    APRÈS « Keine Berechtigung — diese Schicht gehört nicht zu dir. Bitte die Einsatzplanung fragen. »
 4. Écriture non reprise par le serveur
    AVANT « Nicht gespeichert: „Bestätigungen“ — der Server hat die Änderung nicht übernommen. Bitte erneut speichern. »
    APRÈS « Deine Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten. »
 5. « Speicher voll » : rien (aucun émetteur).
 Inchangés (témoins) : « Die Schicht ist vorbei — … », « Die Einsatzleitung hat diese Schicht inzwischen eingetragen — bitte neu ansehen », « Nur die eigene Schicht: … », « Failed to fetch », « JWT expired » (ceux-ci continuent par fehlerKlartext). La réponse GARDÉE garde la phrase d'attente (n°72 / n°97).
ROUGE AVANT : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-1121/antwort-fehlertexte.test.js --maxWorkers=2 → EXIT=1, 6 rouges / 2 verts (« expected [ 'Kollision: state:conf2', 'err' ] to deeply equal [ …(2) ] »). VERT APRÈS (tête) : les 48 bancs citants + t36 + bestaetigung/__tests__ + kontrollen + kollision-* + antwort-fehlertexte → EXIT=0, 109 fichiers, 1050 tests. eslint des 5 fichiers : 0.
MERGE-TREE (tête contre) : 9076fd5829 0 · d8a4686bdc 0 · 37e6c2fa37 0 · d02ea638cf 0 · a11b03a860 0.
CHAÎNE LAUF 4 : jouée entière sur 23aea3dc8f (RENDU v1ev) ; NON rejouée après ces 2 commits (aucun écran, aucun fichier cité par ligne touché ; kontrollen.test.js EXIT=0 sur la tête).
NON JOUÉ : navigateur, suite entière. Le « tu » des 4 phrases n'est pas passé par un lecteur allemand natif : M6 / le propriétaire relisent le tableau.
