# n3:q2_reste_1213 — les quatre manques du contre-audit Q2 (Z1, lot N3, 13.12.2026)

Une seule clé pour les quatre points. **AUS** (défaut) : le comportement d'hier, à l'octet. Rien n'est lu, écrit ni rendu de neuf ; les bancs vérifient que le rendu est identique. Seul « an » allume. La clé s'applique au profil principal seulement. Rien n'est touché sous lohn ni dans App.jsx.

## 1 · Une cloche par sujet et par jour (concept 6.K1)
- **AN** : la cloche montre une ligne par sujet (`typ` + titre normalisé) et par jour de Berlin, sous la forme « Titel · N× heute ». La ligne se déplie, et chaque membre garde ses gestes.
- Les `kritisch` restent toujours seules : jamais dans un paquet.
- La pastille compte les lignes, plus les cloches.
- L'Archiv n'est pas regroupé.
- Fichiers : `src/modules/notifications/tagesBuendel1213.js`, `components/glockeBuendel1213.{jsx,css}`, des ajouts en fin de ligne dans `NotificationCenter.jsx` et `NotificationBell.jsx`. Aucune migration.
- Limites :
  - un titre qui nomme une personne n'est pas regroupé ;
  - pas de bouton « tout le paquet lu » ;
  - la variante `glocke:panel_v2` n'a pas été capturée.

