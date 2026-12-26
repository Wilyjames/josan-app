# Les 12 passages entre Smart, Team, Wily et Zwilling · SMART-3, 26.12.2026

Lu dans le code de `cfb3016b38f` (réunion du Leitstand et mon lot, par-dessus le train 66), avec les clés de la production. **Lu, pas encore joué à l'écran** : Z3 le joue.

Les quatre applications dans le code : **Smart** = la Lage (`lage`) et l'onglet « Smart » de Wily (`assistent`) · **Team** = `showroom` · **Wily** = `assistent`, et sa fenêtre « W » sur chaque écran · **Zwilling** = `mein_zwilling`, la ville.

## 1. Le tableau

« Chose » = l'autre application s'ouvre sur la même chose. « Date » = au même jour. « Retour » = retour au même endroit.

| # | Passage | Existe | Chose | Date | Retour | Ce qui manque |
|---|---|---|---|---|---|---|
| 1 | Smart → Zwilling | **oui** « Im Zwilling ansehen » | oui, pour un problème | si la chose la porte | oui (ligne et hauteur) | une Person, un Kunde ou un Fahrzeug sans problème |
| 2 | Smart → Wily | en partie : « Wily fragen » dans « So denkt Wily mit » | **non**, conversation vide | non | non | la question sur la chose, le retour |
| 3 | Smart → Team | **non** | non | non | non | tout |
| 4 | Zwilling → Smart | en partie : seulement le retour d'un Dossier venu de Smart | oui, au retour seulement | oui | oui | partir de la ville vers Smart |
| 5 | Zwilling → Wily | **oui** « Wily fragen », « Auftrag an Wily » | le cas ouvert seulement | non | oui, la fenêtre s'ouvre au-dessus de la ville | la chose touchée quand ce n'est pas un cas |
| 6 | Zwilling → Team | **oui** « Schreiben », « Baustellen-Chat », « Im Team besprechen » | oui | non | oui, le chat est à côté de la ville | la date ; Fahrzeug, Nachweis, Beleg |
| 7 | Wily → Zwilling | **oui** « Im Zwilling ansehen » (Dossier), « Im Zwilling » (Team du bureau) | Dossier : oui ; réponse simple : le bâtiment seulement | Dossier seulement | Dossier : oui ; bâtiment : non | la chose exacte d'une réponse simple |
| 8 | Wily → Smart | en partie : l'onglet « Smart » est à côté | **non** | non | non | tout |
| 9 | Wily → Team | en partie : le résultat retourne dans le chat d'où vient la question | non, sinon | non | oui, dans ce cas | ouvrir le bon chat depuis une réponse |
| 10 | Team → Wily | **oui** « Wily damit beauftragen » sur un message reçu, et « Frag Wily » | le texte du message | non | oui | la chose nommée par le message |
| 11 | Team → Zwilling | en partie : « In der Stadt zeigen », seulement quand Team est ouvert dans la ville | oui | non | oui | depuis l'écran Team lui-même |
| 12 | Team → Smart | **non** | non | non | non | tout |

**Compte : 5 existent (1, 5, 6, 7, 10), 5 en partie (2, 4, 8, 9, 11), 2 manquent (3, 12). La date manque presque partout.**

## 2. Par sorte de chose

O = s'ouvre sur la chose · P = seulement si elle a un problème · – = manque. Les passages 8 et 12 vers Smart manquent pour toutes.

| Chose | → Zwilling | → Team | → Wily | → Smart |
|---|---|---|---|---|
| Person | P | O (depuis la ville) | – | – |
| Schicht | P | P | – | – |
| Baustelle | P | O (depuis la ville) | – | – |
| Kunde | – | – | – | – |
| Fahrzeug | P | P | – | – |
| Nachweis | P | P | – | – |
| Beleg | P | P | – | – |
| Aufgabe | P | P | – | – |

Dans Smart, le volet « Verbunden » connaît déjà Person, Schicht, Baustelle, Nachweis, Fahrzeug et Dokument, mais aucune autre application ne l'ouvre. Il ne connaît ni Kunde, ni Beleg, ni Aufgabe.

L'app des Mitarbeiter n'a que Team et « Frag Wily » : chez eux, seuls les passages 9 et 10 existent. Aucun droit n'est ajouté.

## 3. Le contrat commun (branche `c4/smart3-vier-apps-1226`)

Clé : `zwilling:vier_apps_1226`, livrée **éteinte**. Aucune migration.

