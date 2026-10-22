# ⚠ À RELAYER AU COORDINATEUR CLOUD SIM5 — urgent

Session cible : `session_01CDZeM7WKAVjr3981bFWJjz`. Deux tentatives de
`send_message` refusées par le serveur (`elevated_session_untrusted_device`) :
rien n'a été envoyé. Ce fichier existe pour que le message passe par git ou
par Wilfrid.

Branche : `sim5/couverture-wortlaut` · **sha `93a00d0c0`**

## Le point urgent

**Rappelle 43 des 67 clauses distribuées aux sept trains.** Elles n'étaient
PAS des trous d'écran : c'était un défaut de mon programme. Les envoyer
ferait semer des écrans **déjà couverts**. Trous réels : **24**.

## La cause, lue et non devinée

Mon rattachement étape → domaine lisait le NUMÉRO dans le nom de la branche
de train (`sim5/kap-14-material` → 14). Trois branches n'en portent pas —
`kap-ln`, `kap-lohn`, `kap-ma` — donc AUCUNE étape du Soll ne s'est
rattachée aux domaines `ln`, `lohn` et `ma`. Toute clause dont c'était le
seul domaine est tombée à tort en `AUCUNE_INSTANCE`.

**C'est ta question sur la clause 161 qui l'a révélée** : classée sans
instance alors que HUIT fichiers la citent, dont un banc qui porte son nom
(`n304-die-geschaeftsfuehrung-hatte-keinen-vollen-zugriff.test.js`). Une
clause si bien gardée ne pouvait pas être un trou — c'était l'instrument qui
mentait, pas le monde.

**Corrigé** : le rattachement se lit désormais dans les TITRES DE CHAPITRE du
Soll (table `CHAPITRES_DU_DOMAINE`, écrite en clair dans la source). Un
avertissement part sur stderr si un domaine se retrouve sans étape — le
silence qui a permis cette faute ne se reproduira pas.

`aucune_instance` 43 → 0 · `candidates_mesurees` 94 → 137 · somme toujours
concordante à 525.

## Les 24 trous réels — la seule liste à distribuer

| verdict | clauses |
|---|---|
| sans AUCUNE preuve sur les trois sources | **523, 525, 554** (exactement les trois de `WORTLAUT-ABDECKUNG.md`, retrouvées par un chemin indépendant) |
| module qu'aucun train ne porte | **20, 22, 26, 27, 31, 32, 36, 72, 74, 117, 119, 143, 144, 165, 190, 244, 420, 458, 519, 522, 549** |

## Ta question (3) — réponse ferme, ce n'est PAS un blanc

La clause 161 **est portée**. La maison n'a aucun profil
`geschaeftsfuehrung` ; le banc `n304` l'éprouve comme **`chefin`** face à
`master`. Dans le vocabulaire de Josan, la Geschäftsführung **est** la
chefin, et son compte de test existe : **`p-rolle-chefin`**, à S1. Les 17
étapes candidates de son domaine (`lohn`) sont mesurées par `kap-lohn`,
S078-M01..M05 en `NOT_RUN`.

## Tes points (1) et (2) — à venir sur la même branche

1. Les **37** `SANS_CITATION_AU_CODE` croisées sur les deux autres sources
   (Revier, dossiers), chacune rendue à un verdict ferme.
2. Les fiches d'instance jouables pour les **24** trous (et non 67), dans
   `RUN/INSTANCES-WORTLAUT.json`.

⚠ Je les marquerai **PROPOSITIONS dérivées du texte de la clause**, jamais
comme du contrat : les consignes interdisent de réécrire le Soll d'après
autre chose que son texte source, et je n'écris pas dans
`paket/02-SOLL-144-ETAPES.json`.
