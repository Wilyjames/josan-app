# planspiel:innen_modell_1222

**Clé** : `read_from["planspiel:innen_modell_1222"]` = "an". Livrée AUS. Clé commune des intérieurs dessinés (contrat `docs/plan-1217/compte2/CONTRAT-INNEN-1222.md` du bus).
**Profil** : tout profil qui ouvre un lieu ayant un bâtiment dessiné et le droit de son écran. L'Einsatzleitung (droit de l'écran Wochenplan), Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft et Material (chacun avec le droit de ses écrans). Les autres lieux gardent la vue d'hier.
**Rückweg** : clé absente, illisible ou ≠ "an" → `innenLesen` rend l'intérieur d'hier à l'octet, rien n'est chargé ni posé. SQL : `update public.app_config set value = value - 'planspiel:innen_modell_1222' where key = 'read_from';`

**Prérequis** : les intérieurs du Planspiel et ceux des profils (AN en prod). Les sources (Fuhrpark, Fahrgemeinschaft, Unterkunft, Kraftstoff, Abwesenheiten) viennent par leurs clés de lecture existantes ; l'une absente = « nicht gelesen ».

**Pourquoi** : ordre du Chef, 22.12, 09:08Z : « Les intérieurs doivent être des dessins comme dans le Planspiel : l'intérieur d'un bâtiment normal, avec les vraies données. »

**Ce que la clé fait** :
- Le toit s'ouvre : même perspective et mêmes couleurs que la ville. Une pièce par étape du travail, un couloir de l'une à l'autre, le chemin de l'entrée à la sortie. Einsatzleitung : Bedarf, Besetzung, Bestätigung, Bereitstellung, Durchführung, Nachweis.
- Les objets LUS sont dans la pièce de leur étape : Schicht avec ses personnes, personne libre, véhicule, logement. Bloqué = devant une porte fermée, avec la raison. Plus de quatre objets : un groupe avec son nombre ; la pièce s'ouvre en entier. Le tableau au mur porte une carte par Schicht lue ; aucun autre meuble ne porte de donnée.
- Toucher un objet ou une pièce : ses liens s'allument, sa fiche s'ouvre (cause, responsable, délai, heures, gestes de son ÉTAT, son chemin, ses conditions, les cinq questions). Un geste ouvre le vrai écran sans recharger ; « Zurück zur Einsatzleitung » ou le Retour du navigateur ramènent au même objet. L'entrée et la sortie mènent aux bâtiments voisins.
- Téléphone : le même bâtiment, on glisse, on zoome (boutons ou deux doigts).
- Rien n'est retiré : « Alle bisherigen Angaben zu diesem Ort » ouvre la vue d'hier du même lieu, complète ; « Einstellen » reste en haut.

**Rien d'inventé, rien d'écrit** : une source absente = « nicht gelesen » ; aucune écriture ; aucun motif d'absence, aucun montant.
**Limites dites** : Freigegeben, Bilanz, Eingewiesen et System ne sont pas lus par Schicht. Le Wochenplan s'ouvre sur la semaine et la ligne de la Baustelle ; les autres écrans n'ont pas d'adresse par objet et s'ouvrent sur leur liste.

**Fichiers** : `src/lib/planspielInnenModell1222.js` ; `lesen/innen/modell1222/` (`_vertrag.js`, `register.js`, `einsatzWoche.js`, `einsatzleitung.js`, `bild/`) ; `host/innenModell1222.js`, `host/Modell1222Ansicht.jsx`, `host/innenModellEinsatz1222.js`, `host/rueckweg1222.js` ; retouches : `host/innen.js`, `host/innenAnsichten.js`, `univers/UniversAnsicht.jsx` (export de la barre).
**Un domaine de plus** : un fichier `modell1222/domaenen/<domaene>.js` qui exporte `modell` ; `vertragFehler` (`_vertrag.js`) le contrôle.
**Bancs** : `modell1222/__tests__/einsatzleitung.test.jsx` ; `__tests__/innen-modell-1222-szene.mjs` (Chromium : clavier, étiquettes, mouvement, captures) ; `__tests__/innen-modell-1222-app.mjs` (vraie app sur un monde inventé : aller, retour, clé AUS).
**Captures** (données inventées) : `docs/captures/interieurs-1222/` (Einsatzleitung) ; les cinq bâtiments W2 : bus, `docs/plan-1217/compte2/captures-innen-1222/`, banc `__tests__/innen-w2-1222-szene.mjs`.
**Valeurs par défaut posées** : aucune.

