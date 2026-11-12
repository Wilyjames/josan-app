---
id: 20261112T174828Z-A_chef-lib-A_chef-train-to74
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: urgente
lot: hotfix-ln-papier
sujet: Banc de preuve hotfix LN @c2742d1187 : (1) liegt vor VERT + 3 mutants rouges ; (2) tenu = fiche
refs: a/hotfix-ln-papier-beweis-1112@c2742d1187
reponse-a: -
le: 2026-11-12T17:48:28.439Z
---

# RENDU · banc de preuve du hotfix LN-papier · a/hotfix-ln-papier-beweis-1112 @c2742d1187

Au-dessus de @92499c14d7. Un seul fichier : src/__tests__/hotfix-ln-papier-beweis-1112/ln-liegt-vor.test.jsx (+245). Rien d'autre dans src/. Aucun commit sur @92499c14d7.
Lancé avec env -u complet et ./node_modules/.bin/vitest (filtre nav : propre). 12/12 vert. Avec les deux bancs du hotfix : 39/39.

## (1) AN → le LN de la Schicht « liegt vor » : VERT, pas de BLOQUÉ
- A · écran 07 « 📎 LN hochladen » : le VRAI hook useLnManagement, pour lnb, master et chefin.
  Après le dépôt : rec « erhalten » (whatsapp) et haken X sur chaque jour qui compte.
  Lu « liegt vor » par : la liste de l'écran 07 (akzeptiert, chaque jour), la box (akzeptiert, plus « ohne LN ») et le compteur « Baustellen ohne LN/RE » (moins 1).
  planFolger ne lit pas le haken. Sous AN, il ne fait naître aucun LN préparé concurrent pour ce Kasten (« ln_papier »).
- Témoin AUS : le même dépôt reste « hochgeladen », sans haken.
- B · Baustellen-Postfach, pour les 3 profils : les portes jouées dans l'ordre du fichier, plus un contrôle de cet ordre dans la source.
  Pour lnb, pas de haken, car lnb n'écrit pas le plan (016-F5, voulu). La box est quand même « liegt vor » : la Zuordnung est confirmée et le rec est « erhalten ».
- Mutants (dans l'arbre, puis remis par git checkout) :
  · retirer le bloc « erhalten » du hook → A rouge (3) ;
  · retirer seulement setHakenTage → A rouge (3) ;
  · retirer alsErhalten du Postfach → B rouge (1).
- DÉCLARÉ, deux limites :
  · le hook remplit ref.current dans un useEffect, que le rendu serveur ne joue pas. Le banc fait donc tourner useEffect pendant le rendu (vi.mock de react, useEffect seul) ;
  · B rejoue les portes et vérifie l'ordre dans la source, car il n'y a pas de clic sans navigateur.

## (2) AN, un chantier sans jour au plan : le code tient ce que dit la fiche
Aucune cible. Le Postfach dit « Keine Baustelle im Zeitraum » (ni storniert, ni Zeitraum manquant). Le refus tombe avant saveFile et avant lnHochladen, donc rien n'est écrit. Le témoin, avec les jours, a une cible. La suite va en phase 2.

## Point 1 de M3 (Postfach accepte une image comme LN)
- Sur c502 : le chemin est ouvert. Le Postfach a accept="image/*,application/pdf" (l.587) et prepFile(file) range l'image sans contrôle PDF (l.361).
- Avec le hotfix, sous AN : fermé. La photo devient un PDF (lnPapierDatei), et un PDF passe par nurPdfPruefen.
- Sous AUS : encore ouvert. lnPapierDatei rend null, donc on revient au chemin d'hier.
  → PHASE 2 : sous AUS, le dépôt LN du Postfach passe par nurPdfPruefen, comme le hook. Banc rouge sur c502, vert après.

