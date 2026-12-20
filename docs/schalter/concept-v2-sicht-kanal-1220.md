# concept:v2_sicht_kanal_1220 — Rechte je Baustelle auch in Export, Verlauf und Assistent (Konzept §10.2, §16.5)

**Clé** : `read_from["concept:v2_sicht_kanal_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`src/modules/v2/propagation/kanal1220.js`). À allumer AVEC `concept:v2_sicht_baustelle_1220` (lot 18) : c'est lui qui pose sur le
lecteur l'index des chantiers visibles ; sans lui, cette clé ne change rien.

**Décision du Chef (20.12.2026, 21:22Z, §10.2 / §16.5 ; MESSAGES-C3.md, bloc « C3 21:23Z »)** : OUI. « Un salarié qui travaille sur
un chantier que l'utilisateur n'a pas le droit de voir apparaît SEULEMENT comme « nicht verfügbar », sans nom de chantier, sans
personne, sans motif ni horaire du chantier caché. Ce même périmètre vaut PARTOUT : écrans, exports, historique, assistant. »

**Profil** : alle Profile mit dem Recht „plan“ ; eingeschränkt nur Konten mit Zeilen in `v2_baustelle_sicht_1220` (lot 18, BESOIN COORD2).

**Retour / Rückweg** : clé ≠ "an" → `kanalSicht` rend le MÊME objet ; `fuerKanal` garde ses trois canaux d'hier (« verlauf » → null) ;
l'assistant V2 et l'historique d'Ergebnis rendent le même objet (banc : octet et identité). Rien n'est importé ni calculé.

## Ce que fait la clé AN
- **Une seule fonction** `kanalSicht(x, leser, kanal)` pour export, historique (« verlauf ») et assistant ; `fuerKanal` accepte
  « verlauf » sous la MÊME règle que la vue (R31). Canal inconnu : rien (null).
- Une ligne (objet d'une liste) d'un chantier caché ne sort pas ; une ligne seule → `{ text: "nicht verfügbar" }` ; tout texte qui
  nomme un chantier caché (« Baustelle X · … », ou le nom rencontré dans la charge) → `nicht verfügbar`. Le chantier visible garde sa personne.
- **Historique** : Ergebnis (`ansicht/ergebnis/echt.js ergebnisLesen`) — un dossier stocké d'un chantier caché ne compte pas (ni dossier, ni
  mesure lue pour lui). Écran Ergebnis OFF : l'effet sera visible quand il s'allumera.
- **Assistant** : la réponse de Josan V2 (`anschluss/assistent.js v2Antworten`) passe par `kanalSicht` ; ses entrées passent déjà par
  `sicht.js` (lot 18). `AssistentFrage*` (épinglé) n'est PAS touché : le filtre est en amont.
- **Export** : aucun export V2 n'existe aujourd'hui ; un export futur doit appeler `kanalSicht(…, "export")` (banc sur lignes inventées).
- Sous AN : un filtre seulement (index Map, deux parcours de la charge), aucun recalcul, aucune lecture.
- Jamais : un montant, un nom de salarié de plus qu'hier, un motif d'absence. Ni paie, ni Projekte.

## À allumer avec
`concept:v2_sicht_baustelle_1220` (et, comme lui, après la pose de sa migration).

**Empfehlung: aus** jusqu'à l'allumage du lot 18 ; ensuite `an`. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/propagation/kanal1220.js` (neuf) ; `src/modules/v2/propagation/sichtbarkeit.js` (lignes complétées : fuerKanal, ré-export) ;
`src/modules/v2/anschluss/assistent.js` (ligne complétée) ; `src/modules/v2/ansicht/ergebnis/echt.js` (lignes complétées) ; ligne dans
`src/modules/v2/pilot/plan.js`.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/propagation/__tests__/sicht-kanal-1220.test.js` : AUS = octet et identité (assistant, historique, kanalSicht, fuerKanal) ;
AN = un test négatif par canal (export, historique, assistant, fuerKanal sur les quatre canaux) ; contre-épreuve.

## Limites déclarées
- Un texte libre qui nomme un chantier caché SANS que la charge contienne ce chantier en champ (`baustelle`) ni la forme
  « Baustelle X · » n'est pas reconnu (le client ne connaît que la liste des chantiers VISIBLES).
