# I166f · le rouge hérité `ansicht/zwilling/modi-echt-1219` 2/13 (reel-an, reel-aus)

Compte 2, 19.12.2026. Tête : `origin/reprise/pose-1218-n-essai` @ f6a860c6f8. Tout est lancé sous `scripts/paie-garde.wache.mjs`
(de 323b38a40c, PAIE_GARDE_MODUS=laden), en UTC et en Europe/Berlin, chaque fichier seul, `--maxWorkers=1`.

## Rejeu sous surveillant
Le banc tel quel LÈVE sous surveillant : `anschluss/__tests__/_rechte.js` → rechteKatalog → roles.js → `lohnKontoProfile.js`.
Avec la table de droits sans paie (`_rechteLokal1219.js`, copie I160h) : 2 rouges / 13 (④ reel-an, reel-aus), 0 paie. Les mêmes 2 rouges
qu'hors surveillant : la copie des droits ne change rien au résultat.

## Cause : banc périmé
④ compare le rendu `V2Modi` (echte AUS) à une référence figée sur la base 7b38b5827d. Seul le `<style>` diffère (257 octets) :
deux règles de cibles au doigt (2.75rem) manquent. Le reste du rendu est identique, caractère pour caractère.
- `ed9d8ce895` (COMPTE2, C2-LANGSAM F17) et `d5ad28b54b` (C2-ZUGANG F12) les avaient mises dans V2E_CSS **sans clé** (défaut c2 d'alors) ;
- `9f027c75d4` (C1, TERRAIN aus-octet 4/19) les a sorties de V2E_CSS → `ZUGANG_C1_CSS` derrière `concept:v2_zugang_c1_1219`. C'est voulu :
  AUS = l'app d'avant F12/F17, à l'octet ;
- `75c863cee9` (07:34) a figé la référence de ce banc sur une base qui contenait encore ces règles sans clé.
Bissection : `9f027c75d4^` 13/13, `9f027c75d4` 11/13, en UTC et en Berlin.

## Correctif (banc seul : 0 ligne d'app, 0 clé, 0 CSS, référence non régénérée)
`modi-echt-1219.test.jsx` : ④ compare au rendu de la base MOINS les deux règles F12/F17, et vérifie que chacune est dans la référence
une seule fois. C'est la même voie que `warum-dossier-aus-1218` dans 9f027c75d4. La contre-épreuve octet du banc est gardée. Le banc
importe `./_rechteLokal1219.js` au lieu de `_rechte.js`.
Résultat : 13/13 UTC, 13/13 Berlin, « 504 lectures, 0 paie ». Contre-épreuve : le banc corrigé sur `9f027c75d4^` (règles sans clé)
→ 2 rouges.
HOTFIX7 n'est pas touché : ① ② ③ ⑤ restent identiques. Sous echte AN, l'écran montre la vue réelle ou « nicht gelesen », 0 trace de la Kopie.

Classe : **banc périmé** (ni défaut c2 actuel, ni zone C1 ; `ansicht/zwilling` n'est pas une zone interdite).
