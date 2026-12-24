# Z5 : une Krankmeldung à 05:15, du téléphone au remplaçant (sans la paie)

Joué dans l'app montée, base inventée, horloge posée au 24.12. à 05:15. Un Mitarbeiter a une Schicht à 07:00, il conduit deux collègues, et il est malade.

| Sujet | Pour la production (h97a, 029389d24a4) | App réunie (branche `c4/krank-morgen-1223`, base 983aae57d0f) | Clé, éteinte |
|---|---|---|---|
| 1. Le conducteur est absent, ses passagers l'apprennent | `c4/fix-fahrer-abwesend-1223` @ a3c2c1ebe2a | d6e7cb50a02 | `fahrgemeinschaft:fahrer_abwesend_1223` |
| 2. Ce qui a besoin d'Ersatz est en haut des Anträge | – | 6ec12354964 | `antraege:ersatz_oben_1223` |
| 3. « Heute » dit « Krank gemeldet » | – | e9c12c3fde2 | `ma:krank_heute_1223` |

**Tête à réunir : `c4/krank-morgen-1223` @ ad223be0fac** (les trois sujets et leurs gardes).

Aucune migration, aucun droit changé, aucun calcul de paie. Personne n'est remplacé tout seul.

## Ce qui n'allait pas, et ce qui change
1. **Les passagers attendaient un conducteur malade.** La Fahrt restait « Bestätigt » à son nom, même quand la Dispo Fahrgemeinschaft ouvrait l'écran. Maintenant : une cloche à la Dispo, une à chaque passager, retirées si la confirmation est retirée. Jamais le motif. Vaut aussi pour un Urlaub.
2. **Après « Ja, bestätigen », l'Einsatzleitung devait chercher.** La ligne passait tout en bas et « Ersatz suchen » n'ouvrait que la Baustelle. Maintenant : en haut, « 3 Schichten brauchen Ersatz », et le bouton ouvre la liste des remplaçants de cette Schicht.
3. **Le malade ne savait pas s'il devait venir.** Heute gardait « Beginn in 1 Std. 45 », « Schicht bereit », « PSA bestätigen ». Maintenant : « Krank gemeldet, gesendet um 05:15 », puis « Du musst heute nicht zur Schicht ». « Krank von » propose aujourd'hui.
   Sans clé : une absence confirmée est relue tout de suite, et « Dein Stand » ne dit plus « bereit » un jour d'absence.

## Ce qui marchait déjà
Deux touches jusqu'au formulaire, la cloche « kritisch » à l'Einsatzleitung tout de suite, « du musst diese Schicht nicht antreten » au Mitarbeiter (mais seulement quand quelqu'un ouvre le Wochenplan).

## À d'autres
- **Cockpit (A1)** : tant que la Krankmeldung attend, « Heute im Einsatz » montre la Schicht en vert, « bestätigt ». Après la confirmation, « 1 Person fehlt », c'est juste.
- **A3** : le message au Mitarbeiter dit « Krankmeldung — genehmigt ». « bestätigt » serait plus juste.
- **MA-TELEFON** : le formulaire Krank nomme deux fois de suite les six destinataires.

## Essais
1 924 fichiers voisins (tout ce qui lit App.jsx) : 16 rouges à moi, réparés et rejoués ; les autres rouges sont ceux de la base. Modules touchés : 1 489 verts à Berlin. La suite entière n'est pas jouée. Pas essayé : vraie base, vrai téléphone, push, une Fahrt saisie à la main (Handfahrt), la dernière étape chez le remplaçant.

## Suite du 23.12., au soir (branches courtes sur h97b 3e990376b56)

| Sujet | Branche @ sha | Clé, éteinte | État |
|---|---|---|---|
| Le remplaçant reçoit son plan, confirme, la chaîne le montre | `c4/fix-ersatz-erfaehrt-h97b-1223` @ afc784943b3 | `ketten:ersatz_plan_senden_1223` | BON d'ABNAHME-2 |
| Le conducteur absent : la cloche revient à chaque accord ; « → offen » dit « Fahrer noch offen » | `c4/fix-fahrer-abwesend-h97b-1223` @ 974816fd340 | `fahrgemeinschaft:fahrer_abwesend_1223` | BON de MA-RECETTE |
| « Neue Fahrt » arrive au téléphone (O3) | `c4/fix-neue-fahrt-h97b-1223` @ ae89ad025e8 | `fahrgemeinschaft:handfahrten_heute_1223` | BON |
| Au bureau, cette Fahrt n'est plus « ohne Fahrt » | `c4/fix-fahrt-buero-h97b-1223` @ 7b577785837 | la même | à relire |
| Le Wochenplan lit « Kann nicht » (O2) : nom rouge, ✋, « 2/3 », « 12/15 Leute », plus de fausse question | `c4/fix-absage-im-plan-1223` @ b47861db81b | `planung:absage_im_plan_1223` | oui de COORD4 |
| Les cloches disent 24.12.2026 | `c4/fix-datum-glocken-1223` @ 0f3e1e43ad5 | sans clé | réuni par COORD4 |
| Pareil pour la cloche écrite par le serveur | `c4/fix-glocke-datum-server-1223` @ 18d313b659c | migration 20261223673100, inverse incluse | pas posée |

**Tout ensemble, sur h99 : `c4/krank-morgen-1223` @ 283e072bd92.**

Après un refus remis à « offen », le passager lit « Fahrer noch offen » : `c4/fix-fahrer-wieder-offen-1223` @ a9b774a53e4 (tests seuls, pas rejoué dans l'app montée).
Une Fahrt effacée : « Heute » nomme encore le conducteur seulement si le Wochenplan le nomme ; sinon « Keine Mitfahrt eingetragen ». C'est juste, rien à changer.
Reste vu, pas fait : la Lage montre « bestätigt » pendant une Absage (S5).
Pas essayé : vraie base, vrai téléphone, push. Dans l'app montée, j'ai envoyé moi-même le signal en direct ; en ligne, ce n'est pas vérifié.

## 24.12. : deux restes de « Krank heute » (trouvés par MA-RECETTE)

- **K2**, 50f6a85e240, BON : la Schicht du jour ne reste plus dans « Weitere Schichten ».
- **K3**, `c4/h98-krank-nacht-1224` @ bc23edd9bd7 : krank pour aujourd'hui pendant une Schicht 22:00–06:00 commencée la veille. La Schicht en cours garde l'en-tête et « Feierabend » ; « Krank gemeldet » vient dessous, puis en haut après la fin. BON dans l’app (MA-RECETTE). **K4**, `c4/h98-krank-rand-1224` @ 1e532b40440 : le texte de cette carte a la marge du titre, 16 px à 360.