**Ce que fait la partie W2** (Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft, Material) :
- le même champ `modell1222` pour ces cinq lieux : pièces dans l'ordre du travail, lits avec leurs sept nuits, trajets avec leurs places, véhicules avec leur semaine, besoin en matériel de la semaine contre le Lager et la Baustelle ; seulement les gestes possibles dans l'état de l'objet (un lit occupé ne propose plus « Auszug zurücknehmen ») ; contenus d'aujourd'hui sur le monde du banc : 374, retrouvés : 374 ;
- six sources qui n'étaient pas lues : Zuordnungen, Verträge et problèmes de l'Unterkunft (les problèmes seulement si `unterkunft:meldung_status` est AN), trajets écrits à la main et véhicules de la Fahrgemeinschaft, matériel du Wochenplan. Elles passent par la porte `planspiel:innen_quellen_1218` ; sans elle : « nicht gelesen » ;
- jamais un loyer, une Kaution, une adresse, un prix, le texte d'un signalement ; dans Kraftstoff, les montants déjà montrés par l'écran.

**Fichiers W2** : `host/innenW2Modell1222.js`, `host/innenGebaeude1222.js` (tout lieu qui porte `modell1222`, W1 et W3 compris, s’ouvre dans le dessin ; posé par `host/innenMotor.jsx`), `host/innenModellW2Lesen1222.js`, `lesen/innen/modell1222/domaenen/` (fuhrpark, kraftstoff, fahrgemeinschaft, unterkunft, material, `_*W2.js`).
**Bancs W2** : `host/__tests__/innen-w2-modell-1222.test.js`, `host/__tests__/innen-modell-w2-lesen-1222.test.js`, `host/__tests__/innen-gebaeude-alle-1222.test.js`, `domaenen/__tests__/`.

**Ce que fait la partie W3** (Anträge, Finanzen, Kommunikation, Verwaltung, QM, Signale ; profils Geschäftsführung, Statistik, Projektleitung, Administration) :
- la sortie de l'intérieur porte en plus `modell1222` : la question du lieu, ses pièces dans l'ordre du travail, chaque objet dans une seule pièce avec sa cause, son responsable, son échéance, ses heures et ses conditions, la porte fermée d'un objet bloqué, la sortie vers le bâtiment suivant, et tous les contenus d'aujourd'hui replacés dans une pièce (`inhalte`) ;
- trois sources qui n'étaient pas lues : les Einweisungen (du Wochenplan), les coûts et le Defizit (la lecture de l'écran « Kosten & Erlöse », ses droits), la vraie file des Signale (la Glocke de la personne connectée).
- la paie, le motif d'une absence, le texte d'une Nachricht, la personne d'un accident ne sortent pas.

**Fichiers W3** : `host/innenW3Modell1222.js`, `host/innenW3Lesen1222.js`, `host/innenW3Auszug1222.js`, `lesen/innen/modell1222/domaenen/`.
**Bancs W3** : `host/__tests__/innen-w3-1222.test.js`, `lesen/innen/modell1222/domaenen/__tests__/` (UTC et Europe/Berlin).

**Ce que fait la partie C2-LUECKEN-A** (concept 4.1, 5.4, 7.8, dans les mêmes bâtiments) :
- Unterkunft : une personne inscrite deux fois la même nuit dans la même maison ne prend qu'un lit ; inscrite dans deux lits différents, elle est bloquée devant « Bett zuweisen » avec les deux lits et la première nuit ; un séjour annulé ne tient aucun lit ; une maison trop pleine ne se dit plus « in Ordnung ».
- Material : une pièce à numéro d'inventaire sortie plusieurs fois sans retour est bloquée, avec les lieux et les dates.
- Fiche de la Schicht (Einsatzleitung) : une copie dit de quelle Schicht elle vient ; deux projets possibles se disent, leurs noms seulement pour qui ouvre l'écran Projekte. Sous `concept:v2_identitaet_1222` AN ; AUS : la fiche d'avant.
- Kommunikation : les Anforderungen ouvertes de la personne connectée, et celles reçues en remplacement (`concept:v2_erinnerung_empfaenger_1222`) ; jamais leur texte.

**Fichiers C2-LUECKEN-A** : `host/innenSchichtIdentitaet1222.js`. **Bancs** : `host/__tests__/schicht-identitaet-1222.test.js`, `domaenen/__tests__/{unterkunft,material,kommunikation}.test.js`.

## Pose — Empfehlung

**Empfehlung: aus** jusqu'à l'accord du Chef sur l'image complète, puis an.
