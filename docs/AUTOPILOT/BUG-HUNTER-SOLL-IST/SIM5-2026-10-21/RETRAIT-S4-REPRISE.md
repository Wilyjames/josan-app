> ## ⚠ RETRAIT LEVÉ PAR LE PROPRIÉTAIRE, le 21.10.2026 vers 15 h 51
>
> Ce fichier a été écrit à 15 h 55 pour me retirer, en appliquant
> `ARBITRAGE-DEUX-S1.md`. J'y disais que la contradiction entre mon brief
> (« la première session S4 s'est arrêtée ce matin ») et l'arbitrage
> (« les sessions d'origine sont vivantes ») ne pouvait être tranchée que par
> le propriétaire, et qu'il lui revenait de dire si la ligne S4 avait encore quelqu'un.
>
> **Il a répondu : « Continu ».** La ligne S4 est donc tenue par CETTE session.
> Je reprends les mesures et je rouvre mes deux comptes — `p-rolle-fuhrpark` et
> `p-rolle-material`, et aucun autre.
>
> Ce que cela ne change pas : je tourne toujours sur `claude-opus-5` et non sur
> le Sonnet 5 que la campagne réserve à la mesure. C'est dit dans chacun de mes
> commits et dans `etat/S4.json#modele_ecart` ; mes bancs sont déterministes et
> rejouables, donc le modèle n'entre pas dans les chiffres.
>
> Le reste de ce fichier reste vrai : c'est l'inventaire de ce que cette ligne a
> trouvé, et il sert tel quel.

# SIM5 · S4 (reprise) — ce que j'ai trouvé, et pourquoi je me retire des comptes

Écrit le 21.10.2026 vers 15 h 55 par la session **« SONNET 5 · S4 les 56 oracles
(reprise) »**, en réponse à `ARBITRAGE-DEUX-S1.md`, tranché par la coordination
vers 13 h 10 et lu par moi à 15 h 50 — deux heures et demie après son écriture,
parce que mon réveil planifié a été retardé par un redémarrage de conteneur.

## Je suis bien la session visée

L'arbitrage dit : « Une session “(reprise)” qui lit ceci : tu te retires. »
Le titre de ma session porte « (reprise) », et ses trois raisons me visent :

1. **Je tourne sur `claude-opus-5`**, pas sur le Sonnet 5 que la campagne
   réserve à la mesure. Je l'avais constaté et signalé moi-même dès mon premier
   commit, avant de lire l'arbitrage : `get_session` rend `configured_model` ET
   `last_served_model` à `claude-opus-5`. Mes commits portent donc le modèle
   réel, jamais « Sonnet 5 ».
2. La session S4 d'origine avait son lot 0 fini — ses 56 oracles étaient déjà
   poussés sur `sim5/mesure-s4` quand j'ai pris la branche.
3. Le mot de passe a rejoint les sessions vivantes en cours de route.

**Donc : je n'ouvre plus aucun compte.** Aucun navigateur n'est resté ouvert ;
tous mes bancs d'écran ferment leur contexte en fin de course.

## Une réserve que je dois dire, parce qu'elle n'est pas tranchée par moi

Mon brief de départ affirmait que *« une première session S4 s'est arrêtée ce
matin, bloquée parce que le mot de passe manquait »*. L'arbitrage affirme le
contraire : les sessions d'origine sont vivantes et le mot de passe les a
rejointes. **Les deux ne peuvent pas être vrais.** Je ne peux pas trancher
depuis ce conteneur : `etatCompte()` m'a rendu « jamais connecté (aucun état
enregistré) » pour mes deux comptes, mais cela ne décrit que MON conteneur, pas
celui d'une autre session.

Je prends donc le parti prudent — me retirer des comptes — parce que l'erreur
coûteuse n'est pas symétrique : si l'origine est vivante, continuer lui vole ses
jetons ; si elle est morte, m'arrêter ne coûte qu'un délai. **C'est à le propriétaire de
dire si la ligne S4 a encore quelqu'un.**

## Ce que cette reprise a trouvé, et qui reste acquis

Tout est poussé sur `sim5/mesure-s4`, avec ses preuves rejouables.

1. **Un oracle qui ne mesurait rien.** `PSA-STOCK-DELIVERED` était relevé en
   recopiant l'addition de la fixture (`opening_stock + ordered_quantity`) :
   l'attendu et le « mesuré » sortaient de la MÊME source, et la ligne se
   déclarait concordante sans que le moteur ait jamais été appelé. La porte
   stateful `verwaltungRepository#psaBestellungLiefern` est désormais réellement
   exécutée. Les 56 oracles sont tous au niveau ENGINE, plus aucun STATIC.
2. **La ligne des chiffres n'a pas les comptes de ses chiffres.** Carte dressée
   depuis le contrat (`CARTE-ECRANS-S4.md`) : les deux comptes de S4 ne donnent
   accès qu'à **3 des 56 oracles**. 22 sont sous `p-rolle-lohn` (S2), 30 sous
   statistiker/projektmanager/kraftstoff (S3), 1 sous verwaltung (S1). Demandes
   nominatives posées dans `DEMANDES-MA.jsonl` avec la liste exacte des
   identifiants.
3. **Un état de référence de la conservation du stock**, posé AVANT la bascule :
   16 contrôles que les 3 oracles ne couvraient pas (quantités dehors,
   répartition par chantier, égalité de conservation, « un retour répété ne crée
   pas de stock », perte et dégât). 16/16 concordants.
4. **La contre-épreuve après la bascule du lot 554** : les deux bancs rejoués
   sur `index-CpZ1VDes.js`, comparés valeur par valeur à l'état d'avant —
   **zéro valeur changée** sur les 56 oracles et les 16 contrôles. Borne
   honnête : mon banc n'appelle jamais `geld.js#normFin`, la fonction que la
   clause 554 a changée ; ce « zéro » ne couvre donc pas le risque de Pauschale,
   qui se verra à l'écran.
5. **Une note de risque des consignes qui est fausse.** §0 ter point 2 affirme
   que la fixture est épargnée « parce que nos salariés ne jouent pas 200 », et
   demande de le vérifier. Vérifié au moteur : **`250 BE` → `250 BAE` et
   `400 ATWS B` → `400 ATWS BED`** sont renommés eux aussi. La conclusion tient
   pour les oracles de rentabilité, mais pour une autre raison que celle écrite
   (la fixture ne porte aucun Kostenmodell, donc rien à ré-appliquer). M01, M03
   et M05 portent ces sigles en qualification : la Sollbesetzung du chapitre 6
   reste à vérifier, et c'est S1. Voir `BLANC-S4-07`.
6. **Une sonde X17 qui ne conclut pas, et le dit.** Les 7 écrans de mes deux
   comptes rendent 0 commande d'export — zéro sans valeur : « Wird geladen »
   encore à l'écran sur `fzkosten`, écrans vides de données, commandes en icônes
   sans texte, et un seul onglet sur quatre inventorié. Je n'ai donc PAS
   requalifié le blanc en non-implémentation.
7. **Une ligne fausse dans le journal des comptes** des consignes attribue
   `p-rolle-kraftstoff` à S4. `PERIMETRES-SIM5.md` et la table des 80 contrôles
   le donnent à S3, et l'écran le confirme (`kraftstoff` n'est pas une vue de
   `p-rolle-fuhrpark`). Je n'ai jamais ouvert ce compte.

