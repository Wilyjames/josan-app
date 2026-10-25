---
name: lexware-beleg-per-api-anlegen
description: "Poser une pièce Lexware entièrement par API, y compris pour une personne sans contact (Einmallieferant partagé), et identifier la pièce née d'un téléversement"
metadata:
  node_type: memory
  type: reference
  originSessionId: 1e60e2af-7151-418f-8b3a-a259139d5a85
  modified: 2026-09-24T14:51:49.276Z
---

24.09.2026, 36 pièces Tank posées d'un bout à l'autre. La chaîne complète, dans l'ordre.

Le dépôt du fichier ne peut venir que de Chrome (`mcp__claude-in-chrome__file_upload`). Le navigateur interne ne lit pas le disque et bloque tout accès à 127.0.0.1, fetch comme iframe. En revanche un `DataTransfer` sur `#grldPersonalVoucherUploadBtn` suivi d'un `change` fonctionne dans le navigateur interne si les octets sont déjà dans la page. Le `ref` de l'input Chrome change après chaque dépôt, donc un `find` avant chaque `file_upload`.

Lexware ne conserve que dix pages d'images par pièce. Un PDF de 52 pages n'en garde que dix, sans rien dire. Pour un Sammelbeleg, mettre plusieurs tickets par page, en planches.

La reconnaissance nomme la pièce d'après un ticket au hasard, souvent la station-service. Elle en tire un montant et une date qui servent à identifier de quel PDF vient la pièce : chercher ce couple dans l'index local des tickets. Le montant seul suffit presque toujours, et par élimination quand plusieurs personnes le partagent.

L'édition est un `PUT /capsa/capsa-rest/vouchers/v1/vouchers/{uid}` sur l'objet relu. Quatre refus rencontrés, chacun avec son remède :
`missing_entity` sur `contact` ou `contactId`, il faut un contactId réel, `contactProposal` est ignoré en écriture.
`contact_must_be_vendor`, le contact existe mais n'est pas fournisseur.
`invalid_category`, la pièce a été classée `SalesInvoice`, forcer `voucherType='PurchaseInvoice'`.
`invalid_content` sur `shippingDate`, mettre `null`.

Le point qui débloque tout : l'Einmallieferant créé une fois par l'éditeur donne un contactId générique, ici `81f1eae3-9ce1-4ebb-b99d-7e18f8e53418`, réutilisable par API pour n'importe quel nom. Le `name` posé sur la pièce est celui qui s'affiche. Plus besoin de l'éditeur ni de créer des contacts.

`billingState` passe de `unchecked` à `open`, jamais `checked` qui renvoie 500. Sans ce passage, le paiement est refusé par `invalid_state`.

Le paiement se pose en deux temps, `POST /bok-rest/voucherpaymentservice/v300/voucherPayment/paymentOptions` puis `POST /bok-rest/voucherpaymentservice/v101/voucherPayment`, suivi d'un `refreshExternalState`. `openAmount` vaut `null` quand la transaction est entièrement ouverte, ce qui se lit à tort comme zéro. Voir [[ein-unbekanntes-als-tatsache-zeigen]].

Il n'existe pas d'API de liste des pièces. Pour retrouver un uid, écrire dans le champ de recherche de la Belegliste, attendre sept secondes, cliquer la ligne, lire l'uid dans l'URL. Les lignes sortent en double du sélecteur `.grld-bs-list-group-item-hover`, comparer les textes avant de crier à l'ambiguïté.

Lié à [[lexware-zuordnung-mecanique]] et [[lexware-zuordnung-regel]].
