---
name: divergenz-marke-que-personne-ne-montre
description: "17.09 : les deux mondes portent une marque de divergence OUVERTE depuis le 12.09 que l app n affiche nulle part ; et le 400 sur rpc/divergenz_setzen n est pas un defaut de serveur"
metadata:
  type: project
---

**Mesure du 17.09.2026 (porte SQL maison, lecture seule, les deux mondes).**
Parti du rouge de la sonde `menue-ist-cable` : `400` sur
`rest/v1/rpc/divergenz_setzen` au chargement du Datencenter sous Administrator.

**Le serveur est sain, des deux cotes.** `divergenz_setzen` porte bien la
definition de la migration k4b (20260912320000) : elle controle
`authorize('config.write')`, elle exige un motif, elle est `security definer`.
`authenticated` a le droit de l executer, `anon` ne l a pas. Toutes les colonnes
de `divergenz_marken` acceptent NULL sauf `id`, `geste` et `gesetzt_am`, qui ont
un defaut ou sont coalescees. Donc : ni migration manquante, ni droit manquant.
Un refus de droit rendrait 403 (PostgREST mappe 42501 sur 403) ; le 400 est le
seau « tout le reste », ou tombe entre autres le `Grund ist Pflicht` (23514).

**RESOLU LE 24.09** (voir [[un-constructeur-supabase-na-pas-de-catch]], commit 36276e33). La sonde authentifiee a rendu le corps : `23514 ... violates check constraint "divergenz_marken_geste_check"`. La cascade Baustelle envoyait le geste « baustelle_kaskade », absent du vocabulaire de la table. Et si elle l envoyait, c est qu un `.catch()` pose sur un constructeur Supabase la faisait tomber APRES avoir reellement supprime. Les deux sont corriges. Ce qui suit est le raisonnement d avant la mesure, garde parce qu il dit ou j ai cherche :

**Ce qui restait inexplique, et qu il a fallu mesurer a l ecran.** Les QUATRE seuls
appelants du depot passent un motif non vide, au commit sonde (1d23b2f2) comme
aujourd hui : `backupWiederherstellen` (deux fois), la cascade Baustelle, le
werksreset. Aucun des quatre ne part au CHARGEMENT d un ecran. Il faut donc le
corps de la reponse, pris dans une session authentifiee — ce que je n ai pas pu
faire : la porte SQL a ete refusee ensuite par le classificateur (« Production
Reads »), et l appel HTTP direct l a ete aussi (« Modify Shared Resources »,
a juste titre : un motif plein AURAIT ecrit une marque en production).

**La vraie trouvaille, et elle est plus grave que le 400.** Les deux mondes
portent UNE marque de divergence OUVERTE, posee par « Migration K2 » le
12.09.2026, motif « Audit du 12.09 : la sortie d usine et la restauration
n atteignent aucune table. », jamais levee. Or `divergenz_offen()` est ouverte
a `authenticated` ET a `anon`, et **aucun fichier de `src/` ne l appelle**.
La maison pose donc une marque que personne ne voit : exactement la famille du
[[declencheur-manquant]] et du [[garde-fou-cache-manque]]. La lever demande un
motif signe par un humain, par conception.

**How to apply:** avant de conclure quoi que ce soit sur ce 400, lire le CORPS
de la reponse dans une sonde authentifiee ([[sonde-authentifiee-profil-couloir]]),
jamais le seul code HTTP. Et si un ecran doit un jour montrer la divergence,
c est `divergenz_offen()` qu il appelle, pas la table.


**MONTREE DEPUIS LE 24.09 — DOUZIEME CONTROLE, decide par LE PROPRIÉTAIRE (« corrige »).**
Commit `b10b0282`, banc n°456, ne n°451 puis renumerote le jour meme car le numero etait deja pris (12 verts, monte sur la marque REELLE des deux
mondes). Je ne pouvais pas le prendre seul : le §13.2 declarait ONZE controles
depuis le 08.08, et en ajouter un change le CONCEPT, pas seulement le code —
c est la frontiere « seules les decisions de droit et de conception restent a
le propriétaire ».

