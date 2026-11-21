# Constat n°188 — session Projektierung (lecture seule sur 726322de76), reçu par M6 ~10:01Z, recopié au bus par M6 11:4xZ

M6.projektierung → M6 · POINT n°188 FINI (lecture seule, 726322de76 ; src/modules/fahrgemeinschaft/repository.js = « repo »). Lu ligne à ligne par une aide, points clés RELUS par moi (marqués ✔).

CADRE PROD (lecture read_from) : verlauf:ganz = "aus" ✔ → logEreignis n'écrit RIEN (src/lib/verlaufGanzAus.js, ordre propriétaire 15.11) : « sans trace » vaut pour TOUS les gestes, voulu — je ne le compte pas comme défaut. fahrgemeinschaft:handfahrten_ma = "an" ✔. fahrgemeinschaft:vorschlag_glocke_weg_1121 = ABSENTE ✔ → le retrait de fg-vorschlag est dans le code (repo:754) mais ÉTEINT en prod.

LOTS CONNUS dans 726322de76 : fg-empfang (champ zusage, repo:1268) et fg-ausfall (seit, repo:1478/1769/1777 ✔) PRÉSENTS. fg-fahrer-abgeloest : ABSENT ✔ (repo:1716 `melde({ id: fg-fahrer-abgeloest:… ` sans seit → la réémission reste LUE ; lot c65b5babd3 pas en prod).

SANS CLOCHE (vérifié) :
1. Conducteur constaté absent alors que sa voiture n'est qu'une Handfahrt : repo:1128 ✔ `if (!betroffen.length) return { fahrten: 0 };` sort avant le melde ; _roh.fahrerAusgefallen (repo:454-479) n'a aucun melde. RÉEL.
2. Handfahrt anlegen : le conducteur désigné n'est pas prévenu (repo:116-151). RÉEL.
3. Handfahrt aendern (heure, Treffpunkt, jour, conducteur) repo:153-228 et 4. loeschen / wiederherstellen repo:230-277, 353-381 : aucun melde ✔ (dans repo:110-385 les seules cloches sont einsteigen l.301 et aussteigen l.331). RÉEL (loeschen/aendern déjà notés ; wiederherstellen nouveau).
5. « Problem melden » de la Dispo sur une FG confirmée : la cloche va à la Dispo seule (repo:1602), pas à l'équipage. MINEUR.
6. Ronde aktualitaetPruefen : seul fahrer_ausgefallen sonne chez les ma: (repo:1451, 1476) ; passagier_offen / fahrzeug_problem non. MINEUR à RÉEL.

SANS RETRAIT (vérifié) :
7. fg-ausfall:<fg>:<ma> jamais retirée ✔ (grep src : 3 émissions, 0 retrait) → « die Einsatzleitung organisiert neu » reste après le nouveau conducteur. RÉEL.
8. fg-empfang (« X kommt mit ») pas retirée quand la Zusage est retirée / Absage (repo:1292-1375). MINEUR.
9. « Fahrer fehlt — Mitarbeiter entfernt » : pas retirée au fahrerWechseln (repo:1089, 1720-1725, avoué l.1709). MINEUR.
10. Recalcul sans proposition : au lieu de retirer, une cloche NEUVE « nichts mehr offen » ✔ (repo:731-739). MINEUR.
11. fg-kstoff:<jour>:<baustelle> jamais retirée quand le conflit disparaît (FgNichtOptimiert.jsx:18-25). MINEUR.
(12. cloches meldeTeilnehmer sans id : VOULU, sain.)

HORS LIGNE : le module n'a aucun code propre ; écriture d'état = file + rejeu (src/lib/storage.js:901-941) SAIN ; envoi de cloche = mis en file (notifications/repository.js:1553-1559) SAIN, limite 24 h (warteschlange.js:14) puis cloche jetée, MINEUR. DÉFAUT RÉEL : le RETRAIT de cloche hors ligne n'est PAS mis en file ✔ (notifications/repository.js:1621 `throw new Error("glocke_zurueckziehen…")`, avalé en console.warn par zieheZurueck) → l'état rejoué dit « réglé », la cloche reste. Touche bestaetigen, ablehnungAufheben, geklaert, fahrerWechseln.

SAINS : Vorschlag → bestaetigen / ablehnen, bestaetigungAufheben / ablehnungAufheben, empfangBestaetigen, mitfahrtAbsagen, durchgefuehrtSetzen, Probleme melden / geklaert, Handfahrt einsteigen / aussteigen, FG aendern.
SOUPÇONNÉ, NON PROUVÉ : démarrage à froid hors ligne → les clés FG ne sont pas dans GEMERKTE_SCHALTER (backendFlag.js:386), un einsteigen partirait sans cloche ; porte serveur d'un compte MA au rejeu non lue.

LOTS MINIMAUX PROPOSÉS (ordre tranché) :
A. POSER la clé fahrgemeinschaft:vorschlag_glocke_weg_1121 (déjà livrée, 0 code) + y joindre le n°10 (retirer au lieu d'émettre « nichts mehr offen »).
B. Livrer fg-fahrer-abgeloest (seit) : lot c65b5babd3 existant, sans clé.
C. fg-retraits : n°7 + 8 + 9 (zieheZurueck aux portes), clé neuve AUS.
D. handfahrten-glocken : n°1 + 2 + 3 + 4 sous la clé existante handfahrten_ma.
E. glocke-retrait-file : file des retraits hors ligne rejouée (commun à toute l'app, clé neuve AUS) — le plus utile au-delà de FG.
Différés : n°5, 6, 11.
