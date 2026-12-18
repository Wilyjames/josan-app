# PLANSPIEL-2 — état (lecteurs des intérieurs, 6 domaines)

Branche : reprise/planspiel2-innen-1218 (depuis origin/reprise/pose-1217-k @ 84201a787f).
Mission : lesen/innen/<domaene>.js (Kraftstoff, Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, Anträge) + bancs lesen/innen/__tests__/.

## Journal
- 18.12 18:45Z : contrat du modèle d'intérieur (10 lignes) envoyé à PLANSPIEL (session_016ocQJZkqe4dYh21s4VM5P4), copie COORD. En attente d'accord.
- 18.12 18:58Z : étude des sources Kraftstoff (leitstandAus de fuelreqRein.js, catalogue kraftstoff_ablauf_*, liens profonds par src/lib/navigation/adresse.js adresseBauen/linkAdresse — module pur vérifié par regelLeserTransitiv). logic.js du Kraftstoff NON importable (tire src/lib/woche.js, interdit) → lecteur autonome.

- 18.12 19:15Z : PLANSPIEL sans réponse (relancé une fois) → Kraftstoff codé sur le contrat proposé (adaptable).
- 18.12 19:25Z : LOT 1 KRAFTSTOFF PRÊT. lesen/innen/_innen.js (aide commune du contrat) + lesen/innen/kraftstoff.js (lesenInnenKraftstoff, clé planspiel:innen_kraftstoff_1218 AUS) + banc lesen/innen/__tests__/kraftstoff.test.js 17/17 UTC et Berlin ; garde-lecteurs 6/6, garde-paie 4/4, garde-cles 4/4 UTC et Berlin ; build factice 142 assets, 0 hôte réel. Sources : kraftstoffRepository.leitstand() (anfragen, rueckzahlungen, belegverluste, tankbelegPapierkorb ; JAMAIS lohnabzuege/konten/bewegungen), fahrzeuge(), file des signaux.

- 18.12 19:20Z : COORD fixe le partage : PLANSPIEL-2 = Kraftstoff, Fuhrpark, Material ; PLANSPIEL-3 = Unterkunft, Fahrgemeinschaft, Anträge (il importe _innen.js). Branche PLANSPIEL-3 (reprise/planspiel3-profile-1218 @ 11455404df) fusionnée ici pour kw.js (une seule source).
- 18.12 19:23Z : règle de la Chefin « le bureau voit le nom de tous les Mitarbeiter » → _innen.js#namenRegel (BUERO de lesen/signale.js = BUERO_LISTE de leserRpc.js, vérifié par banc ; leserRpc.js non importable : tire Supabase). MA : « Du » pour lui-même seulement.
- 18.12 ~19:45Z : LOT 2 FUHRPARK PRÊT + Kraftstoff aligné (liens Baustelle par baustelleId via quellen.baustellen, stand.kw via kw.js, nichtGelesen [{id,text}], liens profonds linkAdresse, clés INNEN_<D>_SCHALTER littérales, manifeste des clés régénéré par script). Bancs kraftstoff 20/20, fuhrpark 10/10, baustelle/mitarbeiter/profil-innen 8/11/13, garde-lecteurs 6/6, garde-paie 4/4, garde-cles 4/4, messung-alles 25/25 — UTC et Berlin. Build factice 142 assets, 0 hôte.

