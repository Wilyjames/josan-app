# CAPSULE — Einsatzsteuerung 360°

**E0 CLOSE · E1 CLOSE** · **Curseur → E2 PROFIL, unité U2.1**
Prochain défaut libre : **n154** · Build prod : `DCJXfPjd`
Suite : **378 fichiers / 6511 tests / 0 échec**

## Acquis
**E0** — U0.1 (**n152**) · U0.2 (**G1**) · U0.3. Revue : 6 trouvailles, 2 graves.
**E1** — U1.1 · U1.2 (**G11**) · U1.3 (**n153**) · U1.4 · U1.5.
Revue E1 : 4 trouvailles, 2 graves, corrigées et benchées. Sécurité propre
(notation/ et verwaltung/ : 0 ligne ; `noteSichtbar()` intacte).

## ⚠ GARDE G11 — AMÉLIORÉE, PAS CLINIQUEMENT VERTE
Rejeu de clôture : le bandeau U1.4 recalculait toute la semaine à chaque
frappe → médiane 36 ms (contre 10,7 à U1.2). `useDeferredValue` a **échoué**
(43,6 ms : il planifie un second rendu, les deux passes tombent dans la même
frappe). Corrigé par gel du bandeau pendant l'édition + mention
« Aktualisiert beim Schließen ».
Mesure finale : `19,4 · 21,1 · 23,7 · 26,5 · 37,2 · 38,5 · **51,1** · 24,4 ·
25,4 · 22,0 · 20,5` — médiane 24,4 ms, réseau delta 0.
**Un échantillon sur onze dépasse 50 ms.** Coût restant : le tiroir recalcule
la Schicht ouverte à chaque frappe (voulu par le concept, jamais chiffré).
**DETTE : profiler ce pic AVANT de clore U2.1.**

## U2.1 — L'UNITÉ À OUVRIR MAINTENANT
`kandidatScore` rend ses **contributions nommées** au lieu du scalaire.
Le scalaire **reste disponible** pour les appelants existants.
**AUCUN poids ne change dans cette unité** — c'est U2.2 qui touche à D1.
Fichier : `src/lib/planungsAssistent.js` (`GEWICHT` l.136, `kandidatScore`).
Contrainte I2 : le nouveau code va dans `mod/`, `planungsAssistent.js` reste
où il est (il rejoindra le module à la fin de la campagne).

## AUTRES DETTES (ne pas maquiller)
· **U1.5 non joué à l'écran** : la vue Mitarbeiter n'a pas répondu aux clics.
  Reprendre en ouvrant la barre latérale d'abord.
· **U1.5 partiel** : Scheine/absences non affichés — `qualis`/`antraege` pas
  chargés dans l'app Mitarbeiter (changement d'ACCÈS, hors I1).
· **Chantier nommé** : re-cléer `qualis` et `arbzg` par identifiant (touche
  `planungsAssistent`, `App.jsx`, 4 bancs). En attendant : on ne prête rien.
· `shots/` **vide** — volet navigateur masqué, captures PNG impossibles.

## Pièges déjà payés (14.08)
· Banc qui **s'excuse en commentaire** de ne pas déclencher la règle.
· Dépendance injectée « par le contexte » = oubliable en silence.
· Vérifier la famille sur le cas FACILE et conclure sur tous.
· eslint « import inutilisé » peut cacher une **collision de nom**.
· Texte JSX brut casse `i18n.coverage` — même un `×`.
· **i18n : vérifier qu'une clé n'existe pas AVANT de l'insérer.**
· **g6 : après deploy, le SW sert l'ANCIEN chunk.** Naviguer avec un
  paramètre NEUF (`?cb=X&v=2`), pas `location.reload()`.
· Volet masqué : `requestAnimationFrame` et captures gelés.
· `planung.test.js` fragile sous charge — relancer seul avant de conclure.

## Navigateur
Onglet `seed`, `https://josan-cockpit.de`, connecté (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **éteint**.
Démo = `sessionStorage.josan_demo="1"` + reload · Kasten = cliquer le texte du
titre (`Kaiserslautern Hbf`) · congé Teddy Noumsi **2026-08-20** (démo).
Aucun objet `P-*` en production.

## Tâches de fond
Aucune. Arbre propre au commit `633d57a`.

## Trois derniers commits
633d57a etape E1 close — le Befund, et une garde que j avais cassee moi-meme
622893d E1 U1.5 : Meine Angaben — ses faits, jamais son rang
680251d E1 U1.4 : le bandeau compte, il ne pourcente pas
