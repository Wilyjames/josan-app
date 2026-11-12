# Campagne de tests des interactions — plan d'exécution

---

## PASSE NAVIGATEUR DU 06.08.2026 (soir) — EXÉCUTÉE

Test sur l'app en marche, pas sur le code. **Isolation prouvée avant toute
écriture** : le `.env` local pointe sur la base de PRODUCTION, donc le harnais
`?dev=dispo` (stockage en mémoire vive) a été utilisé — **zéro requête
`rest/v1` / `app_state`** vers Supabase pendant toute la session.

### Ce qui a été prouvé, avec des chiffres

| Circuit | Mesure |
|---|---|
| Routage de la cloche | Nom saisi dans le plan → cloche du master **5 → 5**, notification chez le seul MA (« Neue Schicht zugewiesen — Speyer Bf », 2 min) |
| Heures non confirmées | Ajout d'un Schicht : confirmées **73:15 → 73:15**, planifiées **92:30 → 100:00** |
| Confirmation | Depuis la cloche → confirmées **73:15 → 80:45** (+7:30, la durée exacte) · rouge → vert |
| Couleur | `bst-nm-rot` = `rgb(162,51,47)` gras, variante dark mode présente |
| Propagation LN | Vorschlag accepté → haken sur **Mo + Di + Mi** (tout le Zeitraum) · box hors file · Postfach « OHNE LN: 0 » · badge 10 → 9 |
| n°116 storno | Homburg (Saar), storniert, **absent de toute la Wochenbilanz** |
| Chaîne carburant | Acceptation → note **obligatoire** (bloque sans elle) → Anfragen 3 → 2, Belege 3 → 4, Zuordnung 2 → 3 · Vorschlag/Freigegeben/Gesendet conservés · relance sans blocage · chat de transaction |
| 12 profils | Menus **exactement** conformes à `DISPO_ALLOW` (16/22/22/20/12/12) · `Diagnose` chez le seul Administrator |
| Kraftstoff ↔ Fuhrpark | `fieldset[disabled]` + bandeau « Nur-Lese-Zugriff » · **12 des 18 contrôles désactivés**, les 6 restants sont la barre d'en-tête |
| Console | 0 erreur sur sonde fraîche à travers 4 vues |

### Le défaut trouvé et corrigé

**La mosaïque affichait des statuts qui n'existent pas.** Sa table de libellés
était indexée sur la CLASSE CSS de la carte, pas sur le statut :
`{g:"Erfolg", b:"Geplant", a:"Problem", r:"Kritisch", x:"Offen"}`. Trois de ces
mots — Geplant, Offen, Kritisch — ne figurent dans aucun catalogue. Et
`Storniert` tombait sur la classe `x`, libellée **« Offen »** : un chantier
ANNULÉ s'affichait « Offen ».

Constaté sur **Homburg (Saar)**, annulé dans les données de démo depuis
toujours. Les compteurs, eux, l'excluaient correctement — l'affichage
contredisait son propre compteur, ce qui est pire qu'un compteur faux : on ne
le soupçonne pas. C'est le trou du n°116 du côté que personne ne regardait.

**Correction** : la table des libellés vit désormais dans `lib/woche.js`, collée
au catalogue `STATUS` — les deux ne peuvent plus diverger. Un Kasten sans statut
n'affiche plus aucune pastille. Garde : `src/__tests__/interaktion.status-pastille.test.js`
(7 tests). Décisions de le propriétaire appliquées : **Storniert reste** (pivot des
n°116/40/55/8), le libellé **« Problem » garde son nom**.

Suite : 2904 tests verts (151 fichiers), lint propre, build OK.

### Deux fausses alertes, corrigées dans la foulée

Signalées honnêtement parce qu'elles disent comment mesurer :
1. **« Lohn +3,75 € résiduel après storno »** — faux. J'avais annulé un Kasten
   de démo du mardi en croyant annuler le mien du lundi. L'app était juste.