- 18.12 19:29Z : LOT 3 MATERIAL PRÊT. lesen/innen/material.js (articles + Mindestbestand, chaque pièce par n° d'inventaire = dernier mouvement, Ausgaben/Übergaben, Verlust/Schaden, Rückgaben à contrôler, nicht erhalten, Verbrauch ; aucun prix). Bancs UTC et Berlin : material 10/10, kraftstoff 20/20, fuhrpark 10/10, baustelle-innen 8/8, mitarbeiter-innen 11/11, profil-innen 13/13, garde-lecteurs 6/6, garde-paie 4/4, garde-cles 4/4, messung-alles 25/25. Manifeste des clés régénéré par script (1135, --pruefen 0). Build factice 142 assets, 0 hôte.
- NB : l'heure « 19:48 » de la SYNC précédente était fausse (horloge machine 19:25) ; heures prises désormais par `date -u`.

- 18.12 19:36Z : ordre COORD LOT 4 — inventaire des éléments cliquables de la ville (pose-1217-l @ 657fa6e8c1).
- 18.12 19:45Z : LOT 4 INVENTAIRE FAIT → docs/plan-1217/PLANSPIEL-INNEN-INVENTAR.md (1 412 éléments de fiche.gen.json : 346 servis, 1 046 MANQUE, 20 paie sans intérieur), régénérable par scripts/planspiel-1218/{inventar,md}.py. Partage : P3 = Wochenplan (84), Tagesberichte/LN (48), Projekte (39) ; P2 = Signale/Koordination (163), QM (55), Finanzen+Statistik (45), Verwaltung (35), Kommunikation (12), Zwilling-Maschinerie (565).

- 18.12 19:45Z : LOT 5 SIGNALE PRÊT. lesen/innen/signale.js (clé planspiel:innen_signale_1218 AUS) : catalogue V2 des signaux (signale1216/signalPlan.js, module de données pur) sans la paie, canal/délai/paliers/destinataires, état allumé/éteint par la carte read_from ; messages en attente de la Glocke (id, typ, an, dates — jamais titel/text/details) liés au profil ou au Mitarbeiter, au type, à l'Ablauf et au pas ; absences comptées seulement ; gestes du catalogue avec lien. Bancs UTC et Berlin : signale-innen 9/9 + les 10 autres (voir LOT 3) verts ; manifeste 1136 (--pruefen 0) ; build 142 assets, 0 hôte.

- 18.12 19:46Z : COORD : QM, Verwaltung et Kommunikation passent à PLANSPIEL-3. Ma suite : finanzen.js, puis zwilling par familles.
- 18.12 19:49Z : LOT 6 FINANZEN PRÊT. lesen/innen/finanzen.js (clé planspiel:innen_finanzen_1218 AUS ; écrans finanzen, rentab, bilanz, monat, quartal) : chaque facture du Rechnungsausgang (rechnreg.rows) — état offen/überfällig/bezahlt/storniert/Gutschrift, montants de facture, échéance, client, Baustelle (id), Objekte (A-Nr.) ; Ablauf Zahlungseingang ; signal Rechnung fehlt. Aucune paie même agrégée : n'importe ni lib/geld.js ni ln/rechnung.js (tous deux tirent lohn.js) ; règles Storno/Gutschrift recopiées. Banc paie-ohne-innen : les éléments de paie du Planspiel n'ont aucun intérieur (aucun écran, signal, Ablauf ni import de paie dans lesen/innen/). Bancs UTC et Berlin : 13 fichiers verts (finanzen 7/7, paie-ohne-innen 3/3, + les 11 précédents) ; manifeste 1137 ; build 142 assets, 0 hôte.

- 18.12 19:52Z : LOT 7 ZWILLING PRÊT. lesen/innen/zwilling.js (clé planspiel:innen_zwilling_1218 AUS) : UN intérieur par famille (15 quartiers : 7 Organe, Regler, Netz, Katalog, Zeit, Umsetzung, Störungen, Fenster, Kanal), choisi par `ziel` (clé de famille ou id du quartier) ; chaque maison du quartier (relevé fiche.gen.json, heim) : phrase (klar() de fiche.js), programmiert/geplant, lien vers l'écran, liens, univers du domaine (récursion innen) ; paie retirée et comptée ; Live-Zustand « nicht gelesen ». Bancs UTC et Berlin : 14 fichiers verts (zwilling-innen 7/7 + les 13 précédents) ; manifeste 1138 ; build 142 assets, 0 hôte.
- Inventaire mis à jour : 1 060 servis, 271 MANQUE (tous P3 sauf Statistik : 1), 20 paie, 61 sans maison dans la ville (heim vide).

- 18.12 19:54Z : inventaire mis à jour — PLANSPIEL-3 a livré wochenplan, berichte, projekte, qm, verwaltung, kommunikation (reprise/planspiel3-profile-1218 @ 99a52f1eee ; _innen.js et kw.js identiques aux miens, vérifié). ww.1309 (Statistik) habite le quartier Gedächtnis → servi par zwilling.js (tranché). Bilan : 1 331 servis, 0 MANQUE, 20 paie sans intérieur, 61 sans maison dans la ville. Partiels connus : Finanzen (Kosten, Defizit, Eingangsrechnungen), Fuhrpark (6 écrans), Material (PSA).

## Prochain point
Tous mes lots livrés ; en attente d'ordre de COORD.
