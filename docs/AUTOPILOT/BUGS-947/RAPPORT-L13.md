# BUGS-947 · RAPPORT DU LOT L13 — statistiques, hébergement, projets, notation

**Branche** : `bugs947/l13-statistik-unterkunft`, sur `origin/bugs947/base`
(= `76b259d1c` + les commits de documentation ; les numéros de ligne du
classeur sont donc exacts, et chaque texte a été relu avant d'être touché).

## Le compte

| | |
|---|---|
| Défauts du lot | **65** (62 du tableau + R1-16, R1-17, R1-20 de l'annexe B) |
| Défauts de la partie C reroutés à L13 | **5** (JOSAN-V2-L01, L09, L10, L16, L17) |
| **Total traité** | **70** |
| CORRIGÉ | **70** |
| REJETÉ | 0 |
| NON FAIT | 0 |

**Bancs** : 15 fichiers neufs sous `src/__tests__/bugs947/l13/`, **221 cas**.

**LE BALAYAGE DE CONTRÔLE, ET UNE SUR-PROMESSE CORRIGÉE.** Ce rapport
affirmait d'abord que « chaque correction HIGH et MEDIUM est mesurée sur le
code d'AVANT ». Je l'ai **vérifié** en remplaçant **mes trente fichiers
source** par leurs versions de `origin/bugs947/base` et en relançant toute la
suite du lot d'un coup. Résultat : **96 cas rouges**, couvrant **48 défauts sur
70** — et **sept MEDIUM ne rougissaient pas du tout** : S184-1, S188-7, S188-8,
S189-2, S189-3, S190-3, S190-4. Les sept vivent dans un `useMemo` ou un
gestionnaire de JSX que rien n'exporte : je les avais corrigés **sans les
mesurer**, et la phrase les couvrait quand même. **La promesse était fausse.**
Elle est tenue depuis : `S184-S190-ecrans.test.js`, **16 cas**, dont **10
rouges sur la base**, au moins un par défaut — chacun en deux mesures, le
TEXTE de la source (elle pince la forme corrigée et refuse l'ancienne, la
méthode que la maison emploie déjà pour les chemins qu'aucun export ne
traverse) et la RÈGLE rejouée à côté sur des nombres.

**CE QUI RESTE SANS ROUGE, NOMMÉ.** **Quatorze** LOW n'ont pas de cas rouge :
S179-1, S179-3, S184-2, S184-5, S184-6, S184-7, S184-8, S188-6, S191-4,
S191-6, S192-3, S198-2, S198-3, S198-7. Ce sont des gestes de rendu et
d'ordre d'exécution — un `catch` ajouté, un drapeau remis à zéro, un `await`
posé, une couleur de jeton — dont le fait tient dans quelques lignes de JSX
sans point d'entrée. **Je ne le cache pas et je ne l'habille pas** : ils sont
vérifiés par lecture et par les suites des modules, qui restent vertes, pas
par un cas qui rougit. C'est la limite honnête de ce lot.

Le compte se referme : 48 défauts rouges au balayage, **+8** par le banc neuf
(les sept MEDIUM, plus S189-8 que le balayage avait aussi laissé passer) =
**56 défauts sur 70 mesurés sur le code d'avant**, et quatorze nommés
ci-dessus. Pour ces cinquante-six, les cas visés rougissent bien sur
la base — les comptes sont donnés défaut par défaut ci-dessous.

**Suites des modules touchés, toutes vertes** (`TZ=Europe/Berlin`) :
statistik 55 fichiers / 728 cas · unterkunft 78 / 1067 · projekte + notation
40 / 571 · lot L13 15 / 221.

**Lint** : `npx eslint src/modules/statistik src/modules/unterkunft
src/modules/projekte src/modules/notation src/__tests__/bugs947/l13` → **0**.
La base portait **2 erreurs** dans mon périmètre, les deux
`react-hooks/purity` dans `notation/components/StellungnahmeBereich.jsx`
(`neueObjRufKlef` construit au rendu) ; la coordination me les a attribuées,
elles sont réparées dans `c1652930e`.

**Aucun banc rouge sur la base** dans mes quatre modules : les quatre suites
ont été relancées sur `origin/bugs947/base` avant de commencer, et elles
étaient vertes. Rien à réparer de ce côté.

## À ROUTER — ce qu'il faut toucher hors de mon périmètre

1. **`src/lib/format.js` — unifier `zahlAusDe`.** Trois modules avaient besoin
   d'un vrai analyseur de nombre allemand et `src/lib/format.js` est hors
   périmètre : le même corps est donc écrit **trois fois**, dans
   `statistik/wirtschaft.js`, `unterkunft/logic.js` et `projekte/logic.js`.
   Chacun porte un commentaire qui le dit. La maison n'a qu'un seul endroit
   pour cela : `format.js`, à côté de `euro` et `namensSchluessel`. Trois
   copies d'une règle finissent par diverger — c'est le piège du n°319.
   *Le lot qui tient `src/lib/**` devrait les remplacer par un export unique,
   et garder ce nom-là : voir le point 4 ci-dessous.*

   > **FAIT — la fenêtre de bureau a tranché que ce serait L13, avec un
   > *critère* de nom et pas un nom imposé : « le nom dit ce que la valeur
   > EST, et il ne collisionne pas ».** Les deux contraintes étaient déjà
   > mesurées, et elles donnent `zahlAusDe` : la fonction **lit** une
   > écriture allemande vers un nombre (elle ne formate pas), et `zahlDe`
   > est **déjà pris** par un const privé de
   > `kraftstoff/verbrauchSchaetzung.js` qui fait l'**inverse** — piège n°3,
   > et deux fonctions de sens opposé sous un même nom ne font crier aucun
   > banc. **Une seule définition dans tout le dépôt** (`src/lib/format.js`),
   > **six importeurs** qui vont la chercher à sa source (les 3 modules et
   > les 3 écrans), **zéro copie survivante**, comportement inchangé au
   > centime. L'histoire et le pourquoi du nom déménagent avec elle, et
   > chaque module garde un pointeur qui dit où la lecture est partie.
   > · banc `l13/UNIFICATION-zahlAusDe.test.js`, 11 cas.
   >
   > **Et cette correction a fait tomber un de mes propres bancs — ma loi
   > appliquée à moi.** Le cas ③ de `S184-6-marque-du-suivi.test.js` lisait
   > l'échappement de l'euro **dans les trois copies** ; les copies ayant
   > disparu, il rougissait **sur une correction qui avait réussi**. C'est
   > exactement la loi de L10. Il mesure maintenant la même exigence là où
   > elle vit, **plus** l'absence de toute copie survivante : le constat est
   > plus fort qu'avant, pas plus faible.
   >
   > *Réserve que je signale plutôt que de la taire : `src/lib/format.js`
   > n'est pas mon périmètre d'origine — cette pose m'a été assignée par la
   > fenêtre via la coordination. Si le lot qui tient `src/lib/**` a touché
   > le même fichier, le conflit est à la fusion, et la version à garder est
   > celle qui ne laisse qu'une définition.*

2. **`src/modules/dokumentation/repository.js` L760-761 — un argument qui
   tombe.** Second appelant de production d'`abgeleiteteKosten`. Il charge
   `state:unterkunft_zuordnungen` et `state:unterkunft_vertraege`, mais **pas
   `state:unterkunft_zahlungen`**, et ne passe donc pas `unterkunftZahlungen`.
   Conséquence mesurée par lecture : les deux corrections de l'annexe B
   n'atteignent PAS le rapport de rentabilité de la Dokumentation — le loyer
   d'une maison supprimée (R1-16) et les positions « bezahlt » (R1-20) y
   restent invisibles, alors qu'ils apparaissent maintenant partout ailleurs.

   > **CORRIGÉ APRÈS COUP — cette phrase était à moitié fausse, et c'est L08
   > qui l'a prouvé en mesurant.** R1-16 **atteignait déjà cet écran** : la
   > maison supprimée est portée par `unterkunftVertraege`, que ce point
   > d'appel chargeait et passait depuis toujours (`verwaist` se construit
   > depuis les Verträge). Ce qui manquait est **l'Ist, et lui seul** —
   > 743 € sur 2243. Refait chez moi dans le producteur plutôt que cru :
   > 3 positions / 1500 € sans la clé, 5 / 2243 avec, **0 perdue**, et les
   > deux positions neuves sont bien `unterkunft:ist:h-viv:2026-04` et
   > `unterkunft:ist:h-sup-zahlung:2026-04` — la seconde étant une maison
   > supprimée **sans contrat**, que rien d'autre que son argent ne connaît.
   > Le trou était donc réel et valait les deux lignes, mais **il n'avait pas
   > la forme que j'ai annoncée**, et ma qualification « constat prioritaire à
   > moitié réparé » ne valait pas pour la part contrats. · banc
   > `l13/R1-16-R1-20-ecran-dokumentation.test.js`, 12 cas.
   Le correctif tient en deux mots : ajouter
   `sGet("state:unterkunft_zahlungen", {})` au `Promise.all` et
   `unterkunftZahlungen: leer(ukZahl && ukZahl.zahlungen)` à l'appel —
   **et la forme compte** : le magasin est un objet `{ zahlungen: [...] }`,
   donc un tableau passé brut serait éternellement vide (relevé par L08, et
   gardé par un cas du banc ci-dessus).
   *Trouvé grâce au piège n°1 remonté par L06 : quand une porte gagne un
   argument, il faut le suivre sur TOUT son chemin.*

3. **Deux libellés allemands sans clé i18n.** `projekte/components/
   ProjekteBereich.jsx` (les deux toasts de `schonVorhanden`) et
   `unterkunft/components/UnterkunftZuordnungen.jsx` (le refus du champ vide,
   S197-4) passent par `tt()` avec un texte littéral, parce que **seul le lot
   L02 touche `src/i18n.js`**. `tt()` rend le littéral : rien n'est cassé,
   mais ces trois phrases ne sont pas traduisibles.
   *À reprendre par L02 : « Dieser Nachtrag wurde gerade erfasst. », « Dieses
   Projekt wurde gerade angelegt. », « Bitte eine Zahl eintragen — ein leeres
   Feld ändert nichts. »*

4. **Deux noms déjà pris, trouvés en cherchant dans tout le dépôt** (règle
   remontée par la coordination après le lot L10 : un nom déjà pris est un
   piège **muet**, pas une erreur de compilation). Les deux sont **réparés
   chez moi**, il n'y a rien à router — c'est consigné pour que personne ne
   réintroduise la collision :
   * `zahlDe` était **déjà pris** par un `const zahlDe` privé de
     `src/modules/kraftstoff/verbrauchSchaetzung.js` qui fait l'**inverse**
     (un nombre vers « 12,3 »). Deux fonctions de sens opposé sous le même
     nom : mon analyseur s'appelle donc **`zahlAusDe`** (« la valeur AUS un
     texte allemand »), dans les trois copies.
   * `monateZwischen` était **déjà pris** par un `function monateZwischen`
     privé de `src/lib/lnw.js`, qui prend deux `Date` et rend « MM/AAAA »
     là où la mienne prend deux jours ISO et rend « AAAA-MM ». Autre type
     d'entrée **et** autre format de sortie : la mienne s'appelle
     **`monatsSpanne`**.
   * Vérifié aussi, sans collision : `monatsEnde`, `periodenUeberlappen`,
     `notenMonateFrei`, `maSchluessel` (ce dernier existe en export dans
     `src/lib/stammdatenZeilen.js` avec un autre sens, mais le mien est
     privé à `unterkunft/logic.js` et ce fichier n'importe rien de là-bas).

## Bancs existants modifiés, et pourquoi

Quatre bancs de la maison mesuraient le comportement d'AVANT. Aucun n'a été
affaibli ; chaque modification porte sa justification dans le fichier.

| Banc | Ce qui a changé, et la preuve que rien n'est perdu |
|---|---|
| `unterkunft/__tests__/n319-ein-zusaetzliches-leerzeichen-loeschte-den-mann.test.js` cas ⑮ | Le cas affirmait, comme témoin de contraste, que « personne ne voit rien ». S198-5 a réparé l'aval : le double loyer est maintenant visible. Le cas réécrit **mesure explicitement** que l'ancien prédicat ne résout toujours rien (`resoudre(..., ANCIEN) === null`) — le différentiel du n°319 sur la *résolution* reste donc gardé ici, et il l'est aussi par ses frères ⑫ et ⑬. |
| `unterkunft/__tests__/w269-das-bett-einer-anderen-baustelle.test.js` | Un motif de texte pinçait `bettFuerBaustelle(…, tage[0] || tag, …)` — la forme qui **était** le défaut S199-1. Le motif pince maintenant le premier, le deuxième et le **quatrième** argument (le seul fait que la mesure gardait : le lit se demande AVEC sa Baustelle) et laisse le jour libre. Le refus de l'appel nu (`not.toMatch(/maUnterkunftAm\(/)`) est intact, et le sondage de chaque jour est mesuré sur le comportement par `l13/S199-pruefung.test.js`. |
| `statistik/__tests__/entscheidungen.test.js` | Deux cas chiffraient une Wirkung depuis « Vorgeschlagen », ce que S191-2 refuse désormais. Un `umgesetzt()` fait parcourir le vrai cycle avant de mesurer : **l'arithmétique mesurée est identique**, seul l'état de départ est devenu légitime. Des cas neufs mesurent le refus depuis chaque statut non mis en œuvre. |
| `statistik/__tests__/agenten-bau-statistik-revidierbar.test.js` | Même cause, même remède, même preuve. |

---

## ① LES QUATRE CONSTATS PRIORITAIRES — les chiffres passés ne bougent plus

Traités d'abord, parce qu'ils **effacent des chiffres déjà écrits**.

| Id | Verdict | Commit | Ce qui se passait, et ce qui se passe |
|---|---|---|---|
| **R1-16** | CORRIGÉ | `72cc3ac43` | Supprimer une maison effaçait son loyer des coûts, alors que ses contrats et ses paiements restaient. `kostenAusUnterkunft` ne bouclait que sur les fiches EXISTANTES. Un passage « orphelins » construit maintenant une maison-témoin (`gelöscht · <partenaire>`) pour tout `unterkunftId` qui porte un contrat ou une échéance sans fiche : **le contrat fait le prix** (règle n°100), et les mois de vie se lisent du contrat, pas de la fiche disparue. *Un soft-delete aurait fait réapparaître la maison sur tous les écrans du parc — hors périmètre, et faux.* · banc `l13/R1-16.test.js`, 4 cas, tous rouges sur la base. |
| **R1-17** | CORRIGÉ | `72cc3ac43` | La cascade de `loeschen` laissait des `unterkunft_entscheidungen` orphelines, qui nommaient une maison inexistante. Elles sont désormais **marquées, jamais effacées** (`unterkunftEntfernt`, `unterkunftEntferntAm`, et le nom de la maison recopié pour que la décision reste lisible) : une décision est une trace, on ne la réécrit pas. · banc `l13/R1-17.test.js`, 4 cas. |
| **R1-20** | CORRIGÉ | `72cc3ac43` | Les statistiques ne lisaient jamais `unterkunft_zahlungen` : un loyer réellement payé n'existait pas dans les coûts si le Soll était muet. Le flux est branché (`hooks.js` → `abgeleiteteKosten` → `kostenAusUnterkunft`) et une position « bezahlt » est émise **seulement là où le Soll ne dit rien** — l'invariant tient : *« le suivi des paiements est un autre regard sur la même somme, jamais une deuxième position »*. · banc `l13/R1-20.test.js`, 7 cas. |
| **JOSAN-V2-L09** | CORRIGÉ | `72cc3ac43` | `rechnungZeitraumSetzen` annonçait les deux sens dans son commentaire et ne gardait que la période NEUVE : re-dater une facture **hors** d'un mois clos passait la porte, et le CA du mois payé baissait après la paie. La garde se pose maintenant sur les deux bornes de l'ancienne période aussi — comme le fait déjà sa sœur `rechnungZeitraumZuruecksetzen`. **Vérifié que la garde PEUT jouer** : `vorher` est fourni par l'écran aux deux appels (`StatistikBereich.jsx` L774 et L796) et sert déjà au refus « il faut un motif ». · banc `l13/JOSAN-V2-L09.test.js`, 6 cas, le refus sur l'ancienne borne rouge sur la base. |

## ② LES CINQ C-SUR DE LA PARTIE C, reroutés depuis L14

Le classeur préfixait `src/` aveuglément ; la partie C cite ses chemins sans
`src/modules/`, donc `statistik/logic.js` est devenu `src/statistik/logic.js`
et n'a correspondu à aucun périmètre. Ils sont bien à L13.

| Id | Prio | Verdict | Commit | Ce qui se passait |
|---|---|---|---|---|
| **JOSAN-V2-L01** | P1 | CORRIGÉ | `fbf25c2f4` | Un coût mensuel daté du 29, 30 ou 31 débordait : `new Date(y, m, 31)` ne refuse pas un jour inexistant, il le reporte. Février n'avait **rien**, mars était compté **deux fois**. Le jour se plafonne désormais au dernier du mois, puis revient. · 8 cas |
| **JOSAN-V2-L09** | P1 | CORRIGÉ | `72cc3ac43` | *(voir ① ci-dessus)* |
| **JOSAN-V2-L10** | P1 | CORRIGÉ | `fbf25c2f4` | Retirer le PREMIER jour d'un séjour OUVERT supprimait tout le séjour : `if (!b.bis || b.bis === datum)` tenait un séjour sans fin pour un séjour d'un jour. Le séjour repart maintenant au lendemain ; un séjour d'un seul jour disparaît toujours, et c'est juste. · 3 cas |
| **JOSAN-V2-L16** | P3 | CORRIGÉ | `fbf25c2f4` | Les Nachträge en `pruefung` n'étaient pas comptés ouverts, alors que le circuit du §9.3 place `pruefung` AVANT `eingereicht`. · 3 cas |
| **JOSAN-V2-L17** | P3 | CORRIGÉ | `fbf25c2f4` | La navigation mois par mois sautait février ou ne bougeait pas : `setMonth` déborde depuis un 31. `setDate(1)` est posé avant le pas de mois **et** avant le pas d'année (le 29 février a le même piège). · 4 cas |

Banc commun : `l13/C-SUR-routes.test.js`, 18 cas.

## ③ LES DEUX HIGH

| Id | Verdict | Commit | Ce qui se passait |
|---|---|---|---|
| **S189-4** | CORRIGÉ | `72cc3ac43` | `abschlussBild` lisait un nombre allemand avec `+String(x).replace(",", ".")` : « 1.150,50 » **et** « 1150,50 » rendaient tous deux `NaN`, puis `0` par un `\|\| 0` — et ce zéro était **enregistré comme une mesure**. Un vrai analyseur (`zahlAusDe`) décide par la virgule, rend `null` sur un non-nombre, et **le NaN est refusé avant l'écriture** : le bouton reste désactivé tant que la valeur ne se lit pas. *Une absence et un zéro ne disent pas la même chose.* · banc `l13/S189-4.test.js`, 10 cas |
| **S199-2** | CORRIGÉ | `72cc3ac43` | Une lecture PARTIELLE des prémisses (carnet d'adresses, Mitarbeiter ou matrice des distances manquants) faisait tomber chaque dossier sur `angaben_fehlen`, donc aucun cas n'était choisi, donc la boucle du retrait effaçait **tous** les candidats automatiques avec le motif « der Einsatz ist weg ». Le chantier était là ; c'est la lecture qui avait raté. Prémisses incomplètes : le tour peut encore inscrire, il ne retire plus rien. `tragfaehig` n'est pas touché (d'autres le lisent) — le silence porte sur le seul geste destructeur. · banc `l13/S199-2.test.js`, 6 cas |

## ④ LES 31 MEDIUM

| Id | Verdict | Commit | Ce qui se passait |
|---|---|---|---|
| S179-6 | CORRIGÉ | `c1652930e` | Trois portes de la notation réécrivaient une note dans un mois **clos** (retrait de bewertung, décision de faute, suppression d'une prise de position) : la paie était faite. Un `notenMonateFrei` relit les mois de tous les événements touchés et refuse. |
| S184-1 | CORRIGÉ | `0f8a583ef` | « aucun document » et « pas encore lu » se disaient de la même façon ; `dokumentes === null` rend maintenant `null`, pas une liste vide. |
| S185-2 | CORRIGÉ | `0f8a583ef` | Une quantité de matériel illisible comptait **1** par défaut ; elle se lit avec `zahlAusDe`, et seule une absence vaut 1. |
| S185-3 | CORRIGÉ | `0f8a583ef` | Un Soll écrit « 8,5 » ne déclenchait aucune créance (comparaison sur une chaîne) ; il se lit avec `zahlAusDe`. |
| S185-7 | CORRIGÉ | `0f8a583ef` | Un double-clic créait deux projets. Fenêtre de 10 s sur `angelegt`, et la seconde écriture rend `{…, schonVorhanden: true}`. |
| S186-6 | CORRIGÉ | `0f8a583ef` | Même défaut sur `nachtragErfassen`, même remède, sur le `ts` de l'avenant. |
| S186-7 | CORRIGÉ | `0f8a583ef` | Et la déduplication ne pouvait pas être « éternelle » : la fenêtre est bornée, un vrai second avenant du même montant passe. |
| S188-7 | CORRIGÉ | `804156e69` | L'écran Wirtschaft regardait **deux chantiers à la fois** : le sélecteur et la ligne active divergeaient. Un seul `selEff` sert partout (doublon, série, befunde, formulaire). |
| S188-8 | CORRIGÉ | `804156e69` | Même cause aux cinq autres points d'usage de la même ligne. |
| S189-1 | CORRIGÉ | `804156e69` | Un dénominateur absent faisait un ratio `NaN` affiché ; il vaut 0, et la dépendance inutile du `useMemo` est partie avec. |
| S189-2 | CORRIGÉ | `804156e69` | La série `erloes_fakturiert` lisait un seul champ ; elle lit `netto ?? betrag ?? offen`, et `erloes_eingegangen` s'ajoute depuis `eingNetto`. |
| S189-3 | CORRIGÉ | `804156e69` | Le mois d'une mesure se prenait sur l'ancre du résultat, pas sur le jour de Berlin : `berlinTag(anker)` d'abord, l'ancre en repli. |
| S189-5 | CORRIGÉ | `804156e69` | Le facteur de période était **arrondi** avant d'être appliqué ; `12/52` et `1/30` restent entiers de précision. |
| S189-6 | CORRIGÉ | `804156e69` | Même cause, autre branche de la même expression. |
| S190-2 | CORRIGÉ | `72cc3ac43` + `804156e69` | Trois saisies du cockpit lisaient un nombre allemand à la main ; elles passent par `zahlAusDe` (l'analyseur est né en `72cc3ac43`, les appels ont suivi). |
| S190-3 | CORRIGÉ | `804156e69` | Idem, deuxième saisie. |
| S190-4 | CORRIGÉ | `804156e69` | Idem, troisième saisie. |
| S191-2 | CORRIGÉ | `804156e69` | Une Wirkung se chiffrait sur une décision **« Vorgeschlagen »** — une mesure d'effet avant que l'effet ait eu lieu. Elle n'est acceptée que depuis les quatre statuts où quelque chose s'est passé. |
| S191-3 | CORRIGÉ | `804156e69` | Et les signes : un gain de coût et un gain de recette ne peuvent pas être de signe arbitraire ; ils sont vérifiés. |
| S191-5 | CORRIGÉ | `804156e69` | Une prime d'assurance annuelle tombait **en un seul mois**. Elle se répartit sur les mois couverts, le dernier portant le reste en centimes ; un seul mois couvert garde l'ancien id, donc aucun historique ne bouge. |
| S192-5 | CORRIGÉ | `804156e69` | `projektZeitraeume` **écrasait** une période quand deux projets partageaient une clé ; elles fusionnent (`Math.max` sur les jours, un compte de projets, `mehrdeutig: true`). |
| S196-3 | CORRIGÉ | `a7354b8b1` | `zahlOderNull` de l'écran de décision avait la même lecture fautive que S189-4 ; elle délègue à `zahlAusDe`. |
| S196-4 | CORRIGÉ | `a7354b8b1` | Le `preisJeNacht` du dossier chiffrait **sans** dire si la Schicht est de nuit, ni la veille, ni le lendemain : une nuit de trop ou de moins sur chaque prix. Les quatre faits sont passés à `naechteRechnen`. |
| S197-6 | CORRIGÉ | `fbf25c2f4` | `fahrtenProWoche` partait tel quel comme **nombre de trajets du séjour** : cinq par semaine sur trois semaines ne faisaient que cinq. Les semaines entières comptent (`ceil(jours/7)`), plafonnées à un aller-retour par jour planifié. *La variante « × jours / 7 » du classeur rendait 4 sur une mission de 5 jours là où le banc ㉔ mesure 5 : écartée au profit de l'alternative, sans toucher au banc.* |
| S197-8 | CORRIGÉ | `fbf25c2f4` + `0d2f17491` | `Number("")` vaut 0 et 0 est fini : un coût réel laissé **vide** devenait un logement gratuit, l'économie réelle gonflait du prix du séjour, et la ligne affirmait tenir ce chiffre du terrain. *Resserré ensuite : `Number("   ")` vaut 0 aussi — mon premier jet ne comparait qu'à la chaîne vide, et **mon propre banc l'a trouvé**. Les blancs se coupent avant de juger.* |
| S198-1 | CORRIGÉ | `a7354b8b1` | Le Soll d'un mois se sondait au **seul 15**. Un bail qui commence le 20 ou finit le 10 n'est actif aucun 15 de ce mois : son loyer disparaissait, alors que les échéances du plan le réclamaient. Le mois se sonde au 15, puis au 1er, puis à son dernier jour (`monatsEnde`, calculé par le jour 0 du mois suivant, à midi). |
| S198-4 | CORRIGÉ | `a7354b8b1` | Le repli du terme triait par `von` **décroissant** : une maison dont le bail A finissait en août et dont le bail B commence en novembre annonçait, le 15 septembre, « Vertrag endet 2026-12-31 », et « abgelaufen » ne se disait jamais. Le repli prend le dernier bail **commencé** ; un bail à venir ne sert que s'il n'y a rien derrière. |
| S198-5 | CORRIGÉ | `a7354b8b1` | Le double loyer groupait par `maId` **sinon** le nom : la donnée mixte de production (l'import pose des comptes, l'écran des noms) tombait dans deux groupes et n'était pas vue. Le nom résout vers un compte connu du parc, sinon le nom normalisé groupe. *Le champ `ma` rendu reste ce qu'il a toujours été — la clé technique ne sort pas.* |
| S199-1 | CORRIGÉ | `0d2f17491` | Le lit se sondait au **premier jour** et cette réponse valait pour tout le séjour, dans les deux sens : deux nuits payées en trop, ou « Unterkunft vorhanden » sur un homme qui dort dehors jeudi et vendredi. Chaque jour est sondé ; une couverture partielle laisse la question ouverte et **se dit** (`tageOhneBett`). |
| S199-3 | CORRIGÉ | `0d2f17491` | La clé d'un candidat est nom\|chantier\|**premier jour** : le plan décale son premier jour, la clé change, et le candidat qu'une main avait écarté revenait — à chaque décalage. Un retrait **humain** dont la période chevauche la nouvelle vaut le même candidat. Les retraits de la machine gardent leur comportement d'avant : « le cas a disparu du plan » n'est pas « on n'en veut pas ». |
| S199-4 | CORRIGÉ | `0d2f17491` | Un dossier tombé en `angaben_fehlen` n'entrait ni dans `gewaehlt` ni dans `durchRegel` : la boucle du retrait en tirait « plus au plan » et effaçait le candidat automatique, alors que l'Einsatz était toujours planifié. Puis les données revenaient et il était réinscrit — une ligne qui disparaît et revient sans qu'aucun fait ait bougé. |

## ⑤ LES 29 LOW

| Id | Verdict | Commit | Ce qui se passait |
|---|---|---|---|
| S179-1 | CORRIGÉ | `c1652930e` | Le champ se vidait **avant** la fin de l'enregistrement : une panne perdait le texte. Le handler rend `true`/`false`, et l'appelant attend. |
| S179-3 | CORRIGÉ | `c1652930e` | Six autres points du même écran fermaient ou vidaient sans attendre. |
| S179-8 | CORRIGÉ | `c1652930e` | `bewertungZuruecknehmen` ne pouvait pas viser un événement précis ; `ereignisId` est optionnel et ne change rien aux appels d'hier. |
| S184-2 | CORRIGÉ | `0f8a583ef` | Une sonde d'audit était réutilisée d'un paquet au suivant ; elle est fraîche à chaque préparation. |
| S184-5 | CORRIGÉ | `0f8a583ef` | Une couleur `"gruen"` n'existe pas dans la palette : `"green"`. |
| S184-6 | CORRIGÉ | `0f8a583ef` | Un refus laissait le drapeau de suivi posé, donc le geste suivant était ignoré ; il est remis à zéro sur refus **et** dans le `.catch`. |
| S184-7 | CORRIGÉ | `0f8a583ef` | Le choix d'étendue ne savait pas quel jour venait d'être basculé ; un `letzterTag` le porte. |
| S184-8 | CORRIGÉ | `0f8a583ef` | `freigabeTat` n'avait pas de `catch` : une panne restait muette à l'écran. |
| S185-5 | CORRIGÉ | `0f8a583ef` | Le jour se prenait sur l'horloge du navigateur ; il se prend sur **Europe/Berlin** (`berlinTag`, via `Intl` — jamais un décalage écrit à la main : l'heure d'été bouge). |
| S188-6 | CORRIGÉ | `804156e69` | Une action de masse s'arrêtait au premier refus et le toast ne disait rien ; chaque élément a son `try/catch`, et le compte rendu nomme repris / bloqués / en panne. |
| S189-8 | CORRIGÉ | `804156e69` | Les quatre seuils se sauvaient vides ou dans le mauvais ordre ; ils sont validés (et orange > vert refusé). |
| S190-7 | CORRIGÉ | `804156e69` | Un domaine ou une confiance inconnus se perdaient ; ils retombent sur « sonstiges » / « mittel ». |
| S190-8 | CORRIGÉ | `804156e69` | L'avis de correction n'allait qu'à un seul destinataire ; il va à l'ensemble des concernés. |
| S191-1 | CORRIGÉ | `804156e69` | …avec un id **déterministe** par destinataire : rejouer le geste remplace l'avis au lieu d'en ajouter un (règle 19). |
| S191-4 | CORRIGÉ | `804156e69` | Un `erreicht` chiffré sans motif passait ; le motif est exigé dès qu'un chiffre est posé. |
| S191-6 | CORRIGÉ | `804156e69` | La part égale se divisait par **toutes** les lignes, inactives comprises : chacune recevait moins que sa part. Seules les lignes actives (des jours ou une quantité) comptent. |
| S192-1 | CORRIGÉ | `804156e69` | Une ligne qui coûte sans aucune recette ne se signalait pas ; `erloesFehlt` le dit, et la somme le compte. |
| S192-3 | CORRIGÉ | `804156e69` | `seedeDemoStatistik` écrivait **sans attendre** : la graine pouvait manquer à la lecture suivante. |
| S192-4 | CORRIGÉ | `804156e69` | Un tri de mouvements comparait des dates par soustraction de chaînes ; il compare les horodatages. |
| S197-1 | CORRIGÉ | `0d2f17491` | `+regeln.vertragWarnTage \|\| 60` rallumait la fenêtre la **plus large** sur le 0 que la chefin pose pour éteindre l'avertissement. Le défaut ne se prend plus que sur une absence ou un illisible. |
| S197-3 | CORRIGÉ | `0d2f17491` | Les deux nombres et le ⏹ de la ligne des Zuordnungen s'offraient à **tous les rôles**, pendant que le « wieder öffnen » d'à côté était déjà derrière la porte : un chef de chantier posait un chiffre et ne lisait qu'un refus. Les nombres restent lisibles, ils ne sont plus modifiables. |
| S197-4 | CORRIGÉ | `0d2f17491` | Un champ vidé donnait `+"" = 0` : le besoin d'une Baustelle s'éteignait sur une tabulation, avec un toast « angepasst ✓ » pour le confirmer. Le vide se refuse et **se dit** ; le zéro voulu passe. |
| S198-2 | CORRIGÉ | `a7354b8b1` | Un nom de lit se comparait à la casse près ; la comparaison est insensible, comme partout ailleurs. |
| S198-3 | CORRIGÉ | `a7354b8b1` | Le contrôle du montant d'une échéance lisait un nombre allemand à la main ; il passe par `zahlAusDe`. |
| S198-7 | CORRIGÉ | `fbf25c2f4` | La disponibilité ne se lisait qu'à **une** date : un logement « Beendet » entre-temps restait disponible. Les trois dates qui comptent (aujourd'hui, le début, la fin) sont lues, et la première qui ferme ferme. |
| S199-6 | CORRIGÉ | `0d2f17491` | `belegen` ne pesait que la présence de `von` : un séjour du 10 au 5 s'écrivait, comptait **zéro nuit** (donc zéro loyer, zéro Tankgeld), n'entrait dans aucune collision de lit, et restait à l'écran comme un séjour vrai. Les bornes égales restent permises — c'est un séjour d'un seul jour. |
| S199-8 | CORRIGÉ | `0d2f17491` | Un Tank dit mais illisible (0, négatif, « k.A. ») sortait avec le motif « keine_tage » : l'écran annonçait « aucun jour planifié » alors que c'était le **prix** qui manquait, et l'homme cherchait au mauvais endroit. |
| S200-1 | CORRIGÉ | `0d2f17491` | Sans plan chargé, « X Tage in Folge » comptait les jours **demandés**, trous compris : lundi-mercredi-vendredi devenait « 3 jours d'affilée », et sept jours épars « von Montag bis Sonntag ». Le repli prend le bloc contigu du jour jugé, comme la branche du plan juste au-dessus ; `tageBasis` garde la semaine entière par son `Math.max`, donc le signal ne faiblit pas. |
| S200-2 | CORRIGÉ | `0d2f17491` | `verbundeBilden` groupait sur `clean(nom)` pendant que `verbundVon` cherchait avec `gleicherName` : « Hans Müller » et « hans müller » faisaient deux paquets d'un chantier chacun, donc aucun Verbund, donc le Tank du séjour entier restait invisible — ce que ce fichier existe précisément pour voir. Les deux moitiés disent enfin la même chose. |

---

## Ce qui n'a pas pu être vérifié

* **La base Supabase de production n'a pas été touchée** (interdit, et aucun
  besoin : tout se mesure sur le magasin mémoire `MEM` + `setDemo(true)`).
  Les constats cités comme « mesurés à l'écran » dans les commentaires
  d'origine du code sont repris tels quels, sans nouvelle sonde.
* **La suite complète n'a pas été lancée** (consigne) : seuls le lot L13 et
  les quatre modules du périmètre. Un effet de bord dans un module tiers qui
  importe `statistik/sammler.js` ou `unterkunft/logic.js` ne serait donc pas
  vu ici — exception faite du point ② de la section « À ROUTER », trouvé par
  lecture des appelants.
* **Les suites `unterkunft` et `statistik` ont dû être lancées par lots**
  (`--maxWorkers=1`, `--max-old-space-size=3072`) : le conteneur a tué le
  processus une fois sur la suite entière. Tous les fichiers ont été
  couverts, en deux lots pour `unterkunft`.
* **Aucun plafond, aucun seuil, aucun banc n'a été levé** pour faire passer
  quoi que ce soit. *Les digues de la maison ne montent jamais.*

---

## ADDENDUM — les deux bancs tombés à la fusion

Deux bancs de `src/modules/unterkunft/__tests__/` étaient **verts sur la base
et verts sur ma branche seule**, et sont tombés à l'intégration. Les deux ont
été instruits ; **aucun des deux ne vient de mes corrections**, et aucun n'a
été fait taire.

### ① `k345-der-demo-samen-doppelt-nichts.test.js` — « une demande au-dessus du budget doit se voir » : `expected +0 to be 1`

**La question posée : la demande n'est plus créée, ou n'est plus comptée ?**
Réponse : **elle est créée, et elle n'est plus comptée** — la variante muette,
la pire des deux.

La preuve, et elle est reproductible. Le fait gardé passe par six maillons,
dont cinq appartiennent à kraftstoff. Le maillon qui casse est le **jour** de
la demande :

* le semis pose la demande avec `schichtId: null` et
  `createdAt: ${paarB.von}T08:00:00.000Z` (`src/lib/demo/unterkunftPruefung.demodata.js`) ;
* faute de Schicht, `tankTagIso` ne peut lire le jour **que** de `createdAt` ;
* `missionTank` n'additionne que les demandes dont ce jour tombe dans
  `[von, bis]` de la décision ;
* `kraftstoffRepository.einreichen` écrit aujourd'hui
  `{ createdAt: new Date().toISOString(), ...anfrage }` — le spread **après**,
  donc le `createdAt` de l'appelant gagne (`src/modules/kraftstoff/repository.js`
  ~L567-569).

**J'ai simulé l'inversion de ces deux lignes** (le changement le plus naturel
du monde : *l'horloge de la maison décide d'un horodatage, pas l'appelant*) et
j'obtiens **le message d'erreur à l'identique**, `expected +0 to be 1`, avec
**ce seul cas rouge** — le cas voisin qui mesure `[45, 180]` et le statut
`angenommen` reste vert, exactement comme à la fusion. Le `createdAt` devient
le jour du jour, tombe hors de la période de la décision, `missionTank` somme
**0**, et 0 n'est pas un dépassement : le dossier se tait.

**Ce n'est pas mon code.** Les six maillons sont `einreichen`/`annehmen`
(`modules/kraftstoff/repository.js`), `GENEHMIGT_STATUS`, `betragDerAnfrage`,
`schichtKoordinaten`, `periodenKey` (`modules/kraftstoff/logic.js`) et le semis
(`src/lib/demo/`). **Aucun n'est dans mon périmètre, et aucun de mes 70
correctifs n'y touche.** Le branchement ⑥ `budget_ueber` de `neubewertung.js`
est indépendant du branchement ⑤ que S198-7 a modifié (vérifié ligne à ligne :
pas de court-circuit), et `istBilanz` ne rend `tankIstEuro` que de
`missionTank` — la partie que S197-8 a touchée est le coût du **logement**, pas
le Tank. **À router au lot qui tient `src/modules/kraftstoff/**`.**

*Si c'est bien `createdAt` : le correctif est de remettre le spread en dernier,
ou de nommer explicitement `createdAt: clean(anfrage.createdAt) || new Date().toISOString()`
— un appelant qui déclare le jour de sa mission a une raison de le faire, et le
semis de démonstration n'est pas le seul.*

### ② `w269-tankgeld-oder-unterkunft.test.js` ⑰ — l'ancre `kraftstoff.anfrage.unterkunft-pruefung` manquante

**Ce n'est pas mon écran, et ce n'est pas mon code non plus.** L'ancre est
posée par `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` L320, sous
la condition `offen && pruefung && pruefung.aktiv`.

Mon seul changement sur ce chemin est **S200-1**, qui ne touche que le **repli**
de `plan` (quand le plan n'est pas chargé). Deux preuves qu'il n'est pas en
cause :

1. **Dans le cas ⑰ le plan EST chargé** (`woche([0,1,2,3,4])`), donc la branche
   du plan est prise et mon repli n'est pas exécuté.
2. **`aktiv` y vient du SEUIL, pas du repos.** Le rendu de ⑰ porte la pastille
   « Hinweis » et ses deux raisons sont « Tank diese Woche: 350,00 € für 4
   Tag(e) » et « Eine Unterkunft lohnt sich bis… » — **aucune raison de repos**.
   Or `schwelle = Math.max(tank.tage, plan.tage) >= 2 && Math.max(tank.summe,
   pendeln) >= 150`, et `tank.tage = 4` et `tank.summe = 350` suffisent **à eux
   seuls**. Le plan ne peut donc pas éteindre cette alerte.
3. Vérifié par l'expérience : **S200-1 et S199-8 retirés, le banc est aussi
   19/19 vert**. Mes corrections ne sont ni nécessaires ni suffisantes à ce cas.

Ce qui peut éteindre `aktiv` ici, c'est `tank.*` — bâti sur le vocabulaire des
demandes de kraftstoff (`zaehlt`, `betragDerAnfrage`, `schichtKoordinaten`,
`periodenKey`) — ou la porte `offen` de la carte elle-même. **À router à L07.
Je n'ai pas touché son module.**

### Ce que j'ajoute pour que la prochaine fusion ne soit plus muette

`src/__tests__/bugs947/l13/FUSION-chaines-kraftstoff.test.js`, **8 cas**. Il ne
mesure **pas** le résultat : il mesure **chaque maillon**, nommé. Vérifié en
simulant la panne : il rend alors
« *le jour 2026-10-16 doit tomber dans 2026-10-12 → 2026-10-14* » au maillon 3,
en laissant verts les maillons 1, 2 et 4 — donc « la demande existe, avec son
montant, son statut et sa Baustelle ; c'est son JOUR qui est faux ». Un zéro
muet devient une phrase. Il explique les deux bancs d'origine, il ne les
remplace pas : les deux restent en place, inchangés.

### Le décor du banc ① est-il réel ? — et le VRAI silence qu'il a découvert

La question posée par la coordination (geste ③ de sa méthode) mérite les deux
moitiés de la réponse.

**Le décor est en partie irréel, et ce n'est pas à moi de le réparer.** Le
semis déclare le jour de la mission à travers `createdAt` — un champ qui veut
dire *« quand la demande a été déposée »* — en s'appuyant sur le repli de
`tankTagIso`, lequel existe pour les **Besonderheiten** (les demandes sans
Schicht, où le jour du dépôt est le seul jour disponible), pas pour *déclarer*
un jour de mission. Si L07 décide que l'horloge de la maison impose
l'horodatage, ce choix se défend — et c'est alors le **semis** qu'il faut
corriger, en donnant à la demande une vraie `schichtId` (ou un
`schichtInfo.datum`), ce à quoi ressemblent d'ailleurs les données réelles.
`src/lib/demo/unterkunftPruefung.demodata.js` est **hors de mon périmètre**.

**Mais le rouge cachait un vrai silence, et celui-là est le mien.** En suivant
la chaîne j'ai trouvé que `missionTank` rend `freigegebenEuro: 0` dans **deux
situations différentes** : l'homme n'a rien demandé, ou **aucune** de ses
demandes ne tombe dans la période contrôlée. En aval, `neubewertung` comparait
`0 > budget` — faux — et concluait « dans le budget » **sans un mot**. Il
suffit qu'une Schicht soit déplacée ou une mission re-datée pour que le
contrôle du budget porte sur une fenêtre vide et se taise : **aucune panne d'un
autre lot n'est nécessaire**. Un contrôle qui n'a pas eu lieu et qui se
présente comme fait vaut un dépassement invisible.

Corrigé, dans mon périmètre :

* `missionTank` rend maintenant ce que la somme a **vu** — `gezaehlt` (les
  demandes retenues), `ausserhalb` (celles du même homme sur le même chantier,
  lisibles et comptables, mais hors de la période) et `fensterLeer`. Aucun
  seuil, aucune règle neuve, et `freigegebenEuro` ne change pas d'un centime
  pour les écrans qui l'affichent.
* `neubewertung` ⑥ dit le doute quand la fenêtre est vide — dans
  `nichtVergleichbar`, **pas** dans `aenderungen` : la règle de la maison
  tient (« une demande conforme au budget ne relance pas tout le dossier »), un
  doute ne rouvre pas un dossier, il empêche seulement l'écran de laisser
  croire que c'est vérifié.

C'est exactement la règle de la campagne — *une absence et un zéro ne disent
pas la même chose* — appliquée à la somme du Tank.

**Aucune assertion n'a été retirée d'aucun banc.** Les deux bancs tombés à la
fusion sont **inchangés**, et `FUSION-chaines-kraftstoff.test.js` ajoute **15
cas** qui NOMMENT : six maillons pour la chaîne ①, deux pour la chaîne ②, et
sept pour la fenêtre vide — dont un (« des demandes HORS de la période et
aucune dedans : le doute SE DIT ») vérifié rouge sans le correctif.

---

## ADDENDUM 2 — les deux questions de la fenêtre, rejouées

### Question 1 (leçon de L02) : un oubli d'état ajouté « par symétrie » ?

**Rejoué, pas répondu de mémoire.** J'ai extrait mon diff complet et cherché
toute ligne ajoutée qui oublie un état (`setX(null|""|false|0)`,
`.current = …`, une remise à zéro) : **six**, pas les dix du comptage brut.

**Cinq vont dans le sens inverse du défaut de L02** (S179-1, S179-3,
`notation/components/`) : la base vidait le champ **sans condition**
(`onAntwort(s.id, text); setText("")`), et ma correction l'a rendu
**conditionnel à un vrai succès**. J'ai *retiré* un oubli, je n'en ai pas
ajouté. Deux cas le mesurent désormais.

**La sixième est un vrai défaut, et il est le mien.** S184-6,
`projekte/components/KontrolleVorbereiten.jsx`. Appliquée à la lettre, la
question de L02 — *« vérifie que rien n'a ÉCRIT cet état juste avant ton
oubli »* — tombe juste : `nachgefuehrt.current = zeichen` est écrit **douze
lignes au-dessus**, juste avant l'appel dont le `.then`/`.catch` portait mon
oubli, et **mon oubli était inconditionnel**.

La course, rejouée et épinglée :

1. l'effet part sur la signature Z₁ et pose Z₁ ; l'appel A vole ;
2. les fils de l'hôte (`entwurf`, `aktuellesDokument`, `schonDa`) changent,
   l'effet repart sur Z₂, pose Z₂ et lance un **second** appel B ;
3. l'appel A échoue → mon `current = ""` **effaçait Z₂**, la marque de l'appel
   **encore en vol** ;
4. le rendu suivant relançait donc Z₂ **une seconde fois** — très exactement le
   geste double que cette marque existe pour empêcher, et dont la phrase se
   trouve dix-huit lignes plus haut dans le même fichier.

Corrigé : l'oubli passe par un libérateur qui **compare la signature** avant
d'effacer (`markeFreigeben(zeichen)`). La correction d'origine tient — un échec
seul se réessaie bien — et la course est fermée. *Le nom dit « marke » parce
que `freigeben` était **déjà pris** dans ce même fichier (la porte de la
Vorlage) : ici c'eût été une erreur de compilation, ailleurs un piège muet.*

**Banc** : `S184-6-marque-du-suivi.test.js`, **11 cas**. La course est mesurée
**sans React** (une case et deux signatures suffisent à la dire), quatre cas
en couvrent les quatre issues, et deux cas de texte sont **rouges sur ma propre
version d'avant** — vérifié en remettant l'oubli inconditionnel en place.

### Question 2 (leçon de L08) : un identifiant à accent ou umlaut ?

**Non.** Vérifié mécaniquement, pas de mémoire : un dépouilleur de
commentaires et de chaînes passé sur mes **45 fichiers** (30 sources +
15 bancs), puis une recherche d'identifiants dont un point de code dépasse
127. **Zéro.** Les 138 « touches » brutes sont toutes du **texte JSX**
(les glyphes `✓ ⚖ ⏹ ↺ →`, les tirets cadratins) ou du **texte allemand dans
un gabarit** — aucune en position de déclaration ou de référence. Le `prüfen`
que L08 a trouvé n'est pas chez moi : mes deux occurrences sont dans des
chaînes allemandes (`tankgeld.js` L366 et L562).

**Mais sa question en a découvert une irrégularité voisine, et je l'ai
réparée.** Mes trois copies de `zahlAusDe` écrivaient le **signe euro
littéralement** dans une classe de caractères — `/[\s €]/` — à côté de
deux échappements (` `, et `−–—` juste après). Ce n'est pas
un identifiant, donc la réponse à L08 reste « non » ; mais beaucoup de bancs
d'ici lisent le **texte** des sources, et un glyphe littéral posé entre deux
échappements est précisément la classe d'ennui qu'il signale. Les trois copies
écrivent maintenant `€`, et un cas le garde.

**État après ces deux réponses** : lot L13 **16 fichiers / 232 cas** verts ·
statistik 55 / 728 · unterkunft 78 / 1067 · projekte + notation 40 / 571 ·
lint **0**.

---

## ADDENDUM 3 — j'ai pu lire le vrai arbre de fusion. Une rétractation et une désignation.

L'addendum 1 portait une limite que j'avais écrite moi-même : les deux rouges
n'étaient pas reproductibles sur ma branche, **je les avais simulés**. La
coordination a ouvert `origin/bugs947/integration` (tête `1c0908036`) ; je l'ai
lue **en lecture seule**, dans un arbre détaché, sans toucher à une ligne du
périmètre d'autrui. **La limite est levée** : les deux rouges sont désormais
reproduits sur le vrai code, et l'un des deux est **réparé chez moi**.

### ① k345 — JE RETIRE MES DEUX CORRECTIFS. Le code a raison, c'est le décor qui a tort.

Mon diagnostic était juste **au maillon près** : l'intégration porte bien
`const neu = { ...anfrage, id: uid(), status: "eingereicht", createdAt: new Date().toISOString(), … }`
là où la base avait `{ id, status, createdAt, ...anfrage, … }`. Rejoué dans
l'arbre d'intégration, mon banc de maillons rend mot pour mot
« *le jour 2026-10-16 doit tomber dans 2026-10-12 → 2026-10-14* » au maillon 3,
maillons 1, 2 et 4 verts, et le banc d'origine tombe sur son
`expected +0 to be 1`. *Créée, et plus comptée* : la variante muette, confirmée.

**Mais les deux correctifs que j'avais joints sont faux, et il faut que ce soit
écrit.** Le changement est le correctif **délibéré S152-8**, *« LA MAISON POSE
L'IDENTITÉ, PAS LE CLIENT »*, et son commentaire dit exactement pourquoi : `id`,
`status` et `createdAt` passent **après** l'étalement pour qu'un appelant ne
puisse plus les choisir — *« or `createdAt` est précisément ce qui désigne le
mois d'une demande sans Schicht (`monatDerAnfrage`), c'est-à-dire le mois dont
la clôture la protège »*. Une demande pouvait naître déjà `angenommen`, avec un
`id` choisi et un `createdAt` reculé **dans un mois clos**.

Mes deux propositions — remettre le spread en dernier, ou
`createdAt: clean(anfrage.createdAt) || new Date().toISOString()` — **rendaient
l'une et l'autre ce pouvoir à l'appelant. Elles rouvraient le verrou.** Un rouge
de banc ne se paie pas avec la réouverture d'une clôture. *Je les retire, et
c'est moi qui les avais envoyées.*

**Le vrai correctif est dans le décor, et il ne demande rien à kraftstoff.** Le
semis (`src/lib/demo/unterkunftPruefung.demodata.js`, **hors de mon
périmètre**) dépose sa demande avec `schichtId: null` **et** une `createdAt`
reculée : il vivait de ce que S152-8 vient de fermer. Ce qu'il doit faire à la
place — porter une **vraie `schichtId`**, celle de la Schicht du plan qu'il
vient d'utiliser :

* `einsaetzeVon` itère déjà `blocks` puis `pers` puis le jour : les trois
  indices sont sous la main. Il suffit de les garder —
  `schichtId: \`${week.tag}_${bi}_${Number(t)}_${pi}\`` — et de faire remonter
  celui du jour `tage[0]` par `erstesPaar` ;
* dans `demande`, `schichtId: paar.schichtId` et
  `schichtInfo: { datum: paar.von, baustelle: paar.baustelle }`, **et plus de
  `createdAt`** — la maison la pose.

`tankTagIso` lit alors le jour de la **Schicht** (`schichtKoordinaten`), et
`monatDerAnfrage` lit le mois de `schichtInfo.datum` (son `monatAus` accepte
l'ISO) : le fait redevient visible **sans rendre un gramme de pouvoir sur la
date de dépôt**. Les deux formats sont vérifiés chez leurs producteurs, pas
devinés.

**Mesuré, pas affirmé** : `src/__tests__/bugs947/l13/k345-le-jour-vient-de-la-schicht.test.js`,
**7 cas**, dans mon périmètre et sans toucher au semis. Il tient la règle aux
trois temps : le décor d'avant (date reculée → comptée), **le rouge**
(`createdAt` posée par la maison → `gezaehlt: 0`, `freigegebenEuro: 0`,
`ueberBudget: false` — et c'est littéralement le 0 au lieu de 1), et **le
correctif à router** (vraie `schichtId` → comptée de nouveau, `createdAt`
identique dans les deux cas). Il porte la rétractation en tête, pour que
personne ne retrouve mon mauvais conseil sans son démenti.

*Au passage, ce rouge a découvert un trou qui était le mien, déjà corrigé :
`freigegebenEuro` rendait `0` aussi bien pour « rien dépensé » que pour
« aucune demande dans la fenêtre que je contrôle ». `gezaehlt` / `ausserhalb` /
`fensterLeer` le disent maintenant, et le banc ci-dessus le vérifie : sur le
cas rouge, `fensterLeer` est `true`.*

### ② w269 ⑰ — désigné, et RÉPARÉ chez moi : le décor vivait de la tolérance de la source

L'addendum 1 ne contenait qu'une **exclusion** — *ce n'est pas moi* — et je
l'avais dit. Voici la désignation.

D'abord ce qui est **sain** : une sonde temporaire sur l'arbre d'intégration
donne `pruefung.aktiv = true`, `stufe = hoch`, `tankDerWoche` sommant 350 € sur
4 jours, `planTageAufBaustelle` rendant ses cinq jours. **La couche pure est
intacte** — mon module n'a rien éteint. `offen` est `a.status === "eingereicht"`,
inchangé depuis la base.

Le maillon est `pruefungVon`, dans `LeitstandAnfragen.jsx`, et c'est encore un
**correctif délibéré** : S146-6, *« PAS ENCORE LU N'EST PAS RIEN »*, qui ajoute

```js
if (!Array.isArray(uk.unterkuenfte) || !Array.isArray(uk.entscheidungen)) return null;
```

**et il a raison** : `KraftstoffLeitstand` passe `null` tant que les lectures ne
sont pas abouties, et une Prüfung sans ses deux sources ne doit pas se
prononcer — sinon la carte conclut « ni lit ni décision » sur un trou.

Or **le cas ⑰ rendait l'écran sans `unterkunftKontext` du tout.** Il marchait
par accident : `uk.unterkuenfte` à `undefined` se lisait « pas de lit » et
`uk.entscheidungen` « liste vide », donc la Prüfung se prononçait quand même.
**C'est la loi de L10, mot pour mot : une correction qui resserre une source
fait tomber les décors qui vivaient de son repli.**

**Et ce décor est dans mon périmètre** (`src/modules/unterkunft/__tests__/`) :
je ne l'ai donc pas routé, je l'ai réparé. Les cas ⑰ et ⑱ passent maintenant
`unterkunftKontext: UK_GELESEN_LEER` — `{ unterkuenfte: [], entscheidungen: [],
regeln: null }` : *les deux listes **sont** lues, et elles sont vides*, ce qui
est exactement l'état que ces deux cas veulent peindre. **Rien n'est relâché** :
la carte reste jugée sur ce qu'elle affiche, les quatre assertions de ⑰ sont
intactes, et ⑱ continue d'exiger l'absence — il la mesure même mieux, puisque
l'absence vient désormais des seuils et non d'un contexte manquant.

**Vérifié des deux côtés, pas déduit** : 19 / 19 vert sur ma branche, **et
19 / 19 vert dans l'arbre d'intégration**, avec le garde S146-6 en place et sans
qu'une ligne de kraftstoff soit touchée. *Le rouge ② est désamorcé.*

J'ai balayé le reste : seuls deux autres bancs rendent `LeitstandAnfragen`
(`src/__tests__/audit-schirm-rendu.test.js`, qui le monte par son hook et
n'exige pas cette carte) — les autres ne lisent que le **texte** de la source.
**Aucun autre décor ne vit de ce repli.**

### Ce qui reste à autrui, et ce que je n'ai pas fait

* **k345** : le semis `src/lib/demo/unterkunftPruefung.demodata.js` est hors de
  mon périmètre — je ne l'ai pas touché, ni dans l'arbre d'intégration (une
  ressource partagée ne se patche pas pour éprouver un conseil : la règle se
  mesure chez moi, et c'est ce que fait le banc ci-dessus).
* **Je n'ai rien poussé sur `bugs947/integration`** et n'ai créé aucune PR.
  L'arbre détaché a été retiré après lecture.
* Restent ouverts et non tranchés par moi : les deux lignes de
  `src/modules/dokumentation/repository.js` (L08 a été saisi), et l'unification
  de `zahlAusDe` dans `src/lib/format.js`.

**État après cet addendum** : lot L13 **17 fichiers / 239 cas** verts ·
`w269-*` + `k345-*` de `unterkunft` 10 fichiers / 166 cas verts · lint **0**.

---

## ADDENDUM 4 — le verdict : quatre rouges, **une seule cause**, et elle n'était pas où on la cherchait

La fenêtre m'a rendu deux items du verdict (`0531d6c8f`) avec une hypothèse :
« la fenêtre de mission est **EN DUR** (12-14.10) dans ton banc et aujourd'hui
(16.10) tombe dehors — ancre la fenêtre sur le jour du banc », et pour `k345`
« vérifier si c'est la même fenêtre datée ». **C'est bien la même cause. Ce
n'est pas la cause annoncée, et le correctif n'est pas celui-là.**

### Ce que la mesure dit, jouée avant

Sur ma branche (`f12e12032`) les deux bancs sont **verts**. Les rouges ne
vivent que sur l'arbre fondu, donc je l'ai rejoué en lecture seule :

| maillon | état | ce qu'il dit |
|---|---|---|
| 1 — les deux demandes existent, 45 € et 180 € | **vert** | créée |
| 2 — le statut écrit est un statut engagé | **vert** | engagée |
| 3 — **le jour de la demande est celui de la mission** | **ROUGE** | `le jour 2026-10-16 doit tomber dans 2026-10-12 → 2026-10-14` |
| 4 — la demande porte la Baustelle de la décision | **vert** | bien placée |
| 5 — `missionTank` somme 180 € contre 60 € | **ROUGE** | `0` au lieu de `180` |
| 6 — la décision conforme ne dépasse rien | **ROUGE** | `0` au lieu de `45` |
| `k345` — « une demande au-dessus du budget doit se voir » | **ROUGE** | `0 au lieu de 1` |

**Un seul maillon casse, trois résultats tombent.** C'est exactement ce pour
quoi ce banc existe : il nomme le maillon au lieu de rendre un zéro muet.

### Pourquoi « la fenêtre est en dur dans ton banc » est faux

**Mon banc n'a pas de fenêtre à lui.** Il lit celle de la décision du semis
(`serre.von` / `serre.bis`). Mesuré : les semaines de la démo sont ancrées sur
le calendrier (`w1.tag = "12.10-18.10.26"`), et la mission de `paarB` court du
**12 au 14** parce que c'est là que l'homme est au plan. Le **16.10** est
aujourd'hui, et il y est parce que **S152-8** fait désormais horodater la
demande par la maison. Les deux bornes sont donc **calculées**, aucune n'est
écrite dans mon banc — et « ancrer la fenêtre sur le jour du banc » n'a pas
de cible chez moi : il faudrait déplacer la mission du semis, ou relâcher
l'assertion. Les deux feraient mentir le banc.

### Le correctif : **RÉGRESSION DU DÉCOR**, réparée à sa source

Le défaut est le semis, `src/lib/demo/unterkunftPruefung.demodata.js` : il
posait `schichtId: null` **et** une `createdAt` reculée. Il vivait donc de ce
que S152-8 vient — **à juste titre** — de refermer : un appelant ne choisit
plus `createdAt`, parce que `createdAt` désigne le mois d'une demande sans
Schicht, donc le mois dont la clôture la protège. *Rendre ce pouvoir pour
faire passer un semis rouvrirait un verrou de clôture : non.* C'est la
rétractation de l'addendum 3, et elle tient.

Le semis dit maintenant ce qu'il devait dire depuis le début : **quelle
Schicht.** `einsaetzeVon` garde les trois indices qu'il avait déjà sous la
main (forme lue chez `schichtKoordinaten`), `erstesPaar` fait remonter celle
du premier jour de la mission, et `demande` passe `schichtId` + `schichtInfo`
**sans `createdAt`**. Le jour et le mois se lisent de la Schicht ; S152-8
n'est pas touché d'une ligne.

### Et un **TÉMOIN À RETOURNER**, chez moi, avec ce que la nouvelle forme garde

Mon maillon 3 exigeait `schichtKoordinaten(ueber.schichtId) === null` en
expliquant que « le semis ne passe pas de Schicht ». **J'épinglais la
faiblesse du décor comme si elle était une propriété à conserver** — un faux
evergreen : il passait tant que le calendrier réel tombait dans la mission.
*Il n'a pas commencé à avoir tort le 16.10 ; il avait tort depuis le début, et
la date l'a révélé.*

**Ce que la nouvelle forme garde — et ce n'est pas une mise à vide, c'est plus
fort :** la demande porte un jour **lisible** (déjà exigé) · ce jour tombe
dans la période de la décision (déjà exigé, et c'est lui qui rougissait) · et
ce jour vient maintenant de la **Schicht par construction**, plus d'une date
que l'appelant s'était choisie. Un cas de plus l'épingle : le jour **n'est
pas** celui de l'horodatage du dépôt. La seule chose perdue est celle qui ne
méritait pas d'être gardée : la garantie que le décor restait faible.

### Vérifié des deux côtés, avant et après

* **Avant**, arbre fondu : 4 rouges / 24 verts, aux messages cités ci-dessus.
* **Après**, arbre fondu (S152-8 en place) : **35 / 35 verts**.
* **Après**, ma branche : `unterkunft` + `kraftstoff` + l13 → **162 fichiers /
  2087 cas verts** ; les sept bancs qui sèment le monde de démo entier
  (`seedeDemoOktober`) → **54 / 54** ; **lint 0**.

*Réserve, comme pour `format.js` : le semis n'est pas mon périmètre d'origine.
La coordination l'a enregistré comme **n'appartenant à personne**, les deux
items du verdict s'y réduisent, et l'alternative était de falsifier deux
bancs. Je l'ai donc posé, et je le signale plutôt que de le taire.*
