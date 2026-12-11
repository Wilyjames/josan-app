# ln:design_1211 (client) — le LN-Postfach « Eingang », en propre
Ordre de la propriétaire, 11.12 (hotfix) : les écrans Leistungsnachweis « font grossier » — chips et libellés énormes, titres et compteurs lourds, barre Gruppieren/KW trop haute, boîtes vides en pointillés pour 0 Nachweis, triple imbrication Baustelle › KW › carte (la Baustelle répétée), « Prüfen » en barre pleine largeur.
Clé lue par `schalterAn` (`src/lib/schalterKarte.js`) dans `src/modules/ln/lnDesign1211.js` ; AN seulement si la carte dit `"an"`.
AN :
- la racine de `LnEingangTafel` porte la classe `ln-d1211` ; la feuille `src/modules/ln/lnDesign1211.css` (importée par la tafel) ne s'applique que sous elle (et, par `:has`, aux onglets et compteurs du Postfach qui l'entoure) ;
- filtres (tête commune ModulNavigation, non touchée) : chips compactes, libellés petits, compteurs en pastilles discrètes ; la rangée Baustelle tient sur une ligne et défile à l'horizontale (dans le Sheet du téléphone : à la ligne, hauteur bornée) ;
- « Gruppieren nach » et le KW-Schalter : une barre basse ;
- un zustand à 0 porte `lnd-leer` : une seule ligne « Libellé · 0 » (+ son satz, tronqué), plus de boîte en pointillés ;
- un seul niveau de bordure : zustand = titre de section, Baustelle = bandeau clair, KW = petit sous-titre, Nachweis = ligne-carte sans répéter la Baustelle ; « Prüfen » = bouton compact à droite ;
- chips Baustelle qui ne diffèrent que par espaces/casse/parenthèses (« ( FSG ) X » / « (FSG) X ») : réunies À L'AFFICHAGE (valeur `lnd:<libellé normalisé>`, comptes additionnés) ; le filtre de la chip réunie garde toutes les variantes. Aucune écriture, aucune donnée renommée.
- 390 px : pas de défilement horizontal de page ; sombre : jetons de la maison (`--tinte`, `--linie`, `--flaeche`, `--akzent`).
AUS : la tafel d'hier à l'octet (empreinte au banc) ; la feuille est chargée mais aucune règle ne s'applique.
Allumage : `value || jsonb_build_object('ln:design_1211','an')`. Retour : `'aus'` (ou retirer la clé). Paie : rien.
Banc : `src/modules/ln/__tests__/ln-design-1211.test.jsx`.
