# P1-PROJEKTE

**LOTS 1 À 4 PRÊTS, à poser par COORD2** · branche `c4/app-projekte-1223` @ **1292d963c01** (contient le lot 1, 2b729b2862a ; le lot 2, e720581ab23 ; le lot 3, f792368cbf8) · base c8df5beecde · aucune migration.

**Ce qui change pour les gens**
- Lot 1 : la page d'un projet redevient lisible (453 cartes rangées en quelques lignes), les phrases et les nombres sont justes, la vue mensuelle et le cockpit disent le même budget.
- Lot 2 : une panne de lecture se dit au lieu de ressembler à « rien » ou « OK » ; la zone de signature de la Dokumentation ne disparaît plus ; l'app répond juste après un refus ; le Baustellen-Register montre la période dans le bon sens ; un Nachtrag sans prix dit « Betrag fehlt ».
- Lot 3 : **« 1.250 » saisi comme montant de facture ou Menge vaut 1250, plus 1,25** ; les heures sans prix se disent à côté du « Verbraucht » (avant, le total avait l'air complet) ; sans prix, les PDF n'écrivent plus « 0,00 € » ; nombres à l'allemande au NT-Antrag et à l'import du LV.
- Lot 4 : **« 1.250 » est lu 1250 aussi** pour la Notfall-Tankung, les Belege, la Kaution, la PSA, la Projektierung, le Planspiel et le Zahlungseingang d'un Nachtrag ; les heures s'écrivent « 2.520 h ». **Tant que l'app n'a pas lu, elle le dit** : la page Projekte montre « wird geladen » au lieu de « 0, ruhig » (R5 ; mesuré : 55 s de faux « 0 » avant, aucun après) ; la Checkliste ne propose plus de créer une seconde Akte ; Akte et Kontrolle disent « konnte nicht gelesen werden » au lieu de « offen ». Un montant refusé se dit sous le champ.

**Clé** : `projekte:stammdaten_bearbeiten_1223`, livrée éteinte, fiche `docs/schalter/projekte-stammdaten-bearbeiten-1223.md`, Empfehlung: an. Éteinte : pas de bouton. Les autres corrections sont sans clé.

| Tests du lot 4 | Résultat |
|---|---|
| 372e01b9a25, Berlin : Projekte et tous les modules touchés (1 391 fichiers) | 16 997 sur 16 997 |
| b31eed083f7, UTC : les mêmes | 16 997 sur 16 997 |
| 1292d963c01, Berlin : ce que touchent les trois derniers commits (354 fichiers) | 3 777 sur 3 777 |
| 1292d963c01, UTC : tout ensemble (1 429 fichiers) | 17 400 sur 17 400 |
| App montée, monde inventé, panne provoquée | page Projekte à 1440 et 390 ; Checkliste et Kontrolle à 1440, avant et après |
| **Pas joué** | suite entière du dépôt ; 16 bancs PGlite (exclus de la suite par `vite.config.js`) ; Excel |

**Tests existants modifiés, à relire**
- 10 empreintes md5 regelées (`nachtrag-modell-1203-aus-md5`, `offenbach-ln-zeile-geste-1206-aus`) : avec les fichiers d'avant remis, les empreintes d'avant reviennent.
- `projekte-kein-falsches-gruen-1219` : ce banc n'admettait dans `ProjektDokumentation.jsx` que les lignes d'un ancien lot ; il admet maintenant aussi celles de cette correction, nommées.
- `agenten-bauD-die-entscheidung-nennt-ihren-betrag` : attend le montant ou « Betrag fehlt ».
- `m3-lv-db-1208` : attend « 122,50 € » au lieu de « 122.50 ».
- `rev-projekte-1111-pj2-register-gemerkt` : huit lignes ajoutées, aucune retirée.
- Lot 4, textes attendus : `k1-akte-ordnung-kw`, `soll-lv-gruppen-1212` (« 14.000 h »), `beleg-stellvertretend-dialog` (« 1.234,56 » est lu, plus refusé), `hand-1222`, `mehrkosten-1222`.
- Lot 4, « pas encore lu » : `c2-quellen` et `q2-chat-problem-1213` attendent la liste des sources en lecture au lieu d'un objet vide ; `manque-312-282` suit la même règle.
- `vorplan` : ce banc interdisait tout changement de `AkteAnsicht.jsx` depuis un ancien lot. Il vérifie toujours cet ancien lot, mais s'arrête à c8df5beecde.

**Fichiers partagés touchés** : `src/lib/befehle.metier.js` (la phrase de réponse d'un Nachtrag) ; pour « wird geladen », qui vaut pour la bande de tous les écrans : `useC2Quellen.js`, `entscheidungen.js`, `sichten.js`, `gesten.js`, `BandPremium.jsx`, `hotfixEntlasten1215.js`, `zwillingZustand/zustand.js` (rien ne change dans ce qui part au serveur ni quand).
**Modules d'autres fenêtres touchés par la lecture des nombres** : Kraftstoff (4 fichiers), Unterkunft (`KautionSchluessel.jsx`), Verwaltung (PSA, 3), Projektierung (7), Planspiel (2, commit à part 7f47180c428). `PhaseCSchirme.jsx` pour Akte, Checkliste et Kontrolle. Le Lohn n'est pas touché.
**Conflit possible** : `fichenIndex.json` tient sur une seule ligne ; à la fusion, refaire l'index plutôt que choisir un côté.

## Question au Chef (posée par COORD4)
Aujourd'hui, chaque Schicht hors du Zeitraum ou tombée devient un candidat à enregistrer seul (453 pour un seul projet, dans le monde inventé des essais). Veux-tu un bouton « Als einen Nachtrag erfassen » qui fait d'un groupe (même Baustelle, même motif) un seul Nachtrag, avec la somme des heures et la liste des jours et des noms, les noms n'allant pas au Kunde ?

**Images** : `docs/plan-1217/compte4/captures/p1-projekte-1223/` ; lot 4 : `*-laedt-*`, `*-kontrolle-panne-*`, `apres-rechnung-brutto-refuse-1440`. La page entière d'avant n'a pas pu être photographiée (trop haute) : `avant-projet-sans-candidats-*` la montre sans les candidats.

**Montants déjà faux dans les données** : `prets/P1-montants-lecture.sql`, lecture seule, ne rend que des nombres. Pour COORD2 ; rien ne se corrige sans le oui du Chef.

**Tableau des défauts, réponse sur les tables vides, ce qui n'a pas été essayé** : `inventaire/P1-PROJEKTE.md`.
**Suite** : la liste « Pas essayé » de l'inventaire.