Trois choix de conception, et leurs raisons, valables au-dela de ce cas :
- **On lit la TABLE, pas `divergenz_offen()`.** La fonction rend un booleen, et
  un booleen ne dit ni depuis quand ni pourquoi. Un ecran qui afficherait
  « divergence ouverte » sans le motif ni la date n aiderait personne a
  decider ; il inviterait meme a lever la marque sans savoir ce qu on signe.
- **Le controle MONTRE, il ne repare pas** (`art: "keine"`). Lever une marque
  exige un motif signe par un HUMAIN, par conception du serveur. Le constat ne
  se range donc ni dans `technischReparierbar` ni dans `brauchtEntscheidung`.
- **Il ne compte pas les jours.** `diagnose()` est PURE ; lui donner l horloge
  ferait un banc dont le verdict change avec le calendrier — ce qui a coute une
  suite entiere le 16.09. La DATE est dite, le lecteur juge de l anciennete.

**A L ECRAN, ⑫ SERA ORANGE sur les deux mondes tant que personne n a leve la
marque du 12.09.** C est le resultat ATTENDU, pas un defaut. La lever reste le
geste de le propriétaire, avec son motif.


**DECISION ⑩ DE LE PROPRIÉTAIRE (24.09) : « corriger d abord, puis lever la marque
avec son motif ». REPONSE MESUREE : C ETAIT DEJA CORRIGE, RIEN NE LE PROUVAIT.**
Commit `4ded4107`, banc n°458 (6 verts, HORS demo, faux serveur avare).
- Serveur : `sicherung_tabellen_schreiben`, `werksreset_tabellen`,
  `wiederherstellung_tabellen`, `betriebsdaten_zaehlen` existent dans les
  DEUX mondes, executables par `authenticated`, security definer, md5
  identiques retours chariot retires (porte SQL, 24.09).
- Code : `werksReset` photographie les tables (`sicherung_ablegen` puis
  `sicherung_tabellen_schreiben`) AVANT `werksreset_tabellen` ; sur echec du
  vidage il pose la marque (geste « werksreset ») ; sur echec de la photo le
  vidage ne part pas. `backupWiederherstellen` rend les tables par
  `wiederherstellung_tabellen` quand la photo porte `tabellenSicherungId`,
  sinon pose la marque (geste « wiederherstellung »). Tout cela date de la
  migration k4b du 12.09, posee le meme jour que la marque.
- **LE TROU ETAIT STRUCTUREL : tous les bancs de la sortie d usine tournent en
  DEMO (`setDemo(true)`), et la branche des tables commence par « pas en
  demo ». Aucun banc ne l executait donc jamais.** Regle : une branche gardee
  par « pas en demo » exige un banc HORS demo avec un faux serveur, sinon elle
  n est gardee par rien.

**Motif de levee a proposer a le propriétaire (sa signature, jamais la mienne)** :
« cause corrigee par la migration k4b du 12.09, prouvee par le banc n°458 le
24.09 ; les deux gestes atteignent les tables et posent la marque quand ils
n y arrivent pas ». A lever seulement une fois 4ded4107 EN LIGNE.

**24.09 20 h 37 — LEVÉE DANS LES DEUX MONDES (décision ⑩).** Aucun écran n'appelle `divergenz_aufheben` (il exige une session admin, authorize config.write) : outil `scripts/v10/balayage/divergenz-aufheben.mjs` (c28acb3f), même effet que la fonction (aufgehoben_am/von/grund, rien d'effacé), photo des lignes avant, `--zuruecknehmen=<id>`. Staging levé par moi à 18:27 UTC ; l'écriture production a été REFUSÉE au mode automatique, le propriétaire l'a lancée lui-même à 18:37 UTC (chemin absolu dans PowerShell). Motif : « cause corrigée par k4b le 12.09 … prouvée hors démo par le banc n°458 (4ded4107) … décision ⑩ de le propriétaire ». Relu : 0 marque ouverte des deux côtés. Le contrôle ⑫ doit passer au vert après « ↻ neu prüfen ».
