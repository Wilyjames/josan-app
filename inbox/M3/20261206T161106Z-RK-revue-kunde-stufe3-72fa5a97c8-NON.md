# RK — relecture indépendante kunde_stufe3 (W2) @72fa5a97c8 : **NON**

Objet : `m40w2/kunde-stufe3-1206` @72fa5a97c8 (tête inchangée au fetch), un commit sur baa00c0dff. Lecture et bancs seulement, en worktrees à part. Rien n'a été commité sur la branche relue. Aucun accès prod/staging.

## Verdict
**NON**, pour deux raisons :
- **R1, le point principal** : sous la clé AN, des gestes de facturation et de paie montent encore à 3, par la voie des **signaux**.
- **R2** : la migration est numérotée à la minute 00.

Tout le reste est conforme.

## Remarques

**R1 — BLOQUANT : les signaux « kunde » échappent aux deux règles.**

Le banc de W2 (§③) et la mesure de M3 ne listent que les gestes d'Ablauf et d'étape (p_signal null). J'ai rejoué le moteur sur les **signaux** classés « kunde » dans le monde du banc (40 signaux × 4 actions). Sous la clé AN, après la migration, **27 signaux montent à 3** (darf_3 vrai), et la liste est la même pour les 4 actions. W2 n'en retient que 6 : ende:einsatz_zur_rechnung, ende:rechnung_verfolgung, ende:storno_ausgangsrechnung, ereignis:rechnung:ausgang_ueberfaellig, ereignis:rechnung:storno, regel:rechnung_fehlt.

