# R-CONTENU · le contenu branché sur les vraies données (agent CONTENU, sous-agent de MAQUETTE)

24.12.2026. Monde inventé partout. Rien n'est jugé fini ici : seul le Chef juge. Clé : `josan:wily_plattform_1224` (éteinte).

## 1. Où en est chaque partie
| Partie | État |
|---|---|
| Lot 1 · `Inhalt.jsx`, `Start.jsx`, `daten/` | fait ; vu dans la vraie app pour quatre profils |
| Les nombres justes (§3) | prouvés au banc : la carte = l'onglet « Heute » = la phrase de la Lage = « Mein Überblick » |
| Lot 3 · l'onglet « Smart » (§5) | fait ; vu dans la vraie app, 1440 et 390, clair et sombre (§8) |
| « Rien n'est oublié » | `ABDECKUNG.md` (372 exigences + 70 éléments de l'ébauche), écrit par script |
| Lot 4 · l'onglet « Aufträge » (§6) | dans l'arbre principal et branché depuis 21:43 ; images de la vraie app au §8 |
| Essais (§7) | verts |

## 2. Fichiers touchés (tous dans `src/modules/wilyPlattform1224/`)
- **Écrans** : `Inhalt.jsx`, `Start.jsx`, `SmartReiter.jsx`, `AuftraegeReiter.jsx`, `AuftraegeNeben.jsx`.
- **Données** : `daten/{index,quellen,liste,tag,orte,ortWahl,blick,fakt,worte,vorschlag,rechtStand}.js`, `daten/{smart,smartPlan,smartKarten,smartStand,smartEntscheid,smartFrist}.js`, `daten/{auftraege,auftraegeBuch}.js`.
- **Raccords confiés par MAQUETTE** : `Plattform.jsx` (l'ordre du champ, une seule liste des ordres, `stellen(satz, { entwurfId })`, l'heure qui avance), `zustand.js` (la question porte son brouillon), `ctx.js` (un commentaire).
- **Essais** : `__tests__/{daten,smart,auftraege}-1224.test.js`, `__tests__/auftraege-schirm-1224.test.jsx`, et trois essais ajoutés à `__tests__/tor-1224.test.jsx`.

Rien d'autre dans le dépôt.

## 3. Les nombres sont justes (banc, 1440 clair, aucune erreur dans la console, aucun hôte étranger)
| Profil | « Start » (carte Bei dir) | onglet « Heute » | phrase de la Lage | « Mein Überblick » | épingles (nombre / lignes ouvertes au clic) |
|---|---|---|---|---|---|
| Geschäftsführung | 38 Sachen, 14 dringend | 38 | 38 Zeilen, 14 dringend · 168 Fälle | 38 | LN-Management 8/8 · Verwaltung 5/5 · Fuhrpark 5/5 · Einsatzleitung 2/2 |
| Einsatzleitung | 18 Sachen, 11 dringend | 18 | 18, 11 dringend · 74 Fälle | 18 | 5/5 · 5/5 · 4/4 · 3/3 |
| Fuhrpark | 8 Sachen, 3 dringend | 8 | 8, 3 dringend | 8 | 6/6 · 1/1 · 1/1 |
| Lohnbuchhaltung | 7 Sachen zum Mitlesen | 7 | 7 | 7, « Dir selbst ist nichts zugeteilt. » | 2/2 · 2/2 · 2/2 · 1/1 |

- **Lohn, un écart de MOTS, pas de nombre** : la Lage dit « Bei dir liegen 7 Sachen », « Mein Überblick » dit « Dir selbst ist nichts zugeteilt. Du siehst 7 Sachen … ». Les deux phrases existent dans l'app ; « Start » suit la règle de « Mein Überblick » (rien n'est à cette personne → « zum Mitlesen »).
- **« Fuhrpark 5 » s'ouvre bien sur ces cinq** : TÜV abgelaufen, Fahrzeug fehlt ×2, TÜV läuft ab, Führerschein ungültig. De là, « Im Zwilling öffnen » mène à la maison Fuhrpark de la ville, qui compte SES objets pour toute la maison (« Alle 8 »). Deux questions, deux nombres : l'en-tête dit donc « 5 Sachen bei dir ».
- **37 puis 38 (vu une fois), expliqué** : pas un chargement inachevé ni un deuxième compte. La 38e ligne est la ligne du LV-Wächter de l'app (`projekte/components/LvWaechter.jsx`) : il mesure après l'ouverture, dépose sa trouvaille au serveur, et la liste commune revient 3 à 9 s plus tard avec une ligne de plus. Carte, onglet, menu, Lage et « Mein Überblick » changent ENSEMBLE. Garde ajoutée de mon côté : tant qu'une source charge, ou que la coque compte encore, aucun nombre (la carte attend).

Images : `bilder-app/z1-{start,nadel,heute,lage,ueberblick}-{chefin,einsatzleiter,fuhrpark,lohn}-1440-hell.png`, `z2-stadt-fuhrpark-chefin-1440-hell.png`.