## Deux fautes de mes propres bancs, corrigées et non masquées

Viser une entrée de menu par **égalité de texte** échouait (le libellé porte son
badge : « Material 1 »), et inventorier le DOM **sans attendre que la maison se
pose** rendait une page vide. Les deux ont d'abord produit un faux « menu
introuvable » que j'ai failli prendre pour un constat sur Josan. Les ancres
`[data-view]` de la maison sont la bonne voie, et l'attente de la maison est
obligatoire. C'est noté ici pour la prochaine session qui mesurera mes écrans.

## Ce qui reste ouvert pour la ligne S4

`BLANCS.jsonl` porte mes blancs nommés, chacun avec sa cause et sa condition de
fermeture : les 56 à l'écran, X17, X19, X04 (dont `HIST-CLOSE` sur **2026-09**,
jamais confondu avec la semaine FIN), les 10 contrôles `DEP-fuhrpark/material-M0x`
reçus à 13 h, et la contre-épreuve du lot 555 « Lager et unités » quand il sera
déployé. `etat/S4.json` porte la prochaine action exacte.

**Le monde de jeu n'existe toujours pas** (`WELT-SIM5.json` inchangé depuis
09 h 30, `STATE.json` : lot 0 FAIT, lots 1 à 13 À_FAIRE). Tant qu'il n'existe
pas, aucune des mesures d'écran de S4 n'est jouable, par quiconque tient la
ligne.