## 2 · Tausch vérifié avant acceptation (concept 6.P5)
- **AN** : le collègue repreneur est vérifié au jour de la Schicht, sur trois points :
  - (a) la fonction de la case du plan figure chez lui (Zuordnung de la Verwaltung, sinon Stammdaten) ;
  - (b) aucun Nachweis n'est échu ce jour-là (`expiredCerts`, par identifiant) ;
  - (c) si la Schicht exige une Einweisung, elle est confirmée par la Dispo (« Einweisung des Kollegen bestätigt », gardée sur l'Antrag : `einweisungBestaetigt {von, am}`).
- Si (a) ou (b) échoue, la Zusage « ja » et le Genehmigen sont refusés, avec le motif. (c) bloque seulement le Genehmigen.
- Donnée manquante : « nicht prüfbar », sans blocage.
- Fichiers : `src/modules/antraege/tauschPruefung1213.js`, `tauschPruefungLesen1213.js`, `useTauschPruefung1213.js`, `components/TauschPruefung1213.jsx`, plus `repository.js`, `SonstigeAntraegeBereich.jsx` et `MaSonstigeAntraege.jsx`. Aucune migration.
- Limites :
  - pas de garde serveur : le Tausch vit dans le blob KV `state:sonstige_antraege`, et le chemin RPC `team_tausch_*` est archivé ;
  - « déjà eingewiesen » n'est pas déduit du passé : il n'existe aucun registre par personne.

## 3 · Seuils proposés depuis le réel (concept 5.11)
- **AN** : onglet « Schwellen » du Regler, avec une carte « Vorgeschlagene Schwellen » tirée de `zwilling_regler_ziel` :
  - Frist d'étape d'Ablauf : la plus petite valeur entière en Werktage qui atteint 80 % de fristgerecht sur 4 semaines ; au moins 8 étapes, « sicher » à partir de 12 ;
  - Soll % fixé par la Leitung : ramené à la valeur atteignable.
- Trop peu de données : aucune proposition, et la raison est dite.
- Rien ne s'applique sans « Übernehmen » de la GF ou de l'Administrator. Le geste passe par `zwilling_frist_setzen` / `zwilling_regler_soll_setzen` (droits du serveur), avec trace dans `zwilling_regler_verlauf`.
- « Verwerfen » est mémorisé par navigateur.
- Fichiers : `src/modules/zwillingRegler/q2rest/schwellenVorschlag.js`, `SchwellenVorschlaege.jsx`, plus 3 lignes dans `etape7/ReglerSeite.jsx`. Aucune migration.
- Limites :
  - pas de seuil LV, car aucun historique de consommation n'est lu ;
  - pas de seuil d'anomalie ni de seuil Leitstand ;
  - la Frist est cherchée seulement entre −1 et +2 Werktage.

## 4 · Prognose gegen Ist (concepts 5.4 et 6.K5)
- **AN** : une fois par jour, le Vorausblick garde sa prévision des semaines à venir (Deckung, Abwesenheit).
  - Elle est rangée dans la table `n3_prognose_ist`, classe betrieb (migration `20261213660000_n3_prognose_ist.sql`).
  - Elle est écrite seulement par la RPC `n3_prognose_ist_merken` : idempotente par année, KW, genre et jour, sans DELETE.
  - Droits : compte de bureau actif, jugé sur son profil principal. Le Mitarbeiter reçoit 42501 ; clé AUS, 55000.
- La carte « Prognose gegen Ist » compare les 6 dernières semaines closes : la prévision prise 7 à 28 jours avant le lundi, contre l'Ist recalculé du plan.
- Sans photo, la carte affiche « keine Prognose gespeichert ». Sans plan lisible, elle affiche « Ist nicht gemessen ».
- Inverse : `supabase/rollback/20261213660000_n3_prognose_ist_inverse.sql`. Il refuse tant que la clé est AN, retire la policy et les fonctions, et garde la table, ses lignes et sa classe.
- Limites :
  - aucune comparaison n'est possible avant la première semaine close prévue au moins 7 jours avant ;
  - la liste des profils de bureau est recopiée dans la fonction.

## 5 · L'événement du journal démarre son Ablauf (A5, ligne 159 de C, concept ch. 7)

AN : un événement écrit par `zwilling_ereignis_melden` ou `zwilling_ausfall_melden` pose la proposition de l'Ablauf qui lui
correspond dans la file du Netz (migration 20261213661000) ; le moteur du Netz la démarre ou la laisse attendre selon ses niveaux
(paie et absence : niveau 0, jamais seul). Une fois par événement (table `n3_ereignis_start`). Carte « Vom Ereignis gestartet »
sous l'Ablauf-Kontrolle (GF, Administrator, Einsatzleitung). AUS : rien ne démarre, portes et lage du moteur d'hier.
Inverse : `supabase/rollback/20261213661000_n3_ereignis_start_inverse.sql` (refusé sous la clé AN ; garde la table).

Émetteurs (même clé, plus `zwilling:ein_zustand_1213`) : création d'un projet → neuer_auftrag ; « Archivieren » d'une
Baustelle → baustellenende ; « + Mitarbeiter » → aufnahme ; chaque pièce de la Vorschau des Nachweise → nachweis_ablauf.
Référence hachée, une fois par objet, jamais attendu (`src/modules/zwillingZustand/n3Emittenten1213.js`).

Ligne 339, suite de t7 (branche t7 fusionnée) : (1) le fil Schicht de la bande Zwilling montre la trace du Verlauf de cette
Schicht (`src/modules/zwillingRegler/q2rest/objektVerlauf.js`, branché sur 3 lignes existantes de `BandReste.jsx`) ;
(2) les assistants (Besetzungsabgleich, Ausfall, TÜV du Kompass, Panne, Neuer Auftrag) portent la même référence hachée que
le lien t7 (`src/modules/zwillingZustand/objektSchluessel1213.js`). AUS : références d'hier, fil d'hier, aucune lecture.

Ligne 24 (Q1 #24, « le goulot commande, protégé en premier ») : le goulot du Soll que le Leitstand mesure (HF2 #47,
clé zwilling:q1_konzept_1213) range aussi d'abord ce qui le sert dans l'Ablauf-Kontrolle (classique et premium), « Engpass je
Träger » et « Vom Ereignis gestartet », marqué « Engpass zuerst » (`src/modules/zwillingRegler/q2rest/engpassFuehrt.js`).
Affichage seul ; maillons 1 et 6 (paie) ne commandent rien ; un Ablauf d'absence ou de paie n'est jamais avancé ; le
classement des options par effet (HF2 #48) n'est pas touché. AUS ou sans goulot : l'ordre d'hier, à l'octet.

Lignes 19 et 94 (Krankmeldung → chaîne de remplacement, migration `20261213731400_n3_krank_ausfall.sql`) : quand une
absence s'écrit dans `state:antraege` (Krankmeldung dès sa création ou son accord ; Urlaub et « abwesend » à leur accord),
un déclencheur serveur (SECURITY DEFINER, search_path '') écrit pour chaque Schicht découverte de la personne, d'aujourd'hui
à la fin de l'absence, UN fait « ausfall » : même id que le pont du poste (clé t7 hachée), titre « Schicht ohne Besetzung »,
seul contenu « Ausfall · fehlt von–bis ». Puis `n3_ereignis_start` pose « starten abwesenheit_ersatz » (niveau 0 : l'absence
touche la paie, la Leitung dit Ja). Ni type, ni motif, ni nom, ni maId ne sortent ; le mot « krank » n'est écrit nulle part ;
`rechte:gesundheit_lesen_katalog_1122` reste éteinte ; la garde 42501 de `zwilling_ereignis_melden` sur « krankmeldung » est
intacte. AUS : la fonction rend à la première ligne, rien n'est lu. Inverse : ferme le déclencheur, n'efface rien.

## Bancs et captures
- Bancs : `src/__tests__/n3-q2-1213/` (1-glocken-buendel, 2-tausch-pruefung[-karte], 3-schwellen-{vorschlag,regler,pglite}, 4-prognose-ist[-pglite]).
- Captures, à 2560, 1920, 1440 et 390 px, clair et sombre : `docs/z1-rapports/captures-n3-q2-1213/`.
