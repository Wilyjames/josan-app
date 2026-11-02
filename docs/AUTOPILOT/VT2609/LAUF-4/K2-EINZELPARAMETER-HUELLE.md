MODÈLE EXIGÉ : claude-opus-5

# K2 · LA FAMILLE « ENVELOPPE À UN SEUL PARAMÈTRE » · les quatre catégories, par identifiant

Posé le 15.10.2026, pendant le rejeu sur le socle `12d5b06e7`.
**Mesuré, pas déduit** : la famille est celle que le constructeur d'arguments
touche VRAIMENT (`argumenteBauen` consulté porte par porte, adaptateurs
compris), et les catégories se lisent sur le relevé des 28 jours, geste par
geste, par `erwartet` contre `erhalten`.

## LA FAMILLE EST DE SEPT, ET MES 31 / 8 ÉTAIENT UNE BORNE HAUTE

`l4c-m4` et K12 ont redérivé la famille par deux chemins différents et
trouvent les mêmes sept. **Ma mesure les confirme**, et elle explique les
deux portes que j'avais en trop :

| porte | paramètre | dans la famille |
|---|---|---|
| `notationRepository.regelnZuruecksetzen` | `grund` | oui |
| `notificationsRepository.markAlleGelesen` | `who` | oui |
| `notificationsRepository.sende` | `n` | oui |
| `notificationsRepository.sendeAlle` | `liste` | oui |
| `notificationsRepository.zurueckziehen` | `id` | oui |
| `notificationsRepository.zurueckziehenAlle` | `ids` | oui |
| `verwaltungRepository.psaBestellungLiefern` | `id` | oui |
| `planungRepository.writeIndex` | `tags` | **non — adaptateur** |
| `planungRepository.praesenzVerlassen` | `tag` | **non — adaptateur** |

**La règle du correctif ⑥ s'applique à neuf portes PAR LA SIGNATURE, mais
deux d'entre elles ne sont jamais passées par le repli cassé** : un
adaptateur les sert avant, et il passait déjà la bonne valeur
(`"23.11-29.11.26"`, le tableau des semaines). Mesuré par la voie du
constructeur : `modus: "adaptateur"` pour ces deux-là, `modus: "einzig"`
pour les sept autres. **Une porte touchée par une règle n'est pas une porte
atteinte par un défaut**, et c'est la troisième fois que je dois corriger
un de mes comptes dans ce sens.

## LES QUATRE CATÉGORIES, 41 GESTES DU RELEVÉ DES 28 JOURS

La coupure se fait sur ce que l'enveloppe a PRODUIT, pas sur le verdict :

| | |
|---|---|
| **21** | **À ÉPROUVER** — `ok→ok` : faux vert possible si rien n'a été écrit |
| **12** | **REFUS-SUPPRIMÉ** — `refus→ok` : l'app refusait, mon enveloppe l'en a empêchée |
| **4** | **FAUX-ROUGE** — `ok→refus` : mon enveloppe a provoqué le refus |
| **4** | **INOFFENSIF** — refus des deux côtés : le droit a tranché avant la forme |

**LA CATÉGORIE DU MILIEU EST LA PIRE, ET C'EST ELLE QUE K12 ATTEND.** Douze
gestes où le registre attendait un refus, où l'app le faisait correctement,
et où mon enveloppe l'a désarmé : `clean(grund)` est vrai sur un objet, donc
« Grund ist Pflicht » ne part jamais. Le banc lit « ok » contre « refus
attendu » et marque FAIL. **Ça ressemble à un défaut de l'app et c'est
l'inverse exact : la garde a fonctionné, mon instrument l'a neutralisée.**
Lus sans cette phrase, ces douze rouges feraient ouvrir douze entrées de
file contre des gardes qui marchent.

### REFUS-SUPPRIMÉ — à NE PAS mettre à la charge de l'app (12)

- `FAIL` · `2026-11-26|gf|veraltet|notificationsRepository.sende#kontrolle`
- `FAIL` · `2026-11-26|gf|veraltet|notificationsRepository.sendeAlle#kontrolle`
- `FAIL` · `2026-11-26|gf|veraltet|notificationsRepository.zurueckziehen#kontrolle`
- `FAIL` · `2026-11-26|gf|veraltet|notificationsRepository.zurueckziehenAlle#kontrolle`
- `FAIL` · `2026-11-28|einsatzleiter|recht-entzogen|notationRepository.regelnZuruecksetzen#kontrolle`
- `FAIL` · `2026-11-28|gf|ohne-grund|notationRepository.regelnZuruecksetzen#kontrolle`
- `FAIL` · `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.markAlleGelesen#kontrolle`
- `FAIL` · `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.sende#kontrolle`
- `FAIL` · `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.sendeAlle#kontrolle`
- `FAIL` · `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.zurueckziehen#kontrolle`
- `FAIL` · `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.zurueckziehenAlle#kontrolle`
- `FAIL` · `2026-12-05|k10-mitarbeiter-refus-profil-notificationsrepository-sende#deckung`

### FAUX-ROUGE — le refus vient de mon enveloppe, pas de la porte (4)

- `FAIL` · `2026-11-26|verwaltung|passage|verwaltungRepository.psaBestellungLiefern#kontrolle`
- `FAIL` · `2026-11-26|gf|veraltet|verwaltungRepository.psaBestellungLiefern#kontrolle`
- `FAIL` · `2026-12-08|verwaltung|psa-liefern|bestellung#v3`
- `FAIL` · `2026-12-08|verwaltung|psa-liefern-erneut|bestellung#v3`

