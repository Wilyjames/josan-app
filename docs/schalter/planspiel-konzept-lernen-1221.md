# planspiel:konzept_lernen_1221

**Clé** : `read_from["planspiel:konzept_lernen_1221"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration, aucune lecture neuve, aucune écriture).
Retour : clé absente ou différente de "an" → l'hôte ne pose pas `PL_APP.lernen`, la ville ne pose aucun bloc ni aucun style : l'onglet Planspiel d'hier, à l'octet (rendu).
N'agit que là où `concept:planspiel_1215` est « an ». **À allumer avec** `planspiel:konzept_engagement_1221` (les Einsatzzusagen et les 7 Bahnhöfe ; sinon les leçons disent « ausgeschaltet »). Les boutons ouvrent les lieux existants « Gedächtnis » (`planspiel:v2_gedaechtnis_ort_1221` pour y voir les écrans V2) et « Stimme » (`planspiel:v2_assistent_stimme_1221` pour y poser la question au Josan-Assistent) ; clés AUS, le lieu ouvre son intérieur d'hier.

**Profil** : alle Büro-Profile mit Planspiel. Rien n'est réservé ici : chaque lieu ouvert applique ses propres droits.

**Pourquoi** : ordre du Chef (21.12.2026) — le Planspiel est LA fenêtre de tout le concept ; on doit pouvoir le FAIRE. Concept V2 ch. 15.

**Ce que fait la clé** (en bas de la fiche d'une gare, d'une Baustelle et de « Überblick ») :
- **15.1 Mémoire de résultat** : les six niveaux de preuve (Vorschlag angesehen · Ausführung belegt · Antwort beobachtet · Gleichzeitige Veränderung · Wirkung geschätzt · Wirtschaftliches Ergebnis), les mêmes codes que la V2 (`v2/gedaechtnis/beweis.js`). Pour chaque Bahnhof : les semaines de l'historique réel de la Kette (`leitstand.historie`, déjà lu), ALIGNÉES par lundi ISO, année et périmètre (« — » = nicht gemessen, un 0 mesuré reste 0) et le lien avec le Bahnhof d'avant, calculé par la V2 (`v2/gedaechtnis/wochen.js#zusammenhangAusgerichtet`) : « n gemeinsame Wochen von m · gleichläufig / gegenläufig · kein Beleg für eine Wirkung » ; l'ancienne méthode à côté (`#methodenVergleich`) et les suggestions à réexaminer.
- **15.2 Fiche d'une leçon** : par condition ouverte des Einsatzzusagen : Frage, Art, vergleichbare Bedingungen, Handlung, Ausgeschlossen, auswertbare Fälle, ungünstige Ergebnisse, beobachtete Wirkung, Streuung, Überprüfung, fachlich zuständig. Un cas non clos ou sans donnée ne devient jamais un succès.
- **15.3 Josan-Assistent comme accès au modèle** : « Warum? » sur chaque Einsatzzusage pas « bereit » et sur chaque Bahnhof, avec Stand (TT.MM.JJJJ), Umfang, Quelle, Rechnung, Es fehlt, Nächster Schritt ; Frage · Übung · Anwendung, trois intentions distinctes ; boutons « Josan-Assistent fragen » (lieu Stimme) et « Gedächtnis öffnen ».

**Fichiers** : `src/modules/planspiel1215/lesen/lernen1221.js` (pur), `host/lernen1221.js`, `host/spaet.js` (alias local de `entscheidungAnlegen`, les lignes épinglées inchangées), `docs/planspiel-1215/plan/p9-lernen.js` (→ `host/planspiel.gen.js`).

**Ce que la clé ne fait PAS** : aucune écriture depuis le Planspiel, aucun seuil changé (« autonomErlaubt: false »), aucune attribution causale, aucun montant, aucun nom de personne.

**Bancs** : `lesen/__tests__/lernen1221.test.js` (l'essai fictif Q6 du concept : 4 semaines communes sur 6, r = −1), `host/__tests__/lernen1221-host.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin` ; app montée : `scripts/planspiel-konzept-1221/echt.mjs --pruefung scripts/planspiel-konzept-1221/pruefung-lernen.mjs`.

Empfehlung: an

**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
**Rückweg** : `update public.app_config set value = value - 'planspiel:konzept_lernen_1221' where key = 'read_from';`
