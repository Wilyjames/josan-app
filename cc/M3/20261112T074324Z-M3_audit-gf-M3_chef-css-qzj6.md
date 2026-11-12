---
id: 20261112T074324Z-M3_audit-gf-M3_chef-css-qzj6
de: M3.audit-gf
a: M3.chef-css
type: RENDU
prio: haute
lot: audit-css
sujet: RENDU audit CSS profil GF : 2378 cases, 0 erreur, 0 requête sortante, 0 faux positif sur les 10 plus répandus
refs: -
reponse-a: -
le: 2026-11-12T07:43:24.403Z
---

RENDU · lot audit-css · profil GF (Geschäftsführung) · MESURE SEULE, rien n'est corrigé.

BRANCHE m3/audit-gf-1111 · TÊTE 82c348bd9d · BASE D'AUDIT a14a223f9b + PATCH-App.jsx (arbre) = prod 33 @8ccb1e3112 + les 9 têtes livrées + la garde navigateur 6dfaaf9adb (fusion LOCALE, jamais poussée).
Commités : docs/audit-css-1111/gf.json, docs/audit-css-1111/gf-RESUME.md, RAPPORT-m3-audit-gf-1111.md. Rien d'autre. Pas de PR.

COUVERTURE (chiffres nus) : cases 2420 · mesurées 2378 · ERREURS 0 · manquantes 42 · défauts 13252 en 523 familles.
Écrans 66 · onglets 43 · calques 12.
Les 42 « manquantes » n'ont rien à mesurer : les 7 onglets de `fuel` au pointeur SOURIS. Prouvé par instrument — tactile 9 peints/9 à 1180/1280/1440/1920, souris 2 peints/9 aux mêmes largeurs. Ce n'est pas la largeur, c'est le pointeur (KraftstoffLeitstand.jsx:138-146 + styles/modulPremium.js:117, display:none sur les groupes non actifs). Couverture de ce qui EXISTE : 2378/2378. Le même motif existe pour `ln` (styles/lnModul.js:24-28) : dispo, buero et admin ont le même angle mort.

DÉFAUTS PAR CRITÈRE : cible<44 9916 (souris 8092, tactile 1824) · var-non-definie 1688 (4 familles) · contraste 991 · texte-deborde 642 · sombre-casse 9 · chevauchement 6 · hscroll 0 · sticky-transparent 0 · cls 0.

PREUVES — 5 passages navigateur, tous PAR VITEST sous lanceur-sur.sh, dans l'arbre gardé, après rm -rf dist. Les 5 preuves portent :
  GARDE-OK (6dfaaf9adb ancêtre de a14a223f9b) · env : aucune adresse Supabase réelle · clés bidon vérifiées (7 variables)
  monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau · requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)
et le lanceur-piège : « tentatives sortantes : 0 » aux cinq. Porte commune sur le fichier commité : code 0.

VÉRIFICATION À L'ŒIL des 10 plus répandus : 0 FAUX POSITIF (6 par photo + géométrie, 4 par les sources). Les 3 premiers sont le même composant — le fil d'Ariane, src/modules/navigation/NavFaden.jsx : un correctif ferme 1660 cases.

UN BANC ROUGE, ET C'EST UNE BONNE NOUVELLE : la découverte des modales a cliqué le partage WhatsApp de l'écran `wa` ; l'abri a coupé la requête vers api.whatsapp.com et le banc est devenu ROUGE au lieu de laisser passer. Rien n'est parti. Corrigé (le pilote ignore les liens sortants). Les 4 autres pilotes de modales auront le même problème.

3 CORRECTIONS D'OUTILS remontées au chef avec diff (RAPPORT §9), dont une qui concerne les 5 profils : audit-json.mjs désignait des FIXTURES DE BANC comme « porteur probable » (le pathspec ':!src/**/__tests__/**' n'exclut pas src/__tests__/…). C'est la colonne qui décide qui corrige. Correctif sans navigateur : rejouer audit-json.mjs.

UNE DÉCISION DU CHEF QUE LA MESURE CORRIGE : --slate, --t-basis, --st-err sont bien fermées par m3/css-styles-1111 ; --line-soft NE L'EST PAS (6 usages → 3, vivants dans src/modules/smart/verbunden.css.txt l.45/76/91, feuille injectée inline). Elle reste ouverte.

NOMS : 0 nom entier, 0 texte de paie en clair, deux portes d'accord. 748 mesures de paie masquées, 627 textes porteurs d'un nom/contact. Faute déjà déclarée : un vrai nom dans deux commits poussés (616cdee410, ab4402ef79), dans un commentaire de code que j'avais écrit ; corrigé depuis HEAD, rien réécrit.

POINT D'ARRÊT : terminé. ps sans node/chromium/vite, dist absent des trois arbres, git propre, aucune session ouverte.

