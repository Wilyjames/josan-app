# `josan:auftraege_katalog_1219` — Josan : les phrases-ordres du catalogue SMART → leur ordre ou leur écran

**Clé** : `app_config.read_from["josan:auftraege_katalog_1219"]` = "an" (`schalterAn(K) === true` dans un try/catch : `auftraegeKatalogAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS. Livrée AUS (clé neuve, 19.12.2026, lot `c3/z1-josan-1219`, reste n°2 de Z1). Aucune migration.
**Profil** : jedes Profil mit Josan-Assistent. Die Sätze sind die Auftrags-Sätze des SMART-Katalogs („Was kann Josan?“). Josan öffnet nur den Schirm; ein Profil ohne diese Ansicht bekommt die übliche Absage der Navigation, keinen anderen Schirm. Der Mitarbeiter sieht nur sich selbst; seine Sätze ohne Schirm im Katalog bleiben wie gestern.
**Rückweg** : clé absente ou différente de "an" → `katalogAuftrag` rend `null` et `auftragAusSatz` suit le chemin d'hier (lesen → zuAuftrag), à l'octet (banc ②, 90 phrases × 3 ajouts × 2 jeux de portes).

## Pourquoi
Z1 (ETAT-Z1-FINAL, CACHE-PAR-Z1-1214) : « Josan : Aufträge, 63 phrases non reconnues → les brancher sur les 18 actions de auftragKatalog.js, sinon "oeffnen" ; paie = ouvrir l'écran seulement ». Mesure sur l'essai 2b0364e542 (ajouts « antrag » + « buero », toutes portes) : sur les 90 phrases-ordres du catalogue, 55 finissaient en « Diesen Auftrag kennt Josan noch nicht » (≈ 63 sans l'ajout « buero ») et une dizaine partaient vers un ordre qui n'est pas le leur : « Bereite die Ausgabe für eine Schicht vor » → Aufgabe zuweisen ; « Lege den Bedarf für einen Auftrag an », « Starte die Audit-Probe », « Bereite die Meldung an den Auftraggeber vor » → Projekte ; « Bereite die Nachricht mit dem Plan vor » → Plan schreiben ; « Sag der Dispo, dass ich krank bin » → Nachricht senden ; « Bereite die Nachweise des Monats vor » (paie) → LN vorbereiten.

## AUS (défaut)
Le chemin d'hier.

## AN
Une phrase EXACTEMENT égale (casse et ponctuation mises à part) à une phrase-ordre de la table `KATALOG_AUFTRAG_1219` (`src/lib/assistent/auftragKatalog1219.js`, 58 phrases) reçoit :
- son ordre existant quand il y en a un : « Stell die Autos für eine Schicht zusammen » → Fahrgemeinschaft zusammenstellen (ajout « buero », sinon l'écran Fahrgemeinschaft) ; « Sag der Dispo, dass ich krank bin » → Krankmeldung (ajout « antrag », sinon le chemin d'hier) ;
- sinon « Öffnen und zeigen » sur l'écran que le catalogue lui donne (`ansicht`).
Niveau « zeigen », une seule porte `gehZu` : rien n'est écrit, rien n'est envoyé ; la personne agit sur l'écran, avec ses droits. Une phrase voisine (un mot de plus) garde le chemin d'hier. Une phrase reconnue comme question par le Faktenraum reste une question.

Hors de la table (chemin d'hier) : les phrases déjà bien comprises ; Projekte (manuell) ; les phrases du Mitarbeiter sans écran au catalogue (« Bestätige meine Schicht », « Melde meine Ist-Zeiten für heute », « Melde Material als nicht erhalten », « Melde eine Abweichung »).

## Standardwerte (valeurs par défaut)
Aucune valeur réglable. La table est fixe dans le code ; l'écran ouvert est la `ansicht` du catalogue (`src/lib/smart/katalog.js`).

## Ce que la clé ne fait PAS
Aucune lecture de données, aucune écriture, aucun droit ajouté, aucune autre clé lue. Aucun fichier épinglé touché (`AssistentFrage.jsx` inchangé : le pont est `auftragAusSatz.js`, +3 lignes). Paie : ouvrir l'écran, seulement (aucun montant, aucun calcul). Projekte : rien.

## Preuve
`src/__tests__/c3-z1-josan-1219/auftraege-katalog-1219.test.js` (① la clé ; ② AUS = chemin d'hier pour les 90 phrases ; ③ la table : identifiants réels, hors Projekte, écran = celui du catalogue et vue réelle ; ④ AN : chaque phrase de la table rend son ordre, contre-épreuve hors table = AUS, paie = ouvrir ; ⑤ bords ; ⑥ source sans lookbehind, une seule clé). UTC et Europe/Berlin, sous le surveillant de paie, 19/19. Mutation (clé forcée) : 5 rouges.

## Empfehlung: an
Ferme 48 des 55 « noch nicht » (restent 3 phrases Projekte et 4 du Mitarbeiter sans écran) et 10 mauvais aiguillages, sur des phrases que Josan propose lui-même ; n'ouvre que des écrans, rien d'inventé, hors R3.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Paie : l'écran s'ouvre, rien d'autre ; Projekte : hors de la clé.
**Rückweg** : `update public.app_config set value = value - 'josan:auftraege_katalog_1219' where key = 'read_from';`
