# Temps ⑤ — la mesure PAR CLEF : ni (a) ni (b)

Question posée par la coordination : trancher entre
**(a)** aucune PATCH ne porte `state:verwaltung` — l'écriture ne part jamais ;
**(b)** une PATCH la porte en 200 et **la pièce disparaît quand même** —
écrasement par la rafale `app_state` (rejoindrait la course S024 déjà
confirmée par contre-épreuve).

## Verdict : **aucune des deux. L'écriture part, réussit, et la pièce RESTE.**

### Ce que la mesure par clef montre

Journal réseau du geste, **pathname + query** (la clef ; jamais un corps,
jamais un en-tête) :

```
PATCH /rest/v1/app_state   clef = state:verwaltung     -> 200
PATCH /rest/v1/app_state   clef = state:personalakte   -> (vue dans les clefs du geste)
```

Les deux clefs que `dokumentSpeichern` écrit sont donc bien servies.
**(a) est faux.**

### Et la pièce ne disparaît pas — contrôle de durée, session fraîche

| Moment | Événement | M01 |
|---|---|---|
| 09:41 | sonde : geste joué, toast à ~20 s | 1 document |
| 09:56 | passe ④ : geste rejoué, attente 111 s, toast | 1 → **2** |
| **09:59** | **lecture seule, session NEUVE, navigateur relancé** | **2 documents** |

Les deux pièces sont retrouvées **18 minutes après la première**, depuis une
**session différente**, après fermeture du navigateur et reconnexion.
Aucune n'a été écrasée. **(b) est faux aussi** — du moins sur cette fenêtre
et pour cette clef : la rafale `app_state` est bien là (29 PATCH observées
pendant un seul geste), mais elle **n'a pas emporté** `state:verwaltung`.

Je ne prétends pas pour autant que la course S024 n'existe pas : elle est
confirmée ailleurs, par contre-épreuve, et ma mesure ne la contredit pas.
Je dis seulement ce que j'ai mesuré : **ici, sur cette clef, rien n'a été
écrasé.**

### Ce qui reste, et c'est le vrai écart

**La LATENCE.** Deux points de mesure seulement, et ils sont très écartés :

| Passe | Attente avant le toast |
|---|---|
| sonde du 25.10 | **~20 s** |
| passe ④ refaite | **111 s** |

n = 2 : je donne la fourchette, je n'en tire pas une loi. Mais l'ordre de
grandeur suffit à expliquer tout l'historique de cet écart — un relevé qui
attend 1,5 s, ou 4 s, ne peut que lire « rien ne part ».

C'est un défaut réel, et il faut le dire dans ces termes : **pendant une à
deux minutes, l'application ne dit rien du tout** — pas de toast, pas de
ligne, pas d'indicateur de travail en cours ; seul le bouton Speichern passe
à désactivé. Pour la personne devant l'écran, c'est indiscernable d'une
saisie perdue, et c'est précisément ce que tout le monde a conclu.

## État du dossier M01 après les gestes

```
📄 Prüfungsschein 150 SA Sakra · VORAUSSETZUNG GÜLTIG
   ausgestellt 21.09.26 · bis 02.11.27 · ⚠ NOCH NICHT KONTROLLIERT     (×2)
🧩 Funktionen: keine
```

Deux conséquences pour KW45, à ne pas confondre avec l'écart ci-dessus :

1. **Les pièces ne sont pas encore contrôlées** (`NOCH NICHT KONTROLLIERT`).
   La source le dit à l'étape 15 (p.9) : le contrôle manquant bloque la
   planification. L'étape **14** (`geprüft`) n'a pas encore été jouée.
2. **`Funktionen: keine`** reste vrai pour les cinq. Tant qu'aucune fonction
   n'est déclarée, les 15 obligations restent toutes bloquantes (c'est ce
   qui expliquait déjà l'alerte « trop large » de M02).

**KW45 reste donc bloquée — mais plus pour la raison qu'on croyait.** Ce
n'est plus « l'écriture Verwaltung ne persiste pas » : c'est que la chaîne
des étapes 13 → 14 → (fonctions) n'a pas encore été jouée jusqu'au bout.

## Ce que je n'ai pas fait, et pourquoi

Je me suis arrêté à S013 sur **M01 seul**. Jouer S014 (`geprüft`), les
fonctions, puis S013 sur M02–M05, ce sont **des écritures supplémentaires
sur staging**, et chacune met une à deux minutes. C'est faisable, mais c'est
un volume de gestes que la coordination doit vouloir : je ne l'engage pas de
moi-même après avoir déjà laissé un doublon.

**Doublon toujours là** : M01 porte 2 pièces identiques là où la source n'en
prescrit qu'une (une par passe de mesure). Retrait par le geste S022 si la
coordination le veut.

## Preuves

`evidence/temps4-geste-25-10/mesure.json` (PATCH `state:verwaltung` → 200,
`attente_s`, persistance après rechargement) ·
`evidence/temps4-sonde/sonde.json` (chronique 2 → 100 s) ·
`evidence/remesure-25-10-kw45/mesure.json` (lecture seule 09:59, les 2 pièces
retrouvées en session neuve) et ses captures.
