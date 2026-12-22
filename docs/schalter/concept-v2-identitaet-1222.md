# concept:v2_identitaet_1222 — Wochenplan: eine Kopie nennt ihr Original, eine unklare Projekt-Zuordnung bleibt « nicht zugeordnet » (Konzept §5.4)

**Clé** : `read_from["concept:v2_identitaet_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration.
Lue par `src/lib/tagMarken.js` (`identitaetAn`) ; règle pure `src/modules/projekte/identitaet1222.js` ; affichage `HerkunftKopie.jsx`, `ProjektUnklar.jsx`, `NichtZugeordnet.jsx` (`src/modules/projekte/components/`).

**Profil** : Einsatzleitung, Disposition und Projektmanagement im Wochenplan. Die möglichen Projekte sieht nur, wer das Recht `projekte` hat.

**Rückweg** : clé absente ou ≠ "an" → aucune origine n'est posée, la Schicht va au premier projet qui répond, comme hier ; l'écran est celui d'hier.
Restent dans les semaines déjà écrites les marques `marken.ursprung` : un texte, lu par personne sous AUS. Aucune heure, aucun nom n'y est.

**Empfehlung: an**

## Pourquoi (concept §5.4)
« Une copie reçoit une identité distincte et une référence à son origine. […] Un homonyme […] ne suffit jamais à fusionner deux objets. Si le rapprochement est
ambigu, la fiche indique les candidats autorisés, la pièce manquante et la fonction chargée de lever le doute. Les quantités concernées demeurent non attribuées. »

Avant : la copie avait déjà son identité propre (`sid`), mais son origine était perdue dès que la case était adaptée. Et une Schicht que deux projets
réclament allait en silence au premier de la liste.

## Ce que fait la clé AN
- **Kopie** (Kasten, Tag, Woche) : la Schicht copiée garde le `sid` de son modèle direct, même après adaptation. Le Kasten montre
  « ⧉ Kopie von: TT.MM.JJJJ · Baustelle ». Original pas lu → « Original nicht gelesen » ; pas dans les semaines lues → dit aussi.
- Une case seulement **complétée** reste elle-même : pas d'origine.
- Les copies faites avant la clé n'ont pas d'origine : rien n'est deviné.
- **Projekt nicht eindeutig** : le Kasten montre les projets et Lose possibles, ce qui manque (une Projekt-Nr. qui n'appartient qu'à un seul) et qui
  tranche (Projektmanager). La facette compte « nicht zugeordnet: n Schichten · n Std. ». Ces deux affichages demandent aussi `projekte:nachtrag_tracker`.
- **Les heures** : la chaîne des heures (Leitstand), la Bilanz LV, le Soll du contrat et l'observateur LV ne donnent plus cette Schicht à un projet.
  Leitstand : ligne « nicht zugeordnet · <Baustelle> ». Le total des heures ne change pas.

## Ce qui ne change pas
`gehoertZuProjekt` et `projektIst` : le budget et l'argent d'un projet restent ceux d'hier (manuel). Les LN de projets Büro restent dans leur onglet.

## Standardwerte
Aucun réglage.

## Bancs (UTC et Europe/Berlin)
`src/modules/projekte/__tests__/identitaet-1222.test.jsx`

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun montant lu ni écrit).
