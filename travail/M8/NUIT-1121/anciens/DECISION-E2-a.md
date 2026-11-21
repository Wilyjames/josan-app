# DECISION-E2-a — 4 anciens ROUGES de MESURE-E2 (n°70, 78/79, 81), à trancher par M3

Préparé par M8.css-mobile, en lecture seule, sans code. Prod = 726322de76.

## n°70 — coord/dispo-saldo-wochenplan @561e628e7f (banc wochenplan-kasten-klebt, 5 essais)
- **Ce que le banc exige.** À partir de 600×600, le Kasten ouvert du Wochenplan (.k2-detail) reste collé en bas de la fenêtre et défile dedans, sous des jetons --wm-kasten-hoch / --wm-j-raum. En fenêtre basse, c'est une feuille fixe. Le coin du J reste libre. HEUTE reste dans sa case.
- **Remplaçant en prod : AUCUN.** Aucune règle sticky ni aucun jeton dans styles.js. La prod garde un autre geste :
  - le Kasten dans le flux, sous le Board (`.k2-detail{max-width:980px;margin:22px auto 0;scroll-margin-top:14px}`) ;
  - `scrollDetail()` → scrollIntoView à l'ouverture (App.jsx l.8112, depuis 3f27f71a66 du 15.07) ;
  - la poignée de hauteur de la mosaïque (mosaicH, l.7082).
  La feuille fixe du téléphone (≤620 px) existe déjà et n'est pas en cause. Les commits de la branche (8f9092633f, b6410db075) ne sont pas ancêtres de la prod.
- **Attention.** La branche RETIRE aussi du visible : la poignée wm-resize (mosaicH, startResize, separator clavier) et le maxH du Board. Ce retrait est absent du banc et demande une clé.
- **Recommandation : RÉÉCRIRE, réduit,** en lot neuf sous une clé AUS (par ex. `planung:kasten_klebt_1121`).
  - Le comportement est vivant : le Kasten existe et le défaut subsiste à l'écran large (la page saute au Kasten, la ligne tapée quitte l'écran).
  - Ne prendre que E1 + E2 + E3 + m1 en CSS sous la clé (attribut posé par la clé). Garder la poignée et le scrollIntoView. Remplacer les regex à l'octet par un banc navigateur de distance (ligne tapée → Kasten ≤ 1 hauteur de fenêtre), avec le mutant non collant ROUGE.
  - Si M3 juge que le saut au Kasten suffit : ABANDONNER, avec le motif « geste de la prod = scrollIntoView ».

## n°78 / n°79 — fix/cockpit-k10-kompass-name(-lnf) @5598a160c1 / @1ff24099c1 (même banc k10-3s-kompass-ln-name, 6 essais)
- **Ce que le banc exige.** Le Kompass et l'onglet Postfach comptent pareil. Un dépôt classique d'une semaine non lue n'est pas « ohne Zuordnung ». Un upload orphelin s'appelle « Woche 05.10-11.10.26 · <fichier> ». Un Papier-LN sans repère s'appelle « Leistungsnachweis · eingegangen am <date> · <fichier> ». Le banc importe aussi un module ln/dossierName.js.
- **Remplaçant en prod : OUI, deux commits.**
  - La règle de la semaine : c02b1ae929 (14.11, t41 P77), src/modules/ln/kompassWoche.js. L'en-tête dit « Reprise de fix/cockpit-k10-kompass-name @1ff24099c1 ». Elle est sous la clé `ln:kompass_nur_gelesen`, et la carte la rend verte (3 essais verts avec carte).
  - Le nom : f8145e19ca (04.11, AUD-D08-411/405, Business-Audit), `dossierName` dans ln/postfach.js. Aucun id technique à l'écran. Ordre : Baustelle → A-Nr → pièce → Herkunft → « Papier-LN vom <Datum> ». Le banc aud-d08-402-…-papier.test.js épingle ce libellé.
- **Mesuré sur 726322 (sonde, données du banc).**
  - Semaine non lue, clé an : liste vide ✔.
  - Kasten disparu : le dépôt reste « ohne Zuordnung » ✔, nommé « Papier-LN vom 06.10.2026 », plus de « kl:…|0#0 » à l'écran ✔.
  - Papier-LN avec pièce : « TEST-COCKPIT-papier.pdf ».
- **Recommandation : ABANDONNER (78 et 79).** Le défaut mesuré (la clé interne à l'écran, le Kompass ≠ le Postfach) est absorbé par c02b1ae929 et f8145e19ca. Les rouges qui restent portent uniquement sur le LIBELLÉ, et la prod a tranché plus tard, par l'audit du 04.11, un autre libellé épinglé par banc.
  - Question annexe pour M3, sans lot : un scan CLASSIQUE orphelin s'appelle « Papier-LN vom … » alors que ce n'est pas du papier. Si M3 veut « Woche <tag> · <fichier> » pour ce cas seul, c'est un lot neuf de texte, sans clé, qui ne réécrit pas ce banc.

## n°81 — fix/w1b-ma-projektion @80fbf9a7f5 (bancs w1b-ma-projektion-pglite + w1b-spiegel-konto, 16 essais)
- **Ce que le banc exige.** La session MA lit state:conf2 / conf / ist / unterkunft pour elle seule : chez les collègues, les seuls champs « Tür », Sakra pour l'équipe de SA Schicht, l'Unterkunft sans argent. La Dispo lit tout. Écrire à travers la projection ne perd aucune cellule des autres. Le tout via la migration 20261031099800 et spiegelKonto.js.
- **Remplaçant en prod : OUI.**
  - d304cf10e5 (06.11, droits-fuites B1, migration 20261106120000_droits_fuites_b1_ma_eigene_zeilen) : parts MA de ist, conf, conf2, wa, durchfuehrung, verf, qualis. Sakra = les cellules de SA Schicht. Écriture fondue par app_state_ma_einblenden (une entrée invisible reste telle quelle). Fail-closed. Homonymes par maId.
  - 9cec249928 (06.11, kv-droits, 20261108100000_kv_droits_projektionen) : la projection state:unterkunft (app_state_ma_unterkunft_sicht), « décidée et jamais faite » jusque-là.
- **Pourquoi le banc reste rouge (7/16).** Il compte la migration 099800 par son nom, et ses formes à elle (champs « Tür », Spiegel-Konto). La prod a pris d'autres formes, posées et relues en trois tours.
- **Recommandation : ABANDONNER.** C'est dépassé : les quatre clés sont projetées en prod, par deux lots plus récents et plus larges. Rejouer 099800 doublerait les projections et toucherait la clé `state:conf2`, ce qui exige l'avis de M6.
  - S'il reste un écart précis (les champs « Tür » visibles des collègues, ou la sortie du Spiegel avec le compte, w1b-spiegel-konto), il demande d'abord une mesure sur la prod (PGlite, comptes MA). Ce serait un lot neuf ; ce banc n'est pas à réécrire.
