---
name: caya-document-cockpit
description: "Caya (courrier postal scanné de Josan GmbH) : API GraphQL, recherche plein texte par montant, PDF en lien S3 signé lisible depuis la page Lexware"
metadata:
  node_type: memory
  type: reference
  originSessionId: 1e60e2af-7151-418f-8b3a-a259139d5a85
  modified: 2026-09-24T00:18:41.875Z
---

Caya = service de numérisation du courrier de Josan GmbH (app.caya.com, compte « AB », session active dans le navigateur interne le 24.09.2026). Les lettres sont aussi transférées en PDF vers josangpt5@gmail.com (flux « integrations@send.getcaya.com ») et le propriétaire en télécharge une partie dans `Downloads` (noms « 20260701T1204Z Expéditeur - Objet cmXXXX.pdf »).

**API** : `POST https://customer-api.caya.com/` (GraphQL, en-têtes `authorization` = jeton de la page, `apollographql-client-name: Web App`). Opération `searchContainerDocumentConnection`, variables `{count, where:{text}, orderBy:'createdAt_DESC'}`. Pour récupérer le jeton et le texte de la requête sans le sortir de la page : patcher `window.fetch` dans l'onglet Caya, lancer une recherche par le champ « Volltext & Datenfelder Suche », garder `authorization` et `query` dans `window`.

**Ce que la recherche voit** : le texte reconnu des lettres (un montant « 1.902,74 » ou un numéro « 050526.1 » retrouve la lettre), plus les métadonnées (senderName, subject, tags comme `rechnung`, `mahnung`, `inkasso`). Mots courts ou fréquents = bruit (« Pfungstadt » renvoie tout le courrier, adresse de Josan).

**PDF** : le champ `file` d'un document est une URL S3 présignée (12 h, `documents.usecaya.com`). Elle se lit par `fetch` depuis la page app.lexware.de (vérifié 24.09) : on peut donc déposer une lettre Caya dans Lexware sans disque (blob → `File` → `DataTransfer` sur `#grldPersonalVoucherUploadBtn`, voir [[lexware-zuordnung-mecanique]]).

**Ce que Caya ne contient pas** : les factures reçues par mail (Lemcke, Visconti, IONOS, STRATO, Odoo, Airbnb, Booking…). Caya = administrations, caisses, assurances, avocats, quelques fournisseurs papier (Hecker, Euronord, Stölting, DB InfraGO).
