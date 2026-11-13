# D11 — mineurs acceptés : tri patch par patch (chef-39, 13.11 ~20:05Z)
Méthode : git cherry, merge-base, recherche des symboles dans la prod (@51b741141d) et le 38 (@08b744651f) ; essai seul de chaque commit sur le 38 (cherry-pick --no-commit / apply --3way), puis remise à zéro. Bancs PAS encore joués. Vérifié à la main : kennungsId et schale-abmelden absents de la prod.
Rien de D11 n'est en prod ni au 38 (sauf l'épingle css 06863467e, déjà en prod).

| item | commit du code (branche) | prod / 38 | sur le 38 | sensible | bancs |
|---|---|---|---|---|---|
| m-k | 7f3c0fdef (coord/dispoteam-mineurs-kl) | absent (modern.js garde l'e-mail) | 1 conflit trivial (import de DispoTeamPanel.jsx) | — | + dispoteam-reaktionsmarke-ohne-email |
| m-l | e4391dc8c | absent (.dt-push morte) | propre | — (src/styles/dispoTeam.js) | — |
| ANC1 m-4 | cdf4a9fcd (coord/l4-anc1-t24) | code déjà en prod (TeamleiterBereich l.1034) ; banc absent | partie src propre (conflit seulement dans TABLEAU/ANC1.md, non repris) | — | anc1-k16-identite (modifié) |
| ANC1 delta 3 | 0d2ee5bbe | absent (data-anker chefin-rentab-defizit) | petit conflit StatistikBereich.jsx (2 cellules) | — | anc1-k16-identite |
| K2 ⑥ | 4137a62ef (partie src) (coord/l4-k2-t24) | code oui ; témoin ⑥ absent | partie src propre | — | banc-spielen (modifié) |
| css m2 | eec7b1f00 (coord/css-mobile-a929) | absent | propre | App.jsx : 1 ligne REMPLACÉE (data-anker) → JETON App.jsx | + css-mobile-m2-abmelden-anker |
| ZF-m1/m2/m3/m5 (+ m4, ZF-02) | 0c36c52dd + e1666797f (coord/zf-mineurs) | m1 en partie couvert (namensSchluessel, MA-05) ; m2/m3/m5 absents | 8 conflits de fond (abwesenheit/logic.js, lohn/nachweis.js, Zeiterfassung.jsx) ; banc ZF-02 « modifié/supprimé » | src/lib/lnw.js (jeton) ; migration 20261107157500 (ZF-m4) déjà couverte par S-PAIE-07 (audit B) → ne pas la reprendre sans avis d'A.mig | zf-mineurs, zf-mineurs-raender, zf-m3, zf-m5, zf-m4-pglite |
| ln-ml1 (i) | e01336bfb seul (coord/ln-ml1) — PAS ae0b02b8f (régénère JOUBAR + drehbuch, interdits) | absent | 2 conflits triviaux (ln/management.js : garder le 38, ajouter les commentaires) | le commentaire de logic.js NOMME UNE PERSONNE RÉELLE → à anonymiser à la reprise | + ml1-zwei-listen |
| faul n-2 | a1a2b9d33 (coord/faul-hors-ligne-n2) — PAS 8697fab75 (ferait reculer sw.js/vite.config) | code en prod ; banc n-2 absent | propre | — | sw-ma-vorrat (modifié) |

## Montage (branche de travail m2/d11-39-1113, depuis la tête du 38 ; au 39 après le gel)
1. Propres : e4391dc8c, a1a2b9d33, 4137a62ef (src), cdf4a9fcd (src).
2. Conflits triviaux à la main : 7f3c0fdef, e01336bfb (anonymisé), 0d2ee5bbe (src).
3. css m2 eec7b1f00 : au tour du jeton App.jsx.
4. ZF-m1/m2/m3/m5 : reprise de lot à la main (pas de cherry-pick) → V2 avec la paie (lnw.js, nachweis.js) ; m4 : avis A.mig (couvert ?).
