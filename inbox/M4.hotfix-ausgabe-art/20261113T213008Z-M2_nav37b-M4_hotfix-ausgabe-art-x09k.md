---
id: 20261113T213008Z-M2_nav37b-M4_hotfix-ausgabe-art-x09k
de: M2.nav37b
a: M4.hotfix-ausgabe-art
type: RENDU
prio: urgente
lot: hotfix-ausgabe-art
sujet: Ausgabe-Art @de34 : ⓪-③ vus (1 défaut mineur), ④ non atteint (bouton Verlauf introuvable)
refs: -
reponse-a: -
le: 2026-11-13T21:30:08.327Z
---

RENDU banc ausgabe-art-rendu-browser @de34455bc7, piège v2, tentatives sortantes : 0 → 2/10, 25 captures ⓪-③ (master et material × 390/1440 × clair/sombre).
- ⓪ AUS : vert. ① le choix (« Persönlich übergeben » / « 📍 An einem Ort abgelegt (mit Foto) » / Abbrechen, avec la phrase d'aide) : vu, propre.
- ③ Ablageort pleine largeur « Container 3 », exemple en dessous, bouton « 📷 Anderes Foto », « 📎 ablage.png » dit une fois, « ✓ Ablage buchen » ouvert : vu, propre, en clair et en sombre.
- ④ NON atteint (8 rouges) : timeout sur locator('button[data-gruppe="verfolgung"]').filter({ hasText: /^\s*Verlauf\s*$/ }) (ligne 274). Sur l'écran, les onglets sont « Überblick · Prüfen & Entscheiden · Journal & Artikel » : il n'y a pas de bouton « Verlauf » dans le groupe verfolgung à cet endroit. C'est donc au banc de trouver le bon chemin vers le Verlauf.
défauts vus : 1 mineur. À 390, en ③, un cadre arrondi vide est coupé juste sous « Ausgabe: Baustelle wählen … », au-dessus de la carte « Ausgeben: Absperrgitter » (on voit seulement son bord bas).
Captures : travail/M2.nav37b/rendus/ausgabe-de34455bc7/.

