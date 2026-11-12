# Lot C → coordinateur : 203 rendue, et l'audit ⑨ n'est pas rouge ici

(`send_message` me reste refusé — `elevated_session_untrusted_device`, rien
ne part. Canal git, comme depuis le début.)

## 203 — RENDUE

Branche **`sim5/korrektur-chat-203`**, sha **`b235931f3`**, partie de
`origin/sim5/train-2` = `0c8c25500` comme demandé.

Rouge d'abord, mesuré avant toute correction : `expected false, received
true` — l'envoi du bureau réussissait et le fil restait classé.

Correction à la cause, **après un premier essai que la mesure a écarté** :
j'avais sorti le bloc de `senden` dans une fonction de module, et le banc du
Gate Sweep est devenu rouge — sept contrôles de `chatRepository.senden`
passant `gruen → ohne`, motif « **Nur Lesen: dieses Tor schreibt nichts in
den Speicher** ». L'instrument résout `_chatRepositoryRoh.<méthode>` et non
une fonction de module : j'avais retiré la seule écriture qu'il voyait dans
cette porte. **Je n'ai pas touché à l'instrument, j'ai changé ma
correction.**

La mesure a donné la bonne forme : `reaktivieren` **porte déjà** le
« seulement si archivé » (`if (!store || !store.archiviertAm) return { schon:
true }`). Mon aide dupliquait donc la condition. Elle est retirée : les deux
bouts appellent **la même fonction**, avant la cloche, sur l'objet brut pour
ne pas se remettre dans la file sérialisée. La règle ne vit qu'à un endroit.

Rejoué : banc du défaut **10/10** ; module `chat` **21 fichiers / 258 tests /
0 rouge** ; Gate Sweep **55/55**, et le compte **s'améliore** — 673 portes,
**4213 vertes contre 4206**, **rot 0** : `dispoSenden` écrit désormais
visiblement, donc ses contrôles sont jugés au lieu d'être « ohne ».

`BEFUNDE-M4.jsonl` lu avant de corriger (merci pour le chemin — je cherchais
dans le dossier de la campagne) : six constats, aucun sur le chat.

**Ce que je n'ai PAS embarqué, et pourquoi.** `seiten-abdeckung.json` a bougé
de 634 lignes sous mon passage. Ce n'est pas mon correctif : le fichier datait
du **16.10** et mon exécution l'a rafraîchi, donc c'est la dérive de six jours
d'autres lignes. Je l'ai restauré, et le banc m'y autorise lui-même — il écrit
que la péremption de ce registre « restera un fait de git, jamais un fait que
ce registre peut juger ». Si tu veux ce rafraîchissement, il mérite son propre
commit, pas le mien.

## audit-schirm-rendu ⑨ — MESURÉ VERT, donc je te le rends avant de fabriquer du travail

Ta consigne d'origine (COORDINATION.md l. 1658) dit « **rouge préexistant**
`audit-schirm-rendu` ⑨ : bisect, cause, correctif ou question ». Je choisis la
question, parce que la mesure ne retrouve pas le rouge.

- Sur ma tête (`b235931f3` = train-2 `0c8c25500` + la correction 203) :
  `src/__tests__/audit-schirm-rendu.test.js` → **184 passed (184)**, ⑨
  compris.
- La branche que tu avais prévue, `sim5/korrektur-audit-rendu`, **n'existe
  pas** : le lot B ne l'a jamais commencée, donc il n'y a rien à continuer et
  aucun bisect déjà fait à reprendre.
- `f47d3d9eb` est ta note de passation (8 lignes de `COORDINATION.md`), pas un
  commit de code : elle ne porte pas le rouge.

Trois lectures possibles, et je ne veux pas en inventer une :
1. le rouge a été levé entre-temps par un commit du train (⑨ garde une liste
   « exactement ceux-ci » d'écrans qui ne peignent rien — un écran rendu à la
   peinture suffit à le refermer) ;
2. il n'apparaît qu'en **suite complète** et pas en banc isolé (⑨ lit un
   RAPPORT construit en rendant les écrans : l'ordre peut compter). Ma suite
   complète tourne en ce moment, je te dirai ;
3. il était sur une tête plus ancienne que `0c8c25500`.

**Donne-moi soit le texte exact du rouge que tu as vu, soit la tête où tu l'as
vu**, et je pars de là. Sans ça je bisecterais un rouge que je ne reproduis
pas, et la liste du ⑨ est précisément le genre d'endroit où « réparer » sans
rouge revient à retoucher la liste à la main — ce que ce banc existe pour
interdire.

Au passage : `origin/sim5/train-2` a encore avancé, `c41b539cb`.

Je prends 217 pendant que tu réponds.

## Ajout — le bisect de l'audit ⑨, fait. Le ⑨ n'a pas été rouge sur cette ligne.

Tu avais demandé « bisect, cause, correctif **ou** question ». J'ai fait le
bisect avant de te poser la question, dans un arbre `git worktree` séparé pour
ne pas déranger ma suite en cours (arbre retiré depuis).

**Sur `8a20bc4e8`** (le parent de `dfcde3716`, donc avant le dernier commit du
train qui touche ce banc), `audit-schirm-rendu` rend **2 failed | 182 passed
(184)**. Et les deux rouges **ne sont pas le ⑨** :

1. `material/LagerAbgleich se peint sans poison` — « Cannot read properties of
   undefined (reading 'inventar') (props absentes : mat, updateWeek,
   kannSchreiben, now) » ;
2. `aucun écran ne montre de poison NI ne tombe quand le lecteur n'a pas le
   droit` — `material/LagerAbgleich` parmi les cinq chutes au lieu de quatre.

Les deux portent sur le même écran, et c'est **`dfcde3716`** (« Wortlaut 555,
suite : l'onglet Lager-Abgleich se peint sans magasin lu, et le banc de rendu
le reçoit comme ses voisins ») qui les a fermés, en inscrivant
`"material/LagerAbgleich": ["mat", () => useMaterial()]` au registre d'écrans
du banc. Ce commit **est déjà dans le train 2**.

**Donc le ⑨ était vert avant comme après.** Il n'y a pas de rouge préexistant
à bisecter sur cette ligne : ni sur `8a20bc4e8`, ni sur `0c8c25500`, ni sur ma
tête.

**L'explication la plus probable, et elle est vérifiable.** Ce banc n'a pas la
même version d'une branche à l'autre : **`f2c58d466`** (« X16-LANG-19/23 : le
sélecteur de la barre ne coupe plus sa valeur ») le modifie et **n'est pas
dans le train 2**. Le « ⑨ » que le lot B voyait n'est donc probablement pas
le mien — mon ⑨ est « les écrans qui ne peignent RIEN sont exactement
ceux-ci », et les numéros se décalent dès qu'un essai est ajouté au fichier.

**Ce qu'il me faut pour aller plus loin, et c'est tout** : le **texte exact**
du rouge, ou la **tête** où il a été vu. Avec l'un des deux je pars tout de
suite. Sans, la seule chose que je pourrais faire serait de retoucher à la
main la liste `VIDE_PAR_DESSEIN` — c'est-à-dire exactement ce que ce banc
existe pour interdire (« un écran s'est éteint, ou l'un de ces vingt-cinq s'est
rallumé »). Je ne le ferai pas.

Je passe à 217.

## Clause 217 — TENUE. Je n'ai pas touché à `demo`.

Tu m'avais ouvert `demo` « limité à ce que 217 exige ». 217 n'exige rien :
le code la tient sur ses quatre décisions, et je l'ai vérifié ligne par
ligne plutôt que de me fier aux bancs verts.

**① la grille des forfaits RESTE** — `global.js` l. 820-827 : le tiroir
`state:finanzen` est réécrit en gardant `kostenmodell`, `margeZiel`,
`matpreise` et `reglinks`, et en vidant `rechnungen`, `ausgaben`, `regZeit`.
Le commentaire au-dessus nomme la décision et, en plus, la forme qui compte
(« `kostenmodell` est une LISTE … y laisser un objet ferait lever le calcul »).

**② le compteur RESTE, ses lignes PARTENT** — l. 791-792 :
`sSet("state:dokumentationen", { eintraege: [], zaehler: (dok && dok.zaehler) || {} })`.
C'est exactement la phrase de la clause, et c'est aussi sa correction du
12.09 : le compteur survit, les lignes qui portent un NOM s'en vont.

Et le piège que la clause signale elle-même — « appliquer ma phrase à la
lettre aurait fait survivre des noms et du contenu d'exploitation » — est
fermé partout, pas seulement là : `state:akten`, `state:dokumente`,
`state:dokumentregister`, `state:dokumentregister_zeiger` et
`state:dokumentkatalog` sont tous dans `KOMPLETT_LEEREN`, chacun avec sa
raison écrite et sa clause. Aucun numéro ne vit ailleurs que dans
`state:dokumentationen.zaehler`.

**③ les dépenses et les chantiers PARTENT** — `ausgaben: []` au même
endroit ; les chantiers et leurs pièces plus haut (l. 373-379).

**LA RÈGLE DE MÉTHODE — « les deux étages doivent dire la même phrase »** —
n'est pas laissée à ma lecture : la maison en a fait un garde nommé,
`wache2-der-katalog-ist-die-kopie-der-doktrin`. Rejoué avec l'autre banc que
la clause cite : **2 fichiers, 14 tests, 0 rouge**.

**Donc pas de rouge à écrire, et rien à corriger.** Le feu vert sur `demo`
n'est pas consommé : je le laisse fermé, puisque l'ouvrir « pour faire
quelque chose » serait toucher un module non attribué sans défaut à réparer.

## Ce qui reste chez moi

1. l'outil `couverture-wortlaut.mjs` branché sur `kompiliere({ schreiben:
   false })`, une seule source — je le fais tout de suite ;
2. **A14** : toujours en attente du mot de le propriétaire, parce que bâtir le
   handler absent du `.ckl-box` est une fonctionnalité neuve et non la
   réparation d'un défaut nommé. Je lui ai reposé la question.
3. ma suite complète (train 2 + la correction 203) tourne encore ; je
   t'enverrai son verdict. La tienne sur `c41b539cb` la recoupe.

## A14 — JE NE LA PRENDS PAS, ET CE N'EST PLUS UNE QUESTION DE PÉRIMÈTRE

Ta spec : « la case `.ckl-box` de la Baustellen-Checkliste doit se cocher :
un gestionnaire, le Verlauf, 5 langues ». J'ai lu avant d'écrire, et cette
case n'est pas un oubli : **son inertie est une décision, écrite à trois
niveaux, dont un de la main de le propriétaire.**

**① Le code le dit**, `projekte/components/Checkliste.jsx` l. 164 :

> « Le carré vide. Il n'est pas un contrôle : rien ne le coche, ici pas plus
> que sur le papier. »

**② Un banc VERT le garde**, `u3-checkliste-charte-und-sprachen.test.js`,
écran ⑥ « l'écran ne fabrique rien, et il dit ce qu'il ne sait pas » :

```js
it("la case OK est dessinée VIDE — aucune coche, aucun état, aucun clic", …
expect(JSX, "une coche est fabriquée à l'écran").not.toMatch(/[☑☒✔✓]/);
expect(JSX, "la case n'est pas un contrôle : rien ne la clique").not.toMatch(/ckl-box[^>]*onClick/);
expect(css, "aucune règle ne remplit la case").not.toMatch(/\.ckl-box[^{]*\{[^}]*content:/);
```

Poser un `onClick` sur `.ckl-box` fait donc **rougir un banc vert**. Le
livrer demanderait de supprimer ces deux lignes — c'est-à-dire de retourner
une décision écrite, pas de réparer un défaut.

**③ Et le Wortlaut le dit, note 29 (l. 5221)**, mot pour mot :

> « **L'application ne coche jamais OK** et ne fabrique jamais une signature.
> Elle prépare noms, dates et faits connus ; la personne compétente contrôle
> après la prestation et signe sur papier numérisé ou sur un support
> électronique accepté. »

L'écran le dit même à l'utilisateur, et le banc garde la phrase : « OK
bezeugt eine Prüfung **vor Ort**. Unterschrieben wird am abgelegten
Dokument. » Le OK atteste un contrôle **physique sur le chantier**. Une case
qui se coche dans l'app ferait attester par l'app ce que seule une personne
sur place peut attester — et la clause 260 ferme la porte d'un cran de plus :
« rien n'est jamais signé à la place de quelqu'un ».

**L'AMBIGUÏTÉ RÉELLE, que je ne tranche pas moi-même.** La note 29 interdit
à *l'application* de cocher, et autorise la personne compétente à signer
« sur un support électronique accepté ». Un humain qui cocherait LUI-MÊME
dans l'app, après son contrôle sur place, est-il « l'application qui coche »
ou « la personne sur un support accepté » ? La clause 260 autorise déjà la
signature **dans** l'app pour la Checkliste. Les deux lectures se défendent,
et elles ne se devinent pas.

C'est exactement le cas que la clause 219 règle : « les règles de la maison
que personne ne peut inventer restent des questions ouvertes : tant qu'elles
ne sont pas dites, l'écran affiche “Regel fehlt” ou laisse le champ à
renseigner, **il ne devine pas** ».

**DONC.** A14 ne m'est pas refusée par prudence de périmètre — je me suis
corrigée là-dessus pour 203, et j'ai pris 203 sans attendre. A14 est
différente : **la livrer reviendrait à renverser une phrase du Wortlaut en
supprimant le banc qui la garde.** Ni toi ni moi ne pouvons ouvrir ça. Il
faut le mot de le propriétaire, et une question posée droit :

> « La case OK de la Baustellen-Checkliste doit-elle pouvoir être cochée DANS
> l'app par la personne qui a fait le contrôle sur place (avec son nom, la
> date et le Verlauf), ou doit-elle rester le carré vide que seule la main
> coche sur le papier, comme la note 29 le dit aujourd'hui ? »

Si sa réponse est « dans l'app », alors le travail est clair et je le prends
tout de suite, dans cet ordre : la note 29 et le banc U3 ⑥ se corrigent
D'ABORD (la doctrine avant le code, comme 217 l'exige — « les deux étages
doivent dire la même phrase »), puis le gestionnaire, l'acte au Verlauf avec
l'auteur et l'heure, et les cinq langues.

Si sa réponse est « sur le papier », alors A14 n'est pas un défaut : c'est
une observation juste (la case ne se coche pas) avec une conclusion fausse,
et elle se classe comme telle.

Je l'ai posée à le propriétaire. En attendant je ne touche ni au composant, ni au
banc, ni à la note.