### À ÉPROUVER — `ok→ok`, faux vert possible si rien n'a été écrit (21)

- `FAIL` · `2026-11-26|einsatzleiter|passage|notificationsRepository.markAlleGelesen#kontrolle`
- `PASS` · `2026-11-26|gf|veraltet|notificationsRepository.markAlleGelesen#kontrolle`
- `FAIL` · `2026-11-26|einsatzleiter|passage|notificationsRepository.sende#kontrolle`
- `FAIL` · `2026-11-26|einsatzleiter|passage|notificationsRepository.sendeAlle#kontrolle`
- `PASS` · `2026-11-26|verwaltung|ohne-s3|verwaltungRepository.dokumentAblaufMelden#kontrolle`
- `FAIL` · `2026-11-26|einsatzleiter|passage|notificationsRepository.zurueckziehen#kontrolle`
- `FAIL` · `2026-11-26|einsatzleiter|passage|notificationsRepository.zurueckziehenAlle#kontrolle`
- `FEHLER` · `2026-11-26|verwaltung|rueckweg|verwaltungRepository.dokumentAblaufMelden#kontrolle`
- `FAIL` · `2026-11-28|gf|passage|notationRepository.regelnZuruecksetzen#kontrolle`
- `PASS` · `2026-11-28|teamleiter|veraltet|notationRepository.regelnZuruecksetzen#kontrolle`
- `PASS` · `2026-11-29|verwaltung|ohne-s3|datencenterRepository.unterlageAnfordern#kontrolle`
- `PASS` · `2026-11-30|lohn|ohne-s3|lohnRepository.nachweisErzeugt#kontrolle`
- `PASS` · `2026-12-03|mitarbeiter|ohne-s3|kraftstoffRepository.tuevAbweisen#kontrolle`
- `PASS` · `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.markAlleGelesen#kontrolle`
- `PASS` · `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.sende#kontrolle`
- `PASS` · `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.sendeAlle#kontrolle`
- `PASS` · `2026-12-04|gf|ohne-m2|notationRepository.regelnZuruecksetzen#kontrolle`
- `PASS` · `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.zurueckziehen#kontrolle`
- `PASS` · `2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.zurueckziehenAlle#kontrolle`
- `FAIL` · `2026-12-11|material|team-mitteilung|B08-2027-01-04#woche3`
- `FAIL` · `2026-12-16|material|team-mitteilung|B08-2027-01-08#woche3`

### INOFFENSIF — refus des deux côtés, le droit a tranché avant la forme (4)

- `PASS` · `2026-11-26|qm|falscher-akteur|verwaltungRepository.psaBestellungLiefern#kontrolle`
- `PASS` · `2026-11-28|statistiker|falscher-akteur|notationRepository.regelnZuruecksetzen#kontrolle`
- `FAIL` · `2026-12-03|verwaltung|monat-zu|verwaltungRepository.psaBestellungLiefern#kontrolle`
- `FAIL` · `2026-12-07|verwaltung|recht-entzogen|verwaltungRepository.psaBestellungLiefern#kontrolle`

## CE QUE JE NE TRANCHE PAS, ET CE QU'IL FAUT VÉRIFIER CONTRE MOI

**Mon total est 41 gestes, celui de `l4c-m4` est 36 ; nos PASS s'accordent
exactement à 14.** Ma définition est écrite plus haut et elle est large :
TOUT enregistrement du relevé dont le `tor` est l'une des sept, y compris
ceux dont l'identifiant de geste nomme une autre porte (les essais `ohne-s3`,
`team-mitteilung`, `deckung` passent par une porte d'avis sans porter son
nom). **Si sa coupe exclut ces cinq-là, l'écart est expliqué et nos deux
mesures disent la même chose.** Je ne corrige pas son compte à sa place :
je donne ma définition pour qu'elle soit rejouable.

**ET CETTE TABLE EST D'AVANT LE CORRECTIF ⑥.** Elle dit ce que l'ancienne
enveloppe a produit sur le relevé des 28 jours, ce qui est précisément ce
dont K12 a besoin pour ne pas imputer douze gardes saines à l'app. Le rejeu
en cours sur `12d5b06e7` passe ces sept portes par `modus: "einzig"` : les
douze REFUS-SUPPRIMÉ doivent y redevenir des refus, et les quatre
FAUX-ROUGE des verts. **Si ce n'est pas le cas, c'est moi qu'il faut
reprendre, pas l'app.**


---

## APRÈS LA COURSE : MA PRÉDICTION EST FAUSSE SUR ONZE DES DOUZE

Écrit plus haut avant de courir : « les douze REFUS-SUPPRIMÉ doivent
redevenir des refus ; si ce n'est pas le cas, c'est moi qu'il faut
reprendre, pas l'app. » **Mesuré sur le rejeu du socle `12d5b06e7` :
il en reste ONZE.** Un seul est tombé.

**Cette table reste donc valable comme coupe de FORMES et non de CAUSES.**
`refus attendu → ok obtenu` est un fait du relevé ; « c'est mon enveloppe
qui a désarmé la garde » était une hypothèse, et elle ne tient que pour un
cas sur douze. Les onze autres sont des essais `veraltet` et
`recht-entzogen` sur des portes d'avis — des portes qui ne lisent ni
version ni droit : **des désaccords registre/code à juger sur leur fond,
pas des artefacts de l'instrument.**

**Ce qu'il faut en retenir pour la file : ne retirez pas ces onze sur ma
parole.** Ce que la mesure établit, c'est seulement qu'ils ne sont pas des
artefacts de l'enveloppe.
