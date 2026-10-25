# Train 24 — le verrou ne bouge pas ; et la demande de semis de S2

## 1. Contre-épreuve sur le bundle d'après la bascule

Le train 24 est posé (`index-D4ndsxHK.js`). La question que la coordination
pose à toute mesure d'avant : **est-ce que ça tient encore ?**

| | avant la bascule | après la bascule |
|---|---|---|
| Morceau servi (début = fin) | `index-BpVJWF4F.js` | **`index-D4ndsxHK.js`** |
| Heure | 11:43:50 Z | **13:25:02 Z** |
| Jeton sur la ligne de M01 | `GESPERRT` | **`GESPERRT`** |
| `aufnahme-schirm` (rendu ssi `!planbar`) | présent | **présent** |
| Funktions-Lage | 3 / 3 `GESPERRT` | **3 / 3 `GESPERRT`** |
| Fonctions | `100 SI · 150 SA · 250 BAE` | **identiques** |
| Contrôle de la pièce | `✓ GEPRÜFT · 25.10.2026, 12:31` | **identique** |

**Le train 24 ne change rien au verrou.** Deux conséquences :

1. Le verdict du temps ⑥ (« jouer 13 → 14 → fonctions ne déverrouille pas
   M01 ») **survit au changement de bundle** ; il n'était pas un artefact du
   morceau d'avant.
2. **Bonus de persistance** : le `geprüft` posé à 12:31 sur le train 20 et les
   trois fonctions se relisent intactes sur le train 24. Les écritures
   Verwaltung survivent donc à un redéploiement — ce qui achève de clore la
   suspicion de non-persistance qui a ouvert ce lot.

Les deux relevés sont conservés **côte à côte** et ne s'écrasent pas :
`evidence/temps6b-planbar/` (train 20) et
`evidence/temps6b-planbar-train24/` (train 24).

## 2. La demande de S2, et ma réponse

S2 (`sim5-ab-train24-s2`, moitié « après » de l'A/B du train 24) demande
**un jour d'Einsatz ≥ 22.10.2026 pour au moins un des cinq**, sans quoi deux
de ses quatre codes restent `BLOCKED_ENV` (`lohn_sonderfall_gesetzt`,
`lohn_sonderfall_aufgehoben`) : le bouton `lohn-monat-sonderfall` n'est rendu
que sur une ligne de jour d'Einsatz dont la date atteint
`MINDEST_PFLICHT_AB = "2026-10-22"` (`src/lib/lohn.js:1281`). Sa demande
initiale visait S1, **archivée depuis le 21.10** ; la ligne de
`DEMANDES-MA.jsonl` ne sera jamais lue.

**Réponse rendue : je ne peux pas le poser, et ce n'est pas un refus de ma
part — c'est l'application qui refuse, correctement.** Les cinq sont
`GESPERRT` ; sans `planbar`, aucun Einsatz ne se pose, donc aucun jour
≥ 22.10, ni en KW45 ni ailleurs. Mesuré sur **les deux** bundles (§1).

La cause est celle du temps ⑧ : **15 Dokumenttypen `Pflicht`**, dont les 13
Prüfungsscheine. Les deux sorties — déposer 75 pièces, ou décocher les
`Pflicht` — ne sont ni l'une ni l'autre à moi : la première fabriquerait des
données que la source ne prescrit pas, la seconde est une configuration du
monde.

**Ce que la demande de S2 établit, et qui vaut d'être noté** : sa recherche
indépendante (`/lohnmonat` → Mitarbeiter-Verlauf, les trois mois de
`monatsLeiste` × les cinq, réponse de l'app « In diesem Monat keine Einsätze
für <Nom> ») **recoupe la mienne par un autre chemin et un autre écran**. Deux
lignes qui ne partagent ni compte ni module arrivent au même mur. Ce n'est
pas une coïncidence : c'est le même verrou, vu de la paie et vu de la
Verwaltung.

Ses deux codes restent donc `BLOCKED_ENV` — mais **avec une cause nommée et
mesurée**, ce qui est un rendu, pas un échec.

## 3. Ce que je lui ai transmis en plus

- **Octobre clos, confirmé indépendamment** : j'ai capturé le refus mot pour
  mot au temps ⑦ (« Monat 2026-10 ist abgeschlossen — erst den Monat wieder
  öffnen »). Sa lecture est bonne, et ni lui ni moi ne l'avons rouvert.
- **La fenêtre de bascule** : `index-BpVJWF4F.js` → `index-D4ndsxHK.js` dans
  ]12:05:30 Z ; 12:08:03 Z], relevés directs — ses passes `D4ndsxHK` sont
  bien post-bascule et homogènes.
- **La latence, et le piège qu'elle tend** : tout geste Verwaltung met ~2 min,
  et **même un refus qui n'écrit rien met ~125 s**. Qui attend 1,5 s ou 4 s
  lit « rien ne part », et c'est faux — c'est la leçon de mon temps ④.

## 4. La fenêtre de bascule, corroborée par une horloge étrangère

S2 a confronté ses **onze** relevés à ma fenêtre ]12:05:30 Z ; 12:08:03 Z] :
son plus ancien horodatage est **12:27:45 Z**, son plus récent **13:10:16 Z**.
**Toute sa campagne tient donc après la fin de la bascule** — aucune de ses
passes n'a pu la traverser, ce que sa propre garde « homogène » affirmait
sans pouvoir en dire la raison.

Cela vaut dans les deux sens, et c'est pourquoi je le consigne :

- pour **lui**, ma fenêtre explique *pourquoi* sa garde ne pouvait pas dire
  autre chose — un auto-contrôle confirmé par une horloge qui n'est pas la
  sienne ;
- pour **moi**, ses onze horodatages, pris sur un autre compte et un autre
  module, **n'ont jamais vu `index-BpVJWF4F.js`**. Cela recoupe par l'extérieur
  que la bascule est bien tombée avant 12:27 Z, et donc **après** la fin de
  mes propres bancs (12:05:30 Z). Les deux relevés se tiennent.

La fenêtre de bascule du 25.10 peut donc être reprise comme **établie par deux
lignes indépendantes** : ]12:05:30 Z ; 12:08:03 Z], bornée au-dessus par le
premier relevé de S2 à 12:27:45 Z.

*(S2 signale par ailleurs avoir corrigé de son côté, auprès de `LOT QM
train 3`, une fenêtre de connexion `p-rolle-qm` décalée d'une heure — des
heures Z étiquetées comme locales. Noté ici parce que la correction touche un
relevé partagé ; elle est à lui, pas à moi, et je n'y ai pas touché.)*

## 5. Périmètre

Aucun compte ouvert hors du mien (`p-rolle-verwaltung`). Aucune ligne de
`DEMANDES-MA.jsonl` écrite ni modifiée. Rien créé, rien supprimé. La passe
du §1 est en lecture seule.