2. **« Le Kraftstoff peut écrire dans le Fuhrpark »** — faux. La propriété
   `.disabled` d'un champ ne reflète pas l'héritage d'un `<fieldset disabled>` ;
   il faut interroger `:disabled`. Le verrou fonctionne.

---

> **État : CONÇU, NON EXÉCUTÉ.** Ce document est le plan. Rien n'est écrit ni
> corrigé tant que le propriétaire n'a pas donné le signal.
>
> **Base** : `docs/INTERAKTIONEN-TIEFE.md` + l'atlas visuel. On teste les ARÊTES
> du graphe (qui déclenche quoi chez qui), pas les écrans.
>
> **Autorité des exigences** : `docs/ANFORDERUNGEN-WORTLAUT.md` +
> `docs/CAHIER-2026-07-25.md`. Chaque invariant cite sa clause.
>
> **Méthode** : un seul fil, greps ciblés, banc vitest existant (2 760 tests).
> Pas d'agents — consigne permanente de le propriétaire.

---

## 1. Ce que la campagne cherche, et que les 2 760 tests actuels ne cherchent pas

Le banc actuel vérifie surtout des **gestes** (« quand X fait A, A est-il
enregistré ? ») et des **journées** (les 24 scénarios de profil). Il ne vérifie
pas systématiquement les **arêtes** :

| Ce qu'on ne vérifie pas aujourd'hui | Ce que ça laisse passer |
|---|---|
| Qu'une notification n'atteint **personne d'autre** | Une fuite entre bureaux passe inaperçue : tout marche, quelqu'un voit trop |
| Que la cible d'un clic est **ouvrable** par son destinataire | Un clic mort chez un profil, invisible en test |
| Que deux propriétaires d'une même clé ne s'**écrasent** pas | Une Zuordnung disparaît sans bruit |
| Qu'une invalidation croisée **part vraiment** | L'écran voisin reste faux jusqu'au rechargement |
| Que chaque source de coût remonte **exactement une fois** | Double comptage ou coût perdu dans la rentabilité |
| Que la cascade couvre **les 35 magasins** | Des orphelins après suppression |

C'est là que se logent les défauts qui coûtent cher : ils ne plantent pas, ils
mentent.

---

## 2. Les douze axes

Chaque axe = un fichier de test, un jeu d'invariants numérotés, un volume estimé.

### Axe 1 · La cloche : les 62 émissions
`src/__tests__/interaktion.01-glocke.test.js` — **~140 tests**

| # | Invariant | Clause |
|---|---|---|
| G1 | Chaque action émettrice produit **exactement une** notification | — |
| G2 | Elle atteint l'adresse déclarée (`ma:<id>` / `dispo:<rôle>`) | Wortlaut : « les notification qui concerne exclusivement un profil particulier ( tank , LN , lohn ) ne doivent etre recu que par le profil en particulier » |
| G3 | **Contre-épreuve** : les 10 autres profils et un MA tiers ne la reçoivent PAS | idem |
| G4 | La priorité est celle du contrat (kritisch / wichtig / info) | §5 cloche unifiée |
| G5 | `ziel` est **ouvrable** par le destinataire (`zielErreichbar`) — aucun clic mort | « chaque notification doit ouvrir la partie correspondante » |
| G6 | Une notif à id déterministe **remplace** au lieu d'empiler (relances) | n°39 « remplacement des anciennes par les nouvelles » |
| G7 | Les `typ` actionnables proposent leurs Handlungen (`aktionenFuer`) | n°122 « il doit pouvoir cliquer et faire l'action proposée » |
| G8 | Le tronc commun `an:'dispo'` n'est livré qu'aux profils qui peuvent l'ouvrir | A5 |

Méthode : table de vérité pilotée par données — la liste des 62 émissions de
l'atlas devient un tableau, chaque ligne génère ses 3 assertions (livré /
non-livré ailleurs / cible ouvrable).

### Axe 2 · Le magasin partagé : les 11 clés à plusieurs lecteurs
`interaktion.02-magasin.test.js` — **~32 tests**

