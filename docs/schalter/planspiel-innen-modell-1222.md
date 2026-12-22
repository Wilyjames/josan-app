# planspiel:innen_modell_1222

**Clé** : `read_from["planspiel:innen_modell_1222"]` = "an". Livrée AUS. Clé commune des nouveaux intérieurs (contrat `docs/plan-1217/compte2/CONTRAT-INNEN-1222.md`, fenêtres INTERIEURS-3, INNEN-W1, INNEN-W2, INNEN-W3).
**Profil** : les profils qui ouvrent déjà le Planspiel ; chacun ne lit que ce que ses écrans lui montrent.
**Rückweg** : clé absente, illisible ou ≠ "an" → `host/innen.js#innenLesen` rend le modèle d'hier, sans champ de plus, et rien n'est lu. SQL : `update public.app_config set value = value - 'planspiel:innen_modell_1222' where key = 'read_from';`

**Pourquoi** : ordre du Chef (22.12) : l'intérieur d'un lieu est l'intérieur d'un vrai bâtiment, avec les vraies données.

**Ce que fait la partie W3** (Anträge, Finanzen, Kommunikation, Verwaltung, QM, Signale ; profils Geschäftsführung, Statistik, Projektleitung, Administration) :
- la sortie de l'intérieur porte en plus `modell1222` : la question du lieu, ses pièces dans l'ordre du travail, chaque objet dans une seule pièce avec sa cause, son responsable, son échéance, ses heures et ses conditions, la porte fermée d'un objet bloqué, la sortie vers le bâtiment suivant, et tous les contenus d'aujourd'hui replacés dans une pièce (`inhalte`) ;
- trois sources qui n'étaient pas lues : les Einweisungen (du Wochenplan), les coûts et le Defizit (la lecture de l'écran « Kosten & Erlöse », ses droits), la vraie file des Signale (la Glocke de la personne connectée).
**Seule, cette partie ne change rien à l'écran** : le dessin des pièces est celui du socle (INTERIEURS-3).

**Rien d'inventé** : une lecture tombée ou un écran sans droit = « nicht gelesen », jamais 0. Lecture seule, aucune écriture. La paie, le motif d'une absence, le texte d'une Nachricht, la personne d'un accident ne sortent pas.

**Fichiers W3** : `host/innenW3Modell1222.js`, `host/innenW3Lesen1222.js`, `host/innenW3Auszug1222.js`, `lesen/innen/modell1222/domaenen/`.
**Bancs W3** : `host/__tests__/innen-w3-1222.test.js`, `lesen/innen/modell1222/domaenen/__tests__/` (UTC et Europe/Berlin).

## Pose — Empfehlung

**Empfehlung: aus** tant que le dessin des pièces n'est pas dans l'app ; ensuite **an**.
**Clé** : `read_from["planspiel:innen_modell_1222"]` = "an". Livrée AUS. Clé commune des intérieurs dessinés (contrat `docs/plan-1217/compte2/CONTRAT-INNEN-1222.md` du bus).
**Profil** : tout profil qui ouvre un lieu ayant un bâtiment dessiné et le droit de son écran. Tous les lieux : Wochenplan, Baustellen, Berichte, Mitarbeiter, Projekte, Sakra (W1) ; Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft, Material (W2) ; Anträge, Finanzen, Kommunikation, Verwaltung, QM, Signale et les profils Geschäftsführung, Statistik, Projektleitung, Administration (W3) ; Einsatzleitung, Teamleiter, les profils d'un métier (le bâtiment de leur métier), le Zwilling et sa Werkstatt (INTERIEURS-3, pièces remplies par W3). « System » ouvre la Werkstatt, pièce Umsetzung. Probe, Zeit, Stimme et Gedächtnis ouvrent le bâtiment ; leur outil entier est derrière un bouton (« Und wenn? ausprobieren », « Zeit genau ansehen »…), et « Zurück » ramène au bâtiment. Un lieu sans bâtiment (Zentrale, Quartiere, un Ablauf seul) garde sa vue d'hier.
**Rückweg** : clé absente, illisible ou ≠ "an" → `innenLesen` rend l'intérieur d'hier à l'octet, rien n'est chargé ni posé. SQL : `update public.app_config set value = value - 'planspiel:innen_modell_1222' where key = 'read_from';`

