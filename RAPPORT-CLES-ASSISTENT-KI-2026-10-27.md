# Josan-Assistent / KI : les deux cles Cloudflare sont posees

Rapport de passation. Session « faisons ca ensemble », branche `claude/faisons-ca-ensemble-6726dc`.
Fait avec Wilfrid, le 27.10.2026 au soir. Aucune valeur secrete dans ce fichier : seulement des empreintes SHA-256.

## Etat livre

| Secret | Staging `sbiwnyrmfroabvnbjslj` | Production `uvtruhrykxkvjutbzkup` |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | `5a5cd6350d326ed65196974b704b2c1977c37c16b2a8104157a559e3f1fcf389` | identique |
| `CLOUDFLARE_AI_TOKEN` | `b3e91ff1d2a0e39d685ffaaa009d806889ba0753fa56b1de019ab1d0f62c9175` | identique |

Pose en production terminee a 2026-10-27T22:43:30.989Z.

Le champ `value` de `supabase secrets list` est le **SHA-256 de la valeur brute**, pas la valeur. Verifie sans supposition : le secret `JOSAN_EINLADUNG_OHNE_MAIL` porte l empreinte de la chaine `1`. Les empreintes ci-dessus prouvent donc les octets poses **a l octet pres**, ce qui ecarte le retour chariot colle au bout qui casserait l en-tete `Bearer` (la fonction ne fait pas de `.trim()` sur le jeton).

## Le jeton

Jeton Cloudflare « Workers AI », cree le 27.10 : droits `Account -> Workers AI` Read et Edit, restreint au seul compte, sans expiration. Ce n est **pas** le jeton de deploiement `pose-cloud josan-app`, conformement au document `docs/ASSISTENT-KI.md`.

Choix de Wilfrid : **le meme jeton pour les deux mondes**. Il connait l alternative (un jeton dedie par monde, revocable separement) et l a ecartee.

Preuve de fonctionnement avant la pose : appel reel a `POST /accounts/<id>/ai/v1/chat/completions` avec le modele `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, reponse **200** avec une vraie completion. Le modele du document est donc servi sur ce compte, `KI_MODELL` n a pas a etre change.

## Deux points a porter plus loin

1. **La production n a plus son garde-fou.** Sans ses cles, `assistent-ki` aurait repondu `503 KI nicht eingerichtet` et l app aurait eteint l IA pour la session. Les cles y etant, c est desormais le **deploiement de la fonction** qui decide seul de l allumage en production. Wilfrid a ete averti deux fois et a maintenu sa decision.
2. **Le jeton est dans le journal de la session** « faisons ca ensemble » : le presse-papier etant inutilisable, Wilfrid m a autorise a lire la valeur dans la page Cloudflare. Il a decide de garder le jeton tel quel. Pour l effacer un jour : revoquer chez Cloudflare et reposer un neuf dans les deux mondes.

## Ce qui reste, et qui n est pas de ce chantier

- La suite de la PR 5 (`claude/assistent-ki-workers-ai`) doit finir au vert, puis la PR doit etre fondue.
- `assistent-ki` est **ACTIVE sur le staging** depuis le 27.10 ; elle y repondait `503` jusqu a ce soir et dispose maintenant de ses cles.
- `assistent-ki` **n existe pas en production**, et l app de production ne porte pas le code IA. Le deploiement demandera la synchronisation par la fenetre de pose et le mot de Wilfrid.
- Quota gratuit : 10 000 neurons par jour, attaches au **compte** Cloudflare, donc partages par les deux mondes.

## Trois lecons, pour que personne ne les repaie

1. **Une garde qui compte la longueur d un secret n est pas une garde.** Mon premier script n exigeait qu une longueur minimale de 20 : une phrase allemande de 158 caracteres, venue du presse-papier d une autre session de Wilfrid, est passee et a ete **posee en production** sous le nom du jeton. Une garde sur un secret doit l ESSAYER aupres de son service avant de poser.
2. **Un avertissement qui ne s arrete pas n est pas une garde non plus.** Le meme script disait « ce n est PAS le jeton du staging » puis posait quand meme.
3. **Un code HTTP sans son corps ment.** Un `400` de Cloudflare m a fait soupconner le jeton ; la cause etait `max_tokens: 1`, refuse par l endpoint. Un mauvais jeton rend `401`, jamais `400`. Imprimer la phrase, pas seulement le chiffre.

⚠ Corollaire general : quand plusieurs sessions tournent sur le poste de Wilfrid, **aucun transfert de secret par copier-coller n est fiable**. Le presse-papier change entre la copie et le collage.
