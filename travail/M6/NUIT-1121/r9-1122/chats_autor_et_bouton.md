# R9 staging : eigen_eintrag.chats_autor + kraftstoff:chat_zuruecknehmen_knopf_1121 (22.11.2026, de 11:50 à 12:06 UTC)

## Verdict : OUI (avec une réserve à trancher par M3, voir « Modifier son propre message »)

- Les gestes que l'app offre restent permis avec la garde allumée : **0 refus nouveau**. Ces gestes sont :
  - envoyer un message (Leitstand ; Mitarbeiter par ses deux portes RPC) ;
  - retirer son propre message (Leitstand).
- Sous AN, les gestes interdits sont refusés : **HTTP 403, code 42501, hint `chats_autor`**, et la base n'a pas changé (fil relu avant et après chaque refus : identique).
- Fin de l'essai : les deux clés sont laissées **ALLUMÉES** au staging.
  - `eigen_eintrag.chats_autor` = `"an"` ;
  - `kraftstoff:chat_zuruecknehmen_knopf_1121` = `"an"` ;
  - la porte `kraftstoff:chat_zuruecknehmen` reste à `"an"`.

## Valeur attendue par la garde : `"an"` (pas `"ein"`)

- La garde lit `public.fuelreq_chats_garde_an()` (migration `20261121120000_n143_fuelreq_chats_garde.sql`). Le test est : `coalesce(read_from->>'eigen_eintrag.chats_autor','') = 'an'`.
- Les valeurs `"ein"`, `true` et `"AN"` laissent la garde **ÉTEINTE**. La commande suggérée avec `'ein'` n'aurait donc rien allumé.
- Au staging, la fonction contient bien `= 'an'`.

## Ce que la garde voit

- Le déclencheur `trg_18_fuelreq_chats_garde` est de type BEFORE INSERT OR UPDATE sur `public.app_state`, avec la condition **`WHEN (new.key = 'state:fuelreq')`**.
  - Il ne juge que le tableau `chats` du fil « Chat zur Transaktion » des Tankbelege (module Kraftstoff).
  - Les sessions serveur (auth.uid() nul) ne sont pas jugées.
- Les autres chats ne passent pas par ce déclencheur. Leur stockage :
  - le Kommunikation, Plan- et Dispo-Chat sont dans `app_state` avec des clés `chat:konv:%` (garde propre `trg_15c`) ;
  - le Team-Chat est dans la table `team_gruppen_nachrichten` (`trg_15_a21`).
- La garde refuse 4 choses, toutes pour un message du fil :
  - (a) retirer un message (`retrait`) ;
  - (b) écrire un message neuf au nom de l'autre camp (`auteur`) ;
  - (c) faire un changement autre que l'ajout de la marque `zurueckgenommen` (`geaendert`) ;
  - (d) marquer un message d'un autre camp (`auteur`) ou de plus de 30 minutes (`frist`).
- Les deux camps sont « ma » et « kraftstoff ». Tout compte du bureau compte comme « kraftstoff ».

## Méthode

- Requêtes HTTP réelles vers le REST et les RPC du staging, avec le jeton de session de chaque compte. Le jeton vient d'une vraie connexion à l'app (Playwright).
- Chaque requête reproduit celle de l'app :
  - **Leitstand / bureau** : ce que `storage.set` envoie. On lit `app_state` (valeur et version), puis on envoie un `PATCH app_state?key=eq.state:fuelreq&version=eq.V` (écriture conditionnée par la version, CAS).
  - **Mitarbeiter** : `rpc/app_state_eigen_lesen`, puis `rpc/app_state_eigen_schreiben_eintrag` avec `p_basis`. C'est la porte que l'app prend au staging, où `eigen_eintrag.state:fuelreq` = `"ein"`. L'ancienne porte `rpc/app_state_eigen_schreiben` a aussi été mesurée.
- Comptes utilisés :
  - r9-m6-1117 : Administrator, camp kraftstoff, joue le Leitstand ;
  - r9-ma-1118 : Mitarbeiter ;
  - r9-buero-1118 : bureau, rôle fuhrpark ;
  - aucun compte r9 n'a le seul rôle Verwaltung.
- Fil de test : la transaction de r9-ma-1118, ouverte pour cet essai. Sa demande fictive de 0,00 €, déjà déposée par r9-ma, a été acceptée par r9-m6 via l'app (« Annehmen & senden »). Seul fil entre deux comptes r9 ; aucun autre fil n'a été touché.
- Toutes les requêtes `glocke_*` ont été interceptées et avortées (page.route). Aucune cloche n'a été envoyée.
- 0 erreur de page sur les 5 sessions.

## Tableau geste × AUS/AN

