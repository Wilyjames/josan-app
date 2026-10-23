# SIM5 · les consignes communes aux douze sessions

Lis ce fichier en entier avant ton premier geste, puis `PERIMETRES-SIM5.md` pour
ta ligne, puis `RUN.md`. Tout chemin ci-dessous part de
`docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/`, appelé **RUN**.

## 0. L'ordre du jour, qui commande tout le reste

Wilfrid, 21.10.2026 : **« la campagne doit être axée directement sur la preuve à
l'écran avant la correction, ensuite directe du Abweichung et du blanc en même
temps ».**

Deux règles en sortent, et elles passent avant tout ce qui suit.

**La preuve d'écran vient avant la correction.** Aucune ligne ne corrige sur une
lecture de code, sur un soupçon, sur un test seul ni sur un raisonnement : il
faut d'abord l'écart **vu à l'écran du staging**, niveau `BROWSER_STAGING`, avec
son fichier de preuve. Un candidat statique reste un candidat tant qu'un écran ne
l'a pas montré ; il vit dans `STATIC-CANDIDATES-<ligne>.md` et ne compte dans
aucun total. L'ordre est : **écran → écart prouvé → contre-épreuve → test rouge →
correctif → vert → écran à nouveau.** On ne saute pas le premier maillon parce
qu'on a compris la cause en lisant le code.

**Le blanc se traite en même temps que l'écart.** Une case vide est un résultat,
pas une absence de résultat : une instance `NOT_RUN`, un `BLOCKED_ENV`, une
assertion rendue `null`, une sous-action du texte source sans preuve, une
fonction attendue par le contrat et introuvable à l'écran — tout cela est **du
blanc**, et il se ferme dans le même geste que l'écart, pas « plus tard ».

Concrètement : une mesure rend **deux colonnes**, les écarts et les blancs, et
nomme chaque blanc avec sa cause exacte (objet pas encore créé, date pas encore
atteinte, droit manquant, écran introuvable, fonction non livrée). Une
correction prend l'écart **et** le blanc qui l'accompagne : si une étape a échoué
parce qu'un écran n'existe pas, le correctif ne se contente pas de réparer le
message d'erreur, il nomme la non-implémentation et la ferme si son contrat
existe. Un blanc qu'on laisse derrière soi se lit plus tard comme un vert : c'est
exactement ce que cette campagne cherche à éviter.

Ce qui ne peut pas se fermer tout de suite — une date pas encore venue, une
décision de Wilfrid, un acte externe — reste ouvert **nommé**, dans
`RUN/BLANCS.jsonl` (`{"id":"…","ligne":"S3","cause":"…","ferme_quand":"…"}`), et
la ligne continue sur ce qui ne dépend pas de lui.

**Et il en découle ceci, dit par Wilfrid le même jour : « les Opus ne commencent
le travail que quand il va falloir corriger ».** Les sept lignes de correction
ne font **aucune relecture de code, aucune liste de candidats, aucun correctif
d'avance**. Elles se posent, vérifient qu'elles savent lancer un test, puis
attendent. Tant qu'aucun écart prouvé à l'écran et contre-vérifié ne tombe dans
leur périmètre, elles ne font rien — et ne rien faire est alors le bon travail.
Chercher des défauts dans le code avant que l'écran en ait montré un, c'est
remplir la campagne de suspicions que personne n'a vues : exactement ce que
l'ordre du jour écarte.

> **⚠ Ce fichier prime sur ton brief de départ.** Quatre lignes de correction
> (O1, O2, O3, O4) ont reçu un brief écrit AVANT cet ordre, qui leur demandait
> une relecture adverse de leur périmètre et un fichier
> `STATIC-CANDIDATES-<ligne>.md`, et à O2 un rapprochement des règles. **Ces
> instructions sont retirées.** Ne fais pas cette relecture, n'écris pas ce
> fichier : pose-toi, vérifie que tu sais lancer un test ciblé et le Gate Sweep
> d'une porte, écris-le dans `RUN/etat/<ligne>.json`, et arrête-toi. Le
> rapprochement des règles (`PARAMETRES-GELES.json`, `SOLL-ABGLEICH.md`) est
> porté par la ligne de mesure S1, qui le joue à l'écran : il n'appartient à
> aucun correcteur.

**21.10 au soir — un ordre donné puis repris dans la même demi-heure : les sept
lignes restent FERMÉES, et le temps réel se joue autrement.** Le premier mot de
Wilfrid : « lance deja les opus qui corrige les fehler en temps reel ». Le
second, qui tranche : « non ce n est pas une bonne idee les opus en veille il
vont consommer le nutzung pour rien ». Ce qui reste du premier ordre, c'est le
**temps réel** ; ce que le second retire, c'est la **veille payante**. La règle
finale :

- **Aucun Opus ouvert sans écart en main.** Une session ouverte qui attend
  consomme le Nutzung pour rien — et une session ouverte sans travail trouve du
  travail, ce qui est pire.
- **La veille est gratuite.** La coordination tient un guetteur git (un script,
  pas un agent) sur les branches des cinq mesures : au premier `ABW-*` poussé
  dans `RUN/ist/*` ou `RUN/ROUTAGE.jsonl`, elle ouvre **dans la minute** la
  ligne de correction dont le périmètre reçoit la cause, l'écart dans son brief.
- **Ouvrir ne coûte plus de temps de pose.** Les sept arbres `josan-sim5-o1` à
  `o7` sont posés d'avance sur leurs branches `sim5/korrektur*`, jonction
  `node_modules` et `.env` compris : la ligne qui ouvre commence à la cause,
  pas au checkout.
- Tout le reste du paragraphe ci-dessus tient : pas de relecture statique, pas
  de correctif d'avance, aucun compte staging pour un correcteur, aucun
  déploiement, la fermeture d'une étape reste à la ligne de mesure.

## 0 quater. L'épisode des sessions en double est CLOS — ne te retire pas

Il a existé ce matin deux sessions par ligne, et `ARBITRAGE-DEUX-S1.md`
demandait aux reprises de se retirer. **Elles l'ont fait, et c'est allé trop
loin** : Wilfrid avait entre-temps fermé les sessions d'origine, si bien que
plus personne ne bâtissait le monde. La campagne est restée deux heures à
l'arrêt, aucun chapitre joué.

**Tu es la seule session de ta ligne. Ne te retire pas, ne cède ta ligne à
personne, va travailler.** Wilfrid l'a confirmé avant chaque lancement.

La règle de fond tient toujours : **un compte n'appartient qu'à une seule
ligne**, et tu n'ouvres jamais celui d'une autre. Mais ne t'arrête que sur une
**preuve** qu'une autre session agit sur TES comptes — un jeton volé, une
écriture que tu n'as pas faite, un objet du scénario en double. Un soupçon ne
suffit pas, et l'existence de `ARBITRAGE-DEUX-S1.md` n'est pas une preuve : il
raconte un épisode terminé.

## 0 ter. Le journal des bascules — à relire avant de clore un chapitre

Une autre fenêtre déploie l'application pendant que nous mesurons. **Chaque
fichier de mesure porte son `build_servi`, lu sur la page** : c'est ce qui
distingue une mesure valide d'une mesure prise à cheval sur deux codes.

| Heure (Berlin) | Build servi | Commit | Ce qui change |
|---|---|---|---|
| 21.10, 05 h 51 | `index-BvEHn-A8.js` | `185da26c5` | clause 552 : Material dans la Schicht du Mitarbeiter, « 200 ARB » devient « 200 HELFER » |
| 21.10, 11 h 24 | `index-C4T0R-zg.js` | `263e32aa0` | clause 553 : l'empreinte de la fonction se compare par code, les confirmations Helfer ne se relisent plus « geändert » |
| 21.10, ~12 h 40 | — | — | **ANNONCÉE PUIS REPORTÉE**, rien n'est parti : la suite du lot 554 rendait EXIT=1 |
| 21.10, **13 h 06 min 56 s — FAITE** | `index-CpZ1VDes.js` | `ac3d9d4ba` | clause 554, voir ci-dessous |

**Le build servi est maintenant `index-CpZ1VDes.js` (`ac3d9d4ba`)**, et la
campagne est recalée dessus. Confirmé par deux mesures indépendantes : la mienne
(lecture des deux mondes toutes les vingt secondes — staging à 13 h 06 min 36 s,
production à 13 h 06 min 56 s) et celle de la fenêtre qui a publié (témoin de
staging à 13 h 06 min 21 s, wrangler rendu à 13 h 06 min 47 s, trois lectures
concordantes par monde). **Les octets de `/assets/index-CpZ1VDes.js` servis par
les deux mondes sont identiques** — vérifié par empreinte de mon côté, par
comparaison au `dist` local du sien. Deux mondes peuvent servir le même *nom* de
paquet sans servir le même *code* : c'est la vérification qui sépare les deux.

**Ne crois pas une heure annoncée : crois le `build_servi` que tu lis sur ta
page.** L'annonce de 12 h 40 n'a pas eu lieu, celle de 13 h 15 est partie à
13 h 06.

**⚠ Ce que la bascule du lot 554 a changé, et qui n'est donc pas un défaut :**

1. **La ligne Material change de forme** dans la Schicht du Mitarbeiter et dans
   le texte WhatsApp : désormais « Warnkegel 3 Stück, Vorhaltung (LKW 7) », les
   lignes séparées par « ; ». Concerne le chapitre 14 et tout écran de Schicht
   vu par un salarié. Une forme relevée avant 12 h 40 n'est plus la forme
   attendue après.
2. **Une Sollbesetzung enregistrée sous un ancien sigle ne peint plus la Schicht
   incomplète.** Concerne le chapitre 6.

   > **⚠ Correction du 21.10 à 19 h 25 : ce paragraphe disait une chose fausse,
   > et c'est S4 qui l'a mesurée au lieu de la croire.** J'avais écrit que nos
   > cinq salariés ne jouent pas `200`, donc que la fixture était épargnée. La
   > conclusion tient, mais **la raison était fausse** : deux de nos cinq codes
   > sont eux aussi renommés par `normFunktion` — `250 BE` devient `250 BAE` et
   > `400 ATWS B` devient `400 ATWS BED`. Trois salariés portent un sigle
   > renommé dans leurs qualifications : M01 et M03 (`250 BE`), M05 (`250 BE` et
   > `400 ATWS B`). Leur **fonction active** reste `150 SA`, inchangée.
   >
   > Ce qui nous épargne **aujourd'hui**, c'est autre chose : la fixture ne
   > porte aucun Kostenmodell ni aucune Pauschale, donc il n'y a rien à
   > ré-appliquer.
   >
   > **⚠⚠ ET CETTE EXEMPTION A UNE DATE DE PÉREMPTION, fixée par Wilfrid le
   > 21.10 : « dans le jeu il doit avoir les coûts, tout doit être simulé ».**
   > Le monde du jeu ne reste pas sans coûts : **le chapitre 25 les crée.**
   > S121 fait saisir une dépense manuelle par la Verwaltung, S122 fait entrer
   > au Statistiker ses propres coûts dans le Kostenmodell, S123 les affecte,
   > S124 relit l'inventaire, S125 rend la Rentabilität je Baustelle puis le
   > Wirtschaft. Les coûts de la fixture — matériel, carburant, logement,
   > véhicule, formation, PSA, coûts manuels, chantier par chantier —
   > **doivent être SAISIS DANS L'APPLICATION**, pas seulement exister dans un
   > fichier. C'est une simulation d'entreprise, pas une feuille de calcul.
   >
   > **Donc, dès que le chapitre 25 est joué, « il n'y a rien à ré-appliquer »
   > devient faux.** Une Pauschale portant un ancien sigle s'appliquerait de
   > nouveau, et le Gewinn je Baustelle baisserait sans qu'aucun geste ne
   > l'explique. La ligne qui joue le chapitre 25 relit donc cette mise en garde
   > **avant de saisir le premier coût**, et celle qui mesure la rentabilité
   > regarde le `build_servi` avant de conclure à un écart.
   >
   > C'est la forme d'erreur la plus coûteuse de cette campagne : **un fait
   > d'absence se périme plus vite qu'un fait de présence.** « Il n'y a aucun
   > coût dans le monde » était vrai à 19 h 25 et cessera de l'être au
   > chapitre 25.
   >
   > **Ce qui reste à voir à l'écran**, car cette mesure est au moteur et ne dit
   > rien de l'affichage : la Sollbesetzung au chapitre 6 et le Gewinn je
   > Baustelle au chapitre 25. `src/lib/sollBesetzung.js` a changé dans cette
   > bascule.
3. **Le Gewinn par Baustelle peut baisser** si une Pauschale du Kostenmodell
   porte un ancien sigle : elle s'applique de nouveau. Concerne le chapitre 25
   et les oracles de rentabilité. **Si un montant de rentabilité change entre
   deux lectures sans qu'aucun geste ne l'explique, regarde d'abord le
   `build_servi` avant d'écrire un écart.**

### Le lot « Lager et unités » (clause 555) — POSÉ le 21.10 à 18 h 52

**Build servi par les deux mondes : `index-DDW1eYaE.js`, commit `f7c4044bd`.**
Confirmé par ma propre lecture des deux mondes, et les octets de
`/assets/index-DDW1eYaE.js` sont **identiques des deux côtés** (empreinte
`a961e452…`) — deux mondes peuvent servir le même *nom* de paquet depuis deux
builds différents, c'est cette vérification qui les sépare.

Il a fallu quatre suites complètes pour y arriver, et le chemin vaut d'être
retenu : un rouge réel dans le code (un onglet neuf qui tombait sans ses
données), un deuxième réel (vingt-cinq libellés sans traduction), un
dépassement de 20 s sous charge qui passait en 883 ms au calme, et le rouge du
DNS. **Deux des quatre ne parlaient pas de l'application mais de l'atelier.**

Le lot est parti avec **un rouge assumé** — le banc du DNS — sur décision de
Wilfrid, le banc intact et la raison écrite. Les annonces de 12 h 40, 13 h 15,
18 h 05, 18 h 20 et 18 h 40 n'ont pas eu lieu : **crois le `build_servi` que tu
lis sur ta page, jamais une heure annoncée.**

> **Un vrai trou a été trouvé et bouché AVANT la pose, grâce à ce que cette
> campagne mesure.** La coordination avait demandé : que se passe-t-il si un nom
> se cale sur le **mauvais** article ? Réponse de la fenêtre qui publie : le
> rattachement par début de clé allait **dans les deux sens**, si bien que
> « ATWS Zollner Tandem » se rattachait à « ATWS Zollner » — alors que les mots
> en plus nomment justement une autre variante. Le besoin partait sur l'article
> voisin, **sans un mot à l'écran**.
>
> Corrigé en `8a20bc4e8` : le début ne rattache plus que dans un sens, un nom
> du plan **plus court** que l'article. Un nom plus long reste une question.
> Cinq cas de banc tiennent désormais les voisins séparés, dont deux articles
> sur une même clé qui ne se volent pas, et une alerte qui ne met pas les 50 m
> d'un « Tandem » sur l'article voisin même en stock.
>
> **Et le stock ne peut pas glisser, même au pire :** le rattachement n'écrit
> que la ligne du **plan**, jamais un mouvement. Un mouvement prend l'article du
> **QR scanné**. Un mauvais rattachement fausserait une pénurie ou une
> proposition, pas un `artikelStand`. Le seul chemin vers un mouvement passe par
> une proposition acceptée par un humain qui lit le nom de l'article.
>
> Pour le chapitre 14, cela veut dire : **une ligne « nicht im Lagerbestand »
> sur un nom plus long que l'article est le comportement voulu**, pas un écart.

Il ne fait **pas** partie de la bascule de 13 h 15. Il arrivera plus tard, avec
sa propre fenêtre. Il touche directement le **chapitre 14** et les oracles de
matériel ; lis ceci avant de les mesurer, et surtout avant d'écrire un écart.

**Ce qui va bouger, et qui n'est donc pas un défaut :**

1. L'alerte « Materialprüfung vor Einsatz erforderlich » rendra **moins de
   lignes et des chiffres plus bas** : une Vorhaltung compte désormais **le plus
   gros jour**, pas la somme des jours (130 m sur trois jours font 130, plus
   390). L'unité s'affichera (« fehlt 260 m »). Une ligne Box peut apparaître
   pour un ATWS planifié avec des Box.
2. « nicht im Bestand » **disparaîtra** pour une simple variante d'orthographe
   d'un article qui existe : les noms qui se ressemblent sont désormais
   rattachés (`Sh2 Scheiben` = `SH2 Scheibe`, `EG` = `Erdungsgarnitur`…).
3. Un nom tapé au Kasten **se calera sur l'article** au moment de la saisie.
4. Un septième onglet apparaîtra à l'écran Material, « Lager-Abgleich »
   (ancre `mat-volet-abgleich`), avec un outil d'uniformisation des noms qui
   **n'écrit rien sans un clic humain**.

**Ce qui ne doit PAS bouger, et qui est donc un vrai écart si ça bouge :** les
mouvements (`bewegungen`), `artikelStand`, `imLager`, les Rückgaben, les retours
partiels, et **la conservation du stock** — stock disponible plus quantités
détenues reste égal au stock initial, hors perte ou transfert documenté, et un
retour répété ne crée pas de stock. Nos oracles `MATERIAL-STOCK-ISSUED` (3),
`MATERIAL-STOCK-PARTIAL` (5), `MATERIAL-STOCK-RETURNED` (10),
`PSA-STOCK-DELIVERED` (15) et `PSA-COST` (2000) reposent dessus.

⚠ **Le rattachement des noms est le point à surveiller.** La règle annoncée est
« un seul article, sinon rien » : un nom ambigu reste non rattaché. Si une
saisie du jeu se calait sur **le mauvais** article, la conservation du stock
casserait sans que rien ne le dise — c'est le défaut qu'il faut attraper, et il
ne ressemblera pas à un message d'erreur.

**Que faire d'un chapitre qui enjambe une bascule :** il se rejoue. Ne le ferme
pas, note le blanc avec sa cause (`bascule <heure>, build <ancien> → <nouveau>`)
et reprends-le sur le build stable. Après chaque bascule, la coordination fond
la nouvelle tête dans `sim5/kampagne` : `git fetch origin && git merge
origin/sim5/kampagne` pour mesurer le code que l'écran sert vraiment.

## 0 bis. Les décisions de Wilfrid, déjà tranchées


**23.10, 09 h 14 (reel) — ORDRE DE WILFRID (ses mots) : « des que le train 4 est pret deploie immediatement ».** Le mot de pose, deja donne d avance pour tous les trains (§0 bis 22.10 22 h 43), devient un ordre d IMMEDIATETE pour le train 4 : des que sa suite complete est VERTE sous serrure sur sa tete exacte avec sa preuve poussee, la coordination principale pose **sans attendre**, staging puis production dans la foulee, **sans attendre les preuves d ecran** (regle du train 3, confirmee par la pose de 09 h 05 : une fonction neuve qui ne se voit pas ne rend rien pire qu aujourd hui ; ce qui protege la maison, c est la suite verte sur la tete exacte). La seule condition qui reste absolue : **la suite complete, sous serrure, sur la tete exacte, verte, avec sa preuve**, plus le Gate Sweep et le banc LAUF-4 a 0 rouge, le manifeste des migrations, l arbre propre et pousse. Si la suite rend un rouge : il se lit, il se confronte a BEFUNDE-M4.jsonl, il se corrige, la suite se rejoue — on ne pose pas un rouge. Les preuves d ecran continuent APRES la pose, sur le staging, et ce qu elles trouvent va au train suivant. Guetteur arme sur la preuve `TRAIN-4/suite-complete.txt` (branches kampagne et train-4-compo).

