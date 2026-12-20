# concept:v2_abschluss_ln_1220 — „Meine Signale“: LN abgelehnt erst erledigt mit annehmbarer Fassung beim berechtigten Empfänger (Konzept §12.1, l. 897)

**Clé** : `read_from["concept:v2_abschluss_ln_1220"] = "an"` — AUS par défaut (absente). Client seulement, lue dans la carte
`read_from` déjà lue par `v2Signale` (`src/modules/v2/anschluss/signale.js`, même voie que `concept:v2_audit_12_1219`) ; aucune lecture de plus.
Il faut AUSSI les clés d'hier de « Meine Signale » et des faits du serveur (`concept:signale_v2_1216`, `concept:v2_signale_1218`,
`concept:v2_echte_daten_1217`, `concept:v2_terrain_l1_1218`, `concept:v2_audit_terrain_1218`) : sans elles, aucun dossier « LN abgelehnt » n'existe en V2.

**Retour** : sous la clé, la ligne d'un dossier « LN abgelehnt » dit où en est la pièce après le refus
(« Annahme beim berechtigten Empfänger: nicht gelesen », « Neue Fassung eingereicht, … offen », « Annehmbare Fassung (Version n) vom
berechtigten Empfänger angenommen am TT.MM.JJJJ ») ; si « Ergebnis geprüft » est posé sans pièce acceptée lue, la ligne RESTE, avec « nicht abgeschlossen: … ».

**Profil** : die Profile mit Planrecht, die V2-Signale in „Meine Signale“ sehen (wie `concept:v2_terrain_l1_1218`). Ein Mitarbeiter: nichts.

**Rückweg** : clé ≠ "an" → `abschlussStand` rend l'objet d'hier, `v2Signale` n'ajoute aucun champ `lnAbschluss`, `meineV2Signale` rend
les lignes d'hier (banc : sérialisation identique avant/après, calculée à l'exécution). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept §12.1, tableau, ligne « LN rejeté ou incomplet » (l. 897) : le dossier se clôt sur « une version recevable et prise en compte par le
destinataire habilité ». Avant : le seul critère de clôture était la marque « Ergebnis geprüft » du profil qui agit (`abschlussStand`), et la
ligne disparaissait de « Meine Signale » dès cette marque ; aucune clôture ne dépendait d'une pièce acceptée et reçue (seul l'événement `ln_abgelehnt` existait).

## Ce que fait la clé AN
- Dossier dont une cause est `ln_abgelehnt` : fermé seulement si la marque « Ergebnis geprüft » est posée **et** la pièce lue est
  recevable et acceptée par le destinataire habilité (`lnAnnahme`, `propagation/audit12.js`) : `status = "akzeptiert"`, contrôleur
  `geprueft_von` présent (jamais affiché), date `geprueft_am` lue (TT.MM.JJJJ, jour de Berlin) ; si la version refusée est connue, seule une version plus récente compte.
- Pièce non lue → « nicht gelesen », le dossier reste ouvert (jamais « angenommen » par défaut).
- Les autres dossiers : inchangés. Canal « still », aucun envoi, aucune écriture. Ni paie, ni Projekte, ni motif, ni personne, ni id.

## Ce qui manque (dit tel quel)
Aucune lecture V2 ne rattache aujourd'hui la pièce (`leistungsnachweise` : status, version, geprueft_von, geprueft_am) au fait
`ln:<objektRef>` du serveur : `v2_ln_ruecklauf_lesen` (migration 20261219693000) ne rend aucun identifiant. `v2Signale` reçoit donc
`lnAnnahmen = null` → « nicht gelesen » partout, et aucun dossier LN refusé ne se ferme. Une lecture avec ce rattachement demande une
migration : non écrite dans ce lot (signalée à COORD3).

## À allumer avec
Les clés ci-dessus (déjà AN en prod pour « Meine Signale »). Utile seulement quand la lecture de la pièce existera ; AN avant : la ligne
dit honnêtement « nicht gelesen » et ne se ferme plus sur la seule marque.

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/propagation/audit12.js` (`abschlussLnAn`, `lnDossier`, `lnAnnahme`, `datumText`, `lnAbschluss`, 3e argument de `abschlussStand`),
`src/modules/v2/anschluss/signale.js` (`v2Signale` : `lnAnnahmen`, champ `lnAbschluss` ; `meineV2Signale`) ; ligne dans `src/modules/v2/pilot/plan.js`.
`src/modules/v2/ln/ruecklauf.js` : non touché (ses bancs exigent qu'aucun fichier de l'app ne l'importe).

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/propagation/__tests__/abschluss-ln-1220.test.js` : clé AUS = octet (abschlussStand, v2Signale, meineV2Signale) ; AN : la
marque seule ne ferme pas, pièce non lue « nicht gelesen », pièce acceptée lue → fermé, autres dossiers inchangés, aucun appel réseau.

## Standardwerte
Aucune valeur à régler. Statut qui ferme : `akzeptiert` (vocabulaire `ln_status` : angefordert, eingereicht, abgelehnt, akzeptiert).
