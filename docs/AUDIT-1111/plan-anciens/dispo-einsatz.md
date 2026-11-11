# Anciens audits PLAN, état sur la prod 32i (c15b37dde7)

HEAD local = 07d013627e. Depuis c15b37dde7, seuls 6 bancs `.rouge.test.js` ont été ajoutés ; aucun fichier source n'a changé. Le code lu est donc celui de la 32i.

## Ce qui a été lu (lus / total)

| Dossier | Rapports lus | Données brutes (non lues, comme demandé) |
|---|---|---|
| DISPO-444 | INVENTAR.md 1/1 | 38 fichiers (png/json avant/apres) : 0/38 |
| DISPO-502 | BERICHT.md 1/1 | 9 fichiers (png + messung.json) : 0/9 |
| KW41-515 | PLAN-PROD.txt, PLAN-STAGING.txt : 2/2 | — |
| WOCHENPLAN-MAQUETTE-399 | maquette.html 1/1 (parcourue au grep : maquette statique) | — |
| EINSATZSTEUERUNG | RESUME.md 1/1 en entier ; JOURNAL.md 1/1 (4525 lignes, lu par sections : toutes les sections DÉFAUT, revue, correction, dette, incident, défauts du jour) | — |
| **Total** | **7/7 rapports** | **0/47 données brutes** |

