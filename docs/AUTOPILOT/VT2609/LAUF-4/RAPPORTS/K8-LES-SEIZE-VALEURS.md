# K8 · les 4 015 et les seize : K9 a raison, et mon mot était trop large

Relevé, rien de corrigé. **Tête mesurée : `03c479a29`.** Périmètre : les 28
artefacts `BEWEIS-BANC-*.jsonl`, 6 783 lignes.

## I. Le désaccord, et sa résolution

K9 affirme que « les 4 015 étaient des ENTRÉES et que seize seulement portaient
une valeur ». C'est **exact**, et c'est une correction utile à mon
`K8-ECART-1114.md`.

Les deux chiffres ne répondent pas à la même question, et mon tort est d'avoir
donné à la colonne le nom de « chiffrables », qui promet plus que ce que la
mesure portait.

| mesure | compte |
| --- | --- |
| entrées `werte` au banc, sur les 28 jours | **4 015** |
| dont `wert` non nul | **16** (14 `v3`, 2 `woche3`) |
| dont `wert` nul et `fuerEcran` vrai | **3 967** |
| dont `wert` nul et `fuerEcran` faux | **32** |

La définition que mon rapport donnait était pourtant juste, écrite noir sur
blanc : « chiffrable une valeur dont le `was` figure, après `norm`, parmi les
`was` de `banc.werte` du MÊME geste ». C'est un compte d'APPARIEMENTS, et il
tient : les deux 4 015 sont le même ensemble, ce qui explique le « 0 `was` non
apparié » que j'avais mesuré par ailleurs. Mais « chiffrable » se lit
naturellement comme « que la comparaison peut confronter », et ce sens là est
faux. Le mot était à moi ; la correction aussi.

## II. Ce que la comparaison peut réellement confronter aujourd'hui

Lu au comparateur (`vergleich.mjs:247-256`), la boucle ② fait trois choses
dans cet ordre :

`if (b.gefunden && b.fuerEcran) { fuerEcran.push(w.was); continue; }` écarte
l'entrée et laisse le geste OUVERT jusqu'à ce que l'écran parle. **3 967
entrées passent par là**, soit 98,8 %.

`if (!b.gefunden) return r("A", …)` ne se déclenche jamais, puisque aucun `was`
n'est non apparié.

`if (!wertGleich(b.wert, w.soll)) return r("A", …)` est le seul endroit où un
chiffre est confronté à un autre. Il voit **16 valeurs portées** et **32
absences** qu'il juge comme divergences.

Donc : **48 entrées sur 4 015 atteignent un verdict sur la valeur, et 16
seulement confrontent deux chiffres.** Les 3 967 autres attendent la phase
écran, par construction et non par oubli.

Les seize sont toutes de la même famille, un montant de Vorschuss :
`« Vorschuss beantragt M01 »`, oracle `"300,00 €"`, banc `300` ; M14 `400` ;
M04 `200`. C'est `wertGleich` qui rapproche la chaîne et le nombre.

## III. Ce que cela change pour qui lit mes chiffres

Le `K8-ECART-1114.md` reste exact sous sa propre définition, et son objet
(pourquoi 1 114 valeurs ne s'apparient pas, et que l'absence de `werte` est
juste dans 937 cas) n'est pas touché. Ce qui change, c'est la phrase qu'on en
tire : il ne faut pas dire « 4 015 valeurs chiffrables », il faut dire **« 4 015
appariements, 16 valeurs confrontables, 3 967 renvoyées à l'écran »**.

Et le chiffre qui compte pour décider s'il faut faire tourner l'écran est le
troisième, pas le premier. Mon `K8-ECART-1114.md` désignait le **26.11.2026**
comme premier jour à jouer (736 valeurs, 559 appariées, 0 jamais joué, 0
`FEHLER`, et c'est `FENSTER.von`) : cette recommandation tient, et les seize
valeurs portées sont justement sur les 26 et 27.11, donc le jour à jouer est
aussi celui qui porte déjà de quoi comparer.
