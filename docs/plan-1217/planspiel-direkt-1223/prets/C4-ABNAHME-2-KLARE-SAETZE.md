# C4-ABNAHME-2 · Klare Sätze, trois gestes @ 0e5d2e99e82 : **BON** (23.12., 23:35)

`c4/klare-saetze-drei-gesten-1223`. App montée (Geschäftsführung 1440, Einsatzleiter 360) : « Akte angelegt: AKTE-… », « Dokument zugeordnet: zu einer Person » sans nom, « Dokument abgelegt: Blatt der Projektierung … » ; une proposition de l'app reste cachée. Au calcul : rang repris → « Baustelle steht nicht im Verlauf », rangs plus petits justes ; aucune personne dans les données de ces lignes ; 285 verts.

# C4-ABNAHME-2 · Klare Sätze, suite @ 0a140bc6686 : **PAS BON** (23.12., 22:40)

Lu sur e4c588a549c et 0a140bc6686 avec la vraie fonction `verlaufForm` et des lignes inventées ; **pas rejoué dans l'app montée**. Bancs Verlauf et klare Sätze : 283 verts.
1. **Trois gestes d'une personne disparaissent** avec les lignes de machine (`NUR_TECHNIK`), et l'app n'écrit aucune autre ligne pour eux :
   - « Akte anlegen » (Wochenplan et LN) → `akten_register_gesetzt`, avec l'auteur et le numéro de l'Akte (`projekte/repository.js`, `konsolidieren`) ;
   - un document rattaché à la main dans le Datencenter → `dokumentregister_zeiger_gesetzt`, `details.herkunft = "hand"` (`datencenter/planAusfuehrung.js`) ;
   - la feuille PDF d'une Projektierung déposée → `dokumentregister_angelegt` / `_ergaenzt`, `details.modul` (`projektierung/ablage.js`).
   La machine se reconnaît : `herkunft: "vorschlag"`, ou la ligne groupée `_saat`.
2. **Une fausse Baustelle revient** : une copie de jour crée une Baustelle au dernier rang, on l'annule, puis une autre Baustelle prend ce même rang. Les lignes d'avant disent alors le nom de la nouvelle. Une Baustelle posée au rang N ne change pas les rangs plus petits, mais les lignes plus vieilles au rang N ou plus haut ne valent plus.

Bon : nom juste avant et après un ajout à la fin ; copie au milieu → « Baustelle steht nicht im Verlauf » ; une ligne, un événement ; les cinq mots neufs des gestes et « bestätigt », « beendet » restent.

# C4-ABNAHME-2 · Klare Sätze, 2e relecture : **BON** (23.12., 21:45)

