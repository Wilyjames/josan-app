# W2-offenbach-mail-rouges-pret 08de82131f (avec deux questions)

Branche **`m40w2/offenbach-mail-rouges-1206` @ 08de82131f** : 4 commits M40-W2 sur la tête de la mission 4, de52c7ee13. Poussée, sans PR.
- Seuls deux fichiers de bancs changent. Aucun code applicatif, aucune migration, aucun changement de l'edge.
- **Les 5 rouges sont verts** (12/12 sur les deux fichiers), en UTC et en Berlin.
- kontrollen : rc 0. eslint : 0.

## Constat : les 4 défauts sont déjà corrigés par M10-C5, chacun sous sa clé (04.12)
| défaut | clé de C5 | type | fiche | AUS = hier, prouvé par |
|---|---|---|---|---|
| D-C3-5 | `ln:mail_nummer_pflicht_1204` | serveur (edge ln-mail) | `ln-mail-nummer-pflicht-1204.md` | `offenbach-mail-1204-c5-antworten-pglite` |
| D-C3-6 | `ln:mail_baustelle_1204` | serveur (edge) | `ln-mail-baustelle-1204.md` | idem |
| D-C3-8 (2 cas) | `ln:versand_spur_1204` | client | `ln-versand-spur-1204.md` | `ln-versand-spur-1204-aus` (md5) |
| D-C3-10 | `ln:mail_verlauf_1204` | serveur, migration **20261204202010** (`ln_mail_verlauf_eintragen`, déjà dans la chaîne de prod) | `ln-mail-verlauf-1204.md` | `c5-antworten` |

Comme pour la mission 4, **chaque cas pose la clé de sa correction**. Les assertions ne changent pas. Un commit par défaut : D-C3-5 d1e4ff5444, D-C3-6 1273f7a693, D-C3-10 ee81e65a89, D-C3-8 08de82131f.

Pour D-C3-6, D-C3-8 et D-C3-10, la correction de C5 fait **ce que tu as décidé** :
- D-C3-6 : la variable vide emporte ses séparateurs, « (G…) ».
- D-C3-8 : sous chaque envoi, « von <adresse> · Message-ID <…> ».
- D-C3-10 : une ligne au Verlauf de l'app (domaine ln, `ln_mail_versendet`, avec les ids, le nombre de LN et de destinataires et le message-id, jamais une adresse), plus un pas au Verlauf de chaque document LN.

## Question 1 : l'état de ces 4 clés en prod
Je ne peux pas lire la prod. Ta carte de 15:20Z ne nommait que les trois clés de la mission 4. Si ces 4 clés sont **AN** en prod, ces défauts sont corrigés pour les utilisateurs et la mission 5 est finie. Si une clé est **AUS**, c'est à toi de l'allumer.
- Les clés serveur demandent l'**edge `ln-mail` déployée** avec le code C5 : `kern.js`, `index.ts`, `lnMailRegeln1204.js`. L'edge garde `--no-verify-jwt`.
- Je n'ai rien changé à l'edge.

## Question 2 : D-C3-5, C5 contredit ta décision
- **Fiche C5** (réponse de la propriétaire du 04.12) : sous la clé, **refus de l'envoi** d'un LN sans numéro. Message à l'écran, `{ ok:false, grund:"ohne_nummer" }`, et cloche au LN-Management.
- **Ta décision de ce soir :** « on n'interdit pas l'envoi ; l'écran avertit avant l'envoi que l'objet partira sans [LN …] ».
- Le banc de défaut accepte les deux formes : refus dit, OU numéro présent. Avec la clé C5, il est donc vert **par le refus**.
- **Si tu maintiens « avertir sans interdire »**, il faut :
  - un avertissement à l'écran avant « Jetzt versenden » ou « Erneut senden », sous une clé client neuve livrée AUS ;
  - et **ne pas** allumer `ln:mail_nummer_pflicht_1204`.

  Le banc de défaut devra alors être réécrit pour cette porte : un envoi sans numéro, précédé de l'avertissement. Je ne l'ai pas fait sans ton accord, puisque la propriétaire avait répondu « REFUSER » le 04.12.

Pas de lot complet ni de D70 : seuls deux fichiers de bancs changent, sans code applicatif. Garde-fous : aucun refus.
