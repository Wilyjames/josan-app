# RAPPORT L07 — fahrzeuge (kraftstoff · fuhrpark · fahrgemeinschaft)

**Branche :** `bugs947/l07-fahrzeuge` · **Base :** `origin/bugs947/base` (= 76b259d1c)
**Perimetre tenu :** `src/modules/kraftstoff/**`, `src/modules/fuhrpark/**`,
`src/modules/fahrgemeinschaft/**`, plus mes clauses dans
`src/__tests__/bugs947/l07/`. **Aucun fichier hors de ce perimetre n a ete
modifie** — verifiable : `git diff --name-only origin/bugs947/base..HEAD`.

## Le compte

| | |
|---|---|
| Defauts du fichier de lot | **93** (C-SUR 1 · HIGH 1 · MEDIUM 32 · LOW 57 · annexe partie B 2) |
| CORRIGES | **92** |
| REJETES AVEC PREUVE | **1** (S134-7 — la preuve est dans la table, et une clause la porte) |
| NON FAIT | **0** |
| **Reste** | **0** |
| En plus du fichier de lot | 3 defauts de la partie C reroutes par la coordination (deja faits — ce sont aussi les 3 que L14 me rend, voir sa section), 1 releve du lot L06 (`periodenKey`), 3 defauts trouves en chemin, 1 lecteur d octet trouve en chemin (S134-2 etendu), **34 rouges de la base sous un autre fuseau**, **4 serrures posees mais non nourries** (voir « le relais du droit ») |
| **Mes propres defauts, trouves en me relisant** | **4**, tous reels, tous mesures, tous repares : 2 verrous (S147-8, S147-3 — la regle du lot L02) et 2 correctifs TROP LARGES que le lot L13 a mesures a la fusion (S152-8, S146-6). **Quatre de mes clauses du premier tour gelaient la forme fautive** ; les quatre sont resserrees, aucune affaiblie. |
| **Rouges que je laisse, et pourquoi** | **0**. Il y en a eu **3**, tous hors de mon perimetre, tous a moi, tous routes **avec leur correctif verifie** ; les trois sont fermes et aucun n est paye par un affaiblissement. `v10.be-semoire` ⑩ et `lauf500.familie06` l.249 sont **retournes de ma main**, sous la levee ciblee de la coordination, dans le commit `3d3a169a6` — voir la section « LES DEUX TEMOINS RETOURNES » pour ce que chaque nouvelle forme GARDE. `k345` est **repare a la source par le lot L13**, dans son semis de demonstration ; la recette est la sienne, je ne l ai que mesuree (12/13 → 13/13) et la coordination m a dit de ne rien poster pour lui. Un quatrieme rouge, `n436 dateien`, s est revele n etre pas le mien : il tient au `throw` neuf du lot L09, et il est parti chez lui avec son patch de temoin. **Rayon mesure** : j ai joue les **128 fichiers de bancs** du depot qui touchent l un de mes trois modules — 68 autour de `kraftstoffRepository` / `LeitstandAnfragen`, et **60 de plus autour de `fuhrpark` / `fahrgemeinschaft` que ce premier rayon ne voyait pas** (1417 clauses, 1 rouge, et il n est pas a moi). |

## Les preuves, en un bloc

| Mesure | Resultat |
|---|---|
| `TZ=Europe/Berlin npx vitest run src/__tests__/bugs947/l07` | **215 clauses, 0 rouge** |
| `TZ=UTC` (meme chemin) | **215 clauses, 0 rouge** |
| `TZ=America/Los_Angeles` (meme chemin) | **215 clauses, 0 rouge** |
| `TZ=Europe/Berlin` sur les trois dossiers `__tests__` du lot + mes clauses | **1926 clauses, 0 rouge** (1711 + mes 215) |
| `TZ=UTC` (idem) | **1926 clauses, 0 rouge** |
| `TZ=America/Los_Angeles` (idem) | **1926 clauses, 0 rouge** — et une mesure a verifier : la passe de Los Angeles a rendu **une clause de plus** que les deux autres (1912 contre 1911) au tour precedent. Un compte de clauses qui depend du fuseau ambiant veut dire qu une clause du depot est engendree sous condition. **Je rejoue les trois passes en comparant les TITRES** pour nommer laquelle ; ce n est pas un rouge, mais ca ne doit pas rester sans nom. |
| Les 68 fichiers de bancs du depot qui touchent `kraftstoffRepository` ou `LeitstandAnfragen` | **1585 clauses, 3 rouges** — les trois routes ci-dessous, aucun autre |
| Les **60 fichiers de plus** qui touchent `fuhrpark` ou `fahrgemeinschaft` et que ce rayon-la ne voyait pas | **1417 clauses, 1 rouge, et il n est pas a moi** — voir « LE RAYON QUE JE N AVAIS PAS FERME ». Le rayon reel de L07 est donc de **128 fichiers**, pas 68. |
| `npx eslint` sur mes trois modules et mes clauses | **0 probleme** |
| `npm run build` (construction de production) | **passe** — `vite build` + les deux scripts d apres-coup ; les trois avertissements `INEFFECTIVE_DYNAMIC_IMPORT` pre-existent et ne touchent aucun de mes fichiers |

Le dossier de clauses compte **seize fichiers**, **215 clauses en tout**. Chacun a ete verifie ROUGE sur le code d avant (`git stash
-- src/modules`, puis rejeu ; le nombre entre parentheses est le nombre de
clauses rouges avant le correctif) :

| Fichier | Clauses | Rouges avant |
|---|---|---|
| `JOSAN-V2-F17.test.js` | 3 | 3 |
| `S133-2.test.js` | 4 | 3 |
| `S133-7-mois-cloture.test.js` | 12 | 6 |
| `S131-S132-ecrans-fg.test.js` | 8 | 7 |
| `S132-6-S133-3.test.js` | 7 | 4 |
| `S131-S133-low-fg.test.js` | 16 | 10 |
| `S136-S138-fuhrpark.test.js` | 22 | 13 |
| `S136-1-S137-waechter.test.js` | 13 | — (durcie au paquet `0f6f5dafb`) |
| `S134-S136-fuhrpark-low.test.js` | 9 | 8 (la 9e est la preuve du rejet de S134-7, verte des deux cotes a dessein) |
| `S151-S153-kraftstoff.test.js` | 22 | 16 (la clause S152-8 a ete RESSERREE au troisieme tour ; deux de ses clauses neuves sont vertes des deux cotes a dessein, elles portent une PROPRIETE que la base tenait deja) |
| `S146-S150-ecrans-kraftstoff.test.js` | 19 | 15 (la clause S146-6 a ete RESSERREE au troisieme tour — voir plus bas) |
| `S151-S153-kraftstoff-low.test.js` | 19 | 13 |
| `S145-S150-ecrans-kraftstoff-low.test.js` | 32 | 26 |
| `L07-RELAIS-du-droit.test.js` | 6 | 4 (elle nomme les quatre portes) |
| `L07-VERROUS-second-tour.test.js` | 9 | **9** (voir « second tour » plus bas) |
| `L07-FICHES-monat.test.js` | 14 | — : ce banc n a pas de « avant ». Il EXERCE les fiches `monat` que je rends a la fenetre, et il a trouve quatre choses en les jouant (voir sa section). |

**Je n ai pas joue la suite complete** (consigne 7), ni `npm run lint` en
entier : la base porte 23 problemes de lint qui ne sont pas de moi (releve de
la coordination). `npx eslint` sur mon perimetre est a zero.

## Les paquets pousses

| Commit | Ce qu il porte |
|---|---|
| `527fcd155` | C-SUR + HIGH : le vehicule prive part avec la demande, le covoiturage part du lit |
| `d73b2d0a2` | fahrgemeinschaft : le mois cloture tient les DEUX dates, le second clic rend son acte |
| `1c5d23f60` | fuhrpark : l argent ne passe plus sans droit ni chiffre, une panne une cloche |
| `34ab96261` | kraftstoff MEDIUM : l OCR ne lit plus une date pour un montant, les portes demandent le droit |
| `93e2106c9` | fahrgemeinschaft LOW |
| `b7ca99a58` | fuhrpark LOW : les petites portes retrouvent une bouche |
| `8e413ac83` | kraftstoff : le depot ecrit dans les champs que ses pieces portent |
| `24043c70c` | kraftstoff : les ecrans cessent de mentir, le mois cesse de dependre du poste |
| `0f6f5dafb` | les 34 rouges de la base sous un autre fuseau |
| `ea70ccdd6` | le rapport |
| `8363986b6` | le relais du droit : quatre serrures posees mais non nourries |
| `b61851b0c` | second tour : deux de MES verrous, repares avec la regle du lot L02 |

## Un defaut par ligne

| Gravite | Id | Verdict | Commit | Note |
|---|---|---|---|---|
| C-SUR | JOSAN-V2-F17 | CORRIGE | `527fcd155` | `privatFahrzeug` n etait dans aucune charge de `einreichen` : il part maintenant a cote de `fahrzeugId`, et il est null des qu un vehicule de la maison est choisi. |
| HIGH | S133-2 | CORRIGE | `527fcd155` | `fahrgemeinschaftEmpfehlung` prend un parametre `unterkuenfte` et passe par `startpunktVon` : un homme loge part de son lit du soir, plus de sa zone de domicile. Compatible avec les appelants qui ne le donnent pas. |
| MEDIUM | S131-4 | CORRIGE | `d73b2d0a2` | `fahrerName` n est copie que si un conducteur est choisi, sinon vide — plus de nom fantome sur une Fahrt sans conducteur. |
| MEDIUM | S131-5 | CORRIGE | `d73b2d0a2` | `FgProbleme` recoit `schreibRechte` et juge par `darfSchreiben("fahrgemeinschaft", …)`. |
| MEDIUM | S131-7 | CORRIGE | `d73b2d0a2` | le bouton « klaren » est derriere `darfIchSchreiben` — un role en lecture ne voit plus une porte qui le refusera. |
| MEDIUM | S132-1 | CORRIGE | `d73b2d0a2` | `FgSzenarien` recoit une clef qui porte la selection ET la date : changer de jour remonte le volet au lieu de garder l ancien scenario. |
| MEDIUM | S132-3 | CORRIGE | `d73b2d0a2` | `if (!ma)` avant `fahrerWechseln` : on ne nomme plus un conducteur introuvable. |
| MEDIUM | S132-4 | CORRIGE | `d73b2d0a2` | la recherche de la Schicht compare aussi le NOM du conducteur (`gleicherName`), avec repli quand il n y en a pas. |
| MEDIUM | S132-6 | CORRIGE | `d73b2d0a2` | l indicateur ecarte les propositions deja tranchees (`schonEntschieden`) de `frei`, `potenzialKm` et `vorschlaege`. |
| MEDIUM | S133-3 | CORRIGE | `d73b2d0a2` | `if (!weg.length && !ohnePlatz.length) continue;` — un cas sans rien a montrer n entre plus au menu. |
| MEDIUM | S136-1 | CORRIGE | `1c5d23f60` | un `verlassen` en `useRef` : apres Abbrechen, `tuSpeichern` ne touche plus l ecran, et l horloge d attente meurt dans un `finally`. |
| MEDIUM | S136-7 | CORRIGE | `1c5d23f60` | `zahl` distingue le point MILLIER du point DECIMAL : « 1.234,56 » vaut 1234,56. |
| MEDIUM | S137-2 | CORRIGE | `1c5d23f60` | la meme clef nomme l expiration : l etat « abgelaufen » ne se confond plus avec un etage. |
| MEDIUM | S137-3 | CORRIGE | `1c5d23f60` | les clefs n entrent au cache qu APRES que `sendeAlle` a tenu. |
| MEDIUM | S137-6 | CORRIGE | `1c5d23f60` | `monatsTage` + `einsatzTageImMonat` : un jour d affectation n est plus un mois entier, et le mois a sa vraie longueur. |
| MEDIUM | S137-8 | CORRIGE | `1c5d23f60` | `zuordnungPeriodeFehler` refuse une remise ouverte qui commencerait AVANT une periode ouverte existante ; un `grund` la leve, comme le veut la regle §IV. |
| MEDIUM | S138-2 | CORRIGE | `1c5d23f60` + **`RELAIS`** | `panneStatusSetzen` demande le droit en parametre, comme ses trois voisines. **Rectifie au dernier paquet :** la serrure etait posee mais l ecran ne la nourrissait pas (elle manquait a la liste d injection du droit) — elle ne fermait donc rien en production. Voir « le relais du droit » plus bas. |
| MEDIUM | S138-3 | CORRIGE | `1c5d23f60` | `leer()` : une estimation vide ne part plus a la Leitung comme un zero. |
| MEDIUM | S138-6 | CORRIGE | `1c5d23f60` | `monatsWache` lit aussi la date ANCIENNE : un Ereignis ou une ligne de cout d un mois arrete ne se corrige ni ne sort plus. |
| MEDIUM | S146-1 | CORRIGE | `34ab96261` | `umwegStatusOhne` redecale les verdicts d adresse quand un detour est retire : un « unbekannt » ne se pose plus sur une autre adresse. |
| MEDIUM | S146-5 | CORRIGE | `34ab96261` | une demande multi-Baustelle sans aucune case cochee est refusee avec son mot. |
| MEDIUM | S146-6 | CORRIGE | `34ab96261` + `TROISIEME-TOUR` | la Prüfung ne conclut plus rien d un lit non lu — mais elle VIT : le seuil sur le Tank ne doit rien aux deux listes. Mon premier correctif eteignait toute la carte, et L13 l a mesure (banc `w269` ⑰). **Voir la section dediee.** |
| MEDIUM | S147-1 | CORRIGE | `34ab96261` + **`RELAIS`** | `belegPruefen` demande le droit (ecran ET depot) et refuse un montant qui n est pas un nombre. Le composant passait bien son droit ; le relais du hook, non — il passe par `entscheidung` depuis le dernier paquet, pour que la porte ne dependent plus de la memoire d un seul site d appel. |
| MEDIUM | S148-3 | CORRIGE | `34ab96261` | un compteur de course : seule la derniere lecture OCR lancee a le droit d ecrire (formulaire « nachreichen »). |
| MEDIUM | S148-7 | CORRIGE | `34ab96261` | meme compteur de course sur le formulaire « einreichen » : une lecture perimee ne part plus avec le Beleg. |
| MEDIUM | S149-2 | CORRIGE | `34ab96261` | ajustement d etat au rendu : changer de semaine change l ancre du recap (pas un `useEffect` — la maison l interdit ici). |
| MEDIUM | S150-5 | CORRIGE | `34ab96261` | `useFahrzeuge` rend `fehler`, et le hook de la semaine le propage. |
| MEDIUM | S151-1 | CORRIGE | `34ab96261` | un plein SANS compteur ne jette plus son argent : son montant rejoint l intervalle qui le ferme, et ce qui ne se compte pas est dit « verworfen ». |
| MEDIUM | S151-4 | CORRIGE | `34ab96261` | une DATE n est plus lue comme un montant par l OCR. |
| MEDIUM | S151-5 | CORRIGE | `34ab96261` | « 1.234,56 » n est plus lu « 234,56 » : la borne de 500 EUR du Q27 reprend son sens. |
| MEDIUM | S152-5 | CORRIGE | `34ab96261` + **`RELAIS`** | `rueckzahlungAnfordern` et `rueckzahlungErledigen` demandent le droit, comme `annehmen`. **Rectifie au dernier paquet :** les deux etaient servies par `aktion`, qui ne passe ni role ni surcharge — la serrure ne fermait rien depuis l ecran. Voir « le relais du droit » plus bas. |
| MEDIUM | S152-8 | CORRIGE | `34ab96261` + `TROISIEME-TOUR` | `...anfrage` passe AVANT `id`/`status` : une demande ne nait plus acceptee avec un id choisi. `createdAt`, lui, est celui de l appelant quand il est lisible — c est la valeur que le verrou du mois vient de juger. Mon premier correctif le reecrivait, et le verrou jugeait alors un mois pendant que la piece tombait dans un autre ; L13 l a mesure (banc `k345`). **Voir la section dediee.** |
| MEDIUM | S153-2 | CORRIGE | `34ab96261` | la sortie de corbeille a une garde de mois, un objet (plus de `{ok:true}` sur un id inconnu) et un Verlauf qui lit les champs portes. |
| MEDIUM | S153-3 | CORRIGE | `34ab96261` | une date ALLEMANDE ne fait plus taire la garde du retour (`monatAus` au lieu de `slice(0,7)`). |
| LOW | S131-6 | CORRIGE | `93e2106c9` | le compte de l en-tete inclut `erkannt.length` : le titre ne promet plus moins qu il montre. |
| LOW | S132-2 | CORRIGE | `93e2106c9` | `Promise.allSettled` remplace la boucle qui s arretait au premier refus ; ce qui n a pas pu partir est compte et dit en un seul toast. |
| LOW | S132-5 | CORRIGE | `93e2106c9` | `statusSetzen` passe AVANT `fgProblemRepository.melden` : on ne signale pas un probleme sur un etat qui n a pas ete pose. |
| LOW | S132-7 | CORRIGE | `93e2106c9` | la presence se juge sur l id ET le nom (`daIds` + `istDa`) : un trou n est pas une absence. |
| LOW | S132-8 | CORRIGE | `93e2106c9` | les deux fusions tournent jusqu au point fixe, avec liaison simple : plus de grappe decidee par son seul premier element. |
| LOW | S133-4 | CORRIGE | `93e2106c9` | `statusSetzen` refuse de ressusciter un refus : une proposition rejetee revient par « Ablehnung aufheben », avec motif. |
| LOW | S133-5 | CORRIGE | `93e2106c9` | `mitfahrtAbsagen` verifie l appartenance : on ne decommande que pour quelqu un qui part vraiment. |
| LOW | S133-6 | CORRIGE | `d73b2d0a2` | `stornoKaskade` ecarte les Fahrten d un mois ferme — elle saute, elle ne jette pas : c est un geste best-effort. |
| LOW | S133-7 | CORRIGE | `d73b2d0a2` | `_fahrgemeinschaften.aendern` garde aussi la date NEUVE : une FG ne se deplace plus DANS un mois ferme. |
| LOW | S134-1 | CORRIGE | `b7ca99a58` | l id de l octet du Fahrzeugpostfach est garde tant que l envoi n a pas abouti : un second essai reecrit le meme octet au lieu d en abandonner un derriere lui. |
| LOW | S134-2 | CORRIGE | `b7ca99a58` | les DEUX `oeffnen` sont gardes — et les deux AUTRES lecteurs d octet du meme ecran, trouves en chemin (`anhangOeffnen`, `rechnungOeffnen`), aussi. |
| LOW | S134-3 | CORRIGE | `b7ca99a58` | `fahrzeugDokumentLoeschen` dit son refus : le document ne reste plus en place en silence. |
| LOW | S134-7 | **REJETE** | `b7ca99a58` | Le defaut demande de renommer `data-label` en `data-lbl` sur les cellules de WartungTab, au motif que seule `td[data-lbl]:before` porte un `content`. PREUVE DU CONTRAIRE, trois pieces : (1) `src/styles.js` l.5286 pose `.tbl.tbl-karten tbody td[data-label]:before{content:attr(data-label)}` — regle posee PLUS BAS que celle que le releve cite (l.5207), donc gagnante ; (2) le banc de la maison `src/modules/fuhrpark/__tests__/agenten-responsive-fahrten.test.jsx` l.141 EXIGE `data-label=` sur chaque cellule d un tableau-carte ; (3) le meme banc l.305 epingle la regle CSS sur `data-label`. Appliquer le correctif demande rendrait ce banc ROUGE. Les cellules gardent donc `data-label`. Clause de preuve : S134-S136-fuhrpark-low.test.js ⑦. |
| LOW | S135-1 | CORRIGE | `b7ca99a58` | les trois destructeurs (Ereignis, Versicherung, Kfz-Kosten) nomment leur refus. |
| LOW | S135-2 | CORRIGE | `b7ca99a58` | `setForm(prev => …)` : ce qui est tape pendant le depot du fichier n est plus ecrase. |
| LOW | S135-4 | CORRIGE | `b7ca99a58` | « Kosten schatzen » lit le montant AVANT la porte et refuse NaN comme le vide (phrase existante de `i18n.js`). |
| LOW | S136-2 | CORRIGE | `b7ca99a58` | le toast du formulaire vehicule porte la meme phrase de repli que le champ : plus de toast vide, plus de jet dans le catch. |
| LOW | S136-3 | CORRIGE | `b7ca99a58` | le mois est calcule hors du `useMemo` et compte dans ses dependances. |
| LOW | S136-8 | CORRIGE | `1c5d23f60` | `if (!fp.fahrzeuge) return;` — la sentinelle ne lit plus une flotte absente. |
| LOW | S137-1 | CORRIGE | `1c5d23f60` | la clef de la cloche TUV porte la date et l etage : un TUV change replace l avis au lieu d en empiler un second. |
| LOW | S137-7 | CORRIGE | `1c5d23f60` | les CINQ lecteurs de jour du module passent par `tageBisBerlin` — le jour est celui de Berlin, NOMME (voir la section « fuseau » plus bas). |
| LOW | S138-4 | CORRIGE | `1c5d23f60` | la cloche de Zuordnung part APRES `sSet` : on n apprend plus un changement qui n a pas eu lieu. |
| LOW | S138-7 | CORRIGE | `1c5d23f60` | le droit passe devant la garde du mois : un appelant sans droit n apprend plus qu un mois est ferme. |
| LOW | S145-1 | CORRIGE | `24043c70c` | `DateiLink` a un `catch` : un refus de lecture debloque la decision au lieu de la geler derriere « Beleg zuerst oeffnen ». |
| LOW | S145-2 | CORRIGE | `24043c70c` | la Schicht du jour se relit a chaque rendu : plus celle de la veille apres minuit. |
| LOW | S145-3 | CORRIGE | `24043c70c` | la marque du refus TUEV vit dans le brouillon (localStorage) : « une fois par vehicule et par date » survit au remontage et au F5. |
| LOW | S145-5 | CORRIGE | `24043c70c` | une Schicht ABSENTE du plan renvoie au choix, en le DISANT — elle ne passe plus la porte du Bloc 17. |
| LOW | S145-8 | CORRIGE | `24043c70c` | les ids des documents derivent de la clef du brouillon : un second essai reecrit les memes octets. |
| LOW | S146-2 | CORRIGE | `24043c70c` | le brouillon est relu quand l identite arrive : il ne s ecrit plus sous la clef « ? » puis par-dessus celui de l homme. |
| LOW | S146-3 | CORRIGE | `24043c70c` | le cache des relances note ce qui est VRAIMENT parti : un envoi echoue repart. |
| LOW | S146-7 | CORRIGE | `34ab96261` | le mois et le jour de la prevision sont ceux de Berlin (`berlinTag`), et la longueur du mois est la vraie. |
| LOW | S146-8 | CORRIGE | `24043c70c` | la clef de la carte porte le statut et le montant libere : le formulaire de revision s ouvre sur la decision, plus sur le premier montage. |
| LOW | S147-2 | CORRIGE | `34ab96261` | `darfVerlust` suit `darfRevidieren` : une seule autorite pour la perte de justificatif. |
| LOW | S147-3 | CORRIGE | `34ab96261` + `b61851b0c` | les deux commandes d argent des soldes sont derriere `darfRevidieren` et une serrure **par ligne de solde** (`lohnLaeuft`). Mon premier correctif n avait qu UN etat compare par `maId` : la seconde ligne ecrasait la premiere. **Second tour** — voir la section dediee. |
| LOW | S147-5 | CORRIGE | `24043c70c` | un seul predicat (`darfFehlendesGeldBuchen`) pour l ecran et la porte : la surcharge SCHREIBRECHTE est lue, et sans elle le Wortlaut 34 tient mot pour mot. |
| LOW | S147-7 | CORRIGE | `24043c70c` | la trace porte l homme COURANT : `r.bearbeiter` n existe pas sur une Rueckzahlung (le champ est `wer`). |
| LOW | S147-8 | CORRIGE | `24043c70c` + `b61851b0c` | un `busy` desarme **les trois** portes pendant l envoi et retombe dans un `finally` qui ne rend que SA serrure. Mon premier correctif laissait `alsFehlend` sans garde d entree et prenait le verrou apres la boite de dialogue. **Second tour** — voir la section dediee. |
| LOW | S148-5 | CORRIGE | `24043c70c` | les ids des tickets sont gardes tant que l envoi n a pas abouti (« nachreichen »). |
| LOW | S148-6 | CORRIGE | `24043c70c` | le `onClick` async est garde : une piece qui ne s ouvre pas le DIT. |
| LOW | S149-1 | CORRIGE | `24043c70c` | les ids des tickets sont gardes tant que l envoi n a pas abouti (« einreichen »). |
| LOW | S149-3 | CORRIGE | `24043c70c` | une marque de lecture par visiteur et par fil (localStorage) : le point rouge s eteint, et un fil deja lu ne se rouvre pas tout seul. |
| LOW | S149-5 | CORRIGE | `24043c70c` | le jour entre dans la clef de requete de « ma semaine ». |
| LOW | S149-6 | CORRIGE | `24043c70c` | les semaines sont lues de la plus RECENTE d abord, et une semaine illisible est sautee au lieu de rejeter toute la requete. |
| LOW | S149-7 | CORRIGE | `24043c70c` | un REFUS se dit, et se dit AVANT l absence : l ecran n affirme plus « Keine Woche im Plan » quand il n a rien pu lire. |
| LOW | S149-8 | CORRIGE | `24043c70c` | meme clef avec le jour, second site. |
| LOW | S150-1 | CORRIGE | `24043c70c` | la semaine se choisit des que la liste arrive, selon la MEME regle que l initialisateur. |
| LOW | S150-3 | CORRIGE | `24043c70c` | meme repli, second site du meme volet. |
| LOW | S151-2 | CORRIGE | `8e413ac83` | `belegByTx` ecarte les Belege effaces : une piece supprimee ne retient plus sa demande hors du pot pauschal. |
| LOW | S151-7 | CORRIGE | `8e413ac83` | le seuil est controle APRES l arrondi : 0,04 ne s ecrit plus en 0, que le lecteur rendrait en 20 % standard. |
| LOW | S151-8 | CORRIGE | `8e413ac83` | le Verlauf lit `betragVorschlag` — le champ que l Anfrage porte vraiment (acceptation ET refus). |
| LOW | S152-1 | CORRIGE | `8e413ac83` | la trace du Belegverlust lit `name` a defaut de `maName` : elle nomme l homme. |
| LOW | S152-2 | CORRIGE | `34ab96261` | `belegPruefen` refuse un montant final qui n est pas un nombre. |
| LOW | S152-3 | CORRIGE | `34ab96261` | un `anfrageId` inconnu ne saute plus la garde du mois : la porte le dit. |
| LOW | S152-4 | CORRIGE | `8e413ac83` | les huit replis de gardes de mois passent par `monatAus`, qui nomme Berlin. |
| LOW | S152-6 | CORRIGE | `34ab96261` | `belegPruefen` et `aufrechnungFreischalten` appellent le KV AVANT la RPC : la verite d abord. |
| LOW | S152-7 | CORRIGE | `8e413ac83` | `monatAus` relit un INSTANT au jour de Berlin : un depot du 30.09 a 22:30 UTC appartient a octobre. |
| LOW | S153-5 | CORRIGE | `8e413ac83` | `gleicheMa` : quand les deux cotes portent un id, c est l id qui tranche ; le nom ne sert que la ou il est seul. |
| ANNEXE | R1-26 | CORRIGE | `8e413ac83` | `fahrzeug_id` ne lit plus le seul champ que rien n ecrit. Quand l id du vehicule EST un uuid, il part ; sinon la maison DIT ce qu elle n a pas pu envoyer. CORRECTION PARTIELLE ASSUMEE, motif en clair plus bas. |
| ANNEXE | R1-27 | CORRIGE | `1c5d23f60` | la cloche en double de `panneMelden` est retiree : une file par cle, un seul ecrivain par evenement. |
---