```
SACHE   = { art, id?, name, tag?, ursache?, dinge? }
          art : person | schicht | baustelle | kunde | fahrzeug | nachweis | beleg | aufgabe
          id  : l'identifiant du moteur (« schicht:<Montag>:<Kasten>-<Tag> », « mitarbeiter:<id> », « fahrzeug:<id> », « anfrage:<id> », « ln:… », « aufgabe:<id> »)
          tag : AAAA-MM-JJ · ursache et dinge : seulement si c'est un problème (contrat de loesen/vertrag.js)
APP     = smart | team | wily | zwilling
```

| Il faut | Fichier | Nom |
|---|---|---|
| Les boutons sous une chose | `src/components/vierApps/Weiter.jsx` | `<Weiter von="wily" sache={sache} />` |
| La ligne d'arrivée, avec le retour | `src/components/vierApps/Ankunft.jsx` | `<Ankunft app="team" />` |
| Ouvrir sans bouton (« zeig mir das im Zwilling ») | `src/lib/vierApps/oeffnen.js` | `weiterOeffnen(app, sache, { von })` → vrai ou faux |
| Ce profil peut-il y aller ? | `src/lib/vierApps/oeffnen.js` | `weiterDarf(app, sache)` |
| La chose avec laquelle on arrive | `src/lib/vierApps/reise.js` | `reiseFuer(app)` → `{ sache, von }` ou `null` |

Règles : rien n'est écrit, aucun message ne part seul. Pas le droit : pas de bouton. Le retour revient à l'écran, à la ligne et à la hauteur d'avant.

**Poussé à 15:35 : `8bcb5a35beb46d40675086fa846ec71d67a63b78`** (sur `50c88efab6d`). Essais des modules verts ; pas encore vu dans l'app montée.

Ce qui s'ajoute au contrat :

| Il faut | Nom |
|---|---|
| Un problème au lieu d'une chose | `<Weiter von="wily" loesen={{ ursache, dinge }} ort="…" ohne={["zwilling"]} />` ; `ohne` : un chemin que l'écran montre déjà ; `vorher` : ce qui se ferme d'abord |
| La phrase exacte de la personne pour Wily | `weiterOeffnen('wily', sache, { von, wort })` |
| Retour sans la ligne d'arrivée | `heim(app)` dans `oeffnen.js` |
| La question à Wily par sorte de chose | `frageFuer(sache)` dans `sache.js` (MA-3 tient les mots) |
| La ville demande où elle peut aller | `{ kanal: 'josan-planspiel', v: 1, art: 'weiter-darf', nr, sache }` → `{ von: 'josan-app', art: 'weiter-darf', nr, apps: ['smart', …] }` ; clé éteinte : liste vide, donc aucun bouton |
| La ville part | `{ …, art: 'weiter-oeffnen', nr, app, sache, wort? }` → `{ von: 'josan-app', art: 'weiter-antwort', nr, ok }` |
| La ville reçoit | but `{ sache, haus }` ; une page qui ne lit pas `sache` ouvre `haus`. Un problème arrive comme avant, en `{ dossier }`. « Zurück zu Zwilling » renvoie `{ sache, haus }` |

## 4. Qui se branche où

- **JUMEAU-2 (Zwilling)** : la ville reçoit `{ sache }` comme nouveau but (`josan-ziel`) et ouvre la chose au bon jour. Pour repartir, la page envoie `{ kanal: 'josan-planspiel', v: 1, art: 'weiter-oeffnen', nr, app, sache }`.
- **MA-3 (Wily)** : `<Weiter von="wily">` sous une réponse, `weiterOeffnen` pour la phrase. Wily reçoit la chose par `reiseFuer('wily')`.
- **MA-1 (Team)** : `<Weiter von="team">` sur un message ou un chat, et la chose proposée comme brouillon. La personne envoie elle-même.
- **SMART-3 (Smart)** : `<Weiter von="smart">` dans la Lage, et l'arrivée dans la Lage avec « Verbunden ».
- **Z3** : ce tableau est la liste du banc.

## 5. Vu dans l’app montée, vers 16:10 (réunion `4a33a0aa37cb0b35e194504cca43c7d1f71880f4`, page `5f8fcbc9841449411b634d040b621509946574ba`)

Smart, Wily (MA-3) et Zwilling (JUMEAU-2) réunis sur le train 67. Profil Einsatzleitung, 1440 et 390, monde du banc. Images : `bilder-vier-apps/`.

| Passage | Vu |
|---|---|
| Smart → Team | le chat de la Baustelle ou de la Person s'ouvre, 5 sortes de problème proposées, 4 pressées |
| Smart → Wily | sa fenêtre pose la question sur le lieu et le jour, et répond |
| Zwilling → Smart | Baustelle, Kunde (ses 8 Baustellen), Person : la chose, son jour, ce qui y est relié |
| Smart → Zwilling, retour | la ville se rouvre sur la même Baustelle, au même jour |
| Smart (arrivée) → Team | le chat de la Person |
| Boutons « Weiter in » sous une réponse de Wily | visibles, pas pressés par moi |

