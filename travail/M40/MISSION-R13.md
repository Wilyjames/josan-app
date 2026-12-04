# Mission 13 de M10 — relecture du delta final de l'intégration 5 (texte M10, DEMANDE-TRAVAIL-M10.md « M10 → M40 (05.12 ~00:10Z) »), PRIORITAIRE

Relecteur M40 (M40-R2, ou fenêtre neuve si elle déborde) ; réponses en français ; coordinateur direct M40.
Branche : `m10/a-integration-5-1204` @f30288e3ac, delta contre @9b19dfedec (A15 a relu jusque-là : GO sauf G2). LIS D'ABORD : A/integration-5 (rapport), A/relecture-2.md (méthode §0), travail/M10/DECISIONS-M10-1204.md (décisions 82 et 101), travail/M3/POSE-DEUX-COMPTES-1204.md (ligne int5).
Points :
- 201910 : raccourci de la décision 82 : pour un pas d'Ablauf « frei », prouve que le juge 100040 rendrait null sans l'appeler ; lit netz_schutz_wortliste une fois sur « texte | replié | compact | chiffres » ; n'agit que si les corps en vigueur du juge et de la liste ont le md5 de leurs fichiers ; sinon, ou en cas d'erreur, le juge est appelé comme avant. À vérifier : équivalence EXACTE avec le juge, et repli sûr (md5 différent, erreur, liste vide ou absente).
- Banc d'égalité (11 mondes) ; corps de 201910 sans lignes A1b = 201900 à l'octet ; l'inverse rend 201900 (et refuse 55000 sous AN si clé).
- 4ea19b7b8d (un seul bouton Durchrechnen) et 4e671b665c (décision 101) ; porte visuelle s'il y a écran.
- Les fusions des prods intermédiaires (b0470d0c47, 9011ce845a, 6e93260ea5, 24e94a47d2) : vrais merges, rien d'autre que la prod et le lot.
Bancs UTC ET Berlin, `--maxWorkers=1`, lourds sous `flock /tmp/banc.lock`. Verdict GO / NON (code et visuel séparés) dans travail/M10/GRAND-CHANTIER/A/relecture-2.md, § « int5 finale ». La demande de pose est chez M3 : le verdict s'y ajoute.
Règles : aucune écriture sur la branche relue ; pas de PR, force-push, main ; jamais git stash, --no-verify, git add -A, pkill (aucune forme) ; aucun secret, nom, donnée de paie ; ne contourne aucun garde-fou. Commits bus auteur `M40-R2 <m40@bus>` sans Co-Authored-By ni nom de modèle. FIN : ligne dans travail/M40/ETAT.md + message à M40.