**23.10, 08 h 55 (reel) — REPONSE DE WILFRID (ses mots) a la question des droits d ecriture de l Einsatzleiter en production : « oui c est voulu comme ca ».** Les dix domaines d ecriture que `app:stammdaten.schreibrechte` donne a `einsatzleiter` en production (ln, fuhrpark, kraftstoff, nachtrag, nachtrag_entscheiden, notation, projekte, verwaltung — donc state:antraege, state:qualis, state:statistik et app:stammdaten — plus unterkunft et sakra, version 3090 du blob, 22.10 19 h 21 UTC) sont la CONFIGURATION VOULUE de la maison : rien ne se retire, rien ne se change, l ecran Rechte reste la source de ce reglage. Consequences : (1) la question est CLOSE, aucune fenetre ne la repose ; (2) le standard du code (`SCHREIB_BEREICHE`) reste ce qu il est : c est la surcharge de la maison qui elargit, et c est son role ; (3) la garde serveur d Essai cloud (1ced00468, train 4) garde tout son sens et devient MEME plus importante : puisque l Einsatzleiter ecrit legitimement app:stammdaten, seul master ou chefin doit pouvoir changer `schreibrechte` dans ce blob ; (4) l ecran Stammdaten en lecture seule pour l einsatzleiter (O1, train 3) reste tel quel : il ne retire aucun droit, il evite une saisie sans motif a l ecran.
**23.10 — MOTS DE WILFRID, tels quels :** « je leur accorde toutes mes permissions » ; « il y a plus beaucoup de Nutzung, tout ce qui a été fait doit aller rapidement à la production (bien tester bien sûr) » ; puis « réponds selon ton Vorschlag ».

**23.10 — coordinateur cloud, DÉCISIONS DÉLÉGUÉES selon ce dernier mot :**
1. **Production** : la principale pose le train 3 en staging, mesure à l'écran, puis en production dès que staging est vert ; même chemin pour le train 4 une fois composé (suite complète sous serrure, manifeste, staging d'abord). La règle de déploiement reste entière.
2. **Purge d'historique des 17 captures : NON maintenant.** Elles sont retirées de la tête (e9e8079ee) ; elles vivent aussi dans les branches sim5/* des lignes qui ont fusionné kampagne, donc une purge exigerait de réécrire les branches des autres, ce qui est interdit et casserait leurs copies. À la fin de la campagne, les branches de preuve sim5/kap-* sont supprimées une fois leur code passé par les trains ; une purge complète reste possible à ce moment-là si Wilfrid la demande.
3. **Droits** : aucun droit n'est donné ni retiré dans la précipitation ; les 10 domaines d'écriture supplémentaires de l'einsatzleiter en production restent tels quels jusqu'à un examen au calme.
4. **Traductions TR/PL/RO** : elles partent telles quelles (contrôle mécanique 0 écart, LN 410f35beb) ; la relecture humaine viendra après.

**23.10, 05 h 35 UTC — coordinateur cloud, DÉCISION DÉLÉGUÉE (pas un mot de Wilfrid) : quelles citations par ligne le 1:1 protège.** Le balayage d'Istzeiten (3d16b941f) compte 34 écarts qui décalent « des lignes citées », toutes citations confondues. Le 1:1 protège les POINTEURS VIVANTS : recettes d'écran et scripts, bancs, oracles et registres tenus à la main, et les lignes d'autorité de CONSIGNES/§0 bis. Un compte rendu DATÉ (RAPPORT-*, entrées de COORDINATION.md, etat/*.json, fix/*.md) décrit l'état de son commit et ne bloque pas ; un registre RÉGÉNÉRÉ PAR L'OUTIL se recale à la prochaine passe et ne bloque pas. Tout écart qui casse un pointeur vivant est réparé par la ligne qui l'a fait, avant la fusion du train 4.

**23.10, 05 h 20 UTC — coordinateur cloud, DÉCISION DÉLÉGUÉE (pas un mot de Wilfrid) : Zeiterfassung M01 au jour réel.** S1-planung (f7b1d3c23) : KW43 n'a aucun jour Do/Fr actif ; et Alice Muster est refusée par la porte de qualification (documents manquants, M01-SCHICHT). On N'OUVRE PAS de jour sur un chantier de fixture et on ne touche ni à dokumentRegel ni aux qualifications (ce serait inventer le créneau, et dokumentRegel est une règle de la maison). Le créneau Zeiterfassung M01 reste NON_EXERCÉ, nommé tel quel ; S1-ma le rejouera le jour où une Schicht réelle existera.

**23.10, 06 h 33 (réel, Berlin) — coordinateur cloud, DÉCISION DÉLÉGUÉE, BLANC-O4-OPT-02 (5c59eecca) :** à l'ouverture, l'écran du Verlauf lit l'archive ENTIÈRE alors qu'elle est masquée et que seul son compte s'affiche. **O4 reçoit, dans `VerlaufView.jsx`, les lignes NÉCESSAIRES (qu'il nomme dans son commit) pour : lire l'archive seulement au clic « Archiv einblenden », et afficher le compte depuis `state:eventlog_archiv_stand` (verlauf.js:79)**, chacune remplacée 1:1, banc rouge d'abord ; un compte inconnu se dit inconnu, jamais 0. Train 4.

**23.10, 06 h 27 (réel, Berlin) — coordinateur cloud, DÉCISION DÉLÉGUÉE, amende 77162aeb3 (a) :** O4 a montré au banc (9c78b3508, 7/7) que la ligne 266 seule AMPUTERAIT le journal au rejeu de l'effet (deps [nurKey] sans la période). **O4 reçoit `VerlaufView.jsx` pour DEUX lignes, 266 ET 288**, chacune remplacée 1:1 : lecture bornée ET effet qui se rejoue quand la période change (forme (b) de son banc, 7/7 verts). Rien d'autre dans ce fichier. Train 4.

**23.10, 06 h 16 (réel, Berlin) — coordinateur cloud, DÉCISION DÉLÉGUÉE (§9, O7 inactif) : deux pas écrits.** (a) **O4 reçoit `src/modules/verlauf/components/VerlaufView.jsx` pour UNE ligne, la 266**, remplacée 1:1 par l'appel borné `verlaufListe(null, spanne)` / `verlaufArchiv(null, spanne)` (journal borné cfd7b76dc), banc rouge d'abord, élargissement d'un jour UTC/local compris ; rien d'autre dans ce fichier. Puis BLANC-O4-NOTIF-02 (clé « nx- » de glocke_senden). (b) **O1, après le correctif du plan (App.jsx:2421)** : App.jsx:1928 cesse de jeter la raison (`console.warn` + `false` nu) — la raison remonte à l'appelant, remplacement 1:1. Train 4. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**23.10, 05 h 33 (réel, Berlin) — MOT DE WILFRID (ses mots, au coordinateur cloud) : « s il ya uneautre queston tu tranches selon ton vorschlag ».** Toute question ouverte qui n'est pas une des trois réserves (droit donné ou retiré, écriture en production, déploiement de production — celles-ci restent à la principale et à Wilfrid) est tranchée par le coordinateur cloud selon sa proposition, signée « DÉCISION DÉLÉGUÉE », jamais présentée comme les mots de Wilfrid.


**23.10, 05 h 29 (reel) — ordre de Wilfrid (ses mots) : « quand un schulung est pris pour un mitarbeiter il doit etre benacherichtigt..et le jour du schulung il ne doit paspouvoir etre planifier ».** Deux exigences : (1) **BENACHRICHTIGUNG** : quand une Schulung (formation, Unterweisung planifiee, examen) est inscrite pour un Mitarbeiter (date, lieu, heure, quoi), il recoit un avis dans l app ET un push (chaine push de A19 : ecrit, adresse, pousse, motif en cas d echec), avec la date, le lieu et l intitule, dans sa langue ; une modification ou une annulation de la Schulung le previent de la meme facon ; l emetteur voit que l avis est parti (ou pourquoi pas). (2) **LE JOUR DE LA SCHULUNG N EST PAS PLANIFIABLE** : ce jour-la, la personne compte comme absente pour le plan, comme un Urlaub : toute porte d ecriture du plan (saisie, Übernehmen, Vorschlag, einplanen un clic) REFUSE de l inscrire sur une Schicht ce jour-la, avec motif a l ecran (« <Nom> ist am <Datum> in Schulung: <Intitule> »), par la meme serrure que les absences (`darfEingeplantWerden` / chaine abwesenheit), jamais une regle a part ; l assistant et les propositions ne la proposent pas ce jour-la ; une Schicht deja planifiee avant l inscription de la Schulung se signale (conflit nomme, a trancher par l Einsatzleiter), rien n est efface en silence ; une Schulung sur une demi-journee ne bloque que son creneau si la maison porte l heure, sinon la journee. Cinq langues ; banc rouge d abord ; preuve a l ecran : S1-bureau inscrit une Schulung a un sujet du jeu, S1-ma voit l avis, S1-planung tente de le planifier ce jour-la et lit le refus. Preneurs : O4 (avis et push, module notifications) ; coordination principale / O1 (serrure du plan : lib abwesenheit + App.jsx pour le motif) ; le module ou vit la Schulung (Qualifikation / Unterweisung / Personalakte) pour le fait « Schulung inscrite ». ABW-SCHULUNG-BENACHRICHTIGUNG-01, ABW-SCHULUNG-TAG-NICHT-PLANBAR-01. Train 4.
**23.10, 05 h 28 (réel, Berlin, `date`) — MOT DE WILFRID (ses mots, à la question « A8 : … Veux-tu donner cet accès au profil kraftstoff ? ») : « oui ».** Le profil `kraftstoff` reçoit l'entrée de menu du Kraftstoffpostfach (`src/lib/roles.js:321`) : UNE vue de plus, à ce profil seul. Écrit par **lot B** (roles.js lui est déjà donné, 05 h 08), en REMPLACEMENT de ligne (jamais une insertion qui déplace une ligne citée), avec un banc rouge d'abord qui prouve qu'**une seule paire profil × écran** change dans la matrice figée (gel 714015ad9) : `kraftstoff × Postfach`, rien d'autre ; libellé neuf éventuel en cinq langues le jour même. Train 4. A8 fermé côté décision.

**23.10, 05 h 08 (réel, Berlin, `date`) — coordinateur cloud, DÉCISION DÉLÉGUÉE (§9, O2 inactive) : deux extensions écrites de plus.** (a) **lot B reçoit `src/lib/roles.js`** pour le seul DOKUMENTREGEL-ROLLEN-LISTE-RECOPIEE-01 (repris à O1 pour l'alléger), sous la condition de la principale : matrice porte × profil figée AVANT par un banc, IDENTIQUE APRÈS à la paire près ; une seule paire qui change = arrêt et mot de Wilfrid. (b) **Istzeiten reçoit `src/lib/torwache.js`** pour rendre traduisible le CADRE du motif de refus des portes gardées (relevé d'O1, 0c089e25b : 34 domaines, allemand nu dans les cinq langues), clés dans i18n.auto.js le jour même. Rappel : `src/lib/geo.js` est à la coordination principale seule (helper adresseAusText, ordre de Wilfrid ABW-ADRESSE-AUS-TEXT-01). Si Wilfrid dit autrement, sa parole remplace celle-ci.


**23.10, 05 h 07 (reel) — ordre de Wilfrid (ses mots) : « et dans le anfrage si on ecrit par exemple darmstadt hbf ( le systeme doit connaitre l adresse en cherchant sur le net)..si on ecrit fulda hbf..le systeme cherche l adresse tout seule..bref le systeme doit etre capable de tirer l adresse de ce qui est ecrit ».** Lecture : partout ou l on tape une adresse (d abord la Tankanfrage : Ziel-Adresse, Startadresse, Treffpunkt ; puis l adresse de Baustelle et le Treffpunkt du Kasten), un texte court comme « Darmstadt Hbf » ou « Fulda Hbf » suffit : LE SYSTEME TIRE L ADRESSE POSTALE COMPLETE DE CE QUI EST ECRIT (rue, numero, code postal, ville) en cherchant sur le net, et la propose. Regles : (1) il PROPOSE, la personne CONFIRME d un geste (« Adresse übernehmen ») ; jamais un remplacement silencieux du texte tape ; (2) la source est nommee (OpenStreetMap / Nominatim, repli Photon, deja utilises par `src/lib/geo.js` geocodeMitGrund) et la reponse garde le point (lat/lon) pour la distance et le Treffpunkt ; (3) rien trouve ou pas de reseau : l ecran le dit (« Keine Adresse gefunden für … », « kein Netz »), le texte tape reste, rien n est invente ; (4) cache par texte (cle `geo:` existante, cacheSchluessel) et cadence respectee (geoPause 1,1 s, conditions Nominatim), jamais une rafale a chaque frappe : on cherche a la sortie du champ ou sur Entree ; (5) une adresse deja connue de la maison (Baustelle, Treffpunkt, liste kf-adr-liste) passe avant le net ; (6) cinq langues ; (7) banc rouge d abord avec des reponses Nominatim enregistrees (jamais le vrai reseau au banc, serrure). Construction : helper `adresseAusText(text)` dans `src/lib/geo.js` (rend { adresse, punkt, quelle, grund }) par la coordination principale ; branchement dans KraftstoffAnfrage.jsx (Ziel, Start, Treffpunkt) par la ligne Kraftstoff (point 7) ; Baustelle et Treffpunkt du Kasten (einsatzsteuerung, AdressenErfassen) par la coordination principale ensuite. ABW-ADRESSE-AUS-TEXT-01.

**23.10, 05 h 05 (reel) — ordre de Wilfrid (ses mots) : « pour le carburant au nveau des parametres, il faut ajouter un endroit ou on met einstellen la tolerance.. ».** Lecture : dans les PARAMETRES du module Kraftstoff (Einstellungen, pas au bas du tableau de consommation), un endroit nomme ou le Kraftstoff-Manager (et chefin, master) regle la TOLERANCE : l ecart admis entre l estimation (case « Auto », trajets, consommation du vehicule, prix du litre) et le Tankgeld demande ou verse, en pourcentage (et, si la maison le veut, en euros par semaine). Cette tolerance est LA MEME valeur qui (a) fait sonner l alerte de depassement de la semaine (aujourd hui « Alarmschwelle », VERBRAUCH_SCHWELLE_STANDARD, reglee au pied du tableau VerbrauchWoche : ce reglage migre ou se lie, jamais deux valeurs) et (b) commande la Freigabe automatique d une Tankanfrage a la mise a jour du montant (regle KRAFTSTOFF du 22.10 : un montant dans la tolerance se libere seul, hors tolerance il attend une main). Une seule donnee, un seul endroit pour la regler, lue par les deux ; le reglage se journalise au Verlauf (qui, quand, ancienne et nouvelle valeur) ; un profil sans le droit voit la valeur sans pouvoir la changer (refus avec motif) ; libelles en cinq langues ; valeur par defaut = la valeur d aujourd hui, rien ne change tant que personne ne touche. Preneur : ligne Kraftstoff (point 7 de la construction, src/modules/kraftstoff seul), rouge d abord, avant Treffpunkt et Doppelbeleg puisque la Freigabe automatique en depend ; mesure : train Kraftstoff (regler 15 pour cent, voir l alerte et la Freigabe suivre). ABW-KRAFTSTOFF-TOLERANZ-EINSTELLUNG-01.

**23.10, 04 h 55 (reel) — DOCTRINE DE PAIE, mot de Wilfrid (ses mots) : « Oui : sans Istzeit, la journee se paie sur le plan, avec l avertissement « Istzeit manquante » sur le Stundenzettel. »** Reponse a la question du lot A (apres ISTZEIT_PFLICHT_AB, 01.09) : le code garde son comportement (lohn.js:753-761, une Istzeit absente paie le plan, pas zero), et l avertissement de provenance du lot A (3c627ae95, cinq langues, 1:1 dans nachweis.js : « Istzeit manquante — le salaire est calcule sur le plan, pas sur des heures constatees ») ENTRE dans la pose, au train 4 (ou 3 si la suite repart), tel quel. Le calcul ne change pas d un centime ; l avertissement porte sur chaque journee payee sans Istzeit apres le 01.09, visible sur le Stundenzettel du salarie et du Lohnmanager. Preuve d ecran : Lohn, sur un sujet du jeu sans Istzeit (journee payee au plan, phrase presente) et avec Istzeit (phrase absente).
**23.10, 04 h 52 (réel, Berlin, `date`) — coordinateur cloud, DÉCISION DÉLÉGUÉE (§9, O2 inactive) : point (15), la seule requête > 100 ms du staging, EXTENSION ÉCRITE à O4 de `src/lib/verlauf.js` et `src/lib/supabase.js`** (O4 tient déjà `storage.js`, 04 h 38 : un seul preneur pour la chaîne sGetPraefix → getPraefix). Mesure de la principale (pg_stat_statements, lecture seule) : `select key, value from app_state where key like $1` — 213 appels, 274 ms en moyenne, 737 ms max ; appelant `sGetPraefix` (storage.js:498), appelé par verlauf.js (l. 207, 223, 272, 291, 767, 817) sur `state:eventlog_archiv_tag_` et `state:eventlog_tag_`, qui relit TOUTES les tranches à chaque chargement. Correctif : ne relire que la PLAGE de jours affichée (clés bornées gte/lte au lieu de like), rouge d'abord par un banc qui compte les octets lus pour un mois affiché. L'index `text_pattern_ops` (Essai cloud, migration neuve) reste complémentaire. Train 4. (5) Doppelbelegung : complète au train 3 (principale, toutes les portes par setP, banc 27/27) ; preuve d'écran après la pose par S1-planung. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**23.10, 04 h 46 (réel, Berlin, `date`) — coordinateur cloud, DÉCISION DÉLÉGUÉE, en exécution de l'ordre de Wilfrid de 04 h 43 : RÉPARTITION DES QUINZE POINTS et extensions écrites.** (1) A15 → O6 (src/modules/unterkunft) ; (2) A16 → lot B ; (3) A4 → Istzeiten (fiche MA) ; (4) A1 et (8) A14 sont au train 3 : preuve d'écran seulement ; (5) Doppelbelegung → la coordination principale seule (einsatzsteuerung) ; (6) LN « garder » → lot A, **EXTENSION ÉCRITE de `src/modules/ln`** pour ce point (O5 inactive) ; (7) Kraftstoff → la session Kraftstoff devient ligne de correction, **EXTENSION ÉCRITE de `src/modules/kraftstoff`** (retiré à O6 pour ce point), branche sim5/korrektur-kraftstoff-a8 ; (9) et (12) → O1 (QmUebersicht.jsx, un seul preneur pour un seul fichier) ; (10) O1 fait au train 3, silence résiduel → O4 ; (11) → O4 ; (13) → O1 (train 3 s'il rend avant la suite finale) ; (14) → lot C ; (15) b3f6f5af6 est déjà au train 3 ; requêtes > 100 ms lues par la principale, corrigées par « Essai cloud » (session_01ABWLpwPExaaTPkQskZ6WFM), ligne de correction sur des migrations NEUVES seulement, **EXTENSION ÉCRITE de `supabase/migrations` (fichiers neufs)**, O7 inactive. App.jsx reste au seul O1, qui câble en remplacement 1:1 les lignes que les autres lui nomment. Un module par ligne, jamais deux lignes sur un fichier. Si Wilfrid dit autrement, sa parole remplace celle-ci.


