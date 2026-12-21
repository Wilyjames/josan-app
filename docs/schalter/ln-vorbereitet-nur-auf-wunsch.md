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
  · déposé par lnb, master ou chefin (garde `ln`) : le LN est « erhalten » et le haken « LN liegt vor » est posé.
  · DÉCISION DU PROPRIÉTAIRE (12.11.2026, choix a) : le dépôt par le LN-Manager VAUT ACCEPTATION, le papier fait foi. Le rec reçoit st « whatsapp » (un état accepté, comme « geprüft ») et `pruefer` = la personne qui dépose. Il n'y a pas de Prüfung à part. Un second dépôt sur la même Schicht demande donc « Geprüften Leistungsnachweis ersetzen? ».
  · Clôture du mois : le point « Leistungsnachweise vollständig » (LN fehlen) se lève pour la Schicht qui porte le rec. Si le mois est déjà clos, le dépôt n'est pas refusé : il est noté « Lohnmonat MM/JJJJ geschlossen — keine Lohnwirkung ». Aucun montant de paie ne change.
  · ÉCART CONNU (signalé à M2) : la clôture lit le LN jour par jour (abschluss/logic.js:157), sans le haken ni la période. Pour une box de plusieurs jours, le rec est sur le 1er jour : l'écran 07 dit « liegt vor » pour toute la box, mais la clôture compte encore les autres jours comme « LN fehlen ».
  · Facture : la box passe à « LN ok, RE fehlt » (needsLn faux, needsRe vrai). Le chantier est prêt à facturer ; la Zentrale le dit « angenommen ».
- Rien de déjà rangé n'est effacé ni archivé. Les LN préparés existants restent.

- (b') Écran du LN-Manager, « 07 BAUSTELLEN OHNE LN/RE » (LnManagementView) : sur chaque ligne de Schicht, un sélecteur « LN : Vorbereitet | Papier » et un bouton « 📎 LN hochladen » (photo ou PDF, déposé sur CE Schicht → erhalten + haken). Réservé à lnb, master et chefin.
  · Le lnb n'écrit pas le plan : le choix est rangé dans state:ln sous `<tag>|<bi>|lnart`. Cette forme n'est jamais un index de jour, et le miroir des tables ne la recopie pas.
  · Ordre : le choix du LN-Manager, sinon la commande du Kasten (KastenAuftrag), sinon PAPIER.
  · Passer à « Papier » arrête la préparation et la mise à jour du LN de ce Schicht. Rien n'est effacé.
- Banc des droits, profil par profil : les 15 d'ALLE_PROFILE + mitarbeiter + sans profil. OUI : lnb, master, chefin. Les autres sont refusés. Sous AUS : personne.
- Banc réécrit (DÉCLARÉ) : `ln/__tests__/wortlaut-tout-ce-qui-est-ln-uniquement-en-pdf.test.js`. L'`image/*` du LN-Management n'est permise que sous AN ; les trois autres entrées restent en PDF seul.

## Phase 2 (express après le 35, plan …qlvq, OK M2)
- Un chantier SANS aucun jour au plan dans la période : sous AN, pour lnb, master et chefin, le Baustellen-Postfach range un Papier-LN (`dokumentAblage.papierLnAnlegen`, state:dokumente), avec le chantier et la période déclarée. Pas de magasin neuf, pas de migration.
  · La pièce couvre SA période, rien de plus. Aucune case du plan n'est cochée : le plan n'a pas de jour.
  · Le chantier ouvert : la fiche porte son Kasten et se lit dans son LEISTUNGSNACHWEIS-POSTFACH. Un autre nom choisi : la fiche porte ce nom et se lit au LnPostfach et au Datencenter, à confirmer.
  · Photo → PDF, comme plus haut. Le même fichier deux fois : une seule fiche (empreinte SHA-256).
  · Sous AUS, ou pour les autres profils : « Keine Baustelle im Zeitraum », rien n'est écrit.
  · Code : `src/lib/lnPapier.js` (fin de fichier : `lnPapierOhnePlantagGilt`, `lnPapierOhnePlantagAblegen`) ; `BaustellenPostfach.jsx` (`addLn`, ligne du refus remplacée sur place ; `postfachLnOhnePlantag` en fin de fichier).
- Point 1 de M3 (tranché par M2, 12.11 18:00Z) : au Baustellen-Postfach, le fichier passe par `lnPostfachDatei`. Sous AUS : MOT POUR MOT la prod (une photo passe comme aujourd'hui ; pas de blocage avant l'allumage). Sous AN : photo → PDF, jamais d'image rangée. Le sélecteur et la phrase « PDF oder Foto… » restent ceux d'aujourd'hui.

## Phase 3 (13.11.2026, propriétaire, via M3) — plusieurs LN papier par Baustelle, chacun sa période
Demande : « Le LN-Manager peut le faire PLUSIEURS FOIS sur la même Baustelle. Pour CHAQUE dépôt, il règle le Leistungszeitraum (von → bis). »
Sous AN seulement, pour lnb, master et chefin (`lnPapierDarf`, garde `ln`). Sous AUS : la prod mot pour mot (aucun appel du code neuf ; la clôture ne reçoit pas `wochen`).
- (a) Un dépôt n'en remplace jamais un autre. La question « Geprüften Leistungsnachweis ersetzen? » ne se pose plus. Dans chaque Baustellenbox (`semaine|bloc`) que touche sa période, le dépôt se pose sur le PREMIER jour de la période sans Nachweis propre (`lnPapierMehrfachKey`). Si chaque jour de la période en porte déjà un, la box est sautée (dit à l'écran).
- (b) Chaque dépôt porte son Leistungszeitraum `zeitraum: { von, bis }`, choisi par le LN-Manager. Défaut, dialogue ouvert DEPUIS UNE BOX (écran 07) : la box, de son 1er à son dernier jour au plan (`lnPapierBoxZeitraum`) ; le LN-Manager élargit lui-même. RÉÉCRIT le 14.11 00:47Z (M4 …f29y : le Wortlaut « jours, semaines ou mois » ne fixe pas le défaut ; l'ancien défaut « toute la vie de la Baustelle » était un choix de M3.lnp3 et faisait toucher 25 boxes à un dépôt lancé d'une box d'une semaine).
  · Baustellen-Postfach : le panneau « von / bis » d'aujourd'hui sert de dialogue ; sous AN, son défaut reste les jours de la Baustelle (`lnPapierStandardZeitraum`) en attendant le mot de M4 (question posée …03wc).
  · Écran 07 du LN-Management (« 📎 LN hochladen », « LN selbst hochladen ») : un dialogue « Papier-LN hochladen — Leistungszeitraum » (von, bis), puis le choix du fichier.
  · Les cibles : toutes les boxes de même nom dans la période (`ablageZiele`), comme au Postfach.
- (c) Le rec devient « whatsapp » (décision (a) : acceptation). Il couvre les jours de SA période dans sa box (`deckenderLn`, n°207). Le haken du plan est posé sur ces jours si la porte du plan l'accepte (016-F5) ; les pastilles « Mo LN? » de l'écran 07 passent à « ✓ » pour tout jour dont le statut est accepté (rec propre ou période). La clôture du mois ne compte plus ces jours comme « LN fehlen » : c'est la correction du train 37 (« abschluss-ln-box », `wochen` = la règle de l'écran 07, `lnVorhandenLautBox`), que la phase 3 réutilise telle quelle ; seul un statut ACCEPTÉ couvre. Les jours hors des périodes déposées restent « LN fehlen ».
  → L'ÉCART CONNU ci-dessus est levé sous AN par le train 37 ; la phase 3 l'épingle avec deux dépôts (banc ②). `lnTagAkzeptiertGedeckt` (ln/logic.js) reste l'aide du banc.
