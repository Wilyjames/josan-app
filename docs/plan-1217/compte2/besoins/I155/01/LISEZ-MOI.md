# I155e · BESOIN COMPTE 1 — préfixe `ps1215:seit-blick:` dans ERLAUBTE_PREFIXE

- **Rouge** : `src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js` 7/8 en UTC et en
  Europe/Berlin sur la tête `reprise/pose-1218-n-essai` 813997e1de (« l'app écrit ces clés et son propre contrôle les dénonce » :
  `ps1215:seit-blick:  (modules/planspiel1215/host/seitHost.jsx)`).
- **Cause** (git log --first-parent -S'seit-blick') : 813997e1de « pose n essai : fusion 284 (540f99c46f) » (REPRISE) —
  `planspiel1215/host/seitHost.jsx` `merkSchluessel = (profil) => \`ps1215:seit-blick:${profil}\`` écrit en localStorage
  (l.64 getItem, l.73 setItem) le dernier instant vu du fil, par profil, sur CET appareil ; jamais envoyé.
- **Propriétaire** : compte 1 (planspiel1215/** = zone interdite au compte 2 ; `diagnose/sammler.js` tenu par Z1/M13).
- **Correctif** (sens imposé par le banc : la clé entre dans la liste, jamais l'inverse) : `01-praefix-ps1215-seit-blick.patch`,
  une ligne ajoutée à `ERLAUBTE_PREFIXE` de `src/modules/diagnose/sammler.js`, après `"v2:"`.
- **Preuve** (patch appliqué sur 813997e1de, puis retiré) : praefixliste 8/8 et praefixe 7/7, en UTC et en Europe/Berlin, fichier
  seul, --maxWorkers=1. `git apply --check` OK sur 813997e1de.
- Paie : aucun fichier lohn* ouvert ni touché.