KW41-515 (plan de suppression à blanc, « rien n'a été écrit ») et MAQUETTE-399 (maquette statique à juger par Wilfrid) ne signalent **aucun défaut**. 0 constat pour chacun.

## Compte par état (69 constats)

| État | Nombre |
|---|---|
| CORRIGÉE-PROUVÉE | 29 |
| CORRIGÉE-SANS-BANC | 17 |
| ENCORE PRÉSENTE | 3 |
| REJETÉE / VOULUE | 11 |
| NON VÉRIFIABLE ICI | 9 |

Bancs relancés et verts (vitest, 5 passes, EXIT=0 à chaque fois) : u0-1…u9-3 (44 fichiers einsatzsteuerung), g8-keine-homonyme, dette1-geo-takt, dette5-kein-personenurteil, e7-branchement-barem, src/lib/__tests__/qualifikation.test.js, src/modules/todo/__tests__/n154-frist-am-ereignis.test.js, src/__tests__/wortlaut-474-portrait.test.js, src/__tests__/wortlaut-444-dispo-uniformitaet.test.js, src/components/__tests__/n124-keine-systemfenster.test.js, bugs947/l10/S130-1, S130-7, S129-1, mod-1111-zwilling-name-und-funktion, mod-1111-distanz-kanten, mod-1111-geolauf-abbau, mod-1111-befund-bett-des-homonyms, agenten-plan-befund-zertifikat, lauf4/d2-lange-listen-rollen, unterkunft k341-der-gemessene-weg-bleibt. Total : 57 fichiers, 491 tests, 0 échec.

## Table

### DISPO-444 (INVENTAR.md, partie 4 « Ce qui reste »)

| réf | résumé | état 32i | preuve / banc | fichier:ligne |
|---|---|---|---|---|
| D444-1 | Kasten : cases à cocher du tableau des personnes, cibles de 24 px au téléphone, sans étiquette de 44 px | NON VÉRIFIABLE ICI | C'est une mesure DOM. Dans la source : `<label aria-label>` autour de la case, et règle téléphone `label:has(> input[type=checkbox]){min-height:44px}` (hauteur seulement, pas la largeur) | src/legacy/App.jsx:10941 ; src/styles.js:4864 |
| D444-2 | Couleurs `${C.…}` des anciennes règles du Kasten restées dans la source (recouvertes) | REJETÉE / VOULUE | Choix du lot 444 : on recouvre par jetons, sans réécrire. La digue `wortlaut-444-dispo-uniformitaet` est verte | src/styles.js (anciennes règles .k2-*) |
| D444-3 | Baustellen-Postfach : listes `.drow` non bornées | NON VÉRIFIABLE ICI | Hors domaine PLAN, mesure d'écran. Depuis, une règle générique `.sec-b:has(>.drow)` borne ces listes (banc lauf4/d2-lange-listen-rollen vert), mais rien ne prouve que le Postfach entre dans ce cas | src/modules/dateien/components/BaustellenPostfach.jsx:572 |
| D444-4 | Import Excel : les 900 d'origine (.iv-*) restent | REJETÉE / VOULUE | Laissés exprès sous la digue (plafond 135 graisses 900 ; il en reste 135 dans styles.js). Un 900 encore présent : `.iv-sek-h` | src/styles.js (.iv-sek-h) |
| D444-5 | Entscheidungen : dessin de la carte à refaire | NON VÉRIFIABLE ICI | Jugement de dessin, écran seulement, hors PLAN | — |
| D444-6 | Zahlen-Cockpit : boutons « sm » de 35 px, filet de 2 px | REJETÉE / VOULUE | « permis » au bureau ; le filet est la voix de la bande Josan (INVENTAR) | — |
| D444-7 | Stammdaten : `<small>` en 700, 735 cases de 19 px | NON VÉRIFIABLE ICI | Mesure DOM, hors PLAN | — |
| D444-8 | Lohn : `.kf-spring` en em, `.pa-satz`/`.pa-punkt` hors échelle | ENCORE PRÉSENTE (cosmétique, hors PLAN) | `.kf-spring{opacity:.45;font-size:1.1em}` est toujours là. Pour .pa-* il faudrait un DOM | src/styles.js:2825 |
| D444-9 | Toute l'app : 4025 couleurs en dur, 12 familles de police, 9 tailles en px | REJETÉE / VOULUE | Dette à reprendre bloc par bloc, sous la digue. Digue verte (wortlaut-444) | src/styles.js |
| D444-10 | Débordement `.nbell-wrap` (cloche de l'en-tête) | NON VÉRIFIABLE ICI | Hors lot, mesure DOM | — |

### DISPO-502 (BERICHT.md)

| réf | résumé | état 32i | preuve / banc | fichier:ligne |
|---|---|---|---|---|
| D502-1 | Au téléphone, les panneaux de la Dispo étaient en bas du Wochenplan (ordre de Wilfrid du 08.10) | CORRIGÉE-PROUVÉE | src/__tests__/wortlaut-474-portrait.test.js (test ①) vert ; ordre unique dans `blockReihenfolge` | src/lib/planung/dispoReihenfolge.js:54-68 |
| D502-2 | Rangée des dépliants à 48 px, pas de geste « Zum Plan » | REJETÉE / VOULUE | Décision 456 du BERICHT : 1,48 écran ≤ borne | — |
| D502-3 | Les gestes de la semaine (390 px) pèsent le plus au-dessus de la grille | REJETÉE / VOULUE | « autre lot, que Wilfrid n'a pas demandé » | — |

### EINSATZSTEUERUNG (RESUME.md + JOURNAL.md)

| réf | résumé | état 32i | preuve / banc | fichier:ligne |
|---|---|---|---|---|
| E01 | U0.1 `maByName` = `find` : rend toujours le premier homonyme | CORRIGÉE-PROUVÉE | u0-1-maid-auf-der-schicht F1–F7 | src/modules/einsatzsteuerung/logic.js (personDerZelle) |
| E02 | n°152 : deux homonymes identiques dans la datalist, aucun moyen de choisir | CORRIGÉE-PROUVÉE | u0-1 F9, F10 ; g8-keine-homonyme | logic.js:155 `namensListe` |
| E03 | Annexe n°152 : Stammdaten accepte un nom en doublon sans rien dire | **ENCORE PRÉSENTE** | Script /tmp/…/old-dispo/homonyme.mjs : une fiche neuve renommée en nom existant donne `{nichts:true}`, donc pas de toast | src/lib/bugs947/umbenennen.js:129 ; src/legacy/App.jsx:18516-18535 |
| E04 | U0.2 : la règle « planbar » existait en 4 copies ; « en formation » avait 2 implémentations | CORRIGÉE-PROUVÉE | u0-2-eine-tuer F3, F4 (écran = écriture ; un verrou retiré l'est des deux côtés) | logic.js `darfEingeplantWerden` |
| E05 | U0.2 : « qui pourrait remplacer » proposait des gens en formation | CORRIGÉE-PROUVÉE | u0-2 F1 (code `schulung`), F3 | logic.js `darfEingeplantWerden` |
| E06 | Revue E0 ① : `abwesenheitAm` rapprochait les congés par le NOM | CORRIGÉE-PROUVÉE | u0-2 F2bis, F2ter | logic.js (abwesenheitAm) |
| E07 | Revue E0 ② : discriminant n°152 non unique (deux homonymes de la même commune) | CORRIGÉE-PROUVÉE | u0-1 F11, F12 | logic.js:155 |
| E08 | Revue E0 ③ : documents jugés à la date de la Schicht, plus à aujourd'hui | REJETÉE / VOULUE (décision déclarée) | Gardé exprès (journal l.432) ; u0-2 F1ter | logic.js:546 |
| E09 | Revue E0 ④ : `summe([])` annonçait « complet » | CORRIGÉE-PROUVÉE | u0-3-datenlage F9 | logic.js |
| E10 | Revue E0 ⑤ : `lageText` mettait « ca. » sur des nombres exacts | CORRIGÉE-PROUVÉE | u0-3 F10 | logic.js |
| E11 | Revue E0 ⑥ : `isoVon` lisait une chaîne ISO en UTC (jour décalé) | CORRIGÉE-PROUVÉE | u3-1-fall-schluessel F9 | logic.js:319 |
| E12 | Le verrou documents n'avait jamais été exercé par le banc | CORRIGÉE-PROUVÉE | u0-2 F1 (valide avant, refusé après) | — |
| E13 | Revue E1 ① : `qualitaetsZeilen` fusionnait tous les certificats (« 3 × BÜP » faux) | CORRIGÉE-PROUVÉE | u1-4-banner-zahlen F7 | logic.js:1266 |
| E14 | Revue E1 ② : « Meine Angaben » montrait les Scheine de l'homonyme | CORRIGÉE-PROUVÉE | u1-5-meine-angaben F7 (+ F11) | logic.js:1337-1394 |
| E15 | Revue E1 ③ : ArbZG prêté par le nom ; chantier « re-clé arbzg par id » | REJETÉE / VOULUE | On se tait pour un homonyme, la Datenlage le dit (choix écrit au journal l.1035 et dans le code) ; u1-1 F8. Reste à faire : arbzg est toujours clé par nom | logic.js:918-958 |
| E16 | Revue E1 ④ : le clic du bandeau ouvrait le bloc au lundi, pas le jour | CORRIGÉE-SANS-BANC | Le code amène la vue au jour (`DAYS[s.tag]`). Risque : régression silencieuse au monolithe | src/legacy/App.jsx:11244 |
| E17 | n°153 : le tiroir du Befund était dans le panneau Assistent replié | CORRIGÉE-SANS-BANC | Rendu sous le tableau. u1-3 F6 vérifie l'appel `befundAnsicht(`, pas l'emplacement. Risque : un retour dans un repli ne casse aucun banc | App.jsx:10947-10963 |
| E18 | G11 : ~8 % des frappes > 50 ms | NON VÉRIFIABLE ICI | Mesure de latence au navigateur affiché | — |
| E19 | n°156 : une seconde de gel par frappe | REJETÉE / VOULUE | Retiré par l'auteur : défaut de mesure (volet masqué) (journal l.2581) | — |
| E20 | Journal U2.4 : affirmation fausse (« scoreBeitraege applique D1 ») | CORRIGÉE-SANS-BANC | Correction documentaire (journal l.1573) | — |
| E21 | Revue E2 ② : `notenBeitrag(null)` rend 40 | REJETÉE / VOULUE | Sémantique voulue par U2.2, neutralisée par U2.3 ; piège documenté par u2-2 F7. Vérifié par script : 40 | logic.js |
| E22 | Revue E2 ③ : `scoreBeitraege` et `kandidatScore`, deux implémentations côte à côte | CORRIGÉE-PROUVÉE | u2-1-beitraege F7 (égalité sur 7 formes) | — |
| E23 | Revue E2 ④ : commentaire au présent sur `planbarGrund`/`absenzGrund` morts | CORRIGÉE-SANS-BANC | Réécrit au passé | App.jsx:9566 |
| E24 | Après-coup U3.1 : `Object.values(FALL_STATUS)` au niveau du module | CORRIGÉE-SANS-BANC | L'appel est maintenant dans `istFallStatus` ; seul le hash de build le prouve | logic.js:2182 |
| E25 | n°154 : les 7 échéances d'`autoTodos` suivaient l'observateur (jamais en retard) | CORRIGÉE-PROUVÉE | n154-frist-am-ereignis F1–F5 ; u3-3 | src/modules/todo/logic.js |
| E26 | Revue E3 : 3 plantages sur `null` (aufgabenVorschlaege, faelleAbgleichen) | CORRIGÉE-PROUVÉE | u3-1 F13 | logic.js |
| E27 | Banc F14 de U4.3 : il grepait les commentaires | CORRIGÉE-PROUVÉE | u4-3-nur-die-matrix F14, F15 (`ohneKommentare`) | — |
| E28 | n°155 : Scheine écrits par id, lus par slug : un qualifié devenait « fehlt » et disparaissait | CORRIGÉE-PROUVÉE | qualifikation.test « n°155 » F1–F5 ; u1-5 F11 | src/lib/qualifikation (expiredCerts/qualifikationFuer) |
| E29 | n°155 : `maId:""` = `""` donnait un certificat à n'importe qui | CORRIGÉE-PROUVÉE | qualifikation.test F4 | — |
| E30 | U7.1 : constantes évaluées au chargement, cycle d'import (5 fichiers ne chargeaient plus) | CORRIGÉE-PROUVÉE | u7-1 (8 cas) charge le module en cycle | logic.js `gewichteBasis()` |
| E31 | Bavure `-1.7999999999999998` dans la trace du barème | CORRIGÉE-PROUVÉE | u7-1 (l.69, l.151) | — |
| E32 | Dette ① : la file de la matrice était écrite, jamais lancée | CORRIGÉE-PROUVÉE (logique) | U4.4 branché (GeoLauf) ; dette1-geo-takt, mod-1111-geolauf-abbau verts. Le remplissage des données ne se vérifie pas ici | components/GeoLauf.jsx:147 |
| E33 | Dette ①/U4.4 : « pas trouvé » (définitif) vs « pas pu demander » (temporaire) | **ENCORE PRÉSENTE** | Script f12d.mjs : avec un 429, on obtient « Startadresse nicht gefunden », puis `geoTakt` rend `nicht_gefunden`, avec versuche=3 (définitif). Banc rouge déjà écrit mais désactivé : f12d-429-ist-kein-nicht-gefunden.test.js.rouge | src/modules/einsatzsteuerung/strecke-holen.js:71-74 ; logic.js:5384-5400 |
| E34 | U4.4 : `routeKm` retombait en silence sur vol d'oiseau ×1,3 | CORRIGÉE-PROUVÉE | `holenMitQuelle` déclare `LUFTLINIE` ; k341-der-gemessene-weg-bleibt vert, u4-3 | strecke-holen.js:76-86 |
| E35 | Dette ② : le barème n'atteignait pas le vrai classement | CORRIGÉE-PROUVÉE | e7-branchement-barem | — |
| E36 | Dette ⑤ : regrouper `systematischeFehler` par personne = note cachée | CORRIGÉE-PROUVÉE | dette5-kein-personenurteil | — |
| E37 | Dette ④ : `kandidatScore` lisait l'★ inerte | CORRIGÉE-PROUVÉE | u2-4-bascule, u2-1 | — |
| E38 | Incident : « ABCD » écrit dans le plan de production par une sonde | NON VÉRIFIABLE ICI | Données de production ; nettoyé selon le journal | — |
| E39 | E5 : horaire cherché sur `pd.von` (« ca. 0.00 EUR » partout) | CORRIGÉE-SANS-BANC | Lit `b.days[d].uhrzeit`. Aucun banc sur le `tagesKosten` de App.jsx | App.jsx:7327 |
| E40 | E5 : la puce coût devenait muette quand il manquait quelque chose | CORRIGÉE-SANS-BANC | Rendu sans la garde `teamKost>0` | App.jsx:10530-10545 |
| E41 | E5 : le motif tronquait le nom qu'il expliquait | CORRIGÉE-PROUVÉE | u5-4 F8 | — |
| E42 | E5 : loyer mensuel posé tel quel sur une journée (×30) | CORRIGÉE-SANS-BANC | Divisé par `tageImMonat` | App.jsx:7319-7320, 7346 |
| E43 | E9 : multiplicateur `{r.anzahl}×` hors `tt()` | CORRIGÉE-SANS-BANC | Corrigé dans une chaîne ; le banc i18n d'origine n'a pas été retrouvé ici | App.jsx:11538 |
| E44 | E6 défaut 1 : `setSim(null)` ne changeait pas la closure, « 3/3 übernommen » sans aucun changement | CORRIGÉE-SANS-BANC | `useRef` `simAus` | App.jsx:7674 |
| E45 | E6 défaut 2 : faux « inzwischen geändert » (comparaison avec le champ, pas avec l'occupant) | CORRIGÉE-SANS-BANC | `vorher: zelle.gemeldet` ; u6-2 teste le verdict, pas App.jsx | App.jsx:9693 |
| E46 | E6 : une sonde a changé une fonction en production | NON VÉRIFIABLE ICI | Incident de sonde, restauré selon le journal | — |
| E47 | E7 : puce « Reihenfolge » fausse (v1 au niveau de la semaine, v2 sur 68 noms) | CORRIGÉE-SANS-BANC | `VU_KANDIDATEN` unique | App.jsx:6893, 10607 |
| E48 | `dd` (Date) traité comme une chaîne ISO : NaN, et motif de réussite collé sur l'échec | CORRIGÉE-SANS-BANC | `new Date(dd)` | App.jsx:7319 |
| E49 | Unterkunft classée GESCHAETZT : optimiseur muet | CORRIGÉE-SANS-BANC | Reclassée (commentaire « CORRECTION DE MA PROPRE CLASSIFICATION ») | App.jsx:~7395 |
| E50 | `systematikText` réécrit à la main, ampleur du biais perdue | CORRIGÉE-SANS-BANC | Vérifié par script (5 % ≠ 40 %) ; u8-2 et S130-1 ne contrôlent pas le pourcentage | logic.js:4793-4799 |
| E51 | `prompt()` au lieu de `frage()` | CORRIGÉE-PROUVÉE | n124-keine-systemfenster | — |
| E52 | Stratégie en `useState` alors que l'historique est persisté | CORRIGÉE-SANS-BANC | Lue dans `baremAnzeige(baremHistorie)` | App.jsx:7690-7692 |
| E53 | « un éditeur si sûr qu'il rendait sa propre garde inatteignable » | NON VÉRIFIABLE ICI | Le journal ne donne aucun détail localisable | — |
| E54 | Purge qui cherchait `P-` dans une clé en minuscules, muette sur zéro | CORRIGÉE-PROUVÉE | Purge réécrite par segments entiers (S130-7 vert) | src/modules/einsatzsteuerung/saat.js:339-365 |
| E55 | Côté Mitarbeiter : 3 choses qu'il ne voit pas (cas Unterkunft, Plan/Ist, distance) | REJETÉE / VOULUE | « Décision de Wilfrid, 15.08 : on ne les monte pas » (journal l.4523) | — |
| E56 | RESUME dette 2 : unités posées sans écran | CORRIGÉE-SANS-BANC | « 99 exportées · 0 sans appelant » (journal l.4450) ; pas de banc d'appelants | — |

## Détail des ENCORE PRÉSENTE

### E33 : une panne de géocodage (429/503) est écrite comme « Adresse nicht gefunden », de façon définitive
- Code : `src/modules/einsatzsteuerung/strecke-holen.js:71-74`
  ```js
  const A = await geocode((strecke || {}).von);
  if (!A) return ohneNetz() ? { fehler: "netz" } : { km: null, grund: "Startadresse nicht gefunden" };
  ```
  `geocode()` (src/lib/geo.js:263) ne rend que `punkt` et perd l'information `beantwortet` / `grund` que `geocodeMitGrund` connaît. Ensuite, `geoTakt` (logic.js:5388-5400) inscrit `{km:null, endgueltig:true}` avec `versuche = maxVersuche`.
- Reproduction : `fetch` remplacé par une réponse `{status:429}`, puis `holenMitQuelle({von:"Teststrasse 1, 99999 Testort", nach:"Testweg 2, 99998 Testdorf"})`.
  Attendu `{fehler:"netz"}`. Obtenu `{"km":null,"grund":"Startadresse nicht gefunden"}`. Ensuite `geoTakt` rend `nicht_gefunden` avec `versuche:{…:3}` : la case n'est plus jamais redemandée.
- Banc : f12d-429-ist-kein-nicht-gefunden.test.js.rouge (désactivé, commit 5f95aa35bf).

### E03 : une fiche neuve peut prendre le nom d'un collègue sans aucun avertissement
- Code : `src/lib/bugs947/umbenennen.js:129` `if (!a || !b || a === b) return { nichts: true };`. Comme l'ancien nom est vide, le résultat est `nichts`. Dans App.jsx:18535, le toast « der Name wird von mehreren Personen getragen » ne part que si `um.geteilt`.
- Reproduction : `umbenennenPlan({mitarbeiter:[{id:"a1",name:"Nom Fictif"},{id:"b2",name:""}], id:"b2", alt:"", neu:"Nom Fictif"})` donne `{nichts:true}`, donc rien n'est dit. Un renommage d'un nom existant vers ce même nom donne bien `geteilt:true`.
- Effet : l'homonyme naît en silence. Le plan s'en défend ensuite (`namensListe`, Befund « Mehrere Mitarbeiter mit diesem Namen »), mais la saisie ne prévient pas.

### D444-8 : Lohn, taille hors échelle (cosmétique, hors domaine PLAN)
- `src/styles.js:2825` `.kf-spring{opacity:.45;font-size:1.1em;line-height:1}` : 1,1 em n'est aucun palier `--fs-*`. Pour `.pa-satz` et `.pa-punkt`, il faudrait mesurer le DOM.
