# concept:v2_auftrag_ein_fakt_1219 — V2 · « Auftrag geändert » : un seul fait avec l'événement du serveur (A17 ; compte 2)

**Clé** : `read_from["concept:v2_auftrag_ein_fakt_1219"] = "an"` — livrée **AUS**. Lue par le client seulement (`src/modules/v2/propagation/geldAuftrag.js`).

**Profil** : kein eigener Bildschirm — dieselben Leser von „Auftrag geändert“ wie bisher (Chefin, Einsatzleiter, Projektmanager, Fahrgemeinschaft, Unterkunft, LNB); kein neues Recht, nichts für ein Mitarbeiter-Konto.

**Empfehlung: an.** Corrige un double compte, rien d'autre : un changement de commande lu par la V2 (`auftragEreignisse`) et le même
changement reçu du serveur (`zwilling_ereignis_melden`, art `sperrpause` du catalogue §12.1) portaient deux ids différents.

## Ce qui change

| | id de l'événement « Auftrag geändert » | serveur + lecture V2 du même projet |
|---|---|---|
| AUS (hier) | `ereignis:auftrag_geaendert:projekt:<id>` (forcé) | 2 faits, 2 causes dans le dossier |
| AN | celui de `ereignisNormalisieren` = celui du serveur : `ereignis:sperrpause:projekt:<id>` | 1 fait (2 annonces, 2 canaux), 1 cause |

Rien d'autre ne bouge : version, ce qui a changé, moment, texte, lecteurs, `frist: null`. Jamais de montant, ni client, ni nom.
Remarque : la fiche `concept-v2-events-factures-1219.md` voulait l'id forcé « pour ne pas se confondre avec Sperrpause entfällt » ;
le catalogue (`ereignisse.js`, ligne `auftrag_geaendert`, art `sperrpause`) et le serveur en font pourtant le même fait — c'est ce
double compte que le diagnostic de P (C1, A17) a relevé. La clé laisse le choix.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune frist, aucune escalade, aucune écriture (voreinstellung.js `MANUELL` contient
`auftrag_geaendert`) ; ni la paie ni les projets ne sont touchés.

**Valeurs par défaut** : aucune valeur à poser — seule la clé ; `frist: null` et `MANUELL` (voreinstellung.js) restent ceux d'avant
(Projekte : manuell, auf Wunsch des Chefs).

## Branchement

`geldAuftrag.js` n'a aucun importeur dans l'app (banc `events-factures-1219`, « aucun fichier de l'app n'importe geldAuftrag.js »).
Pas d'appelant naturel : `v2Signale` (anschluss/signale.js) est pur et ne reçoit que les verdicts et les faits ; l'hôte
`src/hooks/useC2Quellen.js` remplit le monde des règles du menu, pas les événements V2. Brancher = un canal neuf (lecture SELECT des
Nachträge → événements → `v2Signale`) : décision à prendre, hors A17.

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_auftrag_ein_fakt_1219"] = "aus"`) : l'id d'hier revient à l'octet
(app identique, même sortie qu'avant), rien n'a été écrit, rien n'est à défaire. Retrait complet : retirer la constante et le paramètre `einFakt` de `auftragEreignisse`.

Banc : `src/modules/v2/propagation/__tests__/a17-auftrag-ein-fakt-1219.test.js` (AUS = octet d'hier ; AN = un fait, rouge → vert).
