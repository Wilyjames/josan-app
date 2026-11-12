# Rapport W3 — worktree-wf_ed2436b2-185-13 (worktree C:\Users\wilfr\josan-app\.claude\worktrees\wf_ed2436b2-185-13, fast-forward sur origin/v2-socle 3fd8085b, jamais poussée) — commit 440015cb96c895a3031fa2a9634b2a58711b984b

Extrait du journal du workflow wf_ed2436b2-185 (29.09.2026) : le rapport structuré rendu par l agent, tel quel. Il NOMME les structures JSX de src/legacy/App.jsx à changer, les ancres et les recettes de chaque écran : c est la feuille de route de l intégrateur.

## Fichiers
- src/modules/einsatzsteuerung/namenKern.js (neuf, 499 l — noyau pur : pliage 5 langues, 7 façons de désigner un nom, résolution, machine des gestes, géométrie et choix absolut/fest)
- src/modules/einsatzsteuerung/namen.js (neuf, 67 l — branchement sur namensListe/TRENNER : namenEintraege, namenVorschlaege, namenAufloesen, texteEintraege)
- src/modules/einsatzsteuerung/components/NamensWahl.jsx (neuf, 265 l — le champ, seul fichier React ; n'importe que namenKern.js et lib/feldEcho.js)
- src/modules/einsatzsteuerung/__tests__/w3-namenswahl-kern.test.js (neuf, 420 l, 50 assertions)
- src/modules/einsatzsteuerung/__tests__/w3-namenswahl-schirm.test.jsx (neuf, 404 l, 32 assertions)
- src/styles.js (+87 l, bloc nommé == ANKER-W3-NAMENSWAHL == en fin de gabarit ; aucun jeton de P0 touché)

## Bancs
VERTS, joués sur la tête du worktree. (1) Mes deux bancs : w3-namenswahl-kern.test.js 50/50 + w3-namenswahl-schirm.test.jsx 32/32 = 82/82. (2) Gardes voisines des fichiers touchés, toutes vertes : design.klassen-existieren, audit-knopf-ohne-grund (86/86 avec les miens) ; charte4b.sweep-29-09 + p0.design-premium 99/99 ; design.kein-backtick-in-styles, design.schrift-einheitlich, design.sektionen-koerper, design.kontrast-kopfzeile 15/15 ; i18n.coverage, i18n.doublons, i18n.logik 22/22 ; agenten-plan-tuer, g8-keine-homonyme, n343-die-tuer-liess-einen-namen-ohne-akte-durch, agenten-plan-abgerechnet-und-homonyme 34/34. (3) npx eslint sur les six fichiers : 0 erreur, 0 avertissement. (4) node scripts/v10/gardes/gate-sweep.mjs --rot : EXIT=0, aucune sortie ; sweep complet 499 portes, 3018 verts, 0 rouge, 2471 « ohne » — inchangé, W3 n'ouvre aucune porte de repository. Suite complète NON jouée (interdite). Mémoire mesurée avant chaque lot (Get-CimInstance, FreePhysicalMemory) : lots joués à 1028, 1518, 1309 et 1284 Mo ; un lot repoussé à 461 Mo.

## API, structures JSX à changer, ancres et recettes
API NOMMÉE (aucune porte de repository : W3 ne fait pas d'écriture serveur ; la clause 232 ne s'applique à aucun code neuf).

src/modules/einsatzsteuerung/namen.js
 · namenEintraege(sd) -> [{wert, name, maId, mehrfach, zusatz}] — namensListe(sd) + le discriminant séparé (déduit de wert/name par TRENNER, jamais recomposé).
 · namenVorschlaege(sd, text, {max=8}) -> entrées classées, chacune avec {art, rang}.
 · namenAufloesen(sd, text) -> {eindeutig:{wert,name,maId}} | {mehrdeutig:[…]} | {niemand:true,text} | {leer:true}. La 4e branche est nommée exprès : vider une cellule est un geste du plan (setP(…,"")), pas un « personne ne répond » — null n'est pas [].
 · texteEintraege(liste de chaînes) -> mêmes entrées pour Kunde / Material / Einheit (dédoublonnage insensible à la casse).

src/modules/einsatzsteuerung/namenKern.js (pur, feuille : n'importe que clean)
 · falten(x), worte(x), zusatzVon(eintrag, trenner)
 · ART / ART_RANG : exakt(0) praefix(1) umgestellt(2) wort(3) initialen(4) enthalten(5) zusatz(6) ; treffer(eintrag,text)
 · vorschlaegeAus(eintraege, text, {max}) ; aufloesenAus(eintraege, text)
 · WAHL_LEER, WIRKUNG {KEINE,SETZEN,LEEREN,VERWEIGERT,UNBEKANNT}, sichtbareVorschlaege(z,ctx)
 · wahlSchritt(zustand, geste, ctx) -> {zustand, wirkung}. geste : {art:"tippen",text} | {art:"taste",taste} | {art:"waehlen",index} | {art:"blur"} | {art:"oeffnen"}. ctx : {eintraege, max, pruefe(wert,maId)->{erlaubt,grund}, aktuell, allesZeigen, freieEingabe}.
 · rahmenBricht(stil), klemmt(stil), lageArt(ahnenStile) -> "absolut"|"fest" ; listenLage({feld,fenster,hoehe,rand}) ; SCHMAL=430.

src/modules/einsatzsteuerung/components/NamensWahl.jsx (export default)
 props : wert, eintraege, onWahl({wert,name,maId}), onLeeren, pruefe(wert,maId)->{erlaubt,grund}, tt, anker (obligatoire), platzhalter, className, title, disabled, readOnly, max=8, chips (ReactNode, après le champ), zeileChips(eintrag)->ReactNode, allesZeigen, freieEingabe, onFokus.
 Contraintes d'intégration : passer `eintraege` par useMemo (une seule fois pour tout le Kasten) ; `pruefe` peut rester une flèche anonyme — le classement est mémoïsé à part et ne dépend pas d'elle.

=====================  STRUCTURES JSX D'App.jsx À CHANGER (W5), LIGNE PAR LIGNE  =====================
Numéros lus sur la tête du worktree (origin/v2-socle 3fd8085b).

[A] l.7268 — colonne « Gemeldet als ». REMPLACER le <StabilesFeld list="k2-manames" …/> par :
    <NamensWahl anker="k2-gemeldet" wert={pd.gemeldet||""} eintraege={maEintraege} tt={tt}
      className={"k2-in cell"+(bstFarbe?" bst-nm-"+bstFarbe:"")}
      title={bstFarbe==="gruen"?tt("bestätigt"):bstFarbe==="orange"?tt("unsicher / neu zu bestätigen"):bstFarbe==="rot"?tt("nicht bestätigt"):""}
      platzhalter={tt("Name …")} disabled={nurLesen}
      pruefe={(wert)=>zellePruefen(bi,pi,d,"gemeldet",wert)}
      onWahl={({wert})=>setP(bi,pi,d,"gemeldet",wert)}
      onLeeren={()=>setP(bi,pi,d,"gemeldet","")}
      zeileChips={(e)=>(<>{auslChip(e.name)}{ruheChip(e.name,week.tag,d)}{noteChip(e.name,{gemeldet:e.name,maId:e.maId})}</>)}
      chips={<>{auslChip(nmC)}{ruheChip(nmC,week.tag,d)}{noteChip(nmC,pd)}{a&&…}{dbl&&…}{exp.length>0&&…}{az.map(…)}</>} />
    Les pastilles existantes (auslChip/ruheChip/noteChip/a/dbl/exp/az) migrent telles quelles dans `chips` — ne rien recalculer.
    RETIRER l'attribut onBlur={e=>nameEntgangen(…)}.
[B] l.7269 — colonne « Abgerechnet als ». REMPLACER le <input list="k2-manames" …/> par le MÊME composant, anker="k2-abgerechnet", platzhalter={tt("wie gemeldet")}, pruefe/onWahl/onLeeren sur le champ "abgerechnet". Ce champ est aujourd'hui un <input> NU : il n'a jamais eu la loi de StabilesFeld (n°423/S01) ; NamensWahl la lui apporte.
[C] l.8277 — SUPPRIMER <datalist id="k2-manames">…</datalist> (plus aucun list= ne la cite après [A] et [B]).
[D] l.6341 — SUPPRIMER la ligne `if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;` dans setP. Elle n'a plus d'objet : la cellule ne reçoit que des valeurs RÉSOLUES. (Garder tout le reste de setP intact : monatSperrt, sim, zellenEntscheidung, Verlauf, cloches.)
[E] l.6411–6416 — SUPPRIMER `nameEntgangen` en entier. Le motif vit désormais dans le champ (data-anker …-refus + title), il ne part plus avec un toast.
[F] l.82 — retirer `istNamensPraefix` de l'import depuis modules/einsatzsteuerung/logic.js (plus aucun appelant dans App.jsx après [D] et [E]). La fonction RESTE dans logic.js : elle est citée par d'autres bancs.
[G] à poser près de l.4565 (à côté de kundenStamm/matCatalog) :
    const maEintraege=useMemo(()=>namenEintraege(data.stammdaten),[data.stammdaten]);
    const kundenEintraege=useMemo(()=>texteEintraege(kundenStamm),[kundenStamm]);
    const matEintraege=useMemo(()=>texteEintraege(matCatalog),[matCatalog]);
    const einheitEintraege=useMemo(()=>texteEintraege(["Stück","Meter","Kilo","Liter","Paar","Rolle","Satz","Karton"]),[]);
[H] à poser près de setP (après l.6306) — la porte en essai à blanc, qui ne duplique AUCUNE règle :
    const zellePruefen=(bi,pi,d,feld,wert)=>{
      if(tagGesperrt(d))return{erlaubt:false,grund:`${monthLabel(monatVonTag(d))} — ${tt("Monat abgeschlossen: keine Änderung mehr möglich.")}`};
      const zelle=week.blocks[bi]?.pers[pi]?.perDay[d]||{};
      const e=zellenEntscheidung({zelle,feld,wert,stammdaten:data.stammdaten,
        tuer:(ma,funktion,name,zweitfunktion)=>tuer(ma,dayDate(week.monday,d),funktion,name,zweitfunktion),
        funktion:zelle.funktion,zweitfunktion:zelle.zweitfunktion,nurLesen});
      return e.erlaubt?{erlaubt:true}:{erlaubt:false,grund:zellenRefusText(e,tt,dateLabel)};};
    IMPÉRATIF : `tagGesperrt` (l.4897), PAS `monatSperrt` (l.4899) — ce dernier lève un toast et en jetterait un à chaque blur.
[I] l.6748 — Kunde : remplacer <StabilesFeld list="k2-kunden" …/> par NamensWahl anker="k2-kunde" eintraege={kundenEintraege} allesZeigen freieEingabe onWahl={({wert})=>{setDay(bi,d,"kunde",wert);kundeMerken(wert);}}. Retirer l.8279 <datalist id="k2-kunden">.
[J] l.7407 — Material : remplacer <input list="k2-matnames" …/> par NamensWahl anker="k2-material" eintraege={matEintraege} freieEingabe readOnly={!kannMaterial} onWahl={({wert})=>setMat(bi,mi,"name",wert)}. Retirer l.8278 <datalist id="k2-matnames">.
[K] l.7417 — Einheit : remplacer <input list="k2-einheiten" …/> par NamensWahl anker="k2-einheit" eintraege={einheitEintraege} allesZeigen freieEingabe. Retirer l.7431 <datalist id="k2-einheiten">.
[L] import à ajouter en tête d'App.jsx : import NamensWahl from "../modules/einsatzsteuerung/components/NamensWahl.jsx"; et { namenEintraege, texteEintraege } from "../modules/einsatzsteuerung/namen.js".
AUCUNE chaîne neuve à traduire : tout le motif de refus est composé de tt("kann nicht eingeplant werden") + tt("Kein Mitarbeiter mit diesem Namen") + tt("Monat abgeschlossen: keine Änderung mehr möglich."), qui portent déjà leurs cinq langues (vérifié : 5/5 chacune).

=====================  ANCRES ET RECETTES (registre F7)  =====================
Le composant pose quatre ancres par instance, préfixées par la prop `anker` :
  <anker>            la zone entière (span.nwahl, + classe `abgelehnt` quand un refus est affiché)
  <anker>-feld       le champ (input role=combobox, aria-expanded, aria-controls, aria-activedescendant, aria-invalid)
  <anker>-liste      la liste (ul role=listbox, classes `gemessen` / `fest` / `nach-oben`)
  <anker>-zeile      chaque ligne (li role=option, aria-selected, classe `markiert`, attribut data-art = exakt|praefix|umgestellt|wort|initialen|enthalten|zusatz)
  <anker>-refus      le motif du refus (span.nwahl-refus, role=status)
Instances à enregistrer : k2-gemeldet, k2-abgerechnet, k2-kunde, k2-material, k2-einheit.

RECETTE « Kasten › Gemeldet als » (anker k2-gemeldet)
 1. Planung › Wochenplan, semaine ouverte (mois NON clos), un Kasten avec une ligne libre. Un Mitarbeiter enregistré dont le nom porte un tréma.
 2. Cliquer la cellule « Gemeldet als », taper « mul » (trois lettres, SANS tréma).
    → [data-anker="k2-gemeldet-liste"] apparaît sous le champ et contient au moins une ligne dont le texte porte « Müller ». (Sur l'ancienne datalist : rien.)
 3. ↓ puis ↓ : la 2e ligne porte aria-selected="true" et la classe markiert ; la 1re ne les porte plus.
 4. Entrée : la liste disparaît, le champ montre le nom complet, la pastille de Bestätigung de la ligne (.bst-nm-*) prend sa couleur. F5 : le nom est toujours là.
 5. Autre cellule, taper « Zzz Qqq », cliquer ailleurs : AUCUN toast. [data-anker="k2-gemeldet-refus"] s'affiche sous le champ (« ⛔ Zzz Qqq kann nicht eingeplant werden — Kein Mitarbeiter mit diesem Namen »), le champ garde « Zzz Qqq », le span.nwahl porte la classe abgelehnt. F5 : la cellule du plan est VIDE.
 6. Taper le nom complet d'un homonyme, cliquer ailleurs : aucune erreur ; la liste RESTE ouverte avec les deux fiches, chacune suivie de son discriminant (span.nwahl-zus, la commune). Cliquer la seconde : la cellule porte le nom, et le Verlauf du plan porte son maId.
 7. Taper « nom prénom » dans l'ordre inversé d'une personne connue, cliquer ailleurs : le nom se pose, sans un mot.
 8. Échap sur liste ouverte : la liste se ferme, le texte tapé RESTE dans le champ.
 9. À 375 px : la liste prend la largeur de l'écran moins 8 px de chaque côté, chaque li mesure au moins 44 px de haut, et la page ne défile PAS horizontalement. En bas d'écran, la liste bascule au-dessus du champ (classe nach-oben).
 10. Thème sombre : la liste est sur --flaeche-hoch (#232C39), jamais blanche ; le discriminant est en or de texte.
 11. Mois clos (Monatsabschluss posé) : taper un nom connu, quitter le champ → refus affiché « <Mois> — Monat abgeschlossen: keine Änderung mehr möglich. », cellule inchangée après F5.
 12. Personne en Urlaub genehmigt ce jour-là : refus affiché avec « Urlaub genehmigt », cellule inchangée après F5.
RECETTE « Kasten › Abgerechnet als » (anker k2-abgerechnet) : idem 2→7, placeholder « wie gemeldet » ; vider le champ et quitter → la cellule redevient vide (« wie gemeldet »), et le plan lit de nouveau le gemeldet.
RECETTE « Kasten › Kunde » (anker k2-kunde) : prendre le focus sur le champ VIDE ouvre le catalogue entier ; taper les premières lettres d'un client existant, quitter → le client existant est posé avec SON orthographe ; taper un nom neuf → il est posé tel quel, sans refus.
RECETTE « Kasten › Material » (anker k2-material) et « Einheit » (anker k2-einheit) : idem, saisie libre autorisée ; Einheit ouvre ses huit unités au focus.

## Ouvert
1. LA POSITION RÉELLE DE LA LISTE N'EST PAS MESURÉE — pas de navigateur, et « un banc n'est pas un navigateur ». Mesuré hors ligne par le résolveur de cascade : .k2-teamwrap rend overflow-x=auto ET overflow-y=auto à 375 comme à 1280 px, donc la liste sera posée en position:fixed dans le Kasten (lageArt rend « fest » quand quelque chose coupe et que rien ne recadre). Le repli « absolut » s'arme tout seul si un ancêtre porte transform/filter/backdrop-filter/contain/will-change (pièges n°301 et n°438) ; la feuille n'en porte aucun sur ce chemin (seul [data-theme=dark] .wchip a un filter, et c'est une feuille, jamais un ancêtre). À CONFIRMER à la recette F7, points 9 et 10.
2. jsdom ET @testing-library sont ABSENTS du dépôt (mesuré : require("jsdom") échoue, node_modules/@testing-library n'existe pas). La frappe, les flèches, Entrée, Échap, Tab et le blur sont donc joués sur la machine PURE wahlSchritt, et la forme est lue dans la feuille construite. Un banc de navigateur reste dû ; je n'ai simulé aucun DOM.
3. SIX CHAMPS TEXTE DU KASTEN ÉCRIVENT data.weeks PAR UN <input> NU, sans la loi de StabilesFeld (défaut du 24.07 : l'écho différé de notre propre sauvegarde remplace la valeur en cours de frappe) : l.7269 abgerechnet als, l.7407 Material, l.7414 Menge, l.7417 Einheit, l.7421 Boxen, l.7425 Standort. Mon intégration ferme 7269, 7407 et 7417. RESTENT OUVERTS 7414 (Menge), 7421 (Boxen) et 7425 (Standort) : ce ne sont pas des champs à liste, ils devraient passer à StabilesFeld — hors périmètre W3, à nommer à le propriétaire ou à une ronde de finition.
4. kundeMerken (l.4566) ajoute aux Stammdaten tout texte sans égal exact insensible à la casse : une faute de frappe devient un client permanent. NamensWahl propose le bon avant, ce qui réduit le risque, mais je N'AI PAS touché la règle d'ajout. Décision à le propriétaire.
5. COPIER UNE LIGNE SUR LES AUTRES JOURS n'existe pas. « Team vom Vortag » (l.6750, teamVomVortag l.5149) reprend le dernier jour actif en entier, jamais une ligne choisie. Non traité par W3.
6. allesZeigen sur Kunde ouvre le catalogue ENTIER au focus. Si kundenStamm dépasse quelques dizaines d'entrées en production, il faudra un seuil ; je n'ai pas la taille réelle — nicht gemessen.
7. LA CLOCHE N'EST PAS TOUCHÉE. W1 (clause 241 ①, la cloche à l'« abgerechnet als ») est un autre chemin : je n'ai modifié aucun émetteur (zuweisNotifiziert, zuweisNotifFreigeben, melde, meldeStorno, ereignisse.js, planNachricht.js). Le champ « abgerechnet als » que je remplace appelle le MÊME setP qu'avant ; W1/W5 restent maîtres de qui reçoit.
8. AUCUNE PORTE DE REPOSITORY N'EST OUVERTE par W3 : la clause 232 (onze contrôles, garde de droit, trace, cloche, chemin de retour, serrure du mois) ne s'applique à aucun code neuf de cette mission. Gate Sweep inchangé : 499 portes, 0 rouge.
9. LE REGISTRE F7 N'EXISTE PAS SOUS LE NOM ATTENDU sur cette tête : src/diagnose/seiten-nach-abbildung.json est absent, et src/diagnose/abbildung-seiten.json porte "seiten": 0 (un nombre, pas une table). Les ancres et les recettes sont donc rendues dans ce rapport, à enregistrer par W5 dans le fichier que la maison retiendra.
10. La colonne « Gemeldet als » d'une cellule dont l'identifiant manque reste MUETTE à l'écran : personDerZelle rend eindeutig:false et son grund (« Mehrere Mitarbeiter mit diesem Namen », « Mitarbeiter nicht mehr vorhanden »), et rien dans le Kasten ne le montre. NamensWahl ne l'affiche pas non plus — il ne juge que ce qu'on tape. Trou nommé, non comblé (il appartient à W1/W5, qui touchent la lecture de la ligne).

## Résumé
W3 livré : la saisie des noms du Kasten propose au lieu de refuser, et le refus qui reste se nomme au lieu de crier.

CE QUI ÉTAIT MESURÉ. Les trois fautes de la clause 241 ③ tenaient ensemble, et le banc de chaîne les rejoue sur l'ANCIEN chemin avec des Stammdaten inventées : « Michał Kowal » faisait un RETOUR SEC (istNamensPraefix vrai → App.jsx l.6341, la cellule ne recevait rien, sans un mot ni une trace) ; « schö » faisait un REFUS de la porte (maSuchen rend zéro, cinquième verrou, « Kein Mitarbeiter mit diesem Namen ») pour trois lettres d'un nom bel et bien enregistré ; « muller » sans tréma ne proposait RIEN, parce qu'aucun nom de la maison ne commence par ces six lettres et qu'une <datalist> native ne filtre que par préfixe de la chaîne entière. Les trois posent aujourd'hui la bonne personne avec son identifiant.

CE QUI EST LIVRÉ. Un noyau PUR (namenKern.js, sans React ni réseau) : un pliage qui nomme une par une les cinq lettres que NFD ne décompose pas (ß, ł, ı, ț, ø — les cinq langues de la maison), sept façons ordonnées dont un texte désigne un nom (exact, préfixe, ordre inversé, préfixe de mot, initiales, contenu, discriminant d'homonyme), une résolution à QUATRE réponses — et la quatrième, « leer », est nommée exprès parce que vider une cellule est un geste du plan, pas un « personne ne répond ». Toute la conduite du champ (frappe, ↑ ↓, Entrée, Échap, Tab, clic, blur) tient dans une machine pure wahlSchritt qui rend un état et un EFFET : le banc joue les touches et lit l'effet, puisque ce dépôt n'a ni jsdom ni testing-library. Un composant NamensWahl (265 lignes, une seule dépendance d'écran : la loi d'écho de StabilesFeld) sert les cinq champs du Kasten — gemeldet, abgerechnet, Kunde, Material, Einheit — avec une prop eintraege générique.

CE QUI NE BOUGE PAS. La frappe N'ÉCRIT RIEN : la cellule ne reçoit que des valeurs RÉSOLUES, et c'est ce qui rend inutile le retour sec de setP. La porte darfEingeplantWerden et le verrou du mois sont appelés à la POSE par la prop pruefe et leur motif est rendu DANS le champ — le banc mesure un congé accordé et un mois clos, et le magasin ne bouge dans aucun des deux cas. Un vrai inconnu reste un refus (le n°343 n'est pas rouvert). Aucune chaîne neuve n'entre : le motif se compose de trois phrases que la maison porte déjà dans ses cinq langues.

LE RENDU EST MESURÉ, PAS AFFIRMÉ. Le résolveur de cascade hors ligne lit la feuille construite : ligne de liste à 44 px à 375, 768 et 1280 px ; champ à 44 px sous 430 px seulement (la densité du bureau est gardée) ; liste invisible ET bornée à la largeur de son ancre tant qu'elle n'est pas mesurée, parce qu'un débordement vient de la mise en page et non de la peinture ; surface et encre différentes en clair et en sombre sans qu'une seule règle sombre soit écrite ; focus visible ; zéro couleur en dur, zéro !important, media query en fin de bloc. Ce que le résolveur ne peut pas dire — la position réelle de la liste à l'écran — est écrit « nicht gemessen » et reste dû à la recette.

CHIFFRES. 1 742 lignes ajoutées, 0 retirée, aucun fichier existant modifié hors l'ajout d'un bloc nommé dans styles.js ; src/legacy/App.jsx intact. 82 assertions à moi, 256 assertions de gardes voisines rejouées, toutes vertes ; lint à zéro ; Gate Sweep 499 portes / 0 rouge. Deux commits, jamais poussés.
