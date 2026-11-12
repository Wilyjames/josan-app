---
name: zwei-welten-duerfen-nicht-auseinanderlaufen
description: "ORDRE de le propriétaire du 24.09 : « ca ne doit plus diverger ». Production et staging partagent UN build ; npm run deploy ne publie que la production, et la commande courte a été prise. Coût mesuré : trois heures de campagne (399 verdicts) jouées contre le paquet périmé. Porte posée : 1b45ffba + 72302c5d, banc n°459."
metadata:
  node_type: memory
  type: feedback
  originSessionId: d1678267-1496-49d3-9ff0-e83c928c7f91
  modified: 2026-09-24T14:00:42.910Z
---

Le 24.09 à 14 h 12 la production servait `index-B1m_uECL.js` et à 15 h 46 le
staging servait encore `index-CHFQuPkj.js`, un paquet de plusieurs heures plus
ancien. Depuis le 10.09 un SEUL build sert pourtant les deux mondes : le même
`dist` part vers les deux Workers et l'application choisit sa base au nom
d'hôte. La cause n'est donc pas technique, elle est ergonomique. Deux commandes
vivent côte à côte, `npm run deploy` qui ne publie QUE la production et
`npm run deploy:beide` qui publie les deux, et la courte finit par être prise.
Ordre de le propriétaire, verbatim : **« ca ne doit plus diverger »**.

**Why:** un staging en retard ne ment pas seulement sur lui-même, il ment sur
toutes les preuves qu'on y prend. Coût mesuré le jour même : la fenêtre
Seitenabdeckung a poussé les registres du tour 10 (9e508e6a) avec, dans son
propre titre, « paquet index-CHFQuPkj.js » — trois heures de campagne et 399
verdicts sur 469 joués contre un code que la production ne servait plus.
Personne ne s'en était aperçu, parce que rien ne rapprochait les deux mondes.

**How to apply:** la porte est posée dans `scripts/deploy-guard.mjs`, cible
`produktion` seulement, et elle refuse sur un FAIT, jamais sur une intention
déclarée (un drapeau qu'un script se passe à lui-même se recopie sans
réfléchir). Deux chemins mènent à « oui » : un témoin local frais qui nomme CE
build, ou trois lectures concordantes prouvant que le staging sert déjà ce
paquet. Une seule sortie, `--nur-produktion "<motif>"`, motif obligatoire,
affiché et journalisé. `npm run deploy` n'a PAS été supprimé — un script qu'on
retire revient par copier-coller — il reste et il bute.

**Les pièges, tous mesurés le 24.09 :**
- le bord de Cloudflare met plusieurs MINUTES à converger, donc une lecture en
  direct juste après une bascule légitime du staging montre encore l'ancien
  paquet ; sans témoin local, la porte refuserait exactement le bon geste, et
  les trois lectures (douze secondes) n'y changeraient rien ;
- le témoin s'écrit APRÈS que wrangler a rendu la main, jamais avant, sinon un
  wrangler qui tombe laisse une preuve qui ment ; il vit à la racine et non
  dans `dist/`, qui est refait à chaque build ;
- le témoin vaut trente minutes : staging, puis suite complète, puis
  production dépasse la limite et la porte refuse à raison. La suite se joue
  AVANT la première publication, pas entre les deux ;
- **le piège de l'opérateur, évité le jour même :** la chaîne écrit le témoin,
  pas la porte. Qui joue les étapes À LA MAIN (build, garde staging, wrangler
  staging, garde produktion) saute `node scripts/deploy-zeuge.mjs` et reçoit un
  refus parfaitement fantôme, puisque le bord n'a pas convergé en douze
  secondes. Soit `npm run deploy:beide` entier, soit le témoin lancé à la main
  juste après le wrangler du staging ;
- le journal du motif est écrit avant le wrangler de production, donc il
  enregistre une INTENTION et le dit — on ne fabrique pas une certitude qu'un
  second geste, tapé à la main, ne viendra peut-être jamais confirmer.

L'adresse réelle du staging est `https://josan-app-staging.josan-cockpit.workers.dev`.
`staging.josan-cockpit.de` ne se résout pas : le Worker de staging n'a AUCUNE
route sur ce domaine, et s'en servir dans un contrôle donne un refus fantôme.

Décision pure et testable dans `scripts/lib/divergenz.mjs`, 14 essais au banc
n°459. Voir [[correctif-non-deploye]], [[staging-pas-abbildung]],
[[apres-un-deploiement-rien-ne-dit-vrai-tout-de-suite]] et
[[tout-en-fonction-de-la-ram]].

**FIN DE LA DIVERGENCE, mesurée :** staging à 16 h 12 min 21 s, production à
16 h 14 min 27 s, les deux sur `index-B3JW7-Cp.js` (8fd3f022, porté par la
fenêtre Repair avec `deploy:beide`). Elle aura duré de 14 h 12 à 16 h 14. La
preuve ne s'arrête pas au nom du paquet : le morceau `nachweisPdf-Du_2imrb.js`
téléchargé depuis les DEUX mondes est identique octet pour octet. C'est la
vérification à refaire à chaque bascule, parce que deux mondes peuvent servir
le même NOM de paquet sans servir le même code si l'un des deux Workers a été
publié depuis un autre dist.

**ET UN SECOND DÉFAUT DE MA PORTE, trouvé par Repair (ffe36853) :** beaucoup de
chaînes jouaient la garde `produktion` DÈS LA CONSTRUCTION, comme pré-contrôle
du dist (adresses, clefs, aiguillage). En greffant au même endroit un contrôle
d'ÉTAT DU MONDE, je rendais ce pré-contrôle impossible : il refusait toujours,
puisqu'à cet instant il n'existe ni témoin ni staging à jour. `--nur-bau` joue
désormais les contrôles du paquet SANS juger les mondes, et il le DIT, pour que
son vert ne se lise pas comme une autorisation de publier. La leçon générale :
avant de greffer une garde sur un outil existant, faire le tour des usages
légitimes qu'il avait déjà — une garde qui rougit par construction finit
contournée, ou pire, elle apprend à tous que son rouge ne veut rien dire.

**LA PORTE A ÉTÉ JOUÉE CONTRE LE MONDE RÉEL (24.09, 17 h 39), pas seulement au
banc.** Recette, reproductible et sans rien publier : fabriquer un `dist/` en
téléchargeant les morceaux que la production sert (index.html + le paquet
principal + ce qu'il nomme, sept fichiers suffisent pour les deux adresses et
les deux clefs), puis lancer la porte avec `cwd` sur ce faux dist. Cinq états
vérifiés : (1) dist égal à ce que le staging sert → PASSE par les trois
lectures concordantes, le chemin que le témoin ne couvre pas ; (2) le même
dist renommé `index-Zz…` , donc jamais reçu par le staging → REFUSE, code 1,
message nommant les deux paquets ; (3) `--nur-bau` → passe en disant qu'il n'a
pas jugé les mondes ; (4) `--nur-produktion "motif"` → passe et écrit la ligne
de journal, marquée « intention, avant wrangler » ; (5) cible `staging` →
inchangée. Piège de l'essai lui-même : un dist fabriqué à partir du paquet EN
LIGNE porte le nom déjà servi, donc la porte a RAISON de le laisser passer —
mes deux premières attentes étaient fausses, pas la porte.
