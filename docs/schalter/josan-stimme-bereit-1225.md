# `josan:stimme_bereit_1225` — Wily est déjà prêt : plus rien à télécharger

**Clé** : `read_from["josan:stimme_bereit_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. N'a d'effet qu'avec `josan:stimme_geraet_1224` (oreille), `josan:wily_stimme_1224` (voix), `josan:stimme_zweit_1224` (écoute précise, ordinateur).

**Pourquoi** : le Chef, 25.12., 17:02 : « Normalement je ne devrais pas avoir besoin de télécharger quelque chose. Il doit déjà être prêt. »

| Avant | AN |
|---|---|
| Boutons « Wilys Stimme laden, 34 MB », « Genaues Hören für lange Sätze laden » ; « Sprache wird geladen … 34 % » au premier appui | aucun bouton, aucun pourcentage |
| Rien n'est là tant que la personne n'a pas demandé | 12 s après l'ouverture, avec un compte : l'oreille (47 Mo, langue de la personne), puis la voix (34 + 19 Mo), puis, sur ordinateur, l'écoute précise (267 Mo) |
| Ce qui est dit pendant le premier chargement est perdu, sauf la dernière phrase | la personne parle tout de suite (« Ich höre zu »), le son attend sur l'appareil et s'écoute dès que l'oreille est là ; après 2 s de silence le micro se ferme (« Gehört. Wily antwortet gleich … ») |

**L'app passe devant** : une seule chose à la fois, par petits bouts. Tout s'arrête pendant qu'un écran lit (et 0,8 s après), sans réseau, sur une liaison faible (3G ou moins, ou moins de 100 Ko/s mesurés : une minute de pause). Une coupure reprend au même octet. Avec « Daten sparen » : rien ne vient seul. En 4G/5G : oui. Deux fenêtres ouvertes : une seule charge.
Si la personne appuie sur le micro avant la fin, l'oreille se charge à pleine vitesse. La voix du téléphone parle jusqu'à ce que celle de Wily soit là.

**Rien ne sort de l'appareil** : ces fichiers viennent de notre serveur, le son reste ici.

Pas prouvé : un vrai téléphone, un vrai réseau faible. L'iPhone ne dit pas « Daten sparen » : là, le chargement a lieu. Sans oreille et sans réseau, la phrase ne peut pas être écoutée ; l'écran le dit.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_bereit_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/bereit-1225.test.js`.

**Empfehlung: an**
