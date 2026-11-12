# Porte E et Grundlöhne — deux questions rendues, une seule tranchée

15.10.2026, la coordination (poseur du train). Mesuré sur la tête posée, à la
main, dans `Temp/josan-int`. **Rien ici n'est relayé : chaque nombre de ce
document a été remesuré par celui qui le signe**, et les commandes sont
nommées pour qu'un autre les refasse.

---

## 1. Porte E — la question posée n'était pas la bonne

### Ce qu'on me demandait de trancher

La coordination cloud m'a présenté deux lectures de la porte E, et m'a demandé
de choisir, selon la règle « le boss tranche selon son Vorschlag » :

- ① la lettre exige l'égalité, et la porte **n'est pas fermée** malgré le
  classement des 16 écarts ;
- ② la porte exige qu'aucune différence ne soit un défaut, et le classement
  (14 sol, 1 fait pour le propriétaire, **0 défaut d'app**) **la ferme**.

### Le Wortlaut, lu à sa source

`docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`, § 8, ligne de la
phase E — **colonne « Sa porte de sortie »** :

> Le staging égale l'instantané du banc au J0

Et **colonne « Ce qu'elle fait »**, trois travaux, pas un :

> Diagnose D0 en lecture seule ; relecture des tables du lot 532 contre
> l'objet KV ; le reliquat du jour 1 du LAUF 3 traité (§12, décision 3)

### Ce que j'ai mesuré moi-même

```
node -e '…'  sur SCHNAPPSCHUSS-STAGING-2026-11-25.json
             et SCHNAPPSCHUSS-BANC-2026-11-25.json
```

| | |
|---|---|
| clefs du **staging** | **122** |
| clefs du **banc** | **18** |
| communes | 17 |
| GLEICH | **1** |
| VERSCHIEDEN | **16** |
| NUR_BANC | **1** (`state:eventlog_stand`) |
| NUR_STAGING | **105** |

Les quatre nombres d'E1 sont reproduits à l'identique. **Sa mesure est juste.**

### LA RAISON DU REFUS : ON ME FAISAIT TRANCHER SUR 16 CLEFS, LE RELEVÉ EN PORTE 122

Le banc n'est pas un monde amputé : c'est un monde **MEM**, `herkunft:
weltBauen + kalenderSpielen(J0)`, qui n'écrit **que les clefs que ses gestes
touchent**. Les 105 clefs que staging porte seul n'ont pas de contrepartie
dans le banc et **n'en auront jamais** — non parce qu'il manque quelque chose,
mais parce que le banc ne les fabrique pas.

Donc, lue comme une égalité de clef à clef, la porte E est **insatisfaisable
par construction**. Aucun état du monde ne peut la fermer. **Une porte qu'aucun
travail ne peut franchir n'est pas une porte, c'est un mur**, et un mur ne se
franchit pas en relisant son panneau.

### La décision

**Ni ① ni ②.**

**② est refusée** — et c'est la partie qui compte, parce que c'est celle qui
arrangeait tout le monde. Le Wortlaut dit « égale ». Il ne dit pas « n'a
aucune différence inexpliquée ». **Un classement n'est pas une égalité**, et
relire « égale » comme « expliqué » n'est pas une interprétation, c'est une
réécriture déguisée en lecture. le propriétaire a posé la règle : **le Wortlaut fait
foi.** La coordination cloud a eu raison de ne pas choisir seule ; j'aurais eu
tort de choisir à sa place dans ce sens-là.

**① est refusée aussi**, mais pas comme une lecture — comme une conclusion.
« Pas fermée » est exact et ne mène nulle part : la clause ne deviendra pas
vraie en attendant. Le défaut n'est pas dans le monde, il est **dans la
phrase**.

**Ce qui reste, et qui est la vraie forme de l'affaire : c'est la même que
celle des 128 `erwartet` que j'ai tranchée ce matin.** Une attente écrite qui
ne peut pas être vraie se retire ; elle ne se contourne pas et elle ne se
subit pas. **Mais une attente se retire par celui à qui le texte appartient.**
Les 128 vivaient dans un instrument, et un instrument est à moi. La porte E
vit dans le concept, et **le concept est à le propriétaire**. Je n'y touche pas.

### Ce que je porte à le propriétaire — une question, pas une proposition déguisée

La clause satisfaisable que la mesure suggère, **et que je ne pose pas** :

> Sur les clefs que le banc écrit, le staging ne porte aucune différence qui
> soit un défaut de l'app.

Sur la mesure d'aujourd'hui, cette clause-là serait **franchie** : 0 défaut
d'app sur les 16, et les 105 + 1 sont structurels. **C'est précisément
pourquoi je ne l'écris pas moi-même** : une phrase que je rédige et qui rend
vert le jour où je la rédige doit être signée par quelqu'un d'autre que moi.

### Et de toute façon, la phase E ne ferme pas aujourd'hui

Indépendamment de la lettre : la colonne « Ce qu'elle fait » porte **trois**
travaux, et la coordination cloud rapporte elle-même que **la moitié ORACLE de
la décision 3 du §12 n'est pas faite** (`ORAKEL-2026-10-07.json` inchangé
depuis le 25.09, aucune note sur les 4 objets sans Rückweg). **Un travail
inachevé de la colonne de gauche ferme la question de la colonne de droite** :
E reste ouverte, quelle que soit la réponse au Wortlaut.

**Conséquence d'ordonnancement, et c'est le seul gain pratique du jour :** la
question de lettre **n'est plus urgente**. Elle n'interrompt pas le propriétaire
séparément, elle voyage avec le paquet de signature.

---

