# Reprise · MA-RECETTE (24.12.2026) · reprise par MA-1

**État, 24.12., 13:56. Liste vide.** Joué sur `c4/zug5-stand-1233` @ 2c6dc1646e3, téléphone 360, clés de production, monde inventé. L'ancienne page est dessous.

| Cas | Verdict | Ce qui a été vu |
|---|---|---|
| J1 | BON | « Dein Beleg ist noch auf deinem Telefon » ; en base une fois au retour |
| J2 | BON | « wartet auf Netz, die Einsatzleitung weiß es noch nicht » ; en base et cloche au retour |
| J3 | BON | réponse perdue : la ligne d'attente part seule, 3 s après la fin de la panne |
| J4a, J4b | BON | « Monatsabschluss nicht gelesen », plus jamais « geschlossen » |
| J5, Tankbeleg | BON **seulement si `tank:beleg_ausgang_1224` = an** | gardé, app fermée puis rouverte, une fois en base. Clé éteinte : toujours perdu |
| J6 | BON | l'autre personne ne voit rien ; l'envoi part une fois quand la première revient |
| J7 | BON | l'app s'ouvre seule : 7 à 13 s après une courte panne, 37 s après une panne de trois minutes |
| J8 | BON | Vorschuss et Urlaub : « Noch auf deinem Telefon » |
| J9 | BON | « Krank gemeldet · wartet auf Netz », « Gesendet um … » après l'arrivée |
| Date dans Heute | BON | aucune date « 2026-12-27 » sur quatre personnes, toutes les pages |
| D6 | BON | aucun mot technique, mêmes pages |
| D7 | pas reproduit | deux personnes, 14 envois au même instant, 14 cloches, aucune fausse phrase |
| D16 | BON | « Do., 24.12.2026 » se lit en entier à 360 et 320 |
| Chat Disposition, clavier | BON | champ et « Senden » visibles à 320 et 390, hauteurs 780 à 380 |

**Réparé** : 3bdb1d9966b (`c4/ma-ohne-netz-offen-1224`, dans « À poser »).
1. App rouverte sans réseau, Tank disait « eingereicht, wird geprüft ». Cause : sans réseau la carte des clés n'est pas lue, donc toute clé vaut éteinte ; seules celles de `GEMERKTE_SCHALTER` (backendFlag.js) sont retenues.
2. Au retour du serveur, parfois « Weitere Daten — keine Berechtigung. Nicht gespeichert ». Cause : `state:fileindex` refusé quand un fichier devient visible entre la lecture et l'écriture. Vu une fois sur sept passages.

**Pas réparé, à décider** : Notfall-Tankung pendant une panne du serveur : refusée avec une phrase vraie, mais rien n'est gardé si l'app se ferme.

