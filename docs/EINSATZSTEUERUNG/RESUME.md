# CAPSULE — Einsatzsteuerung 360°

**E0 CLOSE · E1 CLOSE · E2 : U2.1 → U2.3 closes** · **Curseur → U2.4**
Prochain défaut libre : **n154** · Build prod : `JnbjELS-`
Suite : **6529 tests / 0 échec**

## Acquis
**E0** — U0.1 (**n152**) · U0.2 (**G1**) · U0.3 · revue 6 trouvailles.
**E1** — U1.1 · U1.2 · U1.3 (**n153**) · U1.4 · U1.5 · revue 4 trouvailles.
**G11 VERTE** par la branche de repli du concept (bandeau gelé pendant
l'édition + mention « Aktualisiert beim Schließen »). Médiane 24,4 ms.
**E2 · U2.1** — `scoreBeitraege` : 9 contributions nommées, somme == scalaire
au centième (F1). **Aucun poids modifié**, F4 les fige.
**E2 · U2.2** — D1 posée : `NOTE_GEWICHT_PRO_PUNKT = 0.4` (amplitude 40 pts
conservée au point près), `ALT_BEWERTUNG_STICHTAG = "2026-08-14"`.
**AUCUNE conversion des ★ n'existe — absence délibérée.**
Build IDENTIQUE à U2.1 (`CYdPAZTG`) : rien n'importe encore ces constantes,
le tree-shaking les élimine. **U2.2 ne débranche rien.**
**F5 CONSTATE le danger ③** (sur la note brute) : inconnu 40 pts vs
documenté 38 pts.
**E2 · U2.3 — GARDE G2 ARMÉE.** `zuverlaessigkeitsDimension` :
seuil 50 %, dimension éteinte en dessous, et un inconnu prend la **MÉDIANE**
du groupe (jamais 100, jamais 0). Mesuré : inconnu 85 → 34 pts, documenté
(−5) 95 → 38, chargé (−25) 75 → 30. **Le danger est refermé.**
U2.2/F5 et U2.3/F4 se contredisent DÉLIBÉRÉMENT : F5 mesure la note brute,
F4 la valeur après couverture. Ils encadrent la bascule.

## U2.4 — DERNIÈRE UNITÉ DE E2, puis CLÔTURE E2
**Bascule MESURÉE avant d'être faite.** Sur UNE semaine réelle déjà planifiée :
afficher les DEUX classements côte à côte — ancien (★ × 8) et nouveau
(note 0-100 × 0,4 + règle de couverture) — **consigner les divergences dans
le journal, PUIS basculer**.
Wortlaut : « S'ils divergent partout, ce n'est pas le nouveau qui est faux :
c'est que l'ancien pilotait la maison depuis des mois. Il faut le savoir
AVANT de basculer, pas le découvrir dans le premier planning raté. »
Donc : si divergence massive → **c'est un constat sur le passé, à écrire, pas
à cacher**. Le FINAL exige ce chiffre.
Outils prêts : `scoreBeitraege` (U2.1) · `notenBeitrag` (U2.2) ·
`zuverlaessigkeitsDimension` (U2.3). Il reste à comparer et à consigner.
**F4 de u2-1 fige `GEWICHT.note = 8`** : s'il tombe, c'est que la bascule a
eu lieu — le mettre à jour EN NOMMANT le changement, jamais en le supprimant.

## Après U2.4 → CLÔTURE E2 (même réveil)
`Skill{code-review}` sur `633d57a..HEAD` · `Skill{security-review}` ·
rejeu des gardes **G1, G2, G8, G11** · table d'étape · commit · **entrer en E3**.

## DETTES INSCRITES (ne pas maquiller)
· ~~Console non concluante~~ — **DETTE LEVÉE** le 14.08 : onglet neuf sur la
  production, **zéro erreur**. C'était bien un résidu de l'épisode service
  worker, pas un défaut de déploiement. Vérifié, pas supposé.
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
