PRÊT · **onze corrections d'avant h96** (les miennes, celles de W1 et de W3) · une seule branche : c2/direkt-maisons-1223 @ 6041fa850c6 · contient h96 @ 77d1bd000a4, innen-w1 @ 12e5fd91f56, innen-w3 @ acf99b9d371
M1 vert · M2 vert · M4 vert pour 14 profils sur 14 (Mitarbeiter n'a pas de ville : pas de verdict) · suite UTC et Berlin : 7790 verts, 5 rouges, **les 5 mêmes sur h96 @ 77d1bd000a4 sans mes commits** · base réelle : pas vérifiée (pas d'accès d'ici) · rien de regardé à l'écran, données seulement

| N° | Avant | Maintenant |
|---|---|---|
| 1 | l'heure n'était pas suivie (M2) | `uhr` dans `tabellen` de `sakra`, **et de `bau` et `einzel`** (fichiers d'autres fenêtres : sans eux M2 reste rouge) ; l'heure vient de `K.uhr`, plus de la machine |
| 2 | Unterkunft : « 7 Personen … », pièces vides | « Wer heute untergebracht ist, ist für dein Profil nicht sichtbar. », et chaque pièce vide nomme ce qui n'est pas visible ou pas lu |
| 3 | Material chez la Verwaltung : « Hier wartet nichts » | « Lager: für dein Profil nicht sichtbar. Bei PSA und Kleidung ist nichts offen » |
| 4 | Material manque, Einsatzleitung verte | Schicht orange, « Material nicht bereit: … », pièce Bereitstellung, chez Materialwirtschaft |
| 5 | Nachweis expiré : Lage 7, maisons 4 | la porte de planification de l'app (`maPlanbar`), au jour de la Schicht. Au banc à 10:00 : Einsatzleitung et Wochenplan 7 et 7, 150 Std. dans les deux |
| 6 | « ohne Fahrt » 3 contre 13 | une règle (`fahrtRegel1223.js`) : une Schicht compte dès qu'une personne présente n'a ni Fahrt ni Auto. 3 = 3 avec les statuts que l'app écrit, 13 = 13 avec le banc tel quel |
| 7 | « Nichts zu tun. » sur du rouge | « Dran ist: Einsatzleitung. Dein Profil hat hier keinen Handgriff. » |
| 8 | « Abgelehnt, ohne Begründung. » alors que la raison est cachée | « Abgelehnt. Den Grund zeigt dein Profil nicht. » |
| 9 | Verwaltung : 2 blocages, l'app 1 | 1 ; l'autre est orange, « für die Schichten dieser Woche nicht verlangt », sans heures en jeu |
| 10 | QM chez la Verwaltung : « Keine neue Abweichung » | « Abweichungen: Du siehst nur einen Teil. Hier kann mehr offen sein. » (cause : sans le droit de les traiter, l'app ne montre que les siennes) |
| 11 | personne « Dran » | Baustellen-Hinweis : Einsatzleitung ; autre Meldung sans destinataire : « wer die Meldung bekommen hat ». Direction : 0 chose ouverte sans « Dran » dans les 24 maisons |

**À savoir**
- N° 7 : la phrase demandée était « Für dich nichts zu tun, dran ist … ». L'épreuve M4 cherche les mots « nichts zu tun » et resterait rouge ; j'ai changé la phrase, pas l'épreuve.
- N° 5 : l'Einsatzleiter n'a pas le droit de lire les Nachweise. Il lit donc « Nachweise der Personen: nicht gelesen », et ses Schichten restent jugées sur le reste. Lui dire « gilt nicht » demande une décision sur les droits (question de K9, ouverte). Le nom du document n'est jamais dit : un Nachweis sans nom à côté d'un autre nommé dirait qu'il est médical.
- N° 6 : la maison Fahrgemeinschaft sautait aussi une Baustelle absente des Stammdaten, et comptait deux Kästen du même lieu pour un. Corrigé. Le Profil (`teile/profil.js:96`) reste à C2-PLAN-PROFILE.
- Restent hors de cette liste : 1 à 3 phrases du haut muettes par profil (Finanzen, Kommunikation, Verwaltung, QM, Administrator : M3, `seite/echt.js`), et 2 à 4 pièces par profil qui montrent moins de choses que la direction sans un mot.

**Rejouer** : `proben.mjs M1|M2|M4 <clés> <bus> [profil]` (dossier `scripts/planspiel-direkt-wege-1223`, repris de C4-ABNAHME-3) ; `npx vitest run src/modules/planspiel1215/host/__tests__/maisons-corrections-1223.test.js` (15).

**Pour C2-ROUGES-SUITE** : prendre c2/direkt-maisons-1223 @ 6041fa850c6 à la place de sakra, innen-w1 et innen-w3 (tout est dedans, h96 @ 77d1bd000a4 aussi). Les 5 rouges de h96 : `flux-lesen` ⑤, `flux-sinn` ⑧, `planspiel-flux` ⑦ (ancien texte de `spaet.js`), `ablaeufe-v2-1216` ① et ③ (fichier généré à refaire avec `rassembler.mjs`).

---
## Avant : ligne 22 et réserve R3

PRÊT · Teil `sakra` · c2/direkt-sakra-1223 @ 93c7b7b9c83 · égalité : maison Sakra identique, Unterkunft 5/5 décisions · 1 900 ms
FINI · contrôle maison par maison, 2 : 18 chiffres sur 18 égaux à l'écran (base inventée) · suite UTC et Berlin : 7040 verts, 5 rouges, les 5 déjà rouges sur la base 339836e4ede

**Pour le Bauer `haeuser` (D1)** : `K.SAKRA` = `{ sakra, unterkunft }`, la forme exacte de `sakra.json`. `unterkunft.nichtGelesen` peut être présent.

**Écarts trouvés dans mes cinq maisons, corrigés à la source**
| Maison | La page disait | Source | Maintenant |
|---|---|---|---|
| Unterkunft | vide, ou « kein Haus angelegt » en dur | décisions, candidats, Bedarf non lus ; date et texte supposés | les trois sources se complètent ; « Fahrt » n'est pas un lit, un séjour à venir n'est pas « vorbei » ; une personne une seule fois |
| Fahrgemeinschaft | toutes les Schichten « Ohne Fahrt », « nicht eingetragen » | la case « Auto » du Wochenplan n'était pas lue | qui conduit part de « Ohne Fahrt » ; les autres voient la voiture de leur Schicht |
| Fahrgemeinschaft | rien sur le permis | permis et voiture attribuée non lus | permis absent ou périmé dit, aussi pour qui conduit seul |
| Fuhrpark (écran « Bedarf ») | voiture trop petite d'une place | la place du conducteur oubliée | clé existante `fix:v2_fahrzeug_plaetze_1222` (AUS = avant) |
| Fuhrpark, Fahrgemeinschaft, Kraftstoff, Unterkunft, Material | « Ende der Schichten: nicht gelesen » | la fin écrite « 06:00–14:30 » n'était pas passée | heures lues, sans la pause, comme les autres maisons |

**Attention, autres fenêtres** : les modèles de ces maisons changent (sous `planspiel:innen_modell_1222`) : une égalité prouvée contre l'ancien `bau.json` se rejoue sur ce commit.
**Écarts voulus avec s7.js** : monde B de `sakra-gleich.mjs`.
**Rejouer** : `KARTE=<clés>.tsv BANK_TMP=<dossier> node scripts/planspiel-innen-w2-1223/haus-schirm.mjs` ; `S7=<…>/s7.js … sakra-gleich.mjs A` (puis `B`). `bank-node.mjs` ouvre l'app en Node sur la base inventée en 7 s, sans navigateur : utilisable par toutes les fenêtres.
**Pas vérifié** : la base réelle (pas d'accès d'ici).

**Les 5 rouges de la base (pour C2-ROUGES-SUITE)** : `flux-lesen-1221` ⑤, `flux-sinn-1221` ⑧, `planspiel-flux-1221` ⑦ (les trois attendent l'ancien texte de `spaet.js`, `appDatenLaden`) ; `wenn-eins-hand-1222` ② (`p.fenster is not a function`, hand/handgriffe/plan.js:27) ; `inventar.test.js` (le module `planspielFassung` manque à l'inventaire généré : `node scripts/planspiel-inventar-1222/inventar.mjs`).

FINI · Réserve R3 : dates et noms en dur dans `direkt/`, sur les 147 fichiers (hors tests) de toutes les branches `c2/direkt-*`, `c4/direkt-*` et h96, état du 23.12. : **aucun trouvé** (dates, semaines, années, identifiants, plaques, montants, noms de personne ou de Baustelle, restes `‹ORT-…›`). Les `Date.now()` ne servent qu'à mesurer des durées ou à fixer l'heure de lecture dans `kontext.js`. Limite : recherche par motifs dans `direkt/` ; les modules de l'app appelés par les Teile n'y sont pas.
Fusion à blanc de c2/direkt-sakra-1223 avec h96 (f032e84fca6) : sans conflit. Le Bauer `haeuser` (c2/direkt-einzel-1223) lit `SAKRA` sous cette forme.
