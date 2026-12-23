# C2-ANTWORTEN : ce qui est prêt

## Les trois portes selon le droit (ordre du Chef, 14:53 ; `RECHTE-PLANSPIEL-1223.md`)

- **App** : `c2/antworten-1223` @ `4dab54d657f` (tête actuelle `0e4f70da8b4`), fusionnée avec `reprise/c2-h97-tete-1223`. Aucune clé, aucune migration : la porte ne fait que fermer, sur ordre du Chef. Elle remplace la table provisoire `HANDELN` de C2-PROFILE13.
- **Une seule source** : `src/modules/planspielFassung/rechte/planspielRechte.js`, sur `role_permissions` (temps réel). Tant que le serveur ne connaît pas les quatre droits, la table du Chef s'applique.
- **Page** : l'état « Nur ansehen » est à C2-PREMIUM-MODI (`nur-lesen.js`, `rechte-planspiel.js`, `buehne-direkt.js`) ; `antwort-app.js` dit « Nur ansehen. Freigeben kann der Administrator. »

**Ce que l'app donne à la page** : `ZUSATZ.planspielRechte` dès les premières données, puis `{ von: 'josan-app', art: 'rechte', planspiel }` quand la page est prête et à chaque changement.

| Porte | Droit | Relu |
|---|---|---|
| Übernehmen ; Ja, Nein, Einspruch ; leur « Rückgängig » | simulieren | au serveur, juste avant d'écrire |
| Einstellen | einstellen | idem |
| Soll, Abläufe, Stufen, autonomie, seuils, conduite du réseau | tief, et Administrator seulement | idem |

**Ce que le Chef voit** : il retire un droit, la feuille ouverte chez la personne se ferme avec une phrase, rien n'est écrit, rien ne se recharge. Il le donne, les boutons viennent.

**Décidé**
- « Einfach » : délais, remplaçants, responsables, répartition. Tout le reste est « tief », une sorte inconnue aussi. **Le classement de C2-ROLLEN16 remplacera cette liste** (`istTief`). La Geschäftsführung ne règle donc plus le Soll depuis la ville.
- Le droit ne se relit pas (pas de réponse en 5 s) : rien n'est écrit, la phrase propose de recommencer.
- Le vrai Stopp reste à la Geschäftsführung et à l'Administrator, comme avant.

**Épreuves** : `rechte-1223.test.js` ; `scripts/planspiel-direkt-1223/rechte-live.mjs` (app entière, base inventée). Avant (`7a1e30f5c43`) : 7 rouges, puis arrêt. Après : 63 sur 63 (1440, 390, 360, et la Verwaltung qui lit seulement), avec contre-épreuve : les mêmes gestes écrivent quand le droit est là. Page : `pruefen-antwort` 60/60, `pruefen-direkt` 234/234.

**Refus par le serveur, prouvé** (app `04acc45965a`, fusionnée avec `c2/rollen16-1223` c75c7acdec5, clé `planspiel:rechte_1223` allumée au banc) : la session de la Geschäftsführung, puis celle de la Verwaltung, appelle le serveur en contournant l'app ; Soll, Ablauf-Stufe, Stufe du Zwilling et Frist reçoivent 42501, rien ne change. Le classement « tief / einfach » de C2-ROLLEN16 est le même que le mien.

**Reste ouvert** : le serveur ne juge pas « simulieren » pour Ja, Nein et Einspruch (`zwilling_auftrag_*`) ni pour les étapes d'« Übernehmen » : l'app refuse, le serveur applique les droits propres du geste. Sans la clé `planspiel:rechte_1223`, le serveur juge comme hier.

**À faire ailleurs** : dans la page, `einst-app.js` ne montre le bouton « In der App übernehmen » des réglages qu'à `gf` et `ad` ; l'Einsatzleitung l'attend (C2-PREMIUM-MODI).

**Rouges déjà présents sur `h97-tete` sans moi** : `worker-profil.test.js` (7), `ereignis-v7.test.js`, `luecken-v8.test.js` (fichiers générés à refaire).

## G6 (L3b) · Répondre Ja, Nein ou Einspruch aux propositions du Zwilling, depuis la ville