Manque : Team (MA-1), donc le retour depuis Team et Team → Smart, Wily, Zwilling. Pas vu : Fahrzeug, Nachweis d'une Schicht, Beleg, Aufgabe à l'écran ; les autres profils.

## 6. Les quatre réunis, vers 17:45 (remplace §5)

App `8a920386c0be2b92f0e4040e6544c32ffc78b250` (`c4/smart3-vier-apps-1226`), page `b824e5fd8c34ed4ae2f2345414c6f991600549f2` (`c4/smart3-vier-apps-seite-1226`), avec le train 68 (af7aa2909ed). Vu dans l'app montée sur `51efa16dd1f`, juste avant la dernière retouche de Team et les listes.

- **Smart → Team → Smart** : la chose, le jour, un début de message, puis retour à la même ligne et au bureau à la même hauteur (743 → 743), 1440 et 390.
- **Smart → Wily** : pressé pour Person, Baustelle, Schicht, Fahrzeug, Nachweis, Beleg. Une étape d'Ablauf n'a pas encore de chemin vers Wily : il ne la trouve pas sous son nom.
- **Ville → Smart → ville** : Baustelle, Kunde, Person ; retour sur la même Baustelle.
- **Team → ville → Team** : le cas de la même Baustelle, puis le même chat (1440).
- **Profils** : Smart → Team et Smart → Wily pour les 14 profils du bureau qui ont une liste (premier tour) ; 7 rejoués après la correction des noms.
- **Lignes qui réunissent plusieurs personnes ou lieux** : pas de « Weiter in », exprès. Un nom que le plan ou les Stammdaten ne connaissent pas : pas de chemin non plus.
- La grande série tourne sur `8a920386c0be2b92f0e4040e6544c32ffc78b250`.

## 7. Dernier état, vers 19:20 (complète §6)

App `3d5d0d6d9fa17b8c27de237433ca51e2da340212`, même page. En plus de §6 : Wily trouve une étape d'Ablauf par son titre (MA-3), et les réparations de LOTS-RESTES. App construite et ouverte sur ce sha, à 390.

- **Lage → Wily sur une étape d'Ablauf** : il dit l'état, la date, « Schritt 3 von 7 » et qui est chargé. On ferme : même ligne, même hauteur (1597 → 1597, et 1493 → 1493 pour Lohn). Image `390-lage-wily-ablauf-zurueck.jpg`.
- **Team → ville → Team à 390** : le cas de la même Baustelle, puis le même chat. Le retour est la flèche en haut du cas. Le début de message « Zum 21.12.2026: » n'est plus dans le champ au retour. Image `390-team-stadt-team.jpg`.
- **Smart → Team → Smart à 390** : la hauteur change (jusqu'à 480 px), la ligne de départ est à l'écran chaque fois.
- **Grande série sur `8a920386c0b`**, morceaux 1 à 10 : 53 219 verts, 13 rouges. Aucun ne reste ouvert : réparés dans ce sha, ou verts rejoués seuls. Morceaux 14 à 17 en cours chez moi, 11 à 13 chez MA-1, 18 à 24 chez MA-TELEFON.

## 8. Les deux derniers retours, vers 19:40 (sha à poser, remplace celui de §7)

App `9ffa54b2eea9b24e671103a555b9e471fc65907b`, page `6578dbc9007659252e7d2e20fd61df72356a7111` ; les deux vont ensemble. Construit et ouvert à 390. Image `390-stadt-zurueck-smart-wily.jpg`.

- **Smart → ville par « Im Zwilling ansehen » → « Zurück zu Smart »** : le cas ouvert depuis Smart n'avait pas de flèche de retour. Il l'a ; on revient à la même ligne, même hauteur (1659 → 1659).
- **Wily → ville → « Zurück zu Wily »** : on revenait sur la Lage, Wily fermé. Sa fenêtre se rouvre sur la même réponse, sans reposer la question.
- **Grande série** : morceaux 11 (5 020 verts, 2 rouges), 12 (6 937, 3), 14 (4 585, 1), 15 (4 918, 4). Tous verts rejoués seuls sur la branche, sauf `d5-abdeckung` (14), rouge à l'identique sur le train 68 : neuf écritures de `ketteGlocken1226.js` et `ketteGesten1226.js` ne sont pas dans sa liste.
