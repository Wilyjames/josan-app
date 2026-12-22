# Relevé des intérieurs du Planspiel, 22.12.2026 (C2-PS-INNEN-W3)

Branche `c2/planspiel-innen-w3-p3-1222`, base h94 `405f0ba69ec`. Vraie app montée, clés AN de `CLES-AN-PROD.txt` plus `planspiel:innen_modell_1222`, monde **inventé**, 1440 et 390. La vraie base n'a pas été lue.
Outil : `src/modules/planspiel1215/__tests__/innen-releve-1222.mjs --dist … --cles … --oeffnen --json …`.

## Réponse courte

- **56 lieux** dans ce monde (5 Baustellen). La production en a 65, sans doute parce qu'elle a plus de Baustellen, qui ouvrent toutes le même bâtiment. Je ne l'ai pas vérifié en production.
- Geschäftsführung et Administrator : **54 bâtiments dessinés sur 56**. Avant cette tranche : 51 bâtiments, 2 listes, 1 fiche, 2 sans intérieur.
- **Plus aucune liste**, pour aucun profil.
- Les 2 qui restent sont voulus : `g1` (Aufträge) est fermé par sa clé `planspiel:innen_projekte_1218`, AUS par décision du Chef ; `prof.lohn` n'a pas d'intérieur, à cause de la paie.
- 14 profils ouvrent un lieu sans erreur de page. Même résultat à 1440 et à 390.
- **Mitarbeiter** : ce profil a son app à lui et pas d'onglet Planspiel. Rien à dessiner pour lui ; son bâtiment existe (`prof.mitarbeiter`), vu par la direction.

## Dessinés dans cette tranche

| Lieu | Avant | Maintenant |
|---|---|---|
| `bed.system` (System) | sans intérieur | Werkstatt, pièce Umsetzung |
| `org.sim` (Probe) | liste | bâtiment du Zwilling ; l'outil derrière « Und wenn? ausprobieren » |
| `ort.zeit` (Zeit) | liste | Werkstatt ; l'outil derrière « Zeit genau ansehen » |
| `org.stimme`, `org.gedaechtnis` | ancienne image | bâtiment ; l'outil derrière un bouton |

## Table

**G** bâtiment dessiné · **–** « Kein Recht auf dieses Innere » (le profil n'a pas l'écran) · **F** fiche · **K** sans intérieur, voulu.

| Lieu | Titre du bâtiment | Pièces | master | chefin | teamleiter | einsatz | statistiker | kraftstoff | fuhrpark | verwaltung | lohn | material | lnb | projekt | unterkunft | fahrgem | qm |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `bau.* (5 Baustellen)` | Baustelle | 8 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `org.gedaechtnis` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `org.vorschlag` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `prof.chefin` | Geschäftsführung | 4 | G | G | – | – | – | – | – | – | – | – | – | – | – | – | – |
| `org.voraus` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `org.sim` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `zw.tuerme` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `org.sinne` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `org.haende` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `org.stimme` | Kommunikation | 4 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `prof.projektmanager` | Projektmanager | 5 | G | G | – | – | – | – | – | – | – | – | – | G | – | – | – |
| `prof.statistiker` | Statistiker | 5 | G | G | – | – | G | – | – | – | – | – | – | – | – | – | – |
| `prof.qm` | Qualitätsmanagement | 6 | G | G | – | – | – | – | – | – | – | – | – | – | – | – | G |
| `prof.material` | Materialwirtschaft | 7 | G | G | – | – | – | – | – | – | – | G | – | – | – | – | – |
| `prof.verwaltung` | Verwaltung | 6 | G | G | – | – | – | – | – | G | – | – | – | – | – | – | – |
| `prof.unterkunft` | Unterkunft | 6 | G | G | – | – | – | – | – | – | – | – | – | – | G | – | – |
| `bed.gleis` | Wochenplan KW 52 | 8 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `g1` | – | – | F | F | F | F | F | F | F | F | F | F | F | F | F | F | F |
| `g7` | Finanzen | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `prof.fahrgemeinschaft` | Fahrgemeinschaft | 6 | G | G | – | – | – | – | – | – | – | – | – | – | – | G | – |
| `prof.master` | Administrator | 4 | G | G | – | – | – | – | – | – | – | – | – | – | – | – | – |
| `bed.person_regel` | Verwaltung und Dokumente | 6 | G | G | G | G | – | – | – | G | – | – | – | – | – | – | G |
| `bed.unterkunft` | Unterkunft | 6 | G | G | G | G | – | – | – | G | – | – | – | – | G | G | G |
| `prof.fuhrpark` | Fuhrpark | 6 | G | G | – | – | – | – | G | – | – | – | – | – | – | – | – |
| `prof.kraftstoff` | Kraftstoff | 6 | G | G | – | – | – | G | – | – | – | – | – | – | – | – | – |
| `ort.kanal` | Signale | 4 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `bed.einweisung` | QM | 6 | G | G | – | – | – | – | – | G | – | – | – | – | – | – | G |
| `bed.material` | Material | 7 | G | G | G | G | – | – | – | G | – | G | – | – | – | – | G |
| `g2` | Wochenplan KW 52 | 8 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `g6` | Finanzen | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `bed.fahrzeug` | Fuhrpark | 6 | G | G | – | G | – | G | G | – | – | – | – | – | – | G | G |
| `bed.kraftstoff` | Kraftstoff | 6 | G | G | G | – | – | G | – | – | G | – | – | – | – | – | G |
| `prof.lohn` | – | – | K | K | K | K | K | K | K | K | K | K | K | K | K | K | K |
| `bed.fahrt` | Fahrgemeinschaft | 6 | G | G | G | G | – | – | G | – | – | – | – | – | G | G | G |
| `bed.system` | Werkstatt des Zwillings | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `prof.mitarbeiter` | Mitarbeiter | 8 | G | G | – | – | – | – | – | – | – | – | – | – | – | – | – |
| `prof.teamleiter` | Teamleiter | 4 | G | G | G | – | – | – | – | – | – | – | – | – | – | – | – |
| `prof.sakra` | Sakra vor Ort | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `g3` | Wochenplan KW 52 | 8 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `g5` | Tagesberichte und LN | 7 | G | G | G | – | – | – | – | – | – | – | G | – | – | – | G |
| `prof.einsatzleiter` | Einsatzleitung | 6 | G | G | – | G | – | – | – | – | – | – | – | – | – | – | – |
| `prof.lnb` | LN-Management | 7 | G | G | – | – | – | – | – | – | – | – | G | – | – | – | – |
| `bs.A` | Baustellen | 8 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `bs.C` | Baustellen | 8 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `bs.B` | Baustellen | 8 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `g4` | Tagesberichte und LN | 7 | G | G | G | – | – | – | – | – | – | – | G | – | – | – | G |
| `rk.stoerung` | Der Zwilling | 9 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `netz` | Werkstatt des Zwillings | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `kat` | Werkstatt des Zwillings | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `ort.fenster` | Werkstatt des Zwillings | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `ort.zeit` | Werkstatt des Zwillings | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |
| `ort.umsetzung` | Werkstatt des Zwillings | 6 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |

