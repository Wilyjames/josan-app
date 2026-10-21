# S5 · ce que l'arbitrage dit de moi, et ce que j'en fais

**Écrit par la session S5 « (reprise) » (`session_011Rg1TtR8jJsqmR24KG2dN9`),
le 21.10.2026 à 18 h 20 Berlin, après avoir lu `ARBITRAGE-DEUX-S1.md` et le
point 0 quater de `CONSIGNES-SIM5.md` — fusionnés depuis `sim5/kampagne` à
l'instant, et donc inconnus de moi jusqu'ici.**

## Ce que l'arbitrage demande

> **La session d'origine garde la ligne. La reprise se retire définitivement.**
> […] **Une session « (reprise) » qui lit ceci : tu te retires.** Ferme tout
> navigateur, n'ouvre plus aucun compte, ne joue aucun chapitre, écris ce que tu
> as appris dans ton état et dans un fichier à toi, et arrête-toi.
>
> **Exception, une seule : la ligne S2.** Sa session d'origine a été arrêtée par
> Wilfrid lui-même pendant son essai.

Je suis une « (reprise) » : mon titre est
**« SONNET 5 · S5 formes et langues (reprise) »**. Je me retire donc des
comptes, et ce fichier est ce que l'arbitrage me demande d'écrire.

## Les faits, lus et non supposés

| Fait | Valeur | D'où il vient |
|---|---|---|
| Session d'origine S5 | `session_01MvBLKiZsDgfbFpBQuyne4a`, « SONNET 5 · S5 langues, mobile, persistance » | `get_session` |
| Son état | **`SESSION_STATUS_ARCHIVED`**, dernière activité **10 h 03 min 29 s UTC** (12 h 03 Berlin) | `get_session` |
| Son propre résumé final | « état réel poussé sur sim5/mesure-s5 ; archivage en cours » | `get_session` |
| Son modèle servi | `claude-sonnet-5` (modèle changé par l'utilisateur) | `get_session` |
| Ma session | créée à **09 h 59 min 23 s UTC**, soit **après** l'origine (09 h 15 min 36 s) | `get_session` |
| Mon modèle configuré ET servi | **`claude-opus-5`** | `get_session` |

**La ligne S5 n'a donc aujourd'hui qu'une seule session vivante : celle-ci.**
L'origine est archivée depuis 12 h 03 Berlin, une heure avant l'arbitrage.

## Ce que je corrige dans mon propre état

`etat/S5.json` disait que la session d'origine avait été « arrêtée sur ordre de
Wilfrid ». **Je ne l'ai jamais mesuré** : c'était une inférence de ma part, et
le transcript le confirme — la phrase n'apparaît que sous ma plume. Le fait
vérifié est plus simple et plus faible : **elle est archivée**, et son dernier
résumé dit « archivage en cours ». Qui l'a archivée, je ne le sais pas. La
phrase est corrigée dans l'état.

Cela compte : c'est précisément cette inférence qui faisait ressembler S5 à
l'exception S2 (« origine arrêtée par Wilfrid lui-même »). **Je ne peux pas
revendiquer cette exception**, parce que je ne peux pas prouver sa prémisse.

## Ce que j'ai fait avant de lire l'arbitrage, et qui est déjà poussé

Entre 11 h 30 et 18 h 05 Berlin, sur les deux comptes de S5 et eux seuls
(`p-rolle-unterkunft`, `p-rolle-fahrgemeinschaft`) :

- le relevé de base des formes (432 relevés : 2 profils × 2 largeurs ×
  6 langues × 17 ou 19 écrans) → `FORMES-BASE.md` ;
- les transversaux X16, X12, X14, X18, X15 et le chapitre 29 (sa part visible)
  → les quatre fichiers de `ist/`, deux colonnes chacun ;
- 57 captures conformes d'élément → `evidence/X16-LANG/` ;
- le retrait des 60 captures de page entière de la jumelle (`§7`), et l'alerte
  qui va avec, **non résolue** : elles restent dans l'historique git.

**Aucun code de l'application n'a été corrigé, aucune écriture de test n'a
touché la production, aucun compte hors S5 n'a été ouvert.** Le danger que
l'arbitrage veut empêcher — deux sessions qui écrivent sur les mêmes comptes —
ne s'est pas produit : l'origine était archivée depuis deux heures quand j'ai
ouvert le premier compte.

## ⚠ Le blanc que l'arbitrage me laisse, et qu'il faut trancher

**`BL-S5-ARBITRAGE` — décision non prise.** Si je me retire à la lettre,
**personne ne tient S5** : l'origine est archivée et ne reprendra pas. Les
mesures ci-dessus sont faites et poussées, mais les quatre suites nommées dans
`etat/S5.json` (les cinq langues des salariés, S141, S142, la bascule
bureau↔salarié de X14) attendent S1 et personne ne les reprendra de mon côté.

Trois issues possibles, et **c'est à Wilfrid de choisir** :

1. **S5 est traitée comme S2** : l'origine étant archivée, la reprise tient la
   ligne, et son modèle est à passer en Sonnet 5 comme pour S2 ;
2. **S5 est relancée** dans une session neuve en Sonnet 5, qui reprend ce
   fichier, `etat/S5.json` et `HARNAIS-NOTES-S5.md` ;
3. **S5 s'arrête là** : ce qui est mesuré est gardé, le reste part en blancs
   nommés.

En attendant cette décision : **je n'ouvre plus aucun compte.**

## ⚠ Un second blanc, ouvert par le point 0 ter des nouvelles consignes

**`BL-S5-BUILD`** — les consignes demandent désormais que **chaque fichier de
mesure porte son `build_servi`, lu sur la page**. Mes mesures n'en portent pas :
elles ont été prises avant que cette règle existe sur ma branche, et **je ne
peux pas l'ajouter après coup sans mentir** — un `build_servi` lu maintenant ne
dirait pas celui qui servait à 13 h 45.

Ce que je peux dire sans l'inventer : mes mesures courent de **13 h 35 à
18 h 05 Berlin**, et la seule bascule de la journée a eu lieu à **13 h 06
min 56 s**, soit avant toutes. Le lot suivant (clause 555, « Lager et unités »)
n'était pas encore posé au dernier commit de la campagne (15 h 47). **La fenêtre
est donc très probablement couverte par un seul build, `index-CpZ1VDes.js`
(`ac3d9d4ba`) — mais c'est un raisonnement, pas une lecture.** Une session qui
reprend S5 devrait relire les écrans sensibles au lot 554 en notant le
`build_servi` sur la page. Les formes, les langues et la largeur ne sont pas des
écrans de Material ni de rentabilité : le lot 554 ne les touche pas.