| # | Invariant |
|---|---|
| M1 | Chaque clé multi-lecteur se lit identiquement depuis **tous** ses lecteurs |
| M2 | `state:tankbelegzuordnung` : Kraftstoff et LN-Management écrivent **sans s'écraser** |
| M3 | `state:statistik` : l'écriture Verwaltung n'efface aucune position du Statistiker |
| M4 | `state:antraege` : les 4 lecteurs voient la même décision, au même instant |
| M5 | Données **legacy** (v1 sans les nouveaux champs) : aucun `undefined` propagé, aucun crash |
| M6 | Une clé absente retombe sur son défaut, jamais sur un écran vide |

### Axe 3 · Les invalidations croisées : les 9 arêtes
`interaktion.03-invalidation.test.js` — **~18 tests**

Chaque arête de l'atlas devient un test : on espionne `queryClient.invalidateQueries`
et on vérifie que la clé **de l'autre module** part bien.
Exemple : Fuhrpark change un véhicule → `["kraftstoff"]` **et** `["statistik"]`
doivent être invalidés, sinon le calcul carburant reste sur l'ancienne conso.

### Axe 4 · La dérivation des coûts
`interaktion.04-kosten.test.js` — **~24 tests**

| # | Invariant | Clause |
|---|---|---|
| K1 | Chaque source (matériel, carburant réel, Schulungen, loyers, Kfz) remonte **exactement une fois** | n°97 |
| K2 | Un coût **refusé** part en forfaitaire — jamais perdu | Wortlaut 34 |
| K3 | Une Zuordnung non freigegeben est **visible mais ne compte pas** | Wortlaut 34 mot à mot |
| K4 | Le carburant réel fait **taire** l'estimation (pas les deux) | n°97 |
| K5 | Somme des coûts affectés + forfaitaires = total, sans perte ni doublon | §20 |

### Axe 5 · La cascade : les 35 magasins
`interaktion.05-cascade.test.js` — **~40 tests**