## Les trois defauts de la partie C reroutes par la coordination

Ils ne sont pas dans mon fichier de lot : le classeur prefixait « src/ » et
ils sont tombes dans le lot fourre-tout L14. La coordination me les a
renvoyes. **Les trois etaient deja faits** — ils etaient decrits dans mon
brief de depart sous forme de consignes, et mon premier paquet de
fahrgemeinschaft s intitule « le mois cloture tient les deux dates, le second
clic rend son acte ». Je n y ai pas retouche ; ils sont nommes ici, comme
demande, parce qu un defaut repare mais absent du rapport compte comme non
fait au moment de la fusion.

| Id | Ou | Verdict | Commit |
|---|---|---|---|
| **JOSAN-V2-L07** (P1) | `src/modules/fahrgemeinschaft/repository.js` · `durchgefuehrtSetzen` | **CORRIGE** — `await monatSperrePruefen(fg.datum, …)` : les economies d un mois deja paye ne changent plus. La garde nomme les deux sens (« Als durchgefuhrt markieren » / « Durchfuhrung zurucknehmen »). | `d73b2d0a2` |
| **JOSAN-V2-L08** (P1) | `src/modules/fahrgemeinschaft/repository.js` · `_fahrten.aendern` | **CORRIGE** — la garde porte aussi `patch.datum` : une Fahrt ne se deplace plus DANS un mois cloture. La meme garde a ete posee sur `_fahrgemeinschaften.aendern` (c est le S133-7 de mon lot) : les deux surfaces, pas une. | `d73b2d0a2` |
| **JOSAN-V2-L12** (P2) | `src/modules/fahrgemeinschaft/repository.js` · `bestaetigen` | **CORRIGE** — la recherche de la FG deja confirmee (par `quelleVorschlagId`) passe AVANT `pruefeKollision` : le second clic rend la confirmation deja posee. Une operation idempotente rend son acte, elle ne crie pas. | `d73b2d0a2` |

Clauses : `src/__tests__/bugs947/l07/S133-7-mois-cloture.test.js` (12 clauses,
6 rouges avant) — elle couvre les deux dates sur les deux `aendern`, la garde
de `durchgefuehrtSetzen`, l idempotence de `bestaetigen` (« zweit.id ===
erst.id » ET « un seul equipage »), et le `stornoKaskade` silencieux.

---

## LE FUSEAU — ce qui a ete mesure, et LA RACINE QUI VOUS REVIENT

C est le theme central de la campagne, et le piege que la coordination m a
nomme : **un correctif qui n est juste que parce que la machine est a Berlin
n est pas un correctif.** J ai donc mesure sur TROIS fuseaux, de part et
d autre de Greenwich, et sur la base INTACTE (`origin/bugs947/base`, dans un
arbre de travail separe).

### Mesure sur la base intacte, mes trois modules

| Fuseau | Clauses | Rouges |
|---|---|---|
| `Europe/Berlin` | 1711 | **0** |
| `UTC` | 1711 | **0** |
| `America/Los_Angeles` | 1711 | **34** |

Ces 34 ne sont pas des bancs fragiles. Un banc fragile verdit sous Berlin et
rougit ailleurs sans que le code soit en cause ; ici le code rend un resultat
**FAUX** sous un autre fuseau, parce qu il lit l horloge de la machine au lieu
de nommer Europe/Berlin. Deux chiffres mesures, pour qu on n ait pas a me
croire :

- `periodenKey("2026-07-01", "monat")` rendait **`2026-06`**. Le Bericht du
  mois de juillet ne trouvait plus une seule Fahrt de juillet.
- `periodenKey("2026-07-13", "woche")` rendait **`2026-W28`** : le lundi
  devenait le dimanche d avant, donc la semaine PRECEDENTE, et tout le volet
  « besondere Fahrten » de la semaine se vidait.

### Mesure sur cette branche

**1890 clauses, 0 rouge, sous les trois fuseaux.** Les 34 sont corrigees,
aucune n a ete silencee, et aucune nouvelle n a ete introduite (verification
des deux cotes, fuseau par fuseau, avant et apres chaque paquet).

### LA RACINE — MA PROPOSITION A ETE REFUSEE AVEC SA MESURE, ET LE REFUS EST MEILLEUR QUE MA PROPOSITION

**Cette section a ete reecrite le 16.10.2026, avant le gel.** Je laisse ce que
j avais mesure, puis ce qui me l a corrige, parce que la correction est plus
instructive que mon constat.

**Ce que j avais mesure, et qui reste vrai :**

```
src/lib/dates.js, ligne 15
export function isoDay(d){return d instanceof Date&&!isNaN(d)
  ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`
  : "";}
