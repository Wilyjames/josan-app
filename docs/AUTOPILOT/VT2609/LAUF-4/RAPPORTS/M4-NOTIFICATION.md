# M4 · FAMILLE **NOTIFICATION** — 50 cas, 3 causes, 3 verdicts

**Juge** : M4, branche `lauf4-m4-reprise`. **Tête** : `v2-socle` = `27ed65415` (train 64).
50 cas sur **23 portes**, tous sur un geste ACCEPTÉ.

> **CE QUE LE CONTRÔLE DEMANDE** : l'avis existe pour le destinataire que le
> geste nomme (`kontrollParameter.NOTIFICATION.an`), il est livré à sa cloche
> **par la règle de l'app**, et **à lui seul** — aucun autre avis ne part,
> aucune autre cloche ne le reçoit. Le registre a un code `N0` : « aucun avis
> ne part », et l'essai joue alors CE comportement.

| forme du motif | cas |
|---|---|
| **A** · « aucun avis n'est parti » | **45** |
| **B** · « N0 affirmé, mais 1 avis partent » | **4** |
| **C** · « un refus a fait partir un avis » | **1** |

| porte | cas |
|---|---|
| `fahrgemeinschaftenRepository.empfangBestaetigen` | 19 |
| `chatRepository.senden` | 5 |
| `koordinationRepository.todoSpeichern` | 4 |
| `kraftstoffRepository.belegPruefen` | 3 |
| 19 portes à 1 cas | 19 |

**Modus : 29 `adaptateur`, 21 `objet`.** L'instrument n'est donc hors de cause
que pour un peu plus de la moitié.

---

## ① QUATRE CAS : LE REGISTRE AFFIRME `N0`, ET UN AVIS PART — **(B) DÉFAUT DE CONTRÔLE**

`sonstigeAntraegeRepository.checkinBuchen`, `zeitbefundRepository.durchfuehrungSetzen`,
`dossierRepository.aufschieben`, `materialRepository.inventarSpeichern`.

Le code `N0` du registre veut dire « cette porte n'envoie AUCUN avis ». La
mesure montre qu'il en part un. **Ce n'est pas l'app qui se trompe : c'est le
registre qui affirme une absence que la porte ne tient pas.** L'app envoie un
avis — ce qu'un geste de la maison fait normalement ; c'est la déclaration
`N0` qui est fausse.

**LE SENS VOYAGE AVEC LE CHIFFRE** : ces 4 cas tomberont **sans que l'app ait
changé d'une ligne.**

**CORRECTION EXACTE (K4 — `scripts/v10/lauf4/kontrollen.mjs`, et la sortie
`gate-sweep.json` régénérée)** : retirer `N0` du stand NOTIFICATION de ces
quatre portes et le remplacer par `gruen`, avec pour preuve la ligne d'envoi
de la porte. **Et il faut remonter à la cause du générateur** : un `N0` posé
sur quatre portes qui envoient toutes un avis n'est pas quatre erreurs de
saisie, c'est une règle de balayage qui conclut « aucun avis » sur l'absence
d'un motif textuel.

## ② QUARANTE-CINQ CAS : AUCUN AVIS N'EST PARTI — **CAUSE NON ISOLÉE, à instruire**

C'est le gros de la famille, et **je ne le tranche pas à ce tour**. Ce que j'ai
mesuré, et qui suffit à dire pourquoi il faut l'instruire porte par porte :

- **19 cas sur une seule porte**, `fahrgemeinschaftenRepository.empfangBestaetigen` —
  donc **un constat, pas dix-neuf**, et c'est par elle qu'il faut commencer ;
- **21 des 50 cas sont en `modus: "objet"`** : pour ceux-là, l'`eingabe` du
  Drehbuch part en langue d'écran et peut très bien priver la porte du
  destinataire qu'elle doit nommer — **exactement la cause (C) établie pour
  `checkinBuchen` dans `M4-IDEMPOTENCE.md`**. Il faut l'écarter porte par porte
  avant d'accuser l'app ;
- la règle qui a déjà innocenté 268 des 315 NOTIFICATION du rejeu mort — « un
  acte refusé n'écrit rien » — **ne s'applique plus ici** : K2 a déjà retiré
  tous les gestes refusés.

**Verdict : AUCUN.** Nommer un (A), un (B) ou un (C) sur 45 cas sans les avoir
rejoués serait exactement l'erreur que ce lot existe pour ne pas commettre. Le
travail du prochain tour est écrit : `empfangBestaetigen` d'abord (19), puis
`chatRepository.senden` (5) et `koordinationRepository.todoSpeichern` (4) —
**28 des 45 cas tiennent dans trois portes.**

## ③ UN CAS : UN REFUS A FAIT PARTIR UN AVIS — **à instruire, et prioritaire malgré son poids**

Un seul cas, mais c'est le plus grave de la famille par ce qu'il raconte : une
porte qui REFUSE un geste et prévient quand même quelqu'un annonce un fait qui
n'a pas eu lieu. **À instruire en premier au prochain tour**, avec son banc.