| Geste (compte) | AUS (garde absente) | AN (garde "an") | Nouveau refus ? |
|---|---|---|---|
| Envoyer un message (Leitstand, PATCH CAS) | 200, fil +1 | 200, fil +1 | non |
| Envoyer un message (MA, `eigen_schreiben_eintrag`, porte réelle) | 200, fil +1 (×2) | 200, fil +1 (×2) | non |
| Envoyer un message (MA, ancienne porte `eigen_schreiben`) | 200, fil +1 (×2) | 200, fil +1 (×2) | non |
| Envoyer un message (bureau fuhrpark r9-buero) | pas de droit de lecture de `state:fuelreq` (0 ligne), aucun envoi possible | idem | non (identique) |
| Retirer son propre message, moins de 30 min (Leitstand) | 200, marque posée | 200, marque posée | non |
| Retirer son propre message (MA, les deux portes) | 200 `unveraendert`, rien écrit | 200 `unveraendert`, rien écrit | non (identique ; limite connue, hors périmètre de la garde) |
| Modifier le texte de son propre message (MA, les deux portes) | 200 `unveraendert`, rien écrit | idem | non |
| **Modifier le texte de son propre message (Leitstand, PATCH brut)** | 200, texte changé | **403 42501 `chats/<id>/geaendert`**, fil inchangé | **oui, mais ce geste n'existe pas dans l'app** (voir réserve) |
| Retirer le message d'un AUTRE (Leitstand marque un message MA) | 200, marque posée (sur un message de test) | **403 42501 `chats/<id>/auteur`**, fil inchangé | refus voulu |
| Modifier le message d'un AUTRE (Leitstand, texte d'un message MA) | 200, texte changé (sur un message de test) | **403 42501 `chats/<id>/geaendert`**, fil inchangé | refus voulu |
| Ôter un message du fil (Leitstand) | non joué en AUS (aurait effacé un élément ; mesuré à 1 ligne acceptée par l'essai précédent, en transaction annulée) | **403 42501 `chats/<id>/retrait`**, fil inchangé | refus voulu |
| Écrire au nom du MA (Leitstand, `von=ma`) | non joué en AUS (même raison) | **403 42501 `chats/<id>/auteur`**, fil inchangé | refus voulu |
| Retirer le message du Leitstand (MA, porte réelle) | 200 `unveraendert`, rien écrit | idem | non (déjà impossible) |
| Chat d'un autre module (Plan, Team, Kommunikation) | voir « Limites » | non jugé par trg_18 (`WHEN key='state:fuelreq'`) | non (par construction) |

- Relecture de la base pour chaque refus sous AN : empreinte md5 du fil identique avant et après (5 refus sur 5).
- Toutes les écritures acceptées font avancer la version de 1 (de 318 à 337 sur l'essai).

## Réserve : « modifier son propre message »

- M3 classe ce geste comme permis. Or aucun écran Kraftstoff ne le propose :
  - le dépôt n'a que `chatSenden` et `chatZuruecknehmen` ;
  - `TransaktionsChat.jsx` n'a pas de bouton de modification.
- Seule une écriture REST brute du bureau peut changer un texte. Sous AN, elle est refusée (`geaendert`), comme la migration le prévoit (« toute autre modification d'un message existant → refus »).
- Côté MA, la modification était déjà sans effet en AUS (`unveraendert`).
- **Aucun geste de l'app ne prend donc de refus nouveau.** Si M3 tient à ce qu'un texte reste modifiable, la garde doit changer : ce sera NON tant qu'elle ne change pas.

## Limites

- **Autre module** : aucun échange Plan-, Team- ou Kommunikation-Chat n'existe entre comptes r9 (0 clé `chat:konv:%` ne contient un compte r9). Pour ne rien écrire hors d'un fil r9, l'absence de refus nouveau y est prouvée par la définition du déclencheur relue au staging, pas par un envoi HTTP :
  - `WHEN (new.key = 'state:fuelreq')` sur `app_state` ;
  - le Team-Chat est dans une autre table.
- **Bouton à l'écran** : il n'a pas été recliqué sous AN. La requête qu'il envoie (PATCH CAS avec marque) est celle mesurée ci-dessus, acceptée. L'essai précédent avait validé le bouton, le motif, le toast et la cloche avec la garde éteinte.
- **Frist (> 30 min)** : non rejoué en HTTP. Mesuré en transaction annulée par l'essai précédent (42501 `frist`).
- **Verwaltung** : aucun compte r9 n'a ce rôle seul. r9-m6 porte aussi le droit `verwaltung`. Le compte bureau (fuhrpark) ne lit pas `state:fuelreq`, en AUS comme en AN.
- **Données de test laissées au staging** (fictives, aucun DELETE) :
  - le fil de test contient 14 messages (8 MA, 6 Leitstand, dont 3 marqués « zurückgenommen ») ;
  - en AUS, 1 message MA de test a été marqué et retouché par le Leitstand, et 1 message Leitstand retouché ;
  - la demande r9-ma est passée à « angenommen » (0,00 €).
- **Concurrence** : d'autres agents écrivaient au staging. Les écritures CAS relisent la version en cas de collision (aucune collision constatée).

Scripts : `r9-1122/ca/mess.cjs` (AUS/AN, bureau + MA ancienne porte), `ma2.cjs` (MA porte `_eintrag`), `annehmen.cjs` (fil de test). Sorties : `out-AUS.json`, `out-AN.json`, `out-eintrag-AUS.json`, `out-eintrag-AN.json`.
