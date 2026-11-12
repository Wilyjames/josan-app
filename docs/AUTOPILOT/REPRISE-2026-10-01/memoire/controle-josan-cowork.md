---
name: controle-josan-cowork
description: "Contrôle administratif et financier Josan GmbH (cahier PROMPT_COWORK_JOSAN.md) — règles de le propriétaire, dossier de travail, point de reprise 23.09.2026"
metadata:
  node_type: memory
  type: project
  originSessionId: fc1045ee-129b-4f28-97e2-b428a4dde7b8
  modified: 2026-09-23T19:18:53.877Z
---

Travail lancé le 23.09.2026 sur le cahier `C:\Users\wilfr\Downloads\PROMPT_COWORK_JOSAN.md` (contrôle des dossiers créanciers de Josan GmbH, période à partir du 01.06.2026). Dossier de travail : `C:\Users\wilfr\Josan-Mails\Controle_Cowork\` (hors dépôt git). Point de reprise : `ETAT_REPRISE.md` de ce dossier ; source unique des dossiers : `registre.json` ; livrable : `PILOTAGE_JOSAN.xlsx` (rebâti par `outil\pilotage-bauen.cjs`).

Règles données par le propriétaire le 23.09.2026, à respecter dans toute reprise :
1. Aucune écriture dans le classeur Eingangsrechnungen (copie locale de SharePoint) ; les corrections restent des propositions.
2. Aucun mail envoyé, jamais, sans son « Envoie ce mail » ; les brouillons vont dans `Brouillons\`.
3. Tout changement passe par lui d'abord, ici, dans la conversation.
4. Gmail (josangpt5@gmail.com) = boîte des transferts CAYA (PDF des courriers postaux) ; la période s'applique à la date du scan CAYA, pas à la date Gmail.

**Why:** ce contrôle touche des créanciers, des Pfändungen et des accords de paiement : une écriture ou un envoi non validé engage l'entreprise.

**How to apply:** relire `ETAT_REPRISE.md` avant tout geste, présenter chaque dossier au format du §11 du cahier, rédiger les mails en allemand sans les envoyer, ne toucher ni au classeur ni à Gmail ni à Outlook en écriture. Sources : PST export dans `Josan-Mails\outil\info@josan-gmbh.de.pst` (index dans `index\pst-code`), Excel v8 (1) du 23.09 (index dans `index\excel`), Gmail (index dans `index\gmail`). Outils réutilisables dans `outil\` (dossier-auszug.cjs, fiches-roh.cjs, excel-abgleich.cjs, pilotage-bauen.cjs). Voir aussi [[pas-d-agents]] (deux agents max, RAM) et [[finanzportal-app]].

Point au 24.09.2026 : trois PDF livrés dans `Fiches\` (traitement des 62 dossiers en simulation, rapport sur les 9 exigences de la cheffe, exigences avec traitement), régénérables par `node outil\bericht-pdf.cjs` (données `outil\bericht-daten-A/B/C.cjs`). le propriétaire veut les résultats uniquement dans des PDF : ligne Excel exacte à saisir, courriel de négociation, virement simulé avec IBAN et Verwendungszweck, pour qu'il exécute lui-même.
Lecture CAYA à l'écran possible : viewport 1600x1200, champ « Seite » de la visionneuse + Entrée, loupe « + » de la visionneuse ; `zoom` du panneau et la molette ne marchent pas. Les données extraites par CAYA (IBAN, montant) sont dans get_page_text. Lectures consignées dans `index\caya-gelesen\`.
Piège : ne jamais citer un fait de dossier de mémoire ; relire `registre.json` et `index\excel\zeilen.jsonl` (le 24.09, des brouillons écrits de mémoire inversaient Leonhard Weiss et Lemcke/Visconti).

Point au 24.09.2026 matin : CAYA lu EN ENTIER depuis le 01.06 (399 scans + 75 à l écran, journal `index\caya-gelesen\lesung-2026-09-24.md`). 82 dossiers : `bericht-daten-D.cjs` (nouveaux J063 à J082) et `bericht-daten-K.cjs` (25 réécrits, priorité sur A/B/C). Décisions de le propriétaire du 24.09 : J001 Finanzamt clos, aucune action ; « ignore les rechnungsablehnung » (factures de Josan refusées par DB ou Leonhard Weiss hors rapport).
Piège corrigé : le « blocage DB de 300 000 € » était une invention des premiers brouillons ; en réalité DB Fahrwegdienste a résilié le contrat-cadre au 15.07.2026 et réclame 305 157,24 € de dommages qu elle compense (J067). Ne jamais écrire à un créancier une cause non lue dans une pièce.
Lecture CAYA rapide : GraphQL `containerDocumentPspdfkit` (jwt) puis PSPDFKit `/auth` et `page-N-text` ; fonctions `__lesen`/`__batch2` à redéfinir après tout rechargement de l onglet.