**Prérequis** : les intérieurs du Planspiel et ceux des profils (AN en prod). Les sources (Fuhrpark, Fahrgemeinschaft, Unterkunft, Kraftstoff, Abwesenheiten) viennent par leurs clés de lecture existantes ; l'une absente = « nicht gelesen ».

**Pourquoi** : ordre du Chef, 22.12, 09:08Z : « Les intérieurs doivent être des dessins comme dans le Planspiel : l'intérieur d'un bâtiment normal, avec les vraies données. »

**Ce que la clé fait** :
- Le toit s'ouvre : même perspective et mêmes couleurs que la ville. Une pièce par étape du travail, un couloir de l'une à l'autre, le chemin de l'entrée à la sortie. Einsatzleitung : Bedarf, Besetzung, Bestätigung, Bereitstellung, Durchführung, Nachweis.
- Les objets LUS sont dans la pièce de leur étape : Schicht avec ses personnes, personne libre, véhicule, logement. Bloqué = devant une porte fermée, avec la raison. Plus de quatre objets : un groupe avec son nombre ; la pièce s'ouvre en entier. Le tableau au mur porte une carte par Schicht lue ; aucun autre meuble ne porte de donnée.
- Toucher un objet ou une pièce : ses liens s'allument, sa fiche s'ouvre (cause, responsable, délai, heures, gestes de son ÉTAT, son chemin, ses conditions, les cinq questions). Un geste ouvre le vrai écran sans recharger ; « Zurück zur Einsatzleitung » ou le Retour du navigateur ramènent au même objet. L'entrée et la sortie mènent aux bâtiments voisins.
- Étiquettes : bâtiment entier, l'étiquette complète seulement pour ce qui est arrêté ou attend, placée au-dessus de son objet sans en couvrir un autre (un trait la relie si elle a dû s'écarter) ; le reste est un signe, que le toucher, le survol ou le zoom ouvre. La raison se lit en entier. « Ganz » montre le bâtiment entier, centré.
- Les onglets « Mein Zwilling / Planspiel » ont leur propre rangée (feuille `ps1215-reiter-1222`, posée clé AN seulement) : ils ne couvrent plus la ligne d'heure ni « Karte / Liste ».
- À l'ouverture, le haut du bâtiment (Zurück, titre, Einstellen) est à l'écran.
- Téléphone : le même bâtiment, on glisse, on zoome (boutons ou deux doigts).
- Rien n'est retiré : « Alle bisherigen Angaben zu diesem Ort » ouvre la vue d'hier du même lieu, complète ; « Einstellen » reste en haut.

