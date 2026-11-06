# HOTFIX-SCHICHT · visibilité et Bestätigung des Schichten · ligne d'état

Branche `coord/hotfix-schicht`, base `0da52d588` (= prod, `k3/deploy-t21`). Brief :
`coord/uebergabe:lots/hotfix-schicht-sichtbarkeit.md` (+ messages du coordinateur du 06.11).

**06.11 · RENDU** ·
- A/B : `planSenden.js` — `schichtFreigegeben` sans exception de jour ; `weltFuerMa` vide
  les cases non envoyées à partir de la semaine en cours ; `zelleSichtbar` cache la
  Schicht d'aujourd'hui ou plus tard datée après l'envoi (décision confirmée) ; une
  semaine ENTIÈREMENT passée jamais envoyée reste visible, jamais bestätigbar (variante b).
- C : `zwillingBlase.js` (magasin + localStorage) branché par jeton (App.jsx 523, 7110) ;
  PlanungsPanel retrouve le brouillon d'un Zwilling actif.
- D : un seul bouton « Wochenplan bestätigen » (`maPlanLogik.js`) ; après un update il ne
  confirme que l'update (`wochenplanBestaetigen.js`, hook) ; Wortlaut n° 558 déclaré.
- E : banc `hotfix-0611-schicht-sichtbarkeit` (29 cas, 17 rouges sur 0da52d588), 18/18 mutants
  tués ; 159 fichiers de bancs voisins verts (2157 cas).
- Captures 390 px clair/sombre : `RAPPORTS/HOTFIX-SCHICHT/` (données démo).
- Restes signalés : masquage côté client seulement ; le miroir RPC `woche_bestaetigen`
  (relationnel, dualSchreiben) confirme côté serveur toutes les offen/pendeln de la
  semaine ISO ; la démo n'a pas de `state:wa` (l'employé démo ne voit rien avant
  « Plan senden ») ; merge-tree vs ma-erreichbarkeit : 1 conflit hérité de la base
  (`src/__tests__/audit-schirm-rendu.test.js`, présent aussi entre 0da52d588 et elle).
