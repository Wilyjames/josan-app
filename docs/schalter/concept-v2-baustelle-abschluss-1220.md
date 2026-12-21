# concept:v2_baustelle_abschluss_1220 — „Meine Signale“: Baustellenende mit Abschlussliste, Restausgaben und Lehren (Konzept §12.1, l. 900)

**Clé** : `read_from["concept:v2_baustelle_abschluss_1220"] = "an"` — AUS par défaut (absente). Client seulement, lue dans la carte
`read_from` déjà lue par `v2Signale` (`src/modules/v2/anschluss/signale.js`, même voie que `concept:v2_abschluss_ln_1220`) ; aucune lecture de plus.
Il faut AUSSI les clés d'hier de « Meine Signale » et des faits du serveur (`concept:signale_v2_1216`, `concept:v2_signale_1218`,
`concept:v2_echte_daten_1217`, `concept:v2_terrain_l1_1218`, `concept:v2_audit_terrain_1218`) : sans elles, aucun dossier « Baustellenende » n'existe en V2.

**Retour** : sous la clé, la ligne d'un dossier « Baustellenende » porte la liste de clôture et les dépenses résiduelles :
« Abschlussliste der Baustelle offen: Restliche Schichten: offen (1 Schicht noch geplant (gelesene Woche)); Unterkunft: offen (2 Unterkünfte noch aktiv,
Rückgabe offen); Material: nicht gelesen; Fahrzeuge der Baustelle: nicht gelesen; Belege und Restmengen: nicht gelesen; Lehren: nicht gelesen ·
Restausgaben: Miete einer Unterkunft: 1.250,00 € im Monat; Miete einer Unterkunft: Preis nicht festgelegt ».
Si « Ergebnis geprüft » est posé sans liste belegt, la ligne RESTE, avec « nicht abgeschlossen: … ».

**Profil** : die Profile, an die der Fakt „Baustellenende“ geht (Material, Unterkunft, LNB, Projektmanager), mit „Meine Signale“. Ein Mitarbeiter: nichts.
Jamais le nom de la Baustelle, d'une maison ni une ville, pour aucun profil (« die Baustelle », « eine Unterkunft »).

**Rückweg** : clé ≠ "an" → `v2Signale` ne calcule rien et n'ajoute aucun champ `baustelleAbschluss`, `abschlussStand` rend l'objet d'hier,
`meineV2Signale` rend les lignes d'hier (banc : sérialisation identique avant/après, calculée à l'exécution). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept §12.1, tableau, ligne « Fin d'un chantier » (l. 900) : effets « restitutions, lit, matériel, véhicules, pièces et quantités restantes » ; le
dossier se clôt sur « une liste de clôture justifiée, les dépenses résiduelles et les leçons enregistrées ». Avant : seul l'événement `baustellenende` existait.

## Ce que fait la clé AN
- La Baustelle est rattachée au fait du serveur par le MÊME identifiant que l'émetteur (`baustelle:<kurzHash(baustelle|nom normalisé)>`,
  `zwillingZustand/n3Emittenten1213.js`), en hachant les noms déjà chargés (plan, logements) ; le nom n'est jamais affiché.
- Liste de clôture, chaque point d'une source réelle déjà chargée (`gedaechtnis/baustelleAbschluss.js`) :
  - « Restliche Schichten » : Schichten de cette Baustelle encore prévues après maintenant (plan, semaine lue) ;
  - « Unterkunft » : logements encore actifs pour cette Baustelle (`unterkuenfte`, même règle que `hausAktiv`) → restitution ouverte ;
  - « Material » : positions du plan Material sur les Schichten restantes (plan Material non lu → « nicht gelesen »).
- Dépenses résiduelles : le loyer mensuel de chaque logement encore actif (`kosten_monat`) ; sans loyer → « Preis nicht festgelegt ».
- Sans source en V2 → « nicht gelesen » : Fahrzeuge der Baustelle, Belege und Restmengen (Projekte : jamais lus), Lehren.
- Fermé seulement si « Ergebnis geprüft » est posé ET tous les points sont « erledigt ». Canal « still », aucun envoi, aucune écriture.

## Ce qui manque (dit tel quel)
- Véhicules par Baustelle : les Zuordnungen du Fuhrpark sont par personne, sans Baustelle → « nicht gelesen ».
- Pièces et quantités restantes : relèvent de Projekte (LV, Belege), jamais lus ici (« Projekte : manuell ») → « nicht gelesen ».
- Leçons : aucune leçon enregistrée par Baustelle n'existe en base (`gedaechtnis/lektion.js` est une règle sans stockage) → « nicht gelesen ».
  Un stockage des leçons demande une migration : non écrite ici (signalée à COORD3).
- Tant que ces points manquent, aucun dossier « Baustellenende » ne se ferme (jamais sur une supposition).

## À allumer avec
Les clés ci-dessus (déjà AN en prod pour « Meine Signale »). AN avant les sources manquantes : la ligne dit honnêtement « nicht gelesen ».

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/gedaechtnis/baustelleAbschluss.js` (nouveau : clé, rattachement, liste, dépenses résiduelles), `src/modules/v2/propagation/audit12.js`
(`abschlussStand` : `baustelleAbschluss`, liste déjà calculée par l'appelant, aucun import neuf), `src/modules/v2/anschluss/signale.js` (`v2Signale` : champ
`baustelleAbschluss`, `welt` du même calcul ; `meineV2Signale`) ; ligne dans `src/modules/v2/pilot/plan.js`. `propagation/ereignisse.js` : non touché.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/anschluss/__tests__/baustelle-abschluss-1220.test.js` (rangé là le 21.12 : banc d'intégration anschluss + propagation ; la règle de pureté du lot gedaechtnis, reinheit « vague 2 », interdit à ses bancs d'importer hors v2) : clé AUS = octet (abschlussStand, v2Signale, meineV2Signale) ; AN : liste sur le plan
réel du banc (Schichten restantes, logements actifs, maison terminée ignorée, loyer, « Preis nicht festgelegt »), sources absentes « nicht gelesen »,
la marque seule ne ferme pas, aucun appel réseau, aucun nom de Baustelle, de maison ni ville à l'écran, un MA ne voit rien.

## Standardwerte
Aucune valeur à régler. Montants au format allemand (1.250,00 €), « gelesene Woche » = la semaine calculée (J−1 … J+1).
