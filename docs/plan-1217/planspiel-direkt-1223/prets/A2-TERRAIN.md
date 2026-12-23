## Quality Manager : « Läuft alles so, wie es soll? » · `c4/qm-1223` @ bcbaca2cc50 · à relire (C4-ABNAHME-2)

Base : `c4/h98-konto-1223` @ 9b86b752af5. Clé `qm:lage_zuerst_1223`, ÉTEINTE. Aucune migration, aucun droit changé.

- **Clé éteinte :** QM-Übersicht, « Mein digitaler Zwilling » et Abweichungen identiques à la base, mot pour mot, à 360 et 1440.
- **Clé allumée :** la réponse en une phrase et cinq lignes au premier écran à 360, dans les deux écrans ; le reste est fermé dessous avec son nombre. QM-Übersicht : 882 mots avant, 147 après.
- **Même calcul que la ville**, joué ensemble avec `c4/seite-app-1223` @ c2daae5ecdb : la phrase, les sept parties, chaque cas et l'ordre sont égaux.
- **Document médical :** « Ein Nachweis » pour qui n'a pas le droit ; jamais dans le registre, pour personne. Garde commune de Z0.
- **Gestes joués à 360 et 1440 :** « Als Abweichung festhalten » : 0 écriture avant « Erfassen », 1 après ; « Bei Verwaltung nachfassen » : une question, un Ja, une trace.
- **La bande** « Punkte warten 0 · ruhig » se tait sur cet écran.
- **Vitesse** (banc) : réponse et toutes les parties en 1,7 à 3,2 s ; téléphone lent (processeur divisé par 4) : réponse 4,3 s, tout 5,2 s.
- **Pas joué :** la vraie base, un vrai téléphone.
- **Images :** `compte4/captures/a2/qm-*-vorher-*.jpg` et `qm-*-nachher-*.jpg`, `qm-abweichung-gefuellt-360.jpg`, `qm-nachfassen-360.jpg`.

PRÊT · lots 1 à 29 · `c4/app-a2-terrain-1223` @ f1ce18bfe12 · base `c4/app-gesamt-1223` @ 2a344601f4a (fusionnée, aucun conflit) · aucune migration · contient `c4/info-zeile-1223` @ c447d2c7da9 (Z0) · 10 clés neuves, ÉTEINTES : `arbeitsunfall:baustelle_heute_1223`, `lage:baustelle_oeffnet_karte_1223`, `durchfuehrung:masse_ohne_abwesende_1223`, `durchfuehrung:abschluss_eine_frage_1223`, `durchfuehrung:lage_zuerst_1223`, `zeiterfassung:lage_zuerst_1223`, `qm:lage_zuerst_1223`, `arbeitsunfall:lage_zuerst_1223` (seulement avec `arbeitsunfall:bearbeitung_1130`), `tagesbericht:lage_zuerst_1223`, `ln:box_datei_zuerst_1223`

**Ce qui se voit :** la Durchführung ne dit plus « genau wie geplant » pour ce que personne n'a constaté ; un jour à venir dit « kommt noch » au lieu de compter comme oublié ; une lecture tombée ne montre plus des zéros à confirmer ; les Ziele des Tages disent quel chantier ; la feuille « Arbeitsunfall melden » se lit et se touche au téléphone. Lots 6 à 12 : le Sakra retrouve et enregistre le Bautagebuch ; « Dossier schließen » dit ce qui manque ; l'Audit dit la période comptée et écrit les jours en allemand ; « Abrechnen » se libère pendant la frappe ; la Checkliste montre un Zeitraum au lieu de 26 ; la Zeiterfassung du Teamleiter parle comme le chantier ; un onglet du LN-Management s'ouvre seul. Détail : `inventaire/A2-TERRAIN.md`.

**À relire en priorité (RECETTE) :** `DurchfuehrungBoard.jsx` (ce qui est caché quand la lecture tombe) et `PraesenzKontrolle.jsx` (gestes retirés avant le jour de la Schicht). Aucun calcul de paie, aucun droit et aucune écriture au serveur ne changent.

