---
name: lexware-zuordnung-regel
description: "Lexware (ex-lexoffice) : une Zuordnung d'Umsatz se fait avec un Beleg ; par catégorie seulement pour Kfz-Steuer, Sozialversicherung, Geldtransit et les mouvements sans pièce par nature"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 1e60e2af-7151-418f-8b3a-a259139d5a85
  modified: 2026-09-24T05:29:07.690Z
---

Règle posée par le propriétaire le 23.09.2026 pendant la Zuordnung des Umsätze dans Lexware (app.lexware.de, compte Josan GmbH) :

- **Pas de Zuordnung sans Beleg.** Chaque Umsatz bancaire s'apparie à un Beleg existant (onglet « BELEG WÄHLEN » de la boîte « Umsatz zuordnen »). Si aucun Beleg ne correspond, l'Umsatz reste ouvert, on ne le « catégorise » pas pour le faire disparaître.
- **Exceptions** qui se font par catégorie (onglet « KATEGORIE WÄHLEN ») : la **Kfz-Steuer**, la **Sozialversicherung**, le **Geldtransit** (umbuchung entre comptes propres) « ou etc. », c'est-à-dire les mouvements qui n'ont par nature aucune pièce. Mais « la plupart doit se faire avec Beleg ».

**Why:** la traçabilité comptable passe par la pièce ; une écriture par catégorie sans pièce est ce que le Steuerberater refuse. Lexware le dit lui-même dans la boîte (« ordne immer einen Beleg zu »).

**How to apply:** avant d'apparier, sortir la liste des Belege ouverts et celle des Umsätze ouverts, matcher par montant, numéro de facture dans le Verwendungszweck et nom du contact ; en cas de doute (nom différent, montant partiel), demander à le propriétaire au lieu de forcer. Voir [[finanzportal-app]] pour l'autre outil de factures.

Faits Stadt Pfungstadt (Kassenzeichen 140854.300.1, Debitor 140854), établis le 24.09 par le Kontoauszug de la Stadtkasse du 22.06.2026 : la ville ne réclame que la Gewerbesteuer 2026 (4 × 1 030,38 = 4 121,52, échéances 15.02/15.05/15.08/15.11) ; les arriérés 2025 (3 776,94) sont chez le Landkreis Darmstadt-Dieburg (Vollstreckung, Ratenplan AE 2026/12995-rg, 350/mois dès le 15.07.2026, IBAN DE77 5085 0150 0033 2001 14). Les virements 2026 « Debitor 140854 » à la Stadtkasse (IBAN DE47…) règlent donc 2026 ; dans Lexware ils sont sur la pièce « Bescheid 02.01.2025, 4 121,52 » (même montant, le Bescheid vaut pour les années suivantes). Les vieilles pièces 2023 (2 060,76) et Landkreis 2024/10607-rg (1 458,68) ne sont plus au compte de la ville : à clore par le propriétaire/Steuerberater. Les boîtes Outlook exportées (`Josan-Mails\outil\*.pst`, script `find-mail.cjs`) sont la source pour les documents Microsoft, Stadtkasse, Landkreis.

Sources de pièces, état au 24.09 07 h 30 : TOUT a été fouillé (Lexware, Downloads, WhatsApp exportés, boîtes Outlook info@ et accounting@, Gmail = Caya seulement, Caya, SharePoint et OneDrive Josan GmbH indexés avec lecture d'image : index `scratchpad\sp2-index.json`, script `sp_full_index.py`, cache `sp2-text`). Le SharePoint n'est lisible que si OneDrive tourne (fichiers à la demande) ; ne pas le démarrer soi-même, demander. JOSAN Cockpit : le module Kraftstoff n'est pas en service (le propriétaire, 24.09). Les tickets des salariés vivent dans le groupe WhatsApp « JOSAN - TANKBELEG » (export du 07.05 sur le bureau OneDrive `Einsatzplanung\Josan GmbH\Desktop`) et `Desktop\Dekstop5\Carburant calcul\<salarié>` (avril). Les reçus Airbnb/Booking partent sur la boîte de celui qui réserve (Alex Nguefack). Ce qui manque ne viendra que de le propriétaire (nouvel export Tankbeleg, boîte d'Alex, portails fournisseurs).

Pièces saisies à tort avec TVA : les loyers Hecker 050526.1 et 110626.1 portent « keine Umsatzsteuer (§ 4 Nr. 12 / § 19 UStG) » mais sont à 19 % et journalisées ; un bailleur privé ou un petit logeur facture souvent sans TVA, vérifier la mention avant de valider.

Détails d'instrument (23.09) : le navigateur interne scalé à 1400 px ne transmet pas bien les clics par coordonnées sur Lexware ; les boutons MUI se déclenchent par `.click()` en JS, la ligne du DataGrid par une séquence pointerdown/mousedown/click sur la cellule `data-field="assignment"`, et l'Autocomplete Kategorie par le setter natif de `value` + événement `input`.
