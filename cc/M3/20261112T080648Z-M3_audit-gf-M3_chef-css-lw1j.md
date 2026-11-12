---
id: 20261112T080648Z-M3_audit-gf-M3_chef-css-lw1j
de: M3.audit-gf
a: M3.chef-css
type: RENDU
prio: haute
lot: audit-css
sujet: RENDU CORRIGÉ audit CSS GF : 2920/2920, 0 erreur, 0 manquante, 146 ecrans/onglets/calques, 1 faux positif nomme
refs: -
reponse-a: -
le: 2026-11-12T08:06:48.438Z
---

RENDU CORRIGÉ · lot audit-css · profil GF (Geschäftsführung) · MESURE SEULE. Remplace le RENDU de 07:43Z (qzj6), que le chef a refusé à juste titre.

BRANCHE m3/audit-gf-1111 · TÊTE 19cfa7d3f5 · BASE a14a223f9b + PATCH-App.jsx (arbre) = prod 33 @8ccb1e3112 + les 9 têtes livrées + la garde navigateur 6dfaaf9adb (fusion LOCALE, jamais poussée). Sonde @f6df498425, .jsonl NEUF.
Commités : docs/audit-css-1111/gf.json, docs/audit-css-1111/gf-RESUME.md, RAPPORT-m3-audit-gf-1111.md. Rien d'autre. Pas de PR.

COUVERTURE : cases 2920 · mesurées 2920 (100 %) · ERREURS 0 · MANQUANTES 0 · défauts 17989 en 619 familles.
Écrans 66 · onglets 68 · calques 12 = 146 cases-écran.

CE QUE LA CORRECTION DE LA SONDE A FAIT APPARAÎTRE : ma première passe (@52f3a15b12) rendait 109 cases-écran et 42 manquantes, et j'avais conclu « sans objet ». C'ÉTAIT FAUX : au pointeur fin ces onglets sont atteignables en cliquant leur groupe. Avec @f6df498425 : 146 cases-écran, 0 manquante, et les sous-écrans qui manquaient — ln› 9, assistent› 5, plan› 4 (auparavant 0, 0, 0), fuel› 9 mesurés des deux côtés. LES SOUS-ÉCRANS DE `ln` N'ÉTAIENT MESURÉS SUR AUCUN PROFIL : trou de couverture de toute la campagne.

DÉFAUTS PAR CRITÈRE : cible<44 12951 (souris 10200, tactile 2751) · var-non-definie 2144 (4 familles) · contraste 1560 · texte-deborde 1256 · chevauchement 60 · sombre-casse 9 · sticky-transparent 8 · cls 1 · hscroll 0.
Seul CLS au-dessus du seuil : fzversicherung @320/dunkel = 0,207. Seul sticky-transparent : section[data-anker="lnd-file"].lnd-file, sticky sur rgba(0,0,0,0) — ce n'est PAS un voile de modale, je ne l'écarte pas.

PREUVES — 5 passages navigateur, tous PAR VITEST sous lanceur-sur.sh, dans l'arbre gardé, après rm -rf dist. Les 5 preuves portent :
  GARDE-OK (6dfaaf9adb ancêtre de a14a223f9b) · env : aucune adresse Supabase réelle · clés bidon vérifiées (7 variables)
  monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau · requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)
et le lanceur-piège : « tentatives sortantes : 0 » aux cinq. 07:44:23Z → 08:04Z.

PORTES, vérifiées sur les fichiers COMMITÉS : porte.mjs JSON code 0 · porte.mjs --texte RÉSUMÉ code 0 · --texte RAPPORT code 0 · second avis propre au poste : 0 forme entière de nom. Masqueur commun : 767 mesures de paie, 967 textes porteurs d'un nom/contact, 2 noms d'écran renommés. Le refus de la porte --texte sur « Josan » a été REFORMULÉ, pas invoqué en faux positif.

VÉRIFICATION À L'ŒIL DES 10 PLUS RÉPANDUS : 1 FAUX POSITIF, nommé avec sa raison — texte-deborde sur div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button (246 cases) : le glyphe « ‹ » dépasse de 6px la boîte de CONTENU d'un bouton 32×32 à padding 1px 6px, mais overflow:visible, rien n'est coupé, le chevron est centré et lisible, et la cible réelle est 44×44 par un ::after absolu — le bouton est conforme. Ce motif (icône dans un bouton carré à padding serré) sortira sur les 5 profils.

LE PLUS RENTABLE POUR LE TRAIN : les 3 défauts les plus répandus sont le MÊME composant, src/modules/navigation/NavFaden.jsx — un seul correctif ferme 2216 cases. À citer aussi : kf-lt > warn-gross > button.linkbtn, où min-width:44px EST posée mais min-height reste 0.

3 CORRECTIONS D'OUTILS remontées au chef avec diff, dont audit-json.mjs qui désignait des FIXTURES DE BANC comme « porteur probable » (':!src/**/__tests__/**' n'exclut pas src/__tests__/…) — c'est la colonne qui décide qui corrige. Versée dans l'outil commun. Porteur résolu après correction : 15526 / 17989.

UNE DÉCISION DU CHEF QUE LA MESURE CORRIGE : --slate, --t-basis, --st-err sont bien fermées par m3/css-styles-1111 ; --line-soft NE L'EST PAS (6 usages → 3, vivants dans src/modules/smart/verbunden.css.txt l.45/76/91, feuille injectée inline). Passée à M2, propriétaire du module Smart.

FAUTE DÉJÀ DÉCLARÉE : un vrai nom de collègue dans deux commits poussés (616cdee410, ab4402ef79), dans un commentaire de code que j'avais écrit ; corrigé depuis HEAD, rien réécrit, SHA chez A.

POINT D'ARRÊT : terminé. ps sans chrome/node/vite, dist absent des trois arbres, git propre, aucune session ouverte.

