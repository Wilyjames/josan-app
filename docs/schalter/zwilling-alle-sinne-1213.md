# zwilling:alle_sinne_1213

**Clé** : `read_from["zwilling:alle_sinne_1213"] = "an"` (AUS par défaut). Z1, fix 4 de l'audit A (points 5, 6, 11, 15) du
Josan Zwilling 1213 : raccordement 2 « Tous les sens écrivent dans la file », raccordement 5 « Une seule main »
(ch. 7 et 14), Vorausblick (étape 6) et contrôle du déroulé des Ketten.

**AUS** : l'app d'hier à l'octet. Aucun constructeur de constat ne tourne, aucun appel neuf ne part ; l'aperçu des Ketten,
le oui unique, la liste des Daueraufträge, le Vorausblick, le niveau du Netz et `zwilling_ablauf_kontrolle` rendent
exactement la réponse d'hier (bancs ci-dessous).

## 1. Tous les sens écrivent dans la file

Il faut AUSSI `zwilling:ein_zustand_1213` (la file). `src/modules/zwillingZustand/assistenten.js` :
`useSinnMelden` (crochet) et `sinnAbgleichen` (veilleur) n'appellent le constructeur que si les deux clés sont « an » ;
la publication passe par `zwilling_fakten_melden` (déjà en prod). Chaque constat porte son titulaire (profil de l'app),
sa Frist (jour ISO, null si l'assistant n'en a pas) et les heures en jeu (`daten.stunden` ; `daten.geschaetzt` quand
elles reposent sur le Richtwert de 8 h par Schicht ; absentes quand l'assistant ne sait pas les compter).

| Assistant | Constructeur | Branché dans | Titulaire | Frist | Heures |
|---|---|---|---|---|---|
| Plausibilität Kraftstoff | `plausibilitaetKonstate` | `kraftstoff/components/LeitstandAnfragen.jsx` | kraftstoff | jour de la Schicht | durée de la Schicht |
| Fahrgemeinschaft | `fahrgemeinschaftKonstate` | `fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` | fahrgemeinschaft | jour de la Fahrt | personnes × 8 h (geschätzt) |
| Unterkunft | `unterkunftKonstate` | `unterkunft/components/UnterkunftWaechter.jsx` (besoin non couvert) | unterkunft | 1er jour sans logement | personnes × 8 h (geschätzt) |
| Material (Nachbestell-Radar) | `materialKonstate` | `material/components/MaterialWaechter.jsx` | material | +7 jours (Startwert) | non comptées |
| Statistik (Entscheidungscenter) | `statistikKonstate` | `statistik/components/WirtschaftCockpit.jsx` | profil du domaine + statistiker | Frist de la décision | 0 |
| Notation | `notationKonstate` | `notation/components/StellungnahmeBereich.jsx` | einsatzleiter | plus ancien + 7 jours | 0 |
| Projektierung (Besetzungsabgleich) | `projektierungKonstate` | `projektierung/components/SchichtProjektierung.jsx` | einsatzleiter, projektmanager | jour de la Schicht | rôles manquants × durée |
| Planungsassistent (ligne 8, 13.12) | `planungKonstate` (groupe `planungHerkunft` : un par jour × Kasten, haché) | `einsatzsteuerung/components/AssistentPanel.jsx` (ce que le panneau reçoit déjà ; lecteur seul : rien) | einsatzleiter | jour de la Schicht | non comptées (le panneau ne lit pas l'heure) |
| Lohn-Prüfassistent | `lohnPruefKonstate` | **non branché** | rôle verantwortlich | — | — |

Jamais de montant ni de nom : identifiants hachés, textes des assistants eux-mêmes (pas le texte libre d'un cas), la
Notation ne publie que des nombres. Le Lohn-Prüfassistent ne publie que `{ ursache: code, rolle: verantwortlich }`
(règle protégée `lohn_pruefung` : servi aux seuls titulaires que le témoin porte). Son constructeur lit
`PRUEF_URSACHE` sans toucher au module ; le seul écran qui tient les points est celui de la paie
(`src/modules/lohn/**`, intouchable) : l'appel `useSinnMelden("lohn_pruefassistent", (p) => lohnPruefKonstate(p, PRUEF_URSACHE), punkte)`
reste à poser par qui a le droit d'y toucher.

Planungsassistent : seuls les MANQUES partent — fonction ouverte (« Offene Funktion wie sonst besetzen » et « Funktion
ohne Namen », orange) et Sakra absent (« Sakra wie sonst » et « Kein Sakra im Team », rouge, un seul par Kasten) ; les
propositions de confort (Stammteam, personne habituelle) ne sont pas des constats. Ni la personne proposée ni le client
ne partent. Le serveur ferme les faits d'un groupe absents du passage : le groupe est donc UN jour × UN Kasten — publier
lundi ne ferme jamais mardi. « Kein Stil erkennbar » = rien mesuré : rien ne part, rien ne se ferme. Limite : un manque
ne se ferme que quand le panneau de ce jour est rouvert (le panneau est le seul endroit qui calcule ces propositions).
Banc : `src/modules/zwillingZustand/__tests__/planungsassistent-konstate-1213.test.jsx`.

Serveur : `zwilling_daten_filtern` garde en plus `stunden` (nombre 0–100000, arrondi au dixième) et `geschaetzt`.

## 2. Une seule main

Une échelle : le niveau d'autonomie de la ligne du catalogue (Regler, Geschäftsführung). 1–2 Vorschlagen, 3 exécute après
accord, 4 exécute seul dans ses limites (ch. 14). Le Regler éteint (`zwilling:regler_1213`) : tout niveau vaut 1.
- **Ketten** (`src/lib/ketten/eineHand.js`, `kette.js`, `repository.js`) : le noyau garde son oui (le bouton le nomme),
  une étape assignée garde celui de son porteur ; une autre étape n'est couverte par le oui unique que si SA ligne
  (`<kette>#n`) est au niveau 3+. En dessous elle « wartet auf Ja » et l'aperçu (`ErsatzVorbereiten`) dit pourquoi.
  Chaque étape exécutée ou en erreur est mesurée une fois (`zwilling_eine_hand_messen`) : l'historique que le Regler exige
  pour monter une ligne.
- **Daueraufträge** (`dauerauftragServer.js`, `VorbereitungenServer.jsx`) : une préparation « wartet auf Ja » tant que la
  ligne « Vom Server vorbereitet » (eb9e8e1432) n'est pas au niveau 4 ; la raison est affichée.
- **Netz** (`netz_motor_stufe`, create or replace) : un geste « Auto » (2/3) dont le modèle d'Ablauf a une ligne au-dessous
  du niveau 4 retombe à 1 (Vorschlagen) et la réponse porte `hand` (ligne, niveau, raison). Sans ligne : l'échelle du Netz
  seule. La simulation (mode test) n'est pas touchée.
- Les Aufträge de Josan ne sont PAS branchés ici (un autre lot, `z1/josan-voll2-1213`).

## 3. Vorausblick

`etape6/components/Vorausblick.jsx` (sous `zwilling:ablauf_kontrolle_1213` ET cette clé) : « LV-Budget bis Projektende »
(`lvBisEnde` sur `lvCockpitLesen` + le juge du module, tracker ou lvAlarme) ; la prévision (« Prognose — NT einplanen »)
porte la marque **geschätzt**. « Ungewöhnlich im Wochenplan » (`ungewoehnlich` sur la série des Schichten planifiées
par semaine jusqu'à la semaine en cours) : seulement avec assez de Verlauf, sinon « Zu wenig Verlauf » et rien de fragile.

## 4. Contrôle du déroulé des Ketten

`zwilling_ablauf_kontrolle` (create or replace) compare aussi les Ketten Ersatz (abwesenheit, ersatz_schichten), Neuer
Auftrag, Baustellenende, Aufnahme et Audit-Probe à leur modèle (lignes `kette#n` de `zwilling_anker`) : étape absente du
dossier, sautée, en retard (Frist de sa tâche), porteur absent sans Vertretung — `quelle: "kette"`, même forme que les
écarts du Netz (la carte Ablauf-Kontrolle les montre sans changement). L'identifiant du dossier sort haché.

## Migration, inverse, bancs

- `supabase/migrations/20261213120000_zwilling_alle_sinne.sql` — additif : une table (`zwilling_eine_hand_spur`, RLS, aucun
  accès direct, jamais effacée), fonctions neuves (bureau + clé vérifiés), trois corps redéfinis à l'identique + lignes
  « Z1 fix 4 ».
- `supabase/rollback/20261213120000_zwilling_alle_sinne_inverse.sql` — rend les trois corps d'hier à l'octet, ferme les
  portes neuves ; n'efface rien.
- Bancs : `src/modules/zwillingZustand/__tests__/alle-sinne-1213-pglite.test.js` (serveur, arbre entier),
  `alle-sinne-1213.test.jsx` (client : AUS à l'octet, sept sens, Lohn, une seule main, Vorausblick).
- Scènes (données inventées) : `src/modules/zwillingRegler/etape6/__tests__/browser/vorausblick.html?s=sinne|sinne-kurz`,
  `src/modules/zwillingZustand/__tests__/browser/eine-hand.html` (aperçu de Kette + préparation de Dauerauftrag).
- Distribution : rien n'additionne les droles d'un compte ici ; la règle « profil principal seul » relève de
  `fix:nur_hauptprofil_1213` (session HOTFIX), que les helpers existants (`zwilling_konto_profile`) suivront.

**Retour** : clé ≠ "an".