## Objets arrêtés et pièces reçues

- Objet arrêté **sans geste : 0**. Il ouvre son écran, et « Aufgabe zuweisen » apparaît si `planspiel:plan_konzept_1222` est AN. Quand le profil n'a pas l'écran, l'objet dit à qui s'adresser.
- Pièce reçue **sans lien : 0**.

## « nicht gelesen » qui restent

| Où | Pourquoi | À qui |
|---|---|---|
| Baustelle, Nachweis : Tagesberichte | source pas encore branchée | W1 |
| Baustelle, Vorbereitung : Unterkunft, Fahrzeuge | le profil n'a pas ces écrans | voulu |
| Finanzen : Rechnungsausgang, Kosten | le profil n'a ni « Finanzen » ni « Rentabilität » | voulu |
| Fahrgemeinschaft : Ende der Schichten | aucune heure de fin lue pour ces personnes dans ce monde | W2 |
| Einsatzleitung : Abrufe beim Auftrag | à vérifier | INTERIEURS-3 |
| Administrator : Konten | la fonction serveur manque dans le banc | à voir sur Staging |

Zwilling et Werkstatt : les pièces lisent le moteur. Trois n'ont pas de source et disent pourquoi : la Probe ne calcule qu'à la demande, le Katalog est fixe, les Fenster der App n'ont pas d'état propre.

## Deux défauts trouvés en chemin

1. **L'app se rechargeait** quand le QM ouvrait son bâtiment. Vite prend `import(…).then((m) => m.depot.lire())` tout entier pour un import : la lecture refusée (Verbandbuch, 403) passait pour un fichier manquant. Corrigé dans cinq lecteurs du Planspiel. **La même forme reste ailleurs** : `host/plan1222/ablaeufe/laden.js` (2 fois) et `src/legacy/App.jsx` (1 fois) ; le correctif général est dans `src/lib/neuladung.js` (ne recharger que si `chunkFehler.js` reconnaît l'erreur), pas fait ici.
2. **Montants des factures visibles** par neuf profils (Fuhrpark, Kraftstoff, Material, Lohn, LNB, Verwaltung, Unterkunft, Fahrgemeinschaft, Einsatzleitung) dans Finanzen, parce que Bilanz, Monat et Quartal comptaient comme écrans de factures. Corrigé dans le bâtiment. **La vue d'hier (`lesen/innen/finanzen.js`, ANSICHTEN) garde cette règle** : à décider.

## Pas vérifié

- La vraie base et ses 65 lieux.
- Une lecture est tombée une fois, sous charge (Kraftstoff, 390, première Baustelle : Wochenplan « nicht gelesen ») ; elle n'est pas revenue aux autres passages.