- **App** : branche `c2/antworten-1223`, tête `7a1e30f5c43` (G6, G2 et G11), posée sur `reprise/c2-h96h-1223` et fusionnée avec `c2/blockaden-1223` (765370e522e). Clé `planspiel:fassung_antwort_1223`, AUS ; sa fiche propose « an ».
- **Page** : sur ce bus, `e0ea07892f2` (`antwort-app.js`, `stil-antwort.css`, `pruefen-antwort.mjs`). Sans la clé, la page est celle d'hier.
- **Aucune migration à moi.** Celles de C2-BLOCKADEN (20261223140000 et suivantes) sont dans la branche par la fusion : à poser selon leur fiche.

**Ce que le Chef voit** : maison du Zwilling, pièce « Vorschläge », un bloc « Ja oder Nein sagen » : la question, combien de propositions, depuis quand, à qui c'est. Un clic ouvre la fenêtre de l'app avec chaque ligne, le nom et ce qui va se passer. Rien n'est écrit avant son oui. Après : « Rückgängig » quand c'est possible, et la ville montre le nouvel état.

**Décidé**
- Une question = un même geste dans un même état.
- Tout est coché d'avance seulement si cela se défait ou n'écrit rien ; un geste sans retour se confirme un par un.
- Une simple proposition reçoit un « Ja » si `zwilling:vorschlag_ja_1223` (C2-BLOCKADEN) est allumée et si l'app sait exécuter le geste. Sinon : « Nein », ou l'écran de l'app quand une personne seule connaît la valeur.
- Lohn : compté, jamais répondu depuis la ville. Aucun nom ne va à la page.
- Responsable inconnu = Geschäftsführung.
- Le serveur rend au plus 200 ordres par lecture (1 000 avec la migration 20261223140000) ; je lis état par état, la limite vaut donc pour chacun.

**Épreuves**

| Épreuve | Avant | Après |
|---|---|---|
| `pruefen-antwort.mjs` (page ; 1440, 390, 360) | rouge | 60 sur 60 |
| `scripts/planspiel-direkt-1223/antwort-live.mjs` (app entière, base inventée ; 1440, 390, 360, clair et sombre) | bloc absent sans la clé | vert |
| `pruefen-direkt.mjs` | 130 sur 130 (1440) | 130 sur 130 (1440), 78 sur 78 (390) |
| `pruefen-gesten.mjs` | s'arrête : l'exemplaire du bus n'a pas le bloc « gesten » | même arrêt au même endroit : **non prouvé** par cette épreuve |

**À savoir**
- `kern-seite.test.js` est rouge (`css:v2_ueberschriften_1222` manque dans la liste), **déjà rouge sur c0a636e28fb** sans mes changements.
- `auftraege.js` et `zustaendig.gen.json` sont ceux de `c4/z1-tete-1223`, à l'octet près. Après le train avec Z1 : relancer `node scripts/planspiel-inventar-1222/inventar.mjs`.
- La base du banc n'a pas `zwilling_auftrag_ja_version` : l'app passe par le Ja simple. Le refus d'un brouillon changé entre-temps n'est donc pas éprouvé en direct.

## G2 · La fiche d'une Schicht reste ouverte quand son heure change

**Ce que le Chef voit** : il lit une Schicht, un collègue change l'heure ; 2 à 3 secondes après, la fiche est toujours là et dit « Beginn geändert: 07:00 → 08:00 » (et « Ende geändert … »). La phrase reste jusqu'à ce qu'il ferme la fiche. Si la Schicht a disparu du plan, la page le dit.

- **Page** : `zeit-neu.js`, `stil-zeit-neu.css`, `pruefen-zeit-neu.mjs` ; retouches dans `teile/e1-direkt.js`, `direkt-kern.js`, `reihenfolge.txt`, `bauen.py`.
- **App** : chaque Schicht porte `kn` (Kasten et jour) dans D1. Pas de clé : un champ de plus, sans effet sur une page d'hier. Page neuve avec une app d'hier : elle retrouve la Schicht par le nom, comme avant, et la phrase s'affiche quand même.
- Trouvé en chemin : avec deux Schichten pareilles au même endroit, l'ancienne page pouvait rouvrir **l'autre** Schicht sans le dire.

| Épreuve | Avant | Après |
|---|---|---|
| `pruefen-zeit-neu.mjs` (1440, 390, 360) | 21 rouges | 33 sur 33 |
| `scripts/planspiel-direkt-1223/schicht-uhrzeit-live.mjs` (app entière, base inventée, 1440) | pas joué sur l'ancienne page | vert, Wochenplan et Einsatzleitung |