App `c4/klare-saetze-h97b-1223` @ **8f4bc6d3b60** (eea138c074e relu aussi), page = `C4-KLARE-SAETZE.patch` du bus d72a335040d, moteur bâti depuis l'app (identique sur les deux têtes). Monde inventé, app montée.
- Deux Baustellen, deux planificateurs, même semaine : aucune fausse Baustelle. Ligne neuve : la bonne ; ligne ancienne : « Baustelle steht nicht im Verlauf ». Ligne supprimée : pareil.
- Paie : Einsatzleiter 1440 et 360 lit « Daten einer Person geändert: der Inhalt bleibt geschlossen ». Geschäftsführung : « Angaben für den Lohn, … ». Statistiker, Fuhrpark, Lohn : pas de ligne de ce domaine.
- « Fr 25.12. » un seul point ; « von … » dans la liste et la bulle ; aucun « N Einträge ». « Sachen in deinem Haus » : lu dans le code, pas rencontré à l'écran.
- **Données que la page reçoit** (tous les messages de l'app vers la page, Einsatzleiter, Statistiker, Fuhrpark) : ni ancienne ni nouvelle valeur, ni champ de paie, ni motif ; la ligne de paie n'a pas de personne.
- Bancs : 44 verts (dont les miens et ceux du rang de la Baustelle).

Non bloquant : « Antrag genehmigt: der Inhalt bleibt geschlossen » et « Telefonnummer » gardent dans les données le numéro de la personne si la ligne porte `maId` (c'était déjà ainsi avant). Une proposition de Bewertung sans droit garde la Schicht dans les données si la ligne la porte (banc pur).

**À part, plus ancien que ce lot : le serveur.** `verlauf_seite(_brut)` rend à l'Einsatzleiter la ligne `mitarbeiter_geaendert` entière : `vorher`, `nachher` et `details.feld`, même pour un champ de paie. La page le cache, le navigateur l'a reçu. Vu au banc avec une ligne inventée ; je n'ai pas vérifié quels champs de paie l'app écrit vraiment ainsi, ni la production.

Non fait : 768, clair/sombre comparés, petit Verlauf d'un cas, Rundgang, Josan ; le cas « rang » seulement par bancs.

# C4-ABNAHME-2 · phrases claires du Verlauf (ordre du Chef, 18:42) : point 3 PAS BON, points 1 et 2 bons

23.12., 20:20–20:45. App `c4/klare-saetze-h98-1223` @ **055c2d3acff** (= ea6666d214f sur la production d'alors), page bâtie avec `C4-KLARE-SAETZE.patch` (bus 26f309f2d63, code b63f59ac), bank monté, monde inventé, 360 et 1440. 29 lignes écrites dans le journal comme l'app les écrit. Outils : branche c4/smart-josan-abnahme-1223, `scripts/klare-saetze-1223/`.

## Bloque le point 3
1. **Fausse Baustelle.** `teile/verlauf.js`, mémoire `je` : dans le domaine plan, `ref` est la semaine, pas un numéro. Une ligne sans Baustelle prend celle (et parfois la personne) d'une autre ligne de la semaine. Vu dans l'app montée, chez les cinq profils essayés :
   - Erika nimmt Testdorf BÜ; danach gibt **Theo**, ohne Testdorf genommen zu haben, frei → « Testdorf BÜ, KW 52: Planung abgegeben » (**faux**).
   - Theo löscht eine Zeile in **Musterstadt** → « Personenzeile gelöscht: **Testdorf BÜ**, KW 52 » (**faux**).
   - Au calcul seul : « Woche kopiert: Testdorf, KW 52 », « Plan nur teilweise gespeichert: Ada Alt, Testdorf, KW 52 » (**faux**).
   En production, environ 500 lignes par mois sont de la sorte « Kasten ».
2. **Paie.** Même personne changée deux fois (téléphone, puis Stundenlohn), chez l'Einsatzleiter : « Daten einer Person geändert: Angaben für den Lohn, **Enno Sandmark** ». Aucun montant, mais le nom est là alors que la fiche promet : jamais la personne. Même mémoire `je`.

Ces deux défauts viennent du point 3 ; fd94840fa0d (en production) n'a pas cette mémoire.

## À corriger, ne bloque pas
- « Musterstadt Gbf, Fr 25.12**..** Der Platz ist offen. » quand la fonction manque. Déjà en production.
- **Qui l'a fait** n'est pas dit dans la liste du jour ni dans la bulle ; un changement de l'automate s'y lit donc comme celui d'une personne. L'ordre dit « puis qui l'a fait ».
- « Antrag: genehmigt: der Inhalt bleibt geschlossen » : deux fois deux-points.
- « 18 Einträge in deinem Haus » reste dans l'Überblick (Statistiker), aussi chez Fuhrpark (5).
- « Tankbeleg geprüft: der Beleg stimmt » sans personne ni Fahrt, quand la demande n'est plus lisible.
- « Notation: ein Vorschlag » : je proposerais « Vorschlag für eine Note, der Inhalt bleibt geschlossen ».
- « Genaueres steht nicht im Verlauf » : 2 à 3 phrases sur 35 ici (« Artikel geändert », « Ältere Daten übernommen », « Urlaubsübertrag verfallen »). Honnête, mais ne dit rien au Chef. Les deux dernières pourraient sortir du Verlauf d'une personne.

## Bon
- Cas du Chef : « 2 Personen getauscht: Beispielhausen Bf, Do 24.12. », dessous « Linus Tannreich für Kira Vorlage und Cleo Musterfeld für Lasse Attrappe ». Zéro « Einträge », zéro code dans le Verlauf.
- Remplacement annulé 5 minutes après : deux lignes, dans le bon ordre ; en moins d'une minute : « herausgenommen und gleich wieder eingeteilt » (calcul seul).
- Plusieurs jours, sans fonction, automate, changement de fonction, personne inconnue : la phrase reste vraie.
- Fermé : motif, montants, contenu des Anträge et du Lohn, titre d'une Aufgabe sur une maladie : jamais vus chez Lohn, Statistiker, Fuhrpark, Einsatzleiter. Le titre d'une Nichtkonformität est montré à la Geschäftsführung, pas à Lohn ni Statistiker.

## Non fait
Clics dans le petit Verlauf d'un cas et le Rundgang ; Josan ; 768 et sombre ; Verwaltung, QM, Kraftstoff.
