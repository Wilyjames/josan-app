# fuhrpark:anfrage_glocke_weg_1121

- **Clé** : `app_config.read_from["fuhrpark:anfrage_glocke_weg_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `fzAnfrageGlockeWegAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/fuhrpark/repository.js` (`fzAnfrageAntworten`), appelé par `fahrzeugAnfrageErledigen` et par `loeschen` (clôture des demandes ouvertes d'un véhicule supprimé).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-fz-anfrage-glocke-weg-1121`, n°160, VIVANT en prod — constat ASM 3h1o). Aucune migration.

## AUS (défaut)
La prod : la réponse part chez `ma:<maId>` sous `fz-anfrage:<id>` ; la cloche du Fuhrpark (`dispo:fuhrpark`, même id) n'est pas retirée — en notifications = tables elle reste ouverte pour toujours (en KV elle disparaissait seulement par collision d'ids).

## AN
- Retrait de `fz-anfrage:<id>` (id exact), puis la réponse chez le MA sous un id propre `fz-anfrage-antwort:<id>` (même titre, texte, type, cible). Un retrait par un profil Dispo vise l'id chez tous les destinataires (`notify/index.ts`) : l'id propre garantit qu'il ne touche jamais la réponse.
- En tâche de fond : le geste ne les attend pas. Un retrait qui pend est borné à 4 s (`FZ_ANFRAGE_GLOCKE_FRIST_MS`) ; un retrait en échec n'empêche pas la cloche du MA.
- La même réponse reposée ne fait rien (règle d'avant : retour sans écriture).

## Ce qui ne change pas
La demande, sa clôture, le Verlauf, les droits, le texte des cloches. Les cloches `fz-anfrage:<id>` déjà ouvertes en base avant l'allumage ne sont pas touchées (nettoyage : geste à part, n°144/227).

## Preuve
`src/__tests__/m8-nuit-1121/fz-anfrage-glocke-weg.test.js` (monde « tables » simulé : AN réponse et suppression, ordre retrait → envoi, réponse reposée, retrait qui pend ou échoue, témoin des cartes, témoin AUS appel pour appel).

## Retour arrière
Retirer la valeur.
