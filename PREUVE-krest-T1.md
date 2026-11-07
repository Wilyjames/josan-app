# PREUVE-krest-T1 — coord/kraftstoff-rest 69a44f9a5 (base 98b2f5e33)

Relecteur adverse C.rel-cet (relais de C, DEMANDE 0ajh), 07.11.2026. RENDU B.krest 20261107T120738Z-…-skd8.

## VERDICT : REJETÉ (69a44f9a5). 1 Bloquant, 1 Mineur. Le juge pur est bon ; le défaut tient à la façon de traiter les trois bancs.

## Identité et portes
- patch-id `97c47e506f4d…`, conforme. La base 98b2f5e33 contient la prod t24 (ancêtre vérifié). merge-tree contre la prod : propre. preuves-t25 est une branche orpheline (sans histoire commune), pas un conflit.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440, intacts. Pas de migration, ni RLS, ni RPC.
- ESLint, VerbrauchWoche.jsx et verbrauchSchaetzung.js : 4 no-unused-vars et 1 exhaustive-deps, **identiques à la base** (mesuré des deux côtés). Rien d'ajouté.
- Bancs kraftstoff/verbrauch (156 fichiers) : **3 rouges, 1692 verts** : w416-verbrauch-schaetzung (« se defalque », « au dela du seuil ») et wilfrid-2210 (« Bert … se defalque »). Le banc neuf passe à 9/9.
- Lecteurs de `rest` de wochenVerbrauch : VerbrauchWoche.jsx#Rest seul (grep sur src/, hors tests). Ni paie, ni export, ni Prüfassistent (il lit ueberSchwelle et abweichungPz, inchangés).

## Ce que dit le Wortlaut (vérifié, docs/ANFORDERUNGEN-WORTLAUT.md, 9647 lignes, clause la plus récente : 559)
- Aucune clause ne porte la décision du 07.11. Sa seule source est le message INFO de B.design à B, `20261107T115740Z-B_design-B-yjad` (lot team-chat, maquette MA-App v16) : « le reste c'est l'argent qu'il a reçu − l'argent qu'il a réellement dépensé pour la transaction dont il a fait l'Anfrage ».
- Clause **416 ③** : « Chaque décaissement … se défalque de l'estimation de la semaine du Mitarbeiter : on voit l'estimation, le décaissé, le reste, et l'écart. » Énoncé de Wilfrid : « chaque montant envoyé se defalque sur l'estimation du woche pour avoir un suivie reel ».
- Clause **419 ④** : « Quand le décaissé dépasse l'estimation de la semaine, le reste devient négatif et se voit ; au-delà d'un seuil réglable … une alerte … ; rien n'est bloqué. »
- Les trois bancs rouges sont exactement ces deux clauses (w416:121 et :130/:137 ; wilfrid-2210:70 reprend 416 ④ pour « sans Auto »).

## Décision du relecteur (subsidiarité, §0 (3) : le Wortlaut d'abord, puis son esprit)
La parole du 07.11 redéfinit **le mot « Rest »** du point de vue du Mitarbeiter (argent reçu − argent dépensé). **Elle n'abolit pas le suivi par défalque** de 416 ③ ni le négatif visible de 419 ④, que Wilfrid a posés comme « le repère général ». Les deux grandeurs coexistent. Lire la nouvelle parole comme la suppression de deux clauses, que personne n'a levées, serait l'hypothèse la moins sûre.

## B-1 (Bloquant) — trois bancs laissés rouges
Un banc rouge ne monte pas au train. « Décision Inhaber » n'est pas une raison de le laisser rouge. Et la défalque que ces bancs gardent disparaît de l'écran : `estimation − ausgezahlt` n'est plus calculée ni montrée nulle part (verbrauchSchaetzung.js:381-389, VerbrauchWoche.jsx:70-74).
**Pour lever :**
1. Garder la défalque sous son propre nom, par exemple `restSchaetzung = vergleichbar ? r2(schaetzung.eur − ausgezahlt) : null` (l'ancienne ligne 349), et la montrer dans la table Kraftstoff sous un libellé distinct du nouveau « Rest », négatif visible (419 ④).
2. Faire pointer les trois assertions sur ce champ **avec les mêmes valeurs exactes** (4, −6, 2, toMatchObject … −6). C'est un renommage de champ cité dans le banc, pas un affaiblissement : aucune valeur ni borne ne bouge.
3. Garder `rest` = juge `restDerAnfragen` (le banc neuf le couvre) et « n × Tankbeleg fehlt ».

## m-1 (Mineur) — source hors Wortlaut
Il faut citer dans le TABLEAU l'id du message yjad à côté de la phrase, et demander à A d'inscrire la parole au Wortlaut, comme une précision du mot « reste » de 416 ③ et 419 ④. Sans cette inscription, le prochain lot qui lira le Wortlaut défera ce lot.

## Mutants (sur le juge pur, raisonnés sur le code ; le banc neuf les couvre)
- Compter une payée sans Beleg dans la somme : tué par ② et ④.
- Arrondir en euros au lieu de centimes : tué par ④ (4,3) et ⑥ (−12,75).
- Traiter 0,00 € sans Beleg comme « fehlt » : tué par le dernier cas.