## G11 · Les nombres de la tête : la donnée (l'affichage est à C2-UEBERBLICK)

**Corrigé le 23.12. (défaut trouvé par C2-PROFILE13), app `e1fcbfc6184`** : cinq profils lisaient un écart plus petit que la direction, sans que rien ne le dise. Maintenant : « mindestens 22,5 Std. », et le nom de ce qui n'est pas lu (`kz.luecke.ng`, que la page savait déjà montrer). `kopfzahlen-live.mjs` compare les profils entre eux : rouge avant, vert après pour sept profils. « Größte Ursache » ne porte pas encore cette réserve. Tant que l'étape 2 (tout lire) n'est pas posée, le nombre reste plus petit pour eux.

Dans D2, champ `kz` : écart net, blocage principal, urgences uniques, prévu contre réel. Un seul calcul (`src/modules/planspielFassung/direkt/kopf/rechnen.js`), chaque nombre porte sa liste. Pas de clé : rien ne change à l'écran tant que la page ne le montre pas.

**Décidé**
- Une Schicht = un seul motif, le premier qui l'arrête. Vorbei et kommt sont séparés.
- Écart net = heures encore possibles (le meilleur chemin déjà calculé par les Fälle, au plus les heures ouvertes) moins heures ouvertes à venir. Ce que les Fälle n'ont pas calculé est dit à part.
- Blocage principal = le motif qui, seul levé, libère le plus d'heures. Les heures touchées par deux motifs apparaissent sous les deux : on ne les additionne pas.
- Durchführung pas saisie = « nicht eingetragen », jamais une perte.

**Épreuves** : `kopfzahlen.test.js` (9) ; `scripts/planspiel-direkt-1223/kopfzahlen-live.mjs` dans l'app montée : nombres recomptés depuis les Schichten affichées, vert pour chefin. Cette épreuve a trouvé un défaut, corrigé (l'heure des Schichten n'était pas lue). **Pas éprouvé** : les autres profils, à qui la page ne s'ouvre pas encore au banc ; le mouvement « 3 de plus qu'hier » n'existe pas dans la donnée.

## Ligne 15 · Josan répond dans la ville (23.12.2026)

- App `c2/antworten-1223` @ `cc471c2d37a` ; page : `josan-antwort.js`, `stil-zz8-josan.css`, une ligne dans `josan.js`. Clé `planspiel:josan_antwort_1223`, **livrée AUS**, conseil : an. Aucune migration, aucune écriture.
- **Ce que le Chef voit** : il pose sa question dans « Josan fragen ». La réponse vient dans la même fenêtre, avec sa source et l'heure ; un bouton ouvre le cas, la maison, le Bahnhof ou l'Ausfall simulé. Ce que la ville ne sait pas ouvre l'assistant, la phrase dans le champ, comme hier.
- **Vitesse** au banc : 0,25 à 0,95 s, ville déjà ouverte. Avant (fiche S7) : 6 à 11 s, parce que Josan relisait tout.
- **Même nombre** : « Was brennt? » est la liste de la Tafel (même ordre, mêmes heures) ; les autres nombres sont ceux des tuiles. Un premier essai disait 7,5 Std. pour un cas que la ville comptait 22,5 : corrigé.
- **Somme partielle** : tuile « In Gefahr », « Größte Ursache », « Dringend » et Josan disent « mindestens » et nomment ce que le profil ne lit pas (Teamleiter 45,5 Std., direction 120,5).
- **Phrases** : 21 des 26 questions que la page propose reçoivent une réponse en ville (9 au premier essai). 30 phrases écrites par moi : 22 au premier essai, 28 après avoir ajouté les tournures manquées ; le premier chiffre est le plus honnête pour des phrases neuves.
- **Restent à l'assistant** : permis de conduire, point de rendez-vous, lits libres, matériel au Lager, à racheter, « Was liegt bei mir? ».

**Repris du compte 4, à l'octet** (c4/zwilling-smart-tete-1223 @ c262255b1dd) : `josan/{antwort,rechenwerk,gedaechtnis,zahlen,gefahr,frage,stadt}.js`, `lib/assistent/wissen/fragen/folgen.js` et quatre fichiers de tests avec leurs données. Si la réunion donne un conflit là : **prendre la version du compte 4**.
Je n'ai pas fusionné leur tête : environ 65 fichiers en conflit avec la nôtre, dont `App.jsx`.