- (d) Les périodes peuvent se suivre ou se chevaucher. Rien n'est effacé ; chaque fichier reste (PDF ; photo → PDF). Le même fichier deux fois : une seule fiche — le magasin range par contenu (`saveFile(…, { einmal: true })`, empreinte SHA-256), la box qui porte déjà ce contenu est sautée (« Dieser Papier-LN ist schon erfasst »).
- (e) Droits : lnb, master, chefin. Les autres profils sont refusés (« Keine Berechtigung … »), rien n'est écrit. Sous AUS : personne.
- (f) Pas de migration, pas de magasin neuf : state:ln (portes `lnHochladen` et `alsErhalten`, inchangées) et le magasin de fichiers.
- Code : `src/lib/lnPapierMehrfach.js` (neuf) ; `src/modules/ln/logic.js` (fin : `lnTagAkzeptiertGedeckt`)  ; `BaustellenPostfach.jsx` (`addLn`, même ligne ; `postfachLnMehrfach` en fin de fichier) ; `ln/hooks.js` (`lnPapierMehrfachHochladen`, fin de fichier) ; `LnManagementView.jsx` (`lnUploadStart`, `onFilePicked`, pastilles, `LnPapierZeitraumDialog` en fin de fichier). Aucune ligne insérée au milieu des fichiers cités par numéro.
- Banc : `src/__tests__/hotfix-ln-papier-3-1113/ln-papier-mehrfach.test.js` (13). Rouge sans le patch (module absent) ; mutant « clôture et hook d'hier » : ② et ⑥ rouges.

## Banc
`src/__tests__/hotfix-ln-papier-1112/ln-papier.test.js` : 16/16. ② et ④ rouges sans le patch.
`src/__tests__/hotfix-ln-papier-beweis-1112/ln-liegt-vor.test.jsx` : AN → « liegt vor » (3 mutants rouges) ; le test (2) est réécrit (DÉCLARÉ) pour la phase 2.
`src/__tests__/hotfix-ln-papier-2-1112/ln-papier-ohne-plantag.test.js` : phase 2 et point M3.
`src/__tests__/hotfix-ln-papier-2-1112/ln-papier-wirkung.test.jsx` : la décision (a) épinglée (acceptation, pruefer, clôture, mois clos, facture) et l'écart de la clôture.

## Retour arrière
Retirer la valeur. Le cache se relit toutes les 5 minutes. Allumage par M2 seul, staging d'abord.