**Tests :**
- UTC, lots 1 à 3 : 376 fichiers du domaine (durchfuehrung, audit, zeitbefund, zeitMeldung, zwillingRegler, arbeitsunfall et leurs voisins), 3 932 verts, 3 rouges. Les trois ont dépassé le délai de 20 s sous charge ; rejoués seuls, à Berlin : verts.
- Berlin, lot 2 : 307 fichiers, 3 864 verts, 4 rouges : 1 texte cité (corrigé), 2 délais, 1 mesure de vitesse (80 ms pour 50 sous charge) ; rejoués seuls, verts.
- Berlin, lot 3 : 60 fichiers, 624 verts. Lot 4 : 85 fichiers, 4 rouges : 2 gardes de `ZentraleBand.jsx` (retouche retirée), 2 délais ; rejoués, verts.
- Lot 5 : zeitbefund et tous les bancs qui citent ZeitFeld, Zeiterfassung ou MaPlan, à Berlin : 211 fichiers, 2 279 verts, 2 rouges (1 texte cité, code replacé ; 1 délai de 20 s) ; rejoués, verts. zeitbefund aussi en UTC : vert.
- Quatre bancs neufs, 19 cas ; sur la base, 16 échouent ; les 3 autres vérifient ce qui ne doit pas changer.
- Lots 6 et 7, à Berlin : 67 et 89 fichiers, 1 184 et 1 011 verts, 2 rouges (1 banc complété, 1 déjà rouge dans la tête).
- Lots 8 à 10, à Berlin : 6 913 verts puis 6 786 verts ; 7 rouges au total. 1 à moi, corrigé (`team-antraege-blatt`) ; 5 délais ou mesures de vitesse sous charge, rejoués verts sauf `wochen-vorrat` ; 1 déjà rouge dans la tête.
- Lots 11 et 12, à Berlin : 2 569 puis 1 229 verts.
- Lots 13 à 15, à Berlin : 735, 876 et 3 783 verts. Les miens : 1 appel figé (`lage-real`), 1 numéro de ligne (`hint-rot-latent`), 1 portail du lot 6 non justifié (`n301`) ; corrigés. Pas de moi, verts sur 3ad4ba9ac80 (la base d'avant) et rouges ici : `n301` (reste `StoppEmpfang.jsx`), `praefixliste` (`StoppEmpfang.jsx`, `leihe.js`). Trois rouges de vitesse ou de délai sous charge (`zwilling-lernen-komplett`, `zwilling-funktion-regler`, `wochen-vorrat` ⑤), et `app-kopplung`, `erfassungs-stand` rouges dans la grande série, verts seuls.
- Lots 16 et 17, à Berlin : 775 et 264 verts ; 1 rouge connu (`g2-app-quelle`). Dans la fiche `qmLage.js`, seul le nombre de cas est ajouté, aucun droit.
- **Rouges qui restent, identiques sur la tête 667948fcc1e sans mes lots :** `ma-optionen-1219`, `audit-g2/g2-app-quelle`, `n2-ecrans-1213/keine-nativen-felder`, `kein-falsches-gruen-1219`, `wochen-vorrat` ⑤ (délai de 20 s, même seul). `flex-zeilen.sweep` tombe quand il tourne en même temps que `tb-ersatz-bericht-tag` (fichier temporaire de l'autre).
- En UTC, pour les lots 6 à 12 : mes bancs neufs, ceux de l'Übergabe et `p2.phasec-rendu`, verts ; le reste seulement à Berlin. `p5-lage-1223-browser` et `zwilling-lernen-komplett-1204` rejoués : verts.

**Bancs adaptés :** `ba03-g2-kasten-zu-vor-dem-klick` (accepte la condition ajoutée), `modul-verhalten-f5b-qm-1213` (nombre de lignes de la QM-Übersicht plus fixé).
App.jsx, une ligne : nommée dans `A2_APP` (`c2-parcours-1222/_komplemente.js`), lue aussi par `dossier-warum-1219`. Deux bancs de l'Übergabe suivent la nouvelle phrase.
**Pas joué :** la suite entière, la vraie base, un vrai téléphone, l'envoi d'une vraie pièce jointe.

**Captures :** `compte4/captures/a2/`. **Retour :** revenir au commit d'avant.

## Paie d'un malade qui porte « durchgeführt » (demande de COORD4)
Aujourd'hui, la journée Krank est payée EN PLUS des heures de la Schicht confirmée, que le constat soit « durchgeführt » ou manquant ; seul « nicht durchgeführt » retire les heures. Le Prüfassistent lève alors une anomalie haute qui empêche de clore le mois ; pour l'Urlaub, c'est le travail qui l'emporte. (Banc `agenten-lns-006-abwesend-mit-stunden`, 10 verts, rien changé.)
**Proposition :** au constat, demander ce qui est vrai : la personne a travaillé, et la Krankmeldung s'arrête ce jour-là ; ou elle n'a pas travaillé, et c'est « nicht durchgeführt ». Les absents restent hors du geste en lot. Tout changement de calcul passe par P7-LOHN.

## INFO-STANDARD : Durchführung et Zeiterfassung (lots 18, 19, 21, clés éteintes)
Banc : Einsatzleiter, monde inventé, mercredi 23.12., 12:00.
1. **Sept réponses.** Il n'y a que huit causes dans ces deux écrans à cette heure, donc huit lignes et pas dix. Après : 7 sur 7 pour chacune, compté à l'écran par le script. Avant : aucune ligne par cause ; la ligne d'une personne (« Dario Beispiel, Mo 21.12.2026, 07:00-15:00, Beispielhausen Bf, Noch nicht festgestellt, Durchgeführt / Nicht durchgeführt ») donne 4 réponses, comptées à la main : quoi, qui, quand, quoi faire. Ni pourquoi, ni suite, ni source.
2. **Nombre = liste :** 8/8, 1/1, 1/1, 1/1, 1/1 et 7/7, 4/4, 13/13, à 1440 et à 390.
3. **Clics :** ouvrir une cause, toucher une personne : 2, et sa ligne est seule à l'écran. Avant, la cause n'avait pas de ligne à toucher.
4. **Images :** `captures/a2/l21-*`, 1440 et 390.
5. **Vitesse, Durchführung, 9 ouvertures chacune :** 2,2 s éteinte, 2,4 s allumée en moyenne ; les mesures vont de 1,2 à 3,2 s. L'écart est plus petit que le bruit : je ne peux ni l'écarter ni l'affirmer. Zeiterfassung : pas mesurée.

**Tests, lots 18 à 21, à Berlin :** 1 782 verts (Durchführung, Zeiterfassung, ligne commune, rendu des écrans) ; 1 868 verts (LN) ; autour du lot 20, 5 277 verts et 14 rouges. Les miens sont corrigés, dont deux laissés par mes lots 13 et 18 (`entete-alle-1058-c`, `audit-schirm-rendu`). Les délais sous charge : trois rejoués seuls, verts ; un d'`entete-alle-1058-c`, rejoué vert avec son fichier. Pas de moi : `ablaeufe-v2-1216` (4) et `lauf4/kontrollen` (1), des numéros de ligne de Phasec, ErsatzKette, Kraftstoff et Anträge.
**Bancs adaptés au lot 20 :** la vue LN figée (`_ln-ziel-a2-1223.js`), `agenten-bauE-frage-ln` (un fichier illisible laisse refuser, jamais accepter), `p032-3`.

## INFO-STANDARD : QM, Verbandbuch, Tagesbericht (lots 23, 24, 25, clés éteintes)
Même banc, mercredi 23.12., 12:00. Profils : QM, Lohn, Einsatzleiter.
1. **Sept réponses, douze lignes comptées à l'écran.** QM, 7 lignes : 7, 7, 6, 6, 5, 5, 6. Verbandbuch, 2 lignes (réponse du serveur simulée). Tagesbericht, 3 lignes : 7 pour les jours manquants, 6 pour chaque Ablauf-Schritt : l'app ne connaît pas le jour où l'étape a commencé, et la ligne le dit.
2. **Nombre = liste :** Tagesbericht 7 jours, 7 noms de jour. QM : juste partout, sauf « 2 Schichten ohne Zusage » : le serveur donne le nombre sans la liste.
3. **Clics :** Tagesbericht : ouvrir la ligne, toucher le jour : 2, le bon jour s'ouvre (Donnerstag 17.12.) ; « Zum Schritt » amène la carte de l'étape, à 1440 et à 390. Verbandbuch : toucher un nom amène sa ligne.
4. **Images :** `captures/a2/l23-*`, `l24-*`, `l25-*`, 1440 et 390. Rien ne déborde.
5. **Vitesse, première ouverture, 14 par état (médianes des deux séries de 7) :** Tagesbericht 471 et 475 ms éteinte, 407 et 438 ms allumée ; QM 221 et 225 ms éteinte, 194 et 207 ms allumée. Pas plus lent. Verbandbuch et Zeiterfassung : pas mesurés.

**Règles gardées :** aujourd'hui n'est jamais un retard ; un jour que l'écran n'a pas lu n'est ni rempli ni oublié ; Krank, Urlaub et Feiertag ne manquent pas ; rien dans le rapport d'un autre. La QM voit les nombres ; les listes seulement avec ses droits d'aujourd'hui.
**Lots 22 et 23, sans clé :** une Baustelle dont tous les LN sont acceptés ne compte plus comme « fehlend » ; la QM-Übersicht montre dès l'ouverture une Abweichung qui attend, au lieu de « nichts offen ».
**Tests, lot 25 :** tout le module Tagesbericht et le rendu des écrans, 3 774 essais ; 6 rouges dans la grande série : 5 délais sous charge, rejoués seuls verts ; 1 pas de moi, `kein-falsches-gruen-1219` (`NeuInTeamQuellen.jsx`, ligne changée par A5, 9563903711d). Lots 22 et 23 : `c2-cycles` (2 rouges, `projekte/alarmZentrale` et `nachtragModell`), pas de moi. Lot 24 : `hint-err-warn-paie-chromium` (2), pas de moi.

## Lots 26 et 27, réunion avec `c4/app-gesamt-1223`
- **Lot 26 :** les premières vues nomment qui a vraiment le droit d'agir (Zeiterfassung, Verbandbuch).
- **Lot 27 (clé `ln:box_datei_zuerst_1223`, éteinte) :** à l'écran, à 1440 et à 390, avec deux fichiers simulés : « Akzeptieren » fermé, 1 sur 2, ouvert, LN accepté. Images `captures/a2/l27-*`.
- **À part :** `c4/ln-kw-schliessen-1223` @ baa97e17981, le refus du Postfach n'est plus annoncé comme fait. 2 tests rouges avant, verts après. Même défaut possible, pas corrigé : `geldReprise.js` (Dossiers, Wörterbuch) et `kommReprise.js` (Faden archivieren).
- **Réunion :** conflits réglés, dont la ligne commune : version de Z0 gardée.
- **Tests après la réunion :** 3 836 essais autour de mes écrans, 3 rouges, les mêmes dans la base sans mes lots (`audit-schirm-rendu` : `statistik/InfoLage`, `statistik/ZahlenInfo`). Rouges aussi dans la base : `luecken-v8` et `pont`, deux fichiers générés à refaire.

- **Lot 28 (même clé) :** un LN refusé et rien de neuf : « Akzeptieren » de la carte fermé, à 1440 et 390 (`captures/a2/l28-*`). Tests LN : 2 139 verts avant le dernier réglage du texte et de la condition ; après, les 63 qui les touchent, verts.
- **À part :** `c4/zwilling-nein-1223` @ d28437ab09d, posée sur baa97e17981 : même correction pour Dossiers, Wörterbuch et Faden archivieren. 404 verts, 2 rouges connus de la base.
- **Reste connu :** un jour refusé et un autre jour qui attend : après lecture des fichiers, la carte entière s'accepte, jour refusé compris, comme aujourd'hui.
- **Lot 29, sans clé :** la QM compte une fois un Nachweis qui manque à une Schicht (14 cas, puis 12 au banc). Réuni seulement si la personne, le Nachweis et le jour sont les mêmes ; le rouge reste. Vu à 1440 et 390 (`captures/a2/l29-*`). Module Audit : 214 verts.

## Lots 30 et 31, le Teamleiter : `c4/app-a2-teamleiter-1223` @ 78b9821d613
Réuni avec `c4/app-gesamt-1223` @ b89e0419b16. Aucune clé neuve, aucune migration, aucun droit changé.
- **Lot 30 :** « Nachweis öffnen » s'arrête sur la Baustelle, joué après « Status der Aufgabe setzen », à 1440 et 390 (`captures/a2/l30-*`). Vaut pour toutes les cartes de Mein Zwilling (`zwillingNeu/kern/zeigen.js`).
- **Lot 31 :** l'absence n'est plus la première action de qui ne la tranche pas (`src/lib/nurSehen.js`), à 1440 et 390 (`captures/a2/l31-*`). L'image « avant » vient d'une construction plus ancienne : « LN fehlt 16 », puis 3, est l'effet d'autres lots. Einsatzleitung, Geschäftsführung, Administrator, Verwaltung, Lohn : ordre inchangé.
- **S'il ne reste que l'absence :** « Heute ist nichts zuerst zu tun » ; la carte du Regelkreis dit « Zur Kenntnis · Ansehen » (lu dans le code, pas vu à l'écran).
- **Tests :** après la réunion 2 257 verts, 4 rouges (`band-handeln`, `concept-reste-rest`, `modul-verhalten-f5b-app`, `q6-uebernehmen`), les mêmes sur b89e0419b16 sans mes lots. Rouges aussi sur 2fb51567c5a sans mes lots : `chiffres-lage-1215` (4), `q9-textes-garde`, `app-kopplung`, `audit-schirm-rendu` (2), `sim5-t5` ; pas rejoués après la réunion.