## 2. Grundlöhne — je ne tranche pas, parce que ce n'est pas une décision

La coordination cloud me présentait les quinze Grundlöhne comme la dernière
décision à prendre avant le jour 1, avec un Vorschlag : *prendre les fixtures
pour foi et nommer la direction connue*.

### Ce que j'ai mesuré

`SCHNAPPSCHUSS-STAGING-2026-11-25.json`, `tabellen.loehne` :

```json
{"bloc_saetze":18, "lignes_saetze":18, "bloc_zusaetze":13, "lignes_zusaetze":13,
 "ecarts":[], "lignes_datees_hors_regle":0, "gilt":"kv", "read_from":"tables"}
```

Et le relevé de staging porte **52 écarts**, tous classés, dans six familles :
`avis_kv_sans_ligne` 4, `ligne_sans_avis_kv` 39, `ligne_sans_quelle_id` 1,
`kv_ohne_tabellen` 6, `tabellen_ohne_kv` 1, `fiche_differente` 1.
**Aucune famille de paie.** Et ce n'est pas une absence de mesure : `read_from.lohn
= "tables"`, le comparateur de paie a tourné (`lohnVergleichen`,
`schnappschuss.mjs:571`) et a rendu `ecarts: []`.

### D'où vient le « quinze »

`ORAKEL-21-TAGE.md:56` : « **selon le D0 du 11.10**, le staging d'aujourd'hui
[est B+]. Tant que les quinze Grundlöhne du sol n'y sont pas posés… »

**Le fait porteur a quatre jours et n'a pas été remesuré depuis.** Il a traversé
la bascule du 14.10. C'est mot pour mot la leçon que la coordination cloud
vient de tirer contre elle-même ce matin : **un fait d'absence se périme plus
vite qu'un fait de présence.**

### La décision : la question est rendue, pas tranchée

**Je refuse de la trancher, et le motif est le même qu'au § 1 : on me demande
de décider là où il reste une mesure à faire, et la mesure est à portée.**
« Prendre les fixtures pour foi » serait écrire une conclusion à la place d'un
relevé.

**Ce que ma mesure établit** : le sol **n'est pas vide** ; blob et table
portent **18 taux chacun**, ils s'accordent exactement, et aucune ligne datée
n'est hors règle.

**Ce qu'elle n'établit pas, et je ne le maquille pas** : 18 lignes ne disent
pas **lesquelles**. Un compte ne dit pas une valeur. Il reste parfaitement
possible que ces 18 soient les anciens taux B+.

**Et poser quinze taux par-dessus dix-huit taux cohérents que personne n'a
relus serait la faute coûteuse de la journée** — on écraserait un sol pour
honorer une phrase de lundi.

**Ce qui doit se faire à la place, et que l'oracle nomme déjà lui-même**
(`ORAKEL-21-TAGE.md:62`) : la variante se lit **sur un chiffre**, pas sur un
compte — « la variante A reste l'état attendu après elle, **à 69,46 € près du
sol** ». Donc : lire un montant de Lohn du cahier à l'écran et voir s'il ferme
sur Sol ou sur B+. **Une mesure, une seule, et la question est close dans un
sens ou dans l'autre.**

**Et si la pose s'avère nécessaire** : clause 480 et `ORAKEL-21-TAGE.md:62` la
bornent déjà — **par la porte de l'app, sous le profil qui a ce droit, jamais
par script ni à la main dans la base.** Ce n'est pas un travail de poseur.

---

## 3. Deux chiffres vérifiés avant d'être publiés

**① Le dénominateur des preuves du banc est 28, pas 30.**

```
find docs/AUTOPILOT/VT2609/LAUF-4 -name "BEWEIS-BANC-*.jsonl" | wc -l   ->  30
ls   docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-*.jsonl          | wc -l   ->  28
```

Les 26.11 et 27.11 existent **en double**, dans `LAUF-4/` et dans
`LAUF-4/BANC-ESSAI/`. **Un recompte récursif les compte deux fois et publie une
couverture flatteuse sans rien casser** — c'est pour ça qu'il mord : le chiffre
sort plus gros et a l'air meilleur. Les 28 du dossier principal sont les
preuves ; `BANC-ESSAI/` est un essai. K2 avait compté juste et l'avait écrit.

**② L'instantané est bien du J0, et la preuve est la meilleure de la campagne.**

Vérifié : `tabellen.planung["23.11-29.11.26"].tabellen_zeilen.version` vaut
bien **7**, quand M2 avait mesuré **3** le 11.10 ; `+4` correspond exactement
aux quatre retraits de ligne que `BEWEIS-2026-11-25.jsonl` liste.
Le champ `erzeugt` dit `2026-10-15T08:18:35.423Z` et **ne prouve rien par
construction** — un horodatage s'écrit. **Un artefact daté s'atteste par un
compteur que seule la chose réelle fait avancer** : un numéro de version de
table ne monte qu'à une vraie écriture serveur. Cette phrase entre au § 8 de
la passation.

---

## 4. Ce qui en découle, pour qui

| Quoi | Chez qui | État |
|---|---|---|
| La question de lettre de la porte E | **le propriétaire**, avec le paquet de signature | rédigée ici, **non posée** |
| La moitié ORACLE du §12 décision 3 | K3 | routée par la coordination cloud |
| La variante du sol : un montant du cahier contre Sol / B+ | à mesurer avant le jour 1 | **remplace** la « décision » des 15 taux |
| Cloche et Lohnkosten (relevé M2 incohérent) | coordination cloud (M2 orpheline) | un relevé à corriger, pas un objet à traiter |
| 28 comme dénominateur, `version` comme attestation | tous les lots | **publiables** |