**Sources lues seulement clé AN** : Einweisungen, coûts et Defizit, file des Signale de la personne connectée (W3) ; Zuordnungen, Verträge et problèmes de l'Unterkunft, trajets écrits à la main et véhicules de la Fahrgemeinschaft, matériel du Wochenplan (W2, par la porte `planspiel:innen_quellen_1218`) ; Bestätigungen, Durchführung, états des LN (W1). Jamais un loyer, une adresse, un texte de Nachricht, la personne d'un accident.
**Pièces reçues** (H.4, W3), par la lecture du Datencenter : Nachweise zur Abwesenheit → Anträge, Rechnungsdateien → Finanzen, Nachweise der Mitarbeiter → Verwaltung, Dokumente zur Unterschrift et Dokumentationen → QM, Aushänge → Kommunikation. Chaque pièce porte ses étapes (erhalten, zugeordnet, geprüft, angenommen) et ce qui manque ; au-delà de 12 en attente par catégorie, les autres sont comptées dans un paquet. La Personalakte n'est pas lue, le nom d'un fichier n'est jamais montré ; un fichier encore dans la file d'un téléphone hors ligne n'est pas visible.
**Freigegeben, Bilanz, Eingewiesen, System** : le STATUT de Freigabe de l'Ist-Zeit (`state:ist` réduit au statut, jamais une heure ni un montant ; profils qui ouvrent « Durchführung ») ; les quantités en heures appelées au LV du projet (`state:projekte`, jamais un prix ; profils qui ouvrent « Projekte ») ; l'Einweisung écrite dans le Wochenplan ; les erreurs répétées de la Diagnose sur 14 jours (Geschäftsführung et Administrator). Profil sans ce droit : « nicht gelesen: diesen Stand zeigt dein Profil nicht ».
**Factures** : le bâtiment Finanzen ne lit le Rechnungsausgang que pour les profils qui ouvrent « Finanzen » ou « Rentabilität ». Bilanz, Monat et Quartal ne montrent aucune facture et ne l'ouvrent plus : ces profils voient les pièces avec « nicht gelesen ». La vue d'hier du lieu garde sa règle.
**Lecture refusée** : les lectures se font après l'import du module ; une lecture refusée par le serveur reste « nicht gelesen » et ne recharge plus l'app.
**Teamleiter** : ses objets sont les Abläufe en cours et les signaux lus.
**Zwilling et Werkstatt** (W3, `modell1222/zwillingRaeume.js`) : les pièces lisent l'état du moteur (`host/plan1222/motor`, sa lecture et ses droits) : Störungen, Sinne, Regler, Vorausschau, Vorschläge, Hände, Gedächtnis, Stimme ; Zeit, Netz der Abläufe, Kommunikation, Umsetzung (Prüfungen, Schalter, erreurs répétées de la Diagnose). Trois pièces n'ont pas de source, et disent pourquoi : la Probe ne calcule qu'à la demande et n'enregistre rien ; le Katalog est fixé dans l'app ; les Fenster der App n'ont pas d'état propre. Profil sans droit : « nur für die Leitung » ; lecture tombée : « nicht gelesen ».
**Gestes et liens** : chaque objet arrêté a son geste. La main unique (`host/plan1222/hand`, clé `planspiel:plan_konzept_1222`) porte « Übernehmen » et « Aufgabe zuweisen » ; sinon, ou clé de la main AUS, l'écran de l'objet s'ouvre (`hilfeGesten.js`). Chaque pièce reçue porte son lien « Datei ansehen ».

**Rien d'inventé, rien d'écrit** : une source absente = « nicht gelesen » ; aucune écriture ; aucun motif d'absence, aucun montant.
**Limites dites** : Le Wochenplan s'ouvre sur la semaine et la ligne de la Baustelle ; les autres écrans n'ont pas d'adresse par objet et s'ouvrent sur leur liste.

**Fichiers** : `src/lib/planspielInnenModell1222.js` ; `lesen/innen/modell1222/` (`_vertrag.js`, `register.js`, `einsatzWoche.js`, `einsatzleitung.js`, `ablaufWege.js`, `uebernehmen.js`, `zwillingRaeume.js`, `hilfeGesten.js`, `domaenen/`, `bild/`) ; `host/innenModell1222.js`, `host/Modell1222Ansicht.jsx`, `host/innenModellEinsatz1222.js`, `host/rueckweg1222.js`, `host/innenW1Modell1222.js`, `host/innenW1Lesen1222.js`, `host/innenW2Modell1222.js`, `host/innenModellW2Lesen1222.js`, `host/innenW3Modell1222.js`, `host/innenW3Lesen1222.js`, `host/innenW3Auszug1222.js`, `host/innenW3Belege1222.js` ; retouches : `host/innen.js`, `host/innenAnsichten.js`, `host/design.js`, `univers/UniversAnsicht.jsx` (export de la barre).
**Un domaine de plus** : un fichier `modell1222/domaenen/<domaene>.js` qui exporte `modell` ; `uebernehmen.js` le traduit pour le dessin, `vertragFehler` (`_vertrag.js`) le contrôle.
**Bancs** : `modell1222/__tests__/einsatzleitung.test.jsx`, `modell1222/__tests__/orte.test.jsx`, `modell1222/domaenen/__tests__/`, `host/__tests__/innen-w1-*`, `innen-w2-*`, `innen-w3-*` ; `__tests__/innen-modell-1222-orte.mjs` (tous les lieux dans Chromium) ; `__tests__/innen-releve-1222.mjs` (vraie app sur un monde inventé : chaque lieu × chaque profil, bâtiment ou liste, gestes et liens) ; `__tests__/innen-modell-1222-szene.mjs` (Chromium : clavier, étiquettes, mouvement, captures) ; `__tests__/innen-modell-1222-app.mjs` (vraie app sur un monde inventé : aller, retour, clé AUS).
**Captures** (données inventées) : `docs/captures/interieurs-1222/`.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: aus** jusqu'à l'accord du Chef sur l'image complète, puis an.
