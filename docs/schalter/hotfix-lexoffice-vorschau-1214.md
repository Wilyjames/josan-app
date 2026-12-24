# hotfix:lexoffice_vorschau_1214 — « Vor dem Senden prüfen » (AUTO-GELD, 14.12.2026, HOTFIX)

Ordre de la propriétaire : « l'envoi à Lexoffice n'est pas parfait. Où sont les détails ? Le nom du Beleg, là où on règle le
montant, etc. On doit pouvoir TOUT paramétrer avant l'envoi. »

- **AUS (absente)** : la prod d'hier, à l'octet. Le bouton « An Lexoffice freigeben » ouvre le formulaire d'hier
  (Bezeichnung, Betrag). La fonction de bord n'appelle rien de neuf. L'avertissement de l'Abgleich garde sa phrase.
- **AN** : « An Lexoffice freigeben » ouvre la feuille **Vor dem Senden prüfen**, sans aucun envoi au clic.
  - **Champs modifiables** :
    - Name der Person (24.12., réponse du Chef : c’est ce nom qui rattache le virement tout seul ; hier « Lieferant (Tankstelle) ») → `contactName` ;
    - Bezeichnung / Verwendungszweck → `remark` ;
    - Belegdatum → `voucherDate` ;
    - Leistungsdatum → dans la Bemerkung (« · Leistungsdatum: TT.MM.JJJJ ») depuis le 24.12. : Lexware refuse `shippingDate` sur une facture d'achat ;
    - Fälligkeit (optionnelle) → `dueDate` ;
    - Bruttobetrag ;
    - MwSt-Satz (19 / 7 / 0) et MwSt-Betrag ; le Netto est calculé ;
    - Kategorie → `categoryId`, avec le sélecteur maison des catégories d'achat **lues** chez Lexoffice.
  - **Catégories** : la fonction de bord fait un GET /v1/posting-categories une fois par jour, en mode réel seulement, et
    les met dans la table `kraftstoff_lexoffice_kategorien`. Aucun id n'est inventé. Liste vide : la catégorie d'hier
    reste, en lecture, avec l'explication.
  - **Person / Kostenstelle** : case « In die Bemerkung übernehmen », cochée par défaut. Elle ajoute « · Person: … » à
    la Bemerkung, et la feuille montre la Bemerkung telle qu'elle partira. L'API vouchers n'a pas de Kostenstelle.
  - **En lecture, avec la raison** : Belegnummer TB-… (sert au dédoublonnage).
  - **Aperçu** des pièces.
  - Chaque valeur changée porte « geändert · vorher: … ».
  - « An Lexoffice senden » appelle `kraftstoff_lexoffice_vorschau_senden`. Dans **une** transaction : la surcharge
    (colonne `vorschau`), la trace (journal `aenderungen`, avec `feld` « vorschau.<clé> », vorher, nachher, von, am),
    puis la Freigabe d'hier. « Abbrechen » n'écrit rien.
  - La fonction de bord lit `kraftstoff_lexoffice_vorschau_werte` et `kern.js voucherDaten` envoie exactement ce qui a
    été réglé. Sans surcharge, c'est le payload d'hier.
  - L'Abgleich sans résultat affiche « Noch nicht in Lexoffice — wird beim Senden angelegt (geprüft …) ». Le sens est
    vérifié dans le code : Lexoffice a été interrogé (même numéro, ou même montant à ±1 jour) et rien n'a été trouvé.
- **Serveur** : migration `20261214161000_hotfix_lexoffice_vorschau.sql`, additive.
  - Inverse : `supabase/rollback/…_inverse.sql`. Il retire les fonctions et garde la colonne et la table des catégories. Éteindre la clé AVANT.
- **ORDRE D'ALLUMAGE** :
  1. poser la migration ;
  2. déployer la fonction de bord `lexoffice-tankbeleg` (`--no-verify-jwt`, voir l'en-tête d'index.ts) ;
  3. seulement ensuite, `read_from["hotfix:lexoffice_vorschau_1214"] = "an"`.

  Si la clé est allumée avant le déploiement, les surcharges sont enregistrées mais ne partent pas.
- **Pour plus tard** (non fait, noté) :
  - `contactId` : un fournisseur réel au lieu du contact collectif ;
  - plusieurs lignes ou plusieurs taux par Beleg.
- **Paie** : aucun lien. Ni Kraftstoff-Konto, ni Lohnabzug.
- **Bancs** : `src/__tests__/hotfix-lexoffice-vorschau-1214/`.
