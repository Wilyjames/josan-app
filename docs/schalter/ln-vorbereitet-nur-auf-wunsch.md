# Interrupteur `ln:vorbereitet_nur_auf_wunsch` (HOTFIX LN-PAPIER, 12.11.2026)

Demande du propriétaire (via M2, 16:3xZ et 16:4xZ) : « Le LN vorbereitet par l'application, c'est uniquement sur commande, dès le départ ; sinon le papier fait foi. Le LN-Manager doit pouvoir selbst hochladen le LN reçu par WhatsApp. »

- Où : `app_config.read_from["ln:vorbereitet_nur_auf_wunsch"]`. Valeur `"an"` = allumé. Absent, autre valeur ou carte illisible : AUS.
- Code : `src/lib/lnPapier.js` (interrupteur, photo → PDF, « erhalten »), `src/lib/dokument/planFolger.js` l.149 (`lnPapierGilt`, fin de fichier), `src/lib/nachweis.js` l.334 (`block.nachweis.vorbereitet`).

## AUS (défaut) : comme aujourd'hui
- Le Wochenplan fait naître un LN préparé pour chaque grappe de chantier (planFolger, Wortlaut 452/516).
- Source (c) du LN-Management : PDF seul. Le dépôt vaut « hochgeladen ».

## AN
- (b) Schicht-Detail → « Auftrag und Nachweis » : une case « LN vorbereitet (App) » par Kasten. Défaut : NON.
- (c) Une grappe dont AUCUN Kasten n'a la case cochée ne reçoit AUCUN LN préparé, et rien n'est rangé (bilan `ln_papier`). La Checkliste reste.
- (a) LN papier reçu (WhatsApp, galerie ou fichiers du téléphone) :
  · Baustellen-Postfach (n'importe quel chantier et période où il a des jours au plan) et LN-Management (box) : photo JPG/PNG (HEIC si le navigateur sait la lire, comme sur iPhone) ou PDF ;
  · une photo est CONVERTIE EN PDF à la source : le magasin reste « que du PDF » (Wortlaut 23.10) ;
  · déposé par lnb, master ou chefin (garde `ln`) : le LN est « erhalten » et le haken « LN liegt vor » est posé. La Prüfung du contenu reste un geste à part (S67).
- Rien de déjà rangé n'est effacé ni archivé. Les LN préparés existants restent.

- (b') Écran du LN-Manager, « 07 BAUSTELLEN OHNE LN/RE » (LnManagementView) : sur chaque ligne de Schicht, un sélecteur « LN : Vorbereitet | Papier » et un bouton « 📎 LN hochladen » (photo ou PDF, déposé sur CE Schicht → erhalten + haken). Réservé à lnb, master et chefin.
  · Le lnb n'écrit pas le plan : le choix est rangé dans state:ln sous `<tag>|<bi>|lnart`. Cette forme n'est jamais un index de jour, et le miroir des tables ne la recopie pas.
  · Ordre : le choix du LN-Manager, sinon la commande du Kasten (KastenAuftrag), sinon PAPIER.
  · Passer à « Papier » arrête la préparation et la mise à jour du LN de ce Schicht. Rien n'est effacé.
- Banc des droits, profil par profil : les 15 d'ALLE_PROFILE + mitarbeiter + sans profil. OUI : lnb, master, chefin. Les autres sont refusés. Sous AUS : personne.
- Banc réécrit (DÉCLARÉ) : `ln/__tests__/wortlaut-tout-ce-qui-est-ln-uniquement-en-pdf.test.js`. L'`image/*` du LN-Management n'est permise que sous AN ; les trois autres entrées restent en PDF seul.

## Pas encore couvert (phase 2, express)
- Un chantier SANS aucun jour au plan dans la période : le Postfach dit encore « Keine Baustelle im Zeitraum ».

## Banc
`src/__tests__/hotfix-ln-papier-1112/ln-papier.test.js` : 16/16. ② et ④ rouges sans le patch.

## Retour arrière
Retirer la valeur. Le cache se relit toutes les 5 minutes. Allumage par M2 seul, staging d'abord.
