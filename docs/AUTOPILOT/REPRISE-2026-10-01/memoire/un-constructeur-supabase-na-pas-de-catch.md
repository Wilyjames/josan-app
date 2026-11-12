---
name: un-constructeur-supabase-na-pas-de-catch
description: "24.09 : `.catch()` sur un supabase.rpc() leve TOUJOURS ; la cascade Baustelle supprimait vraiment puis s enregistrait en echec, et rejouait a chaque page. Le faux serveur du banc etait plus genereux que le vrai."
metadata:
  type: project
---

**Corrige et pousse le 24.09.2026, commit `36276e33`, banc n°447.**

`supabase.rpc(...)` et `supabase.from(...)` NE RENDENT PAS une promesse. Ils
rendent un `PostgrestFilterBuilder` : un THENABLE, qui porte `then` et rien
d autre. Mesure sur @supabase/postgrest-js 2.110.2 (faite par la fenetre Gate
Sweep) : Builder, FilterBuilder et TransformBuilder ont `then`, ni `catch` ni
`finally`. Ecrire `.catch(...)` dessus leve donc
« rpc(...).catch is not a function » **a chaque execution**, jamais seulement
quand le serveur refuse. La forme juste est `try { await … } catch` : `await`
sur un constructeur ne jette pas pour un refus du serveur, il rend
`{ data, error }` ; il ne jette que pour le reseau.

**CE QUE CA A COUTE.** La ligne fautive etait la DERNIERE du chemin nominal de
la branche « tables » de `baustelleCascade.js` : ouvrir le passage, supprimer
chantier par chantier, refermer. Les suppressions avaient donc REELLEMENT eu
lieu quand la ligne jetait. Le `catch` de la cascade concluait alors « je n ai
pas pu regarder » : `tabellenZeilen = null`, branche marquee TOMBEE, passage
jamais referme, Verlauf prive du mot plein. Une suppression complete
s enregistrait en echec, son compte perdu. Et `OfflineLeiste` reprend les
cascades interrompues a CHAQUE montage : trois reprises en six secondes,
mesurees en production.

**LE SECOND SILENCE, par-dessus.** Le `catch` posait une marque de divergence
avec le geste « baustelle_kaskade ». `divergenz_marken` porte depuis la
migration k2 du 12.09 un `check (geste in ('werksreset','wiederherstellung',
'kaskade','demo','manuell'))`. L insertion mourait sur 23514, que PostgREST
rend en **400**, et ce refus etait avale par un catch volontaire (« la marque
est un appui »). C est le 400 signale sans explication depuis le 17.09 :
[[divergenz-marke-que-personne-ne-montre]] disait deja que le serveur etait
sain — il l etait, le mot etait faux.

**POURQUOI AUCUN BANC NE L AVAIT VU — la lecon qui vaut au-dela de ce cas.**
Le banc n°446 fabrique un faux serveur dont le `rpc` est une fonction `async`.
Une `async` rend une VRAIE promesse, qui a un `catch`. **Le faux etait plus
genereux que le vrai**, donc le piege etait invisible au banc et certain a
l ecran. Un double doit etre aussi AVARE que l original, et le n°447 le
verifie explicitement (`k.catch` et `k.finally` valent `undefined`).

**How to apply:**
- Jamais `.catch` ni `.finally` accroche a `.rpc(...)` / `.from(...)`. Le banc
  n°447 balaie `src/` en equilibrant les parentheses depuis chaque `.catch`,
  ce qui distingue sans effort le `import(...).catch` parfaitement legal.
- Quand on simule une bibliotheque, copier ce qu elle REFUSE, pas seulement ce
  qu elle offre. Voir [[banc-nest-pas-navigateur]].
- Un balayage de source lit les COMMENTAIRES comme du code : mon premier
  controle accusait le fichier repare parce que mon propre commentaire citait
  « rpc(...).catch is not a function ». Neutraliser les commentaires par des
  espaces de meme longueur, traverser les chaines sans les effacer (sinon un
  `//` d adresse passe pour un commentaire). Meme famille que le datev-summe
  du 17.09.
