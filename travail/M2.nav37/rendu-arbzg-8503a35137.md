# RENDU M2.nav37 · banc arbzg_tor @8503a35137 (PRIORITÉ 1, demande …etxi)

Banc : src/__tests__/rendu-vorwarnung/arbzg-rendu-browser.test.js (md5 41bb634c), pilote arbzg-rendu.mjs (840d9a10), FICHIER SEUL
(donc p033 absent au list), garde + piège v2, headless-shell.
Passe 4/5 ; rejeu seul 4/5, même rouge. Tentatives sortantes : 0 (les deux). Console : rien de neuf.

Verdict par it :
- vert  | le monde (AUS puis EIN) : clés exactes, semaine semée, droits, 0 sortie, 0 erreur console neuve
- ROUGE | Einsatzleitung EIN : refus visible, propre à 390 px, cellule PAS posée →
          « Meldung ArbZG : déborde de 390 px (104..416 / 390) »
- vert  | Einsatzleitung AUS : pas de refus à la cellule (ni sous le champ, ni toast < 0,5 s)
- vert  | Geschäftsführung (Ausnahme) EIN : pas arrêtée à la cellule
- vert  | unterkunft : écran identique AUS/EIN, rien d'écrivable

Relevés demandés (EIN, <personne> = nom du monde inventé, masqué ici) :
einsatzleiter :
  versuche = [{pi:0, feld:true, vorher:"", disabled:false, listeOffen:false,
     refus:"ArbZG: Speichern verweigert — <personne> (Tag 6: tag_plafond, ruhe)", wertNach:<personne>,
     toastsFrueh:[], toastsAlle:[], server:{bi:3, gefunden:true, gemeldet:"", abgerechnet:""}, art:"arbzg-feld", funktion:"100 SI"}]
  ergebnis.art = "arbzg-feld"
  refusA11y = {role:"status", ariaLive:null, describedby:false, sichtbar:true, links:104, rechts:416, sicht:390, ueberlauf:false}
  toastsAlle = []
  → motif sous le champ, rouge, lisible ; cellule vide au serveur (gemeldet ""). MAIS la boîte du motif (classe nwahl-refus,
    312 px, de 104 à 416) dépasse l'écran de 26 px ; la capture montre aussi le champ nom coupé à droite.
    Note a11y : role=status sans aria-live explicite ni aria-describedby sur le champ.
chefin (Geschäftsführung, Ausnahme) — ce qu'elle reçoit au dépôt :
  pas de refus sous le champ (refus:"", refusA11y:null), art:"gesetzt", server:{bi:4, gefunden:true, gemeldet:"", abgerechnet:""}
  toastsAlle = [ {ms:519, typ:"err", text:"ArbZG: Speichern verweigert — <personne> (Tag 6: tag_plafond, ruhe)"},
                 {ms:3471, typ:"plan", text:"Aus dem Wochenplan abgeleitet: 1 Leistungsnachweis(e) · 1 Checkliste(n)"} ]
  → à noter : malgré l'exception, un toast d'erreur « Speichern verweigert » arrive à 0,5 s, et gemeldet reste "" au serveur.
Pour comparer, AUS : einsatzleiter et chefin reçoivent le même toast err à ~0,46-0,47 s, art "gesetzt", gemeldet "".

Captures (4) + JSON : travail/M2.nav37/arbzg/. Je ne touche rien. Rejeu lot2 @56ccc6a8b4 en cours.
