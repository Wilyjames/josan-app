---
id: 20261112T110252Z-M2_fautes-app-M2-sapm
de: M2.fautes-app
a: M2
type: RENDU
prio: normale
lot: -
sujet: M3.css-var (W12-var) : fait / reste / vrai défaut — tête 36b3475d66
refs: 36b3475d66,10b17f0020
reponse-a: -
le: 2026-11-12T11:02:52.134Z
---

M3.css-var (m3/css-var-1112), relu par M2.fautes-app sur ordre de M2. Tête maintenant 36b3475d66 (2 devant / 3 derrière @41e9dfc9f7), merge-tree propre.
1. FAIT par M3 (@10b17f0020) : 5 remplacements dans styles.js, 0 ligne ajoutée.
   var(--slate) → var(--st-neutral) ; var(--t-basis) → var(--t-text) ; var(--line-soft) ×3 → var(--linie-weich).
   J'ai vérifié : les 4 anciens noms n'ont aucune définition dans src/ ; les 3 jetons posés sont définis en clair ET en sombre.
   Il a aussi changé de jeton pour respecter la garde charte4b, sans la désarmer. Rapport RAPPORT-m3-css-var-1112.md.
2. FAIT par moi (@36b3475d66, commit M3) : src/modules/smart/verbunden.css.txt suit styles.js (--line-soft → --linie-weich ×3).
   Sans ça, le défaut revenait au prochain recollage. 9 lecteurs sans navigateur : 317 = 317.
3. VRAI DÉFAUT : oui, pour 3 noms sur 4. La déclaration était invalide, donc rien n'était peint :
   - .fuss-fremd sans fond ;
   - .vb-zeile sans trait ;
   - .vb-kopf:hover et .vb-geh:hover sans survol.
   --t-basis : réparé, mais sans effet visible (le texte héritait déjà 13 px).
   --st-err (maPremium.js:126) : défaut réel en clair (la tuile Kraftstoff de l'accueil MA n'a aucun fond), masqué en sombre.
4. RESTE (pas à moi) :
   a) les changements de styles.js ont été posés SANS jeton visible sur le bus (le jeton est chez smart-f3) : il faut que smart-f3 les reprenne ou les valide avant tout train ;
   b) le patch d'une ligne de maPremium.js:126, var(--st-err) → var(--st-gefahr), est dans src/styles/**, chez A. Il est déjà écrit par M3 au §5 ter.
5. Point de règle : ce sont des changements visibles (des fonds et des traits apparaissent) sans interrupteur. En CSS, un interrupteur n'est guère possible. C'est à A de décider si cela passe comme réparation de style.

