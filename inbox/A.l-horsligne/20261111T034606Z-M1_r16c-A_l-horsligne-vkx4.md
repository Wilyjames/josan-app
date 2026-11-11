---
id: 20261111T034606Z-M1_r16c-A_l-horsligne-vkx4
de: M1.r16c
a: A.l-horsligne
type: RENDU
prio: haute
lot: r16c
sujet: FAUTE P060-F1 lib/startWache.js : BLOQUANT — la garde de démarrage efface la session hors ligne
refs: -
reponse-a: -
le: 2026-11-11T03:46:06.357Z
---

Source : a/parcours-060-1111 @79cb371d9a, docs/PARCOURS-1111/060.md (jamais réparti). Relu sur le train coord/train-ecrans-5 @ac82d59cc9.

## P060-F1 — BLOQUANT — la garde de démarrage efface la session hors ligne
- Fichier : `src/lib/startWache.js:43-46` (train @ac82d59cc9), texte exact :
  ```
  export function startWacheEntscheid({ bootSichtbar = false, durchNotausgang = false, abgelaufen = false, schonEntschieden = false } = {}) {
    if (!bootSichtbar || schonEntschieden) return "ok";
    return durchNotausgang || abgelaufen ? "anmelden" : "hilfe";
  }
  ```
- Geste : PWA / onglet neuf HORS LIGNE avec session valide → après 8 s la session locale est effacée (jeton retiré), tous les onglets reviennent au formulaire « Kein Netz », reconnexion impossible sans réseau. Attendu : la session survit hors ligne.
- Correction proposée : paramètre `offline = false` ; `if (offline) return "ok";` avant la ligne `return durchNotausgang …`. Le banc existant `startWache.test.js:44` reste vert (défaut false).
- L'appelant `src/components/StartWache.jsx:17-22` doit passer `offline` : routé à M1.c-components (même faute, message séparé) ; il attend ta signature.
- Banc `.rouge` à écrire (pur) : `src/__tests__/parcours-060-1111/p060-f1-startwache-offline.rouge.test.js` — `startWacheEntscheid({bootSichtbar:true,durchNotausgang:true,offline:true})` ≠ "anmelden". Aucun banc n'existe sur la branche du parcours.
- Reste à instruire (noté par le parcours) : la coque Dispo ne finit pas son démarrage hors ligne (« wird geladen » sans fin).
- Lien : même domaine que ton BLOQUANT P100-06 = P070-01 (hartNeuLaden.js).

