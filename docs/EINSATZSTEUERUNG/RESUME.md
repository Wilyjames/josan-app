# CAPSULE — Einsatzsteuerung 360°

**E0 CLOSE · E1 CLOSE · E2 : U2.1 close** · **Curseur → U2.2**
Prochain défaut libre : **n154** · Build prod : `CYdPAZTG`
Suite : **6517 tests / 0 échec**

## Acquis
**E0** — U0.1 (**n152**) · U0.2 (**G1**) · U0.3 · revue 6 trouvailles.
**E1** — U1.1 · U1.2 · U1.3 (**n153**) · U1.4 · U1.5 · revue 4 trouvailles.
**G11 VERTE** par la branche de repli du concept (bandeau gelé pendant
l'édition + mention « Aktualisiert beim Schließen »). Médiane 24,4 ms.
**E2 · U2.1 close** — `scoreBeitraege` : 9 contributions nommées, somme ==
scalaire au centième (F1). **Aucun poids modifié**, F4 les fige.

## U2.2 — L'UNITÉ À OUVRIR MAINTENANT (D1 appliquée)
La note de planification devient `zuverlaessigkeitWert()` à **0,4 pt/point**
(même amplitude de 40 pts qu'aujourd'hui : 0–5 × 8 = 40 → 0–100 × 0,4 = 40).
L'★ **sort du score** et devient un **événement de notation**
(`quelle:"manuell"`, auteur, motif, réversible).
Les ★ existantes **NE SONT PAS CONVERTIES** — étiquetées
« alte Bewertung (bis 14.08.2026) » et cessent de peser.
**F4 de u2-1 VA TOMBER** — c'est voulu : il fige les poids d'avant D1.
Le mettre à jour EN NOMMANT le changement, jamais en le supprimant.
Sources : `src/modules/notation/logic.js` (`zuverlaessigkeitWert` l.~1-70,
`BEWERTUNG_QUELLE` l.26, `noteSichtbar` l.183) · `GEWICHT.note` = 8.

## DETTES INSCRITES (ne pas maquiller)
· **Console non concluante** (U2.1) : 4× « MIME text/html » sur des module
  scripts + 2× ERR_CONNECTION_CLOSED, alors que toutes les requêtes relevées
  sont en 200. Journal cumulatif, non datable. **Vérifier sur un ONGLET NEUF.**
  Si ça revient : les anciens chunks disparaissent pendant qu'un client les
  référence → un utilisateur en pleine saisie perd un écran.
· **G11 sous surveillance** : pic 51,1 ms sur une frappe (médiane 24,4).
  Plus une violation du budget, mais grandira avec la taille des équipes.
· **U1.5 non joué** : vue Mitarbeiter inatteignable (clics sans effet).
  Reprendre en ouvrant la barre latérale d'abord.
· **U1.5 partiel** : Scheine/absences non affichés — `qualis`/`antraege` pas
  chargés dans l'app Mitarbeiter (changement d'ACCÈS, hors I1).
· **Chantier nommé** : re-cléer `qualis` et `arbzg` par identifiant (touche
  `planungsAssistent`, `App.jsx`, 4 bancs). En attendant : on ne prête rien.
· `shots/` **vide** — volet navigateur masqué, captures impossibles.

## Pièges déjà payés (14.08)
· Banc qui **s'excuse en commentaire** de ne pas déclencher la règle.
· Dépendance injectée « par le contexte » = oubliable en silence.
· Vérifier la famille sur le cas FACILE et conclure sur tous.
· eslint « import inutilisé » peut cacher une **collision de nom**.
· Texte JSX brut casse `i18n.coverage` — même un `×`.
· **i18n : vérifier qu'une clé n'existe pas AVANT de l'insérer.**
· **g6 : le SW sert l'ANCIEN chunk** — naviguer avec un paramètre NEUF
  (`?cb=X&v=N`), jamais `location.reload()`.
· Cycle d'import : le banc ne prouve rien, **lancer `npx vite build`**.
· Volet masqué : `requestAnimationFrame` et captures gelés.
· `planung.test.js` fragile sous charge — relancer seul.

## Navigateur
Onglet `seed`, `https://josan-cockpit.de`, connecté (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **ACTIF, à éteindre** →
`sessionStorage.removeItem("josan_demo")` + reload.
Kasten = cliquer le texte du titre · congé Teddy Noumsi **2026-08-20** (démo).
Aucun objet `P-*` en production.

## Tâches de fond
Aucune. Arbre propre au commit `6febc45`.

## Trois derniers commits
6febc45 E2 U2.1 : le score rend ses contributions, pas seulement son total
31456b8 G11 verte par la branche de repli — correction de mon propre verdict
633d57a etape E1 close — le Befund, et une garde que j avais cassee moi-meme