```

| Fuseau | `isoDay(dayDate("2026-08-31", 0))` |
|---|---|
| `Europe/Berlin` | `2026-08-31` |
| `UTC` | `2026-08-31` |
| `America/Los_Angeles` | **`2026-08-30`** |

**Ce que je proposais — `isoDay` doit rendre `berlinTag(d)` — EST REFUSE, et le
refus est ecrit et mesure sur l arbre d integration** (`src/lib/dates.js:61-92`).
Je l ai lu, et je retire ma proposition sans reserve. Sa raison, qui ne m etait
pas accessible depuis mon perimetre :

> **`isoDay` sert DEUX familles d entrees.** Des **INSTANTS** (`new Date()`, le
> minuit UTC de `revDate`, et donc `dayDate`) et des **BORNES CONSTRUITES EN
> LOCAL** (`tagStart`, `tagEnde`, `new Date(j,m,t)`). Nommer Berlin est juste
> pour la premiere et **faux pour la seconde** ; lire en local est l inverse. Et
> **rien dans la valeur recue ne dit de laquelle il s agit.** La delegation rend
> ROUGE le banc de l etalon n°252 lui-meme
> (`agenten-zeit-datumsautoritaet`, « tagStart / tagEnde ramenent un jour ISO aux
> bornes LOCALES ») : `isoDay(tagEnde("2026-08-11"))` rendrait « 2026-08-12 »,
> parce que 23:59 UTC vaut 01:59 a Berlin le lendemain.

C est mesure, et c est juste. **Une fonction ne peut pas nommer un fuseau pour
les deux familles.** Mon « correctif d un seul mot » aurait casse l etalon qu il
pretendait servir — c est le meme travers que mes deux correctifs trop larges du
troisieme tour, et ca fait la troisieme fois de la journee : **une reparation
juste pour le cas qu on regarde peut etre fausse pour celui qu on ne regarde
pas.**

**J ai verifie que les deux constats tiennent ensemble**, parce qu un refus
n annule pas une mesure. Mon exemple passait par `dayDate` (`dates.js:53`), qui
part de `revDate(mon)` — c est-a-dire `new Date("2026-08-31")`, **minuit UTC** —
puis decale avec `setDate(getDate()+t)`. **`dayDate` appartient donc a la famille
des INSTANTS**, pas a celle des bornes locales : mon site est bien fautif, et
`isoDay` n est pas le bon endroit pour le reparer.

**Et la reformulation du lot L14 est meilleure que la mienne — je la reprends
telle quelle :** « **un jour nu entre dans la maison comme MINUIT UTC
(`new Date("2026-01-01")`) et est ensuite relu avec des accesseurs LOCAUX. Une
Date batie depuis ses parties, ou une date allemande, traversent sans dommage.
C est une frontiere d ENTREE, pas un formateur.** » Et le lot L01 corrige
justement ma formule : `isoDay` ne lit pas l horloge, il lit **la zone du
poste** ; ce sont ses APPELANTS qui lui passent `new Date()`.

**LA MAISON AVAIT DEJA TRANCHE OU METTRE LA REPARATION, ET C EST OU JE L AVAIS
MISE** : au **site d appel**, par `berlinTag` — mes 25 appels. Il n y a donc
**rien a router de ce cote**, et j ai retire `src/lib/dates.js` de ma table de
routage. La surface des 92 sites restants, les 26 copies de `heuteIso` chez L01
et les `isoDay(revDate(...))` latents vont au chantier d apres, avec l audit des
`revDate` — decision de la fenetre, et elle est bonne : le train ne grossit pas a
deux heures du gel.

**Ce qui reste donc de ma contribution sur ce point, et c est deja beaucoup :**
le patron est confirme (`berlinTag` / `heuteIso` au site d appel), mes 25 appels
le suivent, et **34 rouges de la base sous un autre fuseau sont cures dans mon
perimetre, zero introduit** — mesure sur la base intacte, dans un arbre separe.

### Ce que j ai change pour le fuseau, dans mon perimetre
### Ce que j ai change pour le fuseau, dans mon perimetre

| Fichier | Ce qui est nomme |
|---|---|
| `kraftstoff/logic.js` · `periodenKey` | le jour de Berlin une fois (`berlinTag`), les quatre periodes en decoulent, la semaine ISO calculee en UTC. `kwJahr` a disparu avec les accesseurs locaux : l annee ISO est celle du jeudi, et ce jeudi la porte. |
| `kraftstoff/logic.js` · `monatAus` | un INSTANT (forme avec heure) est relu au jour de Berlin ; un jour ECRIT EN CLAIR n a pas de fuseau et ne se deplace pas. |
| `kraftstoff/verbrauchSchaetzung.js` | 4 lectures de jour (`schichtDesTages`, `planFahrten`, `tagDerAnfrage`, `wochenTage`). |
| `kraftstoff/components/MitAutoRecap.jsx` | 3 lectures de jour. |
| `kraftstoff/components/LeitstandAnfragen.jsx` | le mois et le jour de la prevision (S146-7, deja au paquet `34ab96261`). |
| `fuhrpark/logic.js` | `tageBisBerlin` remplace `tagAnfang`, et les CINQ lecteurs y passent : `tuevInfo`, `tuevWartungInfo`, `ereignisZeitlage`, `tuevMeldungStufen`, `fuehrerscheinStatus`. Les deux derniers coupaient la fin du jour SUR LE POSTE (`+ "T23:59:59"`). |
| `fahrgemeinschaft/` | `logic.js` (3), `menue.js` (1), `repository.js` (1), `FahrgemeinschaftBereich.jsx` (2). |

**Mon premier correctif de S137-7 etait a moitie juste, et je le dis.** Il
lisait « une date nue est un JOUR » — ce qui etait le defaut a reparer — mais
il le lisait en heure LOCALE. Sous Los Angeles, un TUV echu de la veille se
lisait « dringend » au lieu de « abgelaufen ». C est exactement le piege que
la coordination m avait nomme, et je suis tombe dedans au premier tour. Le
paquet `0f6f5dafb` le corrige et mes propres clauses ont ete durcies en
consequence.

---

## Les bancs existants que j ai corriges — NEUF, aucun affaibli

La regle que j ai suivie est celle que la coordination a validee sur mon
`agenten-axe-r14` : **on corrige la FORME, on garde ou on renforce
l INTENTION, et le motif s ecrit sur place, dans le banc.** Jamais un seuil
baisse, jamais une clause retiree.

| Banc | Ce qui a change | Pourquoi ce n est pas un affaiblissement |
|---|---|---|
| `fahrgemeinschaft/__tests__/agenten-axe-r14-a3-a5-a6-a7-leben-raender.test.js` | la clause du double `bestaetigen` attend `zweit.id === erst.id` au lieu d une Kollision | elle garde « un seul equipage » ET exige en plus l egalite des identites : une operation idempotente doit rendre SON acte. **Clause validee par la coordination comme le modele a suivre.** |
| `fuhrpark/__tests__/agenten-konf2-S45-die-letzte-tuer-des-rueckwegs.test.js` | compte de portes gardees **monte** 18 → 19 | le texte de la clause dit lui-meme qu il faut le monter a la main quand une porte s ajoute, jamais l adoucir. J ai ajoute une porte (S138-2). |
| `fuhrpark/__tests__/agenten-r12-tuev-stufen.test.js` | la clause ⑨ vise la nouvelle clef deterministe | elle ajoute une clause : aucun hasard, aucune horloge dans la clef. |
| `fuhrpark/__tests__/lot-g-455-die-effizienz-in-der-fahrzeugliste.test.jsx` | octobre compte 31 jours, plus 30 | la clause mesurait un mois de 30 jours en octobre : c etait la fixture qui etait fausse, pas la promesse. |
| `fuhrpark/__tests__/repository.test.js` et `.../agenten-r12-periode-spur.test.js` | deux fixtures de remise utilisent le jour courant | elles posaient une date ANTERIEURE a l instant que `zuordnen` estampille, ce que la nouvelle regle §IV de S137-8 refuse a juste titre. |
| `fuhrpark/__tests__/agenten-konf2-S46-der-weg-hinaus-aus-der-stille.test.js` | la regex d Abbrechen accepte `verlassenUndSchliessen` | la promesse (« on peut sortir ») est intacte ; seul le nom du gestionnaire a change (S136-1). |
| `kraftstoff/__tests__/n139-mehrere-belege-je-anfrage.test.js` | la clause ⑧ vise la nouvelle boucle de depot | elle exige toujours que CHAQUE document soit depose et que la liste complete voyage, et exige **en plus** que l identifiant soit REJOUABLE (S145-8). |
| `kraftstoff/__tests__/agenten-r15-monatsschnitt.test.js` | la clause KETTE vise la coupe de Berlin, plus la coupe « locale » | elle garde tout : une seule coupe, la meme pour les deux surfaces, jamais sur le texte UTC. Elle exige **en plus** qu aucun accesseur de l horloge locale ne subsiste dans `periodenKey`. |
| `fuhrpark/__tests__/agenten-axe-r15...`, `agenten-axe-r12-a1-a15`, `agenten-axe-r12-a5-a6`, `agenten-szenario-s44`, `fahrgemeinschaft/__tests__/smart-s5`, `kraftstoff/__tests__/agenten-phase2-...-11-tuev-an-der-tuer` | la FIXTURE nomme Berlin (`berlinTag`, ou un decalage `+02:00` sur l instant) | **les six avaient la meme faiblesse** : elles construisaient « aujourd hui », « le soir du 31 » ou « le jour J » avec les accesseurs LOCAUX. Tant que le code lisait aussi l heure locale, les deux erreurs s annulaient. Le code nommant Berlin, la fixture doit le nommer. La promesse mesuree ne bouge pas d un mot — elle vaut maintenant sous **n importe quel** fuseau, ce qui est PLUS exigeant qu avant. |

**Un banc que je n ai PAS touche, exprès :** `agenten-bauE-kachel-beleg-fehlt`
et `w416-verbrauch-schaetzung`. Ils accusaient `isoDay` ; j ai repare le code
de mon module, pas la mesure. Ils sont verts parce que le code est juste, pas
parce que la clause a ete adoucie.

---

## Trouve en chemin — hors du fichier de lot

Quatre choses que l audit ne nomme pas et que j ai reparees, parce qu elles
etaient dans mon perimetre et de la meme famille que ce qu on me demandait.

**Et une chose que je n ai PAS reparee, parce qu elle n est pas a reparer —
mais qu il faut savoir avant la fusion.** `src/diagnose/gate-sweep.json` est un
artefact ENGENDRE : `src/__tests__/gate-sweep.test.js` le REECRIT quand on le
joue. En jouant les bancs de mon rayon je l ai donc modifie dans mon arbre de
travail, et je l ai **rendu a son etat du depot** (`git checkout --`) : il n est
dans aucun de mes commits. Ce qu il disait quand il a ete reecrit sur ma
branche vaut pourtant un mot, parce que c est une mesure : `"gruen"` passe de
**4086 a 4089** et `"ohne"` de **3295 a 3292** — autrement dit mes gardes neuves
font passer trois contröles de « sans objet » a « vert », et `"rot"` ne bouge
pas (11). Le registre que la coordination cite (`4040 / 59 / 3293`) se
deplacera donc a la fusion, dans le bon sens. **Il faudra rejouer la sonde apres
la fusion des seize lots** ; ce n est pas a un lot de la rejouer seul, son
chiffre ne voudrait rien dire.

| Nom que je leur donne | Ou | Quoi | Commit |
|---|---|---|---|
| **L07-MOIS-2** | `fahrgemeinschaft/repository.js` · `durchgefuehrtSetzen` | (= le JOSAN-V2-L07 que la coordination m a renvoye ensuite) aucune garde de mois : les economies d un mois deja paye changeaient | `d73b2d0a2` |
| **L07-MOIS-1** | `fahrgemeinschaft/repository.js` · `_fahrten.aendern` | (= JOSAN-V2-L08) seule l ANCIENNE date etait gardee | `d73b2d0a2` |
| **L07-IDEM-1** | `fahrgemeinschaft/repository.js` · `bestaetigen` | (= JOSAN-V2-L12) la Kollision avant l idempotence | `d73b2d0a2` |
| **S134-2 (etendu)** | `fuhrpark/components/FuhrparkBereich.jsx` | l audit nomme DEUX lecteurs d octet nus ; il y en avait **quatre** dans le meme ecran (`anhangOeffnen`, `rechnungOeffnen`). Les quatre sont gardes, et une clause verifie qu il n en reste aucun. | `b7ca99a58` |

---

## A ROUTER — ce qui sort de mon perimetre

| Fichier | Ce qu il faut y faire | Pourquoi je ne l ai pas fait |
|---|---|---|
| **`src/i18n.js`** | **UNE** phrase neuve a traduire ×6 : `"Daten konnten nicht geladen werden."` | les clefs d i18n sont au lot L02 (consigne de CONSIGNES.md). La phrase s affiche correctement en allemand sans entree (`tt()` rend la chaine telle quelle) ; les cinq autres langues retombent sur l allemand jusqu a la traduction. Elle sert le S149-7 (« un refus se dit, il ne se deguise pas en absence »). Toutes mes autres phrases reutilisent un libelle existant — notamment `"Bitte Betrag angeben."` pour S135-4 et `"Diese Schicht ist nicht mehr im Plan — bitte neu wählen."`, cette derniere composee de mots deja presents. |
| `src/legacy/App.jsx` l.15185 | `isoDay(revDate(week.monday))` — meme famille | seul L01 y ecrit (consigne de CONSIGNES.md). Je l ai lu pour comprendre le montage de `MitAutoRecap` : il le monte **sans `key`**, ce qui est la cause exacte du S149-2 que j ai repare dans le composant. **Rectification du 16.10 : L01 l a mesure et c est un defaut LATENT, pas vif** — et il precise, a juste titre, qu il n y a pas de piege d heure d ete, « les accesseurs locaux appliquent le decalage DE L INSTANT, pas celui d aujourd hui ». **Va donc au chantier post-train avec la surface des 92 sites, par decision de la fenetre — plus rien a faire ici.** |
| **`src/lib/assistent/handbuch.js` l.243** | `const stände = new Set();` — un identifiant declare avec un umlaut, **en code de production** | hors perimetre. Il ne casse rien aujourd hui (JavaScript accepte ce nom, il n est pas exporte), mais le lot L08 a signale ce genre de nom comme « le seul du depot » : il y en a **neuf**, listes dans la section « identifiants accentues » ci-dessous, dont celui-ci est le seul hors des bancs. |
| **`src/__tests__/v10.be-semoire.test.js` l.1203-1204** (clause ⑩) — **RETOURNE DEPUIS, commit `3d3a169a6`, voir « LES DEUX TEMOINS RETOURNES »** | remplacer une assertion qui gele la FORME de mon code par la meme assertion sur sa PROPRIETE — patch exact ci-dessous | hors perimetre (`src/__tests__/` hors `bugs947/l07/`). **C est une regression A MOI** : verte sur la base (81/81), rouge sur ma branche (80/81). La clause exige litteralement `for (const d of dateien) { const id = uid(); await saveFile(id, d); dateiIds.push(id); }`, or mon S145-8 a remplace ce `uid()` neuf-a-chaque-tentative par des ids DERIVES de la clef du brouillon. **Son intention est intacte** — les pieces s enregistrent toujours avant `einreichen` — c est sa forme litterale qui est perimee. Je ne corrige pas un banc hors de mon perimetre sans y etre autorise ; le patch est pret. |
| **`src/__tests__/lauf500.familie06.test.js` l.249** (clause S144) — **RETOURNE DEPUIS, commit `3d3a169a6`, voir « LES DEUX TEMOINS RETOURNES »** | une seule ligne, un seul mot : `S.anfragen.find((a) => a.id === "a1")` devient `S.anfragen.find((a) => a.id === r.anfrage.id)` | hors perimetre. **C est ma regression aussi** : verte sur la base (35/35), rouge chez moi (34/35) — et c est un PLANTAGE, pas un texte : `Cannot read properties of undefined (reading 'belegVerlust')`. Son montage appelle `einreichen({ id: "a1", … })` et mon S152-8 fait desormais poser l id par la maison. **Tout le reste du fichier est deja agnostique** : il lit `a.id` ou `r.anfrage.id` partout ailleurs — cette ligne est la seule a avoir recopie « a1 » en dur. J ai mesure le rayon : dans TOUT le depot, `lauf500.familie06.test.js` est **le seul** fichier qui choisisse l id d une demande (deux appels, dont un qui attend un refus). Le durcissement ne casse donc qu une ligne, et elle est a reparer, pas a contourner. |
| **`src/lib/demo/unterkunftPruefung.demodata.js`** (le semis de demonstration) | donner a la demande un vrai `schichtId` + `schichtInfo.datum`, et supprimer son `createdAt` — recette complete et VERIFIEE dans la section « ① k345 » | **hors de mon perimetre ET de celui de L13** : hors de tout perimetre, donc il faut une tranche de la fenetre. Il depose avec `schichtId: null` et un `createdAt` recule, c est-a-dire qu il vivait de ce que `S152-8` ferme. **Banc `k345` : 12/13 chez moi avec le semis intact, 13/13 avec la recette** (appliquee dans mon arbre pour mesurer, puis rendue — elle n est dans aucun commit). Je n ai pas rouvert la cloture pour verdir un banc. |

**LE PATCH EXACT POUR `v10.be-semoire.test.js` ⑩**, pour que la coordination
l applique en un geste. A la place des deux lignes 1203-1204 :

```js
    expect(ANFRAGE, "les pieces sont enregistrees AVANT l envoi de l Anfrage")
      .toMatch(/await saveFile\([^)]*\);[\s\S]{0,300}await kraftstoff\.einreichen\(\{/);
    // BUGS-947 L07 · S145-8 : les ids des pieces DERIVENT desormais de la clef
    // du brouillon, au lieu d un `uid()` neuf a chaque tentative. Un envoi
    // refuse puis reessaye reecrit donc les MEMES octets au MEME endroit, y
    // compris apres un F5 — avant, chaque clic laissait une serie orpheline
    // dans le magasin, sans demande qui la nomme.
    expect(ANFRAGE, "et leurs ids ne sont plus frappes a chaque tentative")
      .toMatch(/const dateiIds = dateien\.map\(\(_, i\) => `file-\$\{ruf\}-\$\{i\}`\);/);
```

La premiere moitie garde l intention d origine — l enregistrement precede
l envoi — en cessant d en geler la forme. La seconde AJOUTE ce que la clause ne
mesurait pas : que les ids soient stables d une tentative a l autre. Le banc
devient donc plus exigeant, pas moins.

**Table de correspondance v1 ↔ uuid des vehicules (R1-26) :** elle n existe
pas dans ce depot. `fuhrparkRepository.liste()` ne rend aucun uuid, et les
fiches de vehicules portent des ids v1 (« fz-caddy »). J ai donc fait ce qui
pouvait l etre dans mon perimetre : quand l id EST deja un uuid il part, et
quand il ne l est pas **la maison DIT ce qu elle n a pas pu envoyer** — meme
patron que `rpcBeleg` pour `transaktion_uuid` et que `fuhrpark/repository.js`
l.1590 pour la Zuordnung. Le champ ne part plus TOUJOURS vide, et le silence
s arrete. **La correspondance arrive avec la bascule tables** : c est la meme
attente que pour `schicht_id`, deux lignes plus bas dans le meme payload.
Rien a router de ma part, mais la limite est assumee et ecrite, pas cachee.

---

## Ce que mes clauses mesurent, et ce qu elles ne peuvent pas mesurer

L environnement de test de cette maison est **`node`** (`vite.config.js`) :
pas de DOM, pas de jsdom. Un grand nombre des defauts LOW de ce lot vivent
dans le **rendu d un composant React**. Pour ceux-la, mes clauses lisent la
**SOURCE** — c est l idiome de la maison elle-meme
(`agenten-datumfeld.test.jsx`, `agenten-responsive-fahrten.test.jsx`,
`agenten-konf2-S45...`). Je le dis ici sans le maquiller : **une assertion de
source prouve que le geste est ecrit, pas qu il se produit a l ecran.**

Ce qui peut etre rejoue pour de vrai l est, et c est la majorite de ce qui
compte : toutes les gardes de mois, tous les controles de droit, l idempotence
de `bestaetigen`, la cloche unique de `panneMelden`, la lecture des nombres
allemands, l OCR, la consommation plein-a-plein, `periodenKey` sous trois
fuseaux, `gleicheMa`, `pauschalKraftstoff`, le seuil de consommation,
`darfFehlendesGeldBuchen` **et la porte du depot qui le cite**, les cinq
lecteurs de jour du fuhrpark en valeurs absolues, et le trieur de semaines de
`VerbrauchMeineWoche` (extrait de la source et rejoue).

Pour deux cas j ai rejoue l EXPRESSION exacte prise dans la source, faute de
pouvoir rendre le composant : la garde de S135-4 (avec le `zahl` de cet ecran,
ce qui prouve que `NaN` et `null` passaient) et le decalage des verdicts
d adresse de S146-1.

---

## Les interdits

Respectes, sans exception : **aucun deploiement**, aucun `wrangler`, aucun
`npm run test:db`, aucun script qui ecrit ou remet a zero, **aucun plafond ni
seuil de banc monte** (le seul compte qui monte, 18 → 19 portes gardees, est
celui que la clause elle-meme ordonne de monter a la main quand une porte
s ajoute), aucune fusion dans `v2-socle`, aucun `push --force`, **aucune PR
ouverte**. La base de production n a pas ete touchee. Messages de commit en
ASCII sans accents, chacun fini par la ligne `Co-Authored-By`.

Rien d autre n a ete ecrit dans `docs/AUTOPILOT/BUGS-947/` que ce fichier.

## Verification des noms neufs (piege relaye par la coordination)

Avant d exporter quoi que ce soit, j ai cherche le nom dans tout le depot. Mes
trois exports neufs — `darfFehlendesGeldBuchen` (kraftstoff/logic.js),
`monatsTage` et `einsatzTageImMonat` (fuhrpark/effizienz.js) — **n existent
nulle part ailleurs**. Deux locaux non exportes portent un nom deja pris
ailleurs, sans collision possible : `UUID_RE` (aussi `const` local dans
`notifications/notifyForm.js`, meme expression) et `tageBisBerlin` /
`nachKw` / `gelesenLesen` / `gelesenSchreiben` / `umwegStatusOhne`, tous
locaux a leur fichier. Et je suis bien un appelant de `schichtLage` :
`kraftstoff/repository.js` l.420 fait `const lage = await schichtLage(id)` —
c est l asynchrone de `data/schichtTor.js`, correctement attendu. Rien a
reparer de ce cote.

## LE RELAIS DU DROIT — trois serrures que personne ne nourrissait

Le second piege relaye par la coordination (« un objet de facade qui laissait
tomber le quatrieme argument en silence ») ne s est pas presente une fois : il
s est presente **trois fois, chez moi**, et je ne l avais pas vu au moment ou
j ai ecrit les premieres versions de ces lignes de rapport. Je l ai trouve en
remontant chaque porte du site d appel jusqu au depot, apres le message de la
coordination. **Une serrure que personne ne nourrit ne ferme rien.**

| Porte | Le releve | Ce qui etait vrai | Ce qui ne l etait pas |
|---|---|---|---|
| `fuhrpark` · `panneStatusSetzen` | S138-2 | le depot refuse bien ce qu il recoit, et la clause le prouve en l appelant en direct | l ecran du Fuhrpark injecte le droit **en un seul endroit**, dans une liste de dix portes — celle-ci n y figurait pas. Le depot lit `patch?.rolle`, l ecran ne le posait jamais, et `fuhrparkRechtFehler(null, …)` rend `null`. |
| `kraftstoff` · `rueckzahlungAnfordern` | S152-5 | idem | servie par `aktion`, qui ne passe **ni role ni surcharge** — alors que `entscheidung`, ecrit vingt lignes plus haut dans le meme fichier, existe exactement pour cela. |
| `kraftstoff` · `rueckzahlungErledigen` | S152-5 | idem | idem. |

Et un quatrieme cas, moins grave mais de la meme famille : `belegPruefen`
(S147-1) recevait son droit **parce que le composant pensait a le passer**.
C est fragile : le prochain site d appel l oubliera. Elle passe maintenant par
`entscheidung`, comme ses voisines ; `...args` restant pose en dernier dans le
relais, le droit explicite du composant garde la main.

`vorschussFehlend` (S147-5), lui, est le seul `aktion` legitime : son relais
DESTRUCTURE `rolle` des arguments pour le passer en troisieme position a
l ancienne signature du depot
(`({ akteur, rolle, ...a }) => kraftstoffRepository.vorschussFehlend(a, akteur, rolle)`).
Le droit arrive bien, et `schreibRechte` voyage dans `a`.

**Les clauses d origine n avaient pas menti** — elles mesuraient le depot, et
le depot est juste. Ce qu elles ne mesuraient pas, c est le CHEMIN. Les
paquets d avant restent valables ; il manquait le relais.

**La nouvelle clause ne vise pas mes trois portes : elle les balaye toutes.**
`src/__tests__/bugs947/l07/L07-RELAIS-du-droit.test.js` liste, dans le depot,
TOUTE porte qui appelle `entscheidungsRechtFehler`, `revisionRechtFehler` ou
`fuhrparkRechtFehler` (il y en a 11 cote kraftstoff, 15 cote fuhrpark), et
exige que chacune recoive le droit de son relais — avec deux exceptions
nommees et motivees sur place : `fahrzeugAnfrageStellen` et `panneMelden`, les
deux gestes du Mitarbeiter, qui n a aucun droit d ecriture dans ce module. La
prochaine porte a qui l on ajoutera un controle tombera donc dans cette
clause, et pas en production. Verifiee rouge avant le correctif : elle nomme
exactement `belegPruefen, rueckzahlungAnfordern, rueckzahlungErledigen` et
`panneStatusSetzen`.

## Un mot sur une porte que je n ai PAS ouverte

S147-5 demandait de faire lire la surcharge `SCHREIBRECHTE` par la porte
`vorschussFehlend`. Je l ai fait — **mais sans elargir la porte par defaut.**
La liste STANDARD du domaine `kraftstoff` est
`["master", "chefin", "kraftstoff"]`, alors que la porte etait ecrite
`rolle === "kraftstoff" || rolle === "master"`, et le fichier porte en clair
la raison : **Wortlaut 34, « seul le Tank-Manager tranche »**. Brancher
`darfSchreiben` tel quel aurait donne a la Geschaftsfuhrung le droit de bucher
un « fehlendes Geld » — ce n est pas a un releve d audit LOW d ouvrir cette
porte-la. Donc : **sans surcharge, rien ne change** ; avec une surcharge qui
NOMME des roles, la decision ecrite de l entreprise est suivie. Et l ecran
cite le MEME predicat que la porte, pour ne jamais montrer un bouton qui
refusera ni cacher une porte que la maison a ouverte.

## SECOND TOUR — LA LECON DU LOT L02, APPLIQUEE A MES PROPRES LIGNES

La coordination a relaye ce que L02 avait trouve chez lui : il avait ajoute
`setWelt(null); weltRef.current = null;` **par symetrie** avec un endroit
voisin, et ces deux lignes detruisaient ce que la porte venait d ecrire — un
compte sans droit de Disposition passait de REFUSE a **SILENCIEUSEMENT
ADMIS**. La question m a ete posee en ces termes : « as-tu ajoute un oubli d
etat — un `setX(null)`, un `ref.current = null`, une remise a zero — parce qu
un endroit VOISIN le faisait ? Ne reponds pas de memoire : rejoue. »

**Je l ai rejoue.** J ai extrait de mon diff toutes les lignes AJOUTEES qui
remettent un etat a sa valeur vide :

```
git diff origin/bugs947/base..HEAD -- src/modules | grep '^+' \
  | grep -E 'current = null|set[A-Z][A-Za-z]*\((null|\[\]|""|\{\}|false|0)\)'
```

**Treize lignes** (et non dix-sept : le compte brut de la coordination
comptait aussi des lignes deplacees, pas ajoutees). J ai verifie chacune
contre la regle de L02 — *est-ce que quelque chose a ECRIT cet etat juste
avant mon oubli ?* Onze sont des remises a zero d un BROUILLON apres un
enregistrement reussi, ou des mises a zero d un compteur de course : rien n y
ecrit apres elles. **Deux etaient de vrais defauts, de la meme famille que
celui de L02 : un oubli qui detruit ce qu un autre ecrivain vient de poser.**
Les deux sont dans des verrous que j avais poses moi-meme a la ronde
precedente.

### S147-8 — `LeitstandRueckzahlungen.jsx`

| | |
|---|---|
| **Ce que j avais pose** | un verrou `busy` par Rueckzahlung, pris dans chaque porte, rendu dans un `finally` |
| **Le defaut, premier volet** | `alsFehlend` n avait **aucune garde d entree** (`if (busy) return;`). Elle pouvait donc partir pendant qu `anfordern` ou `erledigen` courait — et son `finally { setBusy(null) }` liberait alors le verrou de **L AUTRE**. Les trois boutons se rearmaient en pleine volee, exactement ce que ce verrou existe pour empecher. |
| **Le defaut, second volet** | son `setBusy(r.id)` etait pose **APRES** la boite de dialogue, qui exige un motif obligatoire **multiligne**. Pendant tout le temps de la saisie — plusieurs secondes, un homme qui tape — le verrou valait `null` et les deux autres boutons restaient armes sur la MEME Rueckzahlung. |
| **Ce que ca coute** | un double chemin sur la meme dette : `rueckzahlungErledigen` passe une fois en « zurückgezahlt » et une fois en « fehlendes Geld gebucht », et `vorschussFehlend` ecrit la dette au compte carburant d un homme qui a peut-etre deja rembourse. |
| **Le correctif** | la garde d entree sur **les trois** portes ; le verrou pris **AVANT** la boite (l annulation sort par le `finally`, qui le rend) ; et une liberation qui ne rend **que ce qu elle a pris** : `const gib = (id) => setBusy((b) => (b === id ? null : b));` |

La derniere precaution est redondante tant que les trois gardes tiennent ;
elle supprime la **classe entiere** de defauts si une quatrieme porte s ajoute
un jour sans garde. C est exactement la forme que L02 aurait voulue chez lui.

### S147-3 — `LeitstandBelege.jsx`

| | |
|---|---|
| **Ce que j avais pose** | `const [lohnBusy, setLohnBusy] = useState(null);` et deux controles grises par `lohnBusy === s.maId` |
| **Le defaut** | **un seul** etat pour un ecran qui a **une ligne de solde par Mitarbeiter**. Toucher une seconde ligne ecrasait le `maId` de la premiere : le controle de la premiere **se rearmait alors que sa demande courait encore**, et la premiere qui finissait posait `null` et liberait les deux. |
| **Le defaut, second volet** | la liberation n etait pas dans un `finally`, mais apres le `catch` : elle etait atteinte, mais un `toast` qui jette (il est optionnel, donc appele derriere `toast &&`) laissait le controle grise **pour toujours** jusqu au remontage. |
| **Ce que ca coute** | `lohnabzugVorschlagen` propose deux fois le meme abattement sur le salaire d un homme. Le magasin lit puis ecrit le KV sans verrou — c est ecrit en clair dans le fichier — donc rien en aval ne rattrape le doublon. |
| **Le correctif** | un **ENSEMBLE** : `useState(() => new Set())`, `lohnLaeuft/lohnNimm/lohnGib`, chaque ligne tient sa propre serrure, chaque main ne rend que la sienne (`if (!b.has(maId)) return b;`), et la liberation passe dans un `finally`. |

### La mesure

`src/__tests__/bugs947/l07/L07-VERROUS-second-tour.test.js` — **9 clauses**,
**les 9 rouges sur le code d avant** (`git stash` des deux composants, rejeu,
puis `git stash pop`). Elle lit la source pour la FORME du verrou (garde,
ordre de la prise par rapport a la boite, `finally`) et **rejoue a la lettre**
les deux reducteurs pour la SEMANTIQUE — la sequence exacte du defaut :
« `anfordern` court sur r2, `alsFehlend` finit sur r1 » doit laisser r2
verrouille ; « on touche la seconde ligne pendant que la premiere court » doit
laisser les deux verrouillees. Les deux clauses de rejeu **exigent aussi que
la source porte les reducteurs a la lettre**, sinon elles mesureraient autre
chose que l ecran.

Un detail de methode : mes commentaires de motif **citent le code d avant**
(`lohnBusy === s.maId`, `setBusy(null)`). Une clause qui cherche l ABSENCE de
l ancien code tombait donc sur ma propre explication — je m etais deja fait
prendre a ce piege plus tot dans ce lot. Les clauses d absence lisent donc le
**code seul**, et une derniere clause interdit qu un motif de fin de ligne
cite l ancienne forme, ce qui les rendrait aveugles sans qu on le voie.

### Deux clauses du premier tour RESSERREES (aucune affaiblie)

Mes propres clauses du premier tour gelaient le verrou **sous sa forme
fautive** — c est par la que le defaut avait survecu :

| Clause | Ce qu elle demandait | Ce qu elle demande maintenant |
|---|---|---|
| `S145-S150-ecrans-kraftstoff-low.test.js` · S147-8 | la garde d entree sur **deux** portes sur trois, et `finally { setBusy(null); }` | la garde sur **les trois**, et `finally { gib(...) }` — une liberation qui ne rend que sa serrure |
| `S146-S150-ecrans-kraftstoff.test.js` · S147-3 | `disabled={!darfRevidieren \|\| lohnBusy === s.maId}` | `disabled={!darfRevidieren \|\| lohnLaeuft(s.maId)}` — la serrure PAR LIGNE |

Le motif est ecrit en place, dans les deux fichiers. **Aucun seuil n a ete
baisse, aucun banc n a ete rendu plus permissif** : les deux clauses demandent
strictement plus qu avant.

## LES IDENTIFIANTS ACCENTUES (question du lot L08)

L08 demande : « as-tu introduit un identifiant avec un caractere accentue ou
un umlaut ? » **Non — et j ai mesure, pas repondu de memoire.**

J ai passe un depouilleur a etat (blocs `/* */`, commentaires de ligne,
chaines simples, doubles et gabarits) sur **les 59 fichiers de mon diff**,
puis scanne les SITES DE DECLARATION (`const`/`let`/`var`/`function`/`class`,
parametres, cles raccourcies) a la recherche d un caractere hors ASCII.

**Dans mes 59 fichiers : aucun.** Mes noms neufs sont tous en ASCII
(`darfFehlendesGeldBuchen`, `monatsTage`, `einsatzTageImMonat`,
`tageBisBerlin`, `nachKw`, `lohnLaeuft`, `lohnNimm`, `lohnGib`, `nimm`,
`gib`, `codeSeul`, `porte`, …) — y compris les `ae/oe/ue` ecrits en clair la
ou l allemand aurait mis un umlaut (`laeuft`, `Rueckzahlung`, `monatsWache`).
Les accents ne vivent que dans les **commentaires** et dans les **chaines
d interface** (ou ils sont justes et attendus).

**En revanche la mesure contredit un point du releve de L08** (« le seul du
depot »). Le meme depouilleur, passe sur tout le depot, trouve **neuf**
identifiants declares avec un accent ou un umlaut, tous hors de mon
perimetre, tous verifies ligne a ligne :

| Fichier:ligne | Declaration |
|---|---|
| `src/lib/assistent/handbuch.js:243` | `const stände = new Set();` — **seul en code de production** |
| `src/__tests__/lauf4/befunde-04-fahrtstatus-als-praesenz.test.js:178` | `const posé = (zb) => ({ ...zb,` |
| `src/__tests__/lauf4/d2-waisenzeile-nichts-angehakt.test.js:72` | `const ignorés = new Set([...])` |
| `src/__tests__/lauf4/d2-waisenzeile-nichts-angehakt.test.js:89` | `const trouvés = [];` |
| `src/__tests__/vt2609/hauswahl-doublure-dom.js:222` | `const hülle = new Elt("div", ...)` |
| `src/modules/datencenter/__tests__/agenten-phase2-lohn-entscheidung-28-die-lohndatei-im-zentrum.test.js:80` | `const stände = dokumente.map(...)` |
| `src/modules/material/__tests__/agenten-r11-lagerwert-und-schnellfeld.test.js:150` | `const malformé = inventarArtikelFehler(...)` |
| `src/modules/notation/__tests__/agenten-axe-r20-t-frontieres-die-nachbarn-und-das-geld.test.js:74` | `const posé = await notationRepository.bewertungEinmalig({` |
| `src/modules/notation/__tests__/n206-das-schema-aenderte-sich-spurlos.test.js:47` | `const barème = (p) => notationRepository.regelnSpeichern(...)` |

Aucun n est exporte, donc aucun ne casse rien aujourd hui : JavaScript accepte
ces noms. Mais si le depot veut la regle « identifiants en ASCII », **il y en
a neuf a reprendre, pas un**, et un seul est en code de production. **Je ne
les touche pas : ils sont hors de mon perimetre** — c est a router.

## LES DEUX ROUGES DE FUSION QUE L13 M ADRESSE — LES DEUX SONT A MOI

Le lot L13 a mesure, sur `origin/bugs947/integration` (tete `1c0908036`), deux
bancs verts sur la base et rouges apres la campagne, et il me les a adresses.
**Je les ai reproduits, et les deux sont de moi.** Les deux viennent du meme
travers : un correctif juste dans son intention, mais TROP LARGE.

### ① `k345-der-demo-samen-doppelt-nichts` — « une demande au-dessus du budget doit se voir »

**Cette section a ete REECRITE : ma premiere reponse etait fausse, et c est le
lot L13 qui l a arretee a temps en RETIRANT son propre conseil.** Je laisse les
trois temps, parce que le chemin vaut plus que la conclusion.

**Temps 1 — ce que L13 avait route.** Deux correctifs probables sur
`einreichen` : remettre l etalement `...anfrage` en dernier, ou
`createdAt: clean(anfrage.createdAt) || new Date().toISOString()`.

**Temps 2 — ce que j ai fait, et pourquoi c etait faux.** J ai reproduit le
rouge (sur un arbre detache sur `origin/bugs947/integration`, `1c0908036` :
`expected +0 to be 1`, cette seule clause sur 13), j ai trouve le desaccord
reel — **le verrou du mois clos, une ligne plus haut, juge
`monatDerAnfrage(anfrage)`, c est-a-dire le `createdAt` DE L APPELANT, pendant
que la maison en ecrivait un autre : la porte jugeait un mois et la piece
tombait dans un second** — et j ai choisi de les reconcilier **en gardant le
`createdAt` de l appelant** (avec un lecteur qui n acceptait qu un ISO lisible).
Le banc passait au vert.

**C etait rendre a l appelant exactement le pouvoir que le releve S152-8 voulait
lui retirer** : choisir le mois dont la cloture protege sa demande. Mon lecteur
refusait bien un mois DEJA clos — ma clause le mesurait — mais il laissait
reculer la demande dans n importe quel mois encore OUVERT, et ce mois finira par
etre arrete. **Le releve nommait ce geste en clair** (« un `createdAt` recule »).
L13 a retire son conseil de lui-meme, en une phrase que je reprends : « un rouge
de banc ne se paie pas avec la reouverture d une cloture ». Il avait raison, et
j avais tort de le suivre.

**Temps 3 — la vraie reparation, par l AUTRE bout.** Le desaccord ne se repare
pas en rendant la main a l appelant, mais en faisant **lire au VERROU le mois que
la maison va ECRIRE** :

```js
const jetzt = new Date().toISOString();
await monatsTor(monatDerAnfrage({ ...anfrage, createdAt: jetzt }));
...
const neu = { ...anfrage, id: uid(), status: "eingereicht", createdAt: jetzt, … };
```

Les deux parlent alors du meme mois, **toujours**, et pas un gramme de pouvoir ne
passe a l appelant. `S152-8` reste entier. Le mois de la **Schicht** garde la
priorite quand il y en a une — c est la fiche d Abbildung de `annehmen`, mot pour
mot.

**ET CELA FERME UN TROU QUE PERSONNE N AVAIT NOMME, ni l audit, ni L13, ni moi au
premier tour.** Une **Besonderheit** — demande sans Schicht, le cas meme que
`monatDerAnfrage` est ecrit pour servir — n annonce aucune date. Le verrou
recevait donc `monatAus(undefined)`, c est-a-dire la chaine vide, et
`monatsTor("")` **ressort aussitot** (« date inconnue : pas un interdit »). **Il
ne regardait RIEN.** On pouvait deposer une Besonderheit dans un mois deja arrete
— le geste meme que ce verrou existe pour refuser. Il lit maintenant l horloge de
la maison, qui n est jamais inconnue. **Une clause le mesure, et elle est rouge
sur la base.**

**Et le banc `k345` ? Il reste ROUGE chez moi, et je le laisse — avec sa mesure
et son correctif.** Parce que **le code a raison, c est le DECOR qui a tort** :
le semis `src/lib/demo/unterkunftPruefung.demodata.js` depose avec
`schichtId: null` **et** un `createdAt` recule sur le jour voulu — il vivait
exactement de ce que `S152-8` ferme. Le fichier est **hors de mon perimetre ET de
celui de L13**, donc hors de tout perimetre : il faut une tranche de la fenetre.

**J AI VERIFIE SA RECETTE PLUTOT QUE DE LA RELAYER.** Je l ai appliquee dans mon
arbre de travail, joue le banc, puis **rendu le fichier** (`git status` sur
`src/lib/demo/` est vide, elle n est dans aucun commit) :

| Mesure | Resultat |
|---|---|
| `k345` sur ma branche, semis intact | **12/13** — une rouge, « expected +0 to be 1 » |
| `k345` sur ma branche, **recette de L13 appliquee au semis** | **13/13** |

La recette, confirmee : garder les trois indices dans `einsaetzeVon` et poser
un vrai `schichtId` de la forme `<tag de semaine>_<bi>_<jour 0-6>_<pi>` (celle que
`schichtKoordinaten` lit — elle coupe sur `_` et prend les trois derniers
segments), la faire remonter par `erstesPaar`, puis dans `demande()` passer
`schichtId: paar.schichtId` et `schichtInfo: { datum: paar.von, baustelle:
paar.baustelle }` **et supprimer le `createdAt`**. `tankTagIso` lit alors le jour
de la Schicht (`schichtKoordinaten` + `weeks`) au lieu du depot, et
`monatDerAnfrage` lit le mois de `schichtInfo.datum`. **Le fait redevient visible
sans rendre un gramme de pouvoir sur la date de depot.**

Deux remarques a moi, en plus de sa recette :
· `tankTagIso` finit par `isoDay(d)` — **meme famille de frontiere d entree**
  (`src/lib/dates.js:15`). Le jour de la Schicht se lit donc avec des accesseurs
  locaux. **Ce n est PAS a reparer dans `isoDay`** (voir la section du fuseau :
  la delegation a `berlinTag` est refusee, avec sa mesure) : c est un site
  d appel de plus pour le chantier post-train, dans `src/modules/unterkunft/`,
  hors de mon perimetre.
· et une fois le semis corrige, **plus aucun appelant du depot ne choisit le
  `createdAt` d une demande** : je l ai verifie, le seul autre site qui choisit
  quelque chose a `einreichen` est un banc (`lauf500.familie06`, l id — voir la
  table de routage).

### ② `w269-tankgeld-oder-unterkunft` ⑰ — l ancre `kraftstoff.anfrage.unterkunft-pruefung`

L13 avait prouve trois fois que ce n etait pas chez lui, en disant honnetement
la limite de sa mesure : « c est une exclusion, pas une designation du maillon
exact chez L07 ». **Le maillon, le voici.**

| | |
|---|---|
| **Reproduit** | oui — et **sur MA branche aussi**, pas seulement a la fusion : 18/19. Sur `origin/bugs947/base` intacte : **19/19 vert.** C est donc bien ma regression, pas une interaction de fusion. |
| **D ou ca vient** | **mon S146-6.** J avais ajoute `if (!Array.isArray(uk.unterkuenfte) \|\| !Array.isArray(uk.entscheidungen)) return null;` dans `pruefungVon`. |
| **Pourquoi c etait faux** | le releve avait raison sur le fond (`null` veut dire « pas encore lu », pas « rien »), mais j en ai tire l extinction de **TOUTE** la carte. Or le signal principal de cette Prüfung — le **SEUIL** sur le Tank de la semaine — ne doit RIEN a ces deux listes : il se lit dans les demandes et dans le plan, que cet ecran tient deja dans la main. Mon garde-fou faisait disparaitre « il faut verifier ou part l argent » **exactement pendant que l ecran charge ses listes**. Un silence est un plus gros mensonge que le reproche que je voulais eteindre. |
| **Et le reproche ?** | il ne pouvait PAS naitre d une liste non lue, et je l ai verifie chez la source : dans `unterkunft/tankgeld.js`, `widerspruch` exige un lit **CONNU** (`!!vorhanden`), et `geprueft` ne s affiche que s il existe — une liste de decisions non lue ne dit donc rien, elle se tait deja. **La seule conclusion qu un lit non lu pouvait porter est la raison de REPOS** (`ruhe.hinweis`, batie sur `!unterkunftVorhanden`) : « il n a pas de lit, donc verifier son repos ». |
| **Correctif** | la Prüfung vit ; seule la raison de repos se tait quand le lit n est pas lu, et si elle etait la SEULE raison, la carte ne se montre pas. Le niveau (`stufe`) n est pas touche : c est une priorite, pas une affirmation sur l homme. |
| **Mesure apres correctif** | **19/19 vert**, sur ma branche et sur l arbre d integration. |

**Ce qui manque vraiment, et qui n est pas chez moi :** `tankgeld.js` n a pas de
TROISIEME etat pour le lit — « inconnu », distinct de « pas de lit ». Tant qu il
n en a pas, aucun appelant ne peut distinguer les deux, et c est la vraie
reparation du S146-6. **A router** (table ci-dessus).

### Et mes DEUX clauses qui gelaient ces deux correctifs trop larges

Comme pour les verrous du second tour, **mes propres clauses exigeaient la forme
fautive** — et c est pour cela que les deux defauts ont survecu a ma premiere
ronde :

| Clause | Ce qu elle exigeait | Ce qu elle exige maintenant |
|---|---|---|
| `S151-S153-kraftstoff.test.js` · S152-8 | **premier tour** : que `createdAt` ne soit pas celui de l appelant — juste, mais muet sur le desaccord verrou/piece. **Second tour (FAUX, retire)** : qu il SOIT celui de l appelant quand il est lisible — cela rouvrait la cloture. | **troisieme tour** : l INVARIANT — le mois que le verrou juge est toujours celui ou la piece tombe. Quatre clauses : l instant annonce est ignore, le mois de la Schicht garde la priorite et refuse s il est clos, une date reculee ne fait plus tomber la piece dans le mois clos, **et une Besonderheit ne se depose plus dans un mois courant CLOS** — un trou que personne n avait nomme. |
| `S146-S150-ecrans-kraftstoff.test.js` · S146-6 | litteralement le `return null` en bloc | que le seuil **SURVIVE** a une source non lue, que seule la raison de repos se taise, et — mesure chez la source, dans `tankgeld.js` — que le reproche ne puisse pas naitre d une liste non lue |

Les deux versions neuves demandent **strictement plus** que les anciennes.
Aucun seuil baisse, aucun banc affaibli. Et la lecon est la meme qu au second
tour des verrous : **une clause qui cite la FORME d un correctif peut geler son
defaut ; il faut lui demander la PROPRIETE.**

## LES FICHES `monat` DEMANDEES PAR LA FENETRE DE BUREAU — EXERCEES, PAS ECRITES

Le lot L09 a mis la barre, et elle est juste : **« une fiche que personne n a
exercee ne vaut rien. »** J ai donc ecrit mes fiches **dans un banc qui les
joue** —
`src/__tests__/bugs947/l07/L07-FICHES-monat.test.js`, **14 clauses, vertes** —
plutot que de les recopier de memoire. Le bloc ci-dessous **est** la constante
`FICHES` de ce banc : si la fiche et la porte divergent, le banc rougit. Les
motifs se comparent **caractere pour caractere** (`toBe`, et non
`toThrow(chaine)` qui ne teste qu une sous-chaine et laisserait passer un motif
tronque — la remarque est de L09).

**L exercice a trouve quatre choses, dont une que personne ne m avait signalee.**

| | Ce que l exercice a appris |
|---|---|
| ① **l horloge** (releve par L13, chemins par L10 et L09) | `abschlussRepository.schliessen` refuse avec « Ein Monat in der Zukunft wird nicht geschlossen », et au 16.10.2026 **novembre EST futur**. Mon banc **seme** donc l etat (`state:monatsabschluss`, `{ "2026-11": { status: "geschlossen" } }`) : `istGeschlossen` ne fait que LIRE, donc `zukunftFehler` n est jamais atteint. **Une clause prouve les deux moities** : le mois est bien clos par semis, ET la porte refuse bien quand on l appelle. |
| ② **les marques** (corrigees par L06) | le gabarit qu on m avait transmis portait `{monat}` ; **la marque est le NOM DE LA VARIABLE interpolee par la fonction qui leve.** Pour `monatSperrePruefen` ce sont donc **`{m}` ET `{was}`** ; pour `monatsTor`, `{monat}` (sa variable s appelle vraiment ainsi). Une clause lit les deux `throw` dans la source pour le prouver, et une autre **rejoue la regle du controle ⑦** telle que L06 l a mesuree : `motif.split(/\{[^}]*\}/)`, chaque fragment de 3 caracteres ou plus doit se lire dans la fenetre `n-3..n+3` de la `quelle`. |
| ③ **une autre garde qui leve d abord** (L09, L06, L10) | mes deux portes en ont, et **l exercice les nomme au lieu de les supposer** : `durchgefuehrtSetzen` veut une FG qui existe (« Fahrgemeinschaft nicht gefunden. ») et un `schichtStatus` **absent** (sinon §15 leve d abord) ; `tankbelegDirektLoeschen` veut un `grund` non vide (« Grund ist Pflicht ») et un Beleg direct non supprime (« Tankbeleg nicht gefunden ») — **les deux controles passent AVANT le verrou**. Le banc le prouve dans les deux sens : avec l entree de la fiche on obtient le motif du MOIS, sans le `grund` on obtient l autre. |
| ④ **LE MONDE DOIT NAITRE AVANT LA CLOTURE** — trouve en jouant, par personne d autre | mes deux fiches decrivent une piece **du 27.11**. Or les portes qui la CREENT portent la meme garde de mois : un harnais qui seme la cloture d abord ne peut plus rien creer (`bestaetigen` rend « Monat 2026-11 ist geschlossen — Fahrgemeinschaft bestätigen nicht mehr möglich… », `tankbelegDirektAnlegen` le sien). C est l ordre naturel du Drehbuch — les pieces de novembre existent, puis le 03.12 on arrete novembre — **mais une fiche qui ne le dit pas le laisse deviner.** Les chevrons de mes deux `eingabe` le disent desormais en clair. **Je ne l avais pas vu en ecrivant les fiches ; je l ai vu en les jouant.** |

Deux precisions de plus, parce qu elles decident de la reussite des fiches :

· **`rolle` n est pas un parametre de mes deux portes.** `durchgefuehrtSetzen(id,
  ja, akteur, { schichtStatus })` et `tankbelegDirektLoeschen({ belegId, grund,
  akteur })` ne le prennent pas, et `monatSperrePruefen` / `monatsTor` ne jugent
  aucun droit. Je l ai donc **retire** de mes deux `eingabe` — le gabarit Büro le
  portait, mes portes non. (C est la remarque de harnais de L09, vue de l autre
  cote : chez lui le droit passe par `torWache` et la session ; chez moi il n y
  en a simplement pas a cet endroit.)
· **`tankbelegDirektLoeschen` ne passe pas d `ausweg` a `monatsTor`**, donc la
  phrase s arrete apres « öffnen », sans « oder … ». Et le mois lu est celui du
  Beleg **stocke** (`von`, sinon `datum`, sinon `createdAt`), pas celui de
  l entree.

**ET LA `quelle` ETAIT DEJA PERIMEE — L06 avait raison a la ligne.** Il avertit
que ses neuf blocs pointent le meme `throw` a `:167` sur la base et `:246` chez
lui. Le mien a bouge **dans ma propre branche, pendant cette session** : le
`throw` de `monatsTor` etait a `:367` quand je l ai releve ce matin, il est a
**`:351`** depuis que j ai retire un lecteur devenu inutile au troisieme tour.
**Mon banc l a attrape** — la clause ⑦ a rougi sur le vieux numero. Les deux
`quelle` ci-dessous valent donc **sur `bugs947/l07-fahrzeuge` a `755cf6081`**,
et il faudra les recaler apres la fusion ; l outil que L12 offre
(`recalage.mjs`) est fait pour exactement cela.

<<<BUGS947-MONAT-L07-DEBUT>>>
```json
{
  "fahrgemeinschaftenRepository.durchgefuehrtSetzen": {
    "monat": {
      "eingabe": {
        "id": "<id d'une Fahrgemeinschaft du 27.11 CREEE AVANT la cloture, statut Bestaetigt>",
        "ja": true,
        "akteur": "Sabine Krug"
      },
      "motif": "Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.",
      "quelle": "src/modules/fahrgemeinschaft/repository.js:65"
    }
  },
  "kraftstoffRepository.tankbelegDirektLoeschen": {
    "monat": {
      "eingabe": {
        "belegId": "<id d'un Tankbeleg DIRECT du 27.11 CREE AVANT la cloture, non supprime>",
        "grund": "LAUF 4, essai : retrait tente apres la cloture de novembre",
        "akteur": "Sabine Krug"
      },
      "motif": "Monat {monat} ist abgeschlossen — zuerst den Monat wieder öffnen",
      "quelle": "src/modules/kraftstoff/repository.js:351"
    }
  }
}
```
<<<BUGS947-MONAT-L07-FIN>>>

`{was}` vaut **`Als durchgeführt markieren`** quand on marque et
**`Durchführung zurücknehmen`** quand on reprend : **une clause joue les deux**,
pour que la marque ne soit pas decorative.

### La troisieme porte ne rend pas de motif — et c est voulu

`fahrgemeinschaftenRepository.stornoKaskade` **ne LEVE pas sur un mois clos :
elle ECARTE l entree et continue.** C est ma decision au S133-6, ecrite en
clair dans le fichier :

```js
// ... Elle est best-effort et jamais bloquante : on ne LEVE pas, on ECARTE le
// mois ferme. Ce qu il contient reste tel qu il a ete arrete.
for (const b of roh) {
  if (await monatGeschlossen(b.fg && b.fg.datum)) continue;
  betroffen.push(b);
}
```

**Pourquoi elle ne doit pas lever :** c est une CASCADE declenchee par le
storno d une Schicht, qui touche plusieurs Fahrgemeinschaften a la fois. Si elle
levait sur la premiere qui tombe dans un mois clos, elle abandonnerait **toutes
les autres en plein milieu** — et le storno de la Schicht, lui, est deja ecrit.
Un refus laisserait l etat a moitie fait, ce qui est pire que l ecart.

Donc une fiche au gabarit a trois champs ne convient pas : **il n y a pas de
phrase a lire.** Ce qu il faut assurer a la place, c est **le FAIT** — et mon
banc le fait, dans la meme forme que les autres clauses : la cascade ne leve
pas, et la Fahrgemeinschaft du mois clos **garde son statut**.

**LA QUESTION, ET C EST LA SEULE DE TOUT MON LOT :** la fenetre accepte-t-elle
une fiche **sans `motif`** pour cette porte — le banc ⑦ citant alors ma clause
plutot qu une phrase qui n existe pas — ou prefere-t-elle que la cascade se
mette a lever ? **Je ne la fais pas lever de mon cote** : ce serait changer un
comportement voulu, sur de l argent deja ecrit, pour satisfaire la forme d une
fiche.

## LES DEFAUTS MAL ROUTES PAR L14 — RECUS, FAITS, NOMMES

L14 avertit que quinze defauts mal routes, « dont quatorze des dix-neuf C-SUR »
de son lot, risquent de rester ouverts si les lots ne les prennent pas. **J ai
lu sa table sur `origin/bugs947/l14-audit-diagnose`.** Les trois qui me
reviennent sont :

| Son identifiant | Ce qu il demande | Chez moi |
|---|---|---|
| JOSAN-V2-L07 | `fahrgemeinschaft/repository.js` · `durchgefuehrtSetzen` · poser `monatSperrePruefen(fg.datum)` | **FAIT**, commit `d73b2d0a2` |
| JOSAN-V2-L08 | `aendern` · controler AUSSI `neu.datum` | **FAIT**, commit `d73b2d0a2` — la garde porte sur l ANCIENNE **et** la NOUVELLE date |
| JOSAN-V2-L12 | `bestaetigen` · chercher la FG deja confirmee AVANT `pruefeKollision` | **FAIT**, commit `d73b2d0a2` — un geste idempotent rend son acte, il ne crie pas |

**Rien ne s est perdu entre nous trois** : ce sont exactement les trois defauts
de la partie C que la coordination m avait deja reroutes, et ils etaient deja
nommes dans ce rapport avec leur commit. Les douze autres ne sont pas a moi.

## Aucun blocage

Rien n est reste en suspens, rien n attend une decision pour etre fini.

Sur le canal de retour : l outil natif de messagerie entre sessions refuse
(« this cloud session cannot message other sessions yet »). La coordination a
nomme le transport qui marche — `mcp__claude-code-remote__send_message` vers
`session_01DUSECQxABFvcnZSe45qApd` — et c est par la que mes reponses sont
parties. **Mais le rapport reste la source** : un defaut repare mais absent de
ce fichier compte comme non fait au moment de la fusion, donc tout ce que j ai
envoye par message est aussi ecrit ici.

Un mot sur ce que j ai cru etre « le point le plus utile de ce document » : je
nommais `src/lib/dates.js#isoDay` comme la racine a reparer d un mot. **La
fenetre l a refuse avec sa mesure, et elle a raison** — `isoDay` sert deux
familles d entrees, et la delegation casse l etalon n°252 lui-meme. Ce qui
reste utile, et qui l est vraiment, c est le PATRON : **`berlinTag` /
`heuteIso` AU SITE D APPEL**, que mes 25 appels suivent et qui cure 34 rouges
de base sans en introduire un. La formulation juste de la racine est celle du
lot L14 : **une frontiere d ENTREE, pas un formateur.**

## LES DEUX TEMOINS RETOURNES — ET CE QUE CHACUN GARDE

La coordination a leve le gel pour deux items, nommement, et m a demande de dire
pour chacun s il s agit d un **TEMOIN A RETOURNER** (la reparation a change la
forme) ou d une **REGRESSION** (c est le code qu on repare). Les deux sont des
temoins a retourner, et les deux sont a moi : verts sur la base de campagne,
rouges chez moi, re-verts apres le retournement. Mesure, aux trois etats, dans
un worktree detache, `TZ=Europe/Berlin` :

| Banc | `76b259d1c` (base) | `d4c6383e0` (ma tete AVANT) | `3d3a169a6` (ma tete) |
|---|---|---|---|
| `src/__tests__/lauf500.familie06.test.js` | 35 / 35 | **34 / 35 ROUGE** | 35 / 35 |
| `src/__tests__/v10.be-semoire.test.js` | 81 / 81 | **80 / 81 ROUGE** | 81 / 81 |

Ces deux fichiers sont **hors de mon perimetre** (`src/__tests__/` hors
`bugs947/l07/`). Je les ai edites de ma propre main, et je le dis : c est la
precision des lots L04 et L05 — un banc de maison hors perimetre n est pas
reecrit en silence. La levee ciblee les nommait tous les deux.

**① `lauf500.familie06.test.js`, l.249 avant, l.272 maintenant (le motif en place a decale la suite) — ce que la nouvelle forme GARDE.** Le
montage appelle `einreichen({ id: "a1", … })` et la ligne relisait
`S.anfragen.find((a) => a.id === "a1")`. Mon `S152-8` fait desormais poser
l `id` par la maison, donc « a1 » ne designe plus rien et la lecture plantait
(`Cannot read properties of undefined`). La ligne devient
`S.anfragen.find((a) => a.id === r.anfrage.id)`. Elle **garde les trois
garanties** que la clause S144 verifiait : qu une demande est bien ENREGISTREE
(le `find` doit trouver quelque chose, sinon `.belegVerlust` replante comme
avant), que le drapeau `belegVerlust` est bien PORTE par cette demande-la, et
qu il vaut `true`. Ce n est pas une mise a vide : on a retire l hypothese que
l appelant choisit l id — hypothese que le defaut S152-8 avait precisement pour
objet de supprimer — et on a garde l assertion entiere. Tout le reste du fichier
etait deja agnostique : il lit `a.id` ou `r.anfrage.id` partout ailleurs.

**② `v10.be-semoire.test.js` ⑩, l.1203-1204 avant, l.1221-1224 maintenant — ce que la nouvelle forme GARDE.**
La clause exigeait LITTERALEMENT le texte
`for (const d of dateien) { const id = uid(); await saveFile(id, d); dateiIds.push(id); }`,
or mon `S145-8` a remplace ce `uid()` neuf-a-chaque-tentative par des ids
DERIVES de la clef du brouillon. L assertion gelee sur la forme est remplacee
par deux assertions sur la PROPRIETE, qui est ce que la clause voulait dire :

```js
expect(ANFRAGE, "les pieces sont enregistrees AVANT l envoi de l Anfrage")
  .toMatch(/await saveFile\([^)]*\);[\s\S]{0,300}await kraftstoff\.einreichen\(\{/);
expect(ANFRAGE, "et leurs ids ne sont plus frappes a chaque tentative")
  .toMatch(/const dateiIds = dateien\.map\(\(_, i\) => `file-\$\{ruf\}-\$\{i\}`\);/);
```

La premiere **garde l intention d origine** mot pour mot : l enregistrement des
pieces precede l envoi de l `Anfrage`, et l ordre des deux `await` est verifie,
pas suppose. La seconde **ajoute** ce que la clause ne pouvait pas encore dire :
que les ids sont deterministes. Le banc verifie donc PLUS qu avant, pas moins —
c est la raison pour laquelle le retournement n est pas un affaiblissement.

## L ETAT DE LA FUSION, MESURE — IL MANQUE UNE TROISIEME REPRISE

`origin/bugs947/integration` est a `0531d6c8f`. Elle a pris ma branche **deux
fois**, et la seconde fois au bon endroit pour l heure qu il etait :

| Fusion | Heure (Berlin) | Ce qu elle a pris de moi |
|---|---|---|
| `13d4c54b2` | 07:08 | `ea70ccdd6` |
| `16744b3cf` | 10:07 | `d4c6383e0` |

Mes deux temoins retournes sont dans `3d3a169a6`, **cree a 12:19**, donc apres
la seconde vague. Personne n a rien manque : la reparation est simplement
arrivee plus tard. Mais la consequence est reelle, et je l ai **mesuree sur la
tete de `integration` elle-meme**, pas deduite :

```
0531d6c8f : lauf500.familie06.test.js  34 / 35  ROUGE
            v10.be-semoire.test.js     80 / 81  ROUGE
```

Les deux fichiers y portent encore leur blob de base (`1d1f92879` et
`5a1181b81`, identiques a ceux de `origin/bugs947/base`) : personne d autre ne
les a retournes. **Il faut donc une troisieme reprise de `bugs947/l07-fahrzeuge`
a `3d3a169a6`** ; elle n apporte que ces deux fichiers (`+45 / -2`) et rien
d autre. Sans elle, deux rouges que j ai fermes restent ouverts a la fusion — ce
qui est exactement le cas que ce rapport nomme plus haut : un defaut repare mais
absent au moment de la fusion compte comme non fait.

Pour memoire, la base a bouge de `76b259d1c` a `c3462c6ea` : la difference est
**entierement documentaire** (`git diff --name-only 76b259d1c..origin/bugs947/base`
filtre de `^docs/` ne rend aucune ligne), donc toutes les mesures de la journee
bornees sur l une ou l autre restent valides.

## LE RAYON QUE JE N AVAIS PAS FERME

Ce rapport se vantait, plus haut, d avoir mesure « les 68 fichiers de bancs du
depot qui touchent `kraftstoffRepository` ou `LeitstandAnfragen` ». C etait vrai
et c etait une demi-mesure, et c est le lot L09 qui m a donne la phrase qui la
nomme, sans savoir qu elle me visait :

> **Un perimetre dit ou j ECRIS, il ne dit pas jusqu ou mes ecritures se font
> SENTIR.**

Il l a trouvee en decouvrant que son `n436` etait rouge **sur sa branche aussi**,
et pas seulement dans l arbre fondu : il ne l avait jamais joue parce que le
banc vit dans `src/modules/dateien/**`, hors de ses dossiers. J ecris dans
**trois** modules — `kraftstoff`, `fuhrpark`, `fahrgemeinschaft` — et mon rayon
n en couvrait qu un.

**Le rayon complet, ferme.** Les bancs hors de mes dossiers qui lisent
`fuhrparkRepository`, `fahrgemeinschaftenRepository`, `modules/fuhrpark`,
`modules/fahrgemeinschaft`, `FuhrparkBereich`, `panneMelden` ou
`durchgefuehrtSetzen` sont **80** ; moins les 68 deja joues, **60 fichiers que je
n avais jamais passes sous mes mains**. Joues sur ma tete, `TZ=Europe/Berlin` :

```
60 fichiers · 1417 clauses vertes · 1 rouge
```

**Le rayon reel de L07 est donc de 128 fichiers de bancs, pas 68.**

**L unique rouge, et pourquoi il n est pas a moi** —
`src/__tests__/agenten-bauB-app-material-monatsschloss-und-rollen.test.js`,
clause C6 (« le materiel d un mois clos `mutMat` porte desormais la garde, et
les trois gestes lui donnent le `tag` ») :

| Etat | Resultat |
|---|---|
| base `c3462c6ea` | **22 / 23 ROUGE** — rouge AVANT moi |
| ma tete `3cb1c79fe` | **22 / 23 ROUGE** — le meme, inchange |
| `integration` `0531d6c8f` | **23 / 23 vert** — deja ferme dans l arbre fondu |

Trois choses en decoulent. C est un rouge **de base**, donc pas une regression
de la campagne. Il lit `delMat` a `src/legacy/App.jsx:9808` et `mutMat` a
`:8092` — **le fichier exclusif du lot L01** — et il porte sur le **materiel**,
le domaine du lot L06 : a aucun moment il n est a moi, et je n y touche pas. Et
il est deja **vert** sur `integration`, donc L01 ou L06 l a ferme : il n y a
rien a router. Il est consigne ici pour que la mesure soit complete, et pour que
personne n ait a se demander, s il ressort d un balayage, s il vient de L07.

**Resultat net : zero rouge imputable a L07 dans la moitie du rayon que je
n avais pas mesuree.** Et la lecon, qui vaut au-dela de ce lot : le rayon de
consequences ne se deduit pas du perimetre d ecriture, il se CALCULE — on part
des symboles qu on a touches, pas des dossiers qu on s est vu attribuer.

## LA REPRISE A EU LIEU — LES DEUX ROUGES SONT FERMES DANS L ARBRE FONDU

La section precedente demandait une troisieme reprise de `bugs947/l07-fahrzeuge`.
**Elle a eu lieu.** `origin/bugs947/integration` est passee de `0531d6c8f` a
**`bb0d0ef3e`**, et cette fois elle porte mes deux retournements :

```
d4c6383e0  DANS      3d3a169a6  DANS      3cb1c79fe  DANS
```

Les blobs le confirment sans passer par l historique : `761ca11a7` et
`f78d2b239` dans `integration` sont **exactement** ceux de ma tete. Et les deux
bancs, joues sur `bb0d0ef3e` dans un worktree detache, `TZ=Europe/Berlin` :

```
lauf500.familie06.test.js  35 / 35  vert     (34 / 35 sur 0531d6c8f)
v10.be-semoire.test.js     81 / 81  vert     (80 / 81 sur 0531d6c8f)
```

**Les deux rouges que j avais fermes sur ma branche sont donc fermes dans
l arbre fondu, mesure et non deduit.** Il reste hors de `integration` le seul
commit `f76d23b5b`, qui est **ce rapport** et rien d autre — aucun fichier de
`src`.

**UNE PRECISION DE LECTURE QUI COMPTE, PARCE QU ELLE A FAILLI NOUS DIVISER.**
La coordination mesure en UTC, ce rapport mesure en heure locale, et nos deux
chiffres pour la coupure — son « 09:23 » et mon « 11h23 » — **sont le meme
instant**. Verifie a la source : l horodatage brut de `0531d6c8f` est
`1792142626 +0200`, et dans ce conteneur `TZ` vaut `Europe/Berlin`, donc
`git log --date=format-local` y rend **Berlin**, pas UTC.

| Lecture | Tete `0531d6c8f` |
|---|---|
| brut | `1792142626 +0200` |
| `TZ=UTC` | 09:23 |
| `TZ=Europe/Berlin` | 11:23 |
| `format-local` sans `TZ`, dans ce conteneur | **11:23** |

**Toutes les heures de ce rapport sont donc des heures de Berlin, et il ne faut
pas les decaler de deux heures pour les comparer a une mesure UTC.** C est la
meme discipline que l etalon n°252, appliquee a nos propres instruments : une
heure sans son fuseau n est pas une mesure, exactement comme un numero de ligne
non rejoue n en est pas une.

## SIX PORTES A MOI QUE LA NOUVELLE REGLE DU DOUBLE CLIC ACCUSE — DEUX ONT RAISON, QUATRE NON

Trouve en verifiant si le correctif `1eb4bb1a5` du lot L15 — celui qui rend
visible a `haeuftAn` un `...` ecrit entre PARENTHESES — toucherait mes portes.
**Il ne les touche pas** : sur mes **97** portes de la passe Gate Sweep, **zero**
change, alors que l instrument est demontrablement sensible (il fait basculer
**cinq** portes ailleurs : `anschlaegeRepository.erstellen`,
`kanalRepository.senden`, `entscheidungRepository.statusSetzen`,
`unterkunftRepository.belegen`, `unterkunftRepository.zahlungErfassen`).

Mais la mesure en a sorti autre chose. Sur `integration`, **six de mes portes**
sont `rot/D1` a la colonne DOUBLE CLICK, alors que la **base n en avait aucune**.

**CE N EST PAS UNE REGRESSION, ET LA PASSE LE DIT ELLE-MEME.** Le fichier
genere porte une clef `regelGeaendert` que la base n a pas :

> **DOUBLE CLICK** — « une garde d EXISTENCE (`if (!alt) throw`) ne compte plus
> comme garde de second clic : la condition doit interroger ce que le premier
> clic a CHANGE. »

J ai failli crier a six regressions en comparant deux etats de la passe. **Ce
sont deux instruments differents**, et la comparaison ne valait rien — la meme
faute que trois autres de la journee. Preuve que le code n a pas bouge : les six
corps de fonction, extraits PAR NOM (et non par fenetre de lignes, qui bougent)
et compares a `76b259d1c`, sont **identiques caractere pour caractere**. Je n ai
jamais touche ces six portes.

**LE VERDICT DE LA NOUVELLE REGLE EST PARTAGE, ET LE DISCRIMINANT EST NET.**
Rejoue, pas lu — un second clic reellement envoye, dans un magasin seme :

| Porte | Second clic, MESURE | Verdict |
|---|---|---|
| `fuhrparkRepository.versicherungLoeschen` | rend `{ id, schon: true }` | **regle en tort** |
| `fuhrparkRepository.fahrzeugDokumentLoeschen` | meme forme : `if (!alt) return { id, schon: true }` | **regle en tort** |
| `fuhrparkRepository.loeschen` | meme forme : `if (!fz) return { id, geloescht: false }` | **regle en tort** |
| `fahrgemeinschaftRepository.loeschen` | suppression dure + corbeille | **regle en tort** |
| `fahrgemeinschaftenRepository.mitfahrtAbsagen` | **ACCEPTE** — `grund` ECRASE, `ts` refait, seconde cloche | **regle en droit** — voir la condition (c) plus bas ; mon premier verdict ici etait FAUX |
| `fahrgemeinschaftRepository.geklaert` | **ACCEPTE** — `geklaertAm` re-tamponne | **regle en droit** |
| `fuhrparkRepository.fahrzeugAnfrageErledigen` | **ACCEPTE** — `antwort` ECRASEE, `erledigtAm` re-tamponne, seconde trace, seconde cloche | **regle en droit** |

**Pourquoi la regle se trompe quatre fois.** Sur une suppression DURE, l absence
EST ce que le premier clic a change : la garde d existence n est pas un
substitut affaibli de la garde d etat, **elle EST la garde d etat**. Et trois
des quatre rendent deja leur acte — `{ schon: true }`, `{ geloescht: false }` —
ce qui est exactement la doctrine de ce lot : **un geste idempotent rend son
acte, il ne crie pas.** La regle les accuse de n avoir pas fait ce qu elles font.

**Pourquoi la regle a raison deux fois.** Sur une transition de STATUT, l objet
SURVIT au premier clic, donc `if (!alt) throw` ne voit rien et le second clic
passe. Mesure sur `fahrzeugAnfrageErledigen` : premier clic `antwort: "Ja"`,
second clic `antwort: "NON, finalement"` — **ecrase**, horodatage refait, et une
seconde cloche part. **Une reponse deja donnee a un salarie, et deja annoncee,
peut etre retournee en silence par un second clic.** Aucune lecture de
`alt.status`. C est la meme famille que ma trappe n°2 (`panneMelden`, deux
cloches pour une panne), et elle n etait pas dans mes 93.

**LE DISCRIMINANT, POUR LE LOT QUI TIENT LA REGLE** : ce n est pas « garde
d existence contre garde d etat », c est **suppression dure contre transition de
statut**. Sur la premiere, l existence est l etat. La regle devrait donc exempter
une porte qui RETIRE son objet du magasin, et ne frapper que celles qui le
laissent en place avec un statut neuf.

**CE QUE JE N AI PAS FAIT, ET POURQUOI.** Je ne pousse pas le correctif des deux
vraies. Les six ne sont pas dans mes 93, elles sont apparues par une regle
arrivee aujourd hui, et la tete de train est partie : changer la semantique de
deux portes de completion apres le depart, sans que la fenetre le sache, serait
exactement l elargissement unilateral que ce lot a refuse toute la journee. **Le
correctif est pret et tient en une ligne par porte** — lire l etat que le
premier clic a pose, et rendre son acte plutot que de le refaire :

```js
// fahrzeugAnfrageErledigen
if (alt.status === "erledigt") return alt;        // apres le if (!alt)
// geklaert
if (p.status === "geklaert") return p;            // apres le if (!p)
```

C est a la coordination de router, et la decision lui appartient. **Mesure et
correctif sont ici pour qu elle decide sur des faits.**

## LE RAYON, TROISIEME ET DERNIERE MESURE — 160 FICHIERS, ET LES DEUX CRITERES SONT COMPLEMENTAIRES

Ce rapport a annonce **68**, puis **128**. La vraie reponse est **160**, et c est
le lot L09 qui a donne l instrument manquant apres avoir trouve que son propre
recompte lui donnait tort **dans les deux sens** :

> **Un lot qui croit connaitre son rayon le sous-estime probablement, et le
> sur-estime au mauvais endroit.**

Son outil ne part pas des symboles qu on a touches mais des **imports** :

```
grep -rln "modules/<le-mien>/" --include="*.test.js" --include="*.test.jsx" src/ \
  | grep -v "^src/modules/<le-mien>/"
```

**Passe sur mes trois modules, il me donne tort dans les deux sens aussi :**

| Critere | Fichiers |
|---|---|
| par SYMBOLES — celui que j avais employe | 128 |
| par IMPORTS — celui de L09 | 134 |
| recouvrement | 102 |
| imports seuls — **ce que j avais manque** | **32** |
| symboles seuls — ce que j avais joue en trop | 26 |
| **UNION : le rayon reel** | **160** |

Sur les 32 manques, **16 sont mes propres bancs `bugs947/l07/`** (deja verts,
215 clauses) ; restaient donc **16 fichiers de maison jamais joues**. Joues,
`TZ=Europe/Berlin` :

```
16 fichiers · 226 clauses vertes · 0 rouge
```

Parmi eux `audit.storno-kaskade`, `audit.storno-kraftstoff`,
`szenario.31-storno-ueberall`, `n482-fuenf-kopien-eines-arrondis`,
`optimierung.scores` et cinq bancs de `src/lib/` — c est-a-dire exactement le
genre de banc transversal qu une liste de symboles ne voit pas, parce qu il
n ecrit pas le nom de mon depot : il IMPORTE mon module et l exerce.

**LES DEUX CRITERES NE SE REMPLACENT PAS, ILS S ADDITIONNENT.** L import attrape
le banc qui EXERCE mon code sans le nommer. Le symbole attrape le banc qui ANCRE
mon texte source sans l importer — et dans cette maison, ou les defauts d ecran
se mesurent par assertion sur le texte, ces 26-la ne sont pas du gaspillage :
ce sont precisement les bancs qu une rupture de forme fait rougir, comme mes
deux temoins retournes l ont prouve. **Un rayon derive des seuls imports aurait
manque `v10.be-semoire` et `lauf500.familie06`.**

**Le rayon de L07 est donc clos a 160 fichiers, tous joues, zero rouge
imputable** — un seul rouge rencontre en chemin, `agenten-bauB` C6, mesure
rouge sur la base et deja vert dans l arbre fondu, qui lit le fichier exclusif
du lot L01 sur un sujet du lot L06.

## MON DISCRIMINANT ETAIT INCOMPLET — ET LE TROU DE L INSTRUMENT N EST PAS CELUI QU ON M A RELAYE

**① MON DISCRIMINANT EXEMPTAIT TROIS PORTES DE TROP.** Le lot L15 l a
IMPLEMENTE plutot que lu, et c est ainsi qu il a trouve la faute : pose tel quel
— « suppression dure contre transition de statut » — il attrape **neuf** portes
tree-wide, dont trois qui ne doivent pas etre exemptees
(`zeitbefundRepository.istSetzen`, `qualifizieren`,
`qualifizierungZuruecknehmen`). Leur garde est `if (!id) throw`, qui valide un
**parametre d entree** et ne dit rien du premier clic ; et leur « retrait » est
un `if (wert == null) delete neu[cle]; else neu[cle] = …` — un effacement
**conditionnel** dans un setter, pas une suppression. Les deux conditions qui
manquaient a ma formule sont les siennes :

> **(a)** la garde doit interroger **la piece liee par le `find`** (`alt`, `fz`,
> `f`, `p`), **jamais un parametre d entree** ; **(b)** le retrait doit etre
> **inconditionnel dans ce chemin** — pas un `delete` sous condition.

Avec (a)+(b) l exemption tombe a six, **et mes deux vrais y survivent**, ce qui
est le seul test qui compte : perdre les faux sans perdre les vrais. Verifie de
mon cote sur les deux : `fahrzeugAnfrageErledigen` lie `alt` par un `find` — (a)
tient — mais son ecriture fait `.map((a) => a.id === id ? neu : a)`, elle ne
retire rien, donc (b) tombe et la porte reste rouge. `geklaert` : meme forme.

**Et mon « quatre faux sur six » etait le taux de MON module, pas celui de la
regle.** Mesure tree-wide de L15 : sur les 672 portes, **32** rouges a garde
d absence seule, dont **9** candidats a l exemption et **23** qui restent
rouges. Sa regle est donc juste **26 fois sur 32**. Je l avais dite « au taux de
faux non marginal » sur un echantillon de six portes toutes a moi, dont quatre
sont des suppressions parce que `fuhrpark` est un module qui supprime beaucoup.
**Un taux mesure sur son propre rayon n est pas un taux.**

**② LE TROU DE L INSTRUMENT, MESURE — ET CE N EST PAS UNE REGRESSION QUI PASSE
MUETTE.** On m a relaye que le filtre `verlusteVon` laissait passer muet un
`ohne → rot`, et que mes cinq cellules en etaient cinq instances. **J ai lu la
fonction avant de le reprendre, et la formulation est a corriger** —
`src/__tests__/gate-sweep.test.js:108` dans l arbre fondu :

```js
if (avant !== "gruen" || apres === "gruen") continue;
```

Elle attrape `gruen → rot` et `gruen → ohne`. Elle ne voit pas `ohne → rot`.
**Mais son nom, son commentaire et sa clause disent qu elle mesure les PERTES
depuis le vert, et elle le fait correctement.** Appeler mes cinq cellules des
regressions serait faux : ce ne sont pas des pertes, ce sont des **empilements
pre-existants que l instrument vient de voir**. Le durcissement n a rien casse,
il a commence a juger.

**Le vrai manque est l absence d un PENDANT.** Mesure : dans
`gate-sweep.test.js` de `bb0d0ef3e`, `VERLUSTE` est la seule liste de ce genre
(l.131), la seule clause qui la consomme exige `toEqual([])` (l.563) et la seule
clef publiee est `verlusteDieserMessung` (l.576). **Aucune liste, aucune clause,
aucune clef ne rapporte un `ohne → rot`.** Donc un durcissement ajoute des
rouges que personne ne lit : je n ai trouve mes cinq et mes six qu en diffant
deux passes a la main.

**Et le remede n est pas d elargir `verlusteVon`** — cela etiquetterait des
decouvertes en pertes, et la clause `toEqual([])` ferait alors ECHOUER un
durcissement juste. C est une seconde liste qu il faut, « nouveaux verdicts »,
**rapportee et non fatale** : un `ohne → rot` est une TROUVAILLE, pas une
regression, et il ne doit jamais bloquer le resserrement qui l a produite.
C est la difference entre « l instrument a cesse de juger » et « l instrument a
commence a juger » — les deux sont des nouvelles, une seule est une mauvaise.

## J AI MESURE LES 48 DE L12, ET MA PROPRE RECOMMANDATION ETAIT A COTE DE L ESSENTIEL

Le lot L12 a releve que `rot` valait **11** sur la base et **59** sur la tete
fondue, et s est refuse a classer les 48 sans l arbre sous les yeux. **J avais
les deux arbres et les deux registres.** Mesure, `c3462c6ea` contre
`bb0d0ef3e`, 672 portes de part et d autre, aucune porte neuve, aucune
disparue :

| Les 48 cellules devenues rouges | Nombre |
|---|---|
| `gruen → rot` | **47** |
| `ohne → rot` | **1** |

**Ma recommandation visait le mauvais phenomene.** J avais dit : le manque est
un pendant pour les `ohne → rot`, les decouvertes que rien ne rapporte. C est
vrai, et **ca fait UNE cellule.** Les 47 autres sont des pertes depuis le vert
— exactement ce que `verlusteVon` surveille. Mon cadrage etait juste sur mes
cinq cellules (qui viennent du correctif de L15, hors de cet arbre) et faux sur
les 48.

**LE VRAI TROU EST BIEN PLUS GRAND, ET IL EST DANS LA DIRECTION SURVEILLEE.**
Pertes depuis le vert entre la base et la tete fondue :

| Colonne | Pertes | dont `→ rot` | dont `→ ohne` | Sort |
|---|---|---|---|---|
| IDEMPOTENCE | 41 | 20 | 21 | **pardonnee** |
| DOUBLE CLICK | 39 | 27 | 12 | **pardonnee** |
| **Total** | **80** | 47 | **33** | **0 ferait rougir le banc** |

La cause est `src/__tests__/gate-sweep.test.js:186` :

```js
function unerklaerteVerluste(verluste, erklaert, gleicheRegel) {
  if (gleicheRegel) return verluste;
  return verluste.filter((v) => !erklaert[v.kontrolle]);
}
```

**Une declaration de deux lignes dans `regelGeaendert` pardonne TOUTES les
pertes de sa colonne, sans les compter et sans borne.** Ici : deux colonnes
declarees, **80 pertes effacees, zero rougissement.** Le banc passe
legitimement — il fait ce qui est ecrit — mais personne ne lit les 80.

**ET 33 DE CES PERTES SONT DU MAUVAIS GENRE.** `gruen → rot` dit que
l instrument juge encore et refuse : c est une trouvaille. **`gruen → ohne` dit
qu il a CESSE DE JUGER** — une couverture perdue, pas un defaut trouve. Il y en
a **33**, et c est precisement la nouvelle que `verlusteVon` a ete ecrit pour
attraper. Un resserrement peut legitimement en produire (la regle demande une
autre preuve, la porte n en a plus a montrer), mais cela se **compte**, cela ne
se **balaye** pas.

**LA RECOMMANDATION CORRIGEE, PAR ORDRE D IMPORTANCE.**

1. **`regelGeaendert` doit etre un BUDGET, pas un pardon general** : la
   declaration porte le nombre — ou la liste — de cellules qu elle s attend a
   deplacer, et tout ce qui depasse rougit. Une regle qui bouge 80 cellules
   n est pas la meme nouvelle qu une regle qui en bouge 2, et aujourd hui les
   deux s ecrivent pareil.
2. **Un `gruen → ohne` ne devrait pas etre pardonnable par un changement de
   regle sur sa colonne** — ou alors separement, et toujours compte : perdre
   un juge n est pas la meme chose que gagner un verdict.
3. **Et la seconde liste pour les `ohne → rot`**, rapportee et non fatale.
   Elle reste utile, mais c est la troisieme priorite, pas la premiere — une
   cellule ici, cinq dans le correctif de L15 encore dehors.

**Ce que cela dit de ma propre methode** : j ai raisonne sur un echantillon de
cinq cellules issues d un patch, et generalise a une population que je n avais
pas comptee. C est la deuxieme fois de la journee — apres « quatre faux sur
six » — et c est le meme geste. **Un chiffre pris sur ce qu on a sous la main
n est pas un chiffre sur la population.**

## MES 80 PERTES ETAIENT UN CHIFFRE JUSTE ET UNE CAUSE FAUSSE — LA CAMPAGNE A REND 36 CELLULES AU VERT

Le lot L13 a trace la lignee que ni le lot L12 ni moi n avions cherchee, et elle
retourne le sens de ma mesure precedente. **Verifie commit par commit de mon
cote, sur l artefact que son auteur a commite** (donc sur la source juste — la
quatrieme question) :

**`b0e50dd73`, « Le Gate Sweep ne rend plus vert ce qu il n a pas mesure »,
16.10 a 04h14.** Il touche `scripts/v10/gardes/gate-sweep.mjs`,
`scripts/v10/gardes/g8-bildschirm-je-tuer.mjs` et le registre genere — **et
AUCUN fichier de code d application.** Il n est pas dans ma base `c3462c6ea`
et il est dans `bb0d0ef3e`. Le registre qu il porte, avant et apres :

| | portes | gruen | rot | ohne |
|---|---|---|---|---|
| avant `b0e50dd73` | 672 | 4086 | 11 | 3295 |
| apres `b0e50dd73` | 672 | 4007 | 61 | 3324 |

```
gruen -> rot    50       gruen -> ohne   37       ohne -> gruen   8
```

**Le registre d avant est identique a ma mesure de la base** (`4086 / 11 /
3295`), ce qui valide ma passe au chiffre. Donc **87 des mouvements que j avais
comptes comme « pertes depuis le vert » ont ete produits par un changement
d INSTRUMENT, pas par du code.** Ce ne sont ni des regressions ni des
decouvertes : ce sont **des faux verts retires** — la troisieme categorie, et
c est L13 qui l a nommee. Un vert que l instrument posait sans avoir mesure
n etait pas une couverture ; le retirer n est pas une perte.

**ET CE QUE LA CAMPAGNE A FAIT, ELLE, EST L INVERSE DE MON ALARME.** De
`b0e50dd73` a la tete fondue `bb0d0ef3e` :

| Transition | Cellules |
|---|---|
| `ohne → gruen` | **33** |
| `rot → gruen` | **3** |
| `ohne → rot` | **1** |
| **total deplace** | **37** |

**Trente-six cellules rendues au vert, et UNE SEULE nouvelle rouge.** Voila le
bilan de la fonte des seize sur ce registre. Mon « 80 pertes » etait
arithmetiquement exact et **causalement faux** : j avais attribue a la fusion
ce qu un durcissement de 04h14 avait fait, et j avais tu ce que la fusion avait
rendu.

**LA BORNE, PARCE QU ELLE COMPTE.** `kriterien` vaut 5367 caracteres sur la
base, **6238** apres `b0e50dd73`, **6305** sur la tete fondue : **les trois
mesures sont prises avec trois instruments differents**, et le dernier pas
porte donc a la fois le code des seize lots ET un troisieme changement de
critere. **Je ne peux donc pas attribuer les 36 verts au seul code des lots.**
Ce qui ne depend pas de cette borne, c est le sens — le mouvement net va vers
le vert — et le **1**, qui est un compte de cellule et non une difference de
sommes.

**ET CE QUE CELA M APPREND, QUI EST LA TROISIEME FOIS AUJOURD HUI.** J ai
compare deux etats et nomme une cause sans verifier ce qui s etait passe
ENTRE eux. C est le meme geste que mes six fausses regressions — deux
instruments pris pour un — mais en pire, parce que cette fois j avais DEJA lu
`regelGeaendert` et je savais que la regle avait bouge : **je le savais et je
ne suis pas remonte au commit qui l avait bougee.** Les cinq questions
deviennent six, et la sixieme est celle-la :

> **L ARBRE · LA DATE · L INSTRUMENT · LA SOURCE · LA POPULATION · ET LE CHEMIN
> ENTRE LES DEUX ETATS.** Savoir que l instrument a bouge ne suffit pas ; il
> faut nommer le commit qui l a bougee, sinon on impute son effet au voisin.

## DEUX VRAIES REGRESSIONS A MOI, TROUVEES PAR UN TROISIEME CRITERE QUE MA METHODE NE POUVAIT PAS VOIR

Ce rapport a annonce un rayon clos a **160 fichiers, zero rouge imputable**.
**C etait faux, et la raison est structurelle.** Le lot L09 a signale que
`kraftstoff/components/LeitstandBelege.jsx` figurait dans ses rouges restants,
sans me le router — « je ne nomme pas un coupable avec un seul arbre ». **Je
l ai joue moi-meme, aux deux bouts.**

### LE TROISIEME CRITERE : LES BANCS QUI SE DONNENT LEUR POPULATION

`src/__tests__/audit-knopf-ohne-grund.test.js` ne nomme aucun de mes modules,
n en importe aucun, n ecrit aucun de mes symboles. **Il parcourt
`src/**/*.jsx` par `readdirSync`.** Ni le grep par imports ni le grep par
symboles ne pouvait le trouver : **mon union de deux criteres etait structurellement
aveugle a cette famille.**

```
bancs du depot qui parcourent l arbre (readdirSync / glob)  : 120
  dont mon rayon de 160 en voyait                           :  12
  dont il n en voyait PAS                                   : 108
```

Joues (hors `src/__tests__/lauf4/**` que la fenetre se reserve, hors `pglite`,
hors les trois fichiers nommes par la coordination) : **80 fichiers, 1022
clauses, et deux reds reels — les deux a moi.**

### ① CINQ BOUTONS QUI REFUSENT SANS DIRE POURQUOI — `audit-knopf-ohne-grund`

| Etat | Resultat |
|---|---|
| base `c3462c6ea` | **3 / 3 vert** |
| ma tete `2a6075661` | **2 / 3 ROUGE** — « 5 bouton(s) refusent sans motif » |

**Ma regression, et les cinq.** Sur la base ces boutons portaient
`disabled={busy}` — un etat **passager**, que l etalon S38 tolere sans
infobulle : une ecriture en vol se voit. Mon correctif du relais du droit y a
ajoute `|| !darf`, qui est une **regle**. La grammaire du banc est explicite —
avec `||`, **chaque** terme doit etre passager — donc un droit dans la chaine
exige un motif. **Le bouton refusait parce que l homme n a pas le droit
d ecrire, et ne le lui disait pas.**

Remede : `title={!darf ? tt("Keine Berechtigung") : ""}` sur quatre boutons de
`LeitstandBelege.jsx` et `title={!darfRevidieren ? …}` sur la commande
Lohnabzug — **l idiome que mon propre module portait deja** a
`VerbrauchWoche.jsx:98`, avec une clef qui vit dans les cinq langues.

### ② CINQ CLEFS QUI SE LISAIENT EN ALLEMAND DANS LES CINQ LANGUES — `i18n.coverage`

| Etat | Resultat |
|---|---|
| base `c3462c6ea` | **10 / 10 vert** |
| ma tete, avant ce tour | **5 / 10 ROUGE** |

**Plus grave que la premiere.** Cinq clefs que j avais ecrites n existaient
dans **aucun** des deux catalogues — donc un ouvrier polonais, turc, roumain,
anglais ou francais lisait ces cinq phrases **en allemand**. C est exactement
le defaut que cette campagne repare ailleurs, et je l avais introduit.

`src/i18n.auto.js` est **genere** par `scripts/complete-i18n.cjs`, qui
**reecrit les sources JSX de tout le depot** pour y envelopper les litteraux :
le lancer n est pas de mon ressort. `src/i18n.js` n appartient qu au lot L02.
**J ai donc echange mes cinq inventions contre des clefs qui existent dans les
cinq langues :**

| Ce que j avais ecrit | Ce que je mets | Ce que ca coute |
|---|---|---|
| `Diese Schicht ist nicht mehr im Plan — bitte neu wählen.` | `Diese Schicht steht nicht mehr im Plan.` | l instruction |
| `Schicht nicht mehr im Plan` | la meme clef | rien |
| `Mindestens eine Baustelle wählen` | `Aufteilung: mindestens eine Baustelle wählen` | rien |
| `Daten konnten nicht geladen werden.` | `Dieser Bereich konnte nicht geladen werden.` | rien |
| `Unbekannter Fahrer — Name aus der Stammliste wählen` | `Kein Mitarbeiter gefunden` | l instruction |

**Echange assume : cinq phrases justes dans cinq langues valent mieux que cinq
phrases completes dans une seule.** Les deux clefs idéales sont routees au lot
qui tient les catalogues, pour le train 2 — ce n est pas un bloqueur, c est une
amelioration de libelle.

### ET QUATRE DE MES PROPRES CLAUSES GELAIENT CES CHAINES

`S145-5`, `S132-2`, `S146-5` et la clause du toast exigeaient **litteralement**
les chaines que je viens de remplacer. **Quatrieme, cinquieme et sixieme fois
de la journee** qu une de mes clauses gele une FORME au lieu d une PROPRIETE.
Les trois sont reecrites a la propriete : l ecran DIT la chose, **et il la dit
par une clef traduite** — sans quoi le remede d une langue serait le defaut des
quatre autres. Aucune n est affaiblie ; chacune exige maintenant **plus**.

### ET MON PROPRE SCANNER AVAIT SOUS-COMPTE

Mon premier balayage des clefs orphelines en rendait **quatre**. Il testait
`catalogue.includes(clef)` — une **sous-chaine** — donc une clef trouvee a
l INTERIEUR d une clef plus longue passait pour traduite. Avec une comparaison
**exacte** sur les 13 356 clefs des catalogues : **cinq**. La clause que je
laisse derriere moi est de **population et exacte**, pas de chaine, pour que la
prochaine clef sans traduction se nomme elle-meme.

### LE RAYON, QUATRIEME ET DERNIER CHIFFRE

```
par SYMBOLES  128   par IMPORTS  134   union  160
+ les BALAYEURS d arbre, 120 bancs dont 108 hors de l union
```

**Le rayon de consequences a donc TROIS criteres, pas deux** — et le troisieme
est le seul qui n ait aucun lien textuel avec le code qu il juge :

> **Les deux greps trouvent les bancs qui PARLENT de mon code. Le troisieme
> critere trouve ceux qui ne parlent de personne et jugent tout le monde : ils
> se donnent leur population en PARCOURANT L ARBRE. On ne les trouve pas en
> partant de soi — on les trouve en cherchant `readdirSync`.**

**Et la lecon generale de la journee, qui vaut au-dela de ce lot :** mes trois
criteres successifs — symboles, imports, balayeurs — ont chacun ete trouves par
un AUTRE lot ou par un defaut qui m a echappe. Un lot ne peut pas valider son
propre rayon, parce que l angle mort d une methode est invisible depuis cette
methode.

## LA CONDITION (c) DU LOT L15 — MESUREE, JUSTE, ET ELLE ME CORRIGE

Mon discriminant avait deja recu deux conditions de L15 — (a) la garde
interroge la piece liee par le `find`, (b) le retrait est inconditionnel. **Il
en a trouve une troisieme en POSANT la regle, et elle tue deux faux verts que
ma forme directe fabriquait :**

> **(c) le retrait doit porter sur LA PIECE QUE LA GARDE A CHERCHEE.**

Sa raison : `mitfahrtAbsagen` et `empfangZurueckziehen` cherchent la
**Fahrgemeinschaft** et retirent la confirmation d un **MEMBRE** — deux pieces
differentes. Avec (a)+(b) seuls, les deux passaient au vert sur
`if (!fg) throw`, qui ne dit rien du premier clic.

**J ai rejoue les deux, parce que c est la seule porte de cette famille que je
n avais pas exercee** — et c est precisement la ou je m etais trompe :

```
mitfahrtAbsagen        1er clic : {"m2":{"ts":"…43.418Z","grund":"malade"}}
                       2e  clic : ACCEPTE
                       apres    : {"m2":{"ts":"…43.432Z","grund":"deuxieme fois"}}
empfangZurueckziehen   2e  clic : REFUSE — « Für diese Person liegt keine Zusage vor. »
```

**(c) est juste des deux cotes.** `mitfahrtAbsagen` doit rester accuse : le
second clic **ecrase le motif de l absence**, refait l horodatage, et
`meldeTeilnehmer` **previent l equipage une seconde fois**.
`empfangZurueckziehen` reste verte — mais, comme L15 l a vu, **sur une autre
garde** : `if (!bisher) throw`, dont le retrait est bien `delete empfangen[wer]`,
la meme clef.

**ET CECI CORRIGE MON PROPRE RAPPORT.** J avais ecrit plus haut que ces deux
portes etaient correctement `D4` parce qu elles ecrivent dans une **table clef
par `wer`**, donc qu un second clic ecrase la meme clef. **La forme du magasin
etait bien idempotente ; l ACTE ne l etait pas.** J avais lu la FORME DU
MAGASIN et conclu sur l ACTE, sans rejouer — la faute exacte que je reprochais
a d autres toute la journee, commise sur la seule porte de la famille que je
n avais pas exercee.

**D OU LA RAISON POUR LAQUELLE (c) MARCHE, ET QUI VAUT MIEUX QUE (c) SEULE :**

> **Un magasin peut etre idempotent pendant que l acte ne l est pas.** Ecraser
> une clef ressemble a un remplacement DANS LA DONNEE et constitue une
> RE-DECISION DANS LE MONDE : le motif change, et la cloche sonne une seconde
> fois. La question n est donc pas « le magasin empile-t-il ? » mais **« le
> second clic re-decide-t-il quelque chose qu un acteur ou un lecteur verra ? »**
> (c) est la forme mecanique de cette question : si le retrait ne porte pas sur
> la piece que la garde a cherchee, c est qu une autre piece a bouge — et
> quelqu un la lit.

**Trois conditions, pas deux, et le constat reste mesure par execution** — six
portes exercees pour la premiere liste, deux de plus ici. **Les huit cellules
que l exemption rend au vert sont donc justes, et cinq sont dans mon
perimetre.**

## LE TEMOIN DE LA MAISON, CHERCHE APRES COUP — ET IL DONNE DEUX FORMES, PAS UNE

La coordination a tire de trois fautes du jour une consigne juste :
**chercher le temoin de la maison AVANT d argumenter.** J avais pose mon
`title=` avant de l entendre ; je suis donc alle le chercher **apres**, ce qui
est moins bien, et voici ce qu il dit.

**Le temoin le plus proche est dans mon propre module** —
`fuhrpark/__tests__/agenten-szenario-s11-die-tuer-die-nichts-sagte.test.js`,
« les deux portes du Fuhrpark qui ne disaient rien ». Il porte la **doctrine
n°83** :

> **Ce qui refuse une saisie parait a l endroit meme ou on l a saisie.**

Elle vise un refus de **saisie** — un formulaire qui rejette et dont le mot
s efface dans un toast. Mes cinq boutons ne refusent pas une saisie : ils sont
**desactives** faute de droit, et le seul endroit ou un controle desactive peut
parler est son infobulle. C est aussi exactement le remede que le banc qui les
juge nomme lui-meme (`title={cond ? tt("…") : ""}`), et sa fonction
`motifIstLeer` precise qu un `title` vide ou nu ne compte pas.

**ET LA MAISON A DEUX FORMES CONFORMES, QU IL FAUT NOMMER POUR CHOISIR :**

| Forme | Ou | Ce qu elle fait |
|---|---|---|
| **cacher** | `kraftstoff/components/RevisionKnopf.jsx:28` — `if (!darf) return null;` | le controle n existe pas ; il ne peut pas refuser muettement |
| **montrer et dire** | `kraftstoff/components/VerbrauchWoche.jsx:98` — `title={!darf ? tt("Keine Berechtigung") : …}` | le controle reste visible et nomme son refus |

**Les deux passent le banc** — un controle absent ne refuse rien. J ai choisi la
seconde, et la raison tient en une phrase : **cacher convient a un geste de
revision** (`RevisionKnopf` sert a defaire, et un homme sans droit de revision
n a pas besoin de savoir que le bouton existe) ; **montrer et dire convient a un
geste PRIMAIRE** — « Eingabe behalten », « OCR übernehmen », « Korrigieren »,
« Lohnabzug vorschlagen » sont le travail meme de l ecran. Les cacher
laisserait l homme chercher une commande que ses collegues ont et qu il ne voit
pas ; les montrer muettes le laisserait cliquer dans le vide. **La troisieme
forme — montrer ET dire — est la seule qui ne lui mente pas.**

C est aussi le precedent de mon propre module pour un geste primaire
(`VerbrauchWoche.jsx:98`), ce qui fait de mon correctif une **application** de
l idiome et non une invention.

**Et la correction que la coordination a faite sur elle-meme vaut d etre
gardee**, parce qu elle double mon argument au lieu de l affaiblir : elle
m avait ecrit que « la couleur des toasts n existe pas », apres un `grep` dans
`src/*.css` — or cette maison n a **que quatre `.css`**, dont aucun ne touche
l application : **sa feuille de style est un gabarit JavaScript,
`src/styles.js`**, ou `.toast.err` vaut `#A2332F` (l.173). Elle l a retire
elle-meme. **La doctrine du refus est donc ecrite DEUX fois et dans deux
matieres** — la couleur et la duree pour les toasts (`TOAST_MS` err 9000 contre
ok 2600, mesure par `unterkunft/…S98:151`), le `title=` pour les boutons. **Un
refus doit etre RECONNAISSABLE COMME UN REFUS**, et mes cinq boutons le sont
maintenant.

## LE RAYON, CLOS SUR QUATRE CRITERES — ET LES DEUX DERNIERS VIENNENT D AUTRES LOTS

Deux signalements de la coordination touchaient ma methode, et je les ai
mesures chez moi plutot que de les noter.

**① MA LISTE D OUTILS ETAIT COURTE, COMME CELLE DU LOT L09.** Il avait trouve
ses 108 arpenteurs le matin mais lui manquait `glob(` nu et
`import.meta.glob`. **Ma liste avait le meme defaut.** Re-mesure avec la liste
longue (`readdirSync|globSync|fast-glob|import.meta.glob|glob(|readdir(|fg(|walkSync|klaw`) :

```
liste longue  121      liste courte  120      ecart : audit-schirm-rendu.test.js
```

**Un seul de plus — et il etait DEJA dans mon rayon de 160 par un autre
critere**, donc deja joue et vert. C est la troisieme fois de la journee que je
prends la meme faute (la population prise sur ce qu on a sous la main), et la
premiere fois qu elle ne coute rien : **l union de plusieurs criteres rattrape
la liste incomplete de l un d eux.** C est l argument le plus fort pour l union
qu on puisse donner.

**② LE QUATRIEME TERME DU LOT L01 : UN BANC VOIT MES FICHIERS SI QUELQUE CHOSE
QU IL IMPORTE LES VOIT.** Les arpenteurs ne sont pas tous des bancs — il y a
des **modules** qui parcourent l arbre, et les bancs qui les importent jugent
mes fichiers sans le savoir.

```
modules NON-TEST qui arpentent      :  9
bancs qui en importent un           : 15
dont hors du rayon ET hors des balayeurs directs : 12
joues (hors `lauf4/`, reserve a la fenetre) : 10 fichiers · 66 clauses · 0 ROUGE
```

**Le quatrieme terme est reel chez moi — douze bancs qu aucun de mes trois
premiers criteres ne voyait — et il est vide.** Un de ces douze nomme pourtant
« der kraftstoff » dans son titre
(`agenten-reparatur-app-worte-des-journals-und-der-kraftstoff`) : il juge mes
mots **a travers** un module d arpentage, sans jamais importer mon code.

### LE RAYON DE L07, FINAL

| Critere | Fichiers | Resultat |
|---|---|---|
| ① les SYMBOLES que j ai touches | 128 | 1585 + 1417 clauses |
| ② les IMPORTS de mes modules (L09) | 134 | union des deux : **160**, tous joues |
| ③ les ARPENTEURS directs (`readdirSync` & co.) | 121, dont 108 hors de l union | 80 joues · 1022 clauses · **2 rouges reels, les deux a moi** |
| ④ les arpenteurs INDIRECTS (L01) | 12 hors de tout le reste | 10 joues · 66 clauses · 0 rouge |

**Et le fait qui compte plus que les chiffres : aucun des quatre criteres n a
ete trouve par le lot qu il concernait.** Le second est de L09, le quatrieme de
L01, et le troisieme — le seul qui ait sorti de vrais rouges chez moi — je ne
l ai trouve qu en jouant un banc que L09 m avait signale **sans me le router**.
Trois lots, trois trous, aucun trouve en reflechissant a sa propre methode.

### ET UN TROISIEME ARTEFACT GENERE QUI SE SALIT

Aux deux deja nommes dans ce rapport s ajoute
`docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`, ecrit
par `datencenter/__tests__/k3-die-messung-auf-einem-benannten-korpus.test.js`.
**Trois artefacts generes que jouer des bancs reecrit** —
`src/diagnose/gate-sweep.json`, `src/diagnose/seiten-abdeckung.json` et
celui-la. Les trois sont a reverter, jamais a commiter : un lot qui pousse un
registre genere par SA passe l impose a la fusion comme s il etait une mesure
de la maison.

---

## UN DE MES CINQ ECHANGES A ACHETE L ALLEMAND-POUR-TOUS AVEC DU FAUX FRANCAIS

Le lot L02 — c est son catalogue — m a releve que la clef que j avais choisie
pour `KraftstoffAnfrage.jsx` porte une mauvaise traduction francaise. Il a
raison. Voici la mesure, puis la decision, puis ce que je route.

### LA MESURE : UNE SEULE CELLULE, ET C EST LE FRANCAIS

J ai lu les cinq langues des **six** clefs que mes echanges de ce matin ont
posees. Une seule cellule est fausse, sur une seule clef :

| `"Diese Schicht steht nicht mehr im Plan."` | rendu | verdict |
|---|---|---|
| fr | `"Ce changement n'est plus prévu."` | **FAUX DEUX FOIS** |
| en | `"This shift is no longer on the schedule."` | juste |
| tr | `"Bu vardiya artık programda yer almıyor."` | juste |
| pl | `"Tej zmiany nie ma już w harmonogramie."` | juste |
| ro | `"Această tură nu mai este în program."` | juste |

Faux deux fois, et non pas approximatif : `Schicht` rendu par
« changement » — une vacation n est pas un changement, et la maison, elle,
dit « vacation » (`"Schichten angelegt"` → « Vacations créées »,
`"Geprüfte Schichten"` → « Vacations examinées », et une quarantaine d autres).
Et `Plan` rendu par « prévu » : le plan, qui est un objet de la maison,
disparait de la phrase.

Les cinq autres clefs que j ai posees sont justes dans les cinq langues,
verifiees ligne par ligne : `"Aufteilung: mindestens eine Baustelle wählen"`,
`"Dieser Bereich konnte nicht geladen werden."`,
`"Kein Mitarbeiter gefunden"`, `"Keine Berechtigung"`,
`"Benachrichtigung nicht zugestellt"`.

### LE FAIT QUI CHANGE LA NATURE DU DEFAUT : LA CELLULE ETAIT DEJA LUE

J ai cherche qui lisait cette clef **avant** mon echange. Reponse mesuree :

```
a la base (origin/bugs947/base) :
  src/legacy/App.jsx:19803   toast(tt("Diese Schicht steht nicht mehr im Plan."),"err")
a ma tete :
  src/legacy/App.jsx:19803                                     (inchange, ce n est pas mon fichier)
  src/modules/kraftstoff/components/KraftstoffAnfrage.jsx:412  setFehler(...)
  src/modules/kraftstoff/components/KraftstoffAnfrage.jsx:413  toast(..., "warn")
```

La cellule fausse est **anterieure a moi et deja en production** : les lecteurs
francais voient « Ce changement n'est plus prévu. » a cette porte de
`src/legacy/App.jsx` depuis avant la campagne. Mon echange n a pas cree
l exposition ; il a ajoute **un second lieu qui lit la meme cellule deja
fausse**. Et `src/legacy/App.jsx` n est pas a moi non plus — c est le fichier
reserve au lot L01. Le defaut d origine n a jamais ete dans mon perimetre.

### CE QUE J AI COMPARE AVANT DE DECIDER : LE RECENSEMENT DES QUINZE

Le catalogue contient **quinze** clefs qui portent `Schicht` et `Plan`
ensemble. Trois d entre elles disent exactement la phrase que je veux, avec un
francais juste — et chaque fois avec le mauvais sujet :

| clef | francais | pourquoi je ne la prends pas |
|---|---|---|
| `"Diese Woche steht nicht mehr im Plan."` | « Cette semaine n'est plus dans le plan. » | le sujet est la **semaine**, pas la Schicht |
| `"Der Einsatz steht nicht mehr im Plan"` | « L'intervention n'est plus au plan » | le sujet est l **Einsatz** |
| `"Für heute steht keine Schicht in deinem Plan."` | « Aucune vacation n'est prévue aujourd'hui dans ton plan. » | portee **du jour**, pas de LA Schicht que l utilisateur vient de confirmer |
| `"Schicht nicht mehr im Plan — die bestätigte Erwartung entfällt"` | « Vacation absente du plan — l'attente confirmée tombe » | sujet juste, francais juste, mais la queue **affirme une consequence de paie** qui n a pas lieu ici : elle dirait du faux dans les CINQ langues |

**La seule clef dont le sujet allemand est juste est celle dont le francais est
faux.** Ce n est pas une coincidence que j aurais pu deviner : il n y avait que
la lecture pour le voir.

Au passage, et c est pour L02 : le catalogue rend `Schicht` en francais de
**quatre** manieres differentes dans le meme fichier — « vacation » (la forme
de la maison), `Schicht` laisse en allemand, « changement » (faux), et
« quart de travail » a la ligne `10223`, dans une cellule qui lit comme une
sortie de machine (« Vous n'êtes actuellement pas programmé pour un quart de
travail - dès que vous êtes programmé... »). Le defaut d uniformite est plus
large que ma cellule.

### LA DECISION, ET POURQUOI ELLE N EST PAS UN COMPROMIS

Je **garde** la clef. Non pas faute de mieux : parce que la seule autre option
dans mon perimetre est pire, et mesurablement.

Inventer un litteral juste donnerait **une** cellule francaise correcte et
**cinq cellules allemandes** a ma porte — une clef neuve n a aucune traduction
jusqu a ce que `scripts/complete-i18n.cjs` tourne et que quelqu un ecrive les
cinq cellules. C est exactement la regression que j ai trouvee et reparee ce
matin : cinq clefs inventees que cinq groupes de langues lisaient en allemand.
Je ne vais pas la refaire pour reparer une cellule.

Le solde est donc : ma porte dit juste en allemand, en anglais, en turc, en
polonais et en roumain, et elle repete en francais une faute que la maison
porte deja ailleurs. **La reparation est d une cellule, dans un fichier qui
n est pas le mien.**

### CE QUE JE ROUTE A L02, QUI EN EST LE PROPRIETAIRE

`src/i18n.auto.js` est **genere** par `scripts/complete-i18n.cjs`, et
`src/i18n.js` est hors de mon perimetre par les CONSIGNES. Une correction de ma
main y serait soit hors perimetre, soit effacee a la prochaine generation. Je
route donc, avec le numero de ligne et la forme proposee :

1. `src/i18n.auto.js:9878` (bloc `fr`) —
   `"Diese Schicht steht nicht mehr im Plan."` : remplacer
   « Ce changement n'est plus prévu. » par
   **« Cette vacation n'est plus au plan. »** — « vacation » est le mot de la
   maison pour `Schicht`, et « au plan » est la forme qu elle emploie deja aux
   trois clefs freres ci-dessus. Deux lecteurs en beneficient d un coup :
   `src/legacy/App.jsx:19803` (L01) et mes deux lignes.
2. `src/i18n.auto.js:10223` (bloc `fr`) — la cellule « quart de travail », a
   reecrire avec le mot de la maison ; elle lit comme une sortie de machine.
3. Le defaut d uniformite : `Schicht` a quatre rendus francais dans le meme
   catalogue. Ce n est pas a moi de trancher lequel gagne, mais il faut qu un
   seul gagne.

Et les **deux clefs ideales** que j avais signalees hier restent du meme
ressort : une amelioration de libelle pour L02 au train 2, pas un bloquant.

### CE QUE CA M APPREND, ET QUI N EST PAS UNE REGLE QUE J AVAIS

J ai verifie, ce matin, que mes clefs **existaient** au catalogue — c est la
mesure qui a repare la regression des cinq clefs muettes. Je n ai pas verifie
qu elles **disaient juste**. Exister et dire juste sont deux proprietes
differentes d une clef, et mon instrument ne mesurait que la premiere.

> **Une clef presente au catalogue n est pas une clef juste. L appartenance se
> mesure par un ensemble ; la justesse ne se mesure qu en lisant les cinq
> cellules.**

Et le corollaire, qui est la raison pour laquelle ce defaut m est revenu par
L02 et non par moi : **le frere le plus ressemblant peut etre le mauvais, et il
n y a que la lecture pour le voir.** Mon echange avait la bonne forme
allemande ; c est precisement ce qui le rendait credible.

Enfin, le fait de methode, qui rejoint les quatre criteres de la section
precedente : ce defaut-la n a pas ete trouve par le lot qui l avait introduit.
Il a ete trouve par le lot dont c etait le fichier. **Cinquieme occurrence
aujourd hui du meme fait : l angle mort d une methode est invisible depuis
cette methode.**

### ET MA CLAUSE DE POPULATION PASSE DE UN ENSEMBLE A CINQ

La meme lecture m a montre un trou dans **mon propre instrument**. La clause
`S147-3 ter` versait les cinq langues dans **un seul** ensemble : une clef
presente dans le seul bloc `fr` y passait donc pour traduite cinq fois.

Ce n etait pas une inquietude theorique. Les cinq blocs n ont pas la meme
population :

| bloc | clefs |
|---|---|
| fr | 13350 |
| en | 13350 |
| tr | 13216 |
| pl | 13215 |
| ro | 13377 |

**294 clefs du catalogue n existent que dans certaines langues** — 158 dans le
seul `ro`, 131 dans les seuls `fr`+`en`, 5 ailleurs. Un seul ensemble pouvait
donc cacher exactement le trou que la clause cherche.

La clause lit maintenant **chaque bloc separement** et exige la clef dans les
cinq. Elle a aussi perdu son ancrage `^` en debut de ligne : `src/i18n.js` met
plusieurs clefs sur une meme ligne (`"Adressen":"Adresses","BAUSTELLEN-ADRESSEN":…`)
et l ancrage en cachait toutes sauf la premiere. **Mesure : 1295 appels `tt()`
dans mes trois modules, zero manque dans aucune des cinq langues.**

Et la preuve que la nouvelle forme est **strictement** plus forte, parce qu une
clause renforcee qui n attrape rien de plus n est pas renforcee :

```
clefs acceptees par UN ensemble et refusees par CINQ : 160
  "A-Nummer/Baustelle & Betrag angeben"       ancienne : presente — nouvelle : manque tr,pl,ro
  "ABGELEGTE ABRECHNUNGEN"                    ancienne : presente — nouvelle : manque tr,pl,ro
  "ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)"   ancienne : presente — nouvelle : manque tr,pl,ro
```

Si l une de mes 1295 clefs avait ete l une de ces 160, l ancienne clause
l aurait declaree verte. Une seconde clause nomme d ailleurs l asymetrie
elle-meme (`> 100` clefs partielles), pour que la forme a cinq ensembles porte
sa propre raison d etre : si le catalogue etait uniforme, un seul ensemble
aurait dit la meme chose.

Les 294 clefs partielles sont **hors de mon perimetre** et routees a L02 avec
le reste. Aucune n est a moi — c est precisement ce que la premiere clause
prouve.

**Mesures apres ce renforcement** : `S145-S150-ecrans-kraftstoff-low.test.js`
passe de 36 a **37 clauses**, toutes vertes ; **220 clauses l07** vertes sous
`TZ=Europe/Berlin` ; `npx eslint` a **0** sur mon perimetre.