- Un code HTTP n accuse personne : il a fallu une sonde authentifiee lisant le
  CORPS de la reponse et la PILE de l appelant. Le mouchard est un
  `page.evaluateOnNewDocument` qui enveloppe `fetch`, plus un `page.on(
  "response")` qui lit `rep.text()`. Sonde gardee :
  `scripts/v10/schirm/proben/divergenz-400-sagt-seinen-grund.schirm.mjs`.
Lie : [[un-verdict-ne-parle-pas-au-nom-de-l-app]], [[garde-fou-cache-manque]],
[[declencheur-manquant]], [[sonde-authentifiee-profil-couloir]].

**EN PRODUCTION LE 24.09 a 02h02** (staging 02:01:28, production 02:02:49),
commit `a7a8870b` qui contient `36276e33`, paquet `index-BAchmxbJ.js`, bascule
portee par la fenetre Gate Sweep. Verification independante par le contenu :
trois lectures concordantes sur josan-cockpit.de, www et le staging ; le
morceau `baustelleCascade-D5lAnjTT.js` est IDENTIQUE OCTET POUR OCTET entre
staging et production (27 632 octets) ; il porte `p_geste:`kaskade`` une fois
et « baustelle_kaskade » zero fois. Ses quatre `.catch` restants sont tous
legitimes : deux sur `import(...)`, deux sur `zweigErledigt` /
`zweigGescheitert`, qui sont des fonctions `async`, donc de vraies promesses.

PIEGE DE VERIFICATION rencontre ici meme : mon premier motif cherchait
`p_geste:"kaskade"` avec des guillemets DROITS et rendait zero, ce qui se
lisait comme « le correctif n est pas en ligne ». Le paquet minifie par
rolldown ecrit ses chaines avec des ACCENTS GRAVES. Un temoin de contenu se
cherche sur la forme MINIFIEE, jamais sur la forme du source.
Lie : [[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]].

**LA SUITE, 24.09 vers 13h40 — LE CORRECTIF EST PROUVE PAR L EFFET, et il
reste UNE intention a fermer a la main.** le propriétaire a ouvert la production avec
le compte administrateur ; la fenetre Gate Sweep a relu `state:kaskade_journal`
en SQL, toutes les 30 a 60 s de 11:37 a 11:41 UTC.

TROIS intentions se sont FERMEES, 6 branches sur 6, `fehler` vide :
`test-lohn-doppelfunktion-lohn` (22 essais avant), `test-einsatzsperren-
nachweisdokumentation` (48), `test-einsatzsperren-zweitfunktion` (47). Les
dizaines d essais sont la trace du rejeu a chaque chargement : chacun mourait
sur `.catch`.

**LE TEMOIN POSITIF LE PLUS PROPRE** : a 11:40, DEUX intentions NEUVES sont
nees sur les memes chantiers et se sont fermees AUSSITOT, `versuche=1`, 6/6.
Un geste frais va desormais au bout du premier coup. C est la preuve par
l effet, pas par la lecture du paquet.

**RESTE OUVERTE, et elle ne se fermera pas seule** : `baustelle_geloescht:
alles`, `ziele` vide, 5 branches sur 6, la branche `tabellen` tombee le 17.09
sur l ancien « t.rpc(...).catch is not a function », `versuche=4`, plus rejouee
depuis. Ne jamais dire « tout est ferme » : c est TROIS SUR QUATRE.

**Un defaut voisin, trouve au passage par la fenetre Gate Sweep** : les echecs
de 06:56 disaient « permission denied for function baustellen_loeschlauf_
oeffnen », alors que `authenticated` A ce droit en production (ACL relue, md5
identique au staging ; seul `anon` ne l a pas). La reprise appelait donc la
fonction AVANT que la session soit attachee au client Supabase : une COURSE AU
CHARGEMENT, pas un droit manquant. Un « permission denied » au demarrage se
lit d abord comme une course, pas comme une ACL.

Et une derive a surveiller : `baustellen_loeschlauf_schreiben` n a pas le meme
md5 en production (5608dffb) qu au staging (dbaa97ea) ; les deux autres
fonctions du lot sont identiques.
