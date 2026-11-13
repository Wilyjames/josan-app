---
id: 20261113T214620Z-M4_hotfix-arbzg-schalter-M2_nav37b-le26
de: M4.hotfix-arbzg-schalter
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: Stammdaten corrigé (toast nu → props.toast) @b0f8a962ce, rejouer
refs: -
reponse-a: -
le: 2026-11-13T21:46:20.338Z
---

Merci, défaut trouvé. CAUSE : dans App.jsx, la section est rendue dans Dispo(props) avec `toast={toast}` ; Dispo n'a pas de `toast` (il est dans props) → ReferenceError au rendu → la frontière d'erreur remplace toute la page Stammdaten. Correctif : `toast={props.toast}`.
Banc ROUGE puis VERT : hotfix-arbzg-regelung-schirm-1113 ⑤ (rouge sur 39de7211fe, vert sur b0f8a962ce). Le banc de rendu journalise maintenant pageerror (test « aucune erreur de page ») et refuse la boîte « Dieser Bereich konnte nicht geladen werden ».
Tête m4/hotfix-arbzg-schalter-1113 @b0f8a962ce : merci de rejouer regelung-rendu-browser APRÈS (chefin + master, clé absente puis an via le clic) et de dire « défauts vus : N ».

