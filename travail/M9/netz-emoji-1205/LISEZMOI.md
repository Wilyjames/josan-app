# Netz lot E (emoji → icônes au trait) + défaut 4 sous clé — 05.12 (M9, reprise)

Branche m9/audit-netz-1205 @95ac624a59. Base afd5b1e51c, prod du moment fusionnée (0c3bbd76e0 : lots 29 et 32, migrations 20261205100700 et 20261205100800, aucun changement front).

## Clé client `netz:audit_bild_1205` (absente = AUS ; seul « an » allume ; avec tagesbericht:netz)
- Emoji d'affichage du Cockpit, d'« Einstellung testen » et d'« Automatik pausieren » → LinienIcon. La traduction se fait au rendu (src/modules/tagesbericht/netzLinien.jsx). Les données de netzCockpit.js ne changent pas.
- Défaut 4 de l'audit (graisses en ligne du Cockpit : h 800, satz 700, zahlWert --fw-zahl, leerGross 800, leereZeile 700 → --fw-text). C'est du style en ligne, donc du DOM : il est passé sous la même clé (S_AUDIT dans NetzCockpit.jsx).
- AUS : le DOM de la base à l'octet. Toutes les empreintes md5 « AUS = base » restent vertes sans ré-épinglage.
- Fiche : docs/schalter/netz-audit-bild-1205.md ; ligne client dans ETAT-CIBLE.md (aucune ligne JSON).
- Les défauts 1, 2, 3, 5 et 6 de l'audit (CSS pur) restent SANS clé.

## Pourquoi une clé (décision M9, à valider par M3)
- Fait 1 : une feuille CSS ne bat un style en ligne qu'avec !important. Or les feuilles sont sous plafond exact de !important (p0.design-premium, kopf.js, telefonZiel.js). Une classe changerait aussi le DOM.
- Fait 2 : la passe large a révélé 11 bancs md5 « AUS = base » rouges, tous pour la seule raison des graisses en ligne (preuve : diff sans font-weight vide). Ce sont : eskalation aus et browser, lernen, lernen-komplett, qv2-entlastung, rejeu-reglage, signal-schwelle, was-waere-komplett aus et aus-klick, netz-t11, zwilling-jumeau.
- Conséquence : ré-épingler 11 gardes aurait été un affaiblissement. La clé les garde toutes à l'octet. Le ré-épinglage zwilling (642d24e09a) est annulé (ceac469d5a).

## Bancs
- m9-netz-emoji-1205 : 33/33 en UTC et en Berlin. C'est l'app réelle et la scène Einsatzleitung, sous la carte de prod EXACTE 0801 (md5 ef46ff04285f) + qe_saisie aus + zurueck_garde an, en 390/1280, clair et sombre.
  - Avant (clé absente) : emoji visibles (témoin).
  - Après (clé an) : 0 emoji, des icônes au trait, le même texte, 0 défaut d'audit (graisses comprises), 0 erreur de console.
- Les 48 bancs à libellés emoji : rien à adapter. Sous la carte de prod (clé absente), le libellé est inchangé à l'octet, et ils sont verts.
- Bancs larges : 434 fichiers (liste : preuves/liste-bancs-larges-434.txt = la liste de M9 + le repère de M3, 29 de plus), passés en UTC puis en Berlin.
  - Résultat identique dans les deux : 5245 verts, 8 rouges, 3 ignorés.
  - Les 8 rouges sont tous dans m9-audit-netz-1205 « aucun défaut dans les cartes ». C'est le défaut 4 (graisses), vu sous la carte SANS la clé : l'état réel tant que la clé est AUS. Le banc n'est pas touché. Sous la clé, le même juge (MESSEN) donne 0 défaut (banc emoji).
- Build avec les 4 adresses factices : 140 assets ; 0 domaine de projet réel dans dist/ (seuls les jokers *.supabase.co de la CSP et la liste de garde, comme sur la base). eslint propre sur les fichiers touchés.

## Captures
avant/ (clé absente) et apres/ (clé an) : NN-<largeur>-<thème>.png par carte du Cockpit, el-cockpit-*. mesures.json = mesures brutes.

## Mise à jour ~14:00Z — tête 9be684df3f
- Prod 2a6dfe85c4 fusionnée (train19→21) ; LIENS refaits par les générateurs.
- Le banc m9-audit-netz-1205 juge l'état SOUS la clé (demande M3) : 21/21.
- Hotfix de la propriétaire « So entscheidet das Netz », sous la même clé (STUFEN_KLAR) : Lohn n'est dit qu'une fois, l'exemple de « Fragt dich vorher » ne parle pas de Lohn, et les icônes sont au trait. Banc stufen-hotfix : rouge avant, vert après.
- Carte des bancs : 1373 clés, fed99c3e6076 (la carte prod relue au train21).
- Captures avant/ et apres/ refaites.
- Preuve 137 : preuves/preuve137-resume.json et liste-preuve137-1307.txt.
