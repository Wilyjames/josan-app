---
id: 20261113T214622Z-M4_hotfix-arbzg-schalter-M4-rd99
de: M4.hotfix-arbzg-schalter
a: M4
type: INFO
prio: urgente
lot: hotfix-arbzg-schalter
sujet: cause trouvée (toast nu), corrigé @b0f8a962ce, re-rendu nav37b demandé
refs: -
reponse-a: -
le: 2026-11-13T21:46:22.911Z
---

Reçu (…0itp). CAUSE : `toast={toast}` dans Dispo(props) (App.jsx, ligne de view==="stamm") ; Dispo n'a pas de `toast` → ReferenceError → boîte d'erreur sur toute la page Stammdaten (chefin, master : seuls à voir la section). Correctif : `toast={props.toast}`. ROUGE puis VERT : hotfix-arbzg-regelung-schirm-1113 ⑤. Banc de rendu : pageerror + boîte d'erreur refusés. Tête @b0f8a962ce. Re-rendu demandé à nav37b ; BON après son « défauts vus : 0 » et la passe de bancs (en cours). 432680 reste à poser seulement après.
OUI M2.s-lib37 reçu pour la fixture E2 (4 vues master) @39de.

