RENDU MESURE Paquet B (demande M3 lqx1, répartition F3) — lecture seule. Aucune réécriture, aucun push de code, aucune écriture en base, aucun nom ni montant dans les sorties.
- Méthode PAQUETS.md : base = merge-base(2fa30c8c64, tête) ; bancs = fichiers de test ajoutés ou modifiés depuis cette base ; worktree propre sur 2fa30c8c64 (scratchpad, node_modules et dist en lien) ; bancs et aides de test SEULS copiés de la tête (0 fichier app copié, vérifié par git status à chaque tête) ; TZ=Europe/Berlin, --maxWorkers=2 ; puis les mêmes bancs sur la tête elle-même, dans son worktree. Aucune des 8 têtes n'est ancêtre de la prod. Worktrees retirés à la fin.
- Résultat (détail dans travail/M8/NUIT-1121/anciens/MESURE-B.tsv) :
  · ABSORBÉS, verts sur la prod : n°23 (92/92), n°24 (92/92, mêmes bancs que n°23), n°25 (4/4), n°26 (52/52), n°39 (4/4), n°40 (2/2).
  · ROUGE : n°27 feat/lohn-einstellungen-panel — 7/55 essais rouges + 1 fichier qui ne charge pas (module lohn/lohnEinstellungen.js absent de la prod). Ce qui manque : la règle AZK de la tête (5/11, k1-azk-einstellungen), le changement daté du Verpflegungssatz et l'ancien panneau désactivé sans droit (2/22, k3-zuschlag-saetze). Ses 3 bancs PGlite de droits sont verts. → lot neuf, OUI M3 requis.
  · INEXÉCUTABLE : n°38 m2/t25-monat-zu-1112 — il manque à la prod le module diagnose/sperrenRueckfrage.js et le fichier docs/PATCHS-t25-1112/wiederherstellung_pruefen.sql : 0 essai joué. Rien de cette tête n'est en prod.
  · SANS BANC : aucune.
- Sur la tête elle-même, les 8 sont vertes. Les « mesure M3 x/y/z » de PAQUETS.md n'ont pas été rejouées : hors demande.
- Réserve : les têtes ont été jouées avec le node_modules d'aujourd'hui (pas de npm ci par tête). Elles y sont toutes vertes, donc rien ne vient d'une dépendance.