## 4. Ce que « Start » lit à l'ouverture
**D'après le code** (la mesure au banc est au §8) :
- la liste commune : `useLageListe` → `lageQuelle(profil)`, la source que la coque tient déjà sur chaque écran (bouton W, pastille du menu) : partagée, aucune lecture de plus ;
- le jour du métier : `useProfilQuellen`, le même crochet que « Dein Tag » de la Lage (`smart/components/Lage.jsx` l.435) : mêmes clés de cache, donc une seule lecture partagée. Huit profils ne lisent RIEN de plus que la coque (Einsatzleitung, Fuhrpark, Verwaltung, Material, Kraftstoff, Fahrgemeinschaft, LN-Management, QM). Sept lisent leur registre, comme sur la Lage : Geschäftsführung et Projektmanager `projekte` ; Statistiker `statistik`, `statistik_befunde` ; Teamleiter `durchfuehrung`, `koordination` ; Lohn `durchfuehrung` ; Unterkunft `unterkunft_entscheidungen` ; Administrator le `verlauf` de deux jours ;
- les ordres et le souvenir de la nuit : la mémoire de l'appareil, aucun réseau ;
- **aucun calcul lourd** : `besterPlan/rechnen`, `zwillingNacht/rechnen`, `zwillingBericht/lesen`, `zielPlan1224` ne sont dans aucun import statique du cadre (essai ⑦ de `daten-1224.test.js`, 909 fichiers suivis) ; ils ne se chargent et ne tournent que quand l'onglet « Smart » est ouvert. « Smart 4 » dans la barre n'apparaît qu'après cette visite, et seulement tant que tout est encore valable (même plan, moins d'une heure) ; sinon l'onglet n'a pas de nombre.
- ce que le cadre ajoute au téléchargement : 58 petits fichiers, dont 10 que la conversation de Wily apporte déjà ; le reste (851) est déjà dans la coque.

## 5. L'onglet « Smart »
Chaque pièce a SA clé et SON droit ; sans eux, sa zone n'existe pas. Pas lu : « Nicht gelesen: … ». Aucun calcul à nous.

