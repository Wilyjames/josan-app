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