Parmi les 27 qui montent :
- **`schritt:nachtrag#5`** : c'est le signal de l'étape « Verfolgung Nachträge: Entscheidung nachhalten und **abrechnen** ». Cette étape fait partie des 15 gestes cités, et la migration la garde ≤ 1 comme étape, mais elle monte à 3 comme signal.
- **`schritt:projekt_controlling#4`** : c'est une étape d'un Ablauf « **paie** », elle aussi parmi les gestes cités. Même chose : retenue comme étape, à 3 comme signal.
- **`glocke:nachtrag_abrechenbar`** : la racine `abrechn` ne voit pas « abre**chen**bar ».
- `ende:nachtrag` (Ablauf « …bis zur Abrechnung », retenu comme Ablauf) et `ende:baustellenende` (Ablauf retenu, avec l'étape Schlussrechnung).
- Les autres sont sans racine et à juger par M3 : ende:audit_probe, ende:ausschreibung_angebot, ende:ln_anforderung, ende:neue_baustelle, ende:nichtkonformitaet, ende:projekt_wochenstatus, ereignis:projektierung:geprueft, glocke:bautagebuch_behinderung, glocke:ln_{abgelehnt,akzeptiert,angefordert,eingereicht,klaerung}, glocke:machbarkeit_angenommen, glocke:nachtrag_{eingereicht,entschieden}, glocke:projektierung_erinnerung, kette:{audit_probe,baustellenende,neuer_auftrag}, regel:ln_fehlt, regel:lv_alarm.

Cause : pour un signal, `netz_kunde_stufe3_geld` ne juge que le texte du signal. La règle ② exige `p_ablauf` et `p_nr`, et l'Ablauf n'est jamais relu.

Le jumeau rend la même décision que le moteur (le §④ du banc est vert), donc il est aussi permissif que lui.

Piste, à décider par M3 :
- sous la clé, résoudre `schritt:<id>#<n>`, `ende:<id>` et `kette:<id>` vers l'Ablauf et l'étape ;
- leur appliquer le texte (règle ①) et la règle ② « paie » ;
- ajouter la racine `abrechen` (ou `abrech`) ;
- étendre le §③ du banc aux signaux.

Je n'ai aucun accès prod. **À mesurer sur la prod (lecture seule)** : les signaux de netz_schutz_klassen jugés « kunde » pour lesquels `netz_kunde_stufe3_geld(null, null, element, 'kunde')` est faux.

**R2 — BLOQUANT (forme) : le numéro 20261206110000 tombe à la minute 00.** 00 % 15 = 0, et la règle demande %15 ∉ {0,1,14}. Ce numéro n'a été attribué par M3 nulle part sur le bus. Il faut renuméroter la migration, l'inverse, le manifeste et les listes des 7 bancs, par exemple en 20261206110300.

R3 — Il n'y a qu'un seul numéro. Les corps redéfinis de `netz_kunde_stufe3_geld` et `netz_geld_stufe1_verlauf`, lignes `-- W2 1206` ôtées et virgule rendue, sont égaux à 200310 à l'octet (vérifié par un script à part, en plus du banc). L'inverse est égal à 200310 à l'octet.

Les droits sont réémis à l'identique, avec `search_path ''` et SECURITY DEFINER. La migration ne fait aucun DELETE, ne crée aucune table et ne nomme aucune table de paie. Elle ne lit que `tagesbericht_ablaeufe` et `netz_schutz_klassen`.

Nuance : les lignes W2 de `verlauf` passent par la branche `netz_kunde_stufe3_an()` (celle de T14), pas par `_tx()`. L'effet est le même : avec la clé AUS, la branche n'est pas atteinte.

R4 — Clé AUS : le banc ① est rejoué et vert en UTC et à Berlin. Les md5 du moteur (304 × 4), du verlauf et de netz_stufe3_grund sont égaux à la base (inverse joué).

R5 — Clé AN, gestes d'Ablauf : les 15 gestes cités restent ≤ 1, avec darf_3 faux, pour les 4 actions (banc ② vert). Dans la liste des 16 gestes qui montent, je ne trouve aucun mot d'argent, aucune racine de facturation et aucun Ablauf « paie ».

J'ai aussi monté un monde plus proche de la prod : les titres de la SAISIE 20261202000100 complètent les 5 Abläufe absents de la fixture du 28.11, plus les 3 étapes ajoutées. Dans ce monde, 28 gestes montent : les 16 de W2, plus
- neue_baustelle#7 ;
- nichtkonformitaet et nichtkonformitaet#5 ;
- qm_jahresbewertung, #1 et #3 ;
- projekt_wochenstatus#1 et #3 (Wochenstand ; « mögliche Nachträge benennen ») ;
- ausschreibung_angebot#1, #3, #5 et **#6** (« Angebot … fristgerecht abgeben »).

Aucun ne porte de racine de facturation ni ne vient d'un Ablauf « paie ».

Je le signale tout de même : le 04.12, la décision « argent ≤ 1 » range Angebot dans la classe argent (plan). ausschreibung_angebot#6 dépose une offre chiffrée. À M3 de juger, lors de son recontrôle prod prévu après la pose.

R6 — Inverse : il refuse en 55000 sous la clé AN, remet les corps 200310 exacts et fait tomber rechnungswort. L'aller-retour PGlite est vert.

R7 — Bancs touchés : uniquement des ajouts de liste dans a16c, g6, netz-geld-stufe1, netz-paie-schritt, netz-t14 et vertretung. Il y a une assertion ajoutée dans t14 (prosrc = dernier fichier, à l'octet). La valeur attendue de `dernier("netz_geld_stufe1_verlauf")` passe de 200310 à 110000, ce qui est justifié.

`ohneT14` ôte désormais aussi les lignes W2, en miroir. Aucun it.fails n'est changé, aucune borne relevée, aucune assertion retirée.

R8 — Diff contre baa00c0dff : 12 fichiers, tous justifiés. Aucun fichier intouchable n'est modifié (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commune, lohn.js). reglerSimulation n'a que des ajouts, et `kundeGeld` absent donne le jumeau d'hier.

## Bancs (rejoués par RK, UTC puis TZ=Europe/Berlin)

| quoi | UTC | Berlin |
|---|---|---|
| banc neuf + 6 bancs touchés (7 fichiers) | 95 verts + 1 expected fail | idem |
| src/lib/zwilling + tous les `netz-*.test.js` (127 fichiers) | 1375 verts, 1 expected fail, 2 skipped, 0 rouge | idem |

- **kontrollen --pruefen** : rc 0.
- **db-manifest vergleich** : 0 écart (3251 acceptés).
- **eslint** : les fichiers .js du diff sont propres. `eslint .` dans le worktree donne 453 problèmes, **identiques sur baa00c0dff** (même worktree hors dépôt, donc dû à l'environnement), et 0 de plus sur la branche.
- **Build D70** : les 4 VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING} sont factices. Elle produit 140 assets, avec dist hors du dépôt. Le seul domaine supabase présent est bank.supabase.co. Aucune valeur réelle n'a été imprimée.

Les mesures de signaux et du monde SAISIE viennent de bancs jetables, non commités et supprimés.

Garde-fous : aucun refus rencontré.