**Épreuve** : `scripts/planspiel-direkt-1223/josan-stadt-live.mjs`, app montée, base inventée. Dernière version : direction et Teamleiter à 1440, 215 verts. Sur la page réunie avec le bus (464c858e804) : direction et Teamleiter à 1440 et 390, 430 verts. Fuhrpark à 1440 et clé éteinte : verts, sur une version antérieure. `pruefen-antwort` 60/60 (deux lignes de l'épreuve adaptées : le bas de « Jetzt » n'est dessiné qu'au défilement). `pruefen-direkt` 230/234 sur la page réunie : « Letzte Lesung mit Datum », quatre tailles, **le même rouge sans mes changements** (bus 021cbaedcaa).
**Pas prouvé** : un vrai téléphone, la vraie base, les autres profils, la suite entière du dépôt.
**Vu, pas corrigé (moteur du compte 4)** : « Fällt … aus …, reißt das 0 Std. auf, in 2 Schichten » : la phrase est étrange quand la perte est nulle.

## Fin (23.12.2026, soir) : `c2/antworten-1223` @ `0e4f70da8b4`

Contient `c2/rattrapage-1223` @ 42378a03763 (donc h97b et h98 @ dd54a2380d2). L'app se construit ; `name-leitwerk.mjs` : rien ne reste. À prendre par fusion simple.

**En plus de `c2/rattrapage-1223`** (tout le reste est la réunion de C2-REGISTRE) :
- `direkt/teile/faelle_a.js` : « Kein passendes Fahrzeug » disait 8 Std. ; juste : 22,5 (toute l'équipe, sans la Pause, comme le Rechenkern). Défaut né de la réunion. `faelle_a.test` rouge avant, verte après ; `lage.test` suit la même règle (24 → 22,5).
- « Leitwerk » dans dix fichiers de l'app où « Planspiel » se lisait encore (droits, Freigabe, Standardwerte, Verlauf…).
- `scripts/planspiel-direkt-1223/kopfzahlen-live.mjs --gleich 1` : les quatre nombres de tête, les mêmes pour 15 profils.

**Tests** (UTC, 611 fichiers, sur 996737a5e39) : 7463 verts, 43 rouges. Rejoués sur la réunion finale, les 36 fichiers rouges en gardent 39, dont deux corrigés ensuite (ci-dessus). **Restent 37 rouges**, 22 déjà là sur h97b ou h98 seuls :
- Lignes épinglées, à réécrire dans les registres : `komplemente-1222` (3), `reiter-ohne-emoji`, `titel-normal-ma`, `ma-karten`, `mz-1218` (2), `dossier-warum`, `dossier-audit-3`, `wochen-vorrat`, `ma-optionen`, `modul-verhalten-f5b-app`, `k713`, `univers-nur-bild-aus`, `n301`, `aud-appjsx-queue`, `beiseite`, `ueberwachung-r8`, `keine-quelle`.
- À lire avant la mise en ligne (peut-être un vrai défaut) : `ablaufNamen` (2 : un titre garde « MwSt, Budget je Los »), `kern-seite` (cinq clés manquent dans `schalter.js`, la page calcule alors autrement que l'app), `josan/gleich` (la phrase « … waren schon vorher offen » manque dans les données de comparaison), `css-seitenweit` (une règle de `ville-prognose/stil.js`), `praefixliste` (`josan:vorlesen1223`), `buero`, `planung` (plan-f11), `p083` (3), `fahrt`, `projekt`, `vorlieben`, `audit-schirm-rendu`, `modul-verhalten-f5b-personal`, `zwilling-d2` (attend encore « Planspiel »).

**Pas fait** : l'Einsatzleitung ne peut pas encore « übernehmen » un réglage (`einst.js` rend `Z_einst: null` quand le Steuerpult n'est pas lu) : pas commencé. « Dringend » dit 5 au lieu de 4 pour les 13 profils hors direction, avec les clés alles_lesen et rechte : chez C2-PROFILE13.
**Pas prouvé** : la suite entière du dépôt, Berlin pour toute la réunion, un vrai téléphone, la vraie base.