**Fiches et fenêtres, avec le bon « avant »** (a638160e5ba, CLES-AVANT-1222-CORRIGE ; aujourd'hui zug5 et 3bdb1d9966b) :
- Sakra à 390, huit pages : rien de perdu. Trois boutons de « Zeiterfassung — mein Team » ont un mot plus simple (« Nach der Schicht zu erfassen »).
- Teamleiter à 1440 et 390, 63 écrans : rien de perdu. Seule fiche changée : Postfach › « Akte », nouveau contenu de « Verbunden » (demandé, `josan:zwilling_eins_1223`). Les trois onglets LN › Abrechnung, Woche, Archiv ont été rejoués à 1440 seulement.
- LN-Archiv plus court : c'est juste. L'ancien écran disait « Abgelehnt » pour cinq LN « geprüft ».
- Protokoll › Verlauf : toutes les lignes lues sont montrées.
Les boutons qui envoient, effacent ou enregistrent n'ont pas été touchés. Au plus 34 sortes de boutons par écran.

**Pas essayé** : un vrai téléphone, Safari, la vraie base, la suite de tests complète, la clé `netz:lese_bremse_1224` au bureau.

**Pièges neufs** : au banc, Enno a deux comptes, donc deux cloches ; ce n'est pas un défaut. `start` avec `MR_BIS=20:00` l'après-midi.

---

# Reprise · MA-RECETTE (24.12.2026)

**Mission** : rejouer dans l'app montée les corrections des autres pour l'app du Mitarbeiter (BON ou PAS BON, avec les gestes), tenir le total ; et remettre les écrans perdus du Sakra et du Teamleiter (méthode : `prets/ECRANS-REMETTRE-1224.md`). Monde inventé seulement.

**Branche des épreuves** : `c4/ma-recette-1223` @ 0b1b125242b (épreuves seulement, rien à poser).

## Fini
Trois lots, dans `FILE-LOTS-1224.md`, sans migration ni clé neuve :
| Lot | sha | État |
|---|---|---|
| `c4/sakra-filter-zurueck-1224` | 8de4f3902e2 | Sakra, trois choix de « Zeiterfassung — mein Team » ; sur h108 |
| `c4/akte-verbunden-offen-1224` | bd005399450 | Postfach › Akte, « Verbunden » ouvert ; sur h108 |
| `c4/ma-stunden-offen-1224` | e2c81c747d7 | Stunden sans repli ; sur h137. Pas urgent : sans effet tant que `ma:platz_1223` est éteinte |

Rejoués, BON : 8a9d5909807, e01ed41bd90, 48af4fdcf21, 21aa09a3b16 (le défaut du clavier dans « Disposition » n'a pas été vu, question posée à MA-TELEFON), 9e66eb15021 (G3, G4, fuseau ; contenu dans 5661b96ba88).
J5, a8a670e55b1 : Leistungsnachweis et Krankmeldung BON, **Tankbeleg PAS BON**.

## À moitié fait
- Comparaison du Teamleiter avec l'« avant » corrigé (voir Pièges) : écrans et onglets refaits à 390 et 1440 par le nombre de lignes. Les fiches et fenêtres ouvertes n'ont été jouées qu'avec l'ancienne carte fausse : à refaire.
- Toujours plus court avec l'« avant » corrigé : Material › QR-Verfolgung (60 et 10 lignes sur 162, lot Z4 dans la file), Stammdaten au téléphone (lot S2 dans la file), LN-Archiv (h137 posé, pas relu), Protokoll › Verlauf à 390 (« Diese Eintragung richtigstellen » 6 → 1, cause pas cherchée).
- App du Mitarbeiter, six personnes à 390 : une seule liste courte, Anträge › Leistungsnachweise ; 8a9d5909807 la rend.

## Prochain pas, dans l'ordre
1. Rejouer le Tankbeleg après correction : conducteur, serveur en 503, Tank › « Senden » › photo › « Beleg senden ». Aujourd'hui : « Monat 2026-12 ist abgeschlossen — zuerst den Monat wieder öffnen », rien n'est gardé. Script `ecrans/j5a.js` (app ouverte), `j5b.js` (rouverte).
2. Rejouer J1, J2, J3, J4, J6, J8 dès leur ligne dans la file. Cas exacts : `prets/ECRANS-MA-RECETTE.md`.
3. J9, à confier : Krankmeldung encore sur le téléphone, Heute dit déjà « Gesendet um … ».
4. À confier : Heute, « Was sich für dich geändert hat » écrit « Datum 2026-12-27 → 2026-12-25 » (vu sur 5661b96ba88).
5. Refaire les fiches (`ecrans/fk.sh`, `fd.py`) avec les cartes de clés corrigées.
6. Avant FINI : D6, D7, D16, J7, un vrai téléphone, les suites de tests.

## Pièges
- **Clés du 22.12.** : `CLES-PROD-1222-0816` écrit « autre » pour 509 clés ; le banc les éteint. Prendre `ecrans/cles-2212-corrigees.tsv` (« autre » remplacé par la valeur de H96, approximation). Pour aujourd'hui : `ecrans/cles-0921.tsv` (reconstruite, pas une lecture de la production).
- a638160e5ba n'a pas `scripts/planspiel-abnahme-1222` : le copier avant de construire, et utiliser les bancs de la version neuve.
- Panne 503 : bloquer toutes les adresses sauf auth, sinon le fichier passe par `app_state`.
- Couper le réseau : `netz(s,false)` du banc, pas `setOffline` seul.
- Les scripts portent le chemin de mon dossier de travail : à remplacer. Le banc compare des textes sans les nombres : `kz.py` compte les lignes, `nd.py` non.
- « Deine Schritte nach Profil » et son bouton « Abläufe zeigen » ne reviennent pas : ordre du Chef.

## J'attends
MA-3 : J1, J8, « Abbrechen » dans Tank · MA-1 : J2, J4 · MA-TELEFON : J3, J6, et où il voyait le défaut du clavier · MA-2 : Tankbeleg de J5 · COORD4 : J7, et à qui vont J9 et la date.

## Arrivé après l'arrêt, PAS JOUÉ
- MA-3, J1 et J8 : 6bbe5a175eb (`c4/ma3-beleg-ehrlich-1224`, sur ea76396e8d4, aucune clé). À regarder surtout : Vorschuss dans la liste courte d'Anträge, que MA-3 n'a vu qu'en test.
- MA-3 compte sur a8a670e55b1 pour le Tankbeleg de J5 et a retiré le sien. **Or il est PAS BON chez moi** avec ce sha, app ouverte et app rouverte : le trou n'a donc plus personne.
- MA-TELEFON a pris J3 et J6.
- Clavier du chat « Disposition » : MA-TELEFON l'a vu à 320, 360 et 390, hauteur de 780 à 440, avant ea0a2516d69. J'avais joué avant (f9718733a17) et après, à 360 : pas vu dans les deux cas. À rejouer à 320 et 390, champ touché.
- COORD4 demande de refaire Mitarbeiter et Teamleiter avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv` (l'« avant » commun, à prendre à la place de ma carte), et de dire ce qui sort de la liste. Déjà connu : « An das Team des Tages » et « Zu den Stundenlöhnen » en sortent. Mes trois lots ne viennent pas de cette erreur : l'Akte vient de `josan:zwilling_eins_1223`, Stunden de `ma:platz_1223`, le Sakra d'un commit sans clé.