| # | Invariant |
|---|---|
| C1 | Pour **chacun** des 35 magasins : une donnée rattachée disparaît |
| C2 | L'audit de suppression **survit** — et lui seul |
| C3 | Aucun orphelin : aucune clé ne référence encore la Baustelle |
| C4 | La suppression est **rapide** (pas d'attente infinie) — n°77 |
| C5 | Une Baustelle annulée entraîne **toutes** ses Schichten |

### Axe 6 · Le Verlauf
`interaktion.06-verlauf.test.js` — **~20 tests**

Cahier §1 mot à mot : chaque opération porte **date complète, heure,
utilisateur, ancien et nouveau statut, motif, documents associés**. Une entrée
qui n'affiche que le nom de la Baustelle est un échec.

### Axe 7 · Profils × vues et escalade
`interaktion.07-profile.test.js` — **~45 tests**

| # | Invariant |
|---|---|
| P1 | La matrice 11 × 59 est conforme à `DISPO_ALLOW` |
| P2 | Une vue hors `allow` **ramène** sur une vue autorisée, jamais un écran d'un autre profil |
| P3 | Écriture plan / material / fuhrpark : chaque rôle non autorisé est refusé |
| P4 | L'Administrator n'est **jamais** retirable, quoi qu'on écrive |
| P5 | Une surcharge vide ou illisible retombe sur la règle standard |
| P6 | Le Kraftstoff **lit** tout le Fuhrpark et n'y écrit rien |
| P7 | Sa seule écriture au plan est la colonne « mit Auto » |

### Axe 8 · Les chaînes bout-en-bout
`interaktion.08-ketten.test.js` — **~32 assertions, 6 chaînes**

Les 4 chaînes de l'atlas + 2 ajoutées, chacune finissant par un **bilan de
vérité** (l'état exact attendu quand tout est enchaîné) :

1. Du nom saisi à l'euro compté (plan → confirmation → carburant → Beleg → Durchführung → Lohn → rentabilité)
2. Le Leistungsnachweis (réclamation → dépôt → Prüfung → haken sur tout le Zeitraum → propagation)
3. Le congé qui touche un chantier (Verwaltung approuve, Einsatzleitung libère — ou non)
4. La panne, du terrain à la facture
5. Le matériel : planifié → sorti → partiellement rendu → coût du reste
6. La tâche : assignée → übernommen → organisation → Frist → erledigt

Chaque chaîne teste aussi ses **ruptures** : étape sautée, faite deux fois,
annulée, ou faite par le mauvais profil.

### Axe 9 · Le Mitarbeiter
`interaktion.09-mitarbeiter.test.js` — **~42 tests**

| # | Invariant | Clause |
|---|---|---|
| A1 | Chacun de ses **13 gestes** déclenche sa réaction chez le bon bureau | atlas §2.1 |
| A2 | Chacune des **24 notifications** entrantes lui parvient, et à lui seul | §17.07 |
| A3 | **Aucun montant en euros** nulle part dans son app | « on ne doit pas parler argent ni meme de son brutto geld » |
| A4 | Sa **note n'est jamais** exposée côté MA | Wortlaut 32 |
| A5 | Les 3 verrous tiennent (document Pflicht, Schulung, confirmation) | n°75, n°72, Cahier §7 |
| A6 | Il ne voit **rien** d'un collègue (9 cloisons) — mais une annonce à tous l'atteint | scénario 13C |

### Axe 10 · Synchronisation et concurrence
`interaktion.10-synchronisation.test.js` — **~25 tests**

| # | Invariant |
|---|---|
| S1 | Les **27 repositories à file sérielle** : N écritures simultanées → N survivent |
| S2 | Les **2 repositories sans file** (notifications, todo) : cas ciblés — statut lu, snooze, émission |
| S3 | L'écho de nos propres écritures n'écrase pas la frappe en cours |
| S4 | File hors ligne : une entrée par clé, rejeu au retour du réseau, rien de perdu |
| S5 | Deux onglets qui écrivent en même temps : la dernière décision gagne **et son auteur est écrit** |
| S6 | Le débounce temps réel ne perd pas la dernière rafale |

### Axe 11 · Étanchéité démo / réel
`interaktion.11-demo.test.js` — **~15 tests**

| # | Invariant | Clause |
|---|---|---|
| D1 | En démo globale, **aucune** écriture ne touche une clé réelle (les 7 préfixes) | Wortlaut 42 |
| D2 | À la sortie de démo, le réel est **intact** | « tout ce qu il fait ne compte pas » |
| D3 | Les comptes, invitations et préférences restent **réels** | 41bis |
| D4 | La démo est **jouable** partout — aucun écran vide faute de seed | n°92 |

### Axe 12 · Les cinq trous connus
`interaktion.12-luecken.test.js` — **5 sondes rouges**

Écrites pour **échouer** tant que le trou existe ; elles deviennent la preuve de
la correction.

| # | Trou | Ce que la sonde prouve |
|---|---|---|
| L1 | Verrou Tank-Anfrage côté écran seulement | Le repository accepte une demande sur Schicht non confirmé |
| L2 | Deux propriétaires de `state:tankbelegzuordnung` | Écritures croisées → une Zuordnung disparaît |
| L3 | `state:antraege` sans propriétaire | Une décision écrite par un module n'est pas vue par un autre |
| L4 | *(retiré — voir ci-dessous)* | — |
| L5 | **Autorisation côté serveur** | *Non testable en vitest* → voir §4 |

**L4 n'est pas un trou — c'est une décision déjà prise.** Vérifié le 06.08 :
le générateur strict de la Vorlage existe et fonctionne
(`nachweisPdfErzeugen`, `nachweisPdf.js:174`, alimenté par
`nachweisVorlageDaten`), branché au bouton « ⬇ PDF (Vorlage) » de l'onglet
Nachweis — c'est le BLOC 15b, TERMINÉ le 04.08. Ce qui n'a pas été fait, c'est
la bascule du téléchargement du Mitarbeiterverlauf
(`mitarbeiterVerlaufDokument`, `lohn/export.js:22`) et de « Lohnabrechnung als
PDF » (`App.jsx:3855`) sur ce générateur. Or le propriétaire a **retiré** cette
demande (n°69) : « non c'était bien programmé, ne considère pas ce que j'ai dit
par rapport au Mitarbeiterverlauf » puis « tout était bon, ne change plus rien,
c'était mon erreur ». Aucune sonde n'est donc écrite là-dessus, et rien n'est
modifié — sauf ordre explicite.

---

## 3. La méthode de correction

Wortlaut n°82 : « a chaque fois que tu vois une erreur tu corrige avant de
continuer ». Appliqué ainsi :

1. **Un test rouge = un défaut réel**, jamais un test ajusté à la réalité. Si le
   test se trompe, c'est le test qu'on corrige — et on le dit.
2. **La correction va où la règle vit**, à un seul endroit (n°44 :
   « une règle à un seul endroit »). Jamais un rustine dans l'écran.
3. **Re-run complet** après chaque correction : une correction qui casse
   ailleurs se voit immédiatement.
4. **Trace** : chaque défaut trouvé est noté avec son scénario de repro, comme
   les 10 défauts de `docs/SZENARIEN.md`.

---

## 4. Ce que les tests ne peuvent PAS prouver — l'audit séparé

Trois vérifications ne relèvent pas du banc vitest et se font autrement :

| Sujet | Pourquoi | Comment |
|---|---|---|
| **L'autorisation côté serveur (L5)** | vitest tourne sur le KV en mémoire ; il ne voit pas les policies Postgres | Lecture des policies `app_state` dans le dashboard Supabase, ou sonde navigateur avec un **second compte de rôle faible** — jamais `import('/src/...')` en console (2ᵉ instance → écrit dans le vrai KV) |
| **La réalité de l'écran** | un test ne voit pas un débordement mobile ni un contraste | Parcours navigateur par profil, console et réseau à zéro erreur |
| **Le rendu des PDF** | le gabarit se juge à l'œil contre la Vorlage | Comparaison visuelle avec `docs/vorlagen/Vorlage_Nachweis_leer.pdf` |

---

## 5. Volume, ordre et critères d'arrêt

**Volume estimé** : ~438 tests nouveaux, 12 fichiers. Le banc passerait de
2 760 à ~3 200.

**Ordre d'exécution** — du plus structurant au plus fin, pour que les
corrections profitent aux axes suivants :

```
1 · Cloche (62 émissions)        ← le canal le plus large
2 · Magasin partagé              ← les conflits d'écriture
7 · Profils & escalade           ← les cloisons
10 · Synchronisation             ← la concurrence
3 · Invalidations                ← la propagation
4 · Coûts · 5 · Cascade · 6 · Verlauf
9 · Mitarbeiter                  ← le centre, une fois les canaux sûrs
8 · Chaînes bout-en-bout         ← l'intégration
11 · Démo · 12 · Trous connus    ← la clôture
```

**Critères d'arrêt** — la campagne est finie quand :

- les ~3 200 tests sont verts, `npm run lint` et `npm run build` compris ;
- les 5 sondes de l'axe 12 sont passées de rouge à verte, ou ont reçu une
  décision explicite de le propriétaire pour rester ouvertes ;
- chaque défaut trouvé est corrigé **et** re-testé, avec sa trace écrite ;
- l'audit séparé du §4 a rendu son verdict sur l'autorisation serveur.

---

## 6. Au signal

À ton « go », j'exécute dans l'ordre du §5, axe par axe : j'écris les tests, je
les fais tourner, je corrige ce qui tombe, je relance la suite complète, et je
te rends compte à la fin de chaque axe — sans m'arrêter entre eux.

Si tu veux resserrer le périmètre (par exemple : seulement les axes 1, 2, 7 et
12 — les canaux et les trous), dis-le et j'ajuste le plan avant de commencer.

---
*Conçu le 06.08.2026 sur la branche `v2-socle`. Aucun test écrit, aucun code
modifié à ce stade.*
