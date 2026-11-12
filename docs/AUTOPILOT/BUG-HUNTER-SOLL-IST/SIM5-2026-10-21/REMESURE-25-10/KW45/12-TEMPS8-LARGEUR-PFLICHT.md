# Temps ⑧ — la largeur de l'exigence, **mesurée** : 15 types `Pflicht`

Le temps ⑥ laissait une seule question ouverte, et je l'avais laissée
**nommée plutôt que devinée** : pourquoi M01, chaîne complète et trois
fonctions déclarées, reste-t-il `GESPERRT` pour les trois ? La voici
tranchée, en **lecture seule**, sans toucher à rien.

**⚠ Cette passe tourne sur le bundle d'APRÈS la bascule** :
`index-D4ndsxHK.js`, relevé au début et à la fin, stable. Elle ne se compare
donc pas aux bancs ⑥/⑦ (qui sont sur `index-BpVJWF4F.js`) sans le dire. Pour
ce qu'elle mesure — une **configuration**, pas un comportement temporel — la
bascule ne gêne pas.

---

## 1. Le compte, et il est exact

| | |
|---|---|
| Dokumenttypen au registre | **24** |
| Marqués **`Pflicht`** (« sperrt alles ») | **15** |
| Non-Pflicht | 9 |
| …dont restreints à des fonctions nommées | **1** |

**Les « 15 obligations bloquantes » que S1 rapportait pour chacun des cinq ne
sont pas 15 pièces manquantes : ce sont 15 Dokumenttypen cochés `Pflicht`.**
Le chiffre tombe juste, au type près.

Le fait se lit sans interprétation : la bascule de chaque type porte
`aria-pressed`, et l'application dit elle-même ce que `Pflicht` veut dire —
« PFLICHT = Voraussetzung: fehlt das Dokument oder ist es abgelaufen/
ungeprüft, ist der Mitarbeiter für **ALLE** Funktionen gesperrt ».

## 2. Les quinze

```
🔒 Psychologische Untersuchung
🔒 Bahnarzt-Untersuchung
📄 Aufenthaltstitel und Arbeitserlaubnis
📄 Prüfungsschein                               (le type générique)
📄 Prüfungsschein 100 SI  Sicherungsposten
📄 Prüfungsschein 150 SA  Sakra
📄 Prüfungsschein 200 HELFER Helfer
📄 Prüfungsschein 250 BAE Bahnerder
📄 Prüfungsschein 275 MO LF Monteur / Lokführer
📄 Prüfungsschein 300 SAS Schaltantragsteller
📄 Prüfungsschein 325 BÜP Bahnübergangsposten
📄 Prüfungsschein 350 HBÜP Hilfs-Bahnübergangsposten
📄 Prüfungsschein 375 HIB Hilfsbediener
📄 Prüfungsschein 400 ATWS BED ATWS-Bediener
📄 Prüfungsschein 425 WS HFE Weichenschließer / HFE
```

**Les treize Prüfungsscheine du catalogue sont `Pflicht`, tous les treize.**
Chacun ferme donc **toutes** les fonctions de **tout le monde** : un
Sicherungsposten est bloqué tant qu'il n'a pas le Prüfungsschein de
Lokführer, et réciproquement.

## 3. Le témoin positif — le mécanisme par fonction, lui, marche

Un seul type est non-Pflicht **et** restreint :

```
📄 SIM5 — Pièce de jeu (exercice S010)   ⚙ Voraussetzung für 100 SI
```

Et c'est exactement ce qu'on retrouve dans la Funktions-Lage de M01 au
temps ⑥ : cette pièce apparaît dans les motifs de **`100 SI`**
(« … (fehlt) — nicht planbar als SI ») et **pas** dans ceux de `150 SA` ni de
`250 BAE`.

**Donc la restriction par fonction fonctionne correctement.** Ce n'est pas le
mécanisme qui est en cause : c'est le **réglage**. Quinze types ont la case
qui court-circuite ce mécanisme.

Et le second témoin est dans l'autre sens : « Prüfungsschein 150 SA Sakra » a
**disparu** des motifs de la fonction 150 SA de M01 dès que sa pièce a été
déposée et contrôlée. La pièce est comptée, la chaîne 13 → 14 marche.

## 4. Ce que cela donne pour KW45 — et c'est la conclusion du lot

Pour qu'un salarié devienne planifiable, il lui faut, **en l'état du
réglage**, les **15** pièces. M01 en a **1**.

Deux sorties, et une seule m'appartient :

1. **Déposer 15 pièces par personne** — 75 dépôts pour les cinq, à ~2 min
   l'unité par la latence mesurée, soit ~2 h 30 de gestes. Et surtout : **la
   source ne prescrit pas cela.** Elle prescrit un Prüfungsschein par
   fonction (chap. 3, p.8-9). Déposer treize Prüfungsscheine à un homme qui
   exerce une fonction serait **fabriquer des données pour faire passer une
   mesure** — ce que la consigne interdit et ce pour quoi j'ai arrêté le
   semis au temps ②.
2. **Décocher les `Pflicht` qui ne devraient pas l'être** — c'est un
   changement de **configuration du monde**, décidé par la coordination ou par
   le propriétaire, pas par moi, et certainement pas au milieu d'une campagne de
   mesure.

**Je ne fais ni l'un ni l'autre.** Je rends le fait et la question.

## 5. La question de Soll, posée nettement et laissée ouverte

Je **ne qualifie pas ceci d'écart d'application** : l'application applique
fidèlement un réglage, et le réglage est une donnée du monde, pas du code.
La question qui reste est une question de **Soll**, et elle n'est pas à moi :

> Les treize Prüfungsscheine doivent-ils être `Pflicht` (donc exigés de tous,
> quelle que soit la fonction), ou `Voraussetzung für Funktionen` (donc exigés
> seulement de qui exerce la fonction correspondante) ?

Si la réponse est « par fonction » — ce que la structure du catalogue et le
témoin du §3 suggèrent fortement — alors le réglage actuel est une **erreur de
configuration**, et c'est **elle**, et non un défaut de persistance, qui tient
KW45 fermée depuis le début. Le blanc KW45 serait alors fermé non par du code
mais par treize cases à décocher.

C'est la coordination qui tranche. Le fait, lui, est mesuré.

## 6. Contrôle de non-écriture

Banc en lecture seule, aucune bascule cliquée :
**aucune écriture sur `state:verwaltung`** (`ecriture_verwaltung_vue` absent).
28 écritures spontanées de l'app (journal, cloche) pendant la passe, qui ne
viennent d'aucun geste de ma part.

## 7. Preuves

`evidence/temps8-pflicht/mesure.json` (les 24 types, leur `aria-pressed`, les
builds) · `A-dokumenttypen.png` (le registre des types — aucune personne n'y
figure) · script `kw45-temps8-pflicht.mjs`.
