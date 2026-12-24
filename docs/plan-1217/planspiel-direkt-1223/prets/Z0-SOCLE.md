PRÊT · la ligne riche commune (INFO-STANDARD) · c4/info-zeile-1223 @ fc44a76143c · sur 7bed6130f5b · affichage seul, pas de clé (celle de l'écran qui la prend)

1. `import { InfoListe } from "src/modules/gemeinsam/info/InfoZeile.jsx"` ; `<InfoListe punkte={[…]} oeffnen={(ziel, punkt) => …} gut="61 von 75 Schichten sind sicher." />`. Une seule ligne : `<ul className="iz"><InfoZeile punkt={p} oeffnen={…} /></ul>`.
2. Un `punkt` : `{ id, gruppe: "jetzt"|"heute"|"woche"|"spaeter", was, wen, seit, bis, warum, folge, tun: { text, dran, ziel }, woher, anzahl, einheit, eintraege: [{ id, text, ziel }] }`.
3. Pour l'ordre seulement : `stunden`, `personen` (nombres), `bisZeit` (ISO). La liste trie elle-même.
4. Tous les textes arrivent faits, en allemand. `seit` et `bis` : l'heure ou la date ; « seit » et « bis » s'ajoutent s'ils manquent.
5. Fermée : Was, seit/bis, Folge, nombre. Ouverte : les autres réponses, un bouton (`tun.ziel`), la liste derrière le nombre.
6. Pas su : laisser vide. La ligne écrit « Grund nicht eingetragen », « Folge nicht berechnet »… Ne rien inventer.
7. Le geste pour compléter : `ergaenzen: { warum: { text: "Grund eintragen", ziel } }`.
8. Plus de 12 lignes : groupes avec leur compte et recherche, tout seuls.
9. `punkte={null}` = pas lu (« Nicht gelesen. »), `[]` = rien.
   Échéance dépassée : `seit` = cette date et `ueberfaellig: true` → « überfällig seit … ». Une carte qui a déjà son titre et son bouton : `<InfoAntworten punkt={p} ohne={["folge"]} />`.
10. La preuve : `zaehlen(punkt)` dans `info.js` donne combien des sept réponses y sont. `eintraege.length` doit être `anzahl` : à vérifier par l'écran.

---

PRÊT · socle 19 · c4/zwilling-neu-socle-1223 @ 19b83e1bde9 · contient la tête be920bc6da0 · sous `zwilling:nach_planspiel_1223`

- **19** : contient la tête 3515e49cfbc et z1-info a576f070e4e (conflit dans `kern/rechner.js`, les deux côtés gardés). `kern/zuwachs.js` : « 4 neue seit 15:36 Uhr: Schichten ohne Besetzung » en haut de Mein Zwilling, une demi-heure (vu au banc, chefin 360, après l'écran Plan). La Lage neuve ne le montre pas encore : `zuwachs.sieh(wer, liste)`. « Lager fast leer » dit quel article (`lib/c2Quellen.js`, sous la clé).
- **18, INFO-STANDARD sur « Was jetzt bei dir liegt »** : chaque carte (Mein Zwilling, Lage neuve, Mitarbeiter) a « Mehr dazu » : wen, seit wann / bis wann, warum, was tun und wer dran ist, woher. `kern/info.js` traduit la carte. Compté au banc, 20 cartes : chefin (10) 5 à 7 réponses sur 7, einsatzleiter (5) 5 à 6, fuhrpark (5) 6 à 7. Rien ne déborde à 360.
- Ce qui manque le plus : le début (« Beginn nicht eingetragen »), que les cas calculés ne portent pas ; puis les personnes d'un Schichttausch.
- TÜV : dépassé « ist abgelaufen », à venir « läuft bald ab » ; carte dépassée « Überfällig seit ». L'ancienne Lage garde son texte (lib/entscheidungen.js), pas touché.
- **Le nombre de « Was ist heute meins? »** (socle 17) : ce n'était pas l'écran ouvert mais la minute. Le navigateur mesurait une centaine de cas en quelques secondes et attendait 60 s pour les publier ; la liste lit la file du serveur. Mesuré au banc sans rien ouvrir : 2 → 99 à 55 s ; maintenant 99 à 2 s. Jusque-là la liste nomme « Abgleich mit dem Wochenplan », et Josan dit « Noch nicht alles gelesen. Bisher … ».
- Banc d'ABNAHME-2 (`zahl-stabil.mjs`), chefin : 99 dès la première question, 103 après l'écran Plan ; « Was brennt heute? » 8 / 19 du début à la fin.
- **99 → 103 reste, et c'est vrai** : ouvrir le Wochenplan fait l'Abgleich des absences, qui ÉCRIT quatre faits « Ausfall ». Quatre choses nouvelles, pas quatre choses lues en retard. Le faire au démarrage serait une écriture sans geste : pas changé.
- **Carte des 16** : elle garde sa place ; « Bestätigte Schichten ohne Leistungsnachweis: 4 » vient dessous, ou sous « neue anzeigen ».
- Touche `zwillingZustand/zustand.js`, `laden.js` et `planspielFassung/josan/liegt.js`.
- **Tests** : 1823 verts + 1 échec attendu (zwillingNeu, zwillingZustand, josan, zwillingRegler/__tests__).

---

PRÊT · clavier et lecteur d'écran au bureau · c4/app-tastatur-1223 @ bd37980a975 · depuis l'app entière 6e4abeff5d9 · clé neuve **`ui:tastatur_1223`**, éteinte

- Clé AN, `src/lib/tastatur1223.js` : une fenêtre prend le focus, Tab y tourne, Échap appuie sur SON bouton « Schließen / × / Abbrechen » (sa question « nicht gespeichert » vient donc aussi), le focus revient au bouton d'origine. Champs et boutons réduits à un signe reçoivent un nom.
- Échap ne ferme pas : depuis un champ, pendant une signature (feuille de l'Übergabeprotokoll), sans bouton de fermeture visible.
- Hors clé : `aria-label` sur les boutons muets de 19 écrans, jamais montré. Fichiers épinglés (App.jsx, Stammdaten, Lohn, Verwaltung, Datencenter…) non touchés : nommés seulement clé AN.
- Vu dans l'app construite, chefin, 1440, clé AN : 11 écrans, 0 bouton muet (124 avant), 19 champs sans autre nom que leur texte d'exemple (215 avant sur 7 écrans). 5 fenêtres essayées : Tab ne sort jamais ; 4 se ferment à Échap, la 5e porte une signature.
- **Pas vu** : les autres profils, le téléphone, un vrai lecteur d'écran.
- **Tests** : 8 du banc, UTC et Berlin. 2147 fichiers des modules touchés : 6 rouges de moi, corrigés et rejoués verts ; les autres rouges sont aussi sur 6e4abeff5d9.

---

PRÊT · socle 16 · c4/zwilling-neu-socle-1223 @ 02506d672b1 · remplace le 11, qu'il contient · tête smart 0daa78b28fe réunie · clés éteintes

- **16** (ABNAHME-3, « 16 puis 4 ») : deux mesures, deux titres : « Offene Leistungsnachweise der Woche » et « Bestätigte Schichten ohne Leistungsnachweis ». `zeigen` ouvre aussi un volet fermé (c8b1271f1be).
- **15** : la carte des Zusagen dit les deux nombres (« 3 Schichten ohne Zusage · 7 Zusagen offen ») ; la Meldung réunie s'appelle « Offene Zusagen: 7 ». Une tâche se retrouve par son titre après « Öffnen ».
- **14, à poser avant tout Worker** : `medizinProfilSetzen(profil)` dans les DEUX Workers (`zwillingNeu/kern/rechner.js`, `planspielFassung/direkt/arbeiter/motor.js`). Sans cette ligne, un Nachweis que le serveur ne montre pas au profil passait pour « en ordre ». motor.js seul, depuis h96g : branche `c4/worker-profil-1223` @ c85f186efa7. Page contre Worker : 0 valeur différente sur 11 profils (51 avant pour l'Einsatzleitung). Lectures du calcul : 99 → 49 (Einsatzleitung). La direction voit jusqu'à 3 cartes urgentes tout de suite ; une carte réunie garde sa place sous de nouveaux numéros.
- **13** : `kern/zeigen.js`, appelé par les cartes : l'écran ouvert commence en haut, puis la ligne nommée vient au milieu et se marque (`data-suchziel`) ; un doigt l'arrête. Clé neuve **`fix:v2_tuev_je_tag_1223`**, éteinte, fiche `docs/schalter/fix-v2-tuev-je-tag-1223.md` : TÜV jugé jour par jour. Touche `v2/anschluss/lesen.js`, `v2/ressourcen/fahrzeug.js`, `simkern/lage.js`, `direkt/bauer/bew.js` ; éteinte = sortie identique.
- **12** : le calcul de la liste tourne dans le Worker du Planspiel, l'écran seulement en repli. `Z0-eingang-worker.patch` ne sert plus. Une ligne changée dans `motor.worker.js` (`nur: 'liste'`).
- **Reste** : « Entscheidungen » bloque encore l'écran 4 fois (325 à 740 ms, processeur ×4), dit à Z3 ; onglet « Fehlend » de /ln (A2) ; Material « Zur Lage » TÜV vu une fois hors de la vue, pas refait ; la grande série n'a tourné que sur le socle 7.
- « Was brennt heute? » 2/4 à l'Administrator, 7/14 à la Geschäftsführung (banc, même monde, 14 cas lus par les deux) : pas la cause du Worker. `josan/stadt.js#faelleVon` donne tout à `gf`, et à `ad` seulement les cas qui le nomment.

---
PRÊT, ancien · socle 11 · c4/zwilling-neu-socle-1223 @ 26cec75c4d2 · remplace le 7b ci-dessous, qu'il contient · clé éteinte

- **11** (réception C4-ABNAHME-3) : `useListe` garde les cartes montrées à leur place (`kern/ruhig.js`) ; ce qui arrive va dessous, sinon `liste.neue` les compte et `liste.neueZeigen()` les montre (`ZnNeue` dans Karten.jsx). Premier calcul en cours : seul ce que la personne porte tient une place ; `vorn` vide et `vorlaeufig: true` = « wird geladen ». À la réouverture, la première image vient de la mémoire de la session. `offenesZiel` : tout bouton (cartes et thèmes) mène à une vue de `ansichtenVon(profil)`, sans droit de plus. « Abgleich mit dem Wochenplan » dans `nichtGelesen` tant que ce poste n'a rien comparé. **Pas fait ici** : l'onglet LN (« zeitraum ») ne s'ouvre pas, car `oeffneZiel` (src/legacy/App.jsx) ne pose `lnZiel` qu'avec un `lnKey`.
- **10** (réception C4-ABNAHME-3) : un « Schritt wartet » prend son porteur dans DRAN, comme l'écran Abläufe ; ailleurs « Zuständig ist … Du siehst es als … » et `meins: false` ; porteur pas lu : « Wer dran ist: nicht gelesen. » ; le nom de l'Ablauf est dans `wo`. Dans `vorn`, les faits d'un autre qui ont la même règle prennent une place (« Fehlende Rechnungen: 6 ») ; `eintraege` et les nombres restent entiers.
- **9b** : `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` recalculé (v10.loi était rouge par mon nouveau dossier).
- **9** : `stunden` d'un Fall = ce que la Schicht entière perd, compté comme le Rechenkern (net de Pause × places), donc le même nombre que le Weg. Touche `direkt/teile/faelle_a.js` (niemand, abwesend, absage_gemeldet, posten, fahrzeug, tuev) et `direkt/faelle/nachlauf.js` (antrag). La part de la place vide reste dite : « 22,5 Std. der ganzen Schicht, davon 7,5 Std. dieser Stelle ». Effet visible dans le Planspiel d'aujourd'hui aussi, sans clé. Dans le monde inventé du banc, ancien contre nouveau : 4 Fälle changent (7,5→22,5 ; 7,5→22,5 ; 8→22,5 ; Antrag 22,5→45), rien d'autre. « Zusage fehlt » garde un nombre plus grand que son Weg : il compte plusieurs personnes, le Weg une seule.
- **8b** : `ln_fehlt` dit « Offene Leistungsnachweise der Woche » (S5, demande de COORD4). `fichenIndex.json` et `schalterManifest.json` régénérés avec ma clé ; le premier rendait f2b-leitstand-1213 rouge. Deux branches qui ajoutent une clé se heurtent sur ces deux fichiers : après la réunion, relancer `scripts/zwilling-fichen-index.mjs` et `scripts/messung-schalter-manifest.mjs`.
- **Une Schicht vide, une ligne** (trouvé et prouvé par S5) : l'événement du serveur porte l'empreinte de sa Schicht, le cas calculé connaît les siennes ; la liste compare les deux. Même jour mais autre Baustelle : deux lignes, comme il faut. Le compte reste celui de la Lage. La direction voit maintenant le lieu sur l'événement, et la même Schicht ne revient pas sous « Eilig bei anderen ».
- **Tailles de police** : 13 tailles passent sur l'échelle de l'app (`var(--fs-*)`). Le test q9-textes-garde-1213 était rouge depuis mon premier socle, il est vert.
- **« Sonst »** ne répète plus le lieu et l'heure déjà écrits.
- Vu dans l'app construite à 360 (Einsatzleitung) : rien ne déborde.
**Tests** : kern 64/64 en UTC et à Berlin. Suite complète sur le socle 7 : parts 1 à 4 sur 12 finies, 33 771 verts, 6 rouges ; détail à la fin de la série.

---

PRÊT · socle 7b · c4/zwilling-neu-socle-1223 @ 757f5d41314 · remplace le 6b ci-dessous, qu'il contient · clé éteinte

**Les deux textes signalés par S3**
- « Eine Frist läuft bald ab » : un préavis du serveur est l'ombre d'une autre chose, qu'il nomme (`quelle_fakt`, `quelle_regel`). La liste prend maintenant les mots, le lieu, le responsable et le bouton de cette chose, et l'échéance : « Die Rechnung für diese Woche fehlt · … · Bis: heute ». Si la chose est déjà dans la liste : une seule ligne, les deux restent comptés, donc le même nombre que la Lage.
- « Gemeldet im gemeinsamen Zustand » : n'apparaît plus dans `warum`. À la place, la raison de la règle, sinon rien.
- Seulement dans la liste du socle. La phrase vient de `zwillingZustand/zustand.js`, que je n'ai pas changé : un écran qui lit la file sans passer par `wasLiegtBei` la montre encore.

**7b** : textes seulement. Repris de Z1 : LV-Wächter en phrase simple, et « zuerst: Baustelle, bis Tag » sur une carte qui en réunit plusieurs. Une panne dit sa conséquence et « Fahrzeug öffnen ». Un jour déjà écrit sous le titre n'y est plus répété.

**Demandes du premier calcul** : 12 maisons lues au lieu de 18 (`HAEUSER` dans `kern/anschluss.js` ; `teile/bau.js` accepte une liste, le Planspiel ne change pas). Mêmes FAELLE pour la direction et l'Einsatzleitung, heures du banc mises à part. Direction 89 → 76 à 83, Einsatzleitung 60 à 66 → 60, Fuhrpark 54 → 48.
Le reste, ce sont les lectures de l'app elle-même (clés `app_state`, tables versionnées, réglages du Zwilling) : la lecture unique de Z5 ne peut pas les remplacer sans changer les lecteurs du moteur. Ce qui compte pour la personne : avec le rangement de Z5, une réouverture dans les 5 minutes fait 1 demande.
**Tests** : kern 63/63 en UTC et à Berlin sur 7b ; bau vert sur 7. Suite complète : en cours sur le socle 7 (5a7623acc2b), compter plusieurs heures.

---

PRÊT · socle 6b · c4/zwilling-neu-socle-1223 @ f93accf3e61 · contient h96d @ 3ad4ba9ac80 · clé éteinte
Et un correctif à part, à poser APRÈS la branche de C2-PLAN-BILD (c2/direkt-oeffnen-1223) : `prets/Z0-eingang-worker.patch`.

**Pas recalculé pour rien** (`kern/faelle.js`)
- Tous les écrans ouverts partagent un seul calcul par compte et profil.
- Un résultat entier de moins de 5 minutes, sans changement signalé : montré tel quel, aucun calcul. Écran caché, ou personne ne regarde : le changement est noté, rien n'est calculé.
- Quitter l'écran et revenir : résultat complet en 0,2 à 0,3 s, aucun blocage de plus de 200 ms (vu dans l'app construite, trois profils).
- Limite : pour un résultat gardé au serveur, un changement arrivé AVANT l'ouverture n'est pas signalé. Il peut donc rester jusqu'à 5 minutes, avec son heure affichée.
- Un autre compte se connecte pendant le calcul : rien n'est montré ni rangé.

**Rangement de Z5 essayé dans l'app montée** (c4/zwilling-neu-server-1223 @ 3d36f8139eb réuni avec le socle, clé allumée au banc seulement, monde inventé) : Einsatzleitung, première ouverture 7,6 s et 56 demandes ; nouvelle session ensuite : tout est là en 0,5 s, 1 demande, aucun calcul. Un autre compte (Fuhrpark) ne reçoit pas ce résultat et calcule le sien. **À poser ensemble** : la migration 20261223207000 de Z5 avant d'allumer la clé.
**Couleurs** : quatre teintes claires un peu plus foncées (demande de CSS-SOCLE), contraste 4,6 au moins sur leur propre teinte.

**« Wird geladen … »** : `liste.laedt` donne ce qui est encore en route. À passer à la carte : `<ZnUngelesen nichtGelesen={l.nichtGelesen} laedt={l.laedt} />`. Sans `laedt`, rien ne change pour l'écran.

**Blocages** (`eingang` et `faelle_a` en morceaux ; 360, processeur ×4, 3 essais ; la machine varie beaucoup d'un essai à l'autre)
| | h96d, 1 essai | socle 6 | avec le Worker de C2 et mon correctif |
|---|---|---|---|
| recherche dans `eingang` | 499 à 666 ms | 346 à 654 ms | hors de l'écran |
| plus long bloc de `faelle_a` | 487 à 490 ms | 210 à 234 ms | 270 à 330 ms d'ordinaire, une fois 657 |
**PAS TENU : 200 ms.** Un appel du moteur dans `faelle_a` ne se coupe pas de l'extérieur : il faut le moteur entier dans le Worker (étape 2 de C2). D'autres blocs, 200 à 370 ms, viennent de l'ancienne page qui se redessine quand `appstand` dépose l'état.
**PAS TENU : une lecture par écran.** Un premier calcul fait encore 54 à 89 demandes ; un retour dans les 5 minutes, aucun calcul.

**Même résultat** : `faelle_a` et `eingang` de h96d contre les découpés, 20 cas, égaux au caractère (avant la dernière coupe de `faelle_a`) ; après elle, et avec le Worker : FAELLE et DRAN de deux profils dans l'app, égaux hors heures posées par le banc.
**Tests** : kern et planspielFassung 979/979 en UTC. Suite complète : en cours sur e96d44d20c4 (seules les quatre couleurs ont changé depuis).

---

PRÊT · socle 5 · c4/zwilling-neu-socle-1223 @ 5671be67b37 · retours de S5, Z1 et Z2 · clé éteinte

**Changé** : les « Später » se lisent là où le Kompass les garde (par compte si `smart.auftragsbuch_server` est allumé) et la liste se refait quand ils arrivent ; dix événements du serveur ont leurs mots (« Schicht ohne Besetzung », panne, Sperrpause…), et une Schicht vide passe devant une signature à heure égale ; « Bis » et « pourquoi toi » sur deux lignes ; `onClick` écrit sur le bouton (garde audit-gesten vert).
**Tests** : kern 53/53 en UTC et en Europe/Berlin. Pas refait depuis : la mesure et les images dans l'app construite.
**Reste possible** : une même Schicht vide peut donner deux lignes, l'événement du serveur et le cas calculé ; la référence du serveur est brouillée et ne dit pas laquelle.

---

PRÊT · socle 4 · c4/zwilling-neu-socle-1223 @ 3efb0a2df91 · FAELLE et DRAN hors du Planspiel · clé éteinte

**Pour un écran** : `const liste = useListe(profil, { personId, dazu })` (`kern/useListe.js`). `dazu` doit rester le même objet d'un rendu à l'autre. Nouveau dans la liste : `stand` (« Stand 08:52 »), `hinweis` (« Heute vertritt dich … »), `andere` (« Eilig bei anderen », direction seulement), `einheit` d'un groupe (« offene Punkte »), `meins`.
**Pour Z5, deux fonctions attendues** (absentes : 404, l'écran attend simplement le calcul) :
- `zwilling_neu_berechnet_lesen()` → `{ inhalt: { FAELLE, DRAN }, gelesen: timestamptz }` ou null ; seulement la ligne du compte connecté, sous ses droits d'aujourd'hui (comme planspiel_fassung_platz) ;
- `zwilling_neu_berechnet_ablegen(p_gelesen timestamptz, p_inhalt jsonb)` ; au plus un envoi toutes les 5 minutes par écran ouvert. L'app ne montre rien de plus vieux que 24 heures.

**Mesuré dans l'app montée** (banc PGlite, monde inventé, clés h96 de la prod, 360 × 780, processeur ×4, sans rien de gardé) : direction 8 à 9 s et environ 90 demandes, Einsatzleitung environ 6 s et 60 à 65, Fuhrpark 4,5 s et 54. La file de la Lage n'attend pas ce calcul.
**PAS TENU : « aucun blocage de plus de 200 ms »**. 3 à 6 blocages par calcul, le plus long 691 ms ; 0 dans les 5 s d'avant. Les deux gros viennent du moteur, dans `eingang` (570 à 775 ms) et `faelle_a` (320 à 625 ms), que je n'ai pas changés. Remède proposé : ces deux calculs dans le Worker du Planspiel, ou le moteur par tranches.
**PAS TENU : « une lecture par écran »** pour ce calcul d'arrière-plan.

**Correction** : au premier envoi (e8165aba67e), cette fiche disait « vert » alors que le banc de useListe ne démarrait pas. Corrigé ici, prendre ce sha et pas l'autre.
**Vu dans l'app construite** (3efb0a2df91, vrai `useListe` et vraies cartes montés dans un cadre d'essai, même banc) : liste visible en 0,03 à 0,12 s ; calcul fini après 8,9 s et 87 demandes (direction), 6,5 s et 60 (Einsatzleitung), 4,9 s et 54 (Fuhrpark) ; plus long blocage 665 ms ; rien ne déborde à 360. La direction voit « Eilig bei anderen ». Les 404 des deux fonctions de Z5 ne gênent pas l'écran.
**Tests** : kern 50/50 en UTC et en Europe/Berlin, dont useListe dans Chromium ; planspielFassung 910/910 et style du dépôt 137/137, joués avant ce sha. Suite complète : en cours. Pas vu : un vrai écran Zwilling branché dessus, le direct entre deux appareils, le rangement de Z5, de vraies données.
**Correction chez un voisin** : `direkt/teile/faelle_b.js`, une sorte illisible disait « T » ou « E » dans l'app construite. À reprendre par COORD2 : le défaut est dans le code de h96.

---
Lots d'avant :

PRÊT · socle 3 · c4/zwilling-neu-socle-1223 @ ad7ab93f362 · « Später » (teile.SPAETER, vertagt), ziel.text, échéance courte · kern 34/34 en UTC et Europe/Berlin ; suite complète et app montée non jouées

PRÊT · socle 1 et 2 · c4/zwilling-neu-socle-1223 @ 4c7e87b72e8 · base c8df5beecde · clé `zwilling:nach_planspiel_1223` éteinte, encore lue par aucun écran

**Dedans** (`src/modules/zwillingNeu/kern/`) : `schalter.js`, `liste.js` (wasLiegtBei), `teile.js` (listeAusApp : la liste depuis ce que l'app tient déjà, aucune lecture de plus), `worte.js` (une phrase, une conséquence et un bouton par sujet), `listeMitarbeiter.js`, `stil.css`, `Karten.jsx`, `beispiel.js` (monde inventé).
**Touché ailleurs** : `planspielFassung/direkt/teile/profil.js`, le comptage est sorti vers `direkt/profile/zaehlen.js`, même résultat voulu.

**Tests joués** : le dossier kern 31/31 en UTC et en Europe/Berlin, dont 15 profils où la liste = la Lage (kompassFuerProfil) = le comptage du Planspiel sur la même file inventée ; profile, nichts-festes et ich du direct, verts en UTC ; contrôles de style du dépôt 137/137 sur le socle 1.
**Pas joué** : la suite complète, le banc PGlite, l'app montée, les vraies données. Les captures montrent les pièces seules, sur le monde inventé, pas un écran de l'app.
**Captures** : `compte4/captures/zwilling-1223/Z0-karten-*.png` (360 clair et sombre, 768, 1440 sombre) ; aucun débordement, aucun bouton sous 44.

**À savoir**
- L'ordre n'est pas celui du Planspiel mot pour mot : une Schicht d'un jour passé compte comme un retard et ne passe plus devant celle de ce soir.
- `offen + lohn` = la Lage. L'écran doit dire que la paie est comptée à part.
- Sans FAELLE et DRAN, la liste ne contient que la file de la Lage et nomme le reste dans `nichtGelesen`. « Niemand eingeteilt » n'existe que dans FAELLE : il manque tant que personne ne le fournit aux écrans hors du Planspiel. À régler avec Z5 et COORD2.
- Le titre d'un cas du Planspiel et le groupe du même sujet peuvent porter deux nombres (Schichten à venir d'un côté, faits ouverts de l'autre). Pas encore réglé.
- La direction ne voit pas les cas « Niemand eingeteilt » des autres profils dans sa liste.

## Socle 20 · `c4/zwilling-neu-socle-1223` @ f6dfbcd9bf3 (contient la tête 4b0ff78be59)

1. **Steuerung** : « kein Schritt des Zwillings wartet auf dich » ; « Tages-Abläufe beginnen von selbst » (plus de « Netz »).
2. **« Direkt zu », deux clics au plus.** Clé `ui:direkt_zu_1223`, éteinte (fiche `docs/schalter/ui-direkt-zu-1223.md`). Une rangée sous les onglets d'une Zentrale : un clic ouvre l'onglet et le panneau fermé. Rien n'est ôté ; jamais un geste, seulement onglets, panneaux et listes ; seulement les onglets que le profil a déjà. Ajouter une fonction : une ligne dans `src/modules/gemeinsam/direkt/direktZu.js`.

| Module | Fonctions à plus de 2 clics, clé éteinte | Clé allumée |
|---|---|---|
| QM | 22 | 1 (« Liste schließen », un bouton de fermeture) |
| Abläufe | 31 sur 161 vues | 2 sur 210 vues |
| Controlling | 17 sur 100 | 1 sur 104 (un second Beleg), avec les trois ancres d’A6, version commune |

Mesuré avec l'outil de RECETTE, complété d'un clic par bouton « Direkt zu », monde inventé, clés du banc (`nach_planspiel_1223` allumée : d'où 31 et non 48, 17 et non 40). Compté sur le code final. Reste dans Abläufe : « Zielgespräch planen » (une ligne par personne) et un bouton de fermeture.
3. **Début des cas calculés** : la carte lit `lage.seit` (et bis, wen, warum, folge, quelle) de C2-INFO-FAELLE ; écrit dans leur fiche. Visible seulement quand `c2/stufe4-1223` sera réunie : pas vu ensemble à l'écran.

Tests : 7 874 joués, 18 rouges, les mêmes que sur la tête 4b0ff78be59 sans mon travail (épingles sur App.jsx, PilotPult, ProjektierungBereich, buildGeld …). Vu : 1440 et 360, clair ; Controlling 360 en sombre. Pas vu : Safari, vrai téléphone.

## Socle 21 · `c4/zwilling-neu-socle-1223` @ 29e9e8e05e4 (contient la tête 1592b2542ac)

1. **Josan, 29 → 24 → 29 (ABNAHME-2)** : chaque question repartait de la liste sans les cas calculés. Le dernier résultat de la session reste jusqu'au nouveau ; si une lecture tombe, il reste aussi. Un nombre partiel se dit « Noch nicht alles gelesen. Bisher … ». Rejoué avec `zahl-frueh.mjs` : Einsatzleiter 29 sans bouger, 100 s ; Lohn « Bisher … 1 », puis 11.
2. **Mein digitaler Zwilling à 768** : saut 0,28 → 0,06 (chefin), 0,09 → 0,06 (Einsatzleiter). La place des cinq cartes est tenue pendant la lecture. Le 0,06 qui reste vient de l'en-tête de l'app au changement d'écran.
3. **Direkt zu, Controlling** : les trois lignes d'A6. Elles ont besoin de ses ancres, déjà dans `c4/app-gesamt-1223`.
4. **`c2/stufe4-1223` : pas réunie.** Six fichiers en conflit dans le moteur des cas (kern-seite.test, faelle/buero, faelle/nachlauf, teile/faelle, faelle_a, faelle_werkzeug), avec de vraies différences de calcul. À réunir par C2-INFO-FAELLE. La carte garde ses réponses d'aujourd'hui en attendant.

Tests : dossiers touchés, 375 verts ; série entière pas rejouée.

## Socle 22 · `c4/zwilling-neu-socle-1223` @ b814d35e9b1 (contient `c4/app-gesamt-1223` avec le socle 20 et A6)

1. **« Pflichten vor dem Einsatz » 56 ou 97 (ABNAHME-3)** : la carte comptait 41 préavis en plus des 56 choses qu'ils annoncent. Maintenant 56 sur la carte et au thème, chez Direction, Administrator et QM (vu). Le total des points ouverts ne change pas.
2. **Direkt zu, les autres modules** (clé `ui:direkt_zu_1223`, éteinte), au-delà de deux clics, clé éteinte → allumée :

| Disposition | Kraftstoff | Material | Leistungsnachweise |
|---|---|---|---|
| 44 → 3 | 22 → 8 | 15 → 3 | 20 → 11 |

Ce qui reste : surtout des choix sur une ligne précise (une Baustelle, un LN, un Fahrzeug) et les filtres de Kraftstoff. **Fuhrpark reste à 31, Personal à 2** : essayé pour Fuhrpark, aucun gain, retiré. Là, il faut changer l'écran lui-même (le détail et le choix du Fahrer sont sur chaque ligne).

Tests : dossiers touchés, série entière pas rejouée. Boutons essayés un par un à 360, sauf les deux de l'archive LN, seulement à 1440.

## Socle 23 · `c4/zwilling-neu-socle-1223` @ 846e57c7400 (contient `c4/app-gesamt-1223` @ 8594bea87c1) · URGENT, page du Chef

1. **« Deine Schritte nach Profil » (138 Schritte in 70 Abläufen) n'apparaît plus** sous `zwilling:nach_planspiel_1223`, ni en haut, ni derrière « Alle Funktionen und Abläufe ». Test : `schritte-v2-weg.test.jsx`.
2. **Compte à quinze profils** : le serveur ne sert que la file du profil principal (`fix:nur_hauptprofil_1213`). Dans un autre profil, la page disait « Nicht gelesen: Offene Fälle ». Elle prend maintenant ce que l'app a mesuré pour ce profil. Aucun droit élargi. Limite : les Meldungen que le serveur seul connaît (Netz, événements) restent dans le profil principal.
3. **Défaut de 8594bea87c1** : la partie `verlaufRoh` était appelée par un mauvais nom ; aucun cas calculé n'arrivait. Corrigé.
4. **Clés et migrations, dans l'ordre** : app en ligne ; 20261223200000 à 204000, puis 206000 à 213000 (205000 déjà posée) ; `zwilling:nach_planspiel_1223` ; `zwilling:entscheidungen_einsatzleitung_1223` (pas de migration à elle) ; 20261223300000 à 306000, 360000, 361000 ; `josan:zwilling_eins_1223` (pas nécessaire à cette page).
5. Une Schicht du 04.01.2027 n'ouvre plus la semaine en cours.
6. **Direkt zu** : Projekte 12 → 0 au-delà de deux clics, Personal 2 → 0, Lohn 7 → 2.

Vu au banc, monde inventé, 360 × 780, principal Administrator et vue Geschäftsführung : `compte4/bilder-Z0-MEIN/`. Tests des dossiers touchés verts. Trois rouges d'épingles restent, sur des fichiers que je ne touche pas (PlanspielTor.jsx, tagesbericht/index.js) : mz-1218, dossier-warum-1219, dossier-audit-3-1219. Pas fait : série entière, Safari, vrai téléphone, vraie base.

## h98 · `c4/h98-ma-seite-1223` @ f3fa5dcfc8b (sur `reprise/c2-h98-1223` @ ddf6e4d22f1)

1. **Mitarbeiter** : « Mein digitaler Zwilling » ouvert depuis Plan (app rechargée) se remplit en moins de 2 s ; Heute s'ouvre derrière la feuille. Panne : après 20 s, « nicht gelesen » et l'ancienne vue ouverte. En fermant, la personne est sur Heute.
2. **« Pflichten vor dem Einsatz » 2 / 56** : pas un droit, pas une réserve partagée. La base neuve du banc n'a que 4 Dokumenttypen ; la première ouverture de la direction en ajoute 15 dans `state:verwaltung`. Avant : 2 pour QM et Teamleiter ; après : 56 pour eux aussi, même en premiers, faits effacés. À vérifier en production, en lecture : le nombre de `dokumentTypen` dans `state:verwaltung`.
3. **« Fehlende Rechnungen » 6 / 79 (Unterkunft)** : vraie différence. Un profil sans l'écran des LN ne mesure que la semaine ouverte. La carte dit « mindestens 6 » et « Dein Profil sieht hier nicht alles. Es können mehr sein. » ; 79 sans ajout dès qu'un autre a mesuré.
4. **Schichttausch** : « Antrag öffnen » descend jusqu'au Tausch.
5. Page du Chef : compte à plusieurs profils, et « Deine Schritte nach Profil » parti (voir socle 23).

Ouvert : « Bestätigte Schichten ohne Leistungsnachweis » vu à 3 puis à 9 selon l'ordre d'ouverture ; cause pas cherchée. Pas fait : série entière, Safari, vrai téléphone.

### Suite : `c4/h98-pflichten-1223` @ 456e411ea9b (sur `c4/h98-konto-1223` @ 8ddc9af5d72) — remplace f3fa5dcfc8b et b7f3e594e96

Le tri se fait à la source commune (`zwillingZustand/zustand.js`, sous `zwilling:nach_planspiel_1223`) : Unterkunft lit toujours sa propre mesure, « Fehlende Rechnungen: mindestens 6 », dans les trois ordres d'ouverture essayés (79 chez la direction). QM et Teamleiter : 56 en ouvrant les premiers, catalogue présent. Tests : 773 verts, puis 282 verts sur 284 autour de la file ; les deux rouges (mz-1218, concept-reste-1213-rest) le sont déjà sur ddf6e4d22f1.

**`c4/h98-pflichten-1223` @ 5153e2e0069** (remplace 456e411ea9b) : « Bestätigte Schichten ohne Leistungsnachweis » 3 ou 9. L'Einsatzleiter et Unterkunft publient un total de repli (6), les autres les Schichten nommées (3) ; la file additionnait. La liste précise l'emporte. Vu : 3 chez Direction, QM, LN-Management après l'Einsatzleiter. Les compteurs calculés au serveur (cloche, SQL) lisent encore les deux faits : pas touchés, pas vérifiés.

## Une ligne par chose · `c4/h98-zeile-1223` @ 9bdb8c6354b (ordre du Chef, 23.12., 19:40) · remplace 5f5a57012df et 8b85b739729
- `ZnEintrag`, `ZnListe` : la ligne (titre · jour · lieu, trait rouge = urgent, bouton court) ; toucher la ligne ouvre la feuille avec la carte d'hier entière. Cinq lignes, puis « Alle zeigen (n) ». Mêmes props.
- « Zurück » après la feuille revient à la liste (`kern/blattWeg.js`).
- Verwaltung : une ligne par Baustelle et jour ; la feuille donne chaque personne et son document. **Le nom du document n'est donné qu'aux profils qui ont `dokumente.medizinisch.select`** (il peut être une visite médicale) : 5f5a57012df et 8b85b739729 le montraient à tous, ne pas les poser.
- Images avant/après : `docs/plan-1217/compte4/bilder-Z0-ZEILE/`.

Mesuré au banc à 360 × 780 (avant 07bb8ea76f3, après 8b85b739729), base inventée :

| Écran | Choses entières sans défiler | Hauteur d'une chose | Hauteur de la page | Mots au premier écran |
|---|---|---|---|---|
| Mein Zwilling, Einsatzleitung | 2 → 5 | 218–257 → 52 px | 2197 → 1393 | 89 → 113 |
| Mein Zwilling, Geschäftsführung | 2 → 9 | 218–280 → 52 px | 4487 → 2521 | 90 → 124 |
| Mein Zwilling, Verwaltung | 2 → 5 | 192–273 → 52 px | 2676 → 1711 | 99 → 114 |
| Lage, Einsatzleitung | 2 → 5 | 218–257 → 52 px | 4013 → 3073 | 72 → 94 |
| Entscheidungen | inchangé (Z3) | – | 1953 → 1953 | 154 → 154 |

Les mots du premier écran montent, car plus de choses y tiennent. La Lage garde ici son ancien ordre : le haut, « Bei dir » et la liste fermée en bas sont chez S5.
Pas fait : suite complète, Safari, vrai téléphone, page Mitarbeiter (feuille sur feuille). La correction du droit médical est testée (15 profils), pas revue au banc.

## Un sha pour ABNAHME-3 : 53acefb20d0965883f4a0509f34cdfda336fe843 (branche `c4/h98-zeile-1223`)
Contient `c4/h98-konto-1223` @ f69f3b499a4 et A2 c6ba7a3a31e (semaines groupées).
- **Noms de documents** (`kern/nachweisName.js`, une seule règle, aussi pour Entscheidungen) : à la publication, un nom médical devient « medizinisch », pour `pflicht_vor_einsatz` et `nachweis_laeuft_ab`. Avec `dokumente.medizinisch.select`, le poste lit le nom dans ses propres données. Id, cause et fermeture ne changent pas. Limite : un fait déjà publié garde l'ancien nom au serveur jusqu'à sa prochaine publication ; la lecture le cache.
- **La ligne** : le jour n'est jamais coupé, à Mein Zwilling comme à Entscheidungen ; bouton d'un ou deux mots sur une ligne ; « Das entscheidet: … » de S5 gardé.
- **Fehlende Rechnungen** : règle M4 seule. Personne n'a mesuré : « nicht gelesen » dans « Mehr zu dieser Seite ». Le correctif de Z1 (a7ea80f8b12) sur l'ancienne règle est remplacé.
- **Banc, profils l'un après l'autre** : unterkunft, lohn (« nicht gelesen »), chefin 73, unterkunft 73, lohn 73 ; et lnb, unterkunft, lohn, einsatzleiter, verwaltung : 73 partout. Lignes de 52 px, boutons de 44 px.
- **Tests** : 6848 verts, 6 rouges, tous aussi rouges sur f69f3b499a4 : `chiffres-lage-1215` (4) et `k713-1215` (1), « clé éteinte = identique à l'octet » ; `rueckkehr-1219` (1), MeinZwillingNeu.jsx importe le moteur Rückkehr. Pour k713, premier rouge : d90ce8d8c9b, la réunion de 3e990376b56.
- **Pas fait** : suite entière, Safari, vrai téléphone, vraie base.

## Remplacé par 8f32a15a38c159c4776ab32bdfcf1d20eaccfbd6 (même branche)
Contient h98-konto @ f9fe83f0c0d. En plus : droit médical lu à un seul endroit (banc w4 vert) ; « dran » dit la même personne que « Zuständig ist ». Tests larges : 6955 verts, les 6 mêmes rouges que la base. Banc dans l'app : fait sur 53acefb20d0, pas refait ici.

## M2 + M4 seuls, pour la production : 459495a0c19a8b465eb150264a458f7eb96005db (branche `c4/m2-medizin-1223`, sur 0b56871027a)
- **Règle** : sans `dokumente.medizinisch.select`, un type médical (ou sans Kategorie) n'est pas jugé sur ce poste : ni ligne, ni compte, ni démarche, ni fait. « Nicht planbar » n'est mesuré que si le serveur a répondu pour tous.
- **Banc, clés de production H96, documents médicaux valables** : Teamleiter avant 12 lignes, 12 faux faits, « nicht planbar » 24 ; après 0, 0 et 1. Un vrai manque publié par la Verwaltung reste ouvert après l'Einsatzleitung et le Teamleiter.
- **Anciens faux faits** : la Verwaltung seule ne les ferme pas ; un compte qui les a publiés les retire en rouvrant l'app corrigée. Le nettoyage de P1 se joue APRÈS la pose de l'app.
- **Tests** : 11286 verts, 28 rouges, les 28 aussi rouges sur 0b56871027a. L'essai ④ de SRV2 (0d7ea6224ee) échoue parfois, aussi sur sa propre branche : il dépend de quelques millisecondes.

## La suite : 813a37622a9259f3676f2a35c97aa41da9c93860 (branche `c4/h98-zeile-1223`)
Contient M2 + M4 et h98-konto @ 951edcbcf66. En plus : pastille « Koordination » qui suit l'état commun ; « Führerschein ungültig · zu erledigen bis 04.01. » ; « Fehlende Rechnungen, nicht gelesen » dans « Nach Thema » ; un poste qui ne lit pas le médical ne note pas le catalogue des types.
- **Tests** : 3797 verts, 3 rouges et un fichier qui ne se charge pas, tous aussi rouges sur h98-konto ; ensuite, zwillingNeu 432 verts et le paquet de Nachweise 52 verts.
- **Pas fait** : suite entière, Safari, vrai téléphone, vraie base.

## 24.12, c4/h98-cockpit-1224 @ e52f9ff0868561c88614d3677a86d8c404b456e7 (base c4/h98-konto-1223, aucune clé, aucune migration)
- Pastille « Cockpit » : elle suit l'état commun sans changer de page. Elle compte la Lage seule ; la liste de Koordination dit maintenant « N davon in der Lage, M in anderen Bereichen ». Les deux nombres ne sont pas égaux, ils sont expliqués.
- « Person in Regel » (Einsatzleitung) : plus de « ohne Bezug zu einer Schicht ». La variante « 15 Std. im Plan blockiert » n'a pas été reproduite.
- Mein Zwilling à 360 px : lignes de la liste 56 px au plus ; lignes fermées 44 à 48 px (avant : 56 à 60).
- « Mehr zu dieser Seite » : mesuré chez 13 profils, chacun seul sur une base neuve. Caché : « Fehlende Rechnungen » (profils sans l'écran des LN) et, chez Material qui remplace le Fuhrpark, « TÜV abgelaufen » et « Panne oder Schaden ». Un sujet pas lu a sa ligne dans « Nach Thema », la ligne fermée dit « 5 Themen · 2 nicht gelesen », et celle du bas nomme la chose quand il n'y en a qu'une.
- Tests : 2968 verts sur 152 fichiers. Suite entière, Safari, vrai téléphone, vraie base : pas faits.
- 8d12b2aede8 (branche c4/h98-pflichtausnahme-1224, locale ; poussé sur c4/h98-zeile-1223) : gardé, pas à réunir (20261223674000 annulée).

## 24.12, c4/h98-plan-medizin-1224 @ baafecc390132f283967b68b307e2cc7ef535497 (base c4/h98-suite-1224, aucune clé, aucune migration, aucun droit)
- Wochenplan : « pas de réponse » sur les Pflichtnachweise n'est plus un conflit. Banc, Material : 51 → 8 Konflikte, « 23 × Pflichtnachweis » → 0 ; 8 chez les dix profils mesurés. Une phrase le dit. La porte qui planifie reste fermée sans réponse.
- Même faute corrigée dans : Planungsqualität, marques par personne, Kasten, « Wer ist nicht planbar », « gesperrt für », tuile du Bericht, deux réponses de Josan, « Unterlagen & Fristen ».
- « Plansperre — je Funktion » : QM = direction, le masque garde le signe `pflichtAusnahme` (jamais écrit).
- Tests : 5 nouveaux ; 18 rouges, les mêmes sur la base. Suite entière, Safari, vrai téléphone, vraie base : pas faits.

## 24.12, c4/h98-fristen-1224 @ e652e6ff47111814488c1cfa8202456ae8d556eb (base c4/h98-naechste-1224 @ ee74bfef6aa, aucune clé, aucune migration, aucun droit)
- Lage, « Fristen, die eine Kette brauchen » : 59 vrais cas, aucun doublon ; il manquait le nom de la personne. Une ligne par personne, véhicule ou matériel, la plus proche d'abord : 17 lignes, 900 px à 360. Chaque Frist et ses Ketten s'ouvrent d'un toucher.
- Sans le droit médical, une pièce médicale se dit « Pflichtnachweis ».
- Plansperre je Funktion remesurée : QM = direction. c4/h98-plan-medizin-1224 @ 083db383495 est réuni par COORD4.
- Tests : 4 nouveaux ; 16 rouges, les mêmes sur la base. Suite entière, Safari, vrai téléphone, vraie base : pas faits.

## 24.12 · c4/h98-kette-medizin-1224 @ 5bb8d0208fc (base c4/h98-naechste-1224 @ 27ec79023e6) — à relire par ABNAHME-3
- App : une chaîne ouverte sur une pièce médicale écrit « Pflichtnachweis », sans échéance, avec un identifiant neutre (« …:pflicht-<16 signes> »). La personne reste. Une chaîne ouverte avant se lit « Pflichtnachweis » et se retrouve : pas de doublon.
- Serveur, écrit seulement : 20261224000400_ketten_medizin_1224 + inverse. Une garde à l'écriture (state:ketten et planung_kv_eintraege) ; `ketten_medizin_bereinigen()` compte, `ketten_medizin_bereinigen(true)` nettoie l'existant (chaînes, tâches, cloches, miroir).
- Ordre pour COORD2 : ① compter avec docs/plan-1217/compte4/kette-medizin-1224-zaehlen.sql (lecture seule, sans nom) ; ② livrer l'app ; ③ poser la migration ; ④ nettoyer seulement si le compte n'est pas 0 (le nom remplacé ne revient pas ; le dossier de la personne n'est pas touché).
- Pas un filtre de lecture comme 672000 : l'app relit et réécrit la ligne entière, un nom masqué à la lecture serait réécrit comme vrai.
- Limites : le Verlauf garde les anciens identifiants (pas les noms) ; l'identifiant est une empreinte courte, pas un secret.
- Tests : 14 nouveaux verts ; 4985 verts autour ; 3 rouges déjà rouges sur la base. Banc (clés de production) : chefin ouvre la chaîne d'une pièce médicale, le serveur ne renvoie que l'identifiant neutre. Pas fait : suite entière, Safari, vrai téléphone, vraie base.

## 24.12 · c4/h98-kette-medizin-1224 @ faf5ea930de : la copie et le retour
- 20261224000400 garde chaque nom remplacé (nettoyage ou vieille app) dans `ketten_medizin_kopie_1224`, fermée à tous les comptes. `ketten_medizin_zuruecksetzen()` compte, `(true)` remet noms, échéances et identifiants sans perdre ce qui est arrivé depuis. Effacé après 30 jours par la tâche de nuit `ketten-medizin-kopie-weg`.
- Tant que la garde est posée, l'écriture suivante remplace de nouveau les noms. Pour un vrai retour : jouer l'inverse, puis remettre. L'inverse garde la copie tant qu'elle a des lignes.

## 24.12 · Nombres production / tête B (46493e3064f contre c4/next-tout-1223 @ c7af9f9dafa, clés de production, monde inventé, 1440)
- Menu : mêmes nombres à la Geschäftsführung et à la Verwaltung. 38/41 et 8/10 : photo prise avant la fin du recompte (Z2 le confirme).
- Seul écart : Verwaltung & System 6 → 5. Une « Vertretung ohne Recht » se tait par 20261223307000, voulu : l'horloge donne déjà ce droit ce jour-là.
- Bouton J : il compte des lignes, dans les deux versions. Einsatzleitung 47 cas en 16 lignes (32 cas dans une ligne) ; QM 74 cas en 31 lignes (32 et 13). Chaque cas une seule fois, aucun perdu.
- À regarder : pendant 40 à 60 s au banc, le bouton J et l'Einsatzleitung disent « 1 offene Entscheidung » avant 16. Un nombre pas fini se montre comme un vrai nombre. Pareil en production.
- La tête B mesurée (c7af9f9dafa) n'avait ni 083db383495 (Wochenplan, 51 → 8 Konflikte) ni « Neuer Auftrag : neu seit ». Sa version suivante, a16b572d78d, a le premier ; « neu seit » : présent.

## 24.12 · c4/h98-kette-medizin-1224 @ bd5161337a4 : la catégorie décide, pas le mot (remplace faf5ea930de)
- Serveur et app : la catégorie du type dans les Stammdaten décide (médicale ou vide = caché). Le mot seulement si le type est inconnu. Lichtbild, Bankverbindung, Hochspannung Zulassung gardent nom et Frist ; « Nachweis Stufe 2 », médical, est caché.
- Script d'ABNAHME-3 rejoué : 14 de ses 20 types ne sont pas dans les Stammdaten du banc, donc le mot y décide encore. Avec ces types ajoutés au catalogue : 5 remplacés, tous médicaux, aucun de trop.
- COORD2 a compté 0 en production (dit par COORD4) : poser la migration, ne pas lancer le nettoyage.
- Tests : 7441 verts, 3 rouges déjà rouges sur la base.

## 24.12.2026 · un nombre pas fini n'est jamais montré comme un vrai nombre : c4/h98-zahl-fertig-1224 @ 626af639c0c

- Pendant le compte, le bouton J et le menu montrent le dernier nombre complet du jour (même compte, même profil), sinon « … » avec « Wird gezählt » au survol pour J, et aucune pastille dans le menu. L'Entscheidungsliste, la Lage, le GF-Cockpit et le Teamleiter écrivent « Wird gezählt ».
- Clé : zwilling:nach_planspiel_1223 (déjà allumée). Éteinte : comme avant. Au plus 20 secondes, puis le nombre qu'on a. Aucune lecture de plus.
- Mesuré au banc avec les clés de la production, toute première ouverture : EL « … » puis 18 à 6,2 s ; QM 33 à 5,8 s ; GF 99+ à 6,4 s ; Verwaltung 70 à 4,8 s. Le menu passe de rien au nombre complet (3 à 5,5 s). Rechargement : le nombre complet est là à 1,0 s.
- Prix : à la toute première ouverture du jour, J attend un peu plus longtemps qu'avant son nombre (EL : environ 5 s avant, 6 s maintenant).
- Tests : 2 138 fichiers voisins, 5 fichiers rouges, tous rouges aussi sur la base.
- CORRECTION : « 1 pendant 40 à 60 s, puis 16 » et ma comparaison menu / J (production contre tête B) étaient mesurés avec une liste de clés de h96, où il manquait 151 clés. Avec les clés d'aujourd'hui et la construction 140ac79f4ff, le défaut durait 1,5 à 2 s à la première ouverture, et n'existait pas au rechargement.

## 24.12.2026 · type de document inconnu : c4/h98-typ-unbekannt-1224 @ 722559483c1

- Un type que les Stammdaten ne connaissent pas ne garde plus son nom, même anodin : « Dokument » avec sa date. Avec un mot médical : « Pflichtnachweis » sans date, comme avant. Qui a dokumente.medizinisch.select lit le vrai nom dans la proposition.
- Vaut pour les Ketten et pour les faits publiés (nachweis_laeuft_ab, pflicht_vor_einsatz).
- Migration 20261224000400 CHANGÉE en place : elle n'était posée nulle part. Poser cette version, pas celle de bd5161337a4. Même inverse, toujours pas de nettoyage.
- Reste : une chaîne ouverte avant ce lot avec un nom anodin garde ce nom à la lecture ; la garde du serveur la corrige au premier enregistrement des Ketten.
- Tests : 1 066 + 2 626 verts, 0 rouge, retour de la migration compris. Pas essayé dans le navigateur.

- **07:55, remplace la ligne « migration changée en place » ci-dessus** : 20261224000400 est rendue comme elle est posée. Mes changements sont dans 20261224003100 (+ inverse). Branche réunie avec b57acb64781 : 7dddbe4a723. 800 essais verts. Le job `ketten-medizin-kopie-weg` est posé : le passer de SERVER_JOBS_NOCH_NICHT à SERVER_JOBS reste à faire.

## 24.12., 09:40 : trois lots et l'inventaire

- 2cf5c6d0ef9613bb50535ac1d8e3f0d769494f74 · l'Administrator retrouve Einstellen, Motor et Ketten · clé — · migration —
- 91dc750c0a2697b8aab8ff7ac688e3a45ffc8de8 · « Deine Schritte nach Profil », en bas, fermée · clé — · migration —
- ad84d4dd2aed4dca1bdabdddd9fe16d5c2ca91a2 · la ligne « Echt · Echte Daten · Stand » au téléphone · clé — · migration —
- Inventaire des 16 profils : `ECRANS-Z0.md`.

**Preuve du Steuerpult, app montée, 1440, avant et après :**
- Administrator : 0 → 148 boutons de Stufe et 59 boutons du Motor. Réglé la Planung de 4 à 2, puis Rückgängig : le serveur de banc a accepté les deux. Netz et Ketten : boutons vus, pas enregistrés.
- Geschäftsführung : 79 boutons avant et après, dont les 10 du Stopp. Elle ne perd rien ; la phrase devient « Nur ansehen. Freigeben kann der Administrator. »
- Les 13 autres profils du bureau : 55 boutons avant et après. Seule la même phrase change. Mitarbeiter : pas de Steuerpult, comme avant.
- Tests voisins : 5 fichiers rouges. Quatre le sont aussi sur la production seule (ablaeufe-v2-1216, signale, dossier-warum-1219, mz-1218) ; le cinquième (pruefen) est vert rejoué seul.
- Lot « Schritte » : 3 rouges dans des fichiers qui lisent App.jsx et les migrations, que ce lot ne touche pas (non rejoués sur la production seule). `meine-schritte-v2-1215` dépasse 20 secondes dans ma machine ; avec plus de temps, 10 sur 10, comme la production.

**Pour le Chef : ce que `planspiel:rechte_pult_1223` changerait en plus, si on l'allumait un jour**
1. Lire : les réglages, l'autonomie et les Abläufe seraient demandés pour tout le bureau. Aujourd'hui : Geschäftsführung et Administrator.
2. Soll et moteurs dans l'onglet « Einstellen » : les boutons partiraient de la Geschäftsführung et iraient à l'Administrator seul.
3. « Wieder starten » : seulement l'Administrator. Aujourd'hui, le bouton est chez la Geschäftsführung.
4. Anhalten (Stopp) : l'Administrator pourrait arrêter, en plus de la Geschäftsführung.
5. Fristen, Vertretungen, Zuständigkeiten : l'Einsatzleitung pourrait les régler, en plus de la Geschäftsführung et de l'Administrator.
6. Szenarien et Probe : ouverts à qui a le droit de simuler (Administrator, Geschäftsführung, Einsatzleitung).
7. Une seule phrase quand le droit manque : « Nur ansehen. Freigeben kann der Administrator. »

Elle reste éteinte. Le serveur vérifie toujours lui-même, clé allumée ou non.

**10:35, corrige la section ci-dessus : le lot 91dc750c0a2 (« Deine Schritte nach Profil ») est RETIRÉ de la file. NE PAS POSER.** Le Chef a fait enlever cette carte le 23.12. ; je n'avais pas lu la correction de COORD4 (08:09) avant d'inscrire la ligne. Restent deux lots : 2cf5c6d0ef9 et ad84d4dd2ae, qui ne la contiennent pas.