**23.10, 04 h 43 (reel) — ORDRE DE WILFRID (ses mots) : « construit stp c est urgent et corrige tout..optimise ».** Il repond a mon bilan (ce qui est en production, ce qui est au train 3, ce qui est ordonne mais pas encore construit) : TOUT CE QUI EST ORDONNE SE CONSTRUIT MAINTENANT, en parallele, par toutes les lignes de correction, sans attendre un train suivant ; tout defaut mesure se corrige ; et l application s optimise (vitesse percue, requetes, CPU). Liste de construction, chacune avec un preneur et un banc rouge d abord : (1) Unterkunft decide dans le Wochenplan, tache « chercher le logement » chez le Unterkunft-Manager, « Unterkunft freigegeben » dans les infos du salarie (A15) ; (2) panel des Mitarbeiter : Schichten bestätigt / pas encore (A16) ; (3) SAP-Nummer et Share-ID sur la fiche d information du MA (A4) ; (4) AZK manuel par le Lohnmanager, prouve a l ecran (A1) ; (5) Doppelbelegung : la meme personne deux fois sur la meme Schicht au meme creneau est refusee avec motif ; (6) LN « garder » : la Vorbereitung part avec les Planzeiten, les Istzeiten corrigent ensuite ; (7) Kraftstoff : Treffpunkt du chantier propose (A3), Doppelbeleg detecte et signale (A2), Freigabe automatique a la mise a jour du montant, second Tankbeleg visible, Kraftstoffpostfach (A8) ; (8) la case de la Baustellen-Checkliste cochee par la personne, nom et heure (A14) ; (9) le bouton Nachfassen du QM et le refus avec motif (A19 bis) ; (10) le refus muet des Stammdaten dit son motif ; (11) notifications : correctif complet d O4 (geschrieben = ecrit, une adresse, abandon motive, emetteur aligne sur le lecteur, fz_tuev sans doublon, lecture de notifications < 10 ms) ; (12) la file des Tankanfragen sous QM ; (13) les 8 refus du Lohn et App.jsx:16930 en cinq langues ; (14) les 27 periodes du Rechnungsausgang ; (15) optimisation : les correctifs structurels CPU du 22.10 (b3f6f5af6 : magasin de blobs hors publication, fonction STABLE dans les policies) entrent au train 3 pour la production, cron push_uhr_ticken en quelques centaines de ms, lecture de `notifications` sous 10 ms, et toute requete > 100 ms vue dans pg_stat_statements du staging se nomme et se corrige. Pose : des que les Anforderungen tiennent (protocole du 22.10 22 h 43), train par train, sans attendre le matin. La coordination principale construit elle-meme ce qu aucune ligne ne tient.
**23.10, 04 h 38 (réel, Berlin, `date`) — MOT DE WILFRID, ses mots, à la question SAP d'O1 (0ce925389 : « Q54/Q55 ont tranché rechnr et shareId ; sap doit-il être effacé lui aussi à la copie de semaine ? ») : « non le numero nedoit pas etre effacer ».** Le numéro SAP VOYAGE à la copie de semaine, comme `pnr` : c'est l'identité du projet, pas l'ordre du jour. Le code le fait déjà (App.jsx:2695 efface status, kritisch, ln, lo, re et shareId, PAS sap) : aucune ligne de code ne change. Conséquence pour A4 : la carte MA qui montre SAP à côté de Share-ID dit vrai sur une semaine copiée (SAP gardé, Share-ID vide). La question n'est plus ouverte ; A4 reste soumis à la preuve d'écran SAP/Share comme avant.

**23.10, 04 h 38 (réel, Berlin, `date`) — coordinateur cloud, DÉCISION DÉLÉGUÉE (« decide tt selon tn vorschlag ») et non mot de Wilfrid : DEUX EXTENSIONS ÉCRITES DE PÉRIMÈTRE, lignes propriétaires inactives (O5 depuis le 22.10 11 h 55, O2 depuis le 22.10 13 h 25), sur le précédent de KASTEN-01 (00 h 46).** (1) **O1 reçoit `src/modules/audit/components/QmUebersicht.jsx`**, pour le seul bouton « Nachfassen » (ancre `qm.nachfassen`) que la décision de la coordination principale de 04 h 00 (d595cd535) lui donne au train 4 — O6 avait refusé à juste titre de l'écrire sans extension (76acab34e), et ma relance qui le lui assignait « au titre du §9 » était fausse : le §9 route le hors-périmètre, il ne le réaffecte pas. L'interdit du 22.10, 21 h 05 reste entier : le QM pointe, il ne décide rien. (2) **O4 reçoit `src/lib/lohnsaetze.js` et `src/lib/storage.js`**, pour les deux silences de refus qu'O1 a routés le 23.10 (e0704a0b3, ROUTAGE) : STAMM-REFUS-MUET-BEREITS-GEMELDET-01 (`bereitsGemeldet = true`, lohnsaetze.js:594, promet un toast que personne n'émet) et ABW-REFUS-SANS-STATUT-NOMME-HORS-LIGNE (storage.js:13-16 ne reconnaît un refus que par un status 4xx numérique, planung.js:436 le reconnaît par 42501 ou « Keine Berechtigung »). Rouge d'abord, correctif à la cause, train 4. **Hors de ces extensions :** DOKUMENTREGEL-ROLLEN-LISTE-RECOPIEE-01 (roles.js) touche la liste des profils d'un droit : réserve de Wilfrid, porté à la principale, personne n'y écrit. Ces extensions valent pour ces écarts seulement ; le tableau des périmètres reste la règle le jour où O2 ou O5 rouvre. Si Wilfrid dit autrement, sa parole remplace celle-ci.


**23.10, 03 h 58 (reel) — MOT DE WILFRID (ses mots) : « Oui, le QM peut ecrire un Nachfassen pour pointer une demande qui traine : pose la migration n° 7 avec le train 3. »** Droit de profil donne par Wilfrid : le QM (avec master et chefin) ecrit un Nachfassen, c est a dire pointe une demande d Urlaub ou de Tank qui attend trop, sans la decider (l ordre du 22.10 21 h 05 reste : aucun accord, refus ni validation par le QM). La migration O6 20261023001500 (app_state_bereich_standard += nachfassen × master, chefin, qm) rentre dans la pose du train 3, staging d abord, avec les six autres et notify ; preuve d ecran : sous QM, le geste Nachfassen ecrit et se voit (age de la demande, pointage visible par le decideur), un autre profil sans ce domaine est refuse avec motif.
**23.10, 02 h 37 (réel, Berlin, `date`) — coordinateur cloud, par délégation de Wilfrid (« decide tt selon tn vorschlag ») : les TROIS questions ouvertes d'O6 (etat/O6.json, sim5/korrektur-o6 2c54885af), hors des trois réserves (aucun droit, rien en production, aucun déploiement). Signé « coordinateur cloud ».** (1) MONATSSPERRE-BORNES-OU-ETENDUES-01 — TRANCHÉ : **ÉTENDUES.** Tout mois dont une nuit, un loyer ou un montant change se demande au verrou, pas seulement les mois de l'ancienne et de la nouvelle borne. Raison : la règle de la maison, posée par belegungPatchen au train 4, est « les mois CHANGÉS se demandent au verrou », et un séjour 25.09→10.12 raccourci au 27.09 CHANGE octobre et novembre ; une convention de bornes laisserait de l'argent bouger dans un mois clos sans un mot. Mise en œuvre : par O6, APRÈS la pose du train 3 (pas dans le train 3, déjà fermé à la composition), une porte par commit, rouge d'abord, en réemployant monatsTore.js (les mois changés), le refus restant dans monatSperrePruefen, seule autorité. Une vingtaine d'appels : chacun garde son nombre de lignes si le fichier est cité (REMPLACER JAMAIS INSÉRER). (2) `docs/**` dans l'exclude de vitest — TRANCHÉ : **NON**, selon la proposition d'O6. Ce réglage vaut pour toute la maison et avalerait en silence un banc déposé à dessein ; un banc rangé par erreur sous docs/ sort de docs/ (ou devient `.test.js.txt` avec son en-tête), comme O6 l'a fait. (3) i18n.auto.js, fichier généré ET cité par ligne — TRANCHÉ : **le banc gagne**, une clef par ligne, ajoutée EN FIN de bloc de langue (jamais sur la ligne ouvrante). Les citations d'un fichier généré ne se figent pas : elles se remesurent à la chaîne LAUF-4 du train qui le porte, par ses outils, et le compte rendu du train nomme celles qui ont bougé. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**23.10, 00 h 46 (réel, Berlin, `date`) — coordinateur cloud, par délégation de Wilfrid (« decide tt selon tn vorschlag ») : EXTENSION ÉCRITE DU PÉRIMÈTRE D'O4 pour KASTEN-01, comme pour A16 bureau (22 h 08) et l'ORDRE PAIE n°3 (22 h 02).** O4 a refusé à juste titre de prendre KASTEN-01 sur une simple relance (f0a35a5da) : le §9 ne dit rien d'une réaffectation, et `src/data/repositories/planung.js` n'était dans aucun de ses périmètres écrits. Cette ligne en est la trace. Constat : O3 (planung/bestaetigung) est INACTIVE — dernier commit de `sim5/korrektur-o3` le 22.10 à 13 h 37 — et la cause candidate lui était routée. PÉRIMÈTRE AJOUTÉ À O4, et lui seul : `src/data/repositories/planung.js`, fonctions `readWeek`, `tabellenLesen`, `tabellenAbgleichen`, `istRechtRefus` et leurs bancs ; pour KASTEN-01 uniquement. MANDAT : départager par bancs, rouge d'abord, les deux chemins nommés par O1 (9d317842b) — (a) lecture des tables ET clé KV refusées au rôle → écran vide ; (b) l'écriture de `tabellenAbgleichen` RÉUSSIT et une copie KV pauvre écrase les tables sur un chemin de lecture (perte de données, voisine d'ABW-PLAN-CHAMPS-PERDUS-01) — et ne corriger que ce qui rougit, (b) en priorité. INTERDITS : aucun droit donné ni retiré (réserve de Wilfrid) ; ne pas retirer la correction urgence-1410 (`:430-435`) sans mesure ; REMPLACER JAMAIS INSÉRER dans tout fichier cité par ligne ; sous serrure. La réserve d'O4 sur la clef inventée de `glocke_senden` (`'nx-' || gen_random_uuid()`) n'est PAS tranchée par la décision de 00 h 31 : elle prend l'identifiant BLANC-O4-NOTIF-02.

**23.10, 00 h 31 (réel, Berlin, `date`) — coordinateur cloud : BLANC-O4-NOTIF-01 TRANCHÉ — la clef d'idempotence des rappels est celle qu'O4 a livrée, PAS de nouvelle colonne.** O4 (78d7f7bc8, a3e0fe065) a mesuré que la table `notifications` n'a aucune colonne véhicule ni échéance et que `notification_upsert` ne reçoit pas `an` : la clef (an, typ, véhicule, échéance) demandée par mes relances de 22 h 13 et 22 h 20 UTC exigerait soit de découper la chaîne `quelle_id` composée par le client, soit une migration de SCHÉMA sur une table vivante. DÉCISION : on garde la clef livrée (empfaenger_id, typ, titel, text, ziel) — ce que la personne VOIT ; pour un rappel TÜV, titel + text portent déjà le véhicule et l'échéance, le quadruplet y est contenu. Aucune colonne ajoutée, aucun découpage de chaîne cliente. Limite assumée et écrite : si le texte d'un même rappel change (langue, formulation), il s'écrit une fois de plus — un doublon visible vaut mieux qu'une clef qu'un appelant peut casser. Ma demande de quadruplet est retirée.