| Zone | Source réelle | Clé (éteinte en production) | Ce que le nombre ouvre |
|---|---|---|---|
| Carte de nuit | `einsatzsteuerung/besterPlan` (le calcul de la ligne au-dessus de « Plan senden ») | `planung:bester_plan_vor_senden_1224` | « Noch zu klären: n » / « Alle n Schritte » → la liste de l'app, ses cases à décocher |
| « Falls morgen jemand ausfällt » | `zwillingNacht` | `zwilling:nacht_probe_1224` (+ `nacht_woche`, `schon_ausgefallen`) | les plans, puis « Die Tage danach » |
| « Entscheidungen » | le calcul partagé de la liste (`kern/faelle.js`) et la règle de la page | celles de la page | la page « Entscheidungen » elle-même, même nombre |
| « Heute allein erledigt » / « Angekündigt » | `zwillingBericht` | `zwilling:autopilot_bericht_1224` | le compte rendu |
| « Das habe ich gelernt » | `gedaechtnisEins1224` (la page n'était montée nulle part) | `zwilling:ein_gedaechtnis_1224` | la page |
| « Ein Ziel, drei Pläne » | `zielPlan1224` | `zwilling:ziel_drei_plaene_1224` | la page, sous la porte |
| « Was wäre, wenn … » | la ville | droit de simuler | la ville |

« Ja, übernehmen » n'écrit rien : il ouvre la feuille « Übernehmen » de l'app, qui relit, demande « Ja » et garde « Rückgängig ».

## 6. L'onglet « Aufträge » (lot 4)
| Zone | Source réelle | Geste |
|---|---|---|
| La phrase de tête | les lignes juste dessous, comptées telles quelles ; tant que les Daueraufträge se lisent : « Deine Aufträge », sans nombre | |
| Ce qui attend un « Ja » | `assistent/wilyAuftraege.js` (S2) + les préparations des Daueraufträge (`josan_dauer_lage`) | « Ansehen » rend la phrase AVEC son brouillon ; « Verwerfen » / « Diesmal nicht » |
| « Heute », « Frühere zeigen » | la même porte, par jour de Berlin | « Rückgängig » si la porte sait encore défaire : elle dit d'abord ce que cela ferait, puis attend « Ja » ; un message déjà parti : une seconde nouvelle, avec son propre « Ja » |
| Daueraufträge | `dauerKonto()`, même clé de cache que l'onglet « Heute » | « Neu », « Pausieren », « Fortsetzen », « Beenden » |
| Erinnerungen | les veilles du compte (`wachen`) | « Nicht mehr nötig » |
| Bei anderen | `useRelaisLage` (la carte de la Lage) | « Frage zurückziehen » ; les réponses derrière « Antworten zeigen » |

Trois états que le mot de S2 ne sépare pas gardent ceux de la liste d'hier : « Läuft », « Nicht bestätigt », « Wartet auf Netz ». Sans réponse du serveur, pas de « Noch einmal » : c'est peut-être fait.
« Ansehen » d'une préparation de Dauerauftrag ouvre l'onglet « Heute » (là où l'app la fait répondre) : `startFrage` ne porte pas encore `vorbereitung`. À demander à S5.

### Ce que la relecture de 21:48 a changé dans « Smart »
- **La Frist** : « Einspruch bis 21:45 Uhr », lu à 21:46, était l'heure du LENDEMAIN (Frist de 24 heures) ; le compte rendu (`zwillingBericht/bericht.js#zeile`) écrit l'heure sans son jour. La carte prend maintenant l'instant des mêmes lignes lues (`daten/smartFrist.js`, une seule lecture, la même fonction `spurenVon`) : « bis 21:45 Uhr », « bis morgen, 21:45 Uhr », et « Frist vorbei. » une fois passée. À cette seconde l'onglet ouvert relit ; ailleurs, le nombre de « Smart » disparaît. La feuille ouverte sous la carte dit la même heure.
- **L'heure avance** : `Plattform.jsx` se redessine une fois par minute (le crochet de la maison, `hooks/useMinutenTakt.js`). Avant, le salut, la date et l'âge d'une lecture ne bougeaient que si autre chose redessinait l'écran.
- **Les droits arrivent parfois après l'écran** : « Planspiel » était jugé une seule fois, au premier dessin (trouvé par ASPECT au téléphone). `daten/rechtStand.js` : trois réponses (oui, non, pas encore lu), jugées à chaque dessin.
- **Relu et pareil, rien ne bouge** : la carte de nuit et les feuilles ouvertes ne se remontent que si le contenu a changé (avant : toutes les cinq minutes).

## 7. Essais
`npx vitest run src/modules/wilyPlattform1224 --maxWorkers=1`, dans l'arbre principal, 22:05 : **9 fichiers, 152 essais verts** ; `npx eslint src/modules/wilyPlattform1224` propre.
| Fichier | Ce qu'il garde |
|---|---|
| `daten-1224` | un seul nombre « Bei dir » ; les quinze métiers, matin et soir ; une épingle ouvre autant de lignes que son nombre ; rien de lourd ne part avec « Start » ; « Planspiel » : oui, non, pas encore lu |
| `smart-1224` | le nombre du moteur ; les phrases de la maison ; la Frist avant, après, un autre jour ; la mémoire de la session (un autre compte n'hérite de rien, une Frist passe, le plan change) |
| `auftraege-1224` | ce qui attend un « Ja », aujourd'hui, avant ; pas lu n'est jamais « aucun » ; les mots de la porte de S2 |
| `auftraege-schirm-1224` | l'écran rendu par la VRAIE porte de S2 : brouillon, exécuté, repris, une seule question à la fois |
| `tor-1224` (à MAQUETTE) | ajouté : une seule liste des ordres ; on part, on revient ; l'heure de `ctx` avance |

Preuve que les essais mordent (copie privée, 21:42) : l'onglet quitté n'est plus retenu → ⑧ tombe ; « Aufträge » passé tel quel à `AssistentFrage` → « jamais deux listes » tombe.

## 8. Lot 5 : la fenêtre « Wily » sur les autres écrans (24.12., nuit)
Vu dans la vraie app (build `outils/bank/dist-lade2`, chefin, monde inventé, console vide). Rien dans git.
- La proposition de « Smart » vient seule sur le Wochenplan de la semaine en cours : 2,1 à 3,1 s après le clic, calcul dans son Worker, fil de l'écran jamais bloqué plus de 0,21 s d'affilée. Une demande par ouverture ; les autres pièces restent « laedt », donc aucun nombre incomplet sur « Start ».
- La page s'écarte seulement s'il lui reste 1100 px (1920 oui, 1440 et 1680 non). Noms cachés en vue « Detail » : 0 case sur 23, avec et sans la fenêtre, de 1440 à 2560. À 1920 la règle des 1100 px seule en cachait 12 ; les cases prennent donc la hauteur de 1440 (stil/lade.css).
- La barre du module reste pleine largeur ; la fenêtre commence sous son bas mesuré.
- `WilyFaden` au téléphone : geteilt, geteilt-faden, geteilt-ma, index, vendor-start ; ni geteilt-wily, ni geteilt-spaet. 431 fichiers.
- Pas essayé : « Ja, übernehmen » depuis la fenêtre, le micro, les autres modules (dont Tagesbericht), les autres profils, le clavier du téléphone.

## Lot 6 · C (25.12., 01:40) — les boutons « Der Zwilling löst » dans la fenêtre de Wily, la bande, Smart
Fait : LadeInhalt.jsx, JosanBand.jsx, zwillingNeu/entscheidung (Smart), Loesungen (`neben`, « Mehr », `druecken {id,nr}`), dingVon (+ ausfall), useLoest.js + lage.js.
Prouvé par clics (base relue) : beleg, ln, zahlung + Rückgängig, zusage (bande et Smart), ersatz, profil sans droit. Clé éteinte = dist-42a sur 13 vues. Images l6-*.
Reste : voir le rapport à la coordination (mots courts `kurz`, règles sans porte, Heute après la fusion de SMART-1).
