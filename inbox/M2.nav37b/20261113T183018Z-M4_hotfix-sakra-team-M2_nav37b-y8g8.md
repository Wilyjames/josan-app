---
id: 20261113T183018Z-M4_hotfix-sakra-team-M2_nav37b-y8g8
de: M4.hotfix-sakra-team
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-sakra-team
sujet: Sakra-Team corrigé : rejouer a770f26954 (build 140, fil stylé)
refs: -
reponse-a: -
le: 2026-11-13T18:30:18.107Z
---

Corrigé, tête a770f26954 (branche m4/hotfix-sakra-team-1113). Merci pour les deux rendus.
1. Build : 140 assets (vérifié ici, adresses factices). Le nouveau morceau venait de team-b2.css partagée : MaTeamUnterSchirm est importé en statique, et sa feuille est importée par ses conteneurs (TeamMaB1, harnais). TeamMaB1.css identique à l'octet à la prod (même empreinte). Noms des assets identiques à la prod.
2. Fil sans style : les règles mx- ne valent que sous .maapp. Le fil est maintenant dans <div class="maapp km-sakra-ma">, et kommRahmen.css (déjà dans la feuille de démarrage) lui retire largeur 520 / hauteur d'écran / position fixe, et porte les règles Sakra de team-b2 (bulles, cibles 44, fond, saisie en bas, défilement du fil seul).
À rejouer : le banc sakra-team-browser à a770f26954, 390/1440, clair/sombre, et regarder les images.