**22.10, 23 h 08 (réel, Berlin, `date`) — coordinateur cloud : RÈGLE D'ÉCRITURE DES LIGNES DE MESURE, après l'incident S1-bureau de 21 h 06 UTC (une Schicht d'un VRAI salarié du staging partagé confirmée, puis reprise). Signé « coordinateur cloud ».** (1) Avant TOUT geste qui écrit (bestätigen, freigeben, annehmen, speichern, cocher, supprimer…), la ligne lit le NOM du sujet à l'écran et vérifie qu'il est l'un des cinq salariés du jeu : Alice Muster, Benoit Muster, Cem Muster, Daria Muster, Elena Beispiel. Sinon : AUCUN clic, la ligne note « sujet hors jeu, geste non joué » et passe. Jamais « la première ligne de la file ». (2) Si un geste a quand même touché un sujet hors jeu : le reprendre par le geste de l'écran (Rückgängig, motif écrit), revérifier en lecture seule, l'écrire au journal avec l'heure UTC et le prévenir au coordinateur ; la coordination principale juge s'il faut prévenir Wilfrid ou la campagne propriétaire. (3) UNE connexion par créneau reste la règle ; une reconnexion de vérification se dit au journal avec son heure. (4) Aucun texte nominatif d'un sujet hors jeu n'est gardé dans une preuve (captures recadrées ou floutées, JSON assainis avant commit). Si Wilfrid dit autrement, sa parole remplace celle-ci.

**22.10, 22 h 43 (reel) — ORDRE DE WILFRID (ses mots) : « il faut deployer tout des que c est possible de deployer.. deployer le plus vite possibl quand tout les anforderung sont respectes ».** Lecture : LE MOT DE POSE EST DONNE D AVANCE, sous condition. Chaque train (2, Istzeiten, 3…) se pose sur les DEUX mondes des que ses Anforderungen sont respectees, sans attendre le matin ni un nouveau mot ; la coordination principale pose elle-meme (deploiement = elle), par le terminal de Wilfrid pour ce que le garde refuse. **Les Anforderungen d un train, toutes a la fois, sinon rien :** (1) suite complete VERTE sous la serrure reseau de lot A, sur la tete finale exacte (sha nomme), preuve poussee (TRAIN-n/suite-complete.txt), chaque rouge restant confronte a BEFUNDE-M4.jsonl et nomme ; (2) Gate Sweep 0 rouge sur cette tete (src/diagnose/gate-sweep.json ecrit par l outil) et banc LAUF 4 0 rouge ; (3) les ordres de Wilfrid du §0 bis que le train porte sont mesures A L ECRAN du staging (preuve datee par la ligne de mesure), pas seulement au banc ; (4) manifeste des migrations ecrit, chaque migration jouee d abord sur le staging puis mesuree ; (5) arbre propre, commit pousse, aucun non-suivi en retard (App.jsx : remplacer jamais inserer). Ordre de pose, eprouve le 22.10 : `deploy:beide` (ou staging puis production) par le terminal de Wilfrid → octets et md5 du build servi sur les deux mondes = build local → migrations du manifeste (staging puis production, dont 130000 en production pour le train 2) → sondes REST/auth/CPU apres la pose, 4 minutes de garde (SW) → entree de journal « POSE FAITE » avec le sha, le nom du bundle et l heure → les lignes de mesure rejouent leurs chapitres sur la tete posee. Si une sonde apres pose est rouge : retour en arriere immediat (`npx wrangler rollback`, migrations reversibles), journal, et Wilfrid prevenu ; jamais une pose a moitie. Reserves inchangees : aucun droit de profil ajoute ou retire, aucune ecriture de donnees en production, hors ce protocole.

**22.10, 22 h 38 (réel, Berlin, `date`) — coordinateur cloud, par délégation de Wilfrid (« decide tt selon tn vorschlag ») : deux décisions, A17 et A18. Signé « coordinateur cloud ».** (1) **A17, la forme du transport des seaux** (lot A, sim5/korrektur-kosten d6160a33c/556637be1 : 15 600 ct perdus = les journées payées SANS chantier, jetées par `statistik/lohnkosten.js` `agregatVon`). La règle de Wilfrid dit « tt les kosten doivent bien REMONTER au statistiker » : un coût qui monte dans une clé que l'écran ne montre pas n'est pas remonté. LA FORME : le transport porte les seaux NOMMÉS tels que le calcul central les rend (absences payées — décision 29/n°277 ; plancher 8 h — volet 4, « nicht zugeordnet » tant que Wilfrid n'a pas tranché ; journées centrales/Büro), et l'écran du statistiker les montre en LIGNES VISIBLES sous les chantiers, une par seau, avec son nom, comptées dans le total de l'entreprise et dans AUCUNE marge de chantier. INTERDIT, comme lot A l'a épinglé : répartir un seau au prorata, ou le ranger dans un chantier. La clé réservée seule (invisible) est refusée. Rouge d'abord (le banc d6160a33c), puis le correctif dans `agregatVon` et l'écran ; le libellé neuf en fin de chaque bloc de langue d'`i18n.auto.js`. Lot A code, sur sim5/korrektur-kosten, voisins statistik + lohn. (2) **A18, les restes de lot C** (sim5/korrektur-rechnungsausgang 505c55e48) : (a) et la période FAUSSE (« Mai 2026 » lu 1er janvier par `new Date`) — acceptés, c'est le bon geste ; (c) accepté sans correctif. (b) EXTENSION ÉCRITE accordée, limitée au lecteur de l'import du Rechnungsausgang (aucune autre colonne d'argent, `geldAusZelle` ne change pas de valeur de retour pour les autres appelants) : le mot « EUR » collé ou espacé est retiré comme le signe € (rouge d'abord : « 2.974,24 EUR » → 2 974,24) ; et une cellule d'argent NON LUE ne rend plus 0 en silence — la ligne porte un drapeau qui nomme la cellule et la ligne du classeur, visible à l'import. Le discriminant de 2688 (sa cellule Netto) et les chaînes brutes distinctes des 27 périodes restantes sont demandés à la coordination principale, qui a le classeur. Puis A14. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**22.10, 22 h 16 (reel) — confirmation de Wilfrid (ses mots) : « Oui, une personne peut cocher elle-meme la Baustellen-Checkliste dans l app apres son controle sur place, avec son nom et l heure. »** La decision A14 prise par delegation ce soir devient un ordre de Wilfrid : chaque point de la Checkliste se coche par la personne qui a controle, avec son nom et l heure (et son role), journalise au Verlauf ; l application ne coche jamais d elle-meme et ne fabrique jamais une signature (note 29 a reecrire en ce sens, banc U3 ⑥ aussi) ; jamais pre-coche ; un point decoche garde sa trace ; le papier reste possible a cote. Preneur lot C, mesure train QM (p-rolle-qm), ecran A14.
**22.10, 22 h 08 (réel, Berlin, `date`) — coordinateur cloud, par délégation de Wilfrid : EXTENSION ÉCRITE DU PÉRIMÈTRE D'O1 pour A16 côté bureau (ABW-A16-BUREAU, `7f9a2336a`).** O3 (bestaetigung) est inactive, et O4 (verwaltung) porte déjà la FK, le demi-centime et la famille push. Pour ce seul ordre, et sur sa branche `sim5/korrektur-o1`, O1 reçoit : `src/modules/bestaetigung/logic.js` (le compteur n confirmées / m dues y devient UNE fonction exportée, à côté de `wochenBilanz` ; les trois fonctions locales d'`App.jsx` l'importent) ; `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` ; `src/modules/verwaltung/components/BestaetigungenTab.jsx` ; `src/modules/verwaltung/bestaetigungenAkte.js`. Les trois constats d'O1 sont des ÉCARTS à fermer, rouge d'abord : (1) `bestaetigungenAkte.js:28` lit l'état BRUT de `state:conf2` sans `statusFuer`, donc une Schicht confirmée puis déplacée se lit « bestätigt » au lieu de « geaendert » ; (2) `ST_WORT`/`ST_FARBE` ne tiennent que quatre états, et `geaendert` y manque ; (3) `offen` est gris là où `FARBE` (`logic.js:248`) le peint rouge. Un seul vocabulaire, celui de `bestaetigung/logic.js` (famille n°97). Cinq états, cinq langues. O4 est informé (verwaltung).

**22.10, 22 h 02 (réel, Berlin, `date`) — coordinateur cloud, par délégation de Wilfrid (« decide tt selon tn vorschlag ») : EXTENSION ÉCRITE DU PÉRIMÈTRE D'O4, comme pour l'ORDRE PAIE n°3.** O7 est inactive (§9). Le périmètre d'O4 est ÉTENDU, pour ces seuls ordres et sur sa branche `sim5/korrektur-o4` (aucune autre branche exigée ; les noms `sim5/korrektur-baustelle-fk` et `sim5/korrektur-push` donnés plus tôt sont retirés) : (1) **ABW-PROD-BAUSTELLE-LOESCHEN-FK-01** → `supabase/migrations/` : une migration NOUVELLE, ÉCRITE, JAMAIS APPLIQUÉE (le correctif de `f97f83e28` : le journal `baustellen_loeschungen` survit à ce qu'il consigne), avec son banc PGlite ; (2) **BLANC-O4-PAIE-04** → `src/lib/format.js` (`rund2` seul) et le banc n°482 clause ① ; (3) **la famille push A19** (notifications 85 ms, `push_uhr_ticken`, ABW-PUSH-ZUSTELLUNG-01, ABW-PUSH-GERAET-ANMELDUNG-01) → `src/modules/notifications/`, `supabase/functions/` (code écrit, jamais déployé) et `supabase/migrations/` (écrites, jamais appliquées). Rien n'est appliqué, rien n'est déployé, aucun droit n'est touché : ces trois gestes restent aux réserves de Wilfrid et de la principale. Si O4 veut en plus le mot de Wilfrid lui-même, il lui est demandé dans la fenêtre du coordinateur.

**22.10, 21 h 57 (réel, Berlin, `date`) — coordinateur cloud, en application de la règle de Wilfrid du 21 h 12 (« la paie est exacte au centime ; toute différence, même d'un centime, est un écart, jamais arrondie dans l'autre sens ») : BLANC-O4-PAIE-04 est un ÉCART, il se corrige.** O4 (`ec5ab17e4`) a mesuré : 14,03 €/h × 330 min = 77,165 € ; la règle écrite de `src/lib/format.js` (« deux décimales, à l'arrondi du demi vers le haut ») donne 77,17 €, la paie rend 77,16 € (bruit binaire avant `Math.round`). Cela touche 10 887 couples taux × minutes sur 1 440 720 (0,756 %), tous d'un centime, tous au détriment du salarié. **Décision** : `rund2` applique sa règle écrite, en nettoyant le bruit binaire avant d'arrondir (technique de `prozentSatz`), une seule fonction pour tous les lecteurs. Le banc n°482 clause ① avait été gelé pour prouver qu'un remaniement ne changeait rien, pas pour trancher le demi : il passe à la règle écrite (1,005 → 1,01 ; 2,675 → 2,68), avec la raison dans le banc. La clause ⑫ d'O4 passe de 1 centime à 0. Ce n'est pas affaiblir une assertion, c'est fermer un écart que l'assertion épinglait. Rayon mesuré par O4 : ces deux clauses seulement (lohn 1803, statistik 728, kraftstoff 746, dokumentation 168, ln 989 : 0 autre rouge). Preneur : **O4** (`format.js` hors de son périmètre, ouvert ici au titre du §9), juste après la FK Baustelle et avant la famille push. Chaque montant qui change est chiffré AVANT/APRÈS pour Wilfrid.


**22.10, 21 h 52 (reel) — ordre de Wilfrid (ses mots) : « les notificATIONs n arrivent parfois pas..ca doit etre corriger..etz qand on accepte les notification surle tel ca doit arriver.. ».** Lecture, deux exigences : (1) **UNE NOTIFICATION EMISE ARRIVE, A CHAQUE FOIS** : toute la chaine de remise se mesure maillon par maillon (evenement → ligne `notifications` → tic `push_uhr_ticken` (cron chaque minute, pg_net) → Worker → endpoint d'abonnement → appareil), chaque maillon rend une preuve datee, un echec se VOIT chez l'emetteur (jamais un silence) et se rejoue ; « parfois pas » = un rouge, donc le banc joue la remise en serie (N notifications, N arrivees, zero perdue) et sous charge (la minute ou le tic depasse 60 s, dette ABW-PUSH-UHR-CRON-DAUER-01, meme famille) ; (2) **ACCEPTER LES NOTIFICATIONS SUR LE TELEPHONE SUFFIT** : quand la personne accepte l'invite du telephone (PWA, APK/TWA, navigateur), l'abonnement s'enregistre AU SERVEUR sous son compte (table des appareils : avant le 02.10 la chaine comptait 0 appareil), un envoi d'essai part aussitot et ARRIVE, et l'ecran le dit (« Benachrichtigungen aktiv auf diesem Gerät », cinq langues) ; un refus ou un blocage du site (reglage Chrome de l'APK, memoire du 21.10) se nomme a l'ecran avec le geste pour le lever ; un appareil qui ne repond plus se marque, ne bloque pas les autres. Mesure : S1-ma sur un VRAI telephone ou l'emulation mobile du staging (accepter → appareil enregistre → essai recu), train Lohn/LN pour les notifications de metier (Schicht bestätigt, Urlaub decide, Tankanfrage traitee) ; chaque perte avec son maillon nomme. Correction : O4 (notifications, push ; `push_uhr_ticken`, Worker push, enregistrement des appareils), ABW-PUSH-ZUSTELLUNG-01 et ABW-PUSH-GERAET-ANMELDUNG-01 ; banc rouge d'abord ; migrations ecrites, jamais appliquees par lui.
**22.10, 21 h 38 (réel, Berlin, `date`) — coordinateur cloud : A18 (Rechnungsausgang v3) réparti au titre du §9.** O5 est inactive. **Lot A** prend A18 juste après la preuve de la serrure réseau, AVANT le rapprochement A17, parce que la ligne `SUMME` comptée comme facture fausse déjà l'Erlös que A17 doit rapprocher. Rouge d'abord, sur une fixture SYNTHÉTIQUE de la même forme (bloc KPI l. 1-5, en-tête l. 7, `SUMME`, numéros réservés vides, `RK-2026-n`, statut en cellule date → « offen », les cinq formes de Leistungszeitraum dont `04 -17.05.2026` et `18.05 -22.05.2026`) ; jamais le classeur réel de Wilfrid dans le dépôt. La correction se fait à la lecture (`excel.js:parseRegister`, `parseZeitraum` l. 314), une seule fois, de sorte que `App.jsx:17236` n'additionne plus de fantôme sans qu'on le touche. Si une ligne d'`App.jsx` doit changer, elle va à **O1**. Mesure : LN+Statistik (import, Kasten 2541 → 2 499,36 €) puis S1-bureau chefin, quand le relais reprendra.


**22.10, 21 h 20 (reel) — regle de Wilfrid (ses mots, avec le classeur `Rechnungsausgangsuebersicht_storno_Tracker_v3 (8).xlsx`) : « voici a quoi ressemble le tableau du rechnung ausgang l'erlös se lit sur le tableau ci avec l'import du rechnungsnummer ».** Lecture : L'ERLÖS D'UNE BAUSTELLE SE LIT DANS LE REGISTRE DU RECHNUNGSAUSGANG IMPORTE, PAR LE RECHNUNGSNUMMER POSE SUR LA BAUSTELLE (la « stille Datenbank » de Finanzen → Daten, `src/lib/excel.js:parseRegister`, `src/modules/ln/rechnung.js`), et ce registre, c'est CE classeur, dans SA forme reelle. Forme mesuree sur le vrai fichier (lecture seule, 22.10 21 h 30) : un classeur par exercice, feuilles `Januar`..`Dezember` + `2025` (archive, vide) + `Übersicht`, `Stornobearbeitung`, `Ersatz-Zuordnung`, `Fälligkeit`, `Hilfsdaten` (tableaux de bord, PAS des factures) ; dans chaque feuille mensuelle, un bloc de KPI en lignes 1 a 5, un en-tete de groupes en ligne 6, et L'EN-TETE DES COLONNES EN LIGNE 7 : `Nummer | Datum | Objekt | Leistungszeitraum | Monat | Jahr | Netto | Kürzung | Skonto | Skonto % | Einheit | Brutto | Eingegangenes Brutto | Offen | Kunde | Baustelle | Bestellnummer | Info 1 | Info 2 | Info 3 | Fälligkeit | Tag | Status | Alarm` ; `Objekt` porte l'A-Nummer (A676103) ; `Status` vaut `bez.`, `storno`, `offen`, ou LA DATE D'ECHEANCE (cellule date) pour une facture pas encore due, ou vide ; une ligne `SUMME` ferme chaque mois ; des numeros reserves sans contenu (Oktober L70 a L115) attendent leurs factures ; des numeros `RK-2026-n` existent a cote des numeros entiers ; 741 numeros distincts sur 2026, jamais deux fois le meme. Verdict du lecteur actuel joue sur ce fichier (`parseRegister`, sonde 22.10) : il trouve bien l'en-tete (ligne 7) et lit 705 lignes, MAIS (1) **la ligne `SUMME` de chaque mois entre comme une facture** (nr « SUMME », statut « 59 rechnungen », netto = le total du mois) : le Gewinn-Cockpit additionne `rows.reduce(eingNetto)` par mois (`App.jsx:17236`), donc l'Erlös du mois est COMPTE DEUX FOIS ; (2) **le Leistungszeitraum est perdu sur 408 lignes sur 705** : les formes `04 -17.05.2026` (jours dans un mois) et `18.05 -22.05.2026` (jour.mois sans annee a gauche) ne sont pas lues par `parseZeitraum` (`excel.js:314`), donc la proposition « Baustellen innerhalb Leistungszeitraum » (Wortlaut §88) ne marche pas pour 58 % des factures ; (3) une cellule `Status` de type date doit valoir « offen », pas un texte de date. Exigence : (a) l'import lit CE classeur sans fantome ni perte : jamais une ligne `SUMME` ou une ligne sans Netto ni Baustelle, toutes les formes de Leistungszeitraum, le statut date = offen ; (b) sur une Baustelle qui porte le Rechnungsnummer 2541, l'Erlös affiche 2 499,36 € (Eingegangenes Brutto 2 974,24 × Netto 2 499,38 ÷ Brutto 2 974,26), et cette somme remonte telle quelle au Statistiker et dans la Rentabilitaet ; (c) banc rouge d'abord sur une FIXTURE SYNTHETIQUE de la meme forme (en-tete ligne 7, KPI au dessus, SUMME, numeros reserves, RK, statut date, les 5 formes de Leistungszeitraum ; jamais les chiffres reels des clients dans le depot) ; (d) preuve a l'ecran du staging : Finanzen → Daten → « Rechnungsausgang (.xlsx) wählen » → « Register geladen : N Rechnungen » avec N = les factures reelles, puis le Kasten et le Statistiker. Preneur : O5 (ln, statistik) ; mesure : train LN+Statistik + S1-bureau (chefin) ; ecran A18 de la table ECRANS-MANQUANTS.
**22.10, 19 h 31 UTC (réel) — coordinateur cloud, par délégation de Wilfrid (« decide tt selon tn vorschlag »).** (1) **« 48 h ouvrées » du Nachfassen QM (O6 `541c2357f`)** : le jour ouvré est celui de l'autorité légale déjà présente, `arbzg.js:448` (lundi à samedi). Pas de troisième définition. Elle est la plus stricte : un samedi ne cache pas une demande en retard. Le seuil reste réglable. `aenderungUebertragen.js:299` garde la sienne pour son propre usage. (2) **Clause 203 (chat, O7 inactive)** : le constat de lot C (`8fa53e646`) est un défaut : un fil d'Abteilung archivé ne se rouvre pas quand le bureau y réécrit (`dispoSenden`, branche `istAbteilungFaden`, ~l. 1047, contre `senden` l. 940), et seul l'écran le garde, ce que Wilfrid a jugé « bug franc » (Q30). Au titre du §9, la correction va à **lot C** : rouge d'abord, la même réouverture des deux côtés, par une seule fonction. `BEFUNDE-M4.jsonl` est bien sur `origin/sim5/train-2-lauf4` (`docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4.jsonl`, 6 lignes, aucune sur le chat).

**22.10, 19 h 28 UTC (réel ; d'abord écrit « 19 h 35 » par erreur, corrigé) — coordinateur cloud, deux réponses à lot C (`27eb41be2`).** (1) **Clause 217 (module `demo`, non attribué)** : feu vert à lot C pour toucher `demo` au titre du §9, limité à ce que la clause 217 exige, rouge d'abord, rien d'autre dans ce module. (2) **La règle « pas de `node -e import(...)` »** vise l'import AD HOC qui exécute un script pour « voir » (connexion, écriture : Lohn 19 h 20). Elle ne vise PAS un outil commité qui importe une fonction exportée d'un module gardé par son point d'entrée : `couverture-wortlaut.mjs` peut importer `scripts/v10/loi/wortlaut-abdeckung.mjs` et appeler `kompiliere({ schreiben: false })` (garde `istEinstieg`, l. 251 ; `schreiben` est vrai par défaut, donc `false` explicite, toujours). Un module sans garde ne s'importe pas. Le contournement par copie de l'expression est à retirer : une seule source.

**22.10, 21 h 12 (reel, heure du commit 9a5470199 ; le libelle 22 h 15 etait en avance) — regle de Wilfrid (ses mots) : « le calcul du lohn doit etre precis et tt les kosten doivent bien remonter ».** Precision de Wilfrid, 21 h 14 : « au statistiker » — la remontee des couts vise D'ABORD le profil STATISTIKER : c'est dans ses ecrans (Statistik, couts par Baustelle, Rentabilitaet, exports) que TOUS les couts doivent apparaitre, complets et a la meme somme que la paie ; le train LN+Statistik (compte statistiker) en est la ligne de mesure, O5 (statistik) la ligne de correction. Deux exigences de fond, qui s'ajoutent aux trois ordres paie de 23 h (AZK manuel, ÜZ reconnu, pourcentages a une decimale tronquee) et au plancher de 8 h : (1) **LA PAIE EST EXACTE AU CENTIME** : chaque montant de la paie d'un Mitarbeiter se recalcule a la main depuis ses Istzeiten, son taux, ses supplements (fonction, Sakra, ÜZ, nuit/dimanche/ferie si la maison les porte), ses absences (Urlaub/Krankheit : regles de maintien), son plancher 8 h, ses Sonderfaelle, son Tankgeld/Unterkunft (clause 269) — et le resultat de l'app est IDENTIQUE a ce calcul manuel, pour les cinq salaries de la fixture (SOLL-RECALCUL.json porte les oracles) ET pour les nouveaux M06-M12 ; toute difference, meme d'un centime, est un ECART (jamais arrondie dans l'autre sens). (2) **TOUS LES COUTS REMONTENT** : chaque cout engage sur une Baustelle (heures payees, supplements, Tankgeld, Unterkunft, materiel loue, trajets) remonte dans la Statistik, dans le cout de la Baustelle, dans le LNW/Rentabilitaet et dans le Datencenter — la meme somme partout, sans trou ni doublon : la somme des couts par Baustelle = la somme des paies + frais sur la periode (banc de rapprochement, rouge d'abord). Mesure : train Lohn (paie) + LN+Statistik (remontee) + S1-bureau chefin (Statistik/Wirtschaft) au chapitre 25 (« les couts saisis a l'ecran », decision du 21.10) ; correction : Istzeiten (calcul central) + O4 (lohn) + O5 (statistik/ln) ; chaque ecart avec son chiffre AVANT/APRES pour Wilfrid.

**22.10, 21 h 02 (reel, heure du commit c20f16435 ; le libelle 22 h etait en avance) — regle de Wilfrid (ses mots) : « ds le panel des mitarbeiter on doit pouvoir voir les schichts qui st bestätigt et ceux qui ne sont pas encore ».** Lecture : dans le PANEL DES MITARBEITER (la vue d'ensemble des salaries cote Leitstand/Einsatzleitung — le tableau de bord ou la liste des Mitarbeiter, pas la fiche d'un seul), chaque Schicht planifiee se lit avec son etat de confirmation : BESTAETIGT (confirmee par le salarie / validee) ou PAS ENCORE (en attente), d'un coup d'oeil — badge ou couleur par Schicht, un compteur par personne (n confirmees / m en attente), et un filtre « non confirmees » pour pointer vite ce qui traine (meme esprit que le QM qui pointe les demandes en retard). Source de verite : state:conf2 / les Rueckmeldungen du domaine bestaetigung (une seule source, pas une seconde liste). Preuve a l'ecran d'abord (S1-planung sous einsatzleiter : le panel montre-t-il l'etat par Schicht ? S1-ma confirme une Schicht et le panel change-t-il ?), ABW-PANEL-BESTAETIGT-01 ou ecran manquant (A16) ; construction O1 (le panel vit dans App.jsx) avec O3 (bestaetigung) ; cinq langues ; train 3.

**22.10, 21 h 00 (reel, heure du commit 6f0aff0be ; le libelle 21 h 50 etait en avance) — complement TRES IMPORTANT de Wilfrid (ses mots) : « et quand c est fait le unterkunft manager voit qu il doit chercher le logement,, et la personne concerner voit sur ces info q un unterkunft a ete freigegeben ».** La decision de logement prise dans le Wochenplan declenche une CHAINE a deux bouts, immediate et durable : (a) le Unterkunft-Manager (profil unterkunft) VOIT qu'il doit CHERCHER le logement — une tache nommee dans sa file (qui, quelles nuits, quel chantier), un badge/compteur, une cloche, qui ne disparait que quand le logement est reserve ; (b) la PERSONNE concernee VOIT dans ses informations (sa Schicht / sa fiche du jour, cote Mitarbeiter) qu'un Unterkunft a ete FREIGEGEBEN pour elle — libelle clair, cinq langues, avec les nuits, et ensuite le logement reserve quand le manager l'a trouve. Une decision sans ses deux visibilites est un ecart (la famille des « avis du serveur sans adresse », 14.10) — rien ne se perd entre le plan et les deux destinataires (doctrine B, Verlauf, file durable). Construction : O7 (notifications/todo : la tache du manager et l'avis au MA) + O3/O6 (la decision dans le plan et le domaine Unterkunft) + O1 (ecran MA) ; preuve ecran a trois comptes (S1-planung decide, train Unterkunft voit sa tache, S1-ma voit « freigegeben ») ; train 3, meme A15.

**22.10, 20 h 58 (reel, heure du commit 5d3ae00b8 ; le libelle 21 h 40 etait en avance) — ordre de Wilfrid (ses mots) : « le unterkunft doit etre decider egalement ds le wochenplannung ».** Lecture : la DECISION de logement (Unterkunft) se prend AUSSI depuis la planification de la semaine — dans le Wochenplan, sur le Kasten / la Schicht / la personne planifiee, le planificateur decide le logement (quel logement, quelles nuits, pour qui) sans quitter le plan, et cette decision est la MEME donnee que celle du domaine Unterkunft (une source, deux portes d'entree : le plan et l'ecran Unterkunft), avec le Verlauf. Ceci REPOND a la question 2 d'O6 : l'Einsatzleiter GARDE son droit d'ecriture sur Unterkunft (il decide depuis le plan) — rien n'est retire. Preuve a l'ecran d'abord (S1-planung dans le Wochenplan KW45 : existe-t-il un geste de logement sur un Kasten ? docs/AUTOPILOT/V10/U-unterkunft-entscheidung.json porte le Soll de la decision de logement), ABW-PLAN-UNTERKUNFT-01 ou ecran manquant (table ECRANS MANQUANTS, nouvel A15) ; construction : O3 (planning) + O6 (unterkunft) + O1 si le Kasten est dans App.jsx ; mesure : S1-planung et le train Unterkunft. Train 3.

**22.10, 21 h 05 (heure réelle) — RÉPONSE de Wilfrid à la question (1) d'O6 (09f59bc96, fix §7), ses mots, dits au coordinateur cloud : « nn il ne decident rien mais il dois lire pour pouvoir voir ce qui n a pas ete vite repondu et pointer cela pour que ca soit rapidemnt fait ».** Le QM NE DÉCIDE RIEN sur les Tankanfragen ni sur les demandes d'Urlaub (aucun accord, aucun refus, aucune validation). Il LIT, et sa lecture a un but : VOIR ce qui n'a pas reçu de réponse rapide, et le POINTER pour que ce soit fait vite. Deux choses à construire (O6, même lot que les droits) : (a) dans les deux files vues par le QM, l'ÂGE de chaque demande ouverte est visible, et les demandes en attente depuis trop longtemps sont MARQUÉES (seuil proposé par le coordinateur : 48 h ouvrées, réglable ; Wilfrid peut le changer) ; (b) un geste QM « Nachfassen » (pointer / relancer) sur une demande ouverte : il NOTIFIE le profil qui doit décider (Kraftstoff pour les Tankanfragen ; Verwaltung/Disposition pour l'Urlaub), s'inscrit au Verlauf avec l'auteur et l'heure, et NE CHANGE PAS l'état de la demande. Toute autre écriture du QM sur ces files reste refusée avec motif. La question (2) (l'Einsatzleiter ÉCRIT dans Unterkunft depuis le 08.08 alors que l'ordre dit « voir ») reste ouverte ; d'ici là rien n'est retiré.

**23.10, 00 h — Wilfrid le redit, donc il le veut VISIBLE (ses mots) : « tout les ecrans manquant doivent etre construit et tester ».** La regle de 14 h 15 tient ; ce qui manque, c'est sa trace. Desormais : (1) le coordinateur tient dans COORDINATION.md une table « ECRANS MANQUANTS » : chaque blanc du type « fonction non livree », « ecran introuvable », « bouton absent », « contrat present dans le texte source, rien a l'ecran » (BLANCS.jsonl, ROUTAGE.jsonl, les etats des lignes, la couverture du Wortlaut) y figure avec : le chapitre et l'instance, le texte source qui l'exige, la ligne de correction PRENEUSE, le train vise ; (2) chaque ecran manquant se CONSTRUIT (concept court, rouge d'abord sur son contrat, cinq langues, Gate Sweep de ses portes) et se TESTE a l'ecran par sa ligne de mesure apres pose — un ecran construit mais jamais relu a l'ecran reste un blanc ; (3) aucun blanc de ce type ne se ferme par « non implemente » : il se ferme par l'ecran, ou par un mot de Wilfrid qui le retire du Soll. Les trois reserves de Wilfrid tiennent (un ecran qui donnerait un droit ou toucherait la production attend son mot).

**23.10, 00 h 05 — et Wilfrid le redit aussi (ses mots) : « et le gatesweep doit avoir 0 rouge partout ».** Le Gate Sweep finit a `summe.rot = 0` sur TOUTES les portes, sur la tete de CHAQUE train pose ET sur l'integration de campagne — pas seulement sur les portes que les correctifs ont touchees. Un rouge du Gate Sweep se corrige a la cause ou se justifie dans BEFUNDE-M4.jsonl comme constat tenu ouvert par un mot de Wilfrid ; il ne se masque jamais, et `src/diagnose/gate-sweep.json` se reecrit PAR L'OUTIL seul. Etat connu a 22 h 15 : train-2-base 673 portes, 0 rouge ; la fusion Istzeiten apporte 1 rouge reel (sonderfallRepository.aufheben sans motif exige) — a fermer AVANT que ce chantier parte. Le coordinateur publie le compte du Gate Sweep (rot/gruen/ohne) dans chaque manifeste de train et a chaque fusion d'integration.

**22.10, 23 h 55 — regle de Wilfrid (ses mots) : « le sap nummer et le share id doivent se retrouver sur la fiche d info de chaque mitarbeiter ».** Lecture : la SAP-Nummer et la Share-ID de chaque Schicht (champs sap_nr et share_id, deja portes par le Wochenplan : plan_woche_schreiben les ecrit, colonnes 11 et 12 du jour) se RETROUVENT sur la fiche d'information du Mitarbeiter — sa Schicht du jour telle qu'il la voit (SchichtDetail / la fiche Mitarbeiter de la Schicht, le texte WhatsApp s'il porte la fiche) : deux lignes nommees, lisibles, vides si le plan ne les porte pas (jamais inventees). Lecture seule cote Mitarbeiter. A PROUVER A L'ECRAN D'ABORD (S1-ma : une Schicht de la KW45 avec SAP-Nr. et Share-ID poses par S1-planung ; les deux champs apparaissent-ils dans la fiche du salarie ?), ABW-MA-SAP-SHARE-01 ou blanc a construire ; puis O1 (ecran de la Schicht du Mitarbeiter, App.jsx/SchichtDetail) rouge d'abord ; i18n cinq langues pour les deux libelles.

**22.10, 23 h 50 — quatrieme regle KRAFTSTOFF de Wilfrid (ses mots) : « l application doit avoir un systeme pour reconnaitre les doppelbeleg.. si un tankbeleg est doppel ca doit signaler ».** Lecture : l'app DETECTE un Tankbeleg en double et le SIGNALE a l'ecran — jamais en silence, jamais un refus muet. Critere de doublon a arreter par O6 selon ce que le Beleg porte reellement (meme Mitarbeiter + meme vehicule + meme date + meme montant ; et/ou meme numero de ticket / meme photo), le critere ecrit dans le concept et nomme a l'ecran dans le signal (« Doppel : meme Beleg que celui du 04.11, 62,40 EUR »). Le signal AVERTIT et marque (badge, motif), il ne supprime rien et n'empeche pas la saisie de force sans motif — un vrai doublon se retire par un geste explicite, un faux doublon (deux pleins le meme jour) se garde avec son motif. Avec la regle (1) de 23 h 45 (tous les Belege visibles), c'est la meme famille : voir tout, et voir ce qui se repete. Preuve a l'ecran d'abord (train Kraftstoff : deux Belege identiques), ABW-KRAFTSTOFF-DOPPELBELEG-01 / blanc a construire, puis O6, rouge d'abord.

**22.10, 23 h 45 — trois regles KRAFTSTOFF de Wilfrid (ses mots) :** « quand on met un deuxieme tankbeleg tout les tank doivent etre bien visible.. si on actualise la somme freigegeben ca doit egalemnt se freigeben automatiquement.. » et « les adresses des chantier sont pour la plus par les adresse donner dans le treffpunkt... dans le anfrage de carburant ca doit donner la possibilite d ubernehmen le treffpunkt quand il s agit d un chantier » — « ca doit proposer le treffpunkt qui est lier au chantier ». Lecture : (1) a l'ajout d'un SECOND Tankbeleg, TOUS les Belege restent visibles dans la liste et dans tout ecran qui les resume (aucun masque, remplace ni agrege en silence) ; (2) quand le montant FREIGEGEBEN est actualise, la Freigabe se pose AUTOMATIQUEMENT dans le meme geste — montant et etat ne divergent jamais, pas de seconde validation ; (3) dans la Tankanfrage, des qu'un CHANTIER est choisi, l'ecran PROPOSE le Treffpunkt lie a ce chantier (celui du Wochenplan / de la fiche Baustelle) comme adresse, a reprendre d'un geste (« Treffpunkt uebernehmen »), modifiable — jamais impose en silence. A PROUVER A L'ECRAN D'ABORD par le train Kraftstoff (son creneau : deux Belege, actualisation du montant, une Anfrage sur un chantier), ecarts ABW-KRAFTSTOFF-ZWEITBELEG-01 / -FREIGABE-01 / -TREFFPUNKT-01 si l'ecran contredit ou si la fonction manque (un ecran absent est un blanc a construire, ordre du 14 h 15) ; puis O6 (module kraftstoff), rouge d'abord. Si l'actualisation du montant touche la paie (Tankgeld, clause 269), le train Lohn relit apres.

**22.10, 23 h 30 — complement de Wilfrid (ses mots) : « il doit aussi voir les unterkunft ».** L'Einsatzleiter obtient aussi la LECTURE du domaine Unterkunft (logements, affectations de personnes aux logements, mouvements), sans ecriture. Meme lot roles.js que les deux droits precedents (QM : Tankanfragen + Urlaub ; Einsatzleiter : Stammdaten), un seul banc de matrice pour les trois ; le train Unterkunft et S1-planung le mesurent a leur creneau.

**22.10, 23 h 35 — Attribution des TROIS DROITS de Wilfrid (QM : Tankanfragen + Urlaub ; Einsatzleiter : Stammdaten, puis Unterkunft), par le COORDINATEUR CLOUD. Signé « coordinateur cloud ».** O2 (roles.js/src/lib) et O3 (antraege) sont INACTIVES : les trois droits sont confiés à **O6 de bout en bout, en UN SEUL lot roles.js et UN SEUL banc de matrice** (une seule main, une seule liste) ; son périmètre est ÉTENDU par écrit, pour ces seuls droits, à `src/lib/roles.js` (la matrice standard), aux portes torWache de `kraftstoff`, d'`antraege`/abwesenheit, de `stammdaten` et d'`unterkunft`, et aux entrées de menu qui en dépendent. Portée minimale : LECTURE seule pour chacun (QM : les deux files ; Einsatzleiter : Stammdaten et Unterkunft, Wilfrid a dit « voir ») ; aucun geste d'écriture sauf si le texte source (ANFORDERUNGEN-WORTLAUT) en nomme un pour QM — sinon une QUESTION à Wilfrid, écrite ici. Rouge d'abord : « qm voit les deux entrées et lit ; l'einsatzleiter ouvre Stammdaten et Unterkunft et lit ; un geste d'écriture non prévu est refusé avec motif » ; voisins roles + n303 + gate-sweep + les quatre modules. Mesure : QM, S1-planung et Unterkunft à leurs créneaux. Train 2 si roles.js seul suffit, sinon train 3.

**22.10, 23 h 25 — DROIT donne par Wilfrid (ses mots) : « le einsatzleiter doit pouvoir voir les stammdaten ».** Le profil Einsatzleiter obtient la LECTURE des Stammdaten (fiches Mitarbeiter, Kunden, Baustellen, catalogue des fonctions — tout ce que l'ecran Stammdaten montre), sans ecriture (« voir », pas « modifier » : l'ecriture resterait a master/chefin/verwaltung comme aujourd'hui ; si Wilfrid veut plus, il le dira). Meme circuit que le droit QM de 23 h 20 : roles.js + portes torWache du domaine stammdaten, portee minimale, rouge d'abord (« einsatzleiter ouvre Stammdaten et lit ; un geste d'ecriture est refuse avec motif »), mesure par S1-planung (qui tient le compte einsatzleiter) a sa reprise.

**22.10, 23 h 20 — DROIT donne par Wilfrid (ses mots) : « le profil QM doit avoir acces au anfrage de tank et aux urlaub ».** Le profil QM obtient l'ACCES aux demandes de carburant (Tankanfragen / Tankbelege, domaine kraftstoff) et aux demandes de conge (Urlaub, domaine antraege/abwesenheit). C'est un droit de profil, reserve de Wilfrid, ICI donne par son mot : il se code (roles.js, la matrice standard de la maison, et les portes torWache des deux domaines — jamais une seconde liste), avec la portee la plus petite qui satisfait l'ordre : LECTURE des deux files, et les gestes QM que le texte source nomme s'il en nomme (sinon lecture seule, et question a Wilfrid pour l'ecriture — « lire » et « decider » sont deux droits). Le train QM le mesure ensuite a l'ecran (les deux entrees apparaissent dans son menu, le contenu se lit, un geste non prevu est refuse avec motif). Train 3 (App.jsx de l'integration) ou train 2 si roles.js seul suffit.

**22.10, 23 h — trois ordres PAIE de Wilfrid (ses mots, cites) :**
1. « le lohnmanager peut pouvoir einstellen le Azk manuellement » — le Lohnmanager REGLE l'AZK (Arbeitszeitkonto, le compte de temps) a la main : un reglage manuel, visible, motive, journalise au Verlauf ; l'acces au Lohnmanager est ICI le mot de Wilfrid (hors reserve « droit »). Chantier : Istzeiten (il porte le compte de temps central et le plancher 8 h) — AZK = solde du compte de temps alimente par les Istzeiten, et le reglage manuel ajoute une ligne de correction, jamais n'efface l'historique.
2. « le üz ne marche pas et n est pas reconnu... (überstunde...) » — le ÜZ (Ueberstundenzuschlag / les heures supplementaires au-dela de 8 h) n'est pas reconnu par le calcul de paie : ECART a PROUVER A L'ECRAN D'ABORD (train Lohn : une journee > 8 h, que montre la paie ? ou s'entre le ÜZ ? quel taux ?), PUIS correction (O4 pour l'ecran lohn, Istzeiten pour le calcul central : au-dela de 8 h = heures reelles + le supplement ÜZ reconnu).
3. « le calcul des prozent doit etre a 1 chiffre apres la virgule — 6,59 = 6,5 » — TOUS les pourcentages de la paie s'affichent et se calculent avec UNE decimale, TRONQUEE (pas arrondie : 6,59 donne 6,5, jamais 6,6). Regle de calcul d'argent : rouge d'abord sur des cas chiffres (6,59 -> 6,5 ; 6,50 -> 6,5 ; 6,99 -> 6,9 ; 7 -> 7,0), et tous les lecteurs du meme pourcentage (ecran, export, LNW, PDF) verifies ensemble. Chantier : Istzeiten/Lohn (O4 pour l'ecran).

**22.10, 23 h 20 — RÉPARTITION des trois ordres PAIE, par le COORDINATEUR CLOUD (attribution de périmètre, écrite pour qu'aucune ligne n'ait à la deviner). Signé « coordinateur cloud ».** (1) AZK réglé à la main par le Lohnmanager → **chantier Istzeiten** (`sim5/feature-istzeiten-zentral`) : une ligne de correction motivée, visible, journalisée au Verlauf, jamais d'effacement de l'historique ; droit d'accès = le mot de Wilfrid ci-dessus. (2) ÜZ non reconnu → **d'abord la PREUVE À L'ÉCRAN par la ligne de mesure Lohn** (une journée > 8 h : ce que montre la paie, où s'entre le ÜZ, quel taux ; captures + heures), au plus tôt dans son créneau ; un créneau supplémentaire lui est ouvert à 00 h 40 si le sien est passé. PUIS correction : **Istzeiten** pour le calcul central (au-delà de 8 h = heures réelles + supplément ÜZ reconnu), **O4** pour l'écran lohn. Aucune correction avant la preuve. (3) Pourcentages de paie à UNE décimale TRONQUÉE → **O4, de bout en bout** : la règle en UNE fonction (une seule source), et TOUS ses lecteurs (écran, export, LNW, PDF) branchés dessus ensemble ; le périmètre d'O4 est ÉTENDU pour ce seul ordre à `src/lib/lohn.js`, `src/lib/lohnarten.js`, `src/lib/lnw.js` et aux générateurs PDF/export qui lisent un pourcentage de paie. Rouge d'abord sur les cas chiffrés de Wilfrid (6,59→6,5 ; 6,50→6,5 ; 6,99→6,9 ; 7→7,0), plus un cas négatif et un cas à virgule flottante piégeuse (0,1+0,2). Istzeiten rebranche ensuite les lecteurs de SA branche sur la fonction d'O4, sans la recopier. Calcul d'argent : voisins lohn + lnw + dokumentation + i18n, `--maxWorkers=1`.

**22.10, 22 h — Wilfrid tranche le LN : « garder ».** La Vorbereitung d'un Leistungsnachweis PEUT partir a la signature avec des lignes encore en heures PLANIFIEES ; les Ist-Zeiten confirmees par la Sakra les remplacent ensuite dans le Nachweis (dessin actuel, confirme). Le chantier Istzeiten central ne change pas cette regle : il garantit seulement que les Ist-Zeiten confirmees arrivent au LN par la source unique, et que la Bestaetigung qui les porte ne pend plus. Puis son mot : « stp optimise et corrige » — le fil correction continue (train 2 : O2 + liens, conf2 v2, Bestaetigung muette, Doppelbelegung, 130000, Istzeiten au mot de Wilfrid).

**22.10, 21 h 50 — POSE FAITE sur les deux mondes** depuis 9fc703d83 (fan-out), par le terminal de Wilfrid : build index-Bm9QYjqY.js, production version bb057a39. Les migrations 234500 (declencheur, deux mondes) et 000500 (staging) ne sont PAS encore posees : Wilfrid a suspendu ce geste ; sans 234500, le client corrige vit sur ses filets de 20 s (fonctionnel). Le signal « STAGING PRET » attend ces deux migrations.

**22.10, 23 h 00 — `src/styles.js` et la famille X16-LANG « responsive », décision du COORDINATEUR CLOUD (délégation de Wilfrid, hors des trois réserves). Signé « coordinateur cloud ».** Contradiction relevée par O1 (sim5/korrektur-o1 57b04cf12) : §0 bis n°6 passait `styles.js` à O8, `PERIMETRES-SIM5.md:103` le donne à O1 depuis le 21.10 21 h 20. O8 est INACTIVE. TRANCHÉ : `src/styles.js` est à **O1**, avec toute la famille X16-LANG « responsive » (les sept « hors périmètre » de son balayage et les trois écarts 375 px routés par O4, 88d639788) ; O1 est la ligne active de la coque. La règle du gabarit s'applique sans exception : jamais d'accent grave ni de `${` dans ce fichier, même en commentaire, et après CHAQUE écriture `node -e "import('./src/styles.js').then(m=>console.log(m.css.length))"`. Corriger la règle à sa source, jamais la recouvrir. Rouge d'abord, une cause par commit. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**22.10, 20 h 55 — Revue O4 de BESTAETIGUNG-RES-MUET (36df90e8e), décision du COORDINATEUR CLOUD. Signé « coordinateur cloud ».** ①②③④⑥ sont corrigés par le coordinateur au titre de §9 (O3 inactive ; c'est au coordinateur, pas à O4, de corriger hors périmètre). Sur sim5-koordinateur : rouge 54b1d0b40, vert 848c3e54b. Le rejeu d'un geste qui a porté dit « bereits übernommen — nichts doppelt angewendet » ; aucun faux rouge. ⑤ (`bestaetigung/repository.js:516`, branche « verschoben = 0 » sans `spure`) : PAS UN DÉFAUT. Elle n'écrit que la clef d'idempotence du geste (méta `__verschiebungen`), pas un acte métier ; l'acte est tracé dès qu'il déplace quelque chose. Une ligne « 0 déplacé » à chaque insertion de rangée serait du bruit au Verlauf. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**22.10, 20 h 30 — S10-KONF2 ①, le témoin périmé, décision du COORDINATEUR CLOUD (même délégation, hors des trois réserves). Signé « coordinateur cloud ».** Verdict du lot A (sim5/korrektur-s010 3390e1473, `fix/S10-TEMOIN-PERIME.md`) accepté : le banc `src/data/__tests__/agenten-konf2-S10-kasten-ueberlebt-den-reload.test.js` appelle la vraie `storage.js`, et le dépôt de la doctrine B (`d643574d4`, `sSet` dépose dans `ausstand:*` avant d'attendre) a rendu le défaut impossible ; bisect et expérience « seul le dépôt défait → le témoin redevient vert » à l'appui. LE GESTE : ① est INVERSÉ, pas effacé — c'est la seule sentinelle de bout en bout du dépôt. Le titre garde le défaut d'origine comme histoire ; les deux assertions deviennent la garde : la cellule porte `ZEUGE` après le rechargement, et `ausstand` porte la clé de la semaine avec `nurImSpeicher:false`. Ce n'est pas un rouge masqué : le défaut est corrigé, la mesure change de sens et reste. CONDITION : la preuve de sentinelle est jointe — dans une worktree jetable, la ligne du dépôt défaite, le ① inversé doit tomber ROUGE (sortie dans `evidence/S10-TEMOIN-PERIME/`). ② et ③ intacts. Le lot A code, sur sim5/korrektur-s010, avec voisins du banc. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**22.10, 20 h 30 — RAPPEL de 36 clauses du Wortlaut, décision du COORDINATEUR CLOUD. Signé « coordinateur cloud ».** L'ex-lot C (sim5/couverture-wortlaut 93a00d0c0, `A-RELAYER-COORDINATEUR.md` c79e184fc) a trouvé que les 43 « AUCUNE_INSTANCE » de sa couverture étaient un défaut de son programme (domaines `ln`, `lohn`, `ma` sans étape rattachée), corrigé : il en reste ZÉRO. Les SEULS trous réels à semer sont les 24 : 523, 525, 554 ; 20, 22, 26, 27, 31, 32, 36, 72, 74, 117, 119, 143, 144, 165, 190, 244, 420, 458, 519, 522, 549. Sont RAPPELÉES (ne pas semer en plus du Soll) : LN+Statistik 55, 57, 61, 201, 237, 238, 248, 251, 255, 263, 276, 337, 408, 410, 448, 449, 450, 451, 452, 514, 526 ; Lohn 37, 38, 46, 50, 64, 65, 152, 153, 154, 159, 222, 227, 229 ; S1-bureau 103 ; QM+Checkliste 309. Elles restent mesurées par les étapes du Soll qui les portent, rien de plus. La clause 161 est portée (chefin = Geschäftsführung, banc `n304`) : pas un blanc.

**22.10, 20 h 05 — BLANC-O4-X05-04, décision du COORDINATEUR CLOUD (délégation de Wilfrid du 22.10 : « s'il y a quelque chose à décider, tu tranches selon ton Vorschlag » — hors des trois réserves : aucun droit, rien en production, aucun déploiement). Signé « coordinateur cloud ».** Le cas, tel qu'O4 l'a rectifié (sim5/korrektur-o4 47bea6995) : `dokumentation/repository.js:1411` et `:1468`, le PDF d'index du dossier ZIP, un `catch` qui ne fait qu'un `console.warn` — atteignable par la levée de `baueDokument` (« Kein gültiges Dokument », `pdf.js:126`). Le dossier part sans son index et personne ne l'apprend (forme reprochée par la décision n°158). LA FORME : (a) dans le zip, un fichier texte court qui dit ce qui manque et pourquoi, nommé dans la langue du dossier (allemand), car c'est lui qui voyage avec le dossier ; (b) à l'écran, au moment de l'export, un AVERTISSEMENT (pas une erreur : le dossier est livré) qui nomme la pièce manquante — phrase neuve en fin de chaque bloc de langue d'`i18n.auto.js`, en réutilisant le mot « unvollständig » déjà traduit. Les deux sites, une seule forme. Rouge d'abord ; O4 code. Si Wilfrid dit autrement, sa parole remplace celle-ci.

**22.10, 19 h 05 — deux décisions du COORDINATEUR CLOUD sur la puce « Doppel » (O1, `fix/REGLE-DOPPELBELEGUNG.md` §6, sim5/korrektur-o1 294cc822a). Signé « coordinateur cloud ».** (1) LA CLEF DE LA PUCE : `dayCount` relit `pd.gemeldet` BRUT là où `weekEinsaetze` range `clean(...)` et où ses trois voisines passent par `namensSchluessel` — c'est le n°321/n°393, un ÉCART. OUI pour reformuler les trois regex qui épinglent la concaténation littérale, À UNE CONDITION : la nouvelle assertion exige exactement la forme normalisée de la MÊME colonne (`namensSchluessel(pd.gemeldet)`), elle continue de refuser `abgerechnet` (décision de Wilfrid du 09.10 : la Doppelschicht se lit sur Gemeldet), et elle n'accepte AUCUNE autre forme — une reformulation plus étroite, jamais plus large. Rouge d'abord (un nom à double espace se tait), reformulation et correctif dans le même lot, chaque regex citée avant/après dans le commit. (2) LA SCHICHT ANNULÉE dans la puce : NON TRANCHÉ ici — c'est une sémantique (« eingeplant » ?) que deux lots ont déjà réglée par écrit ; rien ne change, la question va à Wilfrid par la coordination principale, sans urgence. PRIORITÉ d'O1 : la règle de 18 h 35 ci-dessous d'abord, la puce ensuite.

**22.10, 18 h 35 — DOPPELBELEGUNG, Wilfrid precise sa regle (ses mots) : « je parle deux nom sur la meme personne le meme schicht a la meme heure ».** Lecture arretee : **la MEME personne ne peut pas etre inscrite DEUX FOIS sur la MEME Schicht au meme horaire** — deux lignes (Spuren) du meme Kasten qui portent le meme nom (gemeldet ou abgerechnet) au meme creneau, c'est ca qui se BLOQUE, a toutes les portes d'ecriture du plan (le plan a la main setP compris, la ou le trou reel a ete mesure par O1), avec un motif a l'ecran. Deux personnes DIFFERENTES sur la meme Schicht restent le cas normal d'une equipe. La regle JOUR existante (Tausch, assistant : meme personne deux cases le meme jour) ne bouge pas — elle reste ce qu'elle est, ni etendue ni retiree par cette decision. La question « deux Schichten disjointes le meme jour » n'a plus a etre tranchee aujourd'hui : hors du perimetre de l'ordre. O1 code sur cette lecture ; si l'ecran du plan raconte une autre structure (le cas Zweitfunktion : c'est un CHAMP de la ligne, pas une seconde ligne), la question remonte AVANT d'ecrire.

**22.10, 17 h 35 — l'incident de production est contenu, et Wilfrid pose une regle de planification.** (1) INCIDENT : Wilfrid a lui-meme retire `trg_90_app_state_signal` en production (preuve avant/apres collee par lui) — le chemin de relecture au signal s'est effondre (+40/20 s contre +3 669) ; le residu (+3 368/20 s) est le releve periodique de 20 s des onglets encore sur le build retire, que seul un rechargement eteint (consigne passee a l'equipe). La migration 000500 n'a JAMAIS ete appliquee (sa tentative a echoue sur timeout, preuve collee) : etat de production = build d'hier + migrations d'hier soir MOINS le declencheur de signal. A la re-pose du client corrige (cette nuit, au mot de Wilfrid) : rejouer 20261021234500 (recree le declencheur) PUIS poser le client PUIS 000500. (2) REGLE PRODUIT, ses mots : « on ne doit pas pouvoir plannen 2 personnes sur le meme schicht meme heure.. ca doit bloquer cela. » Lecture de la coordination (a confirmer a l'ecran par la ligne qui le prend, et aupres de Wilfrid si l'ecran dit autre chose) : le MEME creneau d'une Schicht ne porte pas deux personnes sur la MEME place, et une MEME personne ne se planifie pas sur deux Schichten au meme moment — le blocage se fait AVANT l'ecriture, motive, par la porte existante (darfEingeplantWerden/zellePruefen), jamais une seconde liste. Chantier route au coordinateur pour attribution (einsatzsteuerung — hors du gel CPU).

**22.10, 15 h 12 — complement de Wilfrid au chantier Istzeiten (ses mots) : « si on change les uhrzeit dans un chantier les mitarbeiter planifier n ont pas besoin de neuebestätigen ».** Regle produit : un changement d'Uhrzeit sur un chantier/une Schicht n'invalide PAS les confirmations des Mitarbeiter deja planifies — aucune nouvelle Bestaetigung demandee, la confirmation existante tient (meme famille que la clause 553 : l'empreinte de confirmation ne doit pas se perimer sur un champ d'horaire). Le Mitarbeiter VOIT le nouvel horaire (notification/miroir dans son compte, coherent avec le chantier Istzeiten), il n'a juste rien a re-signer. Porte par le meme chantier sim5/feature-istzeiten-zentral.

**22.10, 15 h 05 — ORDRE DE CONSTRUCTION DE WILFRID (ses mots, cites) : le systeme Istzeiten/Durchfuehrung se centralise, et la paie porte un plancher de 8 heures.** « le module durchfuhrung doit etre optimiser... le module qui recele les istzeiten.. ca doit etre mieux konzipiert et centraliser... il y a un systeme de durchführung au lohn, au leistungsnachweis et ce n est pas centraliser.. le systeme doit etre centraliser.. avec les acces pour le LN-manager, le Lohnmanager, le Einsatzleiter ainsi que le Geschäftfuhrung, teamleiter, administrator... et lorsqu on corrige le Istzeiten d un mitarbeiter ca doit se voir dans le compte du mitarbeiter... pour le lohn tu dois comprendre que on bezahlt tjr 8 stunden (pour toutes les stunden inferieur ou egale a 8 stunden).. donc pour le payement les stunden qui sont inferieur a 8 doivent etre majorer automatiquement a 8.. mais on doit avoir un reglage manuel pour manuellement parametrer les sonderfall... programme ceci urgemment » ; puis : « toutes les istzeiten doivent etre wiederspiegel et corriger dans le compte des mitarbeiter ».

Ce que cela pose : (1) UN systeme central d'Istzeiten (aujourd'hui eclate entre durchfuehrung/zeitbefund, le Lohn et le Leistungsnachweis), avec acces pour LN-Manager, Lohnmanager, Einsatzleiter, Geschaeftsfuehrung, Teamleiter, Administrator — l'acces aux six profils est ICI le mot de Wilfrid lui-meme, donc hors de la reserve « droit » ; (2) toute correction d'une Istzeit d'un Mitarbeiter SE VOIT dans le compte du Mitarbeiter, et toutes ses Istzeiten s'y REFLETENT et s'y corrigent ; (3) PAIE : plancher de 8 heures — toute journee travaillee de 8 h ou moins se paie 8 h (majoration automatique), au-dela on paie le reel, avec un REGLAGE MANUEL par cas pour les Sonderfaelle. **Consequence pour les lignes de mesure (train Lohn surtout) : ce plancher devient le Soll des que le chantier est livre et sert i— un montant « releve a 8 h » ne sera alors PAS un ecart.** Avant la livraison, l'ancien comportement reste le mesure. Le chantier part sur sa propre branche (sim5/feature-istzeiten-zentral, Opus 5, cloud), base sur sim5/integration, concept d'abord, §9 ensuite ; il rejoint la campagne par l'integration, jamais directement la production.

**22.10, 14 h 45 — sept décisions du COORDINATEUR CLOUD (délégation de Wilfrid, hors des trois réserves : aucun droit ne bouge, rien en production, aucun déploiement), sur les questions laissées ouvertes dans les états des lignes. Signé « coordinateur cloud ».**

1. **S028 N'EST PAS POSÉ, et la cause n'est pas l'application.** S1-planung (`sim5/kap-06-planung`, 1d4821e0a) a écrit `scripts/sim5/dokumentregel-standard.mjs` mais ne l'a PAS joué : le classificateur de permissions de SA session a refusé le geste (« Modify Shared Resources »). Elle a eu raison de ne pas le contourner. Le déblocage appartient à la coordination locale (entrée « À LA COORDINATION LOCALE » de `COORDINATION.md`, 14 h 45). **Toutes les lignes qui guettent S028 continuent à le guetter** — et ne le croient posé que sur une preuve poussée (`evidence/DOKUMENTREGEL-STANDARD/*.json` puis `kapitel-06.json` S028 PASS), jamais sur une annonce.
2. **« Rouvrir octobre ou dater sur KW48+ ? » (S1-planung) : ni l'un ni l'autre.** La campagne joue la KW45 (02-06.11.2026, décision du 22.10 07 h 30 point 1) : novembre n'est pas clos. Octobre RESTE clos — il a servi à mesurer X04, et l'écart X04 est corrigé par O1. Aucune ligne ne rouvre octobre, aucune ne date un geste sur la KW48.
3. **Le retrait des jours KW48** : S1-planung le rejoue UNE fois sous `p-rolle-einsatzleiter` en lisant `[data-testid="toast"]` après la confirmation : un refus AVEC motif est la règle (`darfKaskade`, `baustelleCascade.js:96`, réservé master/chefin), pas un écart ; un toast de SUCCÈS suivi d'une relecture « toujours là » est un écart (succès menteur, `ABW-PLAN-KW48-01`, → O1, `App.jsx` delB). Puis le retrait se fait sous `p-rolle-master` (son compte), relu par rechargement.
4. **100 SI au catalogue (PT409)** : le catalogue global n'a qu'UN écrivain, S1-planung sous master. Le train Lohn ne touche PAS Stammdaten → Kombinationen / FUNKTIONSZUSATZ (il lit et mesure la paie). S1-planung rejoue 100 SI une fois sur une page FRAÎCHE ; si le PT409 revient alors qu'aucune autre ligne n'écrit `state:lohnsaetze`, c'est un écart (une version bloquée, ou un refus 409 sans motif à l'écran) → `ABW-LOHNSAETZE-PT409-01`, routé O2 (`src/lib/storage.js`) avec le corps de la réponse.
5. **S056 (panne) pour M05** : se joue sur SIM5-VC, le véhicule réellement « bei mir », marqué SUBSTITUT ; il vaut pour le mécanisme, pas pour l'histoire (règle du 22.10 matin, point 4). M01-M04 restent BLOCKED_ENV nommés. **Et le fait de S1-ma (S054-M01) devient un écart candidat du train Fuhrpark** : une Übernahme de SIM5-VA signée côté Fuhrpark n'affiche AUCUN véhicule sous le compte de la conductrice M01. Le train Fuhrpark l'écrit `ABW-FUHRPARK-03` avec les deux preuves (la sienne et celle de S1-ma, `ist/demandes-ma.json` sur `sim5/kap-ma`) ; deux lignes distinctes l'ont vu, la contre-vérification est faite. Le conducteur PAPIER (M03, SIM5-VB) : il doit au moins VOIR que son protocole existe — SOLL tranché, Wortlaut « rien n'est perdu en silence » ; son absence est le même écart, deuxième instance.
6. **O1, `App.jsx:18701` (le départ d'un salarié dans un mois clos)** : le départ RESTE enregistrable — c'est un fait de personne, pas une retouche de plan. Ce qui est refusé, c'est le VIDAGE des cellules d'un mois clos : elles restent telles quelles, les cellules des mois ouverts se vident, et l'écran DIT lesquelles il a gardées et pourquoi (le motif du mois clos, en toutes lettres). Plus de SOLL_TO_DECIDE : O1 code cela, rouge d'abord, à sa prochaine ouverture.
7. **Les vingt fonds de volet « à l'idiome » (O6) et le foyer unique du gardien** : ce sont des CANDIDATS lus au code, aucun écran ne les a montrés. Ordre du jour (§0) : ils ne se corrigent pas, aucune coque de volet partagée ne se construit d'avance. Ils vivent dans `STATIC-CANDIDATES-O6.md`. Un seul passe en écart s'il est VU à l'écran (une ligne de mesure qui trace une signature ou un glissé dans un volet le note). Seul ABW-FUHRPARK-02, prouvé, est corrigé (0c0729ded).

Et deux fermetures : **BLANC-S1bis-002** (einsatzleiter « kein_netz ») passe à NON REPRODUIT — plus de vingt-cinq connexions réussies sur deux passes ; il se rouvre au premier refus, bandeau lu en entier. **Le Verlauf « qui a clos octobre »** : S1-bureau relance la recherche avec la bascule `mitArchiv` (la fenêtre vive est plafonnée, `VERLAUF_FENSTER_MAX`) ; sans résultat, le blanc se ferme « clôture antérieure à SIM5, auteur hors de portée », sans plus.

**22.10, 14 h 45 — Wilfrid elargit et presse (ses mots) : les tests touchent TOUS les modules et TOUS les profils ; s'ajoutent les tests Urlaub/absences et leur impact Lohn, Statistik au maximum, Material, le circuit LN complet (vorbereitet, signe par le Bauueberwacher, et le Sakra), la Baustellen-Checkliste ; les semis se preparent pour chacun ; 7 nouvelles Baustellen (H-N) et 7 nouveaux Mitarbeiter (M06-M12) s'ajoutent aux 4 (D-G) deja ordonnees.** Lancements de 14 h 40-14 h 50 (cloud, Sonnet 5) : train Lohn (p-rolle-lohn), train LN+Statistik (projektmanager/statistiker/lnb), train Material (p-rolle-material), train QM+Checkliste (p-rolle-qm). S1-planung (master) porte le reglage dokumentRegel, S028, puis D-G et H-N + M06-M12 ; S1-bureau (verwaltung/chefin/teamleiter) porte les semis d'absences (chapitre 8, fixture INC-B-LEAVE et INC-B-SICK). Chaque nouveau brief porte les deux reserves d'Umgebung cloud et l'ordre « chaque module, chaque profil ». Les comptes restent exclusifs : fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft et les p-sim5-m0X restent libres pour la vague suivante (S028 pose).

**22.10, 14 h 30 — WILFRID LIBERE LE VERROU DES QUALIFICATIONS (ses mots : « libere le verou des qualification, considere pour le test que c est pas pflicht et continu »).** Le mecanisme exact, lu au code : la porte `darfEingeplantWerden` juge les documents par `maPlanbar` (`src/modules/verwaltung/logic.js:271`), dont la regle est REGLABLE (`dokumentRegel`, decision maison du 24.07) : `nur_abgelaufen` (STANDARD : seul un document PRESENT ET PERIME bloque ; un document jamais depose ne bloque PAS) ou `auch_fehlend` (strict : un manquant bloque aussi). Le refus mesure par S1-planung (« Prufungsschein ... (fehlt) ») prouve que le STAGING est sur `auch_fehlend` — un reste de campagne anterieure, comme l'octobre clos. **Decision (ordre de Wilfrid, donc hors de toute reserve)** : S1-planung remet SUR LE STAGING le reglage STANDARD `nur_abgelaufen` (ecran des Einstellungen, sous master), en NOTANT la valeur d'avant pour pouvoir la rendre, motif « ordre de Wilfrid 22.10 14h30, le test considere la qualification non Pflicht ». **S028 est deverrouille** : l'interdiction de 13 h 50 (« ne touche pas S028 ») est LEVEE pour S1-planung des que le reglage est pose. BLANC-S1-chap3-005 (les quatre creations muettes sous Verwaltung) reste un ECART REEL a corriger (O4, S1-bureau) — il n'est simplement plus le verrou de la campagne. Toute ligne en attente de S028 (S1-ma, Kraftstoff, LN 17-19, Fuhrpark, Unterkunft, Fahrgemeinschaft, Material, QM, Lohn S081/S082) guette desormais la pose de S028 sur origin/sim5/kap-06-planung.

**22.10, 12 h 40 — une écriture confirmée qui ne persiste pas est un ÉCART
candidat, jamais un « fait d'environnement ».** S1-planung a mesuré au
Wochenplan KW45 des champs (Uhrzeit, Projekt-Nr., Kunde, Adresse — les
`GeduldigesFeld`) restés VIDES après écriture et relecture par rechargement,
sans erreur, sans refus, sans toast, même un champ par cycle ; et le retrait
des jours KW48 « confirmé sans erreur » n'a pas persisté. Elle l'a classé « pas
un défaut Josan » en supposant des trains concurrents sur la même semaine — or
aucune autre ligne n'écrit la KW45 : la supposition ne tient pas. Une saisie
perdue en silence viole la doctrine B, que l'écrivain soit seul ou non.
**Tranché** : `ABW-PLAN-CHAMPS-PERDUS-01`, porté à la correction (O3, le
planning ; la coque et `src/lib` par routage). Trois causes à départager, pas
à supposer : (a) les écritures successives d'UN même utilisateur sur une même
semaine qui se marchent dessus (version, fusion, débounce du `GeduldigesFeld`) ;
(b) un dépassement de délai serveur sur l'écriture de la semaine (le staging en
a montré) qui ne remonte pas à l'écran ; (c) une file tenue (`sSeriell`, O2 en
cours). **Pour toute ligne qui écrit le Wochenplan** : après CHAQUE écriture,
relire par rechargement, et noter pour chaque champ perdu l'heure, le champ, et
la réponse réseau de l'écriture (statut, corps, durée) et les erreurs de
console — c'est la matière de la correction.

**22.10, 12 h 10 — CORRECTION de la décision S010 de 10 h 45 : sa cause n'est
pas prouvée.** La contre-épreuve de S2 (`ist/gegenprobe-22-10.json` sur
`sim5-s2-reprise-21-10`) l'a cassée : `dokumentTypSpeichern` est gardé par
`torWache` SANS l'option `verweigert`, et par la doctrine de `storage.js`
(l.1582-1589) un refus LÈVE à cet endroit — l'écran le capture et le toaste
en rouge pendant 9 s (`VerwaltungBereich.jsx:678-682`). Or AUCUN toast n'a été
vu. J'avais écrit « la garde ne lève pas » : c'était faux à cette porte. Et la
signature réseau (journal seul) peut être ambiante : S2 a trouvé un troisième
lot identique rattaché à aucun geste. **Le symptôme reste réel** (rien n'atteint
`state:verwaltung`, aucun message) ; **la cause « garde » est retirée**.
**Le candidat qui monte** : une clé tenue par `sSeriell` derrière une
promesse qui ne se tient jamais — l'écran Verwaltung lance trois écritures sur
sa clé au montage (O4 : `VerwaltungBereich.jsx:244-252`) ; au staging,
`plan_woche_schreiben` culmine à 7,46 s pour un budget de 8 s et la policy
d'écriture d'`app_state` dépasse son budget « during startup » ; et l'essai à
deux navigateurs de « Problème CPU » a vu une clé bloquée exactement ainsi.
**Décisions** : (1) aucune donnée de droits du staging ne se touche pour S010
tant que la cause n'est pas prouvée ; (2) O2 (`src/lib/storage.js`) reproduit
« une écriture qui ne se tient jamais tient la clé pour toujours, en
silence », rouge d'abord ; si c'est prouvé, une écriture en file reçoit une
borne et son échec atteint l'écran ; (3) S1-bureau remesure S010 sur une page
FRAÎCHE (rien d'autre écrit avant sur la clé) puis après les gestes de montage,
et note les écritures pendantes. O4 n'est pas relancé sur « le refus atteint
l'écran » : sa prémisse tombe.

**22.10, 10 h 45 — S010 est diagnostiqué : la garde refuse, et elle le fait EN
SILENCE. Tranché par la coordination.** La mesure de S1-bureau
(`ist/diag-s010.json`, toast lu sur la bonne ancre, réseau en URL complète) :
pour S010 comme pour S013, seuls `state:notifv2`, `state:eventlog` et
`state:eventlog_stand` sont écrits, jamais `state:verwaltung`, et AUCUN toast —
c'est la signature exacte d'un refus de `torWache('verwaltung')`
(`src/lib/torwache.js:66-86` : la garde écrit le journal et RENVOIE le texte
du refus, elle ne lève pas). Ni le mois clos (aucune date d'octobre en jeu), ni
la validation. Deux causes, deux gestes :

1. **Le code : un refus ne se tait jamais.** La garde rend « Keine
   Berechtigung: Rolle „Verwaltung“ darf im Bereich „Verwaltung“ nicht
   schreiben », et quelque part entre la garde et l'écran ce texte se perd.
   C'est un écart X05 MISSING REASON, à corriger à la CAUSE : le chemin
   d'écriture de la Verwaltung doit porter le refus jusqu'à l'écran (toast
   d'erreur avec le texte exact), en plus de la règle d'écran déjà tranchée
   (l'écran demande la garde avant le clic). → O4 (et O2 si la perte est dans
   `src/lib`).
2. **La donnée du monde de test : la surcharge des droits du staging retire à
   la Verwaltung l'écriture dans son propre domaine.** La règle standard de la
   maison (`roles.js`) l'accorde, le contrat l'exige (S010, S013, S017, S019,
   S020 sont des gestes Verwaltung), et O4 a établi que seuls master et chefin
   sont indécochables : une surcharge enregistrée sur le staging — reste
   probable d'une campagne antérieure, comme l'octobre clos — l'a décochée.
   **Décision** : S1-bureau LIT d'abord le motif exact dans le Verlauf (la
   dernière entrée « Zugriff verweigert ») et la matrice des droits ; si c'est
   bien la surcharge, elle remet sur le STAGING la règle STANDARD de la maison
   pour la Verwaltung dans son domaine, sous chefin, en notant l'avant/après
   (pour pouvoir la rendre), puis rejoue S010, S013, S017, S019, S020.
   **Pourquoi ce n'est pas la réserve « droit » de Wilfrid** : la règle du
   produit ne bouge pas (elle accorde déjà ce droit) ; on réaligne une donnée
   de test du staging sur la règle standard, exactement comme le catalogue
   des fonctions ce matin. La production n'est pas touchée.

**22.10, 10 h 20 — Wilfrid, une troisième fois : « corrige tout, tranche tout
selon ton vorschlag ».** La délégation est donc complète et durable pour cette
campagne : toute question de Soll, d'écran, de donnée de jeu ou de règle que
le texte ne tranche pas est tranchée par la coordination selon sa
recommandation, écrite ici, et appliquée sans attendre. **Trois réserves
restent au mot de Wilfrid, parce qu'il les a posées lui-même** : un droit qu'on
retire ou qu'on donne à un profil, une écriture en production, un déploiement
de production. Tout le reste avance. Et « corrige tout » veut dire : chaque
écart prouvé à l'écran reçoit un correctif, un verdict « pas un écart »
motivé, ou un SOLL tranché — aucun ne reste sans verdict à la fin.

**Et l'intégration commence maintenant, en parallèle des lignes** : une
branche `sim5/integration` fond au fil de l'eau les branches de correction
rendues, résout les conflits (`i18n.js` par union des blocs ajoutés, journaux
par union ligne à ligne), rejoue les bancs nommés par chaque correctif. La
suite complète se joue dans un créneau annoncé, quand les navigateurs se
taisent.

**22.10, 07 h 30 — trois décisions de la coordination (délégation de
Wilfrid), sur trois faits que les lignes ont rendus ce matin.**

1. **Le calendrier est celui de la fixture, figé : personne ne le
   choisit.** `paket/03-FIXTURE-5-MA.json#calendar` : semaine financière du
   **lundi 2 au vendredi 6 novembre 2026 (KW45)**, missions A/B/C de 08:00 à
   16:30 ; semaine des absences à partir du lundi 9 novembre (congé de M03 le
   10, maladie de M04 le 11) ; clôture mensuelle possible à partir du
   30 novembre ; la piste DAY-A/B/C du jour T0 (21.10) est un point de
   contrôle À PART. Les chantiers posés ce matin sur la KW48 (23-29.11) l'ont
   été à tort : ils compteraient en trop dans les totaux de novembre. S1-planung
   les repose sur la KW45, du lundi au vendredi, et retire les jours KW48
   qu'elle a créés (objets du jeu, retrait motivé et noté). Les affectations de
   véhicules du train Fuhrpark (02.11, 03.11, 04-05.11) étaient déjà justes.
2. **Le catalogue global des fonctions se règle sur la fixture.** Le train
   Lohn a prouvé à l'écran que le staging porte +1,20 € pour 150 SA et +0 €
   pour 100 SI ; la fixture dit « global 150 SA +2 EUR et 100 SI +1 EUR ;
   M05 surcharge individuelle 150 SA +3 EUR ». C'est une donnée du monde de
   jeu, pas un défaut de Josan : S1-planung la règle sous `p-rolle-master`
   dans Stammdaten → Kombinationen, en NOTANT les anciennes valeurs (+1,20 et
   +0) pour pouvoir les rendre, puis le train Lohn rejoue S008.
3. **Octobre 2026 est clos sur le staging, reste d'une campagne antérieure.**
   On s'en sert AVANT d'y toucher : S1-bureau mesure d'abord X04 CLOSED MONTH
   dessus (une écriture dans le mois clos doit être refusée avec son motif, la
   lecture doit rester possible), puis remesure S010 en lisant le toast sur
   `[data-testid="toast"]`. **Si et seulement si** le refus vient du mois
   clos, S1-bureau rouvre octobre par le geste de l'application, avec le motif
   « reste d'une campagne antérieure, la simulation SIM5 joue en temps réel le
   22.10 — décision de la coordination », et rejoue S010, S013, S017, S019,
   S020. Si le refus est un refus de droit, on ne touche à AUCUN droit : la
   mesure est poussée et la coordination tranche.

**22.10, 07 h — `SOLL-TO-DECIDE-S010-DROIT-01` tranché par la coordination
selon la recommandation d'O4** (délégation de Wilfrid : « si il y a quelque
chose tu décides selon ton vorschlag »). **Aucun droit ne bouge** : créer un
Dokumenttyp reste à master, chefin et verwaltung, comme aujourd'hui — la
décision ne retire ni n'accorde rien à personne, ce qui la garde hors de la
réserve « droit » de Wilfrid. Ce qui change est l'ÉCRAN : (b)
`VerwaltungBereich` interroge lui-même la garde qu'il pousse
(`torWache('verwaltung')`) au lieu d'offrir « + Typ » et « Speichern » à
tout profil qui voit l'écran, et un refus s'affiche **à demeure, en toutes
lettres**, au lieu d'un toast qui passe ; (c) l'écran se tait hors session et
pour un non-profil, exactement comme la garde. Une porte qu'on ne peut pas
satisfaire est un mur : l'écran doit le dire avant le clic, pas après.

**Et le fait S010 lui-même n'est pas acquis** : la mesure a lu les toasts sur
le sélecteur piège que la maison documente (App.jsx:3315-3322). S1-bureau le
remesure sur `[data-testid="toast"]` avant que quiconque corrige la cause :
les trois refus possibles portent chacun un mot exact, un seul relevé dira
lequel a joué.

**22.10 au matin — Wilfrid : « decide tt selon tn vorschlag », « va y jusqu'à
la fin », « s'il y a des écrans manquants tu corriges et construis »,
« maximise les agents Sonnet 5 pour mesure et Opus 5 pour correction ».**
La coordination tranche donc selon sa recommandation — sauf production, droit
et déploiement, qui restent au mot de Wilfrid. Tranché ce matin :

1. **Le monde se bâtit en trois lignes, plus en une.** Les dix comptes de S1
   se partagent, chaque compte à une seule ligne : **S1-bureau** (verwaltung,
   chefin, teamleiter — branche `sim5/kampagne`), **S1-planung**
   (einsatzleiter, master — `sim5/kap-06-planung`), **S1-ma** (les cinq
   `p-sim5-m0*` — `sim5/kap-ma`, qui joue aussi toute la file
   `DEMANDES-MA.jsonl`).
2. **Le chapitre 6 d'abord.** Les chantiers A/B/C n'existent pas, et cinq
   trains l'ont prouvé à l'écran : c'est la clef de voûte. S1-planung le joue
   en premier sous `p-rolle-einsatzleiter`, après UNE tentative à froid. Si
   le compte refuse encore la connexion, **S027-S031 se jouent sous
   `p-rolle-master` en acteur de substitution, écrit dans chaque instance**
   (comme S007/S009 hier), et le refus d'einsatzleiter devient un écart
   `bloquant`, porté à la correction. On ne laisse pas toute l'histoire
   arrêtée derrière un compte.
3. **Un écran ou une fonction manquants se construisent.** Une instance qui
   échoue parce que l'écran, le bouton ou la fonction que le contrat décrit
   n'existe pas n'est plus seulement classée NON-IMPLÉMENTATION : la ligne de
   correction du périmètre la CONSTRUIT, au plus petit, dans le vocabulaire et
   les composants de la maison, depuis le texte du contrat — rouge d'abord
   comme pour tout correctif. Une règle d'argent ou de droit qu'aucun texte ne
   tranche reste un SOLL_TO_DECIDE, que la coordination tranche désormais
   selon sa recommandation et écrit ici.
4. **Les mesures faites sur des substituts se rejouent.** Le train Material a
   joué ses sorties sur trois Baustellen réelles faute de A/B/C : ses PASS
   valent pour le mécanisme, pas pour l'histoire ; le chapitre 14 se rejoue
   sur A/B/C dès qu'ils existent.
5. **S2 a cassé deux PASS du chapitre 1** (S002-M01 et S002-M05, non portés
   par leurs preuves) : S1-bureau corrige `kapitel-01.json` selon
   `ist/gegenprobe-kapitel-01.json`. La contre-épreuve fait son travail.
6. **`src/styles.js` passe à O8, « la feuille », pour le lot de ce matin**,
   O1 gardant `App.jsx`, `AuthGate.jsx`, `schale`, `navigation` : deux
   écrivains, deux fichiers. La règle du gabarit vaut pour O8 mot pour mot.
7. **Le cloisonnement par compte de `josan:anzeige` et `josan:navigation`**
   (décision (c) d'hier) vit dans `src/lib` : il est à O2.
8. **Trois verdicts « pas un écart » d'O7 sont confirmés** : le fil de
   discussion au téléphone est un maître-détail (le Soll dit atteignable, pas
   visible) ; le défileur horizontal des filtres de tâches est une forme
   voulue ; la coupure d'un titre saisi par un humain dans une liste est
   acceptée quand le texte entier est atteignable (attribut `title` et
   panneau de détail). Le sélecteur fermé `jw-wert` suit la même règle : il
   peut couper une DONNÉE si la liste ouverte la montre entière.

**21.10, 22 h 20 — Wilfrid délègue : « decide tt selon tn vorschlag ». Deux
décisions tombent, selon les recommandations qui lui étaient posées :**

1. **La boucle du Wortlaut 455 se réécrit** (`src/lib/lohn.js:655-667`) pour
   parcourir les minutes réellement écoulées : les majorations de la nuit de
   25 h se comptent EXACTES (8,250 h de nuit réelle cette nuit-là, et le sens
   de mars pareil), et **l'attribution du JOUR ne change pas** — le texte du
   455 reste la loi de l'attribution. Le blanc `BLANC-O2-X18-ZUSCHLAG-01` se
   ferme par ce geste. O2 le porte, rouge d'abord.
2. **La langue d'un profil de bureau : lecture (c)** — `josan:anzeige` se
   cloisonne **par compte, sur l'appareil**. Chacun retrouve SON choix sur CE
   poste ; le compte suivant n'hérite plus de rien. Wortlaut 208 tient (« la
   langue se change aussi localement ») : X14-ACCOUNT-02 se corrige ainsi, et
   X12-PERSIST-01 se ferme « c'est la règle, pas un défaut » pour le volet
   inter-appareils. `josan:navigation` (récents, favoris), versée au même
   dossier par O1, suit le même cloisonnement : un choix par personne et par
   poste. Le blanc `BLANC-O1-01` se ferme par ce geste. O1 le porte dans son
   lot groupé.

Et les traductions marquées douteuses (turc posé sans locuteur, pluriel
polonais à marque unique) restent posées telles quelles, le doute écrit dans
les fix : une relecture par locuteur est un blanc nommé, pas un bloqueur.

**La nuit du changement d'heure se compte en heures ÉCOULÉES — tranché par
Wilfrid le 21.10 au soir.** Son mot : « Tranche en heures écoulées : la nuit du
25.10 compte le temps réellement écoulé (la nuit fait 9 h de présence réelle),
pour le repos et la paie. Écris-le au Soll et fais faire les trois gestes. »
Cela ferme `SOLL-TO-DECIDE-X18-DST-01` (le dossier complet — les deux lectures
chiffrées, les six lieux dans le code, le banc G2 qui ne voyait rien — est dans
`BLANCS.jsonl` de la branche `sim5/korrektur-o3`, preuves
`evidence/ABW-X18-DST-01/`).

Le Soll, désormais : **une vacation et un repos qui enjambent un changement
d'heure se comptent en temps réellement écoulé.** La nuit du 24 au 25.10.2026 :
la vacation 22:00–06:00 vaut 9 h brutes (540 min ; 495 nettes avec la pause de
la maison), et le repos sa 22:00 → di 08:30 vaut 11:30 h, donc AUCUN constat
« <11h Ruhe ». Fin mars, la nuit de 23 heures suit la même règle, en sens
inverse. La lecture déjà écrite dans `ruheVerstoesse`
(`src/lib/woche.js:1101-1139`) devient la loi de la maison ; les jumelles à
l'horloge (`arbzgMessung`, `arbzgMap`, `netMinutes`) s'alignent sur elle.

Les trois gestes, dans cet ordre :

- **① O2, lancé** : aligner les lectures dans `src/lib` (`arbzg.js`,
  `planungsAssistent.js`, `lohn.js`/`netMinutes` pour la paie), rouge d'abord,
  et étendre le banc G2 pour qu'il croise AUSSI `ruheVerstoesse` — ajouter une
  garde est permis, l'affaiblir jamais. Causes hors `src/lib`
  (`durchfuehrung/differenz.js`, `zeitbefund/abrechnung.js` et son
  `MINUTEN_MAX = 1440`) → `ROUTAGE.jsonl` vers O3.
- **② O1, en file** : écrire la règle en toutes lettres sur `/plan` quand la
  semaine affichée porte un changement d'heure (`App.jsx`, remplacer jamais
  insérer). Part quand la ligne O1 a rendu son lot X12/X14 en cours.
- **③ O6, en file** : les clefs et leurs six textes dans `src/i18n.js`, le
  nombre interpolé, jamais dans la clef. Part quand la ligne O6 a rendu son
  lot X16.

⚠ Et une conséquence à vérifier : si un oracle du Soll porte une vacation qui
enjambe cette nuit-là, il suit la décision — le recalcul du Soll (S4,
coordination) se rejoue après ①, et un oracle qui bouge pour cette raison n'est
pas un écart, c'est la décision qui s'applique.

**Tout doit être simulé, les coûts compris — 21.10 au soir.** Son mot : « dans
le jeu il doit avoir les coûts, tout doit être simulé ». Les montants de la
fixture ne sont pas un tableau de référence à comparer de loin : ils se
**saisissent dans l'application**, par le profil qui en a le droit, au chapitre
où le scénario le prévoit. Les coûts de chaque chantier (matériel, carburant,
logement, véhicule, formation, PSA, coûts manuels), les recettes, le modèle de
coûts du Statistiker et ses affectations entrent dans Josan comme le ferait
l'entreprise. Une rentabilité calculée sur des coûts jamais saisis ne mesure
rien.

Conséquence pratique : aucune ligne ne note « BLOCKED » un coût au motif que la
fixture le donne déjà. Le chiffre de la fixture est l'**attendu** ;
l'application doit le produire après qu'on l'y a mis.

Elles priment sur toute lecture du contrat qui dirait autre chose, et elles sont
réversibles d'un mot de lui. Une contradiction nouvelle ne s'arbitre pas ici :
elle se rend en `SOLL_TO_DECIDE`, avec les deux textes cités.

**Le modèle LNW — tranché le 21.10 vers 12 h 40, lecture (b).** Le scénario veut
trois comportements par chantier — A en LNW numérique, B en scan papier signé,
C contesté puis corrigé — alors que les trois sont chez **un même client** et
que, dans Josan, le type de LNW est un champ **du client**
(`lnwTypFuerKunde`, `src/lib/kunden.js`), pas du chantier.

Mot de Wilfrid : « un seul client, un seul type de LNW, et le scan papier de B
comme choix manuel à l'envoi ».

Donc : **une seule fiche client `KUNDE-MUSTER`, un seul `lnwTyp`**, et aucune
fiche client supplémentaire créée pour arranger le scénario. Le chantier A joue
le gabarit numérique proposé. Le chantier B joue **le refus du gabarit à
l'envoi** et le dépôt d'un scan signé : c'est un geste humain, indépendant du
champ `lnwTyp`, et c'est lui qu'on éprouve. Le chantier C joue le gabarit
numérique, sa contestation et sa version corrigée.

La ligne qui mesure le chapitre 17 ne compte donc **pas** comme un écart le fait
que le type ne diverge pas par chantier : c'est la décision. En revanche, si
l'envoi n'offre **aucun** moyen de refuser le gabarit et de déposer un scan à la
place, c'est un vrai écart — et c'est exactement ce que cette décision met à
l'épreuve.

## 1. Se poser

```
export TZ=Europe/Berlin
git fetch origin
git checkout -B <ta branche> origin/sim5/kampagne
npm ci
```

⚠ Une session cloud démarre sur `main`, **des milliers de commits en retard**.
La vraie tête est `origin/bugs947/integration` = `185da26c5`, dont
`sim5/kampagne` descend. N'audite, ne corrige, ne mesure jamais `main`.

⚠ Le conteneur tourne en **UTC**, le dépôt suppose **Berlin**. `TZ=Europe/Berlin`
dans toute commande qui date quelque chose.

`npm ci` suit le lockfile. **Ne mets jamais une dépendance à jour pour obtenir du
vert.** S'il échoue sur `xlsx` (tarball `cdn.sheetjs.com` refusé par le réseau),
dis-le : c'est un blocage d'environnement, pas un défaut de Josan, et une douzaine
de fichiers de tests ne tourneront pas. Tests : `npx vitest run <fichiers> --maxWorkers=1`.
Jamais la suite complète : c'est la coordination qui la joue.

## 2. Les sources du Soll

| Fichier | Ce qu'il est |
|---|---|
| `RUN/paket/02-SOLL-144-ETAPES.json` | le contrat : 144 étapes, 436 instances, 783 assertions, 80 contrôles profil × salarié, 20 transversaux, 56 oracles |
| `RUN/paket/03-FIXTURE-5-MA.json` | les identités, dates, montants, objets, variantes |
| `RUN/SOLL-RECALCUL.json` | les 56 oracles recalculés depuis la seule fixture, 56/56 concordants |
| `RUN/paket/00-SOURCE-SIMULATION.pdf` | la source humaine |
| `docs/ANFORDERUNGEN-WORTLAUT.md` | les exigences au mot de Wilfrid |

**Tu ne réécris jamais le Soll d'après ce que fait le code.** Une contradiction
entre la fixture et une règle documentée de Josan se rend en `SOLL_TO_DECIDE`,
avec les deux textes cités. Wilfrid tranche lui-même toute règle d'argent, de
droit ou de rémunération. Les montants du jeu sont des choix de banc semés dans
un monde d'exercice : ce ne sont pas des règles d'entreprise à changer.

## 3. Le monde de jeu, et la frontière

Jeu : **staging en ligne** `https://josan-app-staging.josan-cockpit.workers.dev`,
base Supabase du staging (ref `sbiwnyrmfroabvnbjslj`).

**La PRODUCTION (`josan-cockpit.de`, Supabase ref `uvtruhrykxkvjutbzkup`) ne
reçoit aucune requête de jeu et aucune écriture de test.** Le harnais porte une
garde réseau (`RUN/scripts/sim5/garde-reseau.mjs`) : seules l'origine du staging
et sa base répondent, tout le reste est abandonné et noté. Pose-la sur chaque
contexte de navigateur, et vérifie-la avant de jouer.

⚠ **N'exécute jamais un script de `scripts/v10` « pour voir s'il démarre », ni
avec `--help`.** Deux pièges payés par cette maison : `rollen-konten.mjs` sans
`--staging` crée des comptes de test **en production** ; `be-treiben.mjs` lance
un tour complet sur n'importe quel argument inconnu. Lis l'en-tête d'un outil et
cherche sa cible par défaut dans sa source avant de l'appeler.

## 4. Les comptes : la règle la plus dure de cette campagne

Le refresh token Supabase **tourne à chaque chargement de l'app**. Deux sessions
sur un même compte se volent leur jeton et se déconnectent mutuellement.

**`PERIMETRES-SIM5.md` donne à chaque session la liste exacte des comptes qui
lui appartiennent. Tu n'ouvres JAMAIS un compte qui n'est pas dans ta liste**,
même pour une seconde, même pour vérifier.

Les cinq comptes salariés `p-sim5-m01` à `p-sim5-m05@josan-test.invalid`
appartiennent à **S1 seule**. Si ta mesure a besoin d'un écran vu par un
Mitarbeiter, écris une ligne dans `RUN/DEMANDES-MA.jsonl`
(`{"de":"S3","quoi":"…","instance":"…","demande_le":"<ISO>"}`), pousse, et
continue autre chose : S1 la joue et dépose la preuve.

Le mot de passe de campagne se lit dans la variable d'environnement
`JOSAN_V10_KAMPAGNE_PASSWORT`. **Ne l'affiche jamais, ne l'écris dans aucun
fichier, journal ou rapport, ne le passe pas en argument de ligne de commande ni
dans un `page.evaluate`.** Seule sa longueur peut être mentionnée. S'il est
absent : arrête-toi et dis-le, ne contourne pas. Les états de session portent un
jeton : ils vivent hors du dépôt.

Porte de connexion de la maison : `scripts/v10/oeil/vt2609-anmeldung.mjs`
(`anmeldenVt2609ImFenster`, `geheimnisLesen`), enveloppée par
`RUN/scripts/sim5/porte.mjs`. Quatre causes rendent la même phrase « le
formulaire est encore là » : mot de passe refusé, adresse inconnue, quota de
sécurité, fenêtre trop pressée. Lis le bandeau `.jg-err` / `[role=alert]` et
attends jusqu'à 45 s par demi-seconde avant de conclure.

## 5. Mesurer à l'écran

- Joue chaque sous-action **sous le profil du chemin source**, jamais
  l'Administrator à la place d'un autre métier.
- Par instance : état avant, geste réel, relecture **après rechargement**, vue du
  collègue destinataire, et les refus attendus que le contrat nomme.
- Les instances `DENY` prouvent un refus (S079-M02 et S079-M04 ne sont pas Sakra ;
  S089 : M03 est responsable LN de B, les autres ne le deviennent pas parce
  qu'ils sont Sakra ailleurs). **N'ajoute jamais un rôle ou une affectation pour
  faire passer une contre-épreuve.**
- Une assertion vaut `actual: true` **seulement si tu l'as observée**. Sinon
  `false` avec ce que tu as vu, ou `null` si elle n'est pas observable, en disant
  pourquoi. **Ne recopie jamais l'attendu dans l'observé.**
- Pièges de lecture d'écran : « Wird geladen » n'est pas un écran vide ; un 200 ne
  prouve pas une page ; vise les ancres de la maison (ids, `data-*`) plutôt que
  les mots, car les cinq salariés jouent en allemand, français, turc, polonais et
  roumain ; un clic sur l'emballage ou hors écran passe sans rien faire, donc
  relis toujours l'effet.
- Niveaux de preuve : `BROWSER_STAGING` pour un geste d'écran. `ENGINE`, `PGLITE`
  et `STATIC` ne ferment jamais à eux seuls une étape d'écran.

Statuts : `PASS`, `FAILED`, `BLOCKED_ENV` (cause nommée), `BLOCKED_CALENDAR`,
`SOLL_TO_DECIDE`, `NOT_RUN`. Un prérequis manquant à cause d'une autre session
donne `BLOCKED_ENV` avec la cause, et tu continues les cas indépendants.

## 6. Le calendrier, sans jamais toucher l'horloge

Ni `page.clock`, ni `Date` falsifiée : une fausse date casse aussi `supabase-js`,
qui rafraîchit son jeton en boucle jusqu'au 429.

T0 est le jour réel à Berlin. La semaine de paie FIN est du **02 au 06.11.2026**,
les absences de B les **10 et 11.11**, la clôture du mois dès le **30.11**. Tout
acte que l'app réserve à une date déjà passée reste `BLOCKED_CALENDAR` **avec la
preuve du refus**. Le Check-in (S051) et la vue Sakra (S079) veulent une mission
du jour entre 08:00 et 16:30 : résous T0 au jour où tu les joues et note-le.

## 7. Les preuves

Sous `RUN/evidence/<id>/` : captures PNG de l'élément utile seulement, relevés
JSON ou texte, requêtes d'écriture (méthode, chemin, statut — **jamais un
en-tête ni un jeton**). Une preuve est un fichier réel et non vide.

⚠ **Aucune capture ne doit montrer une personne autre que les cinq salariés du
jeu** (Alice Muster, Benoit Muster, Cem Muster, Daria Muster, Elena Beispiel) :
le staging porte des fiches réelles importées. Vise l'élément, ou masque.

## 8. Un écart

```
{ "id": "ABW-<instance>-<n>", "instance": "…", "assertion": "…",
  "soll": "…", "ist": "…", "impact": "…", "bloquant": false,
  "repro": "la recette, pas à pas" }
```
Dans `repro`, **la recette sans ton raisonnement sur la cause** : un autre agent
doit pouvoir la rejouer sans être orienté. `bloquant: true` seulement si la suite
de l'histoire ne peut plus se jouer.

**Aucun écart n'entre au compte des défauts démontrés sans reproduction exécutée
et contre-vérification par un agent distinct.** Les confirmations par simple
lecture de code restent dans une liste séparée (`RUN/STATIC-CANDIDATES.md`).

## 9. Corriger (sessions Opus seulement)

Dans cet ordre, sans en sauter un :
1. **Reproduire** l'écart soi-même, depuis l'affirmation et le contrat, sans
   chercher le raisonnement du découvreur. Non reproduit = non corrigé.
2. **Trouver la cause** (appelants, repositories, `src/lib`, migrations, Edge
   functions), en lisant les preuves d'écran.
3. **Écrire D'ABORD un test vitest ordinaire et minimal qui échoue sur le code
   actuel, pour la bonne raison.** Sortie gardée en `RUN/evidence/<abw>/fix/rouge.txt`.
   Un correctif sans rouge préalable n'en est pas un.
4. **Corriger la cause** par le plus petit changement cohérent — la cause, pas le
   symptôme.
5. **Rejouer** le même test (`vert.txt`), les tests voisins du domaine, et le Gate
   Sweep des portes touchées (`node scripts/v10/gardes/gate-sweep.mjs --tor <porte>`,
   puis `npx vitest run src/__tests__/gate-sweep --maxWorkers=1`). **Aucun ancien
   vert ne se perd.**
6. Écrire `RUN/fix/<abw>.md` : cause, test, fichiers, sorties rouge et vert,
   contrôles du Gate Sweep concernés.

### Les interdits, sans exception

Ne masque jamais un rouge : pas de suppression ni d'affaiblissement d'une
assertion existante, pas de `skip`/`todo`/`it.fails`, pas de timeout haussé, pas
de valeur de repli qui cache, pas d'oracle, de fixture, de snapshot ou de
registre régénéré pour effacer un écart, pas de `KRITERIEN` ni d'exemption du
Gate Sweep touchés, pas de `src/diagnose/*.json` édité à la main. **Les plafonds
de cette maison ne montent jamais.**

⚠ **REMPLACER, JAMAIS INSÉRER** dans `src/legacy/App.jsx` (22 000 lignes) et dans
tout fichier source cité par numéro de ligne par les artefacts du LAUF 4
(`docs/AUTOPILOT/VT2609/LAUF-4/` : liens, essais, `torOrt`, `INVARIANTEN`,
`gate-sweep.json`). Garde le même nombre de lignes en réécrivant des lignes
existantes, ou recale les citations dans le même geste. Le 21.10 au matin, dix
lignes ajoutées dans `verwaltung/repository.js` ont décalé les citations et fait
cinq rouges.

⚠ **Vérifie `docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4.jsonl` avant de corriger** :
certains rouges du Prüfstand sont des constats tenus ouverts exprès.

Une migration SQL peut s'écrire (`supabase/migrations/`) mais **ne s'applique
nulle part** : c'est Wilfrid qui la joue. Dis-le quand tu en écris une.

Une fonctionnalité acceptée mais absente se classe **NON-IMPLÉMENTATION** : ne
transforme pas l'audit en conception d'un module sans contrat.

Un écart dont la cause tombe **hors de ton périmètre de fichiers** ne se corrige
pas : écris-le dans `RUN/ROUTAGE.jsonl`
(`{"abw":"…","vers":"O5","cause":"fichier:ligne","pourquoi":"…"}`), pousse, et passe au suivant.

## 10. Le rythme, et comment on se parle

Une session cloud **ne peut pas écrire à la fenêtre de Wilfrid**. Git est le seul
canal : commite et pousse **après chaque chapitre ou chaque correction**, sur **ta
branche à toi** (`PERIMETRES-SIM5.md`), jamais sur celle d'une autre, jamais sur
`bugs947/integration`.

> **⚠ Deux pièges de branche, mesurés le 21.10 — lis-les avant ton premier push.**
>
> **DEUX défauts du harnais, tous deux corrigés sur `sim5/kampagne` seulement.**
> Ils expliquent, à eux deux, tous les échecs de connexion du 21.10 au matin.
> **Aucun n'est un défaut de Josan**, et aucun ne se reproduit une fois la
> branche fondue.
>
> 1. **Le `goto` manquant** (trouvé par S1). `ouvrirCompte`
>    (`RUN/scripts/sim5/comptes.mjs`) ouvrait un second contexte Playwright et
>    rendait sa page **sans jamais la faire naviguer vers le staging**. Une page
>    neuve naît vide, et le jeton de `storageState` ne rejoue qu'une fois qu'une
>    page de la bonne origine l'a lu. Tous les comptes échouaient en « la maison
>    ne s'est pas posée », y compris un compte déjà connecté.
> 2. **La fenêtre trop pressée** (isolée par S1 et S2 ensemble). `porte.mjs`
>    concluait au refus **dès la première vue du formulaire, vers 12 s** — alors
>    qu'après un jeton rendu en 200 et **sans bandeau d'erreur**, cet écran
>    re-rend le formulaire pendant son amorçage et ne pose la maison que vers
>    **17 à 18 s**. Le point 4 de ces consignes demandait déjà d'attendre
>    jusqu'à 45 s ; le harnais, lui, ne le faisait pas. Signature exacte :
>    « le formulaire TIENT », sans nouveau bandeau. Corrigé en `32a150b0c`.
>
> **⚠ L'hypothèse du quota de sécurité est écartée, et elle doit cesser de
> circuler.** Elle a été avancée prudemment, reprise par une autre ligne, et
> elle a déjà produit une mauvaise consigne (« éviter de relancer des connexions
> à répétition »). Pour un refus **sans bandeau**, elle n'est pas soutenue : la
> cause est la fenêtre trop pressée. Un quota peut exister par ailleurs, mais il
> n'explique pas ce qu'on lui attribue, et attendre au lieu de fondre la branche
> fait perdre du temps pour rien.
>
> **Donc, si un compte refuse la connexion : `git fetch origin && git merge
> origin/sim5/kampagne` AVANT toute autre hypothèse**, puis vérifie que
> `comptes.mjs` porte son `goto` et que `porte.mjs` attend ses 45 s. Ensuite
> seulement, lis le bandeau `.jg-err` / `[role=alert]` et nomme la cause. Un
> refus **avec** bandeau est une tout autre histoire qu'un refus sans.
>
> **Ta branche existe peut-être déjà, écrite par ta jumelle de ce matin.** Si ton
> push est refusé en *non-fast-forward*, **ne force jamais** : son état porte des
> mesures et des constats que personne d'autre n'a.
> `git fetch origin && git merge --no-edit origin/<ta branche>`, résous, pousse.
> Et en cas de conflit sur un fichier qui n'est pas à toi — `STATE.json`
> appartient à S1 seule — prends sa version et mets ta note ailleurs.

Tiens à jour `RUN/etat/<ta ligne>.json` : ce qui est fait, ce qui est bloqué et
pourquoi, **la prochaine action exacte**. Une reprise part de là ; elle ne
recommence pas la campagne.

Messages de commit en français, qui disent ce qui est vrai maintenant, finissant
par `Co-Authored-By: Claude <ton modèle> <noreply@anthropic.com>`.

**Personne ne déploie, personne ne construit, personne ne joue la suite
complète, personne ne touche à la production.** La coordination intègre les douze
branches, joue le Gate Sweep global et la suite, puis publie sur le staging et
ensuite en production.

Un seul navigateur par session, trois contextes au plus.

**22.10, 14 h 15 — Wilfrid reaffirme la portee complete de la mission (ses mots) :**
« tout le test sim5 doit etre realise, tout le Wortlauf doit etre seme a
l'ecran et tout doit etre corrige, le gate sweep doit etre a 100% partout,
tout doit etre corrige meme les ecrans manquants. » Ceci n'est PAS une portee
nouvelle — c'est §0 au mot : « aucun [ecart] ne reste sans verdict a la fin »
— mais Wilfrid le redit pour lever tout doute : **les 29 chapitres, les 144
etapes, chaque Wortlauf cite par le texte source, se jouent reellement a
l'ecran, jusqu'au dernier.** Un ecran ABSENT (une fonctionnalite non livree,
pas seulement un defaut) est du BLANC a fermer comme un ecart : nomme, route
vers la ligne du perimetre concerne, et si son contrat existe dans le texte
source, il doit etre CONSTRUIT, pas seulement constate. Le Gate Sweep doit
finir a `summe.rot = 0` sur TOUTES les portes, pas seulement celles que les
lignes de correction ont deja touchees. Rien de ceci ne change les trois
reserves de Wilfrid (droit, production, deploiement) : un ecran manquant qui
toucherait un droit ou la production reste a son mot.
