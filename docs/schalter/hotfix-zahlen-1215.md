# hotfix:zahlen_1215

**Clé** : `read_from["hotfix:zahlen_1215"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → la feuille « Vor dem Senden prüfen » d'aujourd'hui, à l'octet (banc
`src/__tests__/zahlen-1215/hotfix-zahlen-1215.test.jsx` : 11 scènes — Lexoffice, Kalender, Lage — dont l'empreinte md5 a été
prise sur la base 2cfbe7e8a3, `fixtures/hotfix-zahlen-1215-aus.json` ; clé absente, « aus », « AN », « true », « », « ein »).

**Le constat** (Z · ZAHLEN 1215, registre `docs/zahlen/REGISTER-1215.json`, et le banc n286 ⑬
`src/lib/__tests__/n286-der-dritte-schirm-rundete-den-cent-weg.test.js`, rouge sur la base 2cfbe7e8a3) : deux montants
d'argent s'écrivaient encore à la main, `o.brutto + " €"` et `o.steuer + " €"`, dans
`src/modules/kraftstoff/components/LexofficeVorschauBlatt.jsx` (« geändert · vorher: … » du Bruttobetrag et du
MwSt-Betrag). Un montant saisi « 1234,5 » s'affichait « 1234,5 € » ; un montant vide, « € » seul.

Et un faux zéro (registre, ligne Z-TEAM-04) : la tuile « Stunden » du Kalender (Digitaler Zwilling,
`src/modules/tagesbericht/digzwLage.js`, `kalenderLage`) écrivait « 0 h » quand aucun des jours saisis n'avait d'heure
(43 Berichte « ohne Zeit » : les heures sont inconnues, pas nulles).

**Ce que fait la clé** (AFFICHAGE SEUL, aucun montant ni aucune heure ne change, rien n'est envoyé) :
- « vorher » du Bruttobetrag et du MwSt-Betrag par le formateur commun `euro()` (lib/format.js) : « 1.234,50 € » ;
- pas de montant lisible : « — » au lieu d'un « € » seul ;
- Kalender, tuile « Stunden » : aucun jour avec une heure → « nicht gemessen » (valeur vide, comme tout ce qui n'est
  pas mesuré) ; une partie des jours sans heure → « mindestens x Std. » ; tous avec heure → « x Std. » ;
- Leitstand › Lage, phrase du héros (registre Z-LEI-12) : quand le goulot est choisi par le Soll et que des heures sont
  encore offen, `heldSatz` (leitstandPremium/modell.js) perdait `unterSoll` ; la page disait alors « „Durchgeführt“
  verliert die meisten Stunden: − 40 Std. » — faux, Bestätigt perd 67,2 la même semaine. Sous la clé : « „Durchgeführt“
  liegt am weitesten unter seinem Soll: − 107,2 Std. », la phrase qui existe déjà pour ce cas, avec le chiffre de la
  tuile « Hier hängt es gerade » et de la Kette de la page ;
- Leitstand › Lage, tuiles (registre Z-LEI-13) : `stundenKlar` (leitstandPremium/lageHf1214.js) arrondissait à l'heure
  entière au-delà de 10 (« 107 Stunden ») alors que la même page écrit « − 107,2 Std. » ; sous la clé, une décimale
  (« 107,2 Stunden »), les nombres entiers restent entiers.

**AUS** : `heldSatz` rend l'objet d'hier, `stundenKlar` l'arrondi d'hier ; `teamStunden` rend le formateur d'hier (`stunden(g.stunden)`, « 0 h ») ; `euroVorher` (src/lib/hotfixZahlen1215.js) rend le texte d'hier, le montant tel quel suivi de « € » (même
conversion en texte que la concaténation d'hier) — c'est le seul endroit où cette forme reste, pour que AUS soit identique
à l'octet ; la source de l'écran ne concatène plus (n286 ⑬ vert).

Fichiers : `src/lib/hotfixZahlen1215.js` (pur, ne lève jamais) ; `LexofficeVorschauBlatt.jsx` (lignes 13, 112 et 126
complétées) ; `tagesbericht/digzwLage.js` (lignes 4 et 78 complétées) ; `leitstandPremium/lageHf1214.js` (lignes 17 et 120) ;
`leitstandPremium/modell.js` (lignes 8 et 50). Aucune ligne ajoutée dans un fichier existant ; LeitstandPremium.jsx
(236 lignes, figé) n'est pas touché. Lexoffice : rien n'est envoyé automatiquement, `autopilot:geld_1214` reste aus.
Données inventées. Aucune donnée de paie lue.
