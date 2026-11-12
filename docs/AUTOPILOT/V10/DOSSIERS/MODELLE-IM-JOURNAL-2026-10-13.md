# Quel modèle a écrit quoi — la conduite du test, mesurée au journal

Dossier de Revier. Fenêtre « Déploiement JOSAN Assistant », sous la
coordination de la fenêtre « État du test ». Mesure du 13.10.2026, prise sur
`origin/v2-socle`, tête `3b96d032b`.

Ce dossier porte la preuve de trois clauses qui n'en avaient aucune, parce
qu'elles ne parlent pas d'un écran mais de la façon dont le test est conduit :

- **clause 544** : le test se construit et se joue sur le cloud ET sur la
  machine en même temps, par des agents Sonnet et Opus ;
- **clause 547** : le test va au plus vite, avec tous les agents que le cloud
  et la machine peuvent porter ;
- **clause 548** : Sonnet 5 et Opus 5, jamais 5.5 ; et je sais ce que je lance
  avec chacun.

## L'instrument

`node scripts/v10/loi/modelle-im-journal.mjs` lit le journal git et rien
d'autre. Banc : `src/__tests__/lauf4/modelle-im-journal.test.js`, 7 verts.

Aucun chiffre de ce dossier n'est à recopier ailleurs : il se refait d'une
commande, et il doit se refaire, puisque le journal grossit d'heure en heure
pendant la mobilisation. Le banc ne garde donc pas les comptes, il garde la
mécanique : d'où vient le seuil, ce qui fait une infraction, et ce qui n'en
fait pas une.

## Ce que la mesure prouve, et ce qu'elle ne prouve pas

La ligne `Co-Authored-By` d'un commit nomme le modèle qui a écrit ce commit.
C'est une **trace**, pas une déclaration d'intention : elle dit ce qui a
tourné, jamais ce que le propriétaire croyait lancer. La seconde moitié de la clause
548 (« je sais ce que je lance avec chacun ») n'est donc pas prouvée ici, et
ce dossier ne prétend pas le contraire : il rend la trace, qui est justement
ce qu'il faut pour le savoir après coup.

Un commit sans cette ligne est un **inconnu**, compté comme tel, jamais comme
un zéro ni comme une faute. L'heure retenue est celle de l'auteur, quand le
travail a été écrit, et non celle du commit, qu'une fusion réécrit.

Le seuil de la clause 548 a une date, et l'outil la **lit** dans le journal
plutôt que de la porter en dur : la clause est entrée au Wortlaut avec le
commit `c8b34e8bd`, le 12.10.2026 à 00 h 28. Un commit en 5.5 antérieur à
cette heure n'est pas une infraction, c'est de l'avant. Si ce commit
disparaissait du journal, l'outil ne jugerait plus personne et le dirait, au
lieu de se rabattre sur une date de repli qui ferait passer de l'avant pour
une faute.

## La mesure du 13.10.2026 (depuis le 11.10, 878 commits, 2 sans ligne)

| modèle | commits |
|---|---|
| Claude Opus 5 | 355 |
| Claude Sonnet 5 | 315 |
| Claude Opus 5.5 | 127 |
| Claude Fable 5 | 79 |

**544 — tenue.** Les deux maisons travaillent en même temps : les lots du
LAUF 4 tournent au cloud (K0 à K16, F1, F2) pendant que les fenêtres M3, M5,
M6, M7, K14 et le guichet Einsatzleiter tournent sur la machine, et les deux
écrivent sur les mêmes branches `lauf4-*`. Sonnet 5 et Opus 5 sont tous deux
présents en nombre, 315 et 355 commits.

**547 — tenue.** 33 sessions ouvertes au moment de la mesure, dont une
vingtaine de lots au cloud ; 878 commits en deux jours.

**548 — TENUE PAR LES LOTS DU LAUF 4, PAS PAR LE GUICHET.** Quinze commits en
Opus 5.5 sont postérieurs à l'entrée de la clause, tous du 12.10, de 12 h 18 à
21 h 58 :

`f411670f6`, `b5d5116c4`, `da9b21f70`, `d53e5089a`, `f75be50fc`, `e95c24e4e`,
`c515399be`, `df7f5dbb9`, `93a6c3ebe`, `24196b258`, `13c05d130`, `6c1554f42`,
`fdaf58080`, `cc1e1031a`, `48446b50d`.

Ils appartiennent tous à une seule et même fenêtre, celle du guichet de
production (Bestaetigungen de l'Einsatzleitung, plan de la semaine en image,
WhatsApp), qui travaille sous l'ordre direct de le propriétaire et hors du LAUF 4.
**Aucun lot du LAUF 4 n'a écrit en 5.5 après la clause.** Les 112 autres
commits en 5.5 sont antérieurs au seuil et ne sont pas en cause ; une partie
est de ma propre main, avant que la clause existe.

Ce n'est pas à moi de trancher : la clause est de le propriétaire, la fenêtre du
guichet est à lui, et je ne sais pas sur quel modèle il l'a lancée ni s'il
l'entendait couverte par 548. Le fait est posé ici pour qu'il le voie.

**Un modèle hors des deux nommés.** 79 commits portent Claude Fable 5, dont
les trains du soir de la fenêtre de coordination. La clause 548 interdit
nommément « 5.5 » et nomme Sonnet 5 et Opus 5 ; elle ne dit rien de Fable 5.
L'outil le range donc à part, par son nom, sans le traiter comme une
infraction. À le propriétaire de dire si la liste de 548 est fermée.

## À refaire

```
node scripts/v10/loi/modelle-im-journal.mjs --seit=2026-10-11
```
