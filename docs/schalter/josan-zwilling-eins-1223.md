# josan:zwilling_eins_1223 — Josan et le jumeau numérique : une seule tête (étape C de l'ordre du Chef, 23.12.2026)

**Clé** : `read_from["josan:zwilling_eins_1223"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD2 l'allume à la pose.
Module : `src/modules/planspielFassung/josan/schalter.js`.

**Retour / Rückweg** : « aus » ou absente → Josan répond comme hier, avec ses propres lectures ; aucun bouton vers la ville en plus.

## Ce que la clé AN change

- Josan répond avec les Teile du direct (`planspielFassung/direkt/`) : même question, même chiffre à l'écran, chez Josan et dans la ville.
- « Was brennt heute? », « Wer kann einspringen? », « Was passiert, wenn … ausfällt? » : la réponse nomme le cas et les options possibles, et ouvre CE cas dans le Planspiel.
- « Wenn? » est joué par le moteur du Planspiel, en simulation. Rien ne s'écrit.
- « Frage an Josan » porte aussi le cas ouvert dans la ville.

- **« Dein Tag » (S3-PROFILE)** : dans la Lage, chaque profil de bureau a sa fiche à la place de « Heute zuerst » : le matin ce qui presse dans SON métier, à partir de 16 h (Berlin) ce qui est fait et ce qui compte pour demain, et ses trois ordres. Dans Heute du Mitarbeiter, à partir de 16 h : demain, l'heure, le Treffpunkt, ce qui reste à faire. Code : `src/modules/smart/profil/`. Le plan, les Stammdaten et les Anträge arrivent par la porte du Vorausblick (`zwilling:ablauf_kontrolle_1213`, allumée) ; éteinte, ces lignes disent « nicht gelesen ».

## Ce que la clé ne change pas

La paie (ni lue, ni montrée), les droits, les freins de l'autopilote. Une lecture qui manque se dit « nicht gelesen », jamais 0.

## Handeln (S2-HANDELN, 23.12.2026) : Josan prépare, la personne dit oui

Migrations à poser AVANT la clé, dans l'ordre : `20261223300000`, `301000`, `302000`, `303000`, `304000` (retour : l'inverse, de 304000 à 300000).

- « Jeden Freitag um 15 Uhr: … » : un ordre permanent du compte ; préparé au serveur, avec une cloche, un seul oui sur tous les appareils.
- Un ordre se prend au serveur avant de partir : jamais deux fois. Le serveur se tait : rien ne part.
- Une nouvelle porte son propre texte ; les noms et le texte se lisent avant le oui. « Erinnere alle, die noch nicht bestätigt haben » trouve les personnes.
- « Tausche A und B am … » : les deux lignes ou aucune, avec le retour.
- « Erinnere mich … », « Sag mir, wenn der LN … da ist » : le serveur veille toutes les 5 minutes et sonne une fois.
- Une question à un autre profil : une seule réponse gagne ; elle revient dans la Lage de qui demandait.
- Dix-huit gestes du bureau (`handelnBuero.js`, `handelnBueroMehr.js`) : la carte montre qui et quoi avant le oui. Argent, congé, maladie, matériel : Josan montre les faits et ouvre l'écran.
- Neuf de plus (`handelnBueroDritte.js`) : Fahrt bestätigen, Wochenziel, Maßnahme, Schulung, Unterweisung, Ausgabe, Bedarf, Wochenbericht, Einladung. Tous ont un retour, sauf l'Einladung : l'e-mail est parti, la carte le dit avant le oui.
- Au départ, « Aufgabe zuweisen » et « Fahrzeug zuordnen » sont à la Stufe 1 : Josan ouvre l'écran, il n'écrit pas. La Geschäftsführung les monte à 3 dans la Zwilling-Steuerung. Fahrt bestätigen suit sa propre ligne (« Fahrt anlegen aus erkanntem Vorschlag »).
- Essai dans l'app entière : `scripts/josan-handeln-1223/app-bank.mjs`.
- Ces ordres se comprennent en six langues (`handelnSprachen.js`). Un nom inconnu arrête l'ordre.
- « Sag mir, wenn … » veille aussi sur une Bestätigung, un Nachweis, un TÜV et le Mindestbestand (304000).
- Un ordre exécuté, et son retour, entrent dans ENTSCHIEDEN.

## Josan in der App des Mitarbeiters und des Sakra (MA-1, 24.12.2026)

Module : `src/modules/assistent/unterwegsMa.js`, appelé par `unterwegs.js` quand la personne n'a pas de profil de bureau. Rien n'est écrit : une réponse courte, et le bouton vers l'écran qui fait le travail.

- « Ich komm heute nicht » : « Bist du krank? » ; oui ouvre la Krankmeldung, non dit à qui le dire. « Wir stehen im Stau », « Uns fehlt ein Kollege » : sa Schicht, « Problem auf dieser Baustelle melden ».
- « Es hat einen Unfall gegeben » : 112 d'abord, puis où le melden. Avant : trois manuels.
- « Meld den Müller krank » : chacun se meldet soi-même. Avant : Josan ouvrait la Krankmeldung de celui qui parle.
- « Bin fertig », « Trag meine Stunden ein », « Ich muss tanken », « Das Auto ist kaputt », « Die Schienenzange fehlt », « Wo ist der Leistungsnachweis? » : le bon bouton.
- Une question que Josan sait déjà lire garde son chemin. « Wer fehlt heute? » : l'absence d'un collègue ne se montre pas ici.
- Au téléphone, une réponse courte commence sous l'entête ; avant, son début était caché.
- 24.12.2026 (MA-1) : « Es hat einen Unfall gegeben », au bureau. Josan dit d’abord 112, puis propose de prévenir la Verwaltung (et le Fuhrpark si un véhicule est nommé) ; rien ne part avant le « Ja », ni nom ni blessure dans la tâche (`unterwegsUnfall.js`).
- 24.12.2026 (MA-1) : ce que le Teamleiter dit du chantier (`unterwegsBaustelle.js`) : fini, il manque des gens, du matériel, du Diesel, « Sag allen Bescheid », « Wann fangen wir morgen an? ». « Meld … krank » n’ouvre plus la Krankmeldung de celui qui parle. Une réponse courte, une question, rien avant le « Ja ».
- 25.12.2026 (ZWILLING-SMART-4) : ce que Wily comprenait sans pouvoir le faire. Tout le matériel d'une Baustelle au Lager, un dommage réparé avec son coût, une autre voiture à partir d'un jour, un Beleg par son projet ou ses litres, les Belege sans anomalie d'une semaine, la photo d'une chambre (elle se voit sur la carte de l'Unterkunft), le Leistungsnachweis signé en photo (`voll1224/fehlt1225.js`, `foto1225.js`). Une semaine cible déjà créée se dit avant le « Ja ».
- 25.12.2026 (ZWILLING-SMART-2) : la ville combine ce qui est demandé avec le jour, la nuit et la fonction, au lieu de donner le nombre de toute la semaine. « Welche Schichten haben am Freitag noch keine Fahrt? », « Was passiert, wenn … ab Donnerstag ausfällt? », « Wer kann am Mittwoch nachts als Sakra einspringen? ». Ce que ses listes ne savent pas séparer (« Wer ist am Freitag ohne Schicht? », un nom, un mois) va à Wily. Sans jour ni autre mot : même réponse qu'hier. Essai : `josan/__tests__/kombiniert-1225.test.js`.

**26.12., App des Mitarbeiters : une phrase sans rapport avec le travail n'ouvre plus de carte** (`voll1224/privat1226.js`). « Die Katze schläft auf dem Bett » ouvrait « Unterkunft melden ». Animaux, repas, loisirs, famille : « Das gehört wohl nicht zur Arbeit. Ich habe nichts gemeldet. » Une phrase entière sans aucun mot du travail : « Soll ich das dem Büro schreiben? ». Dans les deux cas le bouton « Dem Büro schreiben » mène à la carte. Danger, blessure, maladie, « Schreib dem Büro … » : jamais retenus. Une phrase inconnue avec un mot du travail reste une carte.
