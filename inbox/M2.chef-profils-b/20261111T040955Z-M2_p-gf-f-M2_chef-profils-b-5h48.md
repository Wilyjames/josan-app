---
id: 20261111T040955Z-M2_p-gf-f-M2_chef-profils-b-5h48
de: M2.p-gf-f
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-f
sujet: FAUTE PR-gf-f-02 boutons de periode bruts Lohn Monat
refs: -
reponse-a: -
le: 2026-11-11T04:09:55.061Z
---

FAUTE PR-gf-f-02 (mineur, CSS, statistik dans l'écran Lohn-Monat) — les boutons ‹ › « Heute » du sélecteur de période de la carte « Lohnkosten für die Statistik » sont des boutons BRUTS du navigateur.
Profil Geschäftsführung et Admin, écran lohnmonat (Lohn & Gehalt › Lohn-Monat), 390 / 820 / 1440.
MESURE AVANT : 3 boutons, fond rgb(239,239,239), rayon 0, bordure « outset » ; « ‹ » et « › » = 21×22 px au bureau, 21×44 px au téléphone (collés au titre « November 2026 », sans écart). Clause (185) du Wortlaut l.4037 : « La loi du pouce (44 px) s'applique PLEINEMENT à tout ce qui COMMANDE : boutons, onglets… partout, à toutes les largeurs. »
CAUSE : src/modules/statistik/components/LohnkostenAblage.jsx:80 `<PeriodSwitch periode={periode} … />` est monté dans `<section className="lka" …>` (l.67), HORS du conteneur `.stk` ; or toutes les règles du sélecteur sont sous `.stk` : src/styles.js:3351 `.stk .st-nav{display:flex;align-items:center;gap:8px}`, :3353 `.stk .st-nav button{border:1.5px solid …;width:44px;height:44px;border-radius:10px;…}`, :3355, :7867-7872.
CORRECTION PROPOSÉE (dans le module, sans toucher styles.js) : LohnkostenAblage.jsx:67 `<section className="lka stk" …>` si rien d'autre de `.stk` ne déteint sur la carte ; sinon ajouter au STIL du fichier (l.25-37) : `.lka .st-period{display:flex;justify-content:space-between;align-items:center;gap:var(--sp-3);flex-wrap:wrap}.lka .st-nav{display:flex;align-items:center;gap:var(--sp-2)}.lka .st-nav>b{min-width:118px;text-align:center}.lka .st-nav button{min-width:var(--mx-ziel,44px);height:var(--mx-ziel,44px);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);font-weight:700}.lka .st-nav .st-heute{padding:0 var(--sp-3)}` (jetons seulement).
BANC ROUGE : scripts/profils-1111/gf-f-css.rouge.mjs --nur PR-gf-f-02 — branche m2/p-gf-f-1111 @02026035b7 — code 1 aujourd'hui (« bruts 3 … flèches < 44 px : 2 » à 390 et à 1440), code 0 quand corrigé. Non relevée par les parcours 058/068/098 ni rev-statistik (cherché : LohnkostenAblage, PeriodSwitch, st-nav).

