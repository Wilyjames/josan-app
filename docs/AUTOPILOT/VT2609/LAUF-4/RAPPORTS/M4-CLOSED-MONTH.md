# M4 · FAMILLE **CLOSED MONTH** — 19 cas, 2 causes, 2 verdicts

**Juge** : M4, branche `lauf4-m4-reprise`. **Tête** : `v2-socle` = `27ed65415` (train 64).

**CE QUE K2 A DÉJÀ FAIT, et que je ne refais pas.** Les 234 CLOSED MONTH du
rejeu mort sont tombés à **88** à la pose du correctif d'horloge du testeur
(`setSystemTime` AVANT le `rufen`), puis à **19 candidats** parce que **69
portaient sur un geste que la porte avait REFUSÉ**. K2 l'a écrit et je le
répète parce que le sens voyage avec le chiffre : **cette chute de 234 à 19 ne
mesure rien de l'app — elle mesure un banc qui a cessé de mentir.**

Les **19** restants sont des gestes ACCEPTÉS sur 17 portes, et c'est mon lot.

---

## ① ONZE CAS : LE REGISTRE EST VERT SUR UNE GARDE QUI N'EST PAS DANS LA PORTE — **(A) CANDIDAT**

**Mesuré porte par porte** : sur les 19 cas, **11 portes n'appellent AUCUN
garde de mois dans leur corps** (`monatSperrePruefen`, `monatsWache`,
`wennOffen`, `istGeschlossen`, `monatGesperrt` — aucun) **et le registre les
déclare pourtant `CLOSED MONTH: gruen`** :

`fahrgemeinschaftenRepository.aktualitaetPruefen`, `rechnungRepository.bestaetigen`,
`rechnungRepository.zeitraumZuordnen` (×2), `zeitbefundRepository.kastenNachPlan`,
`zeitbefundRepository.kastenNachPlanZuruecknehmen`,
`zeitbefundRepository.abrechnungNachtragen`, `unterkunftRepository.mitarbeiterEntfernt`,
`unterkunftZahlungRepository.loeschen`, `lnManagementRepository.neuZuordnen`.

**C'est exactement le constat ① de M4** (`befunde-01-auszug-monat-geschlossen`),
qui a nommé ce mécanisme le 13.10 : le balayage, ne trouvant pas d'APPEL dans
le corps de la porte, se rabat sur la **DÉFINITION** de la fonction de garde et
peint vert. `unterkunftRepository.mitarbeiterEntfernt` est **l'une des deux
portes que ce constat nomme déjà** — son CLOSED MONTH est vert sur la ligne 56,
la définition, 473 lignes avant la porte. La mesure d'aujourd'hui la retrouve
**en la JOUANT** : le mois est clos, et l'écriture passe.

**Verdict (A) CANDIDAT.** L'app écrit bien dans un mois clos — c'est mesuré par
le rejeu. Mais chacune de ces 11 portes demande son propre banc avant d'être
nommée un défaut : il faut montrer, pour chacune, **ce que l'écriture coûte**
dans un mois dont la paie est arrêtée, comme `befunde-01` l'a fait pour
l'Auszug. **Elles sont le lot du prochain tour**, et elles ont déjà leur forme.

## ② HUIT CAS : LA PORTE A UN GARDE, ET L'ÉCRITURE PASSE QUAND MÊME — **(A) CANDIDAT, cause non isolée**

`durchfuehrungRepository.alleDurchgefuehrt`, `bueroRepository.monatPruefen`,
`statistikRepository.zuordnungenEntscheiden`, `statistikRepository.zuordnungenZuruecksetzen`,
`fuhrparkRepository.ereignisLoeschen`, `fuhrparkRepository.kfzKostenLoeschen`,
`unterkunftRepository.zahlungLoeschen`, et `durchfuehrungRepository.setzen` (×2,
dont le registre dit `ohne` — voir ci-dessous).

Ces portes **appellent** un garde de mois, et l'écriture datée du mois clos est
passée tout de même. **L'hypothèse la plus probable, que je n'ai PAS prouvée :
le garde interroge un AUTRE champ de date que celui qui porte le geste** (la
date de l'enregistrement et non celle de l'acte, ou le mois du dossier et non
celui de la ligne). C'est la forme que `befunde-05` (`monatssperre-nur-der-anfang`)
a déjà rencontrée.

**Je ne tranche pas sans l'avoir joué.** Verdict **(A) CANDIDAT**, cause à
isoler porte par porte au prochain tour.

## ③ DEUX CAS QUI DISENT L'INVERSE — le registre se trompe DANS L'AUTRE SENS

`durchfuehrungRepository.setzen` porte `CLOSED MONTH: ohne` (code M2, « la
porte n'écrit ni date ni montant ») — et la mesure montre que **la porte REFUSE
bien** après la clôture (« dieses Profil darf eine abgeschlossene… », « Grund
ist Pflicht… »). **Le registre affirme une absence de garde là où la garde
existe.**

Ce n'est pas un défaut d'app : c'est **(B) DÉFAUT DE CONTRÔLE**, et il est déjà
nommé par le banc `banc-spielen.test.js` (« Le registre dit M2… ; c'est le
registre qui se trompe »). **Correction chez K4** : `kontrollen.mjs`, le stand
CLOSED MONTH de `durchfuehrungRepository.setzen` doit passer de `ohne:M2` à
`gruen`, sur la preuve du refus.

---

## CE QUE CETTE FAMILLE APPREND

Les 19 cas se partagent en **deux faux verts du registre, de sens opposés** :
onze portes peintes VERTES sur une garde qu'elles n'ont pas, une porte peinte
SANS GARDE alors qu'elle refuse. Les deux viennent du même endroit — le
balayage juge sur un texte voisin et non sur un appel — et les deux reviennent
à **K4**. Ce qui reste à l'app, ce sont **19 écritures qui tombent dans un mois
arrêté**, toutes CANDIDATES et aucune encore prouvée par son banc.
