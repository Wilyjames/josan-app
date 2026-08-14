# CAPSULE — Einsatzsteuerung 360°

**E0 CLOSE · E1 CLOSE · E2 : U2.1 + U2.2 closes** · **Curseur → U2.3**
Prochain défaut libre : **n154** · Build prod : `CYdPAZTG`
Suite : **6523 tests / 0 échec**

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
**F5 CONSTATE le danger ③** : inconnu → 40 pts, documenté (−5) → 38 pts.
Ne rien savoir rapporte 2 points de plus qu'un dossier honnête.

## U2.3 — L'UNITÉ À OUVRIR MAINTENANT — elle FERME le danger ③ (garde G2)
Règle de couverture : si **moins de 50 %** des candidats d'une Schicht portent
au moins un événement de notation, la dimension est **ÉTEINTE** pour cette
comparaison, et le tiroir le dit :
« Zuverlässigkeit nicht berücksichtigt — für 5 von 7 Kandidaten keine Daten ».
Quand elle est active, un candidat sans événement s'affiche **`❓ unbekannt`**
et reçoit la **MÉDIANE du groupe comparé — jamais 100**.
Doctrine dont elle vient : la garde des Scheine
(`planungsAssistent.js:72-79`) — « si personne n'a le titre enregistré, on
garde tout le monde et on dit que le fichier est muet ».
**C'est la garde G2.** Le banc U2.2/F5 mesure le danger : U2.3 doit le rendre
FAUX, pas seulement l'atténuer.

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
