# M8.personal — circuits Disposition ↔ travailleurs (nuit 20→21.11)
Mise à jour : 2026-11-21T01:18:04Z. Bases : 5e218490a6, puis 3858760959 pour les lots neufs.

## Lots
| lot | branche @ tête | état |
|---|---|---|
| chat-ruecknahme-glocke | m8/nuit-chat-ruecknahme-glocke-1121 @ 10391eacb7 | RENDU (+ complément hors ligne), VIVANT (ChatFil ouvert par « Alle Funktionen ») |
| vw17-lesefehler-inert | m8/nuit-vw17-lesefehler-inert-1121 @ abcf6c72cf | RENDU (règle du miroir de M6) — lot SEUL, OUI de M3 |
| dokument-angefordert-glocke | m8/nuit-dokument-angefordert-glocke-1121 @ 2a4b6e9469 (base 3858760959) | RENDU, VIVANT |
| mitteilung-loeschen-glocke | m8/nuit-mitteilung-loeschen-glocke-1121 @ 482128f816 | RECTIFIÉ : écran MsgsView NON MONTÉ → à retirer de la file (message jx5w) |
| R9 verwaltung:lesefehler_nicht_planbar | r9-lesefehler/ (24 captures) | ÉCHEC à la base (clé inerte), correctif = lot vw17 |
| R9 abwesenheit:zurueck_frisch | r9-zurueck-frisch/ (14 captures) | PASS |
| ENQUÊTE abwesenheit:zurueck_frisch | message jxb7 | rendue |

## Circuits
| module | circuit | état |
|---|---|---|
| chat | MA écrit (chantier / Abteilung / privé) → cloche Dispo ou collègue → lecture solde la cloche | vérifié sain (portes) |
| chat | MA retire son message (30 min) → cloche du destinataire | défaut → lot chat-ruecknahme-glocke |
| chat | MA corrige son message → la cloche garde l'ancien aperçu | non corrigé (hors lot, décision M6) |
| chat | Dispo écrit (dispoSenden) → cloche MA | portes lues, saines ; ATTENTION : DispoChatFaeden / DispoPosteingang vivent dans le portail mort d'App.jsx l.5810 — le chemin vivant est dispoteam/komm (M8.planung) |
| mitteilungen | MsgsView (Mitteilungen Dispo → MA, 🗑/✎) | écran NON MONTÉ (anfrZiel jamais posé) — constat envoyé |
| mitteilungen | warteschlange / useAnfragen (file des Anfragen de Team) | pas encore lu |
| notifications | cloche « Neue Mitteilung » non soldée quand le MA lit le fil Disposition (maTeamB1/DispoFaden.jsx) | non corrigé, passé à M8.planung |
| notifications | balayage aufraeumen.js (familles antrag, beleg-fehlt, schicht-zuweisung, funktionen-bestaetigt) | lu : chat et mitteilung n'y sont pas, d'où les retraits unitaires des lots |
| notifications | lu / non lu, « Alle gelesen », lesemarkierung, push, nichtStoeren | pas encore lu |
| verwaltung | réclamation de pièce (dokumentAnfordern) → cloche + carton profil MA → pièce enregistrée | défaut → lot dokument-angefordert-glocke |
| verwaltung | carton « Dokument angefordert » fermé par simple lecture de la cloche (ProfilMaquette.jsx:308) | non corrigé, à trancher (M3/M6) |
| verwaltung | lecture tombée de state:verwaltung → verdict planbar | défaut (clé inerte) → lot vw17 |
| verwaltung | Dokumente : dépôt, contrôle (dokumentPruefen), Ablauf (dok-ablauf-ma), Schulungen, PSA, Urlaubskonto | pas encore lu |
| abwesenheit | MA retire sa demande (zurueckziehen) | R9 PASS ; constats M3 : bouton absent du détail Team › Gesendet ; course deletedAt (zeilenSchreiber ne regarde pas deletedAt) à vérifier |
| abwesenheit / antraege | demande → décision Dispo → cloche/Mitteilung MA → effet planning | pas encore lu (constat seul, M3) |
| ma (écran Anträge hérité) | ligne d'un Antrag à 390 px avec « ↩ Antrag zurückziehen » : texte écrasé en colonne d'un caractère | défaut CSS signalé (pour M8.css-mobile), capture r9-zurueck-frisch/an-weg-390-hell.png |
| koordination / todo | Aufgaben, Ziele, Entscheidungen entre profils du bureau (cloches aufgabe:, ziel:, entscheidung:) | survolé : circuits internes au bureau, retrait unitaire présent (koordination/repository.js:129) ; pas lu en détail |
| postfachDomaenen | — | pas encore lu |
| lohn (lecture) / zeitbefund / zeitMeldung | — | pas encore lu (constat seul, M3) |
| stammdaten / konto / rechte / ma-profil / ma-suche | droits par profil, fuite d'un MA vers un autre | pas encore lu |
| suche / smart / assistent | résultats hors droits | pas encore lu |

Balayage « jour UTC au lieu du jour de Berlin » (toISOString().slice(0,10)) sur tout le périmètre : 20 sites lus, aucun défaut.
Méthode qui a payé : chercher les faits qui se DÉFONT (retrait, suppression, pièce arrivée) et vérifier que la cloche posée à l'aller est retirée ; puis vérifier que l'écran est MONTÉ avant d'écrire le banc.
Harnais navigateur : travail/M8/NUIT-1121/personal/outils-r9/ (LISEZMOI.md).
